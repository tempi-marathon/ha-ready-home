"""Today's date follows Home Assistant's timezone, not the host process."""

from __future__ import annotations

from datetime import date, datetime
from unittest.mock import patch
from zoneinfo import ZoneInfo

from custom_components.ready_home import clock
from custom_components.ready_home.models import InventoryItem, ReadinessSettings
from custom_components.ready_home.readiness import assess


def test_local_today_uses_home_assistant_time() -> None:
    # 00:30 on 12 Dec in Auckland is still 11 Dec in UTC.
    auckland = datetime(2026, 12, 12, 0, 30, tzinfo=ZoneInfo("Pacific/Auckland"))
    with patch.object(clock.dt_util, "now", return_value=auckland):
        assert clock.local_today() == date(2026, 12, 12)


def test_assess_defaults_to_local_today() -> None:
    seen: list[date] = []

    def fake_today() -> date:
        seen.append(date(2030, 1, 1))
        return date(2030, 1, 1)

    with patch("custom_components.ready_home.readiness.local_today", fake_today):
        assess([], ReadinessSettings(), None)
    assert seen, "assess() must take today's date from local_today()"


def test_inventory_item_expiry_uses_local_today() -> None:
    item = InventoryItem(name="Water", quantity=1, expiry_date="2030-01-01")
    with patch("custom_components.ready_home.models.local_today", lambda: date(2030, 1, 2)):
        assert item.is_expired()
