"""Wizard websocket commands on real Home Assistant: preview, apply, complete."""

from __future__ import annotations

from types import SimpleNamespace
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home import websocket_api as ws
from custom_components.ready_home.const import DOMAIN, MAX_INVENTORY_ITEMS
from custom_components.ready_home.models import InventoryItem

pytestmark = pytest.mark.usefixtures("light_setup")

ANSWERS: dict[str, Any] = {
    "counts": {"adults": 2, "children": 1, "babies_toddlers": 0, "seniors": 0},
    "duration_hours": 168,
    "pets": [
        {"name": "Rex", "type": "dog", "food_grams_per_day": 200, "water_liters_per_day": 0.5}
    ],
}


async def _setup(
    hass: HomeAssistant,
    name: str = "Home",
    unique_id: str = DOMAIN,
    options: dict[str, Any] | None = None,
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"country": "NL", **(options or {})},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def pending(hass: HomeAssistant) -> MockConfigEntry:
    return await _setup(hass, "Cabin", "uuid-cabin", {"setup_pending": True})


@pytest.fixture
async def done(hass: HomeAssistant) -> MockConfigEntry:
    return await _setup(
        hass, options={"number_of_people": 2, "count_adults": 2, "duration_hours": 72}
    )


def _as_user(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch, *, admin: bool) -> str:
    """A user id whose lookup reports the given role (test users are admins by default)."""
    user_id = "admin-id" if admin else "guest-id"
    monkeypatch.setattr(
        hass.auth,
        "async_get_user",
        AsyncMock(return_value=SimpleNamespace(is_admin=admin)),
    )
    return user_id


def _conn(user_id: str | None = None) -> MagicMock:
    conn = MagicMock()
    conn.subscriptions = {}
    conn.user.id = user_id
    return conn


async def _call(
    hass: HomeAssistant, handler: Any, msg: dict[str, Any], user_id: str | None = None
) -> tuple[MagicMock, Any]:
    conn = _conn(user_id)
    handler(hass, conn, {"id": 1, **msg})
    await hass.async_block_till_done()
    return conn, conn


def _result(conn: MagicMock) -> dict[str, Any]:
    conn.send_result.assert_called_once()
    return conn.send_result.call_args.args[1]


def _error(conn: MagicMock) -> str:
    conn.send_error.assert_called_once()
    return conn.send_error.call_args.args[1]


def _coordinator(hass: HomeAssistant, entry: MockConfigEntry) -> Any:
    return hass.data[DOMAIN][entry.entry_id]


def _names(hass: HomeAssistant, entry: MockConfigEntry) -> list[str]:
    return sorted(i.name for i in _coordinator(hass, entry).store.items)


def _apply_msg(entry: MockConfigEntry, **extra: Any) -> dict[str, Any]:
    return {
        "config_entry_id": entry.entry_id,
        "answers": ANSWERS,
        "selected": {
            "go_bag": ["emergency_cash", "whistle"],
            "water_food": ["drinking_water", "food_ready_to_eat"],
            "pet_care": ["pet_food"],
        },
        "ignored": {"go_bag": ["foldable_jerrycan"]},
        **extra,
    }


async def _apply(hass, entry, user_id=None, **extra):
    conn, _ = await _call(hass, ws.ws_wizard_apply, _apply_msg(entry, **extra), user_id)
    return conn


# --- pending read side ----------------------------------------------------------------


async def test_pending_household_has_entities_from_creation_with_readiness_zero(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    reg = er.async_get(hass)
    ids = {e.entity_id for e in er.async_entries_for_config_entry(reg, pending.entry_id)}
    assert "sensor.ready_home_cabin_readiness" in ids
    assert "binary_sensor.ready_home_cabin_needs_attention" in ids
    readiness = hass.states.get("sensor.ready_home_cabin_readiness")
    assert readiness.state == "unknown"  # no people yet, so no targets
    assert readiness.attributes["needs_people_count"] is True
    assert hass.states.get("sensor.ready_home_cabin_items").state == "0"


async def test_pending_flag_in_settings_and_households_list(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    conn, _ = await _call(hass, ws.ws_settings, {"config_entry_id": pending.entry_id})
    assert _result(conn)["setup_pending"] is True
    conn, _ = await _call(hass, ws.ws_households_list, {})
    assert _result(conn)["households"][0]["setup_pending"] is True


async def test_entries_without_the_flag_are_never_pending(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    assert "setup_pending" not in done.options
    conn, _ = await _call(hass, ws.ws_settings, {})
    assert _result(conn)["setup_pending"] is False
    conn, _ = await _call(hass, ws.ws_households_list, {})
    assert _result(conn)["households"][0]["setup_pending"] is False


# --- preview -----------------------------------------------------------------------------


async def test_preview_is_read_only_and_open_to_every_user(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    guest_id = _as_user(hass, monkeypatch, admin=False)
    before = dict(pending.options)
    conn, _ = await _call(
        hass, ws.ws_wizard_preview, {"answers": ANSWERS}, user_id=guest_id
    )
    payload = _result(conn)
    assert payload["targets"]["water_liters"] == pytest.approx((3 * 3 + 0.5) * 7)
    assert payload["cash"] == {"amount": 170, "currency": "EUR"}
    keys = {r["key"] for t in payload["templates"] for r in t["items"]}
    assert "cash_small_bills" not in keys and "emergency_cash" in keys
    assert dict(pending.options) == before
    assert _coordinator(hass, pending).store.items == []


async def test_preview_rejects_bad_answers(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    bad = {**ANSWERS, "duration_hours": 8761}
    conn, _ = await _call(hass, ws.ws_wizard_preview, {"answers": bad})
    assert _error(conn) == "invalid_format"


async def test_preview_marks_existing_and_ignored_rows(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    store = _coordinator(hass, done).store
    await store.async_add(InventoryItem(name="whistle", quantity=1))
    await store.async_set_template_ignored("go_bag", ["spare_keys"], True)
    conn, _ = await _call(hass, ws.ws_wizard_preview, {"answers": ANSWERS})
    rows = {r["key"]: r for t in _result(conn)["templates"] for r in t["items"]}
    assert rows["whistle"]["exists"] is True
    assert rows["spare_keys"]["ignored"] is True
    assert rows["phone_list_paper"]["ignored"] is False


# --- apply: first run -------------------------------------------------------------------


async def test_first_run_saves_settings_items_and_ignores_and_clears_pending(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    updates: list[dict[str, Any]] = []
    original = hass.config_entries.async_update_entry

    def _spy(entry, **kw):
        updates.append(kw)
        return original(entry, **kw)

    monkeypatch.setattr(hass.config_entries, "async_update_entry", _spy)
    conn = await _apply(hass, pending)
    assert _result(conn) == {
        "added_count": 5,
        "skipped_count": 0,
        "ignored_count": 1,
        "setup_pending": False,
    }
    assert len(updates) == 1  # one options write for the whole apply
    assert "setup_pending" not in pending.options
    assert pending.options["count_adults"] == 2 and pending.options["count_children"] == 1
    assert pending.options["number_of_people"] == 3
    assert pending.options["duration_hours"] == 168
    assert [p["name"] for p in pending.options["pets"]] == ["Rex"]
    store = _coordinator(hass, pending).store
    by_name = {i.name: i for i in store.items}
    assert set(by_name) == {
        "Whistle",
        "Emergency cash (EUR, small notes)",
        "Drinking water (1.5 L bottles)",
        "Ready-to-eat food (packs of about 2,000 kcal)",
        "Pet food (1 kg packs)",
    }
    assert by_name["Emergency cash (EUR, small notes)"].desired_quantity == 170
    # water: (3 people x 3 L + 0.5 L pet) x 7 days = 66.5 L -> 45 bottles of 1.5 L
    assert by_name["Drinking water (1.5 L bottles)"].desired_quantity == 45
    assert all(i.quantity == 0 for i in store.items)
    assert store.ignored_template_items == {"go_bag": ["foldable_jerrycan"]}
    await hass.async_block_till_done()
    # the household is now live with its targets
    assert _coordinator(hass, pending).settings.setup_pending is False
    assert _coordinator(hass, pending).settings.number_of_people == 3
    assert _coordinator(hass, pending).settings.water_target_liters() == pytest.approx(66.5)


# --- apply: re-run on a household that is already set up -----------------------------------


async def test_rerun_never_saves_settings_and_skips_existing(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    store = _coordinator(hass, done).store
    existing = InventoryItem(name="whistle", quantity=4, desired_quantity=1)
    await store.async_add(existing)
    before = dict(done.options)
    conn = await _apply(hass, done)
    result = _result(conn)
    assert result["added_count"] == 4 and result["skipped_count"] == 1
    assert dict(done.options) == before  # composition, duration and pets untouched
    assert store.get(existing.id) == existing  # existing item unchanged
    assert done.options["duration_hours"] == 72  # answers said 168


async def test_rerun_twice_adds_nothing_the_second_time(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    await _apply(hass, done)
    conn = await _apply(hass, done)
    assert _result(conn)["added_count"] == 0
    assert _result(conn)["skipped_count"] == 5


async def test_restoring_an_ignore_resuggests_the_row(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    store = _coordinator(hass, done).store
    await store.async_set_template_ignored("go_bag", ["whistle"], True)
    conn, _ = await _call(hass, ws.ws_wizard_preview, {"answers": ANSWERS})
    row = next(
        r for t in _result(conn)["templates"] for r in t["items"] if r["key"] == "whistle"
    )
    assert row["ignored"] is True
    # explicitly selecting an ignored row adds it and lifts the ignore
    conn = await _apply(
        hass, done, selected={"go_bag": ["whistle"]}, ignored={}
    )
    assert _result(conn)["added_count"] == 1
    assert store.ignored_template_items == {}
    await store.async_set_template_ignored("go_bag", ["spare_keys"], True)
    await store.async_set_template_ignored("go_bag", ["spare_keys"], False)
    conn, _ = await _call(hass, ws.ws_wizard_preview, {"answers": ANSWERS})
    row = next(
        r for t in _result(conn)["templates"] for r in t["items"] if r["key"] == "spare_keys"
    )
    assert row["ignored"] is False


async def test_ignores_are_stored_by_key_and_survive_apply(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    await _apply(hass, done, ignored={"go_bag": ["foldable_jerrycan", "spare_keys"]})
    assert _coordinator(hass, done).store.ignored_template_items == {
        "go_bag": ["foldable_jerrycan", "spare_keys"]
    }


# --- apply: atomic failure paths --------------------------------------------------------------


def _state(hass: HomeAssistant, entry: MockConfigEntry) -> tuple[Any, ...]:
    store = _coordinator(hass, entry).store
    return (
        sorted(i.id for i in store.items),
        store.ignored_template_items,
        dict(entry.options),
    )


async def test_inventory_full_changes_nothing_and_stays_pending(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    store = _coordinator(hass, pending).store
    await store.async_add_many(
        InventoryItem(name=f"item {n}", quantity=1) for n in range(MAX_INVENTORY_ITEMS - 2)
    )
    before = _state(hass, pending)
    conn = await _apply(hass, pending)
    assert _error(conn) == "inventory_full"
    assert _state(hass, pending) == before
    assert pending.options["setup_pending"] is True


async def test_failure_after_the_store_changed_restores_it_and_stays_pending(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    store = _coordinator(hass, pending).store
    await store.async_add(InventoryItem(name="Existing", quantity=2))
    await store.async_set_template_ignored("first_aid", ["thermometer"], True)
    before = _state(hass, pending)

    def _boom(*_a: Any, **_k: Any) -> None:
        raise RuntimeError("options write failed")

    monkeypatch.setattr(hass.config_entries, "async_update_entry", _boom)
    conn = await _apply(hass, pending)
    assert _error(conn) == "apply_failed"
    monkeypatch.undo()
    assert _state(hass, pending) == before
    assert pending.options["setup_pending"] is True


async def test_failure_inside_the_store_change_restores_it(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    store = _coordinator(hass, pending).store
    before = _state(hass, pending)
    real = store._schedule_save
    calls = {"n": 0}

    def _once() -> None:
        calls["n"] += 1
        if calls["n"] == 1:
            raise RuntimeError("disk full")
        real()

    monkeypatch.setattr(store, "_schedule_save", _once)
    conn = await _apply(hass, pending)
    assert _error(conn) == "apply_failed"
    assert _state(hass, pending) == before
    assert pending.options["setup_pending"] is True
    # and the household can still be set up afterwards
    conn = await _apply(hass, pending)
    assert _result(conn)["added_count"] == 5
    assert "setup_pending" not in pending.options


@pytest.mark.parametrize(
    "bad",
    [
        {"answers": {**ANSWERS, "duration_hours": 23}},
        {"answers": {**ANSWERS, "duration_hours": 8761}},
        {"answers": {"counts": {}, "duration_hours": 72}},
        {"selected": {"nope": ["x"]}},
        {"selected": {"go_bag": ["nope"]}},
        {"selected": {"baby_care": ["diapers"]}},  # no babies in the answers
        {"selected": {"go_bag": ["cash_small_bills"]}},  # hidden in the wizard
        {"selected": {"go_bag": ["whistle"]}, "ignored": {"go_bag": ["whistle"]}},
    ],
)
async def test_invalid_input_changes_nothing(
    hass: HomeAssistant, pending: MockConfigEntry, bad: dict[str, Any]
) -> None:
    before = _state(hass, pending)
    conn = await _apply(hass, pending, **bad)
    assert _error(conn) == "invalid_format"
    assert _state(hass, pending) == before


async def test_two_tabs_applying_at_once_do_not_duplicate_or_double_save(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    first, second = _conn(), _conn()
    ws.ws_wizard_apply(hass, first, {"id": 1, **_apply_msg(pending)})
    ws.ws_wizard_apply(hass, second, {"id": 2, **_apply_msg(pending)})
    await hass.async_block_till_done()
    results = sorted(
        (c.send_result.call_args.args[1]["added_count"] for c in (first, second)),
        reverse=True,
    )
    assert results == [5, 0]
    assert len(_names(hass, pending)) == 5
    assert "setup_pending" not in pending.options


# --- complete ------------------------------------------------------------------------------------


async def test_complete_marks_done_without_creating_anything_and_is_idempotent(
    hass: HomeAssistant, pending: MockConfigEntry
) -> None:
    for _ in range(2):
        conn, _ = await _call(
            hass, ws.ws_wizard_complete, {"config_entry_id": pending.entry_id}
        )
        assert _result(conn) == {"setup_pending": False}
    assert "setup_pending" not in pending.options
    assert _coordinator(hass, pending).store.items == []
    assert "count_adults" not in pending.options
    conn, _ = await _call(hass, ws.ws_households_list, {})
    assert _result(conn)["households"][0]["setup_pending"] is False


async def test_complete_on_a_household_that_is_set_up_changes_nothing(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    before = dict(done.options)
    conn, _ = await _call(hass, ws.ws_wizard_complete, {})
    assert _result(conn) == {"setup_pending": False}
    assert dict(done.options) == before


# --- authorization -----------------------------------------------------------------------------


async def test_non_admin_cannot_apply_or_complete(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    guest_id = _as_user(hass, monkeypatch, admin=False)
    before = _state(hass, pending)
    conn = await _apply(hass, pending, user_id=guest_id)
    assert _error(conn) == "unauthorized"
    conn, _ = await _call(
        hass, ws.ws_wizard_complete, {"config_entry_id": pending.entry_id}, guest_id
    )
    assert _error(conn) == "unauthorized"
    assert _state(hass, pending) == before
    assert pending.options["setup_pending"] is True


async def test_admin_can_apply(
    hass: HomeAssistant, pending: MockConfigEntry, monkeypatch: pytest.MonkeyPatch
) -> None:
    admin_id = _as_user(hass, monkeypatch, admin=True)
    conn = await _apply(hass, pending, user_id=admin_id)
    assert _result(conn)["added_count"] == 5


# --- several households -------------------------------------------------------------------------


async def test_with_several_households_the_id_is_required_and_only_that_one_changes(
    hass: HomeAssistant, pending: MockConfigEntry, done: MockConfigEntry
) -> None:
    for handler, extra in (
        (ws.ws_wizard_preview, {"answers": ANSWERS}),
        (ws.ws_wizard_complete, {}),
    ):
        conn, _ = await _call(hass, handler, extra)
        assert _error(conn) == "config_entry_required"
    msg = _apply_msg(pending)
    del msg["config_entry_id"]
    conn, _ = await _call(hass, ws.ws_wizard_apply, msg)
    assert _error(conn) == "config_entry_required"
    conn, _ = await _call(
        hass, ws.ws_wizard_apply, {**_apply_msg(pending), "config_entry_id": "nope"}
    )
    assert _error(conn) == "unknown_household"
    other_before = _state(hass, done)
    await _apply(hass, pending)
    assert _state(hass, done) == other_before
    assert len(_names(hass, pending)) == 5


# --- existing stock and re-runs -------------------------------------------------------------------


async def test_preview_scales_water_down_for_existing_stock_and_rerun_skips_names(
    hass: HomeAssistant, done: MockConfigEntry
) -> None:
    store = _coordinator(hass, done).store
    await store.async_add(
        InventoryItem(
            name="Bottled water", quantity=6, category="Water", liters_per_unit=1.5
        )
    )
    answers_2 = {"counts": {"adults": 2}, "duration_hours": 72}
    conn, _ = await _call(hass, ws.ws_wizard_preview, {"answers": answers_2})
    payload = _result(conn)
    rows = {r["key"]: r for t in payload["templates"] for r in t["items"]}
    assert payload["on_hand"]["water_liters"] == 9.0
    assert rows["drinking_water"]["desired_quantity"] == 6  # (18 - 9 L) / 1.5

    msg = {
        "config_entry_id": done.entry_id,
        "answers": answers_2,
        "selected": {"water_food": ["drinking_water"], "go_bag": ["whistle"]},
        "ignored": {},
    }
    conn, _ = await _call(hass, ws.ws_wizard_apply, msg)
    assert _result(conn)["added_count"] == 2
    # run again: the names exist now, nothing is added
    conn, _ = await _call(hass, ws.ws_wizard_apply, msg)
    assert _result(conn)["added_count"] == 0 and _result(conn)["skipped_count"] == 2
    assert len(store.items) == 3
