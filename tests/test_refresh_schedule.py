"""Refresh timing under real Home Assistant: quiet when idle, still on change and daily."""

from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.ready_home.const import DOMAIN
from custom_components.ready_home.coordinator import ReadyHomeCoordinator
from custom_components.ready_home.models import InventoryItem

pytestmark = pytest.mark.usefixtures("light_setup")


async def _setup(hass: HomeAssistant) -> tuple[MockConfigEntry, ReadyHomeCoordinator]:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Home",
        unique_id=DOMAIN,
        version=1,
        minor_version=2,
        data={"name": "Home"},
        options={"number_of_people": 2, "country": "NL"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, hass.data[DOMAIN][entry.entry_id]


@pytest.fixture
def refreshes(monkeypatch: pytest.MonkeyPatch) -> list[int]:
    """One entry per coordinator recompute."""
    calls: list[int] = []
    original = ReadyHomeCoordinator._async_update_data

    async def counting(self: ReadyHomeCoordinator) -> Any:
        calls.append(1)
        return await original(self)

    monkeypatch.setattr(ReadyHomeCoordinator, "_async_update_data", counting)
    return calls


async def test_idle_household_does_not_refresh_continuously(
    hass: HomeAssistant, refreshes: list[int]
) -> None:
    _entry, coord = await _setup(hass)
    assert coord.update_interval is None
    assert len(refreshes) == 1  # the startup refresh

    # Real time: the old bug re-requested every 0.25 s (about 4 per second).
    await asyncio.sleep(1.5)
    await hass.async_block_till_done()
    assert len(refreshes) == 1

    # Fake clock: ten minutes pass without any change.
    now = dt_util.utcnow()
    for minute in range(1, 11):
        async_fire_time_changed(hass, now + timedelta(minutes=minute))
        await hass.async_block_till_done()
    await asyncio.sleep(0.5)
    assert len(refreshes) == 1


async def test_item_change_refreshes_once_after_debounce(
    hass: HomeAssistant, refreshes: list[int]
) -> None:
    _entry, coord = await _setup(hass)
    before = len(refreshes)
    for n in range(3):
        await coord.store.async_add(InventoryItem(name=f"Thing {n}", quantity=1))
    await asyncio.sleep(0.8)  # debounce is 0.25 s
    await hass.async_block_till_done()
    assert len(refreshes) == before + 1  # the burst is coalesced
    assert len(coord.data.items) == 3
    await asyncio.sleep(0.8)
    assert len(refreshes) == before + 1  # and nothing follows


async def test_settings_change_refreshes(
    hass: HomeAssistant, refreshes: list[int]
) -> None:
    _entry, coord = await _setup(hass)
    before = len(refreshes)
    coord.update_settings(coord.settings)
    await asyncio.sleep(0.6)
    await hass.async_block_till_done()
    assert len(refreshes) == before + 1


async def test_manual_refresh_works(hass: HomeAssistant, refreshes: list[int]) -> None:
    _entry, coord = await _setup(hass)
    before = len(refreshes)
    await coord.async_refresh()
    assert len(refreshes) == before + 1
    await asyncio.sleep(0.6)
    assert len(refreshes) == before + 1


@pytest.mark.parametrize(
    "time_zone, day",
    [
        ("Europe/Amsterdam", (2027, 6, 10)),
        ("Europe/Amsterdam", (2027, 3, 28)),  # clocks go forward 02:00 -> 03:00
        ("Europe/Amsterdam", (2027, 10, 31)),  # clocks go back 03:00 -> 02:00
        ("America/Los_Angeles", (2027, 11, 7)),
    ],
)
async def test_daily_refresh_at_0005_local(
    hass: HomeAssistant,
    refreshes: list[int],
    time_zone: str,
    day: tuple[int, int, int],
) -> None:
    await hass.config.async_set_time_zone(time_zone)
    tz = dt_util.get_time_zone(time_zone)
    _entry, _coord = await _setup(hass)
    before = len(refreshes)

    # The clock reaches 00:05 local time on that day: one refresh.
    async_fire_time_changed(hass, datetime(*day, 0, 5, 0, 500000, tzinfo=tz))
    await asyncio.sleep(0.6)
    await hass.async_block_till_done()
    assert len(refreshes) == before + 1

    # and stays quiet afterwards
    await asyncio.sleep(0.6)
    assert len(refreshes) == before + 1


async def test_daily_listener_is_registered_for_0005(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    from custom_components.ready_home import coordinator as module

    seen: list[dict[str, Any]] = []
    real = module.async_track_time_change

    def spy(hass_: HomeAssistant, action: Any, **kwargs: Any) -> Any:
        seen.append(kwargs)
        return real(hass_, action, **kwargs)

    monkeypatch.setattr(module, "async_track_time_change", spy)
    await _setup(hass)
    assert seen == [{"hour": 0, "minute": 5, "second": 0}]
