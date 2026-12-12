"""Domain models for Ready Home inventory."""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import asdict, dataclass, field, replace
from datetime import UTC, date, datetime
from enum import StrEnum
from typing import Any
from uuid import uuid4

from .clock import local_today
from .const import (
    AGE_CATEGORIES,
    AGE_CATEGORY_ADULTS,
    ATTR_AGE_CATEGORIES,
    ATTR_DAILY_CALORIES,
    ATTR_DAILY_WATER_LITERS,
    DEFAULT_AGE_CATEGORY_CALORIES,
    DEFAULT_AGE_CATEGORY_WATER_LITERS,
    conf_calories,
    conf_count,
    conf_water,
)
from .countries import DEFAULT_MIGRATED, normalize_country


class InventoryUnit(StrEnum):
    """Stock count units (how many bottles/packs you have).

    Measurable units (liter/gram/…) remain valid for legacy stored items;
    new UI only offers piece/pack/box and uses ContentsUnit for package size.
    """

    PIECE = "piece"
    PACK = "pack"
    BOX = "box"
    GRAM = "gram"
    KILOGRAM = "kilogram"
    LITER = "liter"
    MILLILITER = "milliliter"

    @classmethod
    def stock_units(cls) -> tuple[InventoryUnit, ...]:
        """Units offered for quantity in the panel."""
        return (cls.BOX, cls.PACK, cls.PIECE)

    def is_measurable(self) -> bool:
        """Return True when the unit can convert to liters/grams directly."""
        return self in {
            InventoryUnit.GRAM,
            InventoryUnit.KILOGRAM,
            InventoryUnit.LITER,
            InventoryUnit.MILLILITER,
        }


class ContentsUnit(StrEnum):
    """Unit for the contents of one stock unit (bottle, can, bag)."""

    GRAM = "gram"
    KILOGRAM = "kilogram"
    LITER = "liter"
    MILLILITER = "milliliter"

    @classmethod
    def sorted(cls) -> tuple[ContentsUnit, ...]:
        return (cls.GRAM, cls.KILOGRAM, cls.LITER, cls.MILLILITER)

    def is_volume(self) -> bool:
        return self in {ContentsUnit.LITER, ContentsUnit.MILLILITER}

    def is_mass(self) -> bool:
        return self in {ContentsUnit.GRAM, ContentsUnit.KILOGRAM}


class InventoryPriority(StrEnum):
    """Priority levels for inventory items."""

    ESSENTIAL = "essential"
    IMPORTANT = "important"
    OPTIONAL = "optional"


def _utc_now_iso() -> str:
    return datetime.now(UTC).replace(microsecond=0).isoformat()


def _norm_cat(value: str) -> str:
    return value.strip().lower()


def contents_to_liters(amount: float, unit: ContentsUnit) -> float | None:
    """Convert a contents amount to liters, or None if not volume."""
    if unit == ContentsUnit.LITER:
        return float(amount)
    if unit == ContentsUnit.MILLILITER:
        return float(amount) / 1000.0
    return None


def contents_to_grams(amount: float, unit: ContentsUnit) -> float | None:
    """Convert a contents amount to grams, or None if not mass."""
    if unit == ContentsUnit.GRAM:
        return amount
    if unit == ContentsUnit.KILOGRAM:
        return amount * 1000.0
    return None


def derive_liters_per_unit(
    contents_per_unit: float | None,
    contents_unit: ContentsUnit | None,
) -> float | None:
    """Liters contained in one stock unit, when contents are volume."""
    if contents_per_unit is None or contents_unit is None:
        return None
    return contents_to_liters(contents_per_unit, contents_unit)


def derive_calories_per_unit(
    contents_per_unit: float | None,
    calories_per_content: float | None,
) -> float | None:
    """Calories in one stock unit from contents × kcal-per-contents-unit."""
    if contents_per_unit is None or calories_per_content is None:
        return None
    return float(contents_per_unit) * float(calories_per_content)


@dataclass(frozen=True, slots=True)
class InventoryItem:
    """A single inventory stock item."""

    name: str
    quantity: float
    unit: InventoryUnit = InventoryUnit.PIECE
    id: str = field(default_factory=lambda: uuid4().hex)
    location: str = ""
    category: str = ""
    notes: str = ""
    barcode: str = ""
    desired_quantity: float = 0.0
    priority: InventoryPriority = InventoryPriority.IMPORTANT
    expiry_date: str | None = None  # ISO date YYYY-MM-DD
    contents_per_unit: float | None = None
    contents_unit: ContentsUnit | None = None
    calories_per_content: float | None = None  # kcal per 1 contents_unit
    # Legacy / derived fields kept for readiness fallbacks and older clients
    liters_per_unit: float | None = None
    calories_per_unit: float | None = None
    created_at: str = field(default_factory=_utc_now_iso)
    updated_at: str = field(default_factory=_utc_now_iso)

    def is_low_stock(self) -> bool:
        """True when quantity is below desired quantity."""
        return float(self.quantity) < float(self.desired_quantity)

    def is_expired(self, today: date | None = None) -> bool:
        """True when expiry_date is strictly before today."""
        if self.expiry_date is None:
            return False
        today = today or local_today()
        try:
            return date.fromisoformat(self.expiry_date) < today
        except (TypeError, ValueError):
            return False

    def total_contents(self) -> float | None:
        """Quantity × contents_per_unit, when contents are set."""
        if self.contents_per_unit is None:
            return None
        return float(self.quantity) * float(self.contents_per_unit)

    def water_liters_on_hand(self) -> float | None:
        """Liters from current stock, or None if unmeasurable.

        Callers must decide whether the item counts as water (category mapping).
        """
        if self.contents_per_unit is not None and self.contents_unit is not None:
            liters_each = contents_to_liters(
                float(self.contents_per_unit), self.contents_unit
            )
            if liters_each is not None:
                return float(self.quantity) * liters_each

        # Legacy: quantity stored directly in volume units
        if self.unit == InventoryUnit.LITER:
            return float(self.quantity)
        if self.unit == InventoryUnit.MILLILITER:
            return float(self.quantity) / 1000.0
        if self.liters_per_unit is not None:
            return float(self.quantity) * float(self.liters_per_unit)
        return None

    def pet_food_grams_on_hand(self) -> float | None:
        """Grams from current stock, or None if unmeasurable.

        Callers must decide whether the item counts as pet food (category mapping).
        """
        if self.contents_per_unit is not None and self.contents_unit is not None:
            grams_each = contents_to_grams(
                float(self.contents_per_unit), self.contents_unit
            )
            if grams_each is not None:
                return float(self.quantity) * grams_each

        # Legacy: quantity stored directly in mass units
        if self.unit == InventoryUnit.GRAM:
            return float(self.quantity)
        if self.unit == InventoryUnit.KILOGRAM:
            return float(self.quantity) * 1000.0
        return None

    def calories_on_hand(self) -> float | None:
        """Calories from current stock, or None if unmeasurable.

        Callers must decide whether the item counts as food (category mapping).
        """
        if (
            self.contents_per_unit is not None
            and self.calories_per_content is not None
        ):
            return (
                float(self.quantity)
                * float(self.contents_per_unit)
                * float(self.calories_per_content)
            )
        if self.calories_per_unit is None:
            return None
        return float(self.quantity) * float(self.calories_per_unit)

    def with_synced_derived(self) -> InventoryItem:
        """Refresh liters_per_unit / calories_per_unit from contents fields."""
        if self.contents_per_unit is None or self.contents_unit is None:
            return self
        return replace(
            self,
            liters_per_unit=derive_liters_per_unit(
                self.contents_per_unit, self.contents_unit
            ),
            calories_per_unit=derive_calories_per_unit(
                self.contents_per_unit, self.calories_per_content
            ),
        )

    def to_dict(self) -> dict[str, Any]:
        """Serialize to a JSON-compatible dict (no legacy resource field)."""
        data = asdict(self)
        data["unit"] = self.unit.value
        data["priority"] = self.priority.value
        data["contents_unit"] = (
            self.contents_unit.value if self.contents_unit is not None else None
        )
        return data

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> InventoryItem:
        """Deserialize from a stored dict.

        Legacy ``resource`` is used only to fill an empty category so existing
        inventory keeps counting after the category-mapping migration.
        """
        category = str(data.get("category") or "")
        if not category.strip():
            legacy = str(data.get("resource") or "").lower()
            if legacy == "food":
                category = "Food"
            elif legacy == "water":
                category = "Water"

        raw_contents_unit = data.get("contents_unit")
        contents_unit: ContentsUnit | None = None
        if raw_contents_unit:
            contents_unit = ContentsUnit(str(raw_contents_unit))

        item = cls(
            id=str(data.get("id") or uuid4().hex),
            name=str(data["name"]),
            quantity=_finite_float(data.get("quantity", 0)),
            desired_quantity=_finite_float(data.get("desired_quantity", 0)),
            unit=InventoryUnit(data.get("unit", InventoryUnit.PIECE)),
            location=str(data.get("location") or ""),
            category=category,
            notes=str(data.get("notes") or ""),
            barcode=str(data.get("barcode") or ""),
            priority=InventoryPriority(data.get("priority", InventoryPriority.IMPORTANT)),
            expiry_date=_normalize_expiry_date(data.get("expiry_date")),
            contents_per_unit=_optional_float(data.get("contents_per_unit")),
            contents_unit=contents_unit,
            calories_per_content=_optional_float(data.get("calories_per_content")),
            liters_per_unit=_optional_float(data.get("liters_per_unit")),
            calories_per_unit=_optional_float(data.get("calories_per_unit")),
            created_at=str(data.get("created_at") or _utc_now_iso()),
            updated_at=str(data.get("updated_at") or _utc_now_iso()),
        )
        return item

    def with_updates(self, **changes: Any) -> InventoryItem:
        """Return a copy with the given fields updated and updated_at refreshed."""
        changes["updated_at"] = _utc_now_iso()
        changes.pop("resource", None)
        if "unit" in changes and isinstance(changes["unit"], str):
            changes["unit"] = InventoryUnit(changes["unit"])
        if "priority" in changes and isinstance(changes["priority"], str):
            changes["priority"] = InventoryPriority(changes["priority"])
        if "contents_unit" in changes:
            raw = changes["contents_unit"]
            if raw is None or raw == "":
                changes["contents_unit"] = None
            elif isinstance(raw, str):
                changes["contents_unit"] = ContentsUnit(raw)
        updated = replace(self, **changes)
        return updated.with_synced_derived()


@dataclass(frozen=True, slots=True)
class AgeCategoryTarget:
    """People count and per-person daily needs for one age category."""

    key: str
    count: int
    calories_per_day: int
    water_liters_per_day: float


@dataclass(frozen=True, slots=True)
class PetTarget:
    """One pet and its daily food (g) and water (L) needs."""

    id: str
    name: str
    type: str
    food_grams_per_day: float
    water_liters_per_day: float


def _pet_amount(raw: Any) -> float | None:
    """A finite, non-negative number, or None when missing or invalid."""
    if raw is None or isinstance(raw, bool):
        return None
    try:
        value = float(raw)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(value) or value < 0:
        return None
    return value


def pets_from_options(raw: Any) -> tuple[PetTarget, ...]:
    """Read the stored pet list; a missing list means no pets.

    Entries that are malformed (not a mapping, no name, missing/negative/non-numeric
    amounts) are skipped. A pet stored without an ``id`` gets ``pet-<index>``.
    """
    if not isinstance(raw, (list, tuple)):
        return ()
    pets: list[PetTarget] = []
    for index, entry in enumerate(raw):
        if not isinstance(entry, Mapping):
            continue
        name = str(entry.get("name") or "").strip()
        food = _pet_amount(entry.get("food_grams_per_day"))
        water = _pet_amount(entry.get("water_liters_per_day"))
        if not name or food is None or water is None:
            continue
        pets.append(
            PetTarget(
                id=str(entry.get("id") or "").strip() or f"pet-{index}",
                name=name,
                type=str(entry.get("type") or "").strip(),
                food_grams_per_day=food,
                water_liters_per_day=water,
            )
        )
    return tuple(pets)


def _count(raw: Any) -> int:
    try:
        return max(0, int(raw))
    except (TypeError, ValueError):
        return 0


def _number(raw: Any, default: float) -> float:
    try:
        return float(raw)
    except (TypeError, ValueError):
        return default


@dataclass(frozen=True, slots=True)
class ReadinessSettings:
    """Household readiness targets and reference lists."""

    number_of_people: int | None = None
    duration_hours: int = 72
    water_liters_per_person_per_day: float = 3.0
    calories_per_person_per_day: int = 2000
    locations: tuple[str, ...] = ()
    categories: tuple[str, ...] = ()
    food_categories: tuple[str, ...] = ("Food",)
    water_categories: tuple[str, ...] = ("Water",)
    expiring_days: int = 30
    urgent_days: int = 7
    todo_entity_id: str | None = None
    auto_push_restock: bool = False
    # None = legacy household: number_of_people adults at the per-person values above.
    age_categories: tuple[AgeCategoryTarget, ...] | None = None
    # Missing in options (installs that predate pets) reads as no pets and no
    # pet food categories, so existing behavior is unchanged.
    pets: tuple[PetTarget, ...] = ()
    pet_food_categories: tuple[str, ...] = ()
    # Absent in options (installs that predate countries) reads as the migrated default.
    country: str = DEFAULT_MIGRATED
    # Only ever present (true) on households waiting for the panel wizard.
    setup_pending: bool = False

    @classmethod
    def from_options(cls, options: dict[str, Any]) -> ReadinessSettings:
        """Build settings from a config entry options dict."""
        people = options.get("number_of_people")
        water_per_person = float(options.get("water_liters_per_person_per_day", 3.0))
        calories_per_person = int(options.get("calories_per_person_per_day", 2000))
        age_categories: tuple[AgeCategoryTarget, ...] | None = None
        if any(conf_count(k) in options for k in AGE_CATEGORIES):
            age_categories = tuple(
                AgeCategoryTarget(
                    key=k,
                    count=_count(options.get(conf_count(k))),
                    calories_per_day=int(
                        _number(
                            options.get(conf_calories(k)),
                            DEFAULT_AGE_CATEGORY_CALORIES[k],
                        )
                    ),
                    water_liters_per_day=_number(
                        options.get(conf_water(k)),
                        DEFAULT_AGE_CATEGORY_WATER_LITERS[k],
                    ),
                )
                for k in AGE_CATEGORIES
            )
            total = sum(c.count for c in age_categories)
            people = total if total > 0 else None
        categories = tuple(options.get("categories") or ())
        food_categories = options.get("food_categories")
        water_categories = options.get("water_categories")
        food_categories = (
            ("Food",) if food_categories is None else tuple(food_categories)
        )
        water_categories = (
            ("Water",) if water_categories is None else tuple(water_categories)
        )
        todo_raw = options.get("todo_entity_id")
        todo_entity_id = (
            str(todo_raw).strip() or None if todo_raw is not None else None
        )
        return cls(
            number_of_people=int(people) if people is not None else None,
            duration_hours=int(options.get("duration_hours", 72)),
            water_liters_per_person_per_day=water_per_person,
            calories_per_person_per_day=calories_per_person,
            locations=tuple(options.get("locations") or ()),
            categories=categories,
            food_categories=food_categories,
            water_categories=water_categories,
            expiring_days=int(options.get("expiring_days", 30)),
            urgent_days=int(options.get("urgent_days", 7)),
            todo_entity_id=todo_entity_id,
            auto_push_restock=bool(options.get("auto_push_restock", False)),
            age_categories=age_categories,
            pets=pets_from_options(options.get("pets")),
            pet_food_categories=tuple(options.get("pet_food_categories") or ()),
            country=normalize_country(options.get("country")),
            setup_pending=options.get("setup_pending") is True,
        )

    def is_food_category(self, category: str) -> bool:
        """True when category is mapped to food readiness."""
        key = _norm_cat(category)
        if not key:
            return False
        return any(_norm_cat(c) == key for c in self.food_categories)

    def is_water_category(self, category: str) -> bool:
        """True when category is mapped to water readiness."""
        key = _norm_cat(category)
        if not key:
            return False
        return any(_norm_cat(c) == key for c in self.water_categories)

    def is_pet_food_category(self, category: str) -> bool:
        """True when category is mapped to pet food readiness."""
        key = _norm_cat(category)
        if not key:
            return False
        return any(_norm_cat(c) == key for c in self.pet_food_categories)

    def readiness_kind(self, category: str) -> str:
        """Return water, food, pet_food, or none for a category name.

        A category listed more than once never double counts: water wins over
        food, and food wins over pet food.
        """
        if self.is_water_category(category):
            return "water"
        if self.is_food_category(category):
            return "food"
        if self.is_pet_food_category(category):
            return "pet_food"
        return "none"

    def category_targets(self) -> tuple[AgeCategoryTarget, ...]:
        """Per-category counts and values; legacy settings read as all adults."""
        if self.age_categories is not None:
            return self.age_categories
        adults = AgeCategoryTarget(
            key=AGE_CATEGORY_ADULTS,
            count=self.number_of_people or 0,
            calories_per_day=self.calories_per_person_per_day,
            water_liters_per_day=self.water_liters_per_person_per_day,
        )
        others = tuple(
            AgeCategoryTarget(
                key=k,
                count=0,
                calories_per_day=DEFAULT_AGE_CATEGORY_CALORIES[k],
                water_liters_per_day=DEFAULT_AGE_CATEGORY_WATER_LITERS[k],
            )
            for k in AGE_CATEGORIES
            if k != AGE_CATEGORY_ADULTS
        )
        return (adults, *others)

    def daily_calories(self) -> float | None:
        """Calories the household needs per day (sum of count x per-person value)."""
        if self.number_of_people is None:
            return None
        return float(sum(c.count * c.calories_per_day for c in self.category_targets()))

    def daily_pet_water_liters(self) -> float:
        """Liters of water the pets need per day."""
        return float(sum(p.water_liters_per_day for p in self.pets))

    def daily_pet_food_grams(self) -> float:
        """Grams of pet food the pets need per day."""
        return float(sum(p.food_grams_per_day for p in self.pets))

    def daily_water_liters(self) -> float | None:
        """Liters of water the household (people and pets) needs per day."""
        if self.number_of_people is None:
            return None
        people = float(
            sum(c.count * c.water_liters_per_day for c in self.category_targets())
        )
        return people + self.daily_pet_water_liters()

    def household_attributes(self) -> dict[str, Any]:
        """Household breakdown exposed as people-sensor attributes."""
        return {
            ATTR_AGE_CATEGORIES: {c.key: c.count for c in self.category_targets()},
            ATTR_DAILY_CALORIES: self.daily_calories(),
            ATTR_DAILY_WATER_LITERS: self.daily_water_liters(),
        }

    def water_target_liters(self) -> float | None:
        """Total water liters needed for the configured duration."""
        daily = self.daily_water_liters()
        return None if daily is None else daily * self.duration_hours / 24.0

    def food_target_calories(self) -> float | None:
        """Total food calories needed for the configured duration."""
        daily = self.daily_calories()
        return None if daily is None else daily * self.duration_hours / 24.0

    def pet_food_target_grams(self) -> float | None:
        """Total pet food grams needed for the configured duration."""
        if self.number_of_people is None:
            return None
        return self.daily_pet_food_grams() * self.duration_hours / 24.0

    def target_breakdown(self) -> dict[str, dict[str, dict[str, float]]]:
        """Per-group subtotals over the full duration; they sum to the targets."""
        if self.number_of_people is None:
            return {
                "water_liters": {"age_categories": {}, "pets": {}},
                "food_calories": {"age_categories": {}},
                "pet_food_grams": {"pets": {}},
            }
        days = self.duration_hours / 24.0
        targets = self.category_targets()
        return {
            "water_liters": {
                "age_categories": {
                    c.key: c.count * c.water_liters_per_day * days for c in targets
                },
                "pets": {p.id: p.water_liters_per_day * days for p in self.pets},
            },
            "food_calories": {
                "age_categories": {
                    c.key: c.count * c.calories_per_day * days for c in targets
                },
            },
            "pet_food_grams": {
                "pets": {p.id: p.food_grams_per_day * days for p in self.pets},
            },
        }


@dataclass(frozen=True, slots=True)
class ReadinessAssessment:
    """Result of a readiness calculation."""

    needs_people_count: bool
    water_on_hand: float
    water_target: float | None
    water_percent: float
    food_on_hand: float
    food_target: float | None
    food_percent: float
    overall_percent: float
    duration_hours: int
    water_supply_hours: float | None
    food_supply_hours: float | None
    supply_hours: float | None
    unmeasurable_water_count: int = 0
    unmeasurable_food_count: int = 0
    # Pet food (grams); separate from human food (kcal)
    pet_food_on_hand: float = 0.0
    pet_food_target: float | None = None
    pet_food_percent: float = 0.0
    pet_food_supply_hours: float | None = None
    unmeasurable_pet_food_count: int = 0


@dataclass(frozen=True, slots=True)
class MissingItem:
    """One item that keeps a category below 100% (expired or under-stocked)."""

    id: str
    name: str
    quantity: float
    desired_quantity: float
    expired: bool


@dataclass(frozen=True, slots=True)
class CategoryScore:
    """Completeness for one non–food/water category."""

    category: str
    percent: float
    complete: int
    total: int
    missing: tuple[str, ...]  # item names not meeting desired / expired
    missing_items: tuple[MissingItem, ...] = ()  # same items with reasons


@dataclass(frozen=True, slots=True)
class CategoryCompleteness:
    """Overall and per-category completeness for checklist-style categories."""

    overall_percent: float | None
    categories: tuple[CategoryScore, ...]


def _finite_float(value: Any) -> float:
    """float(value), refusing NaN and infinity (they poison every sum and percentage)."""
    number = float(value)
    if not math.isfinite(number):
        raise ValueError(f"not a finite number: {value!r}")
    return number


def _optional_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return _finite_float(value)


def _normalize_expiry_date(value: Any) -> str | None:
    """Return YYYY-MM-DD or None; invalid / empty values become None."""
    if value is None or value == "":
        return None
    text = str(value).strip()
    if not text:
        return None
    try:
        return date.fromisoformat(text).isoformat()
    except (TypeError, ValueError):
        return None
