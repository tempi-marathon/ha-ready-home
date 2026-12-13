"""Unit tests for websocket snapshot / settings dict helpers."""

from __future__ import annotations

from datetime import date
from types import SimpleNamespace
from unittest.mock import MagicMock

from custom_components.ready_home.attention import AttentionBuckets
from custom_components.ready_home.coordinator import ReadyHomeData
from custom_components.ready_home.models import (
    CategoryCompleteness,
    ContentsUnit,
    InventoryItem,
    InventoryPriority,
    InventoryUnit,
    ReadinessAssessment,
    ReadinessSettings,
)
from custom_components.ready_home.readiness import assess
from custom_components.ready_home.websocket_api import (
    _assessment_dict,
    _settings_dict,
    _snapshot,
    _snapshot_from_store,
)


def _assessment(**overrides: float | int | bool | None) -> ReadinessAssessment:
    base: dict[str, float | int | bool | None] = {
        "needs_people_count": False,
        "water_on_hand": 10.0,
        "water_target": 20.0,
        "water_percent": 50.0,
        "food_on_hand": 1000.0,
        "food_target": 2000.0,
        "food_percent": 50.0,
        "overall_percent": 50.0,
        "duration_hours": 72,
        "water_supply_hours": 36.0,
        "food_supply_hours": 36.0,
        "supply_hours": 36.0,
        "unmeasurable_water_count": 0,
        "unmeasurable_food_count": 1,
    }
    base.update(overrides)
    return ReadinessAssessment(**base)  # type: ignore[arg-type]


def test_assessment_dict_keys() -> None:
    data = ReadyHomeData(
        items=[],
        settings=ReadinessSettings(),
        assessment=_assessment(),
        buckets=AttentionBuckets([], [], [], []),
        completeness=CategoryCompleteness(overall_percent=None, categories=()),
    )
    result = _assessment_dict(data)
    assert result["water_percent"] == 50.0
    assert result["unmeasurable_food_count"] == 1
    assert result["needs_people_count"] is False
    assert not any(key.startswith("essential_") for key in result)
    assert set(result) >= {
        "water_on_hand",
        "food_on_hand",
        "overall_percent",
        "supply_hours",
    }


def test_snapshot_empty_when_no_data() -> None:
    settings = ReadinessSettings(locations=("Garage",), categories=("Food",))
    coordinator = MagicMock()
    coordinator.data = None
    coordinator.settings = settings
    snap = _snapshot(coordinator)
    assert snap["items"] == []
    assert snap["assessment"] == {}
    assert snap["buckets"] == {}
    assert snap["settings"]["locations"] == ["Garage"]
    assert snap["settings"]["categories"] == ["Food"]


def test_snapshot_populated() -> None:
    item = InventoryItem(
        name="Water",
        quantity=2,
        unit=InventoryUnit.PACK,
        priority=InventoryPriority.ESSENTIAL,
        location="Garage",
        category="Water",
        expiry_date="2026-01-01",
    )
    buckets = AttentionBuckets(
        expired=[item],
        within_urgent=[],
        within_expiring=[],
        low_stock=[],
    )
    settings = ReadinessSettings()
    data = ReadyHomeData(
        items=[item],
        settings=settings,
        assessment=_assessment(),
        buckets=buckets,
        completeness=CategoryCompleteness(overall_percent=None, categories=()),
    )
    coordinator = MagicMock()
    coordinator.data = data
    coordinator.settings = settings

    snap = _snapshot(coordinator)
    assert len(snap["items"]) == 1
    assert snap["items"][0]["name"] == "Water"
    assert snap["assessment"]["overall_percent"] == 50.0
    assert snap["buckets"]["expired"][0]["id"] == item.id
    assert snap["buckets"]["expired"][0]["name"] == "Water"
    assert snap["buckets"]["low_stock"] == []
    assert "locations" in snap["settings"]
    assert "categories" in snap["settings"]


def test_snapshot_from_store_uses_store_items() -> None:
    """Store items are fresh; buckets come from the last coordinator data."""
    store_item = InventoryItem(name="New", quantity=1)
    stale_item = InventoryItem(name="Old", quantity=1)
    settings = ReadinessSettings()
    data = ReadyHomeData(
        items=[stale_item],
        settings=settings,
        assessment=_assessment(),
        buckets=AttentionBuckets([], [], [], []),
        completeness=CategoryCompleteness(overall_percent=None, categories=()),
    )
    store = MagicMock()
    store.items = [store_item]
    coordinator = MagicMock()
    coordinator.data = data
    coordinator.store = store
    coordinator.settings = settings

    snap = _snapshot_from_store(coordinator)
    assert len(snap["items"]) == 1
    assert snap["items"][0]["name"] == "New"
    assert snap["settings"]["duration_hours"] == settings.duration_hours


def test_snapshot_from_store_recomputes_assessment_from_store_items() -> None:
    """Regression: stats lagged because the fast push reused the previous assessment."""
    settings = ReadinessSettings(
        number_of_people=1,
        duration_hours=24,
        water_categories=("Water",),
        food_categories=("Food",),
    )
    water = InventoryItem(
        name="Water",
        quantity=2,
        category="Water",
        contents_per_unit=1.5,
        contents_unit=ContentsUnit.LITER,
    )
    stale = _assessment(water_on_hand=0.0, water_percent=0.0)
    data = ReadyHomeData(
        items=[],
        settings=settings,
        assessment=stale,
        buckets=AttentionBuckets([], [], [], []),
        completeness=CategoryCompleteness(overall_percent=None, categories=()),
    )
    store = MagicMock()
    store.items = [water]
    coordinator = MagicMock()
    coordinator.data = data
    coordinator.store = store
    coordinator.settings = settings

    snap = _snapshot_from_store(coordinator)
    expected = assess([water], settings, date.today())
    assert expected.water_on_hand == 3.0
    assert snap["assessment"]["water_on_hand"] == 3.0
    assert snap["assessment"]["water_percent"] == expected.water_percent


def test_snapshot_from_store_follows_each_of_several_rapid_edits() -> None:
    """Each fast push reflects the store at that moment, never an earlier edit."""
    settings = ReadinessSettings(
        number_of_people=1,
        duration_hours=24,
        water_categories=("Water",),
    )
    stale = _assessment(water_on_hand=0.0, water_percent=0.0)
    data = ReadyHomeData(
        items=[],
        settings=settings,
        assessment=stale,
        buckets=AttentionBuckets([], [], [], []),
        completeness=CategoryCompleteness(overall_percent=None, categories=()),
    )
    store = MagicMock()
    coordinator = MagicMock()
    coordinator.data = data
    coordinator.store = store
    coordinator.settings = settings

    seen = []
    for quantity in (1, 4, 2):
        store.items = [
            InventoryItem(
                name="Water",
                quantity=quantity,
                category="Water",
                contents_per_unit=1.0,
                contents_unit=ContentsUnit.LITER,
            )
        ]
        seen.append(_snapshot_from_store(coordinator)["assessment"]["water_on_hand"])

    assert seen == [1.0, 4.0, 2.0]


def test_settings_dict() -> None:
    settings = ReadinessSettings(
        number_of_people=4,
        duration_hours=96,
        locations=("Garage", "Pantry"),
        categories=("Food", "Water"),
        food_categories=("Food",),
        water_categories=("Water",),
        expiring_days=21,
        urgent_days=5,
    )
    coordinator = SimpleNamespace(settings=settings)
    result = _settings_dict(coordinator)  # type: ignore[arg-type]
    assert result["number_of_people"] == 4
    assert result["duration_hours"] == 96
    assert result["locations"] == ["Garage", "Pantry"]
    assert result["food_categories"] == ["Food"]
    assert result["water_categories"] == ["Water"]
    assert result["expiring_days"] == 21
    assert result["urgent_days"] == 5
    assert "attribute_item_cap" not in result


LEGACY_SETTINGS_KEYS = {
    "number_of_people": 3,
    "duration_hours": 72,
    "water_liters_per_person_per_day": 4.0,
    "calories_per_person_per_day": 2500,
    "locations": [],
    "categories": [],
    "food_categories": ["Food"],
    "water_categories": ["Water"],
    "expiring_days": 30,
    "urgent_days": 7,
    "todo_entity_id": None,
    "auto_push_restock": False,
}


def test_settings_dict_legacy_options_keep_existing_fields() -> None:
    settings = ReadinessSettings.from_options(
        {
            "number_of_people": 3,
            "water_liters_per_person_per_day": 4.0,
            "calories_per_person_per_day": 2500,
        }
    )
    result = _settings_dict(SimpleNamespace(settings=settings))  # type: ignore[arg-type]
    for key, value in LEGACY_SETTINGS_KEYS.items():
        assert result[key] == value
    adults = result["age_categories"][0]
    assert adults == {
        "key": "adults",
        "count": 3,
        "calories_per_day": 2500,
        "water_liters_per_day": 4.0,
    }
    assert [c["count"] for c in result["age_categories"][1:]] == [0, 0, 0]
    assert result["daily_calories"] == 7500
    assert result["daily_water_liters"] == 12.0


def test_settings_dict_mixed_household() -> None:
    settings = ReadinessSettings.from_options(
        {
            "count_adults": 2,
            "count_children": 2,
            "count_babies_toddlers": 1,
            "count_seniors": 1,
        }
    )
    result = _settings_dict(SimpleNamespace(settings=settings))  # type: ignore[arg-type]
    assert result["number_of_people"] == 6
    assert [c["key"] for c in result["age_categories"]] == [
        "adults",
        "children",
        "babies_toddlers",
        "seniors",
    ]
    assert result["daily_calories"] == 10900
    assert result["daily_water_liters"] == 18.0
    assert result["calories_per_person_per_day"] == 2000  # legacy default untouched


def test_settings_dict_names_the_household_and_is_never_pending_by_default() -> None:
    coordinator = MagicMock()
    coordinator.settings = ReadinessSettings.from_options({"number_of_people": 2})
    coordinator.entry_id = "e1"
    coordinator.config_entry = MagicMock(data={"name": "Cabin"}, title="Cabin")
    payload = _settings_dict(coordinator)
    assert (payload["config_entry_id"], payload["household_name"]) == ("e1", "Cabin")
    assert payload["setup_pending"] is False
