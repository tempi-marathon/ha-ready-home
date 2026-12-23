"""Several households side by side on real Home Assistant (isolation matrix)."""

from __future__ import annotations

import asyncio
from typing import Any
from unittest.mock import MagicMock

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_mock_service,
)

from custom_components.ready_home import websocket_api as ws
from custom_components.ready_home.const import (
    DOMAIN,
    EVENT_ITEM_LOW_STOCK,
    storage_key_for_entry,
)
from custom_components.ready_home.helpers import get_coordinator, households_payload
from custom_components.ready_home.models import InventoryItem

pytestmark = pytest.mark.usefixtures("light_setup")


async def _setup(
    hass: HomeAssistant,
    name: str,
    unique_id: str,
    options: dict[str, Any] | None = None,
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"number_of_people": 2, "country": "NL", **(options or {})},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def two(hass: HomeAssistant) -> tuple[MockConfigEntry, MockConfigEntry]:
    home = await _setup(hass, "Home", DOMAIN)
    cabin = await _setup(hass, "Cabin", "uuid-cabin", {"country": "DE"})
    return home, cabin


async def _call(hass: HomeAssistant, service: str, data: dict[str, Any], **kw: Any) -> Any:
    return await hass.services.async_call(
        DOMAIN, service, data, blocking=True, return_response=kw.get("response", False)
    )


def _names(hass: HomeAssistant, entry: MockConfigEntry) -> list[str]:
    return sorted(i.name for i in hass.data[DOMAIN][entry.entry_id].store.items)


def _states(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, str]:
    reg = er.async_get(hass)
    return {
        e.entity_id: hass.states.get(e.entity_id).state
        for e in er.async_entries_for_config_entry(reg, entry.entry_id)
    }


def _conn() -> MagicMock:
    conn = MagicMock()
    conn.subscriptions = {}
    conn.user.id = None
    return conn


async def _ws(hass: HomeAssistant, handler: Any, conn: MagicMock, msg: dict[str, Any]) -> None:
    """Run an ``async_response`` websocket handler to completion."""
    handler(hass, conn, msg)
    await hass.async_block_till_done()


# --- identity: entity ids, devices -------------------------------------------------


async def test_entity_ids_do_not_collide_and_original_keeps_its_ids(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    reg = er.async_get(hass)
    home_ids = {e.entity_id for e in er.async_entries_for_config_entry(reg, home.entry_id)}
    cabin_ids = {e.entity_id for e in er.async_entries_for_config_entry(reg, cabin.entry_id)}
    assert "sensor.ready_home_readiness" in home_ids
    assert "binary_sensor.ready_home_needs_attention" in home_ids
    assert "sensor.ready_home_cabin_readiness" in cabin_ids
    assert "binary_sensor.ready_home_cabin_needs_attention" in cabin_ids
    assert not home_ids & cabin_ids
    assert not any(i.endswith("_2") for i in home_ids | cabin_ids)
    unique = [e.unique_id for e in reg.entities.values() if e.platform == DOMAIN]
    assert len(unique) == len(set(unique))
    dev = dr.async_get(hass)
    d_home = dev.async_get_device_by_identifier((DOMAIN, home.entry_id), home.entry_id)
    d_cabin = dev.async_get_device_by_identifier((DOMAIN, cabin.entry_id), cabin.entry_id)
    assert d_home.name == "Ready Home" and d_cabin.name == "Ready Home Cabin"


# --- inventory / services -----------------------------------------------------------


async def test_service_calls_need_a_household_with_several(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    for service, data in (
        ("add_item", {"name": "Rice", "quantity": 1}),
        ("list_items", {}),
        ("export_inventory", {}),
        ("import_inventory", {"items": [], "mode": "merge"}),
        ("apply_kit_template", {"template_id": "first_aid"}),
        ("push_restock_list", {"entity_id": "todo.x"}),
        ("remove_item", {"name": "Rice"}),
        ("update_item", {"name": "Rice", "quantity": 2}),
        ("adjust_quantity", {"name": "Rice", "delta": 1}),
    ):
        with pytest.raises(ServiceValidationError, match="household"):
            await _call(hass, service, data, response=True)
    with pytest.raises(ServiceValidationError, match="Unknown Ready Home household"):
        await _call(hass, "add_item", {"name": "Rice", "quantity": 1, "config_entry_id": "nope"})
    assert _names(hass, home) == _names(hass, cabin) == []


async def test_inventory_operations_stay_in_their_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    await _call(hass, "add_item", {"name": "Rice", "quantity": 3, "config_entry_id": home.entry_id})
    await hass.async_block_till_done()
    home_before = _states(hass, home)
    home_items = [i.to_dict() for i in hass.data[DOMAIN][home.entry_id].store.items]

    cid = {"config_entry_id": cabin.entry_id}
    await _call(hass, "add_item", {"name": "Beans", "quantity": 1, **cid})
    await _call(hass, "update_item", {"name": "Beans", "quantity": 5, **cid})
    await _call(hass, "adjust_quantity", {"name": "Beans", "delta": -2, **cid})
    await _call(hass, "add_item", {"name": "Tea", "quantity": 1, **cid})
    await _call(hass, "remove_item", {"name": "Tea", **cid})
    await _call(hass, "apply_kit_template", {"template_id": "first_aid", **cid})
    await _call(
        hass,
        "import_inventory",
        {"items": [InventoryItem(name="Salt", quantity=1).to_dict()], "mode": "merge", **cid},
    )
    await hass.async_block_till_done()
    assert "Salt" in _names(hass, cabin) and "Beans" in _names(hass, cabin)
    exported = await _call(hass, "export_inventory", cid, response=True)
    assert "Salt" in [i["name"] for i in exported["items"]]
    listed = await _call(hass, "list_items", cid, response=True)
    assert "Rice" not in str(listed)

    await _call(hass, "import_inventory", {"items": [], "mode": "replace", **cid})
    await hass.async_block_till_done()
    assert _names(hass, cabin) == []

    assert [i.to_dict() for i in hass.data[DOMAIN][home.entry_id].store.items] == home_items
    assert _names(hass, home) == ["Rice"]
    assert _states(hass, home) == home_before


async def test_sensors_follow_only_their_own_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    before = _states(hass, home)
    await _call(
        hass,
        "add_item",
        {
            "name": "Water",
            "quantity": 4,
            "category": "Water",
            "liters_per_unit": 1.5,
            "config_entry_id": cabin.entry_id,
        },
    )
    await hass.async_block_till_done()
    await hass.data[DOMAIN][cabin.entry_id].async_refresh()
    await hass.async_block_till_done()
    assert hass.states.get("sensor.ready_home_cabin_items").state == "1"
    assert hass.states.get("sensor.ready_home_items").state == "0"
    assert _states(hass, home) == before


async def test_ignores_template_ignores_and_import_export_are_per_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    from custom_components.ready_home.kit_templates import get_kit_template

    template = get_kit_template("first_aid")
    key = template.items[0].key
    conn = _conn()
    await _ws(
        hass,
        ws.ws_kit_templates_set_ignored,
        conn,
        {
            "id": 1,
            "type": f"{DOMAIN}/kit_templates/set_ignored",
            "template_id": "first_aid",
            "item_keys": [key],
            "ignored": True,
            "config_entry_id": cabin.entry_id,
        },
    )
    conn.send_result.assert_called_once()
    assert hass.data[DOMAIN][cabin.entry_id].store.ignored_template_items == {"first_aid": [key]}
    assert hass.data[DOMAIN][home.entry_id].store.ignored_template_items == {}

    for entry, ignored in ((home, False), (cabin, True)):
        conn = _conn()
        await _ws(
            hass,
            ws.ws_kit_templates_list,
            conn,
            {"id": 2, "type": f"{DOMAIN}/kit_templates/list", "config_entry_id": entry.entry_id},
        )
        tpl = next(
            t for t in conn.send_result.call_args.args[1]["templates"] if t["id"] == "first_aid"
        )
        flags = {i["key"]: i["ignored"] for i in tpl["items"]}
        assert flags[key] is ignored

    exported = await _call(
        hass, "export_inventory", {"config_entry_id": cabin.entry_id}, response=True
    )
    assert exported["ignored_template_items"] == {"first_aid": [key]}
    await _call(
        hass,
        "import_inventory",
        {
            "items": exported["items"],
            "mode": "replace",
            "config_entry_id": home.entry_id,
            "ignored_template_items": {},
        },
    )
    assert hass.data[DOMAIN][cabin.entry_id].store.ignored_template_items == {"first_aid": [key]}


# --- events -------------------------------------------------------------------------


async def test_event_names_only_the_household_where_it_happened(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    events = async_capture_events(hass, EVENT_ITEM_LOW_STOCK)
    await _call(
        hass,
        "add_item",
        {"name": "Lamp", "quantity": 1, "desired_quantity": 4, "config_entry_id": cabin.entry_id},
    )
    await hass.data[DOMAIN][cabin.entry_id].async_refresh()
    await hass.async_block_till_done()
    assert len(events) == 1
    assert events[0].data["config_entry_id"] == cabin.entry_id
    assert events[0].data["household"] == "Cabin"
    assert events[0].data["item"]["name"] == "Lamp"


# --- restock ------------------------------------------------------------------------


async def test_restock_push_only_targets_that_households_list(hass: HomeAssistant) -> None:
    home = await _setup(hass, "Home", DOMAIN, {"todo_entity_id": "todo.home"})
    cabin = await _setup(
        hass,
        "Cabin",
        "uuid-cabin",
        {"todo_entity_id": "todo.cabin", "auto_push_restock": True},
    )
    calls = async_mock_service(hass, "todo", "add_item")
    await _call(
        hass,
        "add_item",
        {"name": "Lamp", "quantity": 1, "desired_quantity": 4, "config_entry_id": cabin.entry_id},
    )
    await hass.data[DOMAIN][cabin.entry_id].async_refresh()
    await hass.async_block_till_done()
    assert calls, "Cabin pushed its low-stock item"
    assert all("todo.cabin" in str(c.data) for c in calls)
    assert all("todo.home" not in str(c.data) for c in calls)
    calls.clear()
    await _call(hass, "push_restock_list", {"config_entry_id": home.entry_id}, response=True)
    assert calls == [], "Home has no low-stock items; nothing pushed"


# --- websocket ----------------------------------------------------------------------


async def test_websocket_rejects_missing_or_unknown_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    for handler, extra in (
        (ws.ws_items_list, {}),
        (ws.ws_settings, {}),
        (ws.ws_subscribe, {}),
        (ws.ws_kit_templates_list, {}),
        (
            ws.ws_kit_templates_set_ignored,
            {"template_id": "first_aid", "item_keys": [], "ignored": True},
        ),
    ):
        conn = _conn()
        await _ws(hass, handler, conn, {"id": 1, "type": "x", **extra})
        assert conn.send_error.call_args.args[1] == "config_entry_required", handler
        conn = _conn()
        await _ws(hass, handler, conn, {"id": 1, "type": "x", "config_entry_id": "nope", **extra})
        assert conn.send_error.call_args.args[1] == "unknown_household", handler


async def test_websocket_reads_name_the_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    for entry, name, country in ((home, "Home", "NL"), (cabin, "Cabin", "DE")):
        conn = _conn()
        await _ws(hass, ws.ws_settings, conn, {"id": 1, "config_entry_id": entry.entry_id})
        payload = conn.send_result.call_args.args[1]
        assert (payload["household_name"], payload["country"]) == (name, country)
        assert payload["config_entry_id"] == entry.entry_id
        assert payload["setup_pending"] is False


async def test_households_list_and_subscribe(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    conn = _conn()
    ws.ws_households_list(hass, conn, {"id": 1})
    listed = conn.send_result.call_args.args[1]["households"]
    assert [h["config_entry_id"] for h in listed] == [home.entry_id, cabin.entry_id]
    assert listed[1] == {
        "config_entry_id": cabin.entry_id,
        "name": "Cabin",
        "country": "DE",
        "setup_pending": False,
        "loaded": True,
    }

    conn = _conn()
    ws.ws_households_subscribe(hass, conn, {"id": 7})
    assert len(conn.send_message.call_args_list) == 1  # initial list
    conn.send_message.reset_mock()

    # Rename and country change push the new list.
    hass.config_entries.async_update_entry(
        cabin,
        title="Lake house",
        data={"name": "Lake house"},
        options={**cabin.options, "country": "BE"},
    )
    await hass.async_block_till_done()
    pushed = conn.send_message.call_args.args[0]["event"]["households"]
    assert {h["name"]: h["country"] for h in pushed}["Lake house"] == "BE"

    # Unload, setup, remove each push; removal never lists the removed household.
    conn.send_message.reset_mock()
    await hass.config_entries.async_unload(cabin.entry_id)
    await hass.async_block_till_done()
    last = conn.send_message.call_args.args[0]["event"]["households"]
    assert [h["loaded"] for h in last] == [True, False]
    await hass.config_entries.async_setup(cabin.entry_id)
    await hass.async_block_till_done()
    last = conn.send_message.call_args.args[0]["event"]["households"]
    assert [h["loaded"] for h in last] == [True, True]
    await hass.config_entries.async_remove(cabin.entry_id)
    await hass.async_block_till_done()
    last = conn.send_message.call_args.args[0]["event"]["households"]
    assert [h["config_entry_id"] for h in last] == [home.entry_id]

    # Unsubscribing stops the pushes.
    conn.subscriptions[7]()
    conn.send_message.reset_mock()
    hass.config_entries.async_update_entry(home, options={**home.options, "country": "FR"})
    await hass.async_block_till_done()
    conn.send_message.assert_not_called()


async def test_barcode_lookup_works_with_two_households(
    hass: HomeAssistant,
    two: tuple[MockConfigEntry, MockConfigEntry],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def fake(hass_: Any, barcode: str, **_: Any) -> dict[str, Any]:
        return {"name": "Beans", "barcode": barcode}

    monkeypatch.setattr(ws, "lookup_product", fake)
    conn = _conn()
    await _ws(hass, ws.ws_barcode_lookup, conn, {"id": 1, "barcode": "5449000000996"})
    assert conn.send_result.call_args.args[1]["name"] == "Beans"


# --- country / settings isolation -----------------------------------------------------


async def test_country_and_settings_changes_only_touch_their_household(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    home_settings = hass.data[DOMAIN][home.entry_id].settings
    hass.config_entries.async_update_entry(
        cabin, options={**cabin.options, "country": "BE", "number_of_people": 5}
    )
    await hass.async_block_till_done()
    assert hass.data[DOMAIN][cabin.entry_id].settings.country == "BE"
    assert hass.data[DOMAIN][cabin.entry_id].settings.number_of_people == 5
    assert hass.data[DOMAIN][home.entry_id].settings == home_settings
    assert home.options["country"] == "NL"


@pytest.mark.parametrize(
    ("ha_country", "expected"), [("DE", "de"), ("JP", "other"), (None, "other")]
)
async def test_new_household_prefills_country_from_home_assistant(
    hass: HomeAssistant, ha_country: str | None, expected: str
) -> None:
    await _setup(hass, "Home", DOMAIN)  # the migrated original stays NL
    hass.config.country = ha_country
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    for marker in result["data_schema"].schema:
        if str(marker) == "country":
            assert marker.default() == expected


# --- lifecycle ----------------------------------------------------------------------


async def test_panel_and_services_stay_until_the_last_household_unloads(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    assert await hass.config_entries.async_unload(cabin.entry_id)
    assert hass.services.has_service(DOMAIN, "add_item")
    # One loaded household again: calls without an id resolve to it (as before).
    assert get_coordinator(hass) is hass.data[DOMAIN][home.entry_id]
    assert await hass.config_entries.async_reload(home.entry_id)
    await hass.async_block_till_done()
    assert hass.services.has_service(DOMAIN, "add_item")
    assert await hass.config_entries.async_unload(home.entry_id)
    assert not hass.services.has_service(DOMAIN, "add_item")
    assert DOMAIN not in hass.data


async def test_reloading_one_household_leaves_the_other_running(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1, "config_entry_id": home.entry_id})
    coord = hass.data[DOMAIN][home.entry_id]
    assert await hass.config_entries.async_reload(cabin.entry_id)
    await hass.async_block_till_done()
    assert hass.data[DOMAIN][home.entry_id] is coord
    assert _names(hass, home) == ["Rice"]


async def test_removing_one_household_leaves_the_other_intact(
    hass: HomeAssistant, hass_storage: dict[str, Any], two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1, "config_entry_id": home.entry_id})
    await _call(
        hass, "add_item", {"name": "Beans", "quantity": 1, "config_entry_id": cabin.entry_id}
    )
    await hass.data[DOMAIN][home.entry_id].async_refresh()
    await asyncio.sleep(0.2)
    await hass.async_block_till_done()
    assert storage_key_for_entry(cabin.entry_id) in hass_storage
    home_states = _states(hass, home)

    await hass.config_entries.async_remove(cabin.entry_id)
    await hass.async_block_till_done()
    await asyncio.sleep(0.2)

    assert storage_key_for_entry(cabin.entry_id) not in hass_storage
    reg = er.async_get(hass)
    assert not er.async_entries_for_config_entry(reg, cabin.entry_id)
    assert (
        dr.async_get(hass).async_get_device_by_identifier((DOMAIN, cabin.entry_id), cabin.entry_id)
        is None
    )
    assert home.state is ConfigEntryState.LOADED
    assert _names(hass, home) == ["Rice"]
    assert _states(hass, home) == home_states
    assert hass.services.has_service(DOMAIN, "add_item")
    # Back to one household: calls without an id work again.
    await _call(hass, "add_item", {"name": "Tea", "quantity": 1})
    assert _names(hass, home) == ["Rice", "Tea"]

    # Re-adding the same name starts clean.
    again = await _setup(hass, "Cabin", "uuid-new")
    assert _names(hass, again) == []

    # Removing the last household removes the services.
    await hass.config_entries.async_remove(again.entry_id)
    await hass.config_entries.async_remove(home.entry_id)
    await hass.async_block_till_done()
    assert not hass.services.has_service(DOMAIN, "add_item")


async def test_a_broken_store_only_breaks_its_own_household(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    bad = MockConfigEntry(
        domain=DOMAIN,
        title="Cabin",
        unique_id="uuid-cabin",
        entry_id="cabin1",
        minor_version=2,
        data={"name": "Cabin"},
        options={"country": "DE"},
    )
    key = storage_key_for_entry("cabin1")
    hass_storage[key] = {"version": 1, "minor_version": 1, "key": key, "data": ["garbage"]}
    home = await _setup(hass, "Home", DOMAIN)
    bad.add_to_hass(hass)
    assert not await hass.config_entries.async_setup(bad.entry_id)
    await hass.async_block_till_done()
    assert bad.state is ConfigEntryState.SETUP_ERROR
    assert list(hass.data[DOMAIN]) == [home.entry_id]
    # The failed household does not count: calls without an id still hit Home.
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1})
    assert _names(hass, home) == ["Rice"]
    listed = households_payload(hass)
    assert {h["name"]: h["loaded"] for h in listed} == {"Home": True, "Cabin": False}


async def test_garbage_items_in_one_store_do_not_affect_the_other(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    key = storage_key_for_entry("cabin2")
    hass_storage[key] = {
        "version": 1,
        "minor_version": 1,
        "key": key,
        "data": {
            "items": [{"nonsense": True}, InventoryItem(name="Ok", quantity=1).to_dict()],
            "bucket_state": "bad",
        },
    }
    home = await _setup(hass, "Home", DOMAIN)
    cabin = MockConfigEntry(
        domain=DOMAIN,
        title="Cabin",
        unique_id="uuid-cabin",
        entry_id="cabin2",
        minor_version=2,
        data={"name": "Cabin"},
        options={"country": "DE"},
    )
    cabin.add_to_hass(hass)
    await hass.config_entries.async_setup(cabin.entry_id)
    await hass.async_block_till_done()
    assert home.state is ConfigEntryState.LOADED
    assert _names(hass, home) == []


async def test_a_household_that_is_not_loaded_does_not_block_creating_another(
    hass: HomeAssistant,
) -> None:
    home = await _setup(hass, "Home", DOMAIN)
    parked = MockConfigEntry(
        domain=DOMAIN,
        title="Shed",
        unique_id="uuid-shed",
        minor_version=2,
        data={"name": "Shed"},
        options={"country": "NL"},
    )
    parked.add_to_hass(hass)  # known but never set up (not loaded)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Cabin", "country": "de"}
    )
    await hass.async_block_till_done()
    assert result["type"].value == "create_entry"
    assert home.state is ConfigEntryState.LOADED
    assert parked.state is ConfigEntryState.NOT_LOADED
    assert {h["name"]: h["loaded"] for h in households_payload(hass)} == {
        "Home": True,
        "Shed": False,
        "Cabin": True,
    }


async def test_concurrent_startup_of_several_households(hass: HomeAssistant) -> None:
    entries = []
    for i in range(3):
        e = MockConfigEntry(
            domain=DOMAIN,
            title=f"H{i}",
            unique_id=f"u{i}",
            minor_version=2,
            data={"name": f"H{i}"},
            options={"country": "NL"},
        )
        e.add_to_hass(hass)
        entries.append(e)
    results = await asyncio.gather(*(hass.config_entries.async_setup(e.entry_id) for e in entries))
    await hass.async_block_till_done()
    assert all(results)
    assert len(hass.data[DOMAIN]) == 3


async def test_oldest_household_becomes_default_when_the_original_is_deleted(
    hass: HomeAssistant, two: tuple[MockConfigEntry, MockConfigEntry]
) -> None:
    home, cabin = two
    assert households_payload(hass)[0]["config_entry_id"] == home.entry_id
    await hass.config_entries.async_remove(home.entry_id)
    await hass.async_block_till_done()
    listed = households_payload(hass)
    assert [h["config_entry_id"] for h in listed] == [cabin.entry_id]
    # "Home" is free again for a new household.
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Home", "country": "nl"}
    )
    assert result["type"].value == "create_entry"
    await hass.async_block_till_done()


async def test_a_v0_4_1_shaped_entry_is_never_setup_pending(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Ready Home",
        unique_id=DOMAIN,
        minor_version=1,
        data={"name": "Ready Home"},
        options={"number_of_people": 3, "duration_hours": 72},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert "setup_pending" not in entry.options
    assert households_payload(hass)[0]["setup_pending"] is False
    conn = _conn()
    await _ws(hass, ws.ws_settings, conn, {"id": 1})
    assert conn.send_result.call_args.args[1]["setup_pending"] is False
    # Single household: no id needed on services or websocket (as before).
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1})
    await hass.data[DOMAIN][entry.entry_id].async_refresh()
    conn = _conn()
    await _ws(hass, ws.ws_items_list, conn, {"id": 2})
    assert [i["name"] for i in conn.send_result.call_args.args[1]["items"]] == ["Rice"]


async def test_a_pending_household_never_blocks_the_others(
    hass: HomeAssistant,
) -> None:
    home = await _setup(hass, "Home", DOMAIN)
    shed = await _setup(hass, "Shed", "uuid-shed", {"setup_pending": True})
    listed = {h["name"]: h for h in households_payload(hass)}
    assert listed["Shed"]["setup_pending"] is True and listed["Shed"]["loaded"] is True
    assert listed["Home"]["setup_pending"] is False
    # The pending household has its entities from the start; the other works.
    assert hass.states.get("sensor.ready_home_shed_readiness") is not None
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1, "config_entry_id": home.entry_id})
    assert _names(hass, home) == ["Rice"] and _names(hass, shed) == []


async def test_a_household_created_through_the_flow_is_pending_and_isolated(
    hass: HomeAssistant,
) -> None:
    """The flow only asks name and country; the new household never disturbs the others."""
    home = await _setup(hass, "Home", DOMAIN)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Shed", "country": "de"}
    )
    await hass.async_block_till_done()
    shed = result["result"]
    assert shed.options["setup_pending"] is True and "number_of_people" not in shed.options
    listed = {h["name"]: h for h in households_payload(hass)}
    assert listed["Shed"]["setup_pending"] is True and listed["Shed"]["country"] == "DE"
    assert listed["Home"]["setup_pending"] is False
    assert hass.states.get("sensor.ready_home_shed_readiness") is not None
    # Home keeps working and, with two households, still needs its id on services.
    await _call(hass, "add_item", {"name": "Rice", "quantity": 1, "config_entry_id": home.entry_id})
    assert _names(hass, home) == ["Rice"] and _names(hass, shed) == []
    # Setup pending has no say over the panel registration or the services.
    assert hass.services.has_service(DOMAIN, "add_item")


async def test_subscriber_sees_a_household_added_through_the_flow(hass: HomeAssistant) -> None:
    """An open panel (subscribed with one household) must get the new household live."""
    home = await _setup(hass, "Home", DOMAIN)
    conn = _conn()
    ws.ws_households_subscribe(hass, conn, {"id": 7})
    first = conn.send_message.call_args.args[0]["event"]["households"]
    assert [h["config_entry_id"] for h in first] == [home.entry_id]
    conn.send_message.reset_mock()

    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Cabin", "country": "nl"}
    )
    await hass.async_block_till_done()
    assert result["type"] == "create_entry"

    assert conn.send_message.call_count >= 1
    last = conn.send_message.call_args.args[0]["event"]["households"]
    assert [h["name"] for h in last] == ["Home", "Cabin"]
    assert [h["loaded"] for h in last] == [True, True]


# --- device name (no parentheses) ------------------------------------------------------


@pytest.mark.parametrize("name", ["Cabin", "Dogs & Cats", "Boat (old)", "Café", "Mum's place"])
def test_entity_id_slug_is_the_same_for_old_and_new_device_name(name: str) -> None:
    """Entity ids come from the device name; dropping the parentheses changes nothing."""
    from homeassistant.util import slugify

    assert slugify(f"Ready Home {name}") == slugify(f"Ready Home ({name})")


async def test_existing_device_is_renamed_without_duplicates(hass: HomeAssistant) -> None:
    """A device registered under the old name takes the new one on setup; ids stay."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Cabin",
        unique_id="uuid-cabin",
        version=1,
        minor_version=2,
        data={"name": "Cabin"},
        options={"number_of_people": 2, "country": "NL"},
    )
    entry.add_to_hass(hass)
    devices = dr.async_get(hass)
    old = devices.async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name="Ready Home (Cabin)",
    )
    reg = er.async_get(hass)
    old_entity = reg.async_get_or_create(
        "sensor",
        DOMAIN,
        f"{entry.entry_id}_readiness",
        config_entry=entry,
        device_id=old.id,
        suggested_object_id="ready_home_cabin_readiness",
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    found = [
        d
        for d in dr.async_entries_for_config_entry(devices, entry.entry_id)
        if (DOMAIN, entry.entry_id) in d.identifiers
    ]
    assert [d.id for d in found] == [old.id]
    assert found[0].name == "Ready Home Cabin"
    assert found[0].name_by_user is None
    assert reg.async_get(old_entity.entity_id) is not None
    assert reg.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_readiness") == (
        old_entity.entity_id
    )
    assert hass.states.get(old_entity.entity_id) is not None
