"""Upgrade tests: a v0.5.0 install meets the notification engine.

Fixtures in ``tests/fixtures/v0_5_0`` are what v0.5.0 stores (config entry and
inventory file). Real Home Assistant drives the entry through setup. Time is frozen so
the expiry dates in the fixture fall into known buckets.
"""

from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
)

from custom_components.ready_home.const import (
    DOMAIN,
    EVENT_NOTIFICATION_CREATED,
    NOTIFICATION_GRACE_DAYS,
    NOTIFICATION_HUB_KEY,
    NOTIFICATION_STORAGE_KEY,
    storage_key_for_entry,
)
from custom_components.ready_home.notification_store import get_hub
from custom_components.ready_home.readiness import supply_tone

FIXTURES = Path(__file__).parent / "fixtures" / "v0_5_0"
# "Old beans" (2026-08-01) is expired, "Rice" (2026-09-10) is in the 30-day window,
# "Bandages" (1 of 3) is low on stock.
TODAY = "2026-08-15 12:00:00+00:00"

pytestmark = pytest.mark.usefixtures("light_setup")


def _load(name: str) -> dict[str, Any]:
    data = json.loads((FIXTURES / name).read_text())
    data.pop("_comment", None)
    return data


def _entry(**option_overrides: Any) -> MockConfigEntry:
    raw = _load("entry.json")
    return MockConfigEntry(
        domain=raw["domain"],
        title=raw["title"],
        unique_id=raw["unique_id"],
        entry_id=raw["entry_id"],
        version=raw["version"],
        minor_version=raw["minor_version"],
        data=raw["data"],
        options={**raw["options"], **option_overrides},
    )


def _put_inventory(hass_storage: dict[str, Any]) -> None:
    raw = _load("store.json")
    hass_storage[raw["key"]] = {
        "version": raw["version"],
        "minor_version": raw["minor_version"],
        "key": raw["key"],
        "data": copy.deepcopy(raw["data"]),
    }


async def _start(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


def _notes(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    hub = get_hub(hass)
    assert hub is not None
    return {n.type: n for n in hub.for_entry(entry.entry_id)}


@pytest.fixture(autouse=True)
def _today(freezer: Any) -> Any:
    freezer.move_to(TODAY)
    return freezer


async def test_an_upgraded_install_starts_with_no_notification_file_and_raises_each_condition_once(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_inventory(hass_storage)
    assert NOTIFICATION_STORAGE_KEY not in hass_storage
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    entry = _entry()

    await _start(hass, entry)

    assert entry.state is ConfigEntryState.LOADED
    notes = _notes(hass, entry)
    assert {t: n.params["count"] for t, n in notes.items()} == {
        "stock_expired": 1,
        "stock_expiring": 1,
        "stock_low": 1,
    }
    assert {t: n.severity for t, n in notes.items()} == {
        "stock_expired": "warning",
        "stock_expiring": "info",  # 26 days away, nothing urgent
        "stock_low": "info",
    }
    # Readiness waits for the 7-day grace period after the upgrade.
    assert "readiness_low" not in notes
    # The three conditions, plus the one-off "What's new" (covered in test_whats_new.py).
    assert sorted(e.data["type"] for e in events) == [
        "stock_expired",
        "stock_expiring",
        "stock_low",
        "whats_new",
    ]
    assert all(e.data["rev"] == 1 for e in events)
    assert all(
        e.data["household"] == "Ready Home" for e in events if e.data["type"] != "whats_new"
    )

    # Another refresh and a full restart add nothing.
    coordinator = hass.data[DOMAIN][entry.entry_id]
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert len(events) == 4
    assert {n.type for n in get_hub(hass).for_entry(entry.entry_id)} == set(notes)  # type: ignore[union-attr]


async def test_readiness_appears_after_the_grace_period_and_matches_the_card_tone(
    hass: HomeAssistant, hass_storage: dict[str, Any], freezer: Any
) -> None:
    _put_inventory(hass_storage)
    entry = _entry()
    await _start(hass, entry)
    coordinator = hass.data[DOMAIN][entry.entry_id]

    freezer.tick(NOTIFICATION_GRACE_DAYS * 86400 - 60)
    await coordinator.async_refresh()
    assert "readiness_low" not in _notes(hass, entry)

    freezer.tick(120)
    await coordinator.async_refresh()
    await hass.async_block_till_done()
    note = _notes(hass, entry)["readiness_low"]
    tone = supply_tone(
        coordinator.data.assessment.supply_hours, coordinator.settings.duration_hours
    )
    assert tone in ("warn", "bad")
    assert note.params["tone"] == tone
    assert note.severity == ("warning" if tone == "bad" else "info")


async def test_nothing_existing_changes(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    raw_store = _load("store.json")
    raw_entry = _load("entry.json")
    _put_inventory(hass_storage)
    entry = _entry()
    await _start(hass, entry)
    coordinator = hass.data[DOMAIN][entry.entry_id]
    await coordinator.store.async_flush()

    # Config entry: only the country (already stored by 0.5.0), nothing from this slice.
    assert dict(entry.options) == raw_entry["options"]
    assert dict(entry.data) == raw_entry["data"]
    assert (entry.version, entry.minor_version) == (1, 2)

    # The inventory file keeps its key, its version and the keys v0.5.0 writes.
    saved = hass_storage[raw_store["key"]]
    assert saved["version"] == raw_store["version"]
    assert set(saved["data"]) <= {"items", "bucket_state", "ignored_template_items"}
    assert {i["id"] for i in saved["data"]["items"]} == {
        i["id"] for i in raw_store["data"]["items"]
    }
    # Only the two storage keys exist: the old one, and the new one older versions ignore.
    assert set(hass_storage) <= {raw_store["key"], NOTIFICATION_STORAGE_KEY}
    assert storage_key_for_entry(entry.entry_id) == raw_store["key"]

    # Entity ids are the ones v0.5.0 created; nothing new for notifications.
    ids = {e.entity_id for e in er.async_get(hass).entities.values() if e.platform == DOMAIN}
    assert ids == {
        "sensor.ready_home_readiness",
        "sensor.ready_home_water_readiness",
        "sensor.ready_home_food_readiness",
        "sensor.ready_home_pet_food_readiness",
        "sensor.ready_home_category_completeness",
        "sensor.ready_home_expired_items",
        "sensor.ready_home_expiring_items",
        "sensor.ready_home_low_stock_items",
        "sensor.ready_home_items",
        "sensor.ready_home_people",
        "sensor.ready_home_duration",
        "sensor.ready_home_food_target",
        "sensor.ready_home_water_target",
        "binary_sensor.ready_home_needs_attention",
    }
    # hass.data[DOMAIN] still means "loaded households"; the hub lives elsewhere.
    assert list(hass.data[DOMAIN]) == [entry.entry_id]
    assert hass.data[NOTIFICATION_HUB_KEY] is get_hub(hass)


async def test_the_inventory_file_is_readable_by_the_previous_version_after_the_upgrade(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """A downgrade reads the same inventory file; the notification file is just ignored."""
    from custom_components.ready_home.store import InventoryStore

    _put_inventory(hass_storage)
    entry = _entry()
    await _start(hass, entry)
    await hass.data[DOMAIN][entry.entry_id].store.async_flush()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    # InventoryStore is untouched by this release: it is what v0.5.0 runs.
    old_reader = InventoryStore(hass, entry.entry_id, adopt_legacy=True)
    await old_reader.async_load()
    assert {i.id for i in old_reader.items} == {"w1", "f1", "f2", "m1", "r1"}
    assert NOTIFICATION_STORAGE_KEY in hass_storage  # left on disk, unread by the old code


async def test_a_pending_household_gets_no_notifications_and_no_first_seen(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_inventory(hass_storage)
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    entry = _entry(setup_pending=True)
    await _start(hass, entry)

    hub = get_hub(hass)
    assert hub is not None
    assert hub.for_entry(entry.entry_id) == []
    assert hub.first_seen(entry.entry_id) is None
    assert events == []
    # The pending household still counts as a loaded household.
    assert list(hass.data[DOMAIN]) == [entry.entry_id]


@pytest.mark.parametrize(
    "garbage",
    ["not a dict", {"notifications": "nope"}, {"notifications": {"a": 1}, "user_state": 7}, None],
)
async def test_a_corrupt_notification_file_is_harmless(
    hass: HomeAssistant, hass_storage: dict[str, Any], garbage: Any
) -> None:
    _put_inventory(hass_storage)
    hass_storage[NOTIFICATION_STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": NOTIFICATION_STORAGE_KEY,
        "data": garbage,
    }
    entry = _entry()
    await _start(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    assert set(_notes(hass, entry)) == {"stock_expired", "stock_expiring", "stock_low"}


async def test_a_notification_file_from_a_future_version_is_left_alone(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_inventory(hass_storage)
    hass_storage[NOTIFICATION_STORAGE_KEY] = {
        "version": 9,
        "minor_version": 1,
        "key": NOTIFICATION_STORAGE_KEY,
        "data": {"from": "the future"},
    }
    entry = _entry()
    await _start(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass_storage[NOTIFICATION_STORAGE_KEY]["data"] == {"from": "the future"}


async def test_an_install_without_inventory_raises_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    entry = _entry()
    await _start(hass, entry)
    assert _notes(hass, entry) == {}
    assert [e.data["type"] for e in events] == ["whats_new"]  # an existing install
