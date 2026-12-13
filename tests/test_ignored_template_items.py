"""Tests for ignoring kit template items."""

from __future__ import annotations

import re
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest
import voluptuous as vol

from custom_components.ready_home.kit_templates import (
    KIT_TEMPLATES,
    get_kit_template,
    migrate_ignored_mapping,
    normalize_item_name,
    resolve_item_key,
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

# Real Home Assistant wraps websocket handlers in a task scheduler; call the
# original coroutine so the tests behave the same with and without HA installed.
ws_kit_templates_list = getattr(ws_kit_templates_list, "__wrapped__", ws_kit_templates_list)
ws_kit_templates_set_ignored = getattr(
    ws_kit_templates_set_ignored, "__wrapped__", ws_kit_templates_set_ignored
)


@pytest.fixture
def store(monkeypatch: pytest.MonkeyPatch) -> InventoryStore:
    fake = FakeStore()
    monkeypatch.setattr(
        "custom_components.ready_home.store.Store", lambda *a, **k: fake
    )
    s = InventoryStore(MagicMock(), "entry")
    s._fake = fake  # type: ignore[attr-defined]
    return s


def test_template_item_keys_are_stable_unique_snake_case() -> None:
    for template in KIT_TEMPLATES:
        keys = [i.key for i in template.items]
        assert len(keys) == len(set(keys))
        assert all(re.fullmatch(r"[a-z][a-z0-9_]*", k) for k in keys)
        names = [normalize_item_name(i.name) for i in template.items]
        assert len(names) == len(set(names))
        # Every English name still resolves to its key (needed for migration).
        for item in template.items:
            assert resolve_item_key(template, item.name) == item.key
            assert resolve_item_key(template, item.key) == item.key


def test_a_reworded_name_does_not_change_the_key() -> None:
    template = get_kit_template("go_bag")
    item = next(i for i in template.items if i.key == "spare_batteries")
    assert item.name == "Batteries (spare)"  # key differs from name on purpose
    assert resolve_item_key(template, "spare_batteries") == "spare_batteries"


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
    # Old exports hold English names, new ones keys; both resolve to keys.
    old = {"go_bag": ["Batteries (spare)", "whistle", "spare_batteries"]}
    assert sanitize_ignored_mapping(old) == {"go_bag": ["spare_batteries", "whistle"]}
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
        lambda hass, connection, msg: coordinator,
    )
    return coordinator


def _msg(**over: Any) -> dict[str, Any]:
    return {
        "id": 1,
        "type": "ready_home/kit_templates/set_ignored",
        "template_id": "first_aid",
        "item_keys": ["thermometer"],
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
        ({"item_keys": ["not in template"]}, "invalid_format"),
        ({"item_keys": ["Thermometer"]}, "invalid_format"),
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


async def test_stored_name_based_ignores_are_migrated_to_keys_on_load(
    store: InventoryStore,
) -> None:
    store._fake.data = {  # type: ignore[attr-defined]
        "items": [],
        "ignored_template_items": {
            "go_bag": ["batteries (spare)", "whistle"],
            "first_aid": ["gone item", "Thermometer"],
            "retired_template": ["anything"],
        },
    }
    await store.async_load()
    assert store.ignored_template_items == {
        "go_bag": ["spare_batteries", "whistle"],
        # unmapped entries are kept, never dropped
        "first_aid": ["gone item", "thermometer"],
        "retired_template": ["anything"],
    }
    # The migrated form is saved.
    assert store._fake.data["ignored_template_items"]["go_bag"] == [  # type: ignore[attr-defined]
        "spare_batteries",
        "whistle",
    ]


def test_migrate_reports_whether_anything_changed() -> None:
    assert migrate_ignored_mapping({"go_bag": ["whistle"]}) == ({"go_bag": ["whistle"]}, False)
    assert migrate_ignored_mapping({"go_bag": ["Whistle"]}) == ({"go_bag": ["whistle"]}, True)
    assert migrate_ignored_mapping(None) == ({}, False)


async def test_apply_by_key_and_union_with_names() -> None:
    template = get_kit_template("go_bag")
    coordinator = _apply_coordinator({"go_bag": ["whistle"]})
    result = await async_apply_kit_template(
        coordinator, template, ["Emergency radio"], ["spare_batteries", "whistle"]
    )
    assert {i["name"] for i in result["added"]} == {
        "Emergency radio",
        "Batteries (spare)",
        "Whistle",
    }
    assert result["ignored_count"] == 0


async def test_apply_ignores_by_key_even_if_name_changes() -> None:
    template = get_kit_template("go_bag")
    coordinator = _apply_coordinator({"go_bag": ["spare_batteries"]})
    result = await async_apply_kit_template(coordinator, template, None)
    assert result["ignored"] == ["Batteries (spare)"]


async def test_apply_rejects_unknown_key() -> None:
    from homeassistant.exceptions import ServiceValidationError

    template = get_kit_template("go_bag")
    with pytest.raises(ServiceValidationError):
        await async_apply_kit_template(_apply_coordinator({}), template, None, ["nope"])
