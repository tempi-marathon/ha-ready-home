"""Logbook descriptions for Ready Home attention events."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.components.logbook import (
    LOGBOOK_ENTRY_MESSAGE,
    LOGBOOK_ENTRY_NAME,
)
from homeassistant.const import ATTR_NAME
from homeassistant.core import Event, HomeAssistant, callback

from .const import (
    DOMAIN,
    EVENT_ITEM_EXPIRED,
    EVENT_ITEM_EXPIRED_CLEARED,
    EVENT_ITEM_EXPIRING,
    EVENT_ITEM_EXPIRING_CLEARED,
    EVENT_ITEM_LOW_STOCK,
    EVENT_ITEM_LOW_STOCK_CLEARED,
    EVENT_NOTIFICATION_CREATED,
)


@callback
def async_describe_events(
    hass: HomeAssistant,
    async_describe_event: Callable[[str, str, Callable[[Event], dict[str, Any]]], None],
) -> None:
    """Describe Ready Home events for the Activity / logbook UI."""

    def _source(hass: HomeAssistant, event: Event) -> str:
        """Name the household only when more than one is loaded."""
        household = event.data.get("household")
        if household and len(hass.data.get(DOMAIN) or {}) > 1:
            return f"Ready Home {household}"
        return "Ready Home"

    @callback
    def _describe_expired(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} expired",
            ATTR_NAME: name,
        }

    @callback
    def _describe_expiring(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} is expiring soon",
            ATTR_NAME: name,
        }

    @callback
    def _describe_low_stock(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} is running low",
            ATTR_NAME: name,
        }

    @callback
    def _describe_expired_cleared(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} is no longer expired",
            ATTR_NAME: name,
        }

    @callback
    def _describe_expiring_cleared(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} is no longer expiring soon",
            ATTR_NAME: name,
        }

    @callback
    def _describe_low_stock_cleared(event: Event) -> dict[str, Any]:
        item = event.data.get("item") or {}
        name = item.get("name") or "An item"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: f"{name} is no longer low stock",
            ATTR_NAME: name,
        }

    @callback
    def _describe_notification(event: Event) -> dict[str, Any]:
        type_ = event.data.get("type")
        count = event.data.get("count")
        count = count if isinstance(count, int) else None
        if type_ == "stock_expired" and count is not None:
            message = f"{count} {'item' if count == 1 else 'items'} expired"
        elif type_ == "stock_expiring" and count is not None:
            message = f"{count} {'item' if count == 1 else 'items'} expiring soon"
        elif type_ == "stock_low" and count is not None:
            message = f"{count} {'item' if count == 1 else 'items'} running low"
        elif type_ == "readiness_low":
            message = "Readiness is below the target"
        elif type_ == "whats_new":
            message = "What's new in Ready Home"
        else:
            message = "New notification"
        return {
            LOGBOOK_ENTRY_NAME: _source(hass, event),
            LOGBOOK_ENTRY_MESSAGE: message,
        }

    async_describe_event(DOMAIN, EVENT_ITEM_EXPIRED, _describe_expired)
    async_describe_event(DOMAIN, EVENT_ITEM_EXPIRING, _describe_expiring)
    async_describe_event(DOMAIN, EVENT_ITEM_LOW_STOCK, _describe_low_stock)
    async_describe_event(DOMAIN, EVENT_ITEM_EXPIRED_CLEARED, _describe_expired_cleared)
    async_describe_event(
        DOMAIN, EVENT_ITEM_EXPIRING_CLEARED, _describe_expiring_cleared
    )
    async_describe_event(
        DOMAIN, EVENT_ITEM_LOW_STOCK_CLEARED, _describe_low_stock_cleared
    )
    async_describe_event(DOMAIN, EVENT_NOTIFICATION_CREATED, _describe_notification)
