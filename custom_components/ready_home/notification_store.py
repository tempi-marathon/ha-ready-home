"""Store and hub for in-app notifications (one file for the whole integration).

``hass.data["ready_home_notifications"]`` holds one ``NotificationStore``. It must never
live in ``hass.data[DOMAIN]``: that maps entry id -> coordinator and its length means
"number of loaded households".

Loading is tolerant: a missing, corrupt or unknown-version file never breaks setup. A
corrupt file is replaced on the next save; a file written by a *newer* version is left
alone (nothing is written) so a later upgrade can still read it.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable, Iterable
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import UnsupportedStorageVersionError
from homeassistant.helpers.storage import Store

from .const import (
    NOTIFICATION_HUB_KEY,
    NOTIFICATION_MAX_ONE_SHOT_KEYS,
    NOTIFICATION_MAX_ONE_SHOTS,
    NOTIFICATION_MAX_STATE_PER_USER,
    NOTIFICATION_STORAGE_KEY,
    NOTIFICATION_STORAGE_VERSION,
    SAVE_DELAY,
)
from .notifications import (
    CONDITION_TYPES,
    KIND_ONE_SHOT,
    Change,
    Condition,
    Notification,
    condition_id,
    reconcile,
)

_LOGGER = logging.getLogger(__name__)

Listener = Callable[[], None]


class UnknownNotificationError(KeyError):
    """An id that names no notification (nothing is changed)."""


class NotificationStore:
    """In-memory model of all notifications with a delayed, atomic save."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass,
            NOTIFICATION_STORAGE_VERSION,
            NOTIFICATION_STORAGE_KEY,
            atomic_writes=True,
            serialize_in_event_loop=False,
        )
        self._notifications: dict[str, Notification] = {}
        self._user_state: dict[str, dict[str, dict[str, Any]]] = {}
        self._first_seen: dict[str, str] = {}
        self._announced_line: str | None = None
        # Keys of one-shot notifications ever created (so expiry never re-creates one).
        self._one_shot_keys: list[str] = []
        self._listeners: list[Listener] = []
        self._loaded = False
        self._load_lock = asyncio.Lock()
        self._dirty = False
        # False after finding a file from a newer version: never overwrite it.
        self._persist = True
        self._entries: set[str] = set()

    # -- lifecycle ---------------------------------------------------------

    async def async_ensure_loaded(self) -> None:
        """Load once; concurrent callers wait for the first one."""
        async with self._load_lock:
            if self._loaded:
                return
            await self._async_load()
            self._loaded = True
        await self._async_prune_unknown_users()

    async def _async_load(self) -> None:
        try:
            data = await self._store.async_load()
        except (NotImplementedError, UnsupportedStorageVersionError):
            _LOGGER.warning(
                "The Ready Home notification store is from a newer version; "
                "starting without it and leaving the file untouched"
            )
            self._persist = False
            return
        except Exception:  # noqa: BLE001 - never break setup on a bad file
            _LOGGER.warning(
                "Could not read the Ready Home notification store; starting empty",
                exc_info=True,
            )
            return
        if data is None:
            return
        try:
            self._ingest(data)
        except Exception:  # noqa: BLE001
            _LOGGER.warning(
                "Ignoring an unreadable Ready Home notification store", exc_info=True
            )
            self._notifications = {}
            self._user_state = {}
            self._first_seen = {}
            self._announced_line = None
            self._one_shot_keys = []

    def _ingest(self, data: Any) -> None:
        if not isinstance(data, dict):
            raise ValueError("store is not an object")
        raw_items = data.get("notifications")
        for raw in (raw_items.values() if isinstance(raw_items, dict) else []):
            try:
                note = Notification.from_dict(raw)
            except (ValueError, TypeError) as err:
                _LOGGER.warning("Skipping unreadable notification (%s)", err)
                continue
            self._notifications[note.id] = note
        raw_state = data.get("user_state")
        if isinstance(raw_state, dict):
            for user_id, entries in raw_state.items():
                if not isinstance(user_id, str) or not isinstance(entries, dict):
                    continue
                clean: dict[str, dict[str, Any]] = {}
                for nid, st in entries.items():
                    if not isinstance(nid, str) or not isinstance(st, dict):
                        continue
                    rev = st.get("rev")
                    if not isinstance(rev, int) or isinstance(rev, bool):
                        continue
                    clean[nid] = {
                        "rev": rev,
                        "read": st.get("read") is True,
                        "dismissed": st.get("dismissed") is True,
                    }
                if clean:
                    self._user_state[user_id] = clean
        meta = data.get("meta")
        if isinstance(meta, dict):
            line = meta.get("announced_line")
            self._announced_line = line if isinstance(line, str) else None
            keys = meta.get("one_shot_keys")
            if isinstance(keys, list):
                self._one_shot_keys = [k for k in keys if isinstance(k, str)][
                    -NOTIFICATION_MAX_ONE_SHOT_KEYS:
                ]
            seen = meta.get("first_seen")
            if isinstance(seen, dict):
                self._first_seen = {
                    str(k): v
                    for k, v in seen.items()
                    if isinstance(v, str) and _parse(v) is not None
                }
        self._prune_state()

    async def _async_prune_unknown_users(self) -> None:
        """Drop state of users that no longer exist (best effort, never raises)."""
        try:
            users = await self.hass.auth.async_get_users()
            valid = {u.id for u in users}
        except Exception:  # noqa: BLE001
            return
        if not valid:
            return
        stale = [uid for uid in self._user_state if uid not in valid]
        if stale:
            for uid in stale:
                del self._user_state[uid]
            self._changed()

    async def async_flush(self) -> None:
        """Write any unsaved change now; do nothing when nothing changed."""
        if self._loaded and self._dirty and self._persist:
            self._dirty = False
            await self._store.async_save(self._data_to_save())

    # -- hub bookkeeping ---------------------------------------------------

    @callback
    def attach(self, entry_id: str) -> None:
        self._entries.add(entry_id)

    @callback
    def detach(self, entry_id: str) -> bool:
        """Forget a household; True when no household uses the hub any more."""
        self._entries.discard(entry_id)
        return not self._entries

    # -- listeners ---------------------------------------------------------

    def async_add_listener(self, listener: Listener) -> Callable[[], None]:
        self._listeners.append(listener)

        def _remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return _remove

    def _changed(self) -> None:
        self._dirty = True
        if self._persist:
            self._store.async_delay_save(self._data_to_save, SAVE_DELAY)
        for listener in list(self._listeners):
            try:
                listener()
            except Exception:  # noqa: BLE001 - one listener must not stop the rest
                _LOGGER.exception("Ready Home notification listener failed")

    def _data_to_save(self) -> dict[str, Any]:
        return {
            "notifications": {
                nid: note.to_dict() for nid, note in self._notifications.items()
            },
            "user_state": {
                uid: {nid: dict(st) for nid, st in entries.items()}
                for uid, entries in self._user_state.items()
                if entries
            },
            "meta": {
                "announced_line": self._announced_line,
                "first_seen": dict(self._first_seen),
                "one_shot_keys": list(self._one_shot_keys),
            },
        }

    # -- reads -------------------------------------------------------------

    @property
    def notifications(self) -> list[Notification]:
        return list(self._notifications.values())

    def get(self, notification_id: str) -> Notification | None:
        return self._notifications.get(notification_id)

    def for_entry(self, entry_id: str) -> list[Notification]:
        return [n for n in self._notifications.values() if n.config_entry_id == entry_id]

    def first_seen(self, entry_id: str) -> datetime | None:
        return _parse(self._first_seen.get(entry_id))

    @property
    def announced_line(self) -> str | None:
        return self._announced_line

    def set_announced_line(self, line: str) -> None:
        """Remember the last announced release line (``major.minor``)."""
        if self._announced_line != line:
            self._announced_line = line
            self._changed()

    def has_one_shot_key(self, key: str) -> bool:
        return key in self._one_shot_keys

    def remember_one_shot_key(self, key: str) -> None:
        if key not in self._one_shot_keys:
            self._one_shot_keys.append(key)
            del self._one_shot_keys[:-NOTIFICATION_MAX_ONE_SHOT_KEYS]
            self._changed()

    # -- conditions --------------------------------------------------------

    def mark_first_seen(self, entry_id: str, now: datetime) -> datetime:
        """Remember when a (non-pending) household was first evaluated."""
        existing = self.first_seen(entry_id)
        if existing is not None:
            return existing
        self._first_seen[entry_id] = now.isoformat()
        self._changed()
        return now

    def reconcile_household(
        self,
        entry_id: str,
        conditions: dict[str, Condition],
        now: datetime,
    ) -> list[tuple[Change, Notification]]:
        """Bring one household's condition notifications in line with ``conditions``.

        Synchronous, so two households refreshing at once cannot interleave. Returns the
        changes that matter to callers: ``create`` and ``raise`` (fire the event).
        Writes nothing when nothing changed.
        """
        results: list[tuple[Change, Notification]] = []
        changed = False
        for type_ in CONDITION_TYPES:
            nid = condition_id(entry_id, type_)
            change, note = reconcile(
                self._notifications.get(nid),
                conditions.get(type_),
                entry_id=entry_id,
                now=now,
            )
            if change == "none":
                continue
            changed = True
            if change == "clear":
                self._notifications.pop(nid, None)
                continue
            assert note is not None
            self._notifications[nid] = note
            if change in ("create", "raise"):
                results.append((change, note))
        if self._expire(now):
            changed = True
        if changed:
            self._prune_state()
            self._changed()
        return results

    # -- one-shot notifications (used by later slices) ------------------------

    def add_one_shot(self, note: Notification, now: datetime) -> bool:
        """Store a one-shot notification once; False when its id already exists."""
        if note.kind != KIND_ONE_SHOT:
            raise ValueError("not a one-shot notification")
        if note.id in self._notifications:
            return False
        self._expire(now)
        one_shots = [n for n in self._notifications.values() if n.kind == KIND_ONE_SHOT]
        while len(one_shots) >= NOTIFICATION_MAX_ONE_SHOTS:
            victim = self._pick_victim(one_shots, now)
            del self._notifications[victim.id]
            one_shots.remove(victim)
        self._notifications[note.id] = note
        self._prune_state()
        self._changed()
        return True

    def _pick_victim(self, one_shots: list[Notification], now: datetime) -> Notification:
        """Oldest expired, else oldest read by every known user, else the oldest."""
        by_age = sorted(one_shots, key=lambda n: n.created_at)
        for note in by_age:
            expires = _parse(note.expires_at)
            if expires is not None and expires <= now:
                return note
        users = list(self._user_state)
        if users:
            for note in by_age:
                if all(
                    self.effective_state(uid, note) != (False, False) for uid in users
                ):
                    return note
        return by_age[0]

    def _expire(self, now: datetime) -> bool:
        gone = [
            nid
            for nid, n in self._notifications.items()
            if n.kind == KIND_ONE_SHOT
            and (exp := _parse(n.expires_at)) is not None
            and exp <= now
        ]
        for nid in gone:
            del self._notifications[nid]
        return bool(gone)

    def async_expire(self, now: datetime) -> bool:
        """Drop expired one-shots (startup and daily); True when something changed."""
        if self._expire(now):
            self._prune_state()
            self._changed()
            return True
        return False

    # -- household removal ----------------------------------------------------

    def remove_household(self, entry_id: str) -> bool:
        """Remove a household's notifications and the per-user state that points at them."""
        gone = [nid for nid, n in self._notifications.items() if n.config_entry_id == entry_id]
        for nid in gone:
            del self._notifications[nid]
        had_seen = self._first_seen.pop(entry_id, None) is not None
        if gone or had_seen:
            self._prune_state()
            self._changed()
            return True
        return False

    # -- per-user state -------------------------------------------------------

    def effective_state(
        self, user_id: str, note: Notification
    ) -> tuple[bool, bool]:
        """(read, dismissed) for a user at the notification's current revision."""
        st = self._user_state.get(user_id, {}).get(note.id)
        if st is None or st.get("rev") != note.rev:
            return (False, False)
        return (bool(st.get("read")), bool(st.get("dismissed")))

    def unread_count(self, user_id: str, notes: Iterable[Notification] | None = None) -> int:
        count = 0
        for note in self._notifications.values() if notes is None else notes:
            read, dismissed = self.effective_state(user_id, note)
            if not read and not dismissed:
                count += 1
        return count

    def _require(self, ids: Iterable[str]) -> list[Notification]:
        wanted = list(dict.fromkeys(ids))
        missing = [i for i in wanted if i not in self._notifications]
        if missing:
            raise UnknownNotificationError(missing[0])
        return [self._notifications[i] for i in wanted]

    def mark_read(self, user_id: str, ids: Iterable[str]) -> None:
        """Mark notifications read for one user; unknown ids change nothing."""
        self._set_state(user_id, self._require(ids), dismissed=False)

    def dismiss(self, user_id: str, ids: Iterable[str]) -> None:
        """Dismiss (implies read) for one user; unknown ids change nothing."""
        self._set_state(user_id, self._require(ids), dismissed=True)

    def _set_state(
        self, user_id: str, notes: list[Notification], *, dismissed: bool
    ) -> None:
        entries = self._user_state.setdefault(user_id, {})
        changed = False
        for note in notes:
            read_now, dismissed_now = self.effective_state(user_id, note)
            want_dismissed = dismissed or dismissed_now
            if read_now and dismissed_now == want_dismissed:
                continue
            # Re-insert so insertion order doubles as "last written" for the cap.
            entries.pop(note.id, None)
            entries[note.id] = {
                "rev": note.rev,
                "read": True,
                "dismissed": want_dismissed,
            }
            changed = True
        if not entries:
            self._user_state.pop(user_id, None)
        if changed:
            self._prune_state()
            self._changed()

    def _prune_state(self) -> None:
        """Drop state for gone notifications, stale revisions and over-cap entries."""
        for user_id in list(self._user_state):
            entries = self._user_state[user_id]
            for nid in list(entries):
                note = self._notifications.get(nid)
                # A stale revision reads as unread anyway: the entry carries nothing.
                if note is None or entries[nid].get("rev") != note.rev:
                    del entries[nid]
            while len(entries) > NOTIFICATION_MAX_STATE_PER_USER:
                del entries[next(iter(entries))]
            if not entries:
                del self._user_state[user_id]

    def user_state_snapshot(self) -> dict[str, dict[str, dict[str, Any]]]:
        return {u: {n: dict(s) for n, s in e.items()} for u, e in self._user_state.items()}


def _parse(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    try:
        return datetime.fromisoformat(value)
    except ValueError:
        return None


# -- hub lifecycle (hass.data, own key) ---------------------------------------


def get_hub(hass: HomeAssistant) -> NotificationStore | None:
    """The live hub, or None when no household is loaded."""
    hub = hass.data.get(NOTIFICATION_HUB_KEY)
    return hub if isinstance(hub, NotificationStore) else None


async def async_attach_household(hass: HomeAssistant, entry_id: str) -> NotificationStore:
    """Create the hub on first use, load it once and register the household."""
    hub = get_hub(hass)
    if hub is None:
        hub = NotificationStore(hass)
        hass.data[NOTIFICATION_HUB_KEY] = hub
    hub.attach(entry_id)
    try:
        await hub.async_ensure_loaded()
    except BaseException:
        await async_detach_household(hass, entry_id)
        raise
    return hub


async def async_detach_household(hass: HomeAssistant, entry_id: str) -> None:
    """Flush after the last household unloads; the file stays on disk."""
    hub = get_hub(hass)
    if hub is None:
        return
    if hub.detach(entry_id):
        await hub.async_flush()
        hass.data.pop(NOTIFICATION_HUB_KEY, None)


async def async_remove_household_notifications(hass: HomeAssistant, entry_id: str) -> None:
    """Delete a removed household's notifications (hub may or may not be running)."""
    hub = get_hub(hass)
    if hub is None:
        hub = NotificationStore(hass)
    await hub.async_ensure_loaded()
    if hub.remove_household(entry_id):
        await hub.async_flush()

