"""Websocket API for Ready Home (reads + subscribe)."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .attention import item_summary
from .auth import async_require_admin_or_automation
from .barcode import BarcodeLookupError, BarcodeRateLimitError, lookup_product
from .clock import local_today
from .completeness import completeness_ws_dict
from .const import ATTR_CONFIG_ENTRY_ID, DOMAIN, SIGNAL_HOUSEHOLDS_CHANGED
from .coordinator import ReadyHomeCoordinator, ReadyHomeData
from .helpers import (
    HouseholdError,
    get_coordinator,
    households_payload,
    profile_name,
)
from .kit_templates import (
    get_kit_template,
    list_kit_templates,
    select_template_items,
    template_items_dicts,
)
from .models import ReadinessAssessment, ReadinessSettings
from .readiness import assess
from .services import required_barcode

_LOGGER = logging.getLogger(__name__)

_OPTIONAL_ENTRY = {vol.Optional(ATTR_CONFIG_ENTRY_ID): str}


def _coordinator(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> ReadyHomeCoordinator | None:
    """Resolve the household of a command, or send the error and return None.

    With several households a missing id is ``config_entry_required`` and an
    unknown one ``unknown_household``; there is no fallback.
    """
    try:
        return get_coordinator(
            hass, config_entry_id=msg.get(ATTR_CONFIG_ENTRY_ID) or None
        )
    except HouseholdError as err:
        connection.send_error(msg["id"], err.code, str(err))
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "not_loaded", str(err))
    return None


def _assessment_dict(data: ReadyHomeData) -> dict[str, Any]:
    return _assessment_to_dict(data.assessment)


def _assessment_to_dict(a: ReadinessAssessment) -> dict[str, Any]:
    return {
        "needs_people_count": a.needs_people_count,
        "water_on_hand": a.water_on_hand,
        "water_target": a.water_target,
        "water_percent": a.water_percent,
        "food_on_hand": a.food_on_hand,
        "food_target": a.food_target,
        "food_percent": a.food_percent,
        "overall_percent": a.overall_percent,
        "duration_hours": a.duration_hours,
        "water_supply_hours": a.water_supply_hours,
        "food_supply_hours": a.food_supply_hours,
        "supply_hours": a.supply_hours,
        "unmeasurable_water_count": a.unmeasurable_water_count,
        "unmeasurable_food_count": a.unmeasurable_food_count,
        "pet_food_on_hand": a.pet_food_on_hand,
        "pet_food_target": a.pet_food_target,
        "pet_food_percent": a.pet_food_percent,
        "pet_food_supply_hours": a.pet_food_supply_hours,
        "unmeasurable_pet_food_count": a.unmeasurable_pet_food_count,
    }


def _completeness_dict(data: ReadyHomeData) -> dict[str, Any]:
    return completeness_ws_dict(data.completeness)


def _buckets_dict(
    data: ReadyHomeData, settings: ReadinessSettings
) -> dict[str, Any]:
    b = data.buckets
    return {
        "expired": [item_summary(i, settings) for i in b.expired],
        "within_urgent": [item_summary(i, settings) for i in b.within_urgent],
        "within_expiring": [item_summary(i, settings) for i in b.within_expiring],
        "low_stock": [item_summary(i, settings) for i in b.low_stock],
    }


def _snapshot(coordinator: ReadyHomeCoordinator) -> dict[str, Any]:
    data = coordinator.data
    if data is None:
        return {
            "items": [],
            "assessment": {},
            "buckets": {},
            "completeness": {},
            "settings": _settings_dict(coordinator),
        }
    return {
        "items": [item.to_dict() for item in data.items],
        "assessment": _assessment_dict(data),
        "buckets": _buckets_dict(data, coordinator.settings),
        "completeness": _completeness_dict(data),
        "settings": _settings_dict(coordinator),
    }


def _snapshot_from_store(coordinator: ReadyHomeCoordinator) -> dict[str, Any]:
    """Items and assessment from the store (already committed); buckets from last refresh.

    Used to push the panel list and stats immediately after a mutation, without
    waiting for the coordinator recompute and entity writes. Completeness and buckets
    catch up on the next coordinator push (within the refresh cooldown).
    """
    data = coordinator.data
    store_items = coordinator.store.items
    items = [item.to_dict() for item in store_items]
    if data is None:
        return {
            "items": items,
            "assessment": {},
            "buckets": {},
            "completeness": {},
            "settings": _settings_dict(coordinator),
        }
    assessment = assess(store_items, coordinator.settings, local_today())
    return {
        "items": items,
        "assessment": _assessment_to_dict(assessment),
        "buckets": _buckets_dict(data, coordinator.settings),
        "completeness": _completeness_dict(data),
        "settings": _settings_dict(coordinator),
    }


def _settings_dict(coordinator: ReadyHomeCoordinator) -> dict[str, Any]:
    s = coordinator.settings
    return {
        "number_of_people": s.number_of_people,
        "duration_hours": s.duration_hours,
        "water_liters_per_person_per_day": s.water_liters_per_person_per_day,
        "calories_per_person_per_day": s.calories_per_person_per_day,
        "locations": list(s.locations),
        "categories": list(s.categories),
        "food_categories": list(s.food_categories),
        "water_categories": list(s.water_categories),
        "expiring_days": s.expiring_days,
        "urgent_days": s.urgent_days,
        "todo_entity_id": s.todo_entity_id,
        "auto_push_restock": s.auto_push_restock,
        "age_categories": [
            {
                "key": c.key,
                "count": c.count,
                "calories_per_day": c.calories_per_day,
                "water_liters_per_day": c.water_liters_per_day,
            }
            for c in s.category_targets()
        ],
        "daily_calories": s.daily_calories(),
        "daily_water_liters": s.daily_water_liters(),
        "pets": [
            {
                "id": p.id,
                "name": p.name,
                "type": p.type,
                "food_grams_per_day": p.food_grams_per_day,
                "water_liters_per_day": p.water_liters_per_day,
            }
            for p in s.pets
        ],
        "pet_food_categories": list(s.pet_food_categories),
        "daily_pet_food_grams": s.daily_pet_food_grams(),
        "daily_pet_water_liters": s.daily_pet_water_liters(),
        "target_breakdown": s.target_breakdown(),
        "country": s.country,
        "config_entry_id": getattr(coordinator, "entry_id", None),
        "household_name": (
            profile_name(entry)
            if (entry := getattr(coordinator, "config_entry", None)) is not None
            else ""
        ),
        "setup_pending": s.setup_pending,
    }


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/items/list", **_OPTIONAL_ENTRY}
)
@websocket_api.async_response
async def ws_items_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Return full inventory snapshot."""
    coordinator = _coordinator(hass, connection, msg)
    if coordinator is None:
        return
    connection.send_result(msg["id"], _snapshot(coordinator))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/households/list"})
@callback
def ws_households_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """List the households (default first). Any user may read it."""
    connection.send_result(msg["id"], {"households": households_payload(hass)})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/households/subscribe"})
@callback
def ws_households_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Send the households list now and again whenever it changes."""
    subscription_id = msg["id"]

    @callback
    def _push(exclude_entry_id: str | None = None) -> None:
        connection.send_message(
            websocket_api.event_message(
                subscription_id,
                {"households": households_payload(hass, exclude_entry_id=exclude_entry_id)},
            )
        )

    connection.subscriptions[subscription_id] = async_dispatcher_connect(
        hass, SIGNAL_HOUSEHOLDS_CHANGED, _push
    )
    connection.send_result(subscription_id)
    _push()


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/settings", **_OPTIONAL_ENTRY}
)
@websocket_api.async_response
async def ws_settings(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Return readiness settings and reference lists."""
    coordinator = _coordinator(hass, connection, msg)
    if coordinator is None:
        return
    connection.send_result(msg["id"], _settings_dict(coordinator))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/subscribe", **_OPTIONAL_ENTRY}
)
@websocket_api.async_response
async def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Subscribe to inventory changes; push after store mutations and refreshes."""
    coordinator = _coordinator(hass, connection, msg)
    if coordinator is None:
        return
    subscription_id = msg["id"]

    @callback
    def _push() -> None:
        connection.send_message(
            websocket_api.event_message(subscription_id, _snapshot(coordinator))
        )

    @callback
    def _push_from_store() -> None:
        # Store already has the mutation; do not wait for coordinator refresh.
        connection.send_message(
            websocket_api.event_message(
                subscription_id, _snapshot_from_store(coordinator)
            )
        )

    # Immediate snapshot, then: store mutations → fast items push; coordinator
    # refreshes → full snapshot (assessment + buckets + items).
    connection.send_result(subscription_id)
    _push()

    unsub_coord = coordinator.async_add_listener(_push)
    unsub_store = coordinator.store.async_add_listener(_push_from_store)

    def _unsubscribe() -> None:
        unsub_coord()
        unsub_store()

    connection.subscriptions[subscription_id] = _unsubscribe


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/barcode/lookup",
        vol.Required("barcode"): required_barcode,
    }
)
@websocket_api.async_response
async def ws_barcode_lookup(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Look up a barcode via Open Food Facts (admin or automation only)."""
    try:
        await async_require_admin_or_automation(hass, connection.user.id)
    except Unauthorized:
        connection.send_error(msg["id"], "unauthorized", "Unauthorized")
        return

    try:
        result = await lookup_product(
            hass,
            msg["barcode"],
            rate_key=connection.user.id or connection.user.name or "ws",
        )
    except BarcodeRateLimitError as err:
        connection.send_error(msg["id"], "rate_limited", str(err))
        return
    except BarcodeLookupError as err:
        connection.send_error(msg["id"], "lookup_failed", str(err))
        return

    if result is None:
        connection.send_error(msg["id"], "not_found", "Product not found")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/kit_templates/list", **_OPTIONAL_ENTRY}
)
@websocket_api.async_response
async def ws_kit_templates_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Return built-in kit templates (metadata + item rows)."""
    coordinator = _coordinator(hass, connection, msg)
    if coordinator is None:
        return
    ignored = coordinator.store.ignored_template_items
    templates = []
    for meta in list_kit_templates():
        template = get_kit_template(meta["id"])
        if template is None:
            continue
        templates.append(
            {
                **meta,
                "items": template_items_dicts(template, ignored.get(template.id, [])),
            }
        )
    connection.send_result(msg["id"], {"templates": templates})


_MAX_IGNORE_NAMES = 100
_MAX_IGNORE_KEY_LENGTH = 100


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/kit_templates/set_ignored",
        vol.Required("template_id"): vol.All(str, vol.Length(max=100)),
        vol.Required("item_keys"): vol.All(
            [vol.All(str, vol.Length(max=_MAX_IGNORE_KEY_LENGTH))],
            vol.Length(max=_MAX_IGNORE_NAMES),
        ),
        vol.Required("ignored"): bool,
        **_OPTIONAL_ENTRY,
    }
)
@websocket_api.async_response
async def ws_kit_templates_set_ignored(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Ignore or restore template items for one household (admin only)."""
    try:
        await async_require_admin_or_automation(hass, connection.user.id)
    except Unauthorized:
        connection.send_error(msg["id"], "unauthorized", "Unauthorized")
        return
    template = get_kit_template(msg["template_id"])
    if template is None:
        connection.send_error(msg["id"], "not_found", "Unknown template_id")
        return
    try:
        rows = select_template_items(template, None, msg["item_keys"])
    except ValueError as err:
        connection.send_error(msg["id"], "invalid_format", str(err))
        return
    coordinator = _coordinator(hass, connection, msg)
    if coordinator is None:
        return
    current = await coordinator.store.async_set_template_ignored(
        template.id, [r.key for r in rows], msg["ignored"]
    )
    connection.send_result(
        msg["id"], {"template_id": template.id, "ignored_count": len(current)}
    )


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    """Register websocket commands once."""
    key = f"{DOMAIN}_ws_registered"
    if hass.data.get(key):
        return
    websocket_api.async_register_command(hass, ws_items_list)
    websocket_api.async_register_command(hass, ws_settings)
    websocket_api.async_register_command(hass, ws_households_list)
    websocket_api.async_register_command(hass, ws_households_subscribe)
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_barcode_lookup)
    websocket_api.async_register_command(hass, ws_kit_templates_list)
    websocket_api.async_register_command(hass, ws_kit_templates_set_ignored)
    hass.data[key] = True
