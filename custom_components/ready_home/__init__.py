"""The Ready Home integration."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send

from .const import DOMAIN, PLATFORMS, SIGNAL_HOUSEHOLDS_CHANGED
from .notification_store import (
    async_attach_household,
    async_detach_household,
    async_remove_household_notifications,
)

_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the Ready Home domain (enables logbook event descriptions)."""
    return True


def _unique_preserve(names: list[str]) -> list[str]:
    """Deduplicate names case-insensitively, preserving first-seen casing."""
    out: list[str] = []
    seen: set[str] = set()
    for name in names:
        cleaned = str(name).strip()
        if not cleaned:
            continue
        key = cleaned.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(cleaned)
    return out


def _migrate_category_mapping(
    options: dict[str, Any],
    legacy_food: set[str],
    legacy_water: set[str],
) -> dict[str, Any] | None:
    """Seed food/water category lists once when missing from options."""
    from .const import (
        CONF_CATEGORIES,
        CONF_FOOD_CATEGORIES,
        CONF_WATER_CATEGORIES,
        DEFAULT_CATEGORIES,
        DEFAULT_FOOD_CATEGORIES,
        DEFAULT_WATER_CATEGORIES,
    )

    if (
        CONF_FOOD_CATEGORIES in options
        and CONF_WATER_CATEGORIES in options
    ):
        return None

    food = list(options.get(CONF_FOOD_CATEGORIES) or DEFAULT_FOOD_CATEGORIES)
    water = list(options.get(CONF_WATER_CATEGORIES) or DEFAULT_WATER_CATEGORIES)
    food = _unique_preserve([*food, *sorted(legacy_food)])
    water = _unique_preserve([*water, *sorted(legacy_water)])

    # Drop any accidental overlap (prefer food).
    water_keys = {w.lower() for w in water}
    food = [f for f in food if f.lower() not in water_keys]

    categories = list(options.get(CONF_CATEGORIES) or DEFAULT_CATEGORIES)
    categories = _unique_preserve([*categories, *food, *water])

    updated = dict(options)
    updated[CONF_FOOD_CATEGORIES] = food
    updated[CONF_WATER_CATEGORIES] = water
    updated[CONF_CATEGORIES] = categories
    return updated


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Migrate a config entry to the current version (1.2: adds the country).

    The country comes from Home Assistant's own country setting (``Other`` when it is
    not set or not in our list), the same way a new household's country is preselected.

    The inventory store (version 1) is not touched. A future major version is
    refused. If saving the migration fails the entry is still loaded: the
    country reads as ``Other`` and the migration is retried on the next start.
    """
    from .config_flow import ReadyHomeConfigFlow
    from .countries import default_country
    from .helpers import migrate_entry_options

    if entry.version > ReadyHomeConfigFlow.VERSION:
        return False
    if entry.version == ReadyHomeConfigFlow.VERSION and (
        entry.minor_version >= ReadyHomeConfigFlow.MINOR_VERSION
    ):
        return True
    try:
        options, _ = migrate_entry_options(
            entry.version,
            entry.minor_version,
            dict(entry.options),
            default_country(hass.config.country),
        )
        hass.config_entries.async_update_entry(
            entry, options=options, minor_version=ReadyHomeConfigFlow.MINOR_VERSION
        )
    except Exception:  # noqa: BLE001 - never block loading on a migration problem
        _LOGGER.exception(
            "Could not migrate Ready Home entry %s; continuing with defaults",
            entry.entry_id,
        )
        return True
    _LOGGER.info("Migrated Ready Home entry %s to version %s.%s", entry.entry_id,
                 entry.version, entry.minor_version)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Ready Home from a config entry."""
    from homeassistant.const import Platform

    from .const import CONF_NAME, DEFAULT_PROFILE_NAME
    from .coordinator import ReadyHomeCoordinator
    from .models import ReadinessSettings
    from .services import async_register_services
    from .store import InventoryStore

    if CONF_NAME not in entry.data:
        name = str(entry.title or DEFAULT_PROFILE_NAME).strip() or DEFAULT_PROFILE_NAME
        hass.config_entries.async_update_entry(
            entry, data={**dict(entry.data), CONF_NAME: name}
        )

    store = InventoryStore(
        hass, entry.entry_id, adopt_legacy=entry.unique_id == DOMAIN
    )
    await store.async_load()

    options = dict(entry.options)
    migrated = _migrate_category_mapping(
        options, store.legacy_food_categories, store.legacy_water_categories
    )
    if migrated is not None:
        options = migrated
        _LOGGER.info(
            "Migrated Ready Home category mapping for entry %s", entry.entry_id
        )

    settings = ReadinessSettings.from_options(options)
    coordinator = ReadyHomeCoordinator(hass, store, settings)
    coordinator.entry_id = entry.entry_id
    coordinator.config_entry = entry
    # The notification hub has its own hass.data key: hass.data[DOMAIN] counts households.
    coordinator.notifications = await async_attach_household(hass, entry.entry_id)
    try:
        # Store already loaded; coordinator.async_setup must not load again.
        await coordinator.async_setup(skip_store_load=True)
    except BaseException:
        await async_detach_household(hass, entry.entry_id)
        raise

    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][entry.entry_id] = coordinator

    try:
        async_register_services(hass)

        from .panel import async_setup_panel
        from .websocket_api import async_register_websocket

        async_register_websocket(hass)
        await async_setup_panel(hass)

        await hass.config_entries.async_forward_entry_setups(
            entry, [Platform(p) for p in PLATFORMS]
        )
    except BaseException:
        # A household that fails to load must not stay registered: it would
        # count as "loaded" and change how calls without a household resolve.
        hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
        await coordinator.async_shutdown()
        await store.async_flush()
        await async_detach_household(hass, entry.entry_id)
        _async_notify_households_changed(hass)
        raise

    # Persist option migration after platforms are up, before registering the
    # update listener, so we do not reload or notify mid-setup.
    if migrated is not None:
        hass.config_entries.async_update_entry(entry, options=migrated)

    # One "What's new" notification per release line, for existing installs only.
    from .whats_new import async_announce_whats_new

    await async_announce_whats_new(hass)

    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    _async_notify_households_changed(hass)
    return True


@callback
def _async_notify_households_changed(
    hass: HomeAssistant, *, exclude_entry_id: str | None = None
) -> None:
    """Tell households/subscribe listeners that the list changed."""
    async_dispatcher_send(hass, SIGNAL_HOUSEHOLDS_CHANGED, exclude_entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry."""
    from homeassistant.const import Platform

    from .coordinator import ReadyHomeCoordinator
    from .panel import async_unregister_panel
    from .services import async_unregister_services

    unload_ok = await hass.config_entries.async_unload_platforms(
        entry, [Platform(p) for p in PLATFORMS]
    )
    if unload_ok:
        coordinator: ReadyHomeCoordinator = hass.data[DOMAIN].pop(entry.entry_id)
        await coordinator.async_shutdown()
        # No delayed write may outlive the entry (it could recreate a removed file).
        await coordinator.store.async_flush()
        await async_detach_household(hass, entry.entry_id)
        if not hass.data[DOMAIN]:
            async_unregister_services(hass)
            async_unregister_panel(hass)
            hass.data.pop(DOMAIN, None)
        _async_notify_households_changed(hass)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Delete the removed entry's inventory file so nothing is left behind."""
    from homeassistant.helpers.storage import Store

    from .const import STORAGE_VERSION, storage_key_for_entry

    await Store(
        hass, STORAGE_VERSION, storage_key_for_entry(entry.entry_id)
    ).async_remove()
    try:
        await async_remove_household_notifications(hass, entry.entry_id)
    except Exception:  # noqa: BLE001 - a notification file problem must not block removal
        _LOGGER.exception(
            "Could not remove the notifications of Ready Home entry %s", entry.entry_id
        )
    # HA drops the entry from its list right after this hook returns.
    _async_notify_households_changed(hass, exclude_entry_id=entry.entry_id)


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Handle options update."""
    from .coordinator import ReadyHomeCoordinator
    from .models import ReadinessSettings

    coordinator: ReadyHomeCoordinator = hass.data[DOMAIN][entry.entry_id]
    coordinator.update_settings(ReadinessSettings.from_options(dict(entry.options)))
    # Rename, country and pending changes show up in the households list.
    _async_notify_households_changed(hass)
