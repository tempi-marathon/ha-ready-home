"""Shared helpers for Ready Home coordinators and profile metadata."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo

from .const import (
    CONF_COUNTRY,
    CONF_NAME,
    CONF_SETUP_PENDING,
    DEFAULT_PROFILE_NAME,
    DOMAIN,
    RETIRED_SENSOR_KEYS,
    VERSION,
    storage_key_for_entry,
)
from .countries import OTHER

if TYPE_CHECKING:
    from .coordinator import ReadyHomeCoordinator

_GENERIC_PROFILES = frozenset({"home", "ready home"})
_EPOCH = datetime.min.replace(tzinfo=UTC)


def migrate_entry_options(
    version: int,
    minor_version: int,
    options: dict[str, Any],
    default_country: str = OTHER,
) -> tuple[dict[str, Any], bool]:
    """Migrate entry options from minor version 1 to 2 (pure).

    Adds only ``country`` (``default_country``, already normalised by the caller from
    Home Assistant's country) when it is missing; an existing country is never
    overwritten and no other key is touched. In particular ``setup_pending`` is not
    added, so existing households are never sent to the wizard. Returns the options
    and whether anything changed. Idempotent.
    """
    updated = dict(options)
    if version == 1 and minor_version < 2 and CONF_COUNTRY not in updated:
        updated[CONF_COUNTRY] = default_country
    return updated, updated != options


def remove_retired_sensors(registry: Any, entry_id: str) -> list[str]:
    """Remove registry entries of sensors that no longer exist; return their ids."""
    removed: list[str] = []
    for key in RETIRED_SENSOR_KEYS:
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry_id}_{key}")
        if entity_id:
            registry.async_remove(entity_id)
            removed.append(entity_id)
    return removed


def profile_name(entry: ConfigEntry) -> str:
    """Return the display name for a config entry / readiness profile."""
    return str(entry.data.get(CONF_NAME) or entry.title or DEFAULT_PROFILE_NAME)


def device_name(entry: ConfigEntry) -> str:
    """Return the service/device name shown in HA entity pickers.

    Generic profiles (Home / Ready Home) brand as Ready Home so the Add card
    flow is discoverable. Other profiles keep the Ready Home prefix followed by
    the profile name, e.g. Ready Home Cabin.
    """
    name = profile_name(entry).strip()
    if not name or name.casefold() in _GENERIC_PROFILES:
        return DEFAULT_PROFILE_NAME
    return f"{DEFAULT_PROFILE_NAME} {name}"


def device_info_for_entry(entry: ConfigEntry) -> DeviceInfo:
    """Shared DeviceInfo for Ready Home sensor platforms."""
    return DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)},
        name=device_name(entry),
        manufacturer="Ready Home",
        model="Emergency inventory",
        sw_version=VERSION,
        entry_type=DeviceEntryType.SERVICE,
    )


# Re-export for callers that imported storage_key_for_entry from helpers.
__all__ = [
    "device_info_for_entry",
    "device_name",
    "entry_id_from_call_data",
    "get_coordinator",
    "household_name_error",
    "households_payload",
    "validate_household_name",
    "profile_name",
    "storage_key_for_entry",
]


class HouseholdError(ServiceValidationError):
    """A call did not name a usable household; ``code`` is the websocket error code."""

    code = "unknown_household"


class ConfigEntryRequiredError(HouseholdError):
    """Several households are loaded and the call did not name one."""

    code = "config_entry_required"


def get_coordinator(
    hass: HomeAssistant,
    *,
    config_entry_id: str | None = None,
) -> ReadyHomeCoordinator:
    """Resolve a coordinator by household (config entry) id.

    With exactly one loaded household, ``config_entry_id`` may be omitted
    (backwards compatible). With several it is required: there is no fallback,
    so a call can never silently act on the wrong household.
    """
    data = hass.data.get(DOMAIN) or {}
    if not data:
        raise HomeAssistantError("Ready Home is not set up")

    if config_entry_id:
        coordinator = data.get(config_entry_id)
        if coordinator is None:
            raise HouseholdError(
                f"Unknown Ready Home household: {config_entry_id}"
            )
        return coordinator

    if len(data) == 1:
        return next(iter(data.values()))

    raise ConfigEntryRequiredError(
        "Several Ready Home households are set up; provide config_entry_id"
    )


def is_original_entry(entry: Any) -> bool:
    """True for the household that existed before multi-household support."""
    return getattr(entry, "unique_id", None) == DOMAIN


def household_name_key(name: str) -> str:
    """Comparison key for household names: trimmed, case-insensitive.

    ``Home`` and ``Ready Home`` share one key because both give the device (and
    so the entity ids) the plain ``Ready Home`` name.
    """
    key = str(name).strip().casefold()
    return "ready home" if key in _GENERIC_PROFILES else key


def validate_household_name(
    name: str | None,
    others: list[tuple[str, bool]],
    *,
    is_original: bool = False,
) -> tuple[str, str | None]:
    """Validate a household name (pure). Returns (trimmed name, error key | None).

    ``others`` lists ``(name, is_original)`` of every other household. Names are
    unique ignoring case and surrounding spaces. ``Home`` and ``Ready Home`` are
    reserved for the original household while it exists; once it is deleted they
    are free again.
    """
    cleaned = str(name or "").strip()
    if not cleaned:
        return cleaned, "invalid_name"
    key = household_name_key(cleaned)
    if (
        key == "ready home"
        and not is_original
        and any(original for _, original in others)
    ):
        return cleaned, "name_reserved"
    if any(household_name_key(other) == key for other, _ in others):
        return cleaned, "name_in_use"
    return cleaned, None


def household_name_error(
    hass: HomeAssistant, name: str | None, *, exclude_entry_id: str | None = None
) -> tuple[str, str | None]:
    """Validate ``name`` against the existing households of this integration."""
    entries = hass.config_entries.async_entries(DOMAIN)
    others = [
        (profile_name(e), is_original_entry(e))
        for e in entries
        if e.entry_id != exclude_entry_id
    ]
    own = next((e for e in entries if e.entry_id == exclude_entry_id), None)
    cleaned, error = validate_household_name(
        name, others, is_original=own is not None and is_original_entry(own)
    )
    if (
        error
        and own is not None
        and household_name_key(cleaned) == household_name_key(profile_name(own))
    ):
        # Keeping the current name is never an error (e.g. changing the country).
        return cleaned, None
    return cleaned, error


def ordered_entries(entries: list[Any]) -> list[Any]:
    """Households in display order: the default first, then by creation.

    The default household is the original one while it exists, otherwise the
    oldest remaining.
    """
    by_age = sorted(
        entries, key=lambda e: getattr(e, "created_at", None) or _EPOCH
    )
    default = next((e for e in by_age if is_original_entry(e)), None)
    if default is None:
        return by_age
    return [default, *[e for e in by_age if e is not default]]


def households_payload(
    hass: HomeAssistant, *, exclude_entry_id: str | None = None
) -> list[dict[str, Any]]:
    """The ``households/list`` payload (default household first)."""
    from .countries import normalize_country

    loaded = hass.data.get(DOMAIN) or {}
    return [
        {
            "config_entry_id": e.entry_id,
            "name": profile_name(e),
            "country": normalize_country(e.options.get(CONF_COUNTRY)),
            "setup_pending": e.options.get(CONF_SETUP_PENDING) is True,
            "loaded": e.entry_id in loaded,
        }
        for e in ordered_entries(list(hass.config_entries.async_entries(DOMAIN)))
        if e.entry_id != exclude_entry_id
    ]


def entry_id_from_call_data(data: dict[str, Any]) -> str | None:
    """Extract optional config_entry_id from service/websocket data."""
    value = data.get("config_entry_id")
    if value is None or value == "":
        return None
    return str(value)
