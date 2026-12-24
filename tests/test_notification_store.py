"""The notification store: tolerant loading, limits, per-user state, no needless writes."""

from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta
from typing import Any
from unittest.mock import AsyncMock, MagicMock

import pytest
from homeassistant.core import HomeAssistant

from custom_components.ready_home.const import (
    NOTIFICATION_HUB_KEY,
    NOTIFICATION_MAX_ITEM_IDS,
    NOTIFICATION_MAX_ONE_SHOTS,
    NOTIFICATION_MAX_STATE_PER_USER,
    NOTIFICATION_STORAGE_KEY,
    NOTIFICATION_STORAGE_VERSION,
)
from custom_components.ready_home.notification_store import (
    NotificationStore,
    UnknownNotificationError,
    async_attach_household,
    async_detach_household,
    async_remove_household_notifications,
    get_hub,
)
from custom_components.ready_home.notifications import Condition, Notification

NOW = datetime(2026, 12, 24, 9, 0, tzinfo=UTC)


def _cond(count: int, severity: str = "warning", type_: str = "stock_expired") -> Condition:
    return Condition(
        type=type_,
        source="stock",
        severity=severity,
        count=count,
        params={"count": count, "item_ids": [f"i{n}" for n in range(count)]},
        actions=({"id": "show", "kind": "open_inventory", "status": "expired"},),
    )


def _one_shot(key: str, *, at: datetime = NOW, ttl_days: int = 90) -> Notification:
    return Notification(
        id=f"sys:whats_new:{key}",
        type="whats_new",
        kind="one_shot",
        source="system",
        severity="info",
        created_at=at.isoformat(),
        updated_at=at.isoformat(),
        expires_at=(at + timedelta(days=ttl_days)).isoformat(),
        params={"line": key},
    )


async def _store(hass: HomeAssistant) -> NotificationStore:
    store = NotificationStore(hass)
    await store.async_ensure_loaded()
    return store


def _stored(hass_storage: dict[str, Any]) -> dict[str, Any]:
    return hass_storage[NOTIFICATION_STORAGE_KEY]["data"]


def _put(hass_storage: dict[str, Any], data: Any, version: int = 1) -> None:
    hass_storage[NOTIFICATION_STORAGE_KEY] = {
        "version": version,
        "minor_version": 1,
        "key": NOTIFICATION_STORAGE_KEY,
        "data": data,
    }


# -- loading -----------------------------------------------------------------


async def test_missing_file_is_an_empty_store(hass: HomeAssistant) -> None:
    store = await _store(hass)
    assert store.notifications == []
    assert store.announced_line is None


async def test_the_file_has_the_documented_key_and_version(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    assert NOTIFICATION_STORAGE_KEY == "ready_home.notifications"
    assert NOTIFICATION_STORAGE_VERSION == 1
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(2)}, NOW)
    await store.async_flush()
    saved = hass_storage[NOTIFICATION_STORAGE_KEY]
    assert saved["version"] == 1
    assert set(saved["data"]) == {"notifications", "user_state", "meta"}
    assert set(saved["data"]["meta"]) == {"announced_line", "first_seen", "one_shot_keys"}
    entry = saved["data"]["notifications"]["e1:stock_expired"]
    assert entry["rev"] == 1
    assert entry["raised_count"] == 2
    assert entry["params"]["count"] == 2
    json.dumps(saved)  # serializable


@pytest.mark.parametrize(
    "garbage",
    [[], "text", 5, {"notifications": []}, {"notifications": {"x": "y"}}, {"user_state": 3}],
)
async def test_garbage_content_is_an_empty_store(
    hass: HomeAssistant, hass_storage: dict[str, Any], garbage: Any
) -> None:
    _put(hass_storage, garbage)
    store = await _store(hass)
    assert store.notifications == []


async def test_one_bad_entry_does_not_hide_the_good_ones(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    good = _one_shot("0.6").to_dict()
    _put(
        hass_storage,
        {
            "notifications": {
                "good": good,
                "no_kind": {**good, "id": "bad1", "kind": "weird"},
                "no_date": {**good, "id": "bad2", "created_at": "not a date"},
                "no_id": {**good, "id": ""},
                "junk": 7,
            }
        },
    )
    store = await _store(hass)
    assert [n.id for n in store.notifications] == [good["id"]]


async def test_unknown_types_and_severities_are_tolerated(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    raw = {**_one_shot("x").to_dict(), "id": "e1:emergency_flood", "type": "emergency_flood"}
    raw["severity"] = "dramatic"
    _put(hass_storage, {"notifications": {raw["id"]: raw}})
    store = await _store(hass)
    note = store.get("e1:emergency_flood")
    assert note is not None
    assert note.type == "emergency_flood"
    assert note.severity == "info"


async def test_a_file_from_a_newer_version_is_ignored_and_never_overwritten(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put(hass_storage, {"future": True}, version=7)
    store = await _store(hass)
    assert store.notifications == []
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    await store.async_flush()
    assert hass_storage[NOTIFICATION_STORAGE_KEY]["data"] == {"future": True}
    assert hass_storage[NOTIFICATION_STORAGE_KEY]["version"] == 7


async def test_a_failing_read_does_not_break_setup(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    store = NotificationStore(hass)
    monkeypatch.setattr(store._store, "async_load", AsyncMock(side_effect=OSError("disk")))
    await store.async_ensure_loaded()
    assert store.notifications == []


async def test_a_corrupt_file_is_replaced_by_the_next_save(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    _put(hass_storage, "garbage")
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    await store.async_flush()
    assert "e1:stock_expired" in _stored(hass_storage)["notifications"]


async def test_restart_keeps_everything(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    store = await _store(hass)
    store.mark_first_seen("e1", NOW)
    store.reconcile_household("e1", {"stock_expired": _cond(3)}, NOW)
    store.mark_read("u1", ["e1:stock_expired"])
    await store.async_flush()

    again = await _store(hass)
    assert again.first_seen("e1") == NOW
    note = again.get("e1:stock_expired")
    assert note is not None
    assert (note.rev, note.raised_count) == (1, 3)
    assert again.effective_state("u1", note) == (True, False)


# -- writes --------------------------------------------------------------------


async def test_nothing_is_written_when_nothing_changed(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(3)}, NOW)
    await store.async_flush()
    saves = MagicMock()
    store._store.async_delay_save = saves  # type: ignore[method-assign]
    listener = MagicMock()
    store.async_add_listener(listener)

    for minutes in (1, 2, 3):
        changes = store.reconcile_household(
            "e1", {"stock_expired": _cond(3)}, NOW + timedelta(minutes=minutes)
        )
        assert changes == []
    saves.assert_not_called()
    listener.assert_not_called()
    assert store._dirty is False


async def test_only_create_and_raise_are_reported(hass: HomeAssistant) -> None:
    store = await _store(hass)
    assert [c for c, _ in store.reconcile_household("e1", {"stock_expired": _cond(2)}, NOW)] == [
        "create"
    ]
    assert store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW) == []
    assert [c for c, _ in store.reconcile_household("e1", {"stock_expired": _cond(2)}, NOW)] == [
        "raise"
    ]
    assert store.reconcile_household("e1", {}, NOW) == []
    assert store.notifications == []


async def test_listeners_hear_changes_and_one_failing_listener_does_not_stop_the_rest(
    hass: HomeAssistant,
) -> None:
    store = await _store(hass)
    broken = MagicMock(side_effect=RuntimeError("boom"))
    fine = MagicMock()
    store.async_add_listener(broken)
    store.async_add_listener(fine)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    fine.assert_called_once()


async def test_flush_does_nothing_when_nothing_changed(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    store = await _store(hass)
    await store.async_flush()
    assert NOTIFICATION_STORAGE_KEY not in hass_storage


# -- per-user state --------------------------------------------------------------


async def test_read_and_dismissed_are_per_user_and_bound_to_the_revision(
    hass: HomeAssistant,
) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(2)}, NOW)
    note = store.get("e1:stock_expired")
    assert note is not None
    assert store.unread_count("u1") == store.unread_count("u2") == 1

    store.mark_read("u1", [note.id])
    assert store.effective_state("u1", note) == (True, False)
    assert store.effective_state("u2", note) == (False, False)
    assert (store.unread_count("u1"), store.unread_count("u2")) == (0, 1)

    store.dismiss("u2", [note.id])
    assert store.effective_state("u2", note) == (True, True)
    assert store.unread_count("u2") == 0

    # A re-raise resets both users.
    store.reconcile_household("e1", {"stock_expired": _cond(3)}, NOW)
    raised = store.get(note.id)
    assert raised is not None
    assert raised.rev == 2
    assert store.effective_state("u1", raised) == (False, False)
    assert store.effective_state("u2", raised) == (False, False)
    assert store.unread_count("u1") == 1


async def test_unknown_ids_change_nothing(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    with pytest.raises(UnknownNotificationError):
        store.mark_read("u1", ["e1:stock_expired", "nope"])
    with pytest.raises(UnknownNotificationError):
        store.dismiss("u1", ["nope", "e1:stock_expired"])
    assert store.user_state_snapshot() == {}


async def test_a_dismissal_is_not_undone_by_marking_read(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    store.dismiss("u1", ["e1:stock_expired"])
    store.mark_read("u1", ["e1:stock_expired"])
    note = store.get("e1:stock_expired")
    assert note is not None
    assert store.effective_state("u1", note) == (True, True)


async def test_a_clear_drops_the_state_that_pointed_at_it(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    store.mark_read("u1", ["e1:stock_expired"])
    store.reconcile_household("e1", {}, NOW)
    assert store.user_state_snapshot() == {}


async def test_state_per_user_is_capped_and_the_oldest_write_goes_first(
    hass: HomeAssistant,
) -> None:
    store = await _store(hass)
    total = NOTIFICATION_MAX_STATE_PER_USER + 5
    for n in range(total):
        store._notifications[f"n{n}"] = _one_shot(str(n))
        store._notifications[f"n{n}"].id = f"n{n}"
    store.mark_read("u1", [f"n{n}" for n in range(total)])
    kept = list(store.user_state_snapshot()["u1"])
    assert len(kept) == NOTIFICATION_MAX_STATE_PER_USER
    assert kept[0] == "n5"
    assert kept[-1] == f"n{total - 1}"


async def test_unknown_users_are_pruned_at_startup(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    note = _one_shot("0.6")
    _put(
        hass_storage,
        {
            "notifications": {note.id: note.to_dict()},
            "user_state": {
                "alive": {note.id: {"rev": 1, "read": True, "dismissed": False}},
                "deleted": {note.id: {"rev": 1, "read": True, "dismissed": False}},
            },
        },
    )
    hass.auth.async_get_users = AsyncMock(return_value=[MagicMock(id="alive")])  # type: ignore[method-assign]
    store = await _store(hass)
    assert set(store.user_state_snapshot()) == {"alive"}


async def test_a_failing_user_lookup_prunes_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    note = _one_shot("0.6")
    _put(
        hass_storage,
        {
            "notifications": {note.id: note.to_dict()},
            "user_state": {"u": {note.id: {"rev": 1, "read": True, "dismissed": False}}},
        },
    )
    hass.auth.async_get_users = AsyncMock(side_effect=RuntimeError("no auth"))  # type: ignore[method-assign]
    store = await _store(hass)
    assert set(store.user_state_snapshot()) == {"u"}


# -- one-shots: limits and expiry --------------------------------------------------


async def test_a_one_shot_is_created_exactly_once(hass: HomeAssistant) -> None:
    store = await _store(hass)
    assert store.add_one_shot(_one_shot("0.6"), NOW) is True
    assert store.add_one_shot(_one_shot("0.6"), NOW) is False
    assert len(store.notifications) == 1


async def test_one_shots_expire_after_their_time_to_live(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.add_one_shot(_one_shot("0.6", ttl_days=90), NOW)
    assert store.async_expire(NOW + timedelta(days=89)) is False
    assert store.async_expire(NOW + timedelta(days=90)) is True
    assert store.notifications == []


async def test_expiry_also_runs_with_every_household_refresh(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.add_one_shot(_one_shot("0.6"), NOW)
    store.reconcile_household("e1", {}, NOW + timedelta(days=91))
    assert store.notifications == []


async def test_the_one_shot_cap_evicts_expired_first_then_read_then_oldest_never_a_condition(
    hass: HomeAssistant,
) -> None:
    store = await _store(hass)
    store.reconcile_household("e1", {"stock_expired": _cond(1)}, NOW)
    for n in range(NOTIFICATION_MAX_ONE_SHOTS):
        store.add_one_shot(_one_shot(f"k{n:02d}", at=NOW + timedelta(minutes=n)), NOW)
    ones = [n for n in store.notifications if n.kind == "one_shot"]
    assert len(ones) == NOTIFICATION_MAX_ONE_SHOTS

    # Nothing expired and nothing read: the oldest goes. Conditions are never evicted.
    store.add_one_shot(_one_shot("new1", at=NOW + timedelta(hours=2)), NOW)
    ids = {n.id for n in store.notifications}
    assert "sys:whats_new:k00" not in ids
    assert "sys:whats_new:new1" in ids
    assert "e1:stock_expired" in ids

    # An expired one is picked before anything else.
    store._notifications["sys:whats_new:k10"].expires_at = (NOW - timedelta(days=1)).isoformat()
    store.add_one_shot(_one_shot("new2", at=NOW + timedelta(hours=3)), NOW)
    assert "sys:whats_new:k10" not in {n.id for n in store.notifications}
    ones = [n for n in store.notifications if n.kind == "one_shot"]
    assert len(ones) == NOTIFICATION_MAX_ONE_SHOTS


async def test_a_note_read_by_every_known_user_is_evicted_before_older_unread_ones(
    hass: HomeAssistant,
) -> None:
    store = await _store(hass)
    for n in range(NOTIFICATION_MAX_ONE_SHOTS):
        store.add_one_shot(_one_shot(f"k{n:02d}", at=NOW + timedelta(minutes=n)), NOW)
    store.mark_read("u1", ["sys:whats_new:k05"])
    store.mark_read("u2", ["sys:whats_new:k05"])
    store.add_one_shot(_one_shot("fresh", at=NOW + timedelta(hours=1)), NOW)
    ids = {n.id for n in store.notifications}
    assert "sys:whats_new:k05" not in ids
    assert "sys:whats_new:k00" in ids


async def test_params_are_capped(hass: HomeAssistant) -> None:
    note = Notification.from_dict(
        {
            **_one_shot("x").to_dict(),
            "params": {"text": "x" * 500, "item_ids": [str(n) for n in range(50)]},
        }
    )
    assert len(note.params["text"]) == 200
    assert len(note.params["item_ids"]) == NOTIFICATION_MAX_ITEM_IDS


# -- households -----------------------------------------------------------------------


async def test_two_households_reconcile_independently(hass: HomeAssistant) -> None:
    store = await _store(hass)
    store.reconcile_household("a", {"stock_expired": _cond(2)}, NOW)
    store.reconcile_household(
        "b", {"stock_expired": _cond(5), "stock_low": _cond(1, "info", "stock_low")}, NOW
    )
    store.reconcile_household("a", {}, NOW)
    assert {n.id for n in store.notifications} == {"b:stock_expired", "b:stock_low"}
    assert [n.id for n in store.for_entry("a")] == []


async def test_removing_a_household_removes_its_notifications_and_state(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    store = await _store(hass)
    store.mark_first_seen("a", NOW)
    store.reconcile_household("a", {"stock_expired": _cond(2)}, NOW)
    store.reconcile_household("b", {"stock_expired": _cond(2)}, NOW)
    store.add_one_shot(_one_shot("0.6"), NOW)
    store.mark_read("u1", ["a:stock_expired", "b:stock_expired", "sys:whats_new:0.6"])
    assert store.remove_household("a") is True
    assert {n.id for n in store.notifications} == {"b:stock_expired", "sys:whats_new:0.6"}
    assert set(store.user_state_snapshot()["u1"]) == {"b:stock_expired", "sys:whats_new:0.6"}
    assert store.first_seen("a") is None
    assert store.remove_household("a") is False


# -- the hub ----------------------------------------------------------------------------


async def test_the_hub_never_lives_under_the_households_key(hass: HomeAssistant) -> None:
    assert NOTIFICATION_HUB_KEY == "ready_home_notifications"
    hub = await async_attach_household(hass, "a")
    assert hass.data[NOTIFICATION_HUB_KEY] is hub
    assert "ready_home" not in hass.data
    assert get_hub(hass) is hub


async def test_concurrent_attach_shares_one_hub_and_loads_it_once(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    import asyncio

    loads = 0
    real = NotificationStore._async_load

    async def counting(self: NotificationStore) -> None:
        nonlocal loads
        loads += 1
        await asyncio.sleep(0)
        await real(self)

    monkeypatch.setattr(NotificationStore, "_async_load", counting)
    hubs = await asyncio.gather(*(async_attach_household(hass, f"e{n}") for n in range(4)))
    assert len({id(h) for h in hubs}) == 1
    assert loads == 1


async def test_the_hub_is_flushed_and_dropped_after_the_last_household(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    hub = await async_attach_household(hass, "a")
    await async_attach_household(hass, "b")
    hub.reconcile_household("a", {"stock_expired": _cond(1)}, NOW)

    await async_detach_household(hass, "a")
    assert get_hub(hass) is hub
    assert NOTIFICATION_STORAGE_KEY not in hass_storage  # still only the delayed save

    await async_detach_household(hass, "b")
    assert get_hub(hass) is None
    assert "a:stock_expired" in _stored(hass_storage)["notifications"]


async def test_removal_works_without_a_running_hub(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    note = Notification.from_dict(
        {**_one_shot("x").to_dict(), "id": "gone:stock_expired", "kind": "condition",
         "config_entry_id": "gone", "type": "stock_expired"}
    )
    keep = Notification.from_dict(
        {**note.to_dict(), "id": "kept:stock_expired", "config_entry_id": "kept"}
    )
    _put(hass_storage, {"notifications": {note.id: note.to_dict(), keep.id: keep.to_dict()}})
    assert get_hub(hass) is None
    await async_remove_household_notifications(hass, "gone")
    assert list(_stored(hass_storage)["notifications"]) == ["kept:stock_expired"]
    assert get_hub(hass) is None


async def test_removal_of_a_household_without_notifications_writes_nothing(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    await async_remove_household_notifications(hass, "nobody")
    assert NOTIFICATION_STORAGE_KEY not in hass_storage


# -- size (SC-010) ---------------------------------------------------------------------------

SIZE_LIMIT_BYTES = 100 * 1024


def _worst_case_store(hass: HomeAssistant) -> NotificationStore:
    """The spec's worst case, at the limits: 10 households, 50 one-shots, 5 users.

    Every household has all four condition notifications with the maximum item ids (real 32 hex
    character ids, real ULID-sized household ids); the one-shot slots are full with real
    what's-new-sized notifications (link action included); five users with 32 character
    ids have read AND dismissed state for every live notification.
    """
    from uuid import uuid4

    from custom_components.ready_home.whats_new import build_whats_new, read_whats_new

    store = NotificationStore(hass)
    store._loaded = True  # no file to read: this is about what we write
    texts = read_whats_new().entries["0.6"]
    for _ in range(10):
        entry_id = "01" + uuid4().hex[:24].upper()  # 26 characters, like a ULID
        conditions = {
            t: Condition(
                type=t,
                source="stock",
                severity="warning",
                count=20,
                params={
                    "count": 20,
                    "item_ids": [uuid4().hex for _ in range(NOTIFICATION_MAX_ITEM_IDS)],
                },
                actions=(
                    {
                        "id": "show",
                        "kind": "open_inventory",
                        "status": "expired",
                        "label_key": "notifications.action.show_items",
                    },
                ),
            )
            for t in ("stock_expired", "stock_expiring", "stock_low")
        }
        conditions["stock_expiring"].params["urgent_count"] = 5
        conditions["readiness_low"] = Condition(
            type="readiness_low",
            source="readiness",
            severity="warning",
            count=1,
            params={"tone": "bad", "supply_hours": 12.5, "duration_hours": 72.0},
            actions=(
                {
                    "id": "why",
                    "kind": "open_dialog",
                    "dialog": "readiness",
                    "label_key": "notifications.action.show_readiness",
                },
            ),
        )
        store.reconcile_household(entry_id, conditions, NOW)
    for n in range(NOTIFICATION_MAX_ONE_SHOTS):
        note = build_whats_new(f"0.{n}", "0.6.0-beta.2", texts, NOW)
        assert store.add_one_shot(note, NOW)
    assert len(store.notifications) == 10 * 4 + NOTIFICATION_MAX_ONE_SHOTS
    for _ in range(5):
        user = uuid4().hex
        everything = [n.id for n in store.notifications]
        store.mark_read(user, everything)
        store.dismiss(user, everything[::2])
    return store


async def test_the_worst_case_store_stays_under_100_kb(hass: HomeAssistant) -> None:
    """SC-010: the notification file never grows past 100 KB, even at every limit."""
    from homeassistant.helpers.json import json_bytes, prepare_save_json

    store = _worst_case_store(hass)
    data = store._data_to_save()

    # Every limit is really at its maximum in this fixture.
    assert len(data["notifications"]) == 40 + NOTIFICATION_MAX_ONE_SHOTS
    assert len(data["user_state"]) == 5
    assert all(len(v) == 40 + NOTIFICATION_MAX_ONE_SHOTS for v in data["user_state"].values())

    # Exactly what Home Assistant puts on disk for this store (its own serialiser,
    # envelope included), and for comparison the compact form.
    envelope = {
        "version": NOTIFICATION_STORAGE_VERSION,
        "minor_version": 1,
        "key": NOTIFICATION_STORAGE_KEY,
        "data": data,
    }
    _mode, on_disk = prepare_save_json(envelope)
    written = len(on_disk)
    compact = len(json_bytes(data))
    print(f"worst-case notification store: {written} bytes on disk, {compact} compact")
    assert written < SIZE_LIMIT_BYTES
