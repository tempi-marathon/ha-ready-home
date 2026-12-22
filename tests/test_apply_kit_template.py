"""Tests for applying kit templates, optionally restricted to chosen items."""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest
import voluptuous as vol
from homeassistant.exceptions import ServiceValidationError

from custom_components.ready_home.kit_templates import get_kit_template
from custom_components.ready_home.models import InventoryItem
from custom_components.ready_home.services import (
    APPLY_KIT_SCHEMA,
    async_apply_kit_template,
)


def _coordinator(existing: list[InventoryItem] | None = None) -> MagicMock:
    coordinator = MagicMock()
    coordinator.store.items = existing if existing is not None else []

    async def _add(item: InventoryItem) -> None:
        coordinator.store.items.append(item)

    async def _add_many(items: list[InventoryItem]) -> list[InventoryItem]:
        coordinator.store.items.extend(items)
        return items

    coordinator.store.async_add = AsyncMock(side_effect=_add)
    coordinator.store.async_add_many = AsyncMock(side_effect=_add_many)
    return coordinator


async def test_omitted_item_names_adds_every_missing_item() -> None:
    template = get_kit_template("first_aid")
    coordinator = _coordinator()
    result = await async_apply_kit_template(coordinator, template, None)
    assert result["added_count"] == len(template.items)
    assert result["skipped_count"] == 0


async def test_subset_adds_only_selected_items() -> None:
    template = get_kit_template("first_aid")
    chosen = [template.items[0].name, template.items[2].name]
    coordinator = _coordinator()
    result = await async_apply_kit_template(coordinator, template, chosen)
    assert [i["name"] for i in result["added"]] == chosen
    assert result["skipped"] == []
    assert len(coordinator.store.items) == 2


async def test_selected_existing_item_is_skipped() -> None:
    template = get_kit_template("first_aid")
    first = template.items[0]
    coordinator = _coordinator([InventoryItem(name=first.name.lower(), quantity=1)])
    result = await async_apply_kit_template(
        coordinator, template, [first.name, template.items[1].name]
    )
    assert result["skipped"] == [first.name]
    assert result["added_count"] == 1


async def test_empty_item_names_adds_nothing() -> None:
    coordinator = _coordinator()
    result = await async_apply_kit_template(
        coordinator, get_kit_template("go_bag"), []
    )
    assert result["added_count"] == 0
    coordinator.store.async_add.assert_not_called()


async def test_unknown_item_name_is_rejected() -> None:
    coordinator = _coordinator()
    with pytest.raises(ServiceValidationError):
        await async_apply_kit_template(
            coordinator, get_kit_template("go_bag"), ["Nope"]
        )
    coordinator.store.async_add.assert_not_called()


def test_schema_accepts_optional_item_names() -> None:
    assert "item_names" not in APPLY_KIT_SCHEMA({"template_id": "go_bag"})
    data = APPLY_KIT_SCHEMA({"template_id": "go_bag", "item_names": ["A"]})
    assert data["item_names"] == ["A"]
    with pytest.raises(vol.Invalid):
        APPLY_KIT_SCHEMA({"template_id": "go_bag", "item_names": "A"})


async def test_all_items_are_added_with_a_single_store_call() -> None:
    """One call means one push to the open panels, not one per item."""
    template = get_kit_template("first_aid")
    coordinator = _coordinator()
    await async_apply_kit_template(coordinator, template, None)
    coordinator.store.async_add_many.assert_awaited_once()
    coordinator.store.async_add.assert_not_awaited()


# --- backward compatibility with the wizard templates (slice D) ---------------------------


async def test_service_still_adds_cash_small_bills_with_its_old_quantity() -> None:
    template = get_kit_template("go_bag")
    coordinator = _coordinator()
    result = await async_apply_kit_template(coordinator, template, ["Cash (small bills)"])
    assert result["added_count"] == 1
    item = coordinator.store.items[0]
    assert (item.name, item.desired_quantity, item.quantity) == ("Cash (small bills)", 1, 0)
    assert item.category == "Other"


async def test_service_adds_every_row_of_the_new_templates_with_zero_stock() -> None:
    for template_id in ("water_food", "hygiene_warmth", "baby_care", "pet_care"):
        template = get_kit_template(template_id)
        coordinator = _coordinator()
        result = await async_apply_kit_template(coordinator, template, None)
        assert result["added_count"] == len(template.items)
        assert all(i.quantity == 0 and i.desired_quantity >= 1 for i in coordinator.store.items)


async def test_service_respects_ignored_keys_of_new_rows_and_explicit_keys_win() -> None:
    template = get_kit_template("go_bag")
    coordinator = _coordinator()
    coordinator.store.ignored_template_items = {"go_bag": ["spare_keys", "emergency_cash"]}
    result = await async_apply_kit_template(coordinator, template, None)
    names = {i["name"] for i in result["added"]}
    assert "Spare keys" not in names and "Emergency cash (EUR, small notes)" not in names
    assert result["ignored_count"] == 2
    explicit = _coordinator()
    explicit.store.ignored_template_items = {"go_bag": ["spare_keys"]}
    result = await async_apply_kit_template(
        explicit, template, None, item_keys=["spare_keys"]
    )
    assert [i["name"] for i in result["added"]] == ["Spare keys"]


async def test_existing_priorities_changed_only_for_items_added_afterwards() -> None:
    template = get_kit_template("first_aid")
    stored = InventoryItem(name="Pain relievers", quantity=1, priority="essential")
    coordinator = _coordinator([stored])
    result = await async_apply_kit_template(coordinator, template, ["Pain relievers"])
    assert result["skipped"] == ["Pain relievers"]
    assert coordinator.store.items == [stored]  # stored inventory is never changed
