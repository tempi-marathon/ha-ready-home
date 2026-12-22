"""Persistent inventory store for Ready Home."""

from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable, Iterable
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import SAVE_DELAY, STORAGE_KEY_LEGACY, STORAGE_VERSION, storage_key_for_entry
from .kit_templates import migrate_ignored_mapping
from .models import InventoryItem

_LOGGER = logging.getLogger(__name__)

Listener = Callable[[], Awaitable[None] | None]


class InventoryStore:
    """Versioned Store-backed CRUD for inventory items and bucket state.

    Storage is scoped per config entry so several households never collide.
    Only the original entry (``adopt_legacy=True``) may adopt the pre-0.2 shared
    store file; every other entry starts empty.
    """

    def __init__(
        self, hass: HomeAssistant, entry_id: str, *, adopt_legacy: bool = False
    ) -> None:
        self.hass = hass
        self.entry_id = entry_id
        self._adopt_legacy = adopt_legacy
        self._dirty = False
        self._store: Store[dict[str, Any]] = Store(
            hass,
            STORAGE_VERSION,
            storage_key_for_entry(entry_id),
            serialize_in_event_loop=False,
        )
        self._legacy_store: Store[dict[str, Any]] = Store(
            hass,
            STORAGE_VERSION,
            STORAGE_KEY_LEGACY,
            serialize_in_event_loop=False,
        )
        self._items: dict[str, InventoryItem] = {}
        self._bucket_state: dict[str, str] = {}
        # template id -> stable keys of ignored template items
        self._ignored_template_items: dict[str, list[str]] = {}
        self._listeners: list[Listener] = []
        self._loaded = False
        # Categories inferred from legacy per-item resource during load.
        self.legacy_food_categories: set[str] = set()
        self.legacy_water_categories: set[str] = set()

    def async_add_listener(self, listener: Listener) -> Callable[[], None]:
        """Register a callback invoked after mutations. Returns an unsubscribe."""

        self._listeners.append(listener)

        def _remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return _remove

    async def async_load(self) -> None:
        """Load items and bucket state from disk, migrating legacy storage if needed."""
        data = await self._store.async_load()
        migrated = False
        if data is None and self._adopt_legacy:
            legacy = await self._legacy_store.async_load()
            if legacy is not None:
                _LOGGER.info(
                    "Migrating Ready Home inventory from legacy store key to entry %s",
                    self.entry_id,
                )
                data = legacy
                migrated = True

        self.legacy_food_categories = set()
        self.legacy_water_categories = set()

        if data is None:
            self._items = {}
            self._bucket_state = {}
            self._ignored_template_items = {}
            self._loaded = True
            return

        items_raw = data.get("items") or []
        self._items = {}
        strip_resource = False
        for raw in items_raw:
            try:
                if "resource" in raw:
                    strip_resource = True
                    legacy_res = str(raw.get("resource") or "").lower()
                    cat = str(raw.get("category") or "").strip()
                    if legacy_res == "food":
                        self.legacy_food_categories.add(cat or "Food")
                    elif legacy_res == "water":
                        self.legacy_water_categories.add(cat or "Water")
                item = InventoryItem.from_dict(raw)
                self._items[item.id] = item
            except (KeyError, TypeError, ValueError) as err:
                item_id = raw.get("id") if isinstance(raw, dict) else None
                item_name = raw.get("name") if isinstance(raw, dict) else None
                _LOGGER.warning(
                    "Skipping corrupt inventory item id=%s name=%s (%s)",
                    item_id,
                    item_name,
                    err,
                )

        self._bucket_state = {
            str(k): str(v) for k, v in (data.get("bucket_state") or {}).items()
        }
        # Stored ignores may still hold English item names: map them to stable keys
        # (nothing is dropped) and persist the migrated form. Storage version stays 1.
        self._ignored_template_items, ignores_migrated = migrate_ignored_mapping(
            data.get("ignored_template_items")
        )
        self._loaded = True
        _LOGGER.debug(
            "Loaded %s inventory items for entry %s", len(self._items), self.entry_id
        )
        if migrated or strip_resource or ignores_migrated:
            self._schedule_save()
            if migrated:
                self._legacy_store.async_delay_save(lambda: {}, SAVE_DELAY)

    def _schedule_save(self) -> None:
        self._dirty = True
        self._store.async_delay_save(self._data_to_save, SAVE_DELAY)

    def _data_to_save(self) -> dict[str, Any]:
        return {
            "items": [item.to_dict() for item in self._items.values()],
            "bucket_state": dict(self._bucket_state),
            "ignored_template_items": self.ignored_template_items,
        }

    async def _notify_listeners(self) -> None:
        """Tell every listener about a change that is already stored.

        One failing listener must not stop the others or fail the mutation: the
        data is committed, so the caller must not see an error for it.
        """
        for listener in list(self._listeners):
            try:
                result = listener()
                if result is not None and hasattr(result, "__await__"):
                    await result  # type: ignore[misc]
            except Exception:  # noqa: BLE001 - isolate listeners from each other
                _LOGGER.exception(
                    "Ready Home store listener failed for entry %s", self.entry_id
                )

    @property
    def items(self) -> list[InventoryItem]:
        """Return all items as a list."""
        return list(self._items.values())

    def get(self, item_id: str) -> InventoryItem | None:
        """Return an item by id."""
        return self._items.get(item_id)

    def find_by_name(self, name: str) -> InventoryItem | None:
        """Return the unique item matching name (case-insensitive), or None."""
        matches = [i for i in self._items.values() if i.name.lower() == name.lower()]
        if len(matches) == 1:
            return matches[0]
        return None

    async def async_add(self, item: InventoryItem) -> InventoryItem:
        """Add a new item and persist."""
        self._items[item.id] = item
        self._schedule_save()
        await self._notify_listeners()
        return item

    async def async_update(self, item: InventoryItem) -> InventoryItem:
        """Replace an existing item and persist."""
        if item.id not in self._items:
            raise KeyError(item.id)
        self._items[item.id] = item
        self._schedule_save()
        await self._notify_listeners()
        return item

    async def async_remove(self, item_id: str) -> InventoryItem | None:
        """Remove an item by id. Returns the removed item or None."""
        item = self._items.pop(item_id, None)
        if item is None:
            return None
        self._bucket_state.pop(item_id, None)
        self._bucket_state.pop(f"{item_id}:low_stock", None)
        self._schedule_save()
        await self._notify_listeners()
        return item

    async def async_add_many(self, items: Iterable[InventoryItem]) -> list[InventoryItem]:
        """Add several items and notify listeners once."""
        added = list(items)
        for item in added:
            self._items[item.id] = item
        if added:
            self._schedule_save()
            await self._notify_listeners()
        return added

    async def async_set_items(
        self, items: Iterable[InventoryItem], *, reset_bucket_state: bool = False
    ) -> None:
        """Replace the whole inventory in one step and notify listeners once.

        The new inventory is built first, so there is no moment where the old one is
        cleared and the new one is only partly in place.
        """
        new_items = {item.id: item for item in items}
        self._items = new_items
        if reset_bucket_state:
            self._bucket_state = {}
        else:
            self._bucket_state = {
                key: value
                for key, value in self._bucket_state.items()
                if key.split(":", 1)[0] in new_items
            }
        self._schedule_save()
        await self._notify_listeners()

    async def async_clear(self) -> None:
        """Remove all inventory items and attention bucket state."""
        self._items = {}
        self._bucket_state = {}
        self._schedule_save()
        await self._notify_listeners()

    async def async_upsert(self, item: InventoryItem) -> InventoryItem:
        """Insert or replace an item by id and persist."""
        self._items[item.id] = item
        self._schedule_save()
        await self._notify_listeners()
        return item

    def snapshot(self) -> dict[str, Any]:
        """Copy of everything the wizard can change, for ``async_restore``."""
        return {
            "items": dict(self._items),
            "bucket_state": dict(self._bucket_state),
            "ignored": {t: list(k) for t, k in self._ignored_template_items.items()},
        }

    async def async_restore(self, snapshot: dict[str, Any]) -> None:
        """Put back a ``snapshot`` (memory first, then persist and notify once)."""
        self._items = dict(snapshot["items"])
        self._bucket_state = dict(snapshot["bucket_state"])
        self._ignored_template_items = {
            t: list(k) for t, k in snapshot["ignored"].items()
        }
        self._schedule_save()
        await self._notify_listeners()

    async def async_apply_wizard(
        self,
        items: Iterable[InventoryItem],
        ignore_add: dict[str, list[str]],
        ignore_remove: dict[str, list[str]],
    ) -> dict[str, Any]:
        """Add items and change ignores in one step; returns the snapshot taken before.

        If anything fails while changing, the previous state is restored and the error
        is raised again, so the caller never sees a half-applied wizard. The caller
        keeps the snapshot to undo the change when a later step fails.
        """
        snapshot = self.snapshot()
        try:
            for item in items:
                self._items[item.id] = item
            ignored = {t: list(k) for t, k in self._ignored_template_items.items()}
            for tid, keys in ignore_add.items():
                have = ignored.setdefault(tid, [])
                have.extend(k for k in keys if k not in have)
            for tid, keys in ignore_remove.items():
                left = [k for k in ignored.get(tid, []) if k not in keys]
                if left:
                    ignored[tid] = left
                else:
                    ignored.pop(tid, None)
            self._ignored_template_items = ignored
            self._schedule_save()
        except BaseException:
            self._items = dict(snapshot["items"])
            self._bucket_state = dict(snapshot["bucket_state"])
            self._ignored_template_items = {
                t: list(k) for t, k in snapshot["ignored"].items()
            }
            raise
        await self._notify_listeners()
        return snapshot

    @property
    def ignored_template_items(self) -> dict[str, list[str]]:
        """Return a copy of the ignored kit template items (template id -> names)."""
        return {tid: list(names) for tid, names in self._ignored_template_items.items()}

    async def async_set_template_ignored(
        self, template_id: str, keys: Iterable[str], ignored: bool
    ) -> list[str]:
        """Ignore or restore item keys of one template; returns the new list."""
        current = list(self._ignored_template_items.get(template_id, []))
        for key in keys:
            if ignored and key not in current:
                current.append(key)
            elif not ignored and key in current:
                current.remove(key)
        if current:
            self._ignored_template_items[template_id] = current
        else:
            self._ignored_template_items.pop(template_id, None)
        self._schedule_save()
        return current

    async def async_set_ignored_template_items(
        self, mapping: dict[str, list[str]], *, merge: bool
    ) -> None:
        """Replace (or union into) all ignored template items and persist."""
        if merge:
            combined = self.ignored_template_items
            for tid, names in mapping.items():
                have = combined.setdefault(tid, [])
                have.extend(n for n in names if n not in have)
            mapping = combined
        self._ignored_template_items = {t: list(n) for t, n in mapping.items() if n}
        self._schedule_save()

    def get_bucket_state(self) -> dict[str, str]:
        """Return a copy of the persisted attention-bucket map."""
        return dict(self._bucket_state)

    async def async_set_bucket_state(self, state: dict[str, str]) -> None:
        """Persist the attention-bucket map without notifying inventory listeners."""
        self._bucket_state = dict(state)
        self._schedule_save()

    async def async_save_now(self) -> None:
        """Flush pending writes immediately."""
        self._dirty = False
        await self._store.async_save(self._data_to_save())

    async def async_flush(self) -> None:
        """Write any unsaved change now; do nothing when nothing changed.

        Called on unload so no delayed write is left behind that could recreate
        a store file after the household was removed.
        """
        if self._loaded and self._dirty:
            await self.async_save_now()
