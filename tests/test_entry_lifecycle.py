"""Legacy store adoption and store cleanup when a household is removed (real HA)."""

from __future__ import annotations

import asyncio
from typing import Any

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home.const import (
    DOMAIN,
    STORAGE_KEY_LEGACY,
    storage_key_for_entry,
)
from custom_components.ready_home.models import InventoryItem
from custom_components.ready_home.store import InventoryStore

LEGACY_DATA = {
    "items": [InventoryItem(id="a", name="Rice", quantity=2).to_dict()],
    "bucket_state": {},
}


pytestmark = pytest.mark.usefixtures("light_setup")


def _put_legacy(hass_storage: dict[str, Any]) -> None:
    hass_storage[STORAGE_KEY_LEGACY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY_LEGACY,
        "data": LEGACY_DATA,
    }


async def test_original_entry_adopts_the_legacy_store(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_legacy(hass_storage)
    store = InventoryStore(hass, "orig", adopt_legacy=True)
    await store.async_load()
    assert [i.name for i in store.items] == ["Rice"]


async def test_another_entry_never_adopts_the_legacy_store(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_legacy(hass_storage)
    store = InventoryStore(hass, "second")
    await store.async_load()
    assert store.items == []
    assert hass_storage[STORAGE_KEY_LEGACY]["data"] == LEGACY_DATA, "legacy file untouched"


async def test_setup_passes_adoption_only_to_the_original_entry(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put_legacy(hass_storage)
    other = MockConfigEntry(
        domain=DOMAIN, title="Cabin", unique_id="some-uuid", data={"name": "Cabin"}
    )
    other.add_to_hass(hass)
    assert await hass.config_entries.async_setup(other.entry_id)
    await hass.async_block_till_done()
    assert hass.data[DOMAIN][other.entry_id].store.items == []

    original = MockConfigEntry(
        domain=DOMAIN, title="Home", unique_id=DOMAIN, data={"name": "Home"}
    )
    original.add_to_hass(hass)
    assert await hass.config_entries.async_setup(original.entry_id)
    await hass.async_block_till_done()
    assert [i.name for i in hass.data[DOMAIN][original.entry_id].store.items] == ["Rice"]


async def test_removing_an_entry_deletes_its_store_file(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home", unique_id=DOMAIN, data={"name": "Home"}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    store = hass.data[DOMAIN][entry.entry_id].store
    await store.async_add(InventoryItem(name="Beans", quantity=1))
    key = storage_key_for_entry(entry.entry_id)

    # The add is only scheduled (delayed save); removal must not be undone by it.
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    await asyncio.sleep(0.3)  # let any leftover delayed save fire
    await hass.async_block_till_done()

    assert entry.entry_id not in [e.entry_id for e in hass.config_entries.async_entries(DOMAIN)]
    assert key not in hass_storage
    assert DOMAIN not in hass.data


async def test_removing_one_entry_keeps_the_other_store(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    entries = []
    for name, uid in (("Home", DOMAIN), ("Cabin", "uuid-2")):
        e = MockConfigEntry(domain=DOMAIN, title=name, unique_id=uid, data={"name": name})
        e.add_to_hass(hass)
        assert await hass.config_entries.async_setup(e.entry_id)
        await hass.async_block_till_done()
        await hass.data[DOMAIN][e.entry_id].store.async_add(InventoryItem(name=name, quantity=1))
        entries.append(e)
    home, cabin = entries

    await hass.config_entries.async_remove(cabin.entry_id)
    await hass.async_block_till_done()
    await asyncio.sleep(0.3)  # let any leftover delayed save fire
    await hass.async_block_till_done()

    assert storage_key_for_entry(cabin.entry_id) not in hass_storage
    assert home.state is ConfigEntryState.LOADED
    saved = hass_storage[storage_key_for_entry(home.entry_id)]["data"]["items"]
    assert [i["name"] for i in saved] == ["Home"]


async def test_unloading_flushes_a_pending_save(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN, title="Home", unique_id=DOMAIN, data={"name": "Home"}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await hass.data[DOMAIN][entry.entry_id].store.async_add(
        InventoryItem(name="Beans", quantity=3)
    )
    assert await hass.config_entries.async_unload(entry.entry_id)
    saved = hass_storage[storage_key_for_entry(entry.entry_id)]["data"]["items"]
    assert [i["name"] for i in saved] == ["Beans"]
