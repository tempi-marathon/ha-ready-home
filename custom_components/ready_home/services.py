"""Service actions for Ready Home inventory mutations."""

from __future__ import annotations

import logging
import math
import re
from dataclasses import replace
from datetime import UTC, date, datetime
from typing import Any

import voluptuous as vol
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

from .attention import expiry_severity, item_summary
from .auth import async_require_admin_or_automation
from .barcode import is_valid_barcode, lookup_product
from .const import (
    ATTR_CONFIG_ENTRY_ID,
    DOMAIN,
    EXPORT_FORMAT_VERSION,
    MAX_INVENTORY_ITEMS,
)
from .helpers import entry_id_from_call_data, get_coordinator
from .kit_templates import (
    KitTemplate,
    get_kit_template,
    list_kit_templates,
    normalize_item_name,
    sanitize_ignored_mapping,
    select_template_items,
)
from .models import (
    ContentsUnit,
    InventoryItem,
    InventoryPriority,
    InventoryUnit,
)
from .restock import async_push_items_to_todo

_LOGGER = logging.getLogger(__name__)

SERVICE_ADD_ITEM = "add_item"
SERVICE_UPDATE_ITEM = "update_item"
SERVICE_ADJUST_QUANTITY = "adjust_quantity"
SERVICE_REMOVE_ITEM = "remove_item"
SERVICE_LIST_ITEMS = "list_items"
SERVICE_LOOKUP_BARCODE = "lookup_barcode"
SERVICE_APPLY_KIT_TEMPLATE = "apply_kit_template"
ATTR_ITEM_NAMES = "item_names"
ATTR_ITEM_KEYS = "item_keys"
SERVICE_PUSH_RESTOCK_LIST = "push_restock_list"
SERVICE_EXPORT_INVENTORY = "export_inventory"
SERVICE_IMPORT_INVENTORY = "import_inventory"

ATTR_ITEM_ID = "item_id"
ATTR_NAME = "name"
ATTR_QUANTITY = "quantity"
ATTR_DESIRED_QUANTITY = "desired_quantity"
ATTR_UNIT = "unit"
ATTR_LOCATION = "location"
ATTR_CATEGORY = "category"
ATTR_NOTES = "notes"
ATTR_BARCODE = "barcode"
ATTR_PRIORITY = "priority"
ATTR_EXPIRY_DATE = "expiry_date"
ATTR_LITERS_PER_UNIT = "liters_per_unit"
ATTR_CALORIES_PER_UNIT = "calories_per_unit"
ATTR_CONTENTS_PER_UNIT = "contents_per_unit"
ATTR_CONTENTS_UNIT = "contents_unit"
ATTR_CALORIES_PER_CONTENT = "calories_per_content"
ATTR_DELTA = "delta"
ATTR_STATUS = "status"
ATTR_READINESS = "readiness"
ATTR_TEMPLATE_ID = "template_id"
ATTR_ENTITY_ID = "entity_id"
ATTR_MODE = "mode"
ATTR_ITEMS = "items"
ATTR_IGNORED_TEMPLATE_ITEMS = "ignored_template_items"

_MAX_NUMERIC = 1e9
_MAX_NAME = 200
_MAX_LOCATION = 100
_MAX_CATEGORY = 100
_MAX_NOTES = 2000


def _resolve_item(
    coordinator: Any,
    item_id: str | None,
    name: str | None,
) -> InventoryItem:
    if item_id:
        item = coordinator.store.get(item_id)
        if item is None:
            raise ServiceValidationError(f"Unknown item_id: {item_id}")
        return item
    if name:
        item = coordinator.store.find_by_name(name)
        if item is None:
            raise ServiceValidationError(f"Unknown or ambiguous name: {name}")
        return item
    raise ServiceValidationError("Provide item_id or name")


def _finite_non_negative(value: Any) -> float:
    """Coerce to a finite float in [0, _MAX_NUMERIC]."""
    try:
        number = float(value)
    except (TypeError, ValueError) as err:
        raise vol.Invalid("expected a number") from err
    if not math.isfinite(number):
        raise vol.Invalid("must be a finite number")
    if number < 0 or number > _MAX_NUMERIC:
        raise vol.Invalid(f"must be between 0 and {_MAX_NUMERIC:g}")
    return number


def _finite_delta(value: Any) -> float:
    """Coerce adjust delta to a finite float within ±_MAX_NUMERIC."""
    try:
        number = float(value)
    except (TypeError, ValueError) as err:
        raise vol.Invalid("expected a number") from err
    if not math.isfinite(number):
        raise vol.Invalid("must be a finite number")
    if abs(number) > _MAX_NUMERIC:
        raise vol.Invalid(f"must be between -{_MAX_NUMERIC:g} and {_MAX_NUMERIC:g}")
    return number


def _optional_finite_non_negative(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return _finite_non_negative(value)


def _bounded_string(max_length: int):
    """Return a voluptuous validator for a bounded string."""

    def validator(value: Any) -> str:
        text = cv.string(value)
        if len(text) > max_length:
            raise vol.Invalid(f"must be at most {max_length} characters")
        return text

    return validator


def _expiry_date(value: Any) -> str | None:
    """Accept None/empty or a valid YYYY-MM-DD date string."""
    if value is None or value == "":
        return None
    text = cv.string(value).strip()
    if not text:
        return None
    try:
        return date.fromisoformat(text).isoformat()
    except ValueError as err:
        raise vol.Invalid("expiry_date must be YYYY-MM-DD") from err


def _item_barcode(value: Any) -> str:
    """Accept empty or a barcode matching the OFF allowlist."""
    text = cv.string(value).strip()
    if not text:
        return ""
    if not is_valid_barcode(text):
        raise vol.Invalid(
            "barcode must be 4–32 alphanumeric characters"
        )
    return text


def required_barcode(value: Any) -> str:
    """Accept a non-empty barcode matching the OFF allowlist."""
    text = cv.string(value).strip()
    if not is_valid_barcode(text):
        raise vol.Invalid(
            "barcode must be 4–32 alphanumeric characters"
        )
    return text


ADD_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_NAME): _bounded_string(_MAX_NAME),
        vol.Required(ATTR_QUANTITY): _finite_non_negative,
        vol.Optional(ATTR_DESIRED_QUANTITY, default=0): _finite_non_negative,
        vol.Optional(ATTR_UNIT, default=InventoryUnit.PIECE.value): vol.In(
            [u.value for u in InventoryUnit]
        ),
        vol.Optional(ATTR_LOCATION, default=""): _bounded_string(_MAX_LOCATION),
        vol.Optional(ATTR_CATEGORY, default=""): _bounded_string(_MAX_CATEGORY),
        vol.Optional(ATTR_NOTES, default=""): _bounded_string(_MAX_NOTES),
        vol.Optional(ATTR_BARCODE, default=""): _item_barcode,
        vol.Optional(ATTR_PRIORITY, default=InventoryPriority.IMPORTANT.value): vol.In(
            [p.value for p in InventoryPriority]
        ),
        vol.Optional(ATTR_EXPIRY_DATE): _expiry_date,
        vol.Optional(ATTR_CONTENTS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CONTENTS_UNIT): vol.Any(
            None, vol.In([u.value for u in ContentsUnit])
        ),
        vol.Optional(ATTR_CALORIES_PER_CONTENT): _optional_finite_non_negative,
        vol.Optional(ATTR_LITERS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CALORIES_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

UPDATE_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_ITEM_ID): cv.string,
        vol.Optional(ATTR_NAME): _bounded_string(_MAX_NAME),
        vol.Optional("new_name"): _bounded_string(_MAX_NAME),
        vol.Optional(ATTR_QUANTITY): _finite_non_negative,
        vol.Optional(ATTR_DESIRED_QUANTITY): _finite_non_negative,
        vol.Optional(ATTR_UNIT): vol.In([u.value for u in InventoryUnit]),
        vol.Optional(ATTR_LOCATION): _bounded_string(_MAX_LOCATION),
        vol.Optional(ATTR_CATEGORY): _bounded_string(_MAX_CATEGORY),
        vol.Optional(ATTR_NOTES): _bounded_string(_MAX_NOTES),
        vol.Optional(ATTR_BARCODE): _item_barcode,
        vol.Optional(ATTR_PRIORITY): vol.In([p.value for p in InventoryPriority]),
        vol.Optional(ATTR_EXPIRY_DATE): _expiry_date,
        vol.Optional(ATTR_CONTENTS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CONTENTS_UNIT): vol.Any(
            None, "", vol.In([u.value for u in ContentsUnit])
        ),
        vol.Optional(ATTR_CALORIES_PER_CONTENT): _optional_finite_non_negative,
        vol.Optional(ATTR_LITERS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CALORIES_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

ADJUST_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_ITEM_ID): cv.string,
        vol.Optional(ATTR_NAME): _bounded_string(_MAX_NAME),
        vol.Required(ATTR_DELTA): _finite_delta,
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

REMOVE_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_ITEM_ID): cv.string,
        vol.Optional(ATTR_NAME): _bounded_string(_MAX_NAME),
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

LIST_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_LOCATION): _bounded_string(_MAX_LOCATION),
        vol.Optional(ATTR_CATEGORY): _bounded_string(_MAX_CATEGORY),
        vol.Optional(ATTR_READINESS): vol.In(["food", "water", "pet_food", "none"]),
        vol.Optional(ATTR_STATUS): vol.In(
            ["expired", "expiring", "low_stock", "ok"]
        ),
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

LOOKUP_SCHEMA = vol.Schema({
    vol.Required(ATTR_BARCODE): required_barcode,
    vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
})

APPLY_KIT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_TEMPLATE_ID): vol.In(
            [t["id"] for t in list_kit_templates()]
        ),
        vol.Optional(ATTR_ITEM_NAMES): [cv.string],
        vol.Optional(ATTR_ITEM_KEYS): [cv.string],
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

PUSH_RESTOCK_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_ENTITY_ID): cv.entity_id,
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

EXPORT_SCHEMA = vol.Schema(
    {
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)

IMPORT_SCHEMA = vol.Schema(
    {
        vol.Required(ATTR_MODE): vol.In(["merge", "replace"]),
        vol.Required(ATTR_ITEMS): [dict],
        vol.Optional(ATTR_IGNORED_TEMPLATE_ITEMS): dict,
        vol.Optional(ATTR_CONFIG_ENTRY_ID): cv.string,
    }
)


_MAX_TIMESTAMP = 64
_ITEM_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _import_item_id(value: Any) -> str:
    """Accept the ids the integration generates (hex/uuid-like); nothing else."""
    text = cv.string(value).strip()
    if not _ITEM_ID_RE.fullmatch(text):
        raise vol.Invalid("id must be 1-64 letters, digits, '-' or '_'")
    return text


def _not_blank(value: str) -> str:
    if not value.strip():
        raise vol.Invalid("must not be empty")
    return value


# An imported item gets the same checks as add_item (finite, bounded numbers,
# bounded text, barcode allowlist, ISO expiry date); unknown keys are dropped.
IMPORT_ITEM_SCHEMA = vol.Schema(
    {
        vol.Optional("id"): _import_item_id,
        vol.Required(ATTR_NAME): vol.All(_bounded_string(_MAX_NAME), _not_blank),
        vol.Optional(ATTR_QUANTITY, default=0): _finite_non_negative,
        vol.Optional(ATTR_DESIRED_QUANTITY, default=0): _finite_non_negative,
        vol.Optional(ATTR_UNIT, default=InventoryUnit.PIECE.value): vol.In(
            [u.value for u in InventoryUnit]
        ),
        vol.Optional(ATTR_LOCATION, default=""): _bounded_string(_MAX_LOCATION),
        vol.Optional(ATTR_CATEGORY, default=""): _bounded_string(_MAX_CATEGORY),
        vol.Optional(ATTR_NOTES, default=""): _bounded_string(_MAX_NOTES),
        vol.Optional(ATTR_BARCODE, default=""): _item_barcode,
        vol.Optional(ATTR_PRIORITY, default=InventoryPriority.IMPORTANT.value): vol.In(
            [p.value for p in InventoryPriority]
        ),
        vol.Optional(ATTR_EXPIRY_DATE): _expiry_date,
        vol.Optional(ATTR_CONTENTS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CONTENTS_UNIT): vol.Any(
            None, "", vol.In([u.value for u in ContentsUnit])
        ),
        vol.Optional(ATTR_CALORIES_PER_CONTENT): _optional_finite_non_negative,
        vol.Optional(ATTR_LITERS_PER_UNIT): _optional_finite_non_negative,
        vol.Optional(ATTR_CALORIES_PER_UNIT): _optional_finite_non_negative,
        vol.Optional("created_at"): _bounded_string(_MAX_TIMESTAMP),
        vol.Optional("updated_at"): _bounded_string(_MAX_TIMESTAMP),
        # Legacy field of old exports; only used to fill an empty category.
        vol.Optional("resource"): _bounded_string(_MAX_CATEGORY),
    },
    extra=vol.REMOVE_EXTRA,
)


def parse_import_items(raw_items: list[Any]) -> list[InventoryItem]:
    """Validate imported items; raise ServiceValidationError naming the bad index."""
    parsed: list[InventoryItem] = []
    seen_ids: set[str] = set()
    for index, raw in enumerate(raw_items):
        try:
            if not isinstance(raw, dict):
                raise vol.Invalid("expected an object")
            item = InventoryItem.from_dict(IMPORT_ITEM_SCHEMA(raw)).with_synced_derived()
        except (vol.Invalid, KeyError, TypeError, ValueError) as err:
            raise ServiceValidationError(f"Invalid item at index {index}: {err}") from err
        if item.id in seen_ids:
            raise ServiceValidationError(
                f"Invalid item at index {index}: duplicate id {item.id}"
            )
        seen_ids.add(item.id)
        parsed.append(item)
    return parsed


def merge_import_items(
    existing: list[InventoryItem], incoming: list[InventoryItem]
) -> tuple[list[InventoryItem], int, int]:
    """Merge incoming items into the inventory without touching the store.

    An incoming item replaces the existing one with the same id, else the existing
    one with the same (unique, case-insensitive) name, else it is added. Returns the
    resulting inventory plus the number of updated and added items.
    """
    merged: dict[str, InventoryItem] = {item.id: item for item in existing}
    by_name: dict[str, list[str]] = {}
    for item in existing:
        by_name.setdefault(item.name.lower(), []).append(item.id)
    updated = 0
    added = 0
    for item in incoming:
        if item.id in merged:
            target_id = item.id
        else:
            ids = by_name.get(item.name.lower(), [])
            target_id = ids[0] if len(ids) == 1 else None
        if target_id is not None:
            previous = merged[target_id]
            if previous.name.lower() != item.name.lower():
                by_name[previous.name.lower()].remove(target_id)
                by_name.setdefault(item.name.lower(), []).append(target_id)
            merged[target_id] = replace(item, id=target_id)
            updated += 1
            continue
        if len(merged) >= MAX_INVENTORY_ITEMS:
            raise ServiceValidationError(
                f"Inventory is full (max {MAX_INVENTORY_ITEMS} items)"
            )
        merged[item.id] = item
        by_name.setdefault(item.name.lower(), []).append(item.id)
        added += 1
    return list(merged.values()), updated, added


def _matches_status(
    status: str, item: InventoryItem, severity: str | None
) -> bool:
    """Return True if the item matches the list_items status filter."""
    if status == "expired":
        return severity == "expired"
    if status == "expiring":
        return severity in ("within_urgent", "within_expiring")
    if status == "low_stock":
        return item.is_low_stock()
    if status == "ok":
        return severity is None and not item.is_low_stock()
    return False


async def async_apply_kit_template(
    coordinator: Any,
    template: KitTemplate,
    item_names: list[str] | None,
    item_keys: list[str] | None = None,
) -> dict[str, Any]:
    """Add missing template rows (all, or only the given names/keys) to the inventory."""
    try:
        rows = select_template_items(template, item_names, item_keys)
    except ValueError as err:
        raise ServiceValidationError(str(err)) from err
    existing_names = {
        i.name.strip().lower() for i in coordinator.store.items
    }
    # Without explicit names, ignored items are not suggested; explicit names win.
    ignored_keys = (
        set(coordinator.store.ignored_template_items.get(template.id, []))
        if item_names is None and item_keys is None
        else set()
    )
    new_items: list[InventoryItem] = []
    added: list[dict[str, Any]] = []
    skipped: list[str] = []
    ignored: list[str] = []
    for row in rows:
        key = normalize_item_name(row.name)
        if row.key in ignored_keys:
            ignored.append(row.name)
            continue
        if key in existing_names:
            skipped.append(row.name)
            continue
        if len(coordinator.store.items) + len(added) >= MAX_INVENTORY_ITEMS:
            raise ServiceValidationError(
                f"Inventory is full (max {MAX_INVENTORY_ITEMS} items)"
            )
        item = InventoryItem(
            name=row.name,
            quantity=row.quantity,
            desired_quantity=row.desired_quantity,
            unit=row.unit,
            category=row.category,
            priority=row.priority,
        )
        new_items.append(item)
        existing_names.add(key)
        added.append(item_summary(item, coordinator.settings))
    await coordinator.store.async_add_many(new_items)
    return {
        "template_id": template.id,
        "added": added,
        "skipped": skipped,
        "ignored": ignored,
        "added_count": len(added),
        "skipped_count": len(skipped),
        "ignored_count": len(ignored),
    }


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Register Ready Home services once."""
    if hass.services.has_service(DOMAIN, SERVICE_ADD_ITEM):
        return

    async def handle_add(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = ADD_SCHEMA(dict(call.data))
        coordinator = get_coordinator(hass, config_entry_id=entry_id_from_call_data(data))
        if len(coordinator.store.items) >= MAX_INVENTORY_ITEMS:
            raise ServiceValidationError(
                f"Inventory is full (max {MAX_INVENTORY_ITEMS} items)"
            )
        item = InventoryItem(
            name=data[ATTR_NAME],
            quantity=data[ATTR_QUANTITY],
            desired_quantity=data.get(ATTR_DESIRED_QUANTITY, 0),
            unit=InventoryUnit(data.get(ATTR_UNIT, InventoryUnit.PIECE)),
            location=data.get(ATTR_LOCATION, ""),
            category=data.get(ATTR_CATEGORY, ""),
            notes=data.get(ATTR_NOTES, ""),
            barcode=data.get(ATTR_BARCODE, ""),
            priority=InventoryPriority(
                data.get(ATTR_PRIORITY, InventoryPriority.IMPORTANT)
            ),
            expiry_date=data.get(ATTR_EXPIRY_DATE),
            contents_per_unit=data.get(ATTR_CONTENTS_PER_UNIT),
            contents_unit=(
                ContentsUnit(data[ATTR_CONTENTS_UNIT])
                if data.get(ATTR_CONTENTS_UNIT)
                else None
            ),
            calories_per_content=data.get(ATTR_CALORIES_PER_CONTENT),
            liters_per_unit=data.get(ATTR_LITERS_PER_UNIT),
            calories_per_unit=data.get(ATTR_CALORIES_PER_UNIT),
        ).with_synced_derived()
        await coordinator.store.async_add(item)
        summary = item_summary(item, coordinator.settings)
        return {"item_id": item.id, "item": summary}

    async def handle_update(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = UPDATE_SCHEMA(dict(call.data))
        coordinator = get_coordinator(hass, config_entry_id=entry_id_from_call_data(data))
        item = _resolve_item(
            coordinator, data.get(ATTR_ITEM_ID), data.get(ATTR_NAME)
        )
        changes: dict[str, Any] = {}
        field_map = {
            "new_name": "name",
            ATTR_QUANTITY: "quantity",
            ATTR_DESIRED_QUANTITY: "desired_quantity",
            ATTR_UNIT: "unit",
            ATTR_LOCATION: "location",
            ATTR_CATEGORY: "category",
            ATTR_NOTES: "notes",
            ATTR_BARCODE: "barcode",
            ATTR_PRIORITY: "priority",
            ATTR_EXPIRY_DATE: "expiry_date",
            ATTR_CONTENTS_PER_UNIT: "contents_per_unit",
            ATTR_CONTENTS_UNIT: "contents_unit",
            ATTR_CALORIES_PER_CONTENT: "calories_per_content",
            ATTR_LITERS_PER_UNIT: "liters_per_unit",
            ATTR_CALORIES_PER_UNIT: "calories_per_unit",
        }
        for src, dest in field_map.items():
            if src in data:
                changes[dest] = data[src]
        if not changes:
            raise ServiceValidationError("No fields to update")
        updated = item.with_updates(**changes)
        await coordinator.store.async_update(updated)
        summary = item_summary(updated, coordinator.settings)
        return {"item_id": updated.id, "item": summary}

    async def handle_adjust(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = ADJUST_SCHEMA(dict(call.data))
        coordinator = get_coordinator(hass, config_entry_id=entry_id_from_call_data(data))
        item = _resolve_item(
            coordinator, data.get(ATTR_ITEM_ID), data.get(ATTR_NAME)
        )
        new_qty = float(item.quantity) + float(data[ATTR_DELTA])
        if new_qty < 0:
            raise ServiceValidationError("Quantity cannot go below zero")
        updated = item.with_updates(quantity=new_qty)
        await coordinator.store.async_update(updated)
        summary = item_summary(updated, coordinator.settings)
        return {"item_id": updated.id, "item": summary}

    async def handle_remove(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = REMOVE_SCHEMA(dict(call.data))
        coordinator = get_coordinator(hass, config_entry_id=entry_id_from_call_data(data))
        item = _resolve_item(
            coordinator, data.get(ATTR_ITEM_ID), data.get(ATTR_NAME)
        )
        removed = await coordinator.store.async_remove(item.id)
        return {"item_id": item.id, "removed": removed is not None}

    async def handle_list(call: ServiceCall) -> dict[str, Any]:
        data = LIST_SCHEMA(dict(call.data))
        coordinator = get_coordinator(hass, config_entry_id=entry_id_from_call_data(data))
        settings = coordinator.settings
        items = list(coordinator.store.items)

        if loc := data.get(ATTR_LOCATION):
            items = [i for i in items if i.location.lower() == loc.lower()]
        if cat := data.get(ATTR_CATEGORY):
            items = [i for i in items if i.category.lower() == cat.lower()]
        if readiness := data.get(ATTR_READINESS):
            items = [
                i
                for i in items
                if settings.readiness_kind(i.category) == readiness
            ]
        if status := data.get(ATTR_STATUS):
            filtered: list[InventoryItem] = []
            for item in items:
                severity = expiry_severity(
                    item,
                    urgent_days=settings.urgent_days,
                    expiring_days=settings.expiring_days,
                )
                if _matches_status(status, item, severity):
                    filtered.append(item)
            items = filtered

        return {
            "count": len(items),
            "items": [item_summary(i, settings) for i in items],
        }

    async def handle_lookup(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = LOOKUP_SCHEMA(dict(call.data))
        rate_key = call.context.user_id or "automation"
        result = await lookup_product(
            hass, data[ATTR_BARCODE], rate_key=rate_key
        )
        if result is None:
            return {"found": False, "barcode": data[ATTR_BARCODE]}
        return {"found": True, **result}

    async def handle_apply_kit(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = APPLY_KIT_SCHEMA(dict(call.data))
        coordinator = get_coordinator(
            hass, config_entry_id=entry_id_from_call_data(data)
        )
        template = get_kit_template(data[ATTR_TEMPLATE_ID])
        if template is None:
            raise ServiceValidationError(
                f"Unknown template_id: {data[ATTR_TEMPLATE_ID]}"
            )
        return await async_apply_kit_template(
            coordinator, template, data.get(ATTR_ITEM_NAMES), data.get(ATTR_ITEM_KEYS)
        )

    async def handle_push_restock(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = PUSH_RESTOCK_SCHEMA(dict(call.data))
        coordinator = get_coordinator(
            hass, config_entry_id=entry_id_from_call_data(data)
        )
        entity_id = data.get(ATTR_ENTITY_ID) or coordinator.settings.todo_entity_id
        if not entity_id:
            raise ServiceValidationError(
                "Configure a todo list in Ready Home options or pass entity_id"
            )
        low_stock = [i for i in coordinator.store.items if i.is_low_stock()]
        return await async_push_items_to_todo(hass, entity_id, low_stock)

    async def handle_export(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = EXPORT_SCHEMA(dict(call.data))
        coordinator = get_coordinator(
            hass, config_entry_id=entry_id_from_call_data(data)
        )
        return {
            "version": EXPORT_FORMAT_VERSION,
            "exported_at": datetime.now(UTC).replace(microsecond=0).isoformat(),
            "items": [item.to_dict() for item in coordinator.store.items],
            "ignored_template_items": coordinator.store.ignored_template_items,
        }

    async def handle_import(call: ServiceCall) -> dict[str, Any]:
        await async_require_admin_or_automation(hass, call.context.user_id)
        data = IMPORT_SCHEMA(dict(call.data))
        coordinator = get_coordinator(
            hass, config_entry_id=entry_id_from_call_data(data)
        )
        mode = data[ATTR_MODE]
        raw_items = data[ATTR_ITEMS]
        if len(raw_items) > MAX_INVENTORY_ITEMS:
            raise ServiceValidationError(
                f"Import has {len(raw_items)} items; max is {MAX_INVENTORY_ITEMS}"
            )

        parsed = parse_import_items(raw_items)
        # Optional (absent in exports from older versions): unknown entries are dropped.
        ignored_raw = data.get(ATTR_IGNORED_TEMPLATE_ITEMS)
        ignored = sanitize_ignored_mapping(ignored_raw)

        if mode == "replace":
            await coordinator.store.async_set_items(parsed, reset_bucket_state=True)
            if ignored_raw is not None:
                await coordinator.store.async_set_ignored_template_items(
                    ignored, merge=False
                )
            return {
                "mode": mode,
                "imported": len(parsed),
                "updated": 0,
                "added": len(parsed),
            }

        merged, updated, added = merge_import_items(coordinator.store.items, parsed)
        await coordinator.store.async_set_items(merged)
        if ignored:
            await coordinator.store.async_set_ignored_template_items(ignored, merge=True)
        return {
            "mode": mode,
            "imported": len(parsed),
            "updated": updated,
            "added": added,
        }

    hass.services.async_register(
        DOMAIN,
        SERVICE_ADD_ITEM,
        handle_add,
        schema=ADD_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_UPDATE_ITEM,
        handle_update,
        schema=UPDATE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADJUST_QUANTITY,
        handle_adjust,
        schema=ADJUST_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_REMOVE_ITEM,
        handle_remove,
        schema=REMOVE_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_LIST_ITEMS,
        handle_list,
        schema=LIST_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_LOOKUP_BARCODE,
        handle_lookup,
        schema=LOOKUP_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_APPLY_KIT_TEMPLATE,
        handle_apply_kit,
        schema=APPLY_KIT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_PUSH_RESTOCK_LIST,
        handle_push_restock,
        schema=PUSH_RESTOCK_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT_INVENTORY,
        handle_export,
        schema=EXPORT_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_IMPORT_INVENTORY,
        handle_import,
        schema=IMPORT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )


def async_unregister_services(hass: HomeAssistant) -> None:
    """Remove services when the last entry unloads."""
    for service in (
        SERVICE_ADD_ITEM,
        SERVICE_UPDATE_ITEM,
        SERVICE_ADJUST_QUANTITY,
        SERVICE_REMOVE_ITEM,
        SERVICE_LIST_ITEMS,
        SERVICE_LOOKUP_BARCODE,
        SERVICE_APPLY_KIT_TEMPLATE,
        SERVICE_PUSH_RESTOCK_LIST,
        SERVICE_EXPORT_INVENTORY,
        SERVICE_IMPORT_INVENTORY,
    ):
        if hass.services.has_service(DOMAIN, service):
            hass.services.async_remove(DOMAIN, service)
