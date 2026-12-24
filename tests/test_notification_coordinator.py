"""Notifications raised through the real coordinator refresh path (real Home Assistant)."""

from __future__ import annotations

import asyncio
from datetime import UTC, date, datetime, timedelta
from types import SimpleNamespace
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
)

from custom_components.ready_home.const import (
    DOMAIN,
    EVENT_ITEM_EXPIRED,
    EVENT_NOTIFICATION_CREATED,
    NOTIFICATION_GRACE_DAYS,
    NOTIFICATION_HUB_KEY,
    NOTIFICATION_STORAGE_KEY,
)
from custom_components.ready_home.coordinator import ReadyHomeCoordinator
from custom_components.ready_home.helpers import households_payload
from custom_components.ready_home.models import ContentsUnit, InventoryItem
from custom_components.ready_home.notification_store import NotificationStore, get_hub

pytestmark = pytest.mark.usefixtures("light_setup")

START = datetime(2026, 6, 1, 9, 0, tzinfo=UTC)


@pytest.fixture
def clock(monkeypatch: pytest.MonkeyPatch) -> SimpleNamespace:
    """The moment the notification engine sees (UTC); tests move it by hand."""
    state = SimpleNamespace(now=START)
    monkeypatch.setattr(
        "custom_components.ready_home.coordinator.dt_util",
        SimpleNamespace(utcnow=lambda: state.now),
    )
    return state


async def _setup(
    hass: HomeAssistant, name: str = "Home", unique_id: str = DOMAIN, **options: Any
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"number_of_people": 2, "country": "NL", **options},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _coord(hass: HomeAssistant, entry: MockConfigEntry) -> ReadyHomeCoordinator:
    return hass.data[DOMAIN][entry.entry_id]


def _hub(hass: HomeAssistant) -> NotificationStore:
    hub = get_hub(hass)
    assert hub is not None
    return hub


async def _add(coord: ReadyHomeCoordinator, **fields: Any) -> InventoryItem:
    item = InventoryItem(**{"name": "Thing", "quantity": 1, **fields})
    await coord.store.async_add(item)
    return item


def _in_days(days: int) -> str:
    return (date.today() + timedelta(days=days)).isoformat()


async def _refresh(hass: HomeAssistant, coord: ReadyHomeCoordinator) -> None:
    await coord.async_refresh()
    await hass.async_block_till_done()


def _ids(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    return {n.type: n for n in _hub(hass).for_entry(entry.entry_id)}


# -- raising, clearing, events ----------------------------------------------------


async def test_an_edit_raises_one_notification_per_type_and_one_event(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    for n in range(3):
        await _add(coord, name=f"Old {n}", expiry_date=_in_days(-2 - n))
    await _add(coord, name="Fine", quantity=4)
    await _refresh(hass, coord)

    notes = _ids(hass, entry)
    assert set(notes) == {"stock_expired"}
    assert notes["stock_expired"].params["count"] == 3
    assert notes["stock_expired"].severity == "warning"
    assert len(events) == 1
    assert events[0].data == {
        "notification_id": f"{entry.entry_id}:stock_expired",
        "type": "stock_expired",
        "severity": "warning",
        "count": 3,
        "config_entry_id": entry.entry_id,
        "household": "Home",
        "rev": 1,
    }


async def test_the_event_payload_never_contains_item_names_or_notes(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    await _add(
        coord,
        name="Granny's insulin",
        notes="secret note",
        barcode="8710000000017",
        quantity=1,
        desired_quantity=3,
        expiry_date=_in_days(-1),
    )
    await _refresh(hass, coord)
    assert events
    flat = repr([e.data for e in events])
    for secret in ("insulin", "Granny", "secret note", "8710000000017"):
        assert secret not in flat


async def test_all_four_condition_types_with_their_severities(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Expired", expiry_date=_in_days(-1))
    await _add(coord, name="Urgent", expiry_date=_in_days(3))
    await _add(coord, name="Soon", expiry_date=_in_days(20))
    await _add(coord, name="Low", quantity=1, desired_quantity=5)
    await _refresh(hass, coord)
    clock.now = START + timedelta(days=NOTIFICATION_GRACE_DAYS + 1)
    await _refresh(hass, coord)

    notes = _ids(hass, entry)
    assert {t: n.severity for t, n in notes.items()} == {
        "stock_expired": "warning",
        "stock_expiring": "warning",
        "stock_low": "info",
        "readiness_low": "warning",  # nothing measurable on hand: 0 hours = bad
    }
    assert notes["stock_expiring"].params["count"] == 2
    assert notes["stock_expiring"].params["urgent_count"] == 1


async def test_a_notification_clears_when_its_condition_ends(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    old = await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    assert "stock_expired" in _ids(hass, entry)
    await coord.store.async_remove(old.id)
    await _refresh(hass, coord)
    assert _ids(hass, entry) == {}


async def test_raise_only_when_the_count_rises_and_unread_state_resets(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    a = await _add(coord, name="A", expiry_date=_in_days(-1))
    await _add(coord, name="B", expiry_date=_in_days(-2))
    await _refresh(hass, coord)
    nid = f"{entry.entry_id}:stock_expired"
    _hub(hass).mark_read("u1", [nid])
    assert len(events) == 1

    await _refresh(hass, coord)  # unchanged: nothing
    assert len(events) == 1

    await coord.store.async_remove(a.id)  # 2 -> 1: silent
    await _refresh(hass, coord)
    assert len(events) == 1
    assert _hub(hass).get(nid).rev == 1  # type: ignore[union-attr]
    mine = _hub(hass).for_entry(entry.entry_id)  # not the one-off "What's new"
    assert _hub(hass).unread_count("u1", mine) == 0

    await _add(coord, name="C", expiry_date=_in_days(-3))  # 1 -> 2: above the reference
    await _refresh(hass, coord)
    assert len(events) == 2
    assert events[1].data["rev"] == 2
    assert _hub(hass).unread_count("u1", _hub(hass).for_entry(entry.entry_id)) == 1


async def test_readiness_waits_for_the_grace_period_then_follows_the_tone(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    # 36 hours of water and of food against 72: tone "warn".
    await _add(
        coord, name="Water", category="Water", contents_per_unit=9, contents_unit=ContentsUnit.LITER
    )
    await _add(coord, name="Rice", category="Food", calories_per_unit=6000)
    await _refresh(hass, coord)
    assert "readiness_low" not in _ids(hass, entry)  # first seen just now

    clock.now = START + timedelta(days=NOTIFICATION_GRACE_DAYS - 1)
    await _refresh(hass, coord)
    assert "readiness_low" not in _ids(hass, entry)

    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    clock.now = START + timedelta(days=NOTIFICATION_GRACE_DAYS)
    await _refresh(hass, coord)
    note = _ids(hass, entry)["readiness_low"]
    assert (note.severity, note.params["tone"]) == ("info", "warn")
    assert len(events) == 1

    # Stock drops to nothing measurable: warn -> bad is a severity increase.
    for item in list(coord.store.items):
        if item.category == "Food":
            await coord.store.async_remove(item.id)
    await _refresh(hass, coord)
    note = _ids(hass, entry)["readiness_low"]
    assert (note.severity, note.rev) == ("warning", 2)
    assert len(events) == 2

    # Plenty of everything: ok clears it.
    await _add(coord, name="Rice 2", category="Food", quantity=10, calories_per_unit=6000)
    await _add(
        coord,
        name="Water 2",
        category="Water",
        quantity=10,
        contents_per_unit=9,
        contents_unit=ContentsUnit.LITER,
    )
    await _refresh(hass, coord)
    assert "readiness_low" not in _ids(hass, entry)


async def test_without_any_stock_low_stock_and_readiness_are_withheld(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Water", quantity=0, desired_quantity=6, category="Water")
    await _refresh(hass, coord)
    clock.now = START + timedelta(days=30)
    await _refresh(hass, coord)
    assert _ids(hass, entry) == {}
    # The attention sensors are not gated: the item is still low stock there.
    assert [i.name for i in coord.data.buckets.low_stock] == ["Water"]


async def test_a_pending_household_produces_none_and_clears_existing(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass, setup_pending=True)
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    assert _ids(hass, entry) == {}
    assert _hub(hass).first_seen(entry.entry_id) is None

    hass.config_entries.async_update_entry(entry, options={**entry.options, "setup_pending": False})
    await hass.async_block_till_done()
    await _refresh(hass, coord)
    assert "stock_expired" in _ids(hass, entry)

    hass.config_entries.async_update_entry(entry, options={**entry.options, "setup_pending": True})
    await hass.async_block_till_done()
    await _refresh(hass, coord)
    assert _ids(hass, entry) == {}


async def test_the_daily_refresh_moves_items_between_buckets_without_noise(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    await _add(coord, name="Milk", expiry_date=_in_days(0))  # expires today
    await _refresh(hass, coord)
    note = _ids(hass, entry)["stock_expiring"]
    assert (note.severity, note.params["urgent_count"]) == ("warning", 1)
    assert len(events) == 1

    # Tomorrow's 00:05 run: the same item is now expired: a different type, one new event.
    await coord.store.async_update(coord.store.items[0].with_updates(expiry_date=_in_days(-1)))
    await _refresh(hass, coord)
    coord._on_daily(datetime.now(UTC))
    await asyncio.sleep(0.4)
    await hass.async_block_till_done()
    notes = _ids(hass, entry)
    assert set(notes) == {"stock_expired"}
    assert len(events) == 2

    coord._on_daily(datetime.now(UTC))
    await asyncio.sleep(0.4)
    await hass.async_block_till_done()
    assert len(events) == 2


# -- restarts and persistence --------------------------------------------------------


async def test_a_restart_creates_no_duplicate_event_and_keeps_user_state(
    hass: HomeAssistant, hass_storage: dict[str, Any], clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    nid = f"{entry.entry_id}:stock_expired"
    _hub(hass).mark_read("u1", [nid])
    await asyncio.sleep(0.2)

    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert get_hub(hass) is None
    assert nid in hass_storage[NOTIFICATION_STORAGE_KEY]["data"]["notifications"]

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert events == []
    hub = _hub(hass)
    note = hub.get(nid)
    assert note is not None
    assert hub.effective_state("u1", note) == (True, False)
    assert note.rev == 1


async def test_no_write_when_a_refresh_changes_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any], clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    await _hub(hass).async_flush()
    snapshot = repr(hass_storage[NOTIFICATION_STORAGE_KEY])
    hub = _hub(hass)
    for _ in range(3):
        await _refresh(hass, coord)
    assert hub._dirty is False
    assert repr(hass_storage[NOTIFICATION_STORAGE_KEY]) == snapshot


async def test_a_failure_in_the_engine_does_not_fail_the_refresh_or_the_attention_events(
    hass: HomeAssistant, clock: SimpleNamespace, monkeypatch: pytest.MonkeyPatch
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)

    def boom(*_a: Any, **_k: Any) -> None:
        raise RuntimeError("engine broke")

    monkeypatch.setattr("custom_components.ready_home.coordinator.evaluate_conditions", boom)
    attention = async_capture_events(hass, EVENT_ITEM_EXPIRED)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    assert coord.last_update_success is True
    assert len(attention) == 1
    assert [i.name for i in coord.data.buckets.expired] == ["Old"]


async def test_a_failing_hub_does_not_fail_the_refresh(
    hass: HomeAssistant, clock: SimpleNamespace, monkeypatch: pytest.MonkeyPatch
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    monkeypatch.setattr(
        NotificationStore, "reconcile_household", lambda *_a, **_k: 1 / 0
    )
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    assert coord.last_update_success is True


# -- households ------------------------------------------------------------------------


async def test_the_household_count_is_unchanged_with_the_hub_present(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    """hass.data[DOMAIN] must keep meaning 'loaded households' (logbook, helpers)."""
    home = await _setup(hass, "Home")
    assert get_hub(hass) is not None
    assert hass.data[NOTIFICATION_HUB_KEY] is get_hub(hass)
    assert set(hass.data[DOMAIN]) == {home.entry_id}
    assert len(hass.data[DOMAIN]) == 1

    cabin = await _setup(hass, "Cabin", "uuid-cabin")
    assert set(hass.data[DOMAIN]) == {home.entry_id, cabin.entry_id}
    assert len(hass.data[DOMAIN]) == 2
    assert [h["loaded"] for h in households_payload(hass)] == [True, True]

    await hass.config_entries.async_unload(cabin.entry_id)
    await hass.async_block_till_done()
    assert len(hass.data[DOMAIN]) == 1
    assert get_hub(hass) is not None  # Home is still loaded

    await hass.config_entries.async_unload(home.entry_id)
    await hass.async_block_till_done()
    assert DOMAIN not in hass.data
    assert get_hub(hass) is None


async def test_logbook_names_the_household_by_the_loaded_household_count(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    from homeassistant.core import Event

    from custom_components.ready_home import logbook

    described: dict[str, Any] = {}
    logbook.async_describe_events(
        hass, lambda domain, name, fn: described.__setitem__(name, fn)
    )
    describe = described[EVENT_NOTIFICATION_CREATED]
    data = {"type": "stock_expired", "count": 3, "household": "Cabin"}

    await _setup(hass, "Home")
    assert describe(Event(EVENT_NOTIFICATION_CREATED, data))["name"] == "Ready Home"
    await _setup(hass, "Cabin", "uuid-cabin")
    result = describe(Event(EVENT_NOTIFICATION_CREATED, data))
    assert result["name"] == "Ready Home Cabin"
    assert result["message"] == "3 items expired"


@pytest.mark.parametrize(
    ("data", "message"),
    [
        ({"type": "stock_expired", "count": 1}, "1 item expired"),
        ({"type": "stock_expiring", "count": 2}, "2 items expiring soon"),
        ({"type": "stock_low", "count": 4}, "4 items running low"),
        ({"type": "readiness_low"}, "Readiness is below the target"),
        ({"type": "whats_new"}, "What's new in Ready Home"),
        ({"type": "something_new"}, "New notification"),
    ],
)
async def test_logbook_messages(hass: HomeAssistant, data: dict[str, Any], message: str) -> None:
    from homeassistant.core import Event

    from custom_components.ready_home import logbook

    described: dict[str, Any] = {}
    logbook.async_describe_events(
        hass, lambda domain, name, fn: described.__setitem__(name, fn)
    )
    got = described[EVENT_NOTIFICATION_CREATED](Event(EVENT_NOTIFICATION_CREATED, data))
    assert got["message"] == message


async def test_notifications_are_scoped_per_household(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    home = await _setup(hass, "Home")
    cabin = await _setup(hass, "Cabin", "uuid-cabin")
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    await _add(_coord(hass, cabin), name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, _coord(hass, cabin))
    await _refresh(hass, _coord(hass, home))
    assert _ids(hass, home) == {}
    assert set(_ids(hass, cabin)) == {"stock_expired"}
    assert [e.data["household"] for e in events] == ["Cabin"]


async def test_renaming_a_household_keeps_its_notifications(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass, "Home")
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    before = _hub(hass).get(f"{entry.entry_id}:stock_expired")
    hass.config_entries.async_update_entry(
        entry, data={**entry.data, "name": "Villa"}, title="Villa"
    )
    await hass.async_block_till_done()
    await _refresh(hass, coord)
    after = _hub(hass).get(f"{entry.entry_id}:stock_expired")
    assert after == before


async def test_removing_a_household_removes_only_its_notifications(
    hass: HomeAssistant, hass_storage: dict[str, Any], clock: SimpleNamespace
) -> None:
    home = await _setup(hass, "Home")
    cabin = await _setup(hass, "Cabin", "uuid-cabin")
    for entry in (home, cabin):
        await _add(_coord(hass, entry), name="Old", expiry_date=_in_days(-1))
        await _refresh(hass, _coord(hass, entry))
    both = [f"{cabin.entry_id}:stock_expired", f"{home.entry_id}:stock_expired"]
    _hub(hass).mark_read("u1", both)

    await hass.config_entries.async_remove(cabin.entry_id)
    await hass.async_block_till_done()
    await asyncio.sleep(0.2)

    hub = _hub(hass)
    # (the household-independent "What's new" note stays: it belongs to no household)
    assert {n.id for n in hub.notifications if n.config_entry_id} == {
        f"{home.entry_id}:stock_expired"
    }
    assert set(hub.user_state_snapshot()["u1"]) == {f"{home.entry_id}:stock_expired"}
    saved = hass_storage[NOTIFICATION_STORAGE_KEY]["data"]
    assert [k for k in saved["notifications"] if not k.startswith("sys:")] == [
        f"{home.entry_id}:stock_expired"
    ]
    assert cabin.entry_id not in saved["meta"]["first_seen"]


async def test_removing_the_last_household_leaves_no_trace_of_it(
    hass: HomeAssistant, hass_storage: dict[str, Any], clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    await asyncio.sleep(0.2)
    saved = hass_storage[NOTIFICATION_STORAGE_KEY]["data"]
    assert [k for k in saved["notifications"] if not k.startswith("sys:")] == []
    assert saved["meta"]["first_seen"] == {}
    assert get_hub(hass) is None


async def test_concurrent_startup_of_two_households_shares_one_hub(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entries = []
    for n, name in enumerate(("Home", "Cabin")):
        entry = MockConfigEntry(
            domain=DOMAIN,
            title=name,
            unique_id=DOMAIN if n == 0 else f"uuid-{n}",
            version=1,
            minor_version=2,
            data={"name": name},
            options={"number_of_people": 2, "country": "NL"},
        )
        entry.add_to_hass(hass)
        entries.append(entry)
    await asyncio.gather(*(hass.config_entries.async_setup(e.entry_id) for e in entries))
    await hass.async_block_till_done()
    hub = _hub(hass)
    assert {_coord(hass, e).notifications for e in entries} == {hub}
    assert len(hass.data[DOMAIN]) == 2


# -- what is NOT added (FR-027) ---------------------------------------------------------


async def test_no_persistent_notification_service_or_entity_is_created(
    hass: HomeAssistant, clock: SimpleNamespace
) -> None:
    entry = await _setup(hass)
    coord = _coord(hass, entry)
    await _add(coord, name="Old", expiry_date=_in_days(-1))
    await _refresh(hass, coord)
    assert _ids(hass, entry)  # a notification exists ...

    # ... and still there is no service, entity or persistent notification for it.
    assert not any(
        "notification" in name for name in hass.services.async_services().get(DOMAIN, {})
    )
    assert [s for s in hass.states.async_all() if s.domain == "persistent_notification"] == []
    registry = er.async_get(hass)
    assert not [e for e in registry.entities.values() if "notification" in (e.unique_id or "")]
    assert not [s for s in hass.states.async_all() if "notification" in s.entity_id]
