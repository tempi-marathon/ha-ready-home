"""Upgrade tests: data exactly as Ready Home v0.4.1 stored it, loaded by this code.

Fixtures in ``tests/fixtures/v0_4_1`` are captured from what v0.4.1 writes
(config flow ``user`` step plus options flow, and ``InventoryStore._data_to_save``).
Real Home Assistant (pytest-homeassistant-custom-component) drives the entry
through the real migration and setup.
"""

from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home import async_migrate_entry
from custom_components.ready_home.const import DOMAIN
from custom_components.ready_home.helpers import migrate_entry_options
from custom_components.ready_home.models import ReadinessSettings

FIXTURES = Path(__file__).parent / "fixtures" / "v0_4_1"


def _load(name: str) -> dict[str, Any]:
    data = json.loads((FIXTURES / name).read_text())
    data.pop("_comment", None)
    return data


def _entry_from_fixture(name: str, **overrides: Any) -> MockConfigEntry:
    raw = _load(name)
    kwargs: dict[str, Any] = {
        "domain": raw["domain"],
        "title": raw["title"],
        "unique_id": raw["unique_id"],
        "entry_id": raw["entry_id"],
        "version": raw["version"],
        "minor_version": raw["minor_version"],
        "data": raw["data"],
        "options": raw["options"],
    }
    kwargs.update(overrides)
    return MockConfigEntry(**kwargs)


pytestmark = pytest.mark.usefixtures("light_setup")


def _store_file(hass_storage: dict[str, Any], name: str) -> None:
    raw = _load(name)
    hass_storage[raw["key"]] = {
        "version": raw["version"],
        "minor_version": raw["minor_version"],
        "key": raw["key"],
        "data": copy.deepcopy(raw["data"]),
    }


@pytest.mark.parametrize("fixture", ["entry.json", "entry_legacy.json"])
def test_migration_adds_only_country_to_v0_4_1_options(fixture: str) -> None:
    raw = _load(fixture)
    assert (raw["version"], raw["minor_version"]) == (1, 1)
    options, changed = migrate_entry_options(1, 1, copy.deepcopy(raw["options"]), "BE")
    assert changed is True
    assert options == {**raw["options"], "country": "BE"}
    assert "setup_pending" not in options
    # Every v0.4.1 key keeps exactly its value.
    assert all(options[k] == v for k, v in raw["options"].items())


@pytest.mark.parametrize("fixture", ["entry.json", "entry_legacy.json"])
async def test_real_migration_keeps_everything(hass: HomeAssistant, fixture: str) -> None:
    hass.config.country = "BE"
    raw = _load(fixture)
    entry = _entry_from_fixture(fixture)
    entry.add_to_hass(hass)

    assert await async_migrate_entry(hass, entry) is True

    assert (entry.version, entry.minor_version) == (1, 2)
    assert dict(entry.options) == {**raw["options"], "country": "BE"}
    assert dict(entry.data) == raw["data"]
    assert entry.title == raw["title"]
    assert entry.unique_id == raw["unique_id"] == DOMAIN
    assert entry.entry_id == raw["entry_id"]
    assert ReadinessSettings.from_options(dict(entry.options)).setup_pending is False

    # Running it again changes nothing.
    snapshot = (dict(entry.options), entry.minor_version)
    assert await async_migrate_entry(hass, entry) is True
    assert (dict(entry.options), entry.minor_version) == snapshot


@pytest.mark.parametrize("store_fixture", ["store.json", "store_with_ignores.json"])
async def test_full_upgrade_of_the_main_install(
    hass: HomeAssistant, hass_storage: dict[str, Any], store_fixture: str
) -> None:
    """Start the integration with a v0.4.1 entry and store: nothing may change."""
    hass.config.country = "BE"
    raw_entry = _load("entry.json")
    raw_store = _load(store_fixture)
    _store_file(hass_storage, store_fixture)
    entry = _entry_from_fixture("entry.json")
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert (entry.version, entry.minor_version) == (1, 2)
    assert dict(entry.options) == {**raw_entry["options"], "country": "BE"}
    assert dict(entry.data) == raw_entry["data"]
    assert entry.unique_id == DOMAIN

    coordinator = hass.data[DOMAIN][entry.entry_id]
    assert coordinator.settings.country == "BE"
    assert coordinator.settings.setup_pending is False

    # Items: same ids, names and quantities; the legacy 'resource' item survives.
    expected = {i["id"]: i for i in raw_store["data"]["items"]}
    items = {i.id: i for i in coordinator.store.items}
    assert set(items) == set(expected)
    for item_id, original in expected.items():
        assert items[item_id].name == original["name"]
        assert items[item_id].quantity == original["quantity"]
        assert items[item_id].desired_quantity == original["desired_quantity"]
    assert items["r1"].category == "Staples"
    # (Bucket state is recomputed by the first refresh, exactly as in v0.4.1; it is
    # checked on a bare store in test_store_file_loads_unchanged below.)
    if "ignored_template_items" in raw_store["data"]:
        # The name-based ignore is mapped to its stable key; nothing is dropped.
        assert coordinator.store.ignored_template_items == {
            "first_aid": ["thermometer", "bandages_gauze"]
        }

    # Store file: still version 1, written (if at all) in the same shape.
    await coordinator.store.async_save_now()
    saved = hass_storage[raw_store["key"]]
    assert saved["version"] == 1
    assert {i["id"] for i in saved["data"]["items"]} == set(expected)
    assert set(saved["data"]) - {"ignored_template_items"} == {"items", "bucket_state"}

    # Entity registry and device: same unique ids and identifiers as before.
    ent_reg = er.async_get(hass)
    unique_ids = {
        e.unique_id for e in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
    }
    assert unique_ids
    assert all(u.startswith(f"{entry.entry_id}_") for u in unique_ids)
    device = dr.async_get(hass).async_get_device_by_identifier(
        (DOMAIN, entry.entry_id), entry.entry_id
    )
    assert device is not None
    entity_ids = {
        e.entity_id for e in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
    }
    assert "sensor.ready_home_readiness" in entity_ids or any(
        e.startswith("sensor.ready_home") for e in entity_ids
    )

    # A second start (unload + load) leaves the same entities and options.
    options_after = dict(entry.options)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert dict(entry.options) == options_after
    assert {
        e.unique_id for e in er.async_entries_for_config_entry(ent_reg, entry.entry_id)
    } == unique_ids


@pytest.mark.parametrize("store_fixture", ["store.json", "store_with_ignores.json"])
async def test_store_file_loads_unchanged(
    hass: HomeAssistant, hass_storage: dict[str, Any], store_fixture: str
) -> None:
    """The v1 store file is read as is, including bucket state and the legacy item."""
    from custom_components.ready_home.store import InventoryStore

    raw_store = _load(store_fixture)
    _store_file(hass_storage, store_fixture)
    store = InventoryStore(hass, _load("entry.json")["entry_id"], adopt_legacy=True)
    await store.async_load()

    assert {i.id for i in store.items} == {i["id"] for i in raw_store["data"]["items"]}
    assert store.get_bucket_state() == raw_store["data"]["bucket_state"]
    assert store.legacy_food_categories == {"Staples"}
    # Loading never rewrites the file unless something had to be converted.
    assert hass_storage[raw_store["key"]]["version"] == 1


async def test_legacy_shaped_entry_still_loads(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Options from before age categories and pets, and data without a name."""
    hass.config.country = "BE"
    raw = _load("entry_legacy.json")
    entry = _entry_from_fixture("entry_legacy.json")
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert entry.options["country"] == "BE"
    assert entry.options["number_of_people"] == raw["options"]["number_of_people"]
    assert "count_adults" not in entry.options, "no age categories invented"
    assert "pets" not in entry.options
    assert entry.data["name"] == "Home"  # pre-existing behaviour: name backfilled
    assert hass.data[DOMAIN][entry.entry_id].settings.age_categories is None


async def test_migration_failure_leaves_the_entry_loadable(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    hass.config.country = "BE"
    raw = _load("entry.json")
    entry = _entry_from_fixture("entry.json")
    entry.add_to_hass(hass)

    def _boom(*_a: Any, **_k: Any) -> Any:
        raise RuntimeError("disk full")

    monkeypatch.setattr("custom_components.ready_home.helpers.migrate_entry_options", _boom)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert (entry.version, entry.minor_version) == (1, 1)
    assert dict(entry.options) == raw["options"]
    # Never labelled Dutch (or Belgian) by guess: reads as Other until the retry works.
    assert hass.data[DOMAIN][entry.entry_id].settings.country == "OTHER"

    # The next start retries and now uses Home Assistant's country.
    monkeypatch.undo()
    assert await async_migrate_entry(hass, entry) is True
    assert (entry.version, entry.minor_version) == (1, 2)
    assert dict(entry.options) == {**raw["options"], "country": "BE"}


async def test_future_major_version_is_refused(hass: HomeAssistant) -> None:
    entry = _entry_from_fixture("entry.json", version=2)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id) is False
    assert entry.state is ConfigEntryState.MIGRATION_ERROR


async def test_v0_4_1_code_loads_an_entry_saved_by_this_version(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Downgrade: v0.4.1 has MINOR_VERSION 1 and no ``async_migrate_entry``.

    Home Assistant must still load an entry saved with minor version 2 and extra
    option keys, and v0.4.1's own parsing must ignore them. v0.4.1 itself cannot
    be executed here, so its relevant behaviour is reproduced: the flow handler's
    version constants and the absence of the migration hook.
    """
    from custom_components.ready_home import config_flow

    monkeypatch.setattr(config_flow.ReadyHomeConfigFlow, "MINOR_VERSION", 1)
    monkeypatch.delattr("custom_components.ready_home.async_migrate_entry")

    raw = _load("entry.json")
    entry = _entry_from_fixture(
        "entry.json", minor_version=2, options={**raw["options"], "country": "DE"}
    )
    entry.add_to_hass(hass)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.LOADED
    assert entry.minor_version == 2
    # Unknown keys are ignored by the settings parser (which v0.4.1 shares).
    assert dict(entry.options)["country"] == "DE"
