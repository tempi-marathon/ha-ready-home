"""Websocket commands for the in-app notifications (list, subscribe, mark read, dismiss).

All four are additive and open to every logged-in user: read and dismissed state belongs
to the calling user (``connection.user.id``) and changing it is not an inventory change,
so the admin-only rule of the inventory commands does not apply.

``config_entry_id`` is optional on every command. Omitted means every loaded household
plus the system notifications; given, it must name a loaded household (``unknown_household``
otherwise) and the system notifications are included too.
"""

from __future__ import annotations

import logging
from datetime import UTC, datetime
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import ATTR_CONFIG_ENTRY_ID, DOMAIN, SIGNAL_HOUSEHOLDS_CHANGED
from .helpers import profile_name
from .notification_store import (
    NotificationStore,
    UnknownNotificationError,
    get_hub,
)
from .notifications import (
    ACTION_OPEN_DIALOG,
    ACTION_OPEN_INVENTORY,
    ACTION_OPEN_LINK,
    KIND_ONE_SHOT,
    SEVERITY_RANK,
    Notification,
)
from .whats_new import DATA_KEY, WhatsNewData, async_get_whats_new, texts_for

_LOGGER = logging.getLogger(__name__)

SUPPORTED_ACTION_KINDS = [ACTION_OPEN_INVENTORY, ACTION_OPEN_DIALOG, ACTION_OPEN_LINK]
_OPTIONAL_ENTRY = {vol.Optional(ATTR_CONFIG_ENTRY_ID): str}
_MIN_TIME = datetime.min.replace(tzinfo=UTC)


class _UnknownHousehold(Exception):
    """``config_entry_id`` names no loaded household."""


def _user_id(connection: websocket_api.ActiveConnection) -> str | None:
    user = connection.user
    return user.id if user is not None else None


def _reject_no_user(connection: websocket_api.ActiveConnection, msg: dict) -> None:
    connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "A user is required")


def _loaded_entry_ids(hass: HomeAssistant) -> set[str]:
    return set(hass.data.get(DOMAIN) or {})


def _check_household(hass: HomeAssistant, entry_id: str | None) -> None:
    if entry_id and entry_id not in _loaded_entry_ids(hass):
        raise _UnknownHousehold(entry_id)


def _in_scope(
    hass: HomeAssistant, hub: NotificationStore | None, entry_id: str | None
) -> list[Notification]:
    """Notifications of one household (or every loaded one) plus the system ones."""
    if hub is None:
        return []
    loaded = _loaded_entry_ids(hass)
    now = datetime.now(UTC)
    out = []
    for note in hub.notifications:
        if note.config_entry_id is not None:
            if note.config_entry_id not in loaded:
                continue
            if entry_id and note.config_entry_id != entry_id:
                continue
        if note.kind == KIND_ONE_SHOT and _expired(note, now):
            continue
        out.append(note)
    return out


def _expired(note: Notification, now: datetime) -> bool:
    exp = _time(note.expires_at)
    return exp is not None and exp <= now


def _time(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=UTC)


def _sort_key(note: Notification) -> tuple[int, float, str]:
    updated = _time(note.updated_at) or _MIN_TIME
    # Severity descending, then updated_at descending; id keeps the order stable.
    return (-SEVERITY_RANK.get(note.severity, 1), -updated.timestamp(), note.id)


def _household_name(hass: HomeAssistant, entry_id: str | None) -> str | None:
    if entry_id is None:
        return None
    entry = hass.config_entries.async_get_entry(entry_id)
    return profile_name(entry) if entry is not None else None


def build_list_payload(
    hass: HomeAssistant,
    hub: NotificationStore | None,
    user_id: str,
    entry_id: str | None,
    *,
    include_dismissed: bool = False,
) -> dict[str, Any]:
    """The ``list`` result (also each ``subscribe`` event)."""
    data = hass.data.get(DATA_KEY)
    shipped = data if isinstance(data, WhatsNewData) else None
    scope = _in_scope(hass, hub, entry_id)
    items: list[dict[str, Any]] = []
    unread = 0
    for note in sorted(scope, key=_sort_key):
        read, dismissed = hub.effective_state(user_id, note) if hub else (False, False)
        if not read and not dismissed:
            unread += 1
        if dismissed and not include_dismissed:
            continue
        texts = texts_for(note, shipped)
        items.append(
            {
                "id": note.id,
                "type": note.type,
                "kind": note.kind,
                "source": note.source,
                "severity": note.severity,
                "config_entry_id": note.config_entry_id,
                "household": _household_name(hass, note.config_entry_id),
                "created_at": note.created_at,
                "updated_at": note.updated_at,
                "rev": note.rev,
                "params": dict(note.params),
                "actions": [dict(a) for a in note.actions],
                "texts": texts.to_dict() if texts is not None else None,
                "read": read,
                "dismissed": dismissed,
            }
        )
    return {
        "notifications": items,
        "unread_count": unread,
        "supported_action_kinds": list(SUPPORTED_ACTION_KINDS),
    }


def _unread(
    hass: HomeAssistant, hub: NotificationStore | None, user_id: str, entry_id: str | None
) -> int:
    if hub is None:
        return 0
    return hub.unread_count(user_id, _in_scope(hass, hub, entry_id))


# -- list ----------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/notifications/list",
        vol.Optional("include_dismissed", default=False): bool,
        **_OPTIONAL_ENTRY,
    }
)
@websocket_api.async_response
async def ws_notifications_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """The caller's notifications for a household (or all) plus system notifications."""
    user_id = _user_id(connection)
    if user_id is None:
        _reject_no_user(connection, msg)
        return
    entry_id = msg.get(ATTR_CONFIG_ENTRY_ID) or None
    try:
        _check_household(hass, entry_id)
    except _UnknownHousehold:
        connection.send_error(msg["id"], "unknown_household", "Unknown household")
        return
    await async_get_whats_new(hass)
    connection.send_result(
        msg["id"],
        build_list_payload(
            hass,
            get_hub(hass),
            user_id,
            entry_id,
            include_dismissed=msg["include_dismissed"],
        ),
    )


# -- subscribe -----------------------------------------------------------------


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/notifications/subscribe", **_OPTIONAL_ENTRY}
)
@websocket_api.async_response
async def ws_notifications_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Send the list now and again after every change that affects the caller."""
    user_id = _user_id(connection)
    if user_id is None:
        _reject_no_user(connection, msg)
        return
    entry_id = msg.get(ATTR_CONFIG_ENTRY_ID) or None
    try:
        _check_household(hass, entry_id)
    except _UnknownHousehold:
        connection.send_error(msg["id"], "unknown_household", "Unknown household")
        return
    await async_get_whats_new(hass)

    subscription_id = msg["id"]
    state: dict[str, Any] = {
        "last": None,
        "scheduled": False,
        "closed": False,
        "hub": None,
        "unsub_hub": None,
    }

    def _attach_hub() -> None:
        """(Re)attach to the live hub: it is replaced after the last household unloads."""
        hub = get_hub(hass)
        if hub is state["hub"]:
            return
        if state["unsub_hub"] is not None:
            state["unsub_hub"]()
            state["unsub_hub"] = None
        state["hub"] = hub
        if hub is not None:
            state["unsub_hub"] = hub.async_add_listener(_schedule)

    @callback
    def _push() -> None:
        state["scheduled"] = False
        if state["closed"]:
            return
        _attach_hub()
        payload = build_list_payload(hass, state["hub"], user_id, entry_id)
        if payload == state["last"]:
            return  # nothing that affects this caller changed
        state["last"] = payload
        connection.send_message(websocket_api.event_message(subscription_id, payload))

    @callback
    def _schedule(*_args: Any) -> None:
        # Several changes in one tick (two households refreshing) become one push.
        if state["scheduled"] or state["closed"]:
            return
        state["scheduled"] = True
        hass.loop.call_soon(_push)

    unsub_households = async_dispatcher_connect(hass, SIGNAL_HOUSEHOLDS_CHANGED, _schedule)

    def _unsubscribe() -> None:
        state["closed"] = True
        unsub_households()
        if state["unsub_hub"] is not None:
            state["unsub_hub"]()
            state["unsub_hub"] = None

    connection.subscriptions[subscription_id] = _unsubscribe
    connection.send_result(subscription_id)
    _push()


# -- mark read and dismiss -------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/notifications/mark_read",
        vol.Optional("ids"): [str],
        vol.Optional("all"): bool,
        **_OPTIONAL_ENTRY,
    }
)
@websocket_api.async_response
async def ws_notifications_mark_read(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Mark ids (or everything in scope) read for the caller only."""
    user_id = _user_id(connection)
    if user_id is None:
        _reject_no_user(connection, msg)
        return
    has_ids = "ids" in msg
    want_all = msg.get("all") is True
    if has_ids == want_all:  # both or neither (``all: false`` counts as absent)
        connection.send_error(
            msg["id"], websocket_api.ERR_INVALID_FORMAT, "Give exactly one of ids or all"
        )
        return
    entry_id = msg.get(ATTR_CONFIG_ENTRY_ID) or None
    try:
        _check_household(hass, entry_id)
    except _UnknownHousehold:
        connection.send_error(msg["id"], "unknown_household", "Unknown household")
        return
    hub = get_hub(hass)
    ids = (
        [n.id for n in _in_scope(hass, hub, entry_id)] if want_all else list(msg["ids"])
    )
    if not _apply(connection, msg, hub, ids, user_id, dismiss=False):
        return
    connection.send_result(msg["id"], {"unread_count": _unread(hass, hub, user_id, entry_id)})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/notifications/dismiss",
        vol.Required("ids"): [str],
        **_OPTIONAL_ENTRY,
    }
)
@websocket_api.async_response
async def ws_notifications_dismiss(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Dismiss ids for the caller only (dismissing implies read)."""
    user_id = _user_id(connection)
    if user_id is None:
        _reject_no_user(connection, msg)
        return
    entry_id = msg.get(ATTR_CONFIG_ENTRY_ID) or None
    try:
        _check_household(hass, entry_id)
    except _UnknownHousehold:
        connection.send_error(msg["id"], "unknown_household", "Unknown household")
        return
    hub = get_hub(hass)
    if not _apply(connection, msg, hub, list(msg["ids"]), user_id, dismiss=True):
        return
    connection.send_result(msg["id"], {"unread_count": _unread(hass, hub, user_id, entry_id)})


def _apply(
    connection: websocket_api.ActiveConnection,
    msg: dict,
    hub: NotificationStore | None,
    ids: list[str],
    user_id: str,
    *,
    dismiss: bool,
) -> bool:
    """Apply the change to the caller's state; all-or-nothing. False after an error."""
    if not ids:
        return True
    try:
        if hub is None:
            raise UnknownNotificationError(ids[0])
        (hub.dismiss if dismiss else hub.mark_read)(user_id, ids)
    except UnknownNotificationError as err:
        connection.send_error(
            msg["id"], websocket_api.ERR_NOT_FOUND, f"Unknown notification: {err}"
        )
        return False
    return True


@callback
def async_register_notification_websocket(hass: HomeAssistant) -> None:
    """Register the four commands (called from ``async_register_websocket``)."""
    websocket_api.async_register_command(hass, ws_notifications_list)
    websocket_api.async_register_command(hass, ws_notifications_subscribe)
    websocket_api.async_register_command(hass, ws_notifications_mark_read)
    websocket_api.async_register_command(hass, ws_notifications_dismiss)
