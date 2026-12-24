"""The four notification websocket commands, on real Home Assistant with real users."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from unittest.mock import MagicMock

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home import notification_ws as nws
from custom_components.ready_home.const import DOMAIN
from custom_components.ready_home.notification_store import get_hub
from custom_components.ready_home.notifications import Condition


@pytest.fixture(autouse=True)
async def _real_http(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> None:
    """Like ``light_setup`` but with the real http and websocket stack."""
    hass.config.components.update({"frontend", "panel_custom", "logbook"})

    async def _noop(*_a: Any, **_k: Any) -> None:
        return None

    monkeypatch.setattr("custom_components.ready_home.panel.async_setup_panel", _noop)
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "websocket_api", {})


NOW = datetime(2026, 12, 24, 9, 0, tzinfo=UTC)


async def _entry(hass: HomeAssistant, name: str, unique_id: str) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"number_of_people": 2, "country": "NL"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _cond(type_: str, count: int, severity: str = "warning") -> Condition:
    return Condition(
        type=type_,
        source="stock",
        severity=severity,
        count=count,
        params={"count": count, "item_ids": [f"i{n}" for n in range(count)]},
        actions=({"id": "show", "kind": "open_inventory", "status": "expired"},),
    )


def _raise(hass: HomeAssistant, entry: MockConfigEntry, **counts: int) -> None:
    """Put synthetic conditions on a household (the engine itself is tested elsewhere)."""
    hub = get_hub(hass)
    assert hub is not None
    sev = {"stock_expired": "warning", "stock_expiring": "warning", "stock_low": "info"}
    hub.reconcile_household(
        entry.entry_id,
        {t: _cond(t, n, sev[t]) for t, n in counts.items()},
        NOW,
    )


@pytest.fixture
async def home(hass: HomeAssistant) -> MockConfigEntry:
    return await _entry(hass, "Home", DOMAIN)


@pytest.fixture
async def cabin(hass: HomeAssistant, home: MockConfigEntry) -> MockConfigEntry:
    return await _entry(hass, "Cabin", "uuid-cabin")


async def _send(client: Any, **msg: Any) -> dict[str, Any]:
    await client.send_json({"id": 1 + getattr(client, "_n", 0), **msg})
    client._n = getattr(client, "_n", 0) + 1
    return await client.receive_json()


def _ids(result: dict[str, Any]) -> list[str]:
    return [n["id"] for n in result["notifications"]]


# -- list -------------------------------------------------------------------------------


async def test_list_all_scope_has_every_household_and_the_system_notification(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=2, stock_low=1)
    _raise(hass, cabin, stock_expiring=3)
    client = await hass_ws_client(hass)

    msg = await _send(client, type="ready_home/notifications/list")

    assert msg["success"] is True
    result = msg["result"]
    assert set(_ids(result)) == {
        f"{home.entry_id}:stock_expired",
        f"{home.entry_id}:stock_low",
        f"{cabin.entry_id}:stock_expiring",
        "sys:whats_new:0.6",
    }
    assert result["unread_count"] == 4
    assert result["supported_action_kinds"] == ["open_inventory", "open_dialog", "open_link"]
    by_id = {n["id"]: n for n in result["notifications"]}
    expired = by_id[f"{home.entry_id}:stock_expired"]
    assert expired["household"] == "Home"
    assert by_id[f"{cabin.entry_id}:stock_expiring"]["household"] == "Cabin"
    assert expired["read"] is False and expired["dismissed"] is False
    assert expired["texts"] is None
    assert expired["params"]["count"] == 2
    assert set(expired) == {
        "id", "type", "kind", "source", "severity", "config_entry_id", "household",
        "created_at", "updated_at", "rev", "params", "actions", "texts", "read", "dismissed",
    }  # fmt: skip


async def test_list_one_household_includes_system_but_not_the_other_household(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=2)
    _raise(hass, cabin, stock_low=1)
    client = await hass_ws_client(hass)

    msg = await _send(
        client, type="ready_home/notifications/list", config_entry_id=cabin.entry_id
    )

    assert set(_ids(msg["result"])) == {f"{cabin.entry_id}:stock_low", "sys:whats_new:0.6"}
    assert msg["result"]["unread_count"] == 2


async def test_sorted_by_severity_then_newest_first(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=1, stock_low=1, stock_expiring=1)
    hub = get_hub(hass)
    hub.get(f"{home.entry_id}:stock_expiring").updated_at = "2026-12-25T09:00:00+00:00"  # type: ignore[union-attr]
    hub.get(f"{home.entry_id}:stock_expired").updated_at = "2026-12-20T09:00:00+00:00"  # type: ignore[union-attr]
    client = await hass_ws_client(hass)

    result = (await _send(client, type="ready_home/notifications/list"))["result"]

    # Both warnings first (newest first), then the two infos (what's new is newer).
    assert _ids(result)[:2] == [
        f"{home.entry_id}:stock_expiring",
        f"{home.entry_id}:stock_expired",
    ]
    assert {n["severity"] for n in result["notifications"][2:]} == {"info"}


async def test_whats_new_texts_carry_both_languages(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    client = await hass_ws_client(hass)

    result = (await _send(client, type="ready_home/notifications/list"))["result"]

    (note,) = [n for n in result["notifications"] if n["type"] == "whats_new"]
    assert note["config_entry_id"] is None and note["household"] is None
    assert note["severity"] == "info" and note["source"] == "system"
    texts = note["texts"]
    assert set(texts["title"]) == {"en", "nl"}
    assert set(texts["body"]) == {"en", "nl"}
    assert all(isinstance(line, str) for line in texts["body"]["nl"])
    assert texts["link"].startswith("https://")
    assert note["actions"][0]["kind"] == "open_link"


@pytest.mark.parametrize(
    "msg",
    [
        {"type": "ready_home/notifications/list"},
        {"type": "ready_home/notifications/subscribe"},
        {"type": "ready_home/notifications/mark_read", "all": True},
        {"type": "ready_home/notifications/dismiss", "ids": []},
    ],
)
async def test_unknown_household_is_an_error_for_every_command(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, msg: dict[str, Any]
) -> None:
    client = await hass_ws_client(hass)

    reply = await _send(client, config_entry_id="nope", **msg)

    assert reply["success"] is False
    assert reply["error"]["code"] == "unknown_household"


async def test_several_households_do_not_need_a_household_id(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    client = await hass_ws_client(hass)
    assert (await _send(client, type="ready_home/notifications/list"))["success"] is True


async def test_dismissed_are_hidden_unless_asked_for(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=1)
    client = await hass_ws_client(hass)
    nid = f"{home.entry_id}:stock_expired"

    reply = await _send(client, type="ready_home/notifications/dismiss", ids=[nid])
    assert reply["result"] == {"unread_count": 1}  # what's new is still unread

    shown = (await _send(client, type="ready_home/notifications/list"))["result"]
    assert nid not in _ids(shown)
    everything = (
        await _send(client, type="ready_home/notifications/list", include_dismissed=True)
    )["result"]
    note = next(n for n in everything["notifications"] if n["id"] == nid)
    assert note["dismissed"] is True and note["read"] is True  # dismiss implies read
    assert everything["unread_count"] == 1


# -- mark read / dismiss ----------------------------------------------------------------


async def test_state_is_per_user_and_a_non_admin_can_change_their_own(
    hass: HomeAssistant,
    hass_ws_client: Any,
    hass_read_only_access_token: str,
    home: MockConfigEntry,
) -> None:
    _raise(hass, home, stock_expired=1)
    nid = f"{home.entry_id}:stock_expired"
    admin = await hass_ws_client(hass)
    guest = await hass_ws_client(hass, hass_read_only_access_token)

    reply = await _send(guest, type="ready_home/notifications/mark_read", ids=[nid])
    assert reply["success"] is True
    assert reply["result"] == {"unread_count": 1}  # only what's new is left

    assert (await _send(admin, type="ready_home/notifications/list"))["result"][
        "unread_count"
    ] == 2
    guest_view = (await _send(guest, type="ready_home/notifications/list"))["result"]
    assert next(n for n in guest_view["notifications"] if n["id"] == nid)["read"] is True
    admin_view = (await _send(admin, type="ready_home/notifications/list"))["result"]
    assert next(n for n in admin_view["notifications"] if n["id"] == nid)["read"] is False


async def test_mark_all_read_covers_exactly_the_requested_scope(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=1)
    _raise(hass, cabin, stock_low=1)
    client = await hass_ws_client(hass)

    reply = await _send(
        client,
        type="ready_home/notifications/mark_read",
        all=True,
        config_entry_id=home.entry_id,
    )
    assert reply["result"] == {"unread_count": 0}

    rest = (await _send(client, type="ready_home/notifications/list"))["result"]
    assert rest["unread_count"] == 1  # the other household's note
    assert [n["id"] for n in rest["notifications"] if not n["read"]] == [
        f"{cabin.entry_id}:stock_low"
    ]


@pytest.mark.parametrize(
    "extra",
    [{}, {"ids": ["x"], "all": True}, {"all": False}],
)
async def test_mark_read_needs_exactly_one_of_ids_or_all(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, extra: dict[str, Any]
) -> None:
    client = await hass_ws_client(hass)

    reply = await _send(client, type="ready_home/notifications/mark_read", **extra)

    assert reply["success"] is False
    assert reply["error"]["code"] == "invalid_format"


@pytest.mark.parametrize("command", ["mark_read", "dismiss"])
async def test_an_unknown_id_changes_nothing(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, command: str
) -> None:
    _raise(hass, home, stock_expired=1)
    client = await hass_ws_client(hass)
    nid = f"{home.entry_id}:stock_expired"

    reply = await _send(
        client, type=f"ready_home/notifications/{command}", ids=[nid, "does-not-exist"]
    )

    assert reply["success"] is False
    assert reply["error"]["code"] == "not_found"
    after = (await _send(client, type="ready_home/notifications/list"))["result"]
    assert after["unread_count"] == 2
    assert all(not n["read"] for n in after["notifications"])
    assert get_hub(hass).user_state_snapshot() == {}  # type: ignore[union-attr]


async def test_a_re_raise_makes_it_unread_again(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    _raise(hass, home, stock_expired=1)
    client = await hass_ws_client(hass)
    nid = f"{home.entry_id}:stock_expired"
    await _send(client, type="ready_home/notifications/dismiss", ids=[nid])

    _raise(hass, home, stock_expired=3)  # count rises: revision 2

    result = (await _send(client, type="ready_home/notifications/list"))["result"]
    note = next(n for n in result["notifications"] if n["id"] == nid)
    assert note["rev"] == 2
    assert note["read"] is False and note["dismissed"] is False


@pytest.mark.parametrize(
    "handler, msg",
    [
        (nws.ws_notifications_list, {}),
        (nws.ws_notifications_mark_read, {"all": True}),
        (nws.ws_notifications_dismiss, {"ids": []}),
    ],
)
async def test_a_call_without_a_user_is_unauthorized(
    hass: HomeAssistant, home: MockConfigEntry, handler: Any, msg: dict[str, Any]
) -> None:
    conn = MagicMock()
    conn.user = None
    handler(hass, conn, {"id": 1, "include_dismissed": False, **msg})
    await hass.async_block_till_done()
    assert conn.send_error.call_args.args[1] == "unauthorized"


# -- subscribe --------------------------------------------------------------------------


async def test_subscribe_pushes_now_and_after_each_change_and_stops_on_unsubscribe(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    client = await hass_ws_client(hass)
    hub = get_hub(hass)
    assert hub is not None
    before = len(hub._listeners)

    await client.send_json({"id": 10, "type": "ready_home/notifications/subscribe"})
    assert (await client.receive_json())["success"] is True
    first = (await client.receive_json())["event"]
    assert [n["type"] for n in first["notifications"]] == ["whats_new"]
    assert first["unread_count"] == 1
    assert len(hub._listeners) == before + 1

    _raise(hass, home, stock_expired=2)
    await hass.async_block_till_done()
    pushed = (await client.receive_json())["event"]
    assert f"{home.entry_id}:stock_expired" in [n["id"] for n in pushed["notifications"]]
    assert pushed["unread_count"] == 2

    # The caller's own read state on any connection pushes too.
    other = await hass_ws_client(hass)
    await _send(other, type="ready_home/notifications/mark_read", all=True)
    again = (await client.receive_json())["event"]
    assert again["unread_count"] == 0

    await client.send_json({"id": 11, "type": "unsubscribe_events", "subscription": 10})
    assert (await client.receive_json())["success"] is True
    assert len(hub._listeners) == before


async def test_changes_in_the_same_tick_become_one_push(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    client = await hass_ws_client(hass)
    await client.send_json({"id": 10, "type": "ready_home/notifications/subscribe"})
    await client.receive_json()
    await client.receive_json()

    _raise(hass, home, stock_expired=1)
    _raise(hass, cabin, stock_low=2)
    await hass.async_block_till_done()

    event = (await client.receive_json())["event"]
    assert len(event["notifications"]) == 3
    # Nothing else is queued: the next message is the answer to this command.
    reply = await _send(client, type="ready_home/notifications/list")
    assert reply["type"] == "result"


async def test_another_users_change_does_not_push(
    hass: HomeAssistant,
    hass_ws_client: Any,
    hass_read_only_access_token: str,
    home: MockConfigEntry,
) -> None:
    client = await hass_ws_client(hass)
    guest = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json({"id": 10, "type": "ready_home/notifications/subscribe"})
    await client.receive_json()
    await client.receive_json()

    await _send(guest, type="ready_home/notifications/mark_read", all=True)
    await hass.async_block_till_done()

    reply = await _send(client, type="ready_home/notifications/list")
    assert reply["type"] == "result"  # no event was queued before it


async def test_removing_a_household_pushes_the_smaller_list(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry, cabin: MockConfigEntry
) -> None:
    _raise(hass, cabin, stock_low=1)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 10, "type": "ready_home/notifications/subscribe"})
    await client.receive_json()
    first = (await client.receive_json())["event"]
    assert f"{cabin.entry_id}:stock_low" in [n["id"] for n in first["notifications"]]

    await hass.config_entries.async_remove(cabin.entry_id)
    await hass.async_block_till_done()

    last = first
    while True:
        reply = await _send(client, type="ready_home/notifications/list")
        if reply["type"] == "result":
            break
        last = reply["event"]
    assert f"{cabin.entry_id}:stock_low" not in [n["id"] for n in last["notifications"]]


async def test_a_subscription_survives_the_hub_being_replaced(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    """The hub goes away with the last household and a new one is created on setup."""
    first = await _entry(hass, "Home", DOMAIN)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 10, "type": "ready_home/notifications/subscribe"})
    await client.receive_json()
    await client.receive_json()
    old_hub = get_hub(hass)

    assert await hass.config_entries.async_unload(first.entry_id)
    await hass.async_block_till_done()
    assert get_hub(hass) is None
    assert await hass.config_entries.async_setup(first.entry_id)
    await hass.async_block_till_done()
    assert get_hub(hass) is not old_hub
    _raise(hass, first, stock_low=1)
    await hass.async_block_till_done()

    seen: list[str] = []
    while True:
        reply = await _send(client, type="ready_home/notifications/list")
        if reply["type"] == "result":
            break
        seen += [n["id"] for n in reply["event"]["notifications"]]
    assert f"{first.entry_id}:stock_low" in seen


# -- compatibility ----------------------------------------------------------------------


async def test_existing_commands_and_payloads_are_unchanged(
    hass: HomeAssistant, hass_ws_client: Any, home: MockConfigEntry
) -> None:
    """The new commands are additive: old panels see exactly what they saw before."""
    client = await hass_ws_client(hass)

    items = (await _send(client, type="ready_home/items/list"))["result"]
    assert set(items) == {"items", "assessment", "buckets", "completeness", "settings"}
    assert "notifications" not in items and "unread_count" not in items
    assert set(items["buckets"]) == {"expired", "within_urgent", "within_expiring", "low_stock"}

    settings = (await _send(client, type="ready_home/settings"))["result"]
    assert "notifications" not in settings

    households = (await _send(client, type="ready_home/households/list"))["result"]
    assert [h["config_entry_id"] for h in households["households"]] == [home.entry_id]

    await client.send_json({"id": 90, "type": "ready_home/subscribe"})
    assert (await client.receive_json())["success"] is True
    snapshot = (await client.receive_json())["event"]
    assert set(snapshot) == set(items)


async def test_the_handlers_do_not_require_admin(hass: HomeAssistant) -> None:
    """Own-state commands must not use the admin-only inventory rule."""
    import inspect

    source = inspect.getsource(nws)
    assert "async_require_admin_or_automation" not in source
