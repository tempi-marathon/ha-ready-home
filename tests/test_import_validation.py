"""Imported items get the same checks as add_item; replace and merge are atomic."""

from __future__ import annotations

import math

import pytest
from homeassistant.exceptions import ServiceValidationError

from custom_components.ready_home.models import InventoryItem
from custom_components.ready_home.services import (
    merge_import_items,
    parse_import_items,
)


def _raw(**overrides: object) -> dict[str, object]:
    return {"name": "Water", "quantity": 2, **overrides}


def test_a_valid_item_imports() -> None:
    (item,) = parse_import_items([_raw(unit="liter", barcode="3017620422003")])
    assert item.name == "Water"
    assert item.quantity == 2


def test_export_round_trips() -> None:
    original = InventoryItem(
        name="Rice",
        quantity=3,
        desired_quantity=5,
        category="Food",
        expiry_date="2030-01-01",
        contents_per_unit=500,
    ).with_synced_derived()
    (back,) = parse_import_items([original.to_dict()])
    assert back == original


@pytest.mark.parametrize(
    "bad",
    [
        {"quantity": math.nan},
        {"quantity": math.inf},
        {"quantity": -1},
        {"quantity": "abc"},
        {"desired_quantity": 1e12},
        {"liters_per_unit": -0.5},
        {"name": "x" * 201},
        {"name": "   "},
        {"notes": "x" * 2001},
        {"location": "x" * 101},
        {"barcode": "../etc/passwd"},
        {"expiry_date": "tomorrow"},
        {"unit": "bucket"},
        {"priority": "whenever"},
        {"id": "a:low_stock"},
        {"id": "x" * 65},
    ],
)
def test_invalid_values_are_rejected_with_the_index(bad: dict[str, object]) -> None:
    with pytest.raises(ServiceValidationError, match="index 1"):
        parse_import_items([_raw(), _raw(**bad)])


def test_non_object_and_missing_name_are_rejected() -> None:
    with pytest.raises(ServiceValidationError, match="index 0"):
        parse_import_items(["nope"])
    with pytest.raises(ServiceValidationError, match="index 0"):
        parse_import_items([{"quantity": 1}])


def test_duplicate_ids_in_one_import_are_rejected() -> None:
    with pytest.raises(ServiceValidationError, match="duplicate id"):
        parse_import_items([_raw(id="a1"), _raw(name="Rice", id="a1")])


def test_unknown_keys_are_dropped_and_legacy_resource_fills_the_category() -> None:
    (item,) = parse_import_items([_raw(resource="water", surprise="x")])
    assert item.category == "Water"
    assert not hasattr(item, "surprise")


def _item(name: str, item_id: str) -> InventoryItem:
    return InventoryItem(id=item_id, name=name, quantity=1)


def test_merge_matches_by_id_then_by_name_then_adds() -> None:
    existing = [_item("Water", "w1"), _item("Rice", "r1")]
    incoming = [
        InventoryItem(id="w1", name="Water", quantity=9),  # same id
        InventoryItem(id="zz", name="rice", quantity=7),  # same name, other id
        InventoryItem(id="n1", name="Tape", quantity=1),  # new
    ]
    merged, updated, added = merge_import_items(existing, incoming)
    by_id = {i.id: i for i in merged}
    assert (updated, added) == (2, 1)
    assert by_id["w1"].quantity == 9
    assert by_id["r1"].quantity == 7 and by_id["r1"].name == "rice"
    assert "zz" not in by_id
    assert "n1" in by_id
    assert len(existing) == 2, "the store's own list must not be modified"


def test_merge_does_not_guess_between_two_items_with_the_same_name() -> None:
    existing = [_item("Water", "a"), _item("water", "b")]
    merged, updated, added = merge_import_items(
        existing, [InventoryItem(id="c", name="WATER", quantity=1)]
    )
    assert (updated, added) == (0, 1)
    assert len(merged) == 3


def test_merge_respects_the_inventory_cap(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("custom_components.ready_home.services.MAX_INVENTORY_ITEMS", 2)
    with pytest.raises(ServiceValidationError, match="full"):
        merge_import_items(
            [_item("A", "a"), _item("B", "b")], [_item("C", "c")]
        )
