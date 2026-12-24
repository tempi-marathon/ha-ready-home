"""Readiness assessment — port of HomeReadinessCalculator."""

from __future__ import annotations

import math
from datetime import date

from .clock import local_today
from .const import (
    ATTR_PET_FOOD_ON_HAND,
    ATTR_PET_FOOD_ON_HAND_UNIT,
    ATTR_PET_FOOD_PERCENT,
    ATTR_PET_FOOD_SUPPLY_HOURS,
    ATTR_PET_FOOD_SUPPLY_HOURS_UNIT,
    ATTR_PET_FOOD_TARGET,
    ATTR_PET_FOOD_TARGET_UNIT,
    UNIT_GRAMS,
    UNIT_HOURS,
)
from .models import (
    InventoryItem,
    ReadinessAssessment,
    ReadinessSettings,
)


def assess(
    items: list[InventoryItem],
    settings: ReadinessSettings,
    today: date | None = None,
) -> ReadinessAssessment:
    """Compare on-hand water/food against per-person targets.

    Scores use all non-expired mapped items.
    """
    today = today or local_today()

    if settings.number_of_people is None:
        return ReadinessAssessment(
            needs_people_count=True,
            water_on_hand=0.0,
            water_target=None,
            water_percent=0.0,
            food_on_hand=0.0,
            food_target=None,
            food_percent=0.0,
            overall_percent=0.0,
            duration_hours=settings.duration_hours,
            water_supply_hours=None,
            food_supply_hours=None,
            supply_hours=None,
        )

    water_target = settings.water_target_liters()
    food_target = settings.food_target_calories()
    pet_food_target = settings.pet_food_target_grams() or 0.0
    has_pet_food = pet_food_target > 0

    water_on_hand, unmeasurable_water = _aggregate_water(items, settings, today)
    food_on_hand, unmeasurable_food = _aggregate_food(items, settings, today)
    pet_on_hand, unmeasurable_pet = _aggregate_pet_food(items, settings, today)

    water_percent = _percent(water_on_hand, water_target)
    food_percent = _percent(food_on_hand, food_target)
    pet_percent = _percent(pet_on_hand, pet_food_target)
    # Pet food only joins the overall score when pets create a pet food target.
    overall_percent = min(water_percent, food_percent)
    if has_pet_food:
        overall_percent = min(overall_percent, pet_percent)

    water_supply_hours = _supply_hours(
        water_on_hand, water_target, settings.duration_hours
    )
    food_supply_hours = _supply_hours(
        food_on_hand, food_target, settings.duration_hours
    )
    pet_supply_hours = _supply_hours(
        pet_on_hand, pet_food_target, settings.duration_hours
    )
    supply_hours = min(water_supply_hours, food_supply_hours)
    if has_pet_food:
        supply_hours = min(supply_hours, pet_supply_hours)

    return ReadinessAssessment(
        needs_people_count=False,
        water_on_hand=water_on_hand,
        water_target=water_target,
        water_percent=water_percent,
        food_on_hand=food_on_hand,
        food_target=food_target,
        food_percent=food_percent,
        overall_percent=overall_percent,
        duration_hours=settings.duration_hours,
        water_supply_hours=water_supply_hours,
        food_supply_hours=food_supply_hours,
        supply_hours=supply_hours,
        unmeasurable_water_count=unmeasurable_water,
        unmeasurable_food_count=unmeasurable_food,
        pet_food_on_hand=pet_on_hand,
        pet_food_target=pet_food_target,
        pet_food_percent=pet_percent,
        pet_food_supply_hours=pet_supply_hours,
        unmeasurable_pet_food_count=unmeasurable_pet,
    )


def _aggregate_water(
    items: list[InventoryItem],
    settings: ReadinessSettings,
    today: date,
) -> tuple[float, int]:
    total = 0.0
    unmeasurable = 0
    for item in items:
        if not settings.is_water_category(item.category):
            continue
        if item.is_expired(today):
            continue
        amount = item.water_liters_on_hand()
        if amount is None:
            unmeasurable += 1
        else:
            total += amount
    return total, unmeasurable


def _aggregate_food(
    items: list[InventoryItem],
    settings: ReadinessSettings,
    today: date,
) -> tuple[float, int]:
    total = 0.0
    unmeasurable = 0
    for item in items:
        if not settings.is_food_category(item.category):
            continue
        if item.is_expired(today):
            continue
        amount = item.calories_on_hand()
        if amount is None:
            unmeasurable += 1
        else:
            total += amount
    return total, unmeasurable


def _aggregate_pet_food(
    items: list[InventoryItem],
    settings: ReadinessSettings,
    today: date,
) -> tuple[float, int]:
    """Grams of non-expired pet food on hand and the count of unmeasurable items."""
    total = 0.0
    unmeasurable = 0
    for item in items:
        if settings.readiness_kind(item.category) != "pet_food":
            continue
        if item.is_expired(today):
            continue
        amount = item.pet_food_grams_on_hand()
        if amount is None:
            unmeasurable += 1
        else:
            total += amount
    return total, unmeasurable


def _percent(on_hand: float, target: float | None) -> float:
    if target is None or target <= 0:
        return 0.0
    return min(100.0, (on_hand / target) * 100.0)


def _supply_hours(on_hand: float, target: float | None, duration_hours: int) -> float:
    if target is None or target <= 0:
        return 0.0
    return (on_hand / target) * duration_hours


def supply_tone(hours: float | None, duration_hours: float) -> str:
    """Tone of a supply-hours figure against the household's duration.

    Mirrors ``readinessTone`` in ``frontend/src/readiness_tone.ts`` (the stat cards);
    both are tested against ``tests/fixtures/tone_parity.json``. Returns ``""`` when
    there is no figure, ``"bad"`` at 0 hours or less, ``"warn"`` below the duration and
    ``"ok"`` at or above it.
    """
    if hours is None:
        return ""
    value = float(hours)
    if math.isnan(value):
        return ""
    if value <= 0:
        return "bad"
    if value < float(duration_hours):
        return "warn"
    return "ok"


def pet_food_attr_dict(
    assessment: ReadinessAssessment,
) -> dict[str, object]:
    """Pet food (grams) sensor attributes, additive next to the food_* attributes."""
    a = assessment
    return {
        ATTR_PET_FOOD_ON_HAND: a.pet_food_on_hand,
        ATTR_PET_FOOD_ON_HAND_UNIT: UNIT_GRAMS,
        ATTR_PET_FOOD_TARGET: a.pet_food_target,
        ATTR_PET_FOOD_TARGET_UNIT: UNIT_GRAMS,
        ATTR_PET_FOOD_PERCENT: a.pet_food_percent,
        ATTR_PET_FOOD_SUPPLY_HOURS: a.pet_food_supply_hours,
        ATTR_PET_FOOD_SUPPLY_HOURS_UNIT: UNIT_HOURS,
    }


def pet_food_readiness_state(assessment: ReadinessAssessment) -> float | None:
    """Pet food readiness percent, or None when there is no pet food target."""
    target = assessment.pet_food_target
    if target is None or target <= 0:
        return None
    return round(assessment.pet_food_percent, 1)
