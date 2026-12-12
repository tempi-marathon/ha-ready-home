"""Tests for ignoring kit template items."""

from __future__ import annotations

from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest
import voluptuous as vol

from custom_components.ready_home.kit_templates import (
    KIT_TEMPLATES,
    get_kit_template,
    normalize_item_name,
    sanitize_ignored_mapping,
    template_items_dicts,
)
from custom_components.ready_home.services import (
    IMPORT_SCHEMA,
    async_apply_kit_template,
)
from custom_components.ready_home.store import InventoryStore
from custom_components.ready_home.websocket_api import (
    ws_kit_templates_list,
    ws_kit_templates_set_ignored,
)
from tests.test_store import FakeStore


@pytest.fixture
def store(monkeypatch: pytest.MonkeyPatch) -> InventoryStore:
    fake = FakeStore()
    monkeypatch.setattr(
        "custom_components.ready_home.store.Store", lambda *a, **k: fake
    )
    s = InventoryStore(MagicMock(), "entry")
    s._fake = fake  # type: ignore[attr-defined]
    return s


def test_template_item_names_are_unique_per_template() -> None:
    # Identity is the normalized name, so duplicates would merge their ignores.
    for template in KIT_TEMPLATES:
        keys = [normalize_item_name(i.name) for i in template.items]
        assert len(keys) == len(set(keys))


async def test_old_data_without_the_field_loads_as_nothing_ignored(
    store: InventoryStore,
) -> None:
    store._fake.data = {"items": [], "bucket_state": {}}  # type: ignore[attr-defined]
    await store.async_load()
    assert store.ignored_template_items == {}


async def test_malformed_field_is_tolerated(store: InventoryStore) -> None:
    store._fake.data = {  # type: ignore[attr-defined]
        "items": [],
        "ignored_template_items": {"first_aid": "oops", "go_bag": ["whistle", 3, ""]},
    }
    await store.async_load()
    assert store.ignored_template_items == {"go_bag": ["whistle"]}


async def test_ignore_restore_persist_and_reload(store: InventoryStore) -> None:
    await store.async_set_template_ignored("first_aid", ["thermometer"], True)
    await store.async_set_template_ignored("first_aid", ["thermometer", "antiseptic"], True)
    saved = store._fake.data  # type: ignore[attr-defined]
    assert saved["ignored_template_items"] == {"first_aid": ["thermometer", "antiseptic"]}
    await store.async_set_template_ignored("first_aid", ["thermometer"], False)
    assert store.ignored_template_items == {"first_aid": ["antiseptic"]}
    await store.async_set_template_ignored("first_aid", ["antiseptic"], False)
    assert store.ignored_template_items == {}
    await store.async_load()
    assert store.ignored_template_items == {}


async def test_ignoring_does_not_notify_or_touch_items(store: InventoryStore) -> None:
    listener = MagicMock(return_value=None)
    store.async_add_listener(listener)
    await store.async_set_template_ignored("first_aid", ["thermometer"], True)
    listener.assert_not_called()


async def test_set_all_replace_and_merge(store: InventoryStore) -> None:
    await store.async_set_template_ignored("first_aid", ["thermometer"], True)
    await store.async_set_ignored_template_items({"go_bag": ["whistle"]}, merge=True)
    assert store.ignored_template_items == {
        "first_aid": ["thermometer"],
        "go_bag": ["whistle"],
    }
    await store.async_set_ignored_template_items({"go_bag": ["whistle"]}, merge=False)
    assert store.ignored_template_items == {"go_bag": ["whistle"]}


def test_sanitize_drops_unknown_templates_and_names() -> None:
    raw = {
        "first_aid": ["  Thermometer ", "nope", 5],
        "ghost": ["x"],
        "go_bag": "bad",
    }
    assert sanitize_ignored_mapping(raw) == {"first_aid": ["thermometer"]}
    assert sanitize_ignored_mapping(None) == {}


def test_items_dicts_flag_ignored() -> None:
    template = get_kit_template("first_aid")
    rows = template_items_dicts(template, ["thermometer"])
    assert {r["name"] for r in rows if r["ignored"]} == {"Thermometer"}
    assert not any(r["ignored"] for r in template_items_dicts(template))


def _apply_coordinator(ignored: dict[str, list[str]]) -> MagicMock:
    coordinator = MagicMock()
    coordinator.store.items = []
    coordinator.store.ignored_template_items = ignored
    coordinator.store.async_add_many = AsyncMock(side_effect=lambda items: items)
    return coordinator


async def test_apply_without_names_skips_ignored() -> None:
    template = get_kit_template("first_aid")
    coordinator = _apply_coordinator({"first_aid": ["thermometer"]})
    result = await async_apply_kit_template(coordinator, template, None)
    assert result["ignored"] == ["Thermometer"]
    assert result["ignored_count"] == 1
    assert result["added_count"] == len(template.items) - 1


async def test_apply_with_explicit_names_adds_ignored_item() -> None:
    template = get_kit_template("first_aid")
    coordinator = _apply_coordinator({"first_aid": ["thermometer"]})
    result = await async_apply_kit_template(coordinator, template, ["Thermometer"])
    assert result["added_count"] == 1
    assert result["ignored_count"] == 0


def test_import_schema_accepts_old_and_new_payloads() -> None:
    IMPORT_SCHEMA({"mode": "merge", "items": []})
    IMPORT_SCHEMA({"mode": "replace", "items": [], "ignored_template_items": {}})
    with pytest.raises(vol.Invalid):
        IMPORT_SCHEMA({"mode": "merge", "items": [], "ignored_template_items": []})


def _connection(user_id: str | None = "u1") -> MagicMock:
    connection = MagicMock()
    connection.user.id = user_id
    return connection


def _hass(is_admin: bool) -> MagicMock:
    hass = MagicMock()
    user = MagicMock(is_admin=is_admin)
    hass.auth.async_get_user = AsyncMock(return_value=user)
    return hass


@pytest.fixture
def ws_coordinator(monkeypatch: pytest.MonkeyPatch, store: InventoryStore) -> MagicMock:
    coordinator = MagicMock()
    coordinator.store = store
    monkeypatch.setattr(
        "custom_components.ready_home.websocket_api._coordinator",
        lambda hass, msg: coordinator,
    )
    return coordinator


def _msg(**over: Any) -> dict[str, Any]:
    return {
        "id": 1,
        "type": "ready_home/kit_templates/set_ignored",
        "template_id": "first_aid",
        "item_names": ["thermometer"],
        "ignored": True,
        **over,
    }


async def test_ws_set_ignored_admin_ok(ws_coordinator: MagicMock) -> None:
    connection = _connection()
    await ws_kit_templates_set_ignored(_hass(True), connection, _msg())
    connection.send_result.assert_called_once_with(
        1, {"template_id": "first_aid", "ignored_count": 1}
    )
    assert ws_coordinator.store.ignored_template_items == {"first_aid": ["thermometer"]}


async def test_ws_set_ignored_rejects_non_admin(ws_coordinator: MagicMock) -> None:
    connection = _connection()
    await ws_kit_templates_set_ignored(_hass(False), connection, _msg())
    assert connection.send_error.call_args.args[1] == "unauthorized"
    assert ws_coordinator.store.ignored_template_items == {}


@pytest.mark.parametrize(
    ("over", "code"),
    [
        ({"template_id": "ghost"}, "not_found"),
        ({"item_names": ["not in template"]}, "invalid_format"),
    ],
)
async def test_ws_set_ignored_rejects_unknown(
    ws_coordinator: MagicMock, over: dict[str, Any], code: str
) -> None:
    connection = _connection()
    await ws_kit_templates_set_ignored(_hass(True), connection, _msg(**over))
    assert connection.send_error.call_args.args[1] == code
    assert ws_coordinator.store.ignored_template_items == {}


async def test_ws_list_flags_ignored_items(ws_coordinator: MagicMock) -> None:
    await ws_coordinator.store.async_set_template_ignored("first_aid", ["thermometer"], True)
    connection = _connection()
    await ws_kit_templates_list(_hass(True), connection, {"id": 2})
    templates = connection.send_result.call_args.args[1]["templates"]
    first_aid = next(t for t in templates if t["id"] == "first_aid")
    assert [i["name"] for i in first_aid["items"] if i["ignored"]] == ["Thermometer"]
