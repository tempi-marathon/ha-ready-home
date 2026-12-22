"""Tests for event dedupe across coordinator refreshes."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any
from unittest.mock import MagicMock

import pytest

from custom_components.ready_home.attention import build_buckets
from custom_components.ready_home.const import (
    EVENT_ITEM_EXPIRED,
    EVENT_ITEM_EXPIRED_CLEARED,
    EVENT_ITEM_LOW_STOCK,
    EVENT_ITEM_LOW_STOCK_CLEARED,
)
from custom_components.ready_home.coordinator import ReadyHomeCoordinator
from custom_components.ready_home.models import InventoryItem, ReadinessSettings
from custom_components.ready_home.store import InventoryStore


class FakeStoreBackend:
    def __init__(self) -> None:
        self.data: dict[str, Any] | None = None

    async def async_load(self) -> dict[str, Any] | None:
        return self.data

    def async_delay_save(self, data_func: Any, delay: float = 0) -> None:
        self.data = data_func()

    async def async_save(self, data: dict[str, Any]) -> None:
        self.data = data


@pytest.fixture
def coordinator(monkeypatch: pytest.MonkeyPatch) -> ReadyHomeCoordinator:
    hass = MagicMock()
    hass.bus = MagicMock()
    hass.async_create_task = MagicMock()

    backend = FakeStoreBackend()

    def _factory(*_a: Any, **_k: Any) -> FakeStoreBackend:
        return backend

    monkeypatch.setattr("custom_components.ready_home.store.Store", _factory)
    store = InventoryStore(hass, "test-entry")
    settings = ReadinessSettings(number_of_people=2)
    coord = ReadyHomeCoordinator(hass, store, settings)
    # Skip daily tracker / listener wiring; call _async_update_data directly
    return coord


@pytest.mark.asyncio
async def test_events_fire_once_on_transition(
    coordinator: ReadyHomeCoordinator,
) -> None:
    today = date.today()
    await coordinator.store.async_load()
    expired = InventoryItem(
        name="Old",
        quantity=1,
        expiry_date=(today - timedelta(days=1)).isoformat(),
    )
    low = InventoryItem(name="Low", quantity=1, desired_quantity=5)
    await coordinator.store.async_add(expired)
    await coordinator.store.async_add(low)

    # First recompute should fire events
    data1 = await coordinator._async_update_data()
    assert len(data1.buckets.expired) == 1
    assert len(data1.buckets.low_stock) == 1
    assert coordinator.update_context is not None

    fired = [c.args[0] for c in coordinator.hass.bus.async_fire.call_args_list]
    assert EVENT_ITEM_EXPIRED in fired
    assert EVENT_ITEM_LOW_STOCK in fired

    for call in coordinator.hass.bus.async_fire.call_args_list:
        assert call.kwargs.get("context") is coordinator.update_context
        payload = call.args[1]
        assert "notes" not in payload["item"]
        assert "barcode" not in payload["item"]

    coordinator.hass.bus.async_fire.reset_mock()

    # Second recompute with same state should not re-fire
    await coordinator._async_update_data()
    assert coordinator.hass.bus.async_fire.call_count == 0


@pytest.mark.asyncio
async def test_cleared_events_on_exit(
    coordinator: ReadyHomeCoordinator,
) -> None:
    today = date.today()
    await coordinator.store.async_load()
    expired = InventoryItem(
        name="Old",
        quantity=1,
        expiry_date=(today - timedelta(days=1)).isoformat(),
    )
    low = InventoryItem(name="Low", quantity=1, desired_quantity=5)
    await coordinator.store.async_add(expired)
    await coordinator.store.async_add(low)
    await coordinator._async_update_data()
    coordinator.hass.bus.async_fire.reset_mock()

    # Fix both attention conditions
    await coordinator.store.async_update(
        expired.with_updates(expiry_date=(today + timedelta(days=60)).isoformat())
    )
    await coordinator.store.async_update(low.with_updates(quantity=5))
    await coordinator._async_update_data()

    fired = [c.args[0] for c in coordinator.hass.bus.async_fire.call_args_list]
    assert EVENT_ITEM_EXPIRED_CLEARED in fired
    assert EVENT_ITEM_LOW_STOCK_CLEARED in fired


@pytest.mark.asyncio
async def test_bucket_helpers_match_coordinator_windows() -> None:
    today = date(2026, 1, 1)
    items = [
        InventoryItem(
            name="Soon",
            quantity=1,
            expiry_date=(today + timedelta(days=10)).isoformat(),
        )
    ]
    buckets = build_buckets(items, today=today, urgent_days=7, expiring_days=30)
    assert len(buckets.within_expiring) == 1
    assert len(buckets.within_urgent) == 0


def test_refresh_requests_use_a_short_trailing_debounce(
    coordinator: ReadyHomeCoordinator,
) -> None:
    """Regression: the default 10 s refresh cooldown delayed stats after rapid edits.

    Home Assistant's default debouncer runs the first request at once and then holds
    every later request until the 10 s cooldown ends. A short trailing cooldown
    coalesces bursts of edits and still refreshes well within a second.
    """
    debouncer = coordinator._debounced_refresh
    assert debouncer is not None
    assert debouncer.immediate is False
    assert 0 < debouncer.cooldown <= 0.5


@pytest.mark.asyncio
async def test_refresh_after_rapid_edits_reflects_the_final_items(
    coordinator: ReadyHomeCoordinator,
) -> None:
    """Several edits in a row: the next refresh publishes data for the last state."""
    await coordinator.store.async_load()
    item = InventoryItem(name="Beans", quantity=1, desired_quantity=5)
    await coordinator.store.async_add(item)
    await coordinator.store.async_update(item.with_updates(quantity=2))
    await coordinator.store.async_update(item.with_updates(quantity=5))
    await coordinator.store.async_update(item.with_updates(quantity=3))

    data = await coordinator._async_update_data()

    assert [i.quantity for i in data.items] == [3]
    assert [i.name for i in data.buckets.low_stock] == ["Beans"]


@pytest.mark.asyncio
async def test_events_carry_the_household(coordinator: ReadyHomeCoordinator) -> None:
    coordinator.entry_id = "entry-1"
    coordinator.config_entry = MagicMock(
        data={"name": "Cabin"}, title="Cabin", entry_id="entry-1"
    )
    await coordinator.store.async_load()
    await coordinator.store.async_add(InventoryItem(name="Low", quantity=1, desired_quantity=5))
    await coordinator._async_update_data()
    payload = coordinator.hass.bus.async_fire.call_args_list[0].args[1]
    assert payload["config_entry_id"] == "entry-1"
    assert payload["household"] == "Cabin"
    assert payload["item"]["name"] == "Low"  # existing fields unchanged
