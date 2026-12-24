"""Onboarding wizard engine: validation, scaling and planning (pure, no Home Assistant).

The wizard adds no formula of its own for water, food or pet food: it reads the
existing readiness targets (``ReadinessSettings``) built from the answers, and scales
the template rows from the household composition. Rules per row live on
``KitTemplateItem`` (see docs/04-actions.md and docs/09-preparedness-sources.md).
"""

from __future__ import annotations

import math
from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass, replace
from typing import Any
from uuid import uuid4

from .const import (
    AGE_CATEGORIES,
    AGE_CATEGORY_ADULTS,
    AGE_CATEGORY_BABIES_TODDLERS,
    AGE_CATEGORY_CHILDREN,
    AGE_CATEGORY_SENIORS,
    CONF_CALORIES_PER_PERSON_PER_DAY,
    CONF_CATEGORIES,
    CONF_DURATION_HOURS,
    CONF_FOOD_CATEGORIES,
    CONF_NUMBER_OF_PEOPLE,
    CONF_PET_FOOD_CATEGORIES,
    CONF_PETS,
    CONF_SETUP_PENDING,
    CONF_WATER_CATEGORIES,
    CONF_WATER_LITERS_PER_PERSON_PER_DAY,
    DEFAULT_AGE_CATEGORY_CALORIES,
    DEFAULT_AGE_CATEGORY_WATER_LITERS,
    DEFAULT_CATEGORIES,
    DEFAULT_FOOD_CATEGORIES,
    DEFAULT_PET_FOOD_CATEGORIES,
    DEFAULT_WATER_CATEGORIES,
    MAX_INVENTORY_ITEMS,
    conf_calories,
    conf_count,
    conf_water,
)
from .countries import is_guidance_verified, normalize_country
from .kit_templates import (
    BASIS_SUGGESTION,
    KIT_TEMPLATES,
    REQUIRES_BABIES,
    REQUIRES_PETS,
    SCALE_CASH,
    SCALE_FIXED,
    SCALE_HOUSEHOLD_LONG,
    SCALE_PER_BABY,
    SCALE_PER_BABY_DAY,
    SCALE_PER_BABY_PERIOD,
    SCALE_PER_HOUSEHOLD,
    SCALE_PER_PERSON,
    SCALE_PER_PERSON_DAY,
    SCALE_PER_PET,
    SCALE_TARGET_FOOD,
    SCALE_TARGET_PET_FOOD,
    SCALE_TARGET_WATER,
    KitTemplate,
    KitTemplateItem,
    get_kit_template,
    normalize_item_name,
)
from .models import (
    AgeCategoryTarget,
    InventoryItem,
    PetTarget,
    ReadinessSettings,
)
from .profiles import CountryProfile, profile_for
from .readiness import assess

COUNT_MIN = 0
COUNT_MAX = 50
DURATION_PRESETS: tuple[int, ...] = (72, 168, 336, 720)
DURATION_MIN = 24
DURATION_MAX = 8760  # 365 days
MAX_PETS = 50
MAX_TEXT = 100
MAX_PET_AMOUNT = 1e6
MAX_KEYS_PER_TEMPLATE = 100

ERR_INVALID_FORMAT = "invalid_format"
ERR_INVENTORY_FULL = "inventory_full"

# Texts the panel shows next to rows (en/nl). Hint keys are referenced by template rows.
WIZARD_TEXTS: dict[str, dict[str, str]] = {
    "duration_note": {
        "en": "A common minimum is 72 hours.",
        "nl": "Een gangbaar minimum is 72 uur.",
    },
    "duration_min_verified": {
        "en": "Minimum recommended by the EU.",
        "nl": "Minimaal aanbevolen door de EU.",
    },
    "duration_min_common": {
        "en": "A common minimum is 72 hours.",
        "nl": "Een gangbaar minimum is 72 uur.",
    },
    "detail_official": {
        "en": "Minimum recommended by the EU.",
        "nl": "Minimaal aanbevolen door de EU.",
    },
    "detail_estimate": {
        "en": (
            "Quantity is an estimate. You can change it after setup by editing the item in "
            "your inventory."
        ),
        "nl": (
            "De hoeveelheid is een schatting. Je kunt die na de installatie aanpassen door "
            "het item in je voorraad te bewerken."
        ),
    },
    "detail_estimate_add": {
        "en": "Quantity is an estimate. You can change it after adding by editing the item.",
        "nl": (
            "De hoeveelheid is een schatting. Je kunt die na het toevoegen aanpassen door "
            "het item te bewerken."
        ),
    },
    "detail_no_source": {
        "en": "Our addition, not on public lists.",
        "nl": "Onze aanvulling, staat niet op openbare lijsten.",
    },
    "review_footer": {
        "en": (
            "Quantities without the 'Official minimum' label are our estimates; adjust "
            "them freely. Generic guidance, not medical advice."
        ),
        "nl": (
            "Hoeveelheden zonder het label 'Officieel minimum' zijn onze schattingen; pas "
            "ze gerust aan. Algemeen advies, geen medisch advies."
        ),
    },
    "review_footer_common": {
        "en": (
            "Quantities are our estimates; adjust them freely. Generic guidance, not "
            "medical advice."
        ),
        "nl": (
            "Hoeveelheden zijn onze schattingen; pas ze gerust aan. Algemeen advies, "
            "geen medisch advies."
        ),
    },
    "review_reminder": {
        "en": "Check your kit every 6 months.",
        "nl": "Controleer je pakket elke 6 maanden.",
    },
    "hint_pet_water": {
        "en": "Often advised: about 50 ml per kg body weight per day.",
        "nl": "Vaak geadviseerd: ongeveer 50 ml per kg lichaamsgewicht per dag.",
    },
    "hint_water": {
        "en": "Includes water for cooking and basic hygiene.",
        "nl": "Inclusief water om te koken en voor basishygiëne.",
    },
    "hint_food": {
        "en": "Tins, dry staples, nuts and dried fruit work well. Cook outdoors only.",
        "nl": (
            "Blikken, droge basisvoeding, noten en gedroogd fruit zijn geschikt. Alleen "
            "buiten koken."
        ),
    },
    "hint_meds": {
        "en": "One set per household; adjust the number yourself.",
        "nl": "Eén set per huishouden; pas het aantal zelf aan.",
    },
    "hint_bandages": {
        "en": "Usually already part of the first aid kit.",
        "nl": "Zit meestal al in de EHBO-set.",
    },
    "hint_cash": {
        "en": (
            "Amount in euros: EUR 70 per adult and EUR 30 per child (babies and "
            "toddlers count as children)."
        ),
        "nl": (
            "Bedrag in euro's: EUR 70 per volwassene en EUR 30 per kind (baby's en "
            "peuters tellen als kind)."
        ),
    },
    "hint_stove": {"en": "Use outdoors only.", "nl": "Alleen buiten gebruiken."},
    "hint_formula": {
        "en": (
            "Follow the amount on the pack for your baby's weight; ask your child-health "
            "professional if unsure."
        ),
        "nl": (
            "Volg de hoeveelheid op de verpakking voor het gewicht van je baby; vraag het "
            "je consultatiebureau als je het niet zeker weet."
        ),
    },
    "hint_diapers": {
        "en": "Based on about 8 per day (our assumption); adjust as needed.",
        "nl": "Gebaseerd op ongeveer 8 per dag (onze aanname); pas aan waar nodig.",
    },
    "hint_baby_pain": {
        "en": "Ask your GP or pharmacist about doses.",
        "nl": "Vraag je huisarts of apotheker naar de dosering.",
    },
    "hint_pet_food": {
        "en": (
            "Based on the food you entered per pet. Some animal welfare organisations "
            "suggest 2 weeks."
        ),
        "nl": (
            "Gebaseerd op het voer dat je per huisdier invulde. Sommige "
            "dierenwelzijnsorganisaties adviseren 2 weken."
        ),
    },
    "hint_pet_meds": {
        "en": "Only for pets on medication; adjust as needed.",
        "nl": "Alleen voor huisdieren die medicijnen gebruiken; pas aan waar nodig.",
    },
}


class WizardError(ValueError):
    """The wizard input is not usable; ``code`` is the websocket error code."""

    def __init__(self, message: str, code: str = ERR_INVALID_FORMAT) -> None:
        super().__init__(message)
        self.code = code


# ---------------------------------------------------------------------------
# Answers
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class WizardAnswers:
    """Validated wizard answers: composition, duration and pets."""

    counts: Mapping[str, int]
    duration_hours: int
    pets: tuple[PetTarget, ...] = ()

    @property
    def people(self) -> int:
        return sum(self.counts.values())


def _strict_int(value: Any, what: str) -> int:
    if isinstance(value, bool) or not isinstance(value, int):
        if isinstance(value, float) and value.is_integer():
            return int(value)
        raise WizardError(f"{what} must be a whole number")
    return value


def _amount(value: Any, what: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise WizardError(f"{what} must be a number")
    number = float(value)
    if not math.isfinite(number) or number < 0 or number > MAX_PET_AMOUNT:
        raise WizardError(f"{what} is out of range")
    return number


def parse_answers(
    raw: Any, new_pet_id: Callable[[], str] = lambda: uuid4().hex
) -> WizardAnswers:
    """Validate untrusted answers; raises ``WizardError`` (code ``invalid_format``)."""
    if not isinstance(raw, Mapping):
        raise WizardError("answers must be an object")
    raw_counts = raw.get("counts")
    if not isinstance(raw_counts, Mapping):
        raise WizardError("counts must be an object")
    unknown = sorted(set(raw_counts) - set(AGE_CATEGORIES))
    if unknown:
        raise WizardError(f"Unknown age group: {', '.join(map(str, unknown))}")
    counts: dict[str, int] = {}
    for key in AGE_CATEGORIES:
        value = _strict_int(raw_counts.get(key, 0), f"count {key}")
        if not COUNT_MIN <= value <= COUNT_MAX:
            raise WizardError(f"count {key} must be between {COUNT_MIN} and {COUNT_MAX}")
        counts[key] = value
    if sum(counts.values()) < 1:
        raise WizardError("at least one person is required")

    duration = _strict_int(raw.get("duration_hours"), "duration_hours")
    if not DURATION_MIN <= duration <= DURATION_MAX:
        raise WizardError(
            f"duration_hours must be between {DURATION_MIN} and {DURATION_MAX}"
        )

    raw_pets = raw.get("pets", [])
    if not isinstance(raw_pets, (list, tuple)) or len(raw_pets) > MAX_PETS:
        raise WizardError("pets must be a list")
    pets: list[PetTarget] = []
    for entry in raw_pets:
        if not isinstance(entry, Mapping):
            raise WizardError("each pet must be an object")
        name = entry.get("name")
        if not isinstance(name, str) or not name.strip() or len(name.strip()) > MAX_TEXT:
            raise WizardError("each pet needs a name")
        pet_type = entry.get("type", "")
        if not isinstance(pet_type, str) or len(pet_type.strip()) > MAX_TEXT:
            raise WizardError("pet type must be text")
        pets.append(
            PetTarget(
                id=new_pet_id(),
                name=name.strip(),
                type=pet_type.strip(),
                food_grams_per_day=_amount(entry.get("food_grams_per_day"), "pet food"),
                water_liters_per_day=_amount(
                    entry.get("water_liters_per_day"), "pet water"
                ),
            )
        )
    return WizardAnswers(counts=counts, duration_hours=duration, pets=tuple(pets))


def _per_person_values(base: ReadinessSettings) -> dict[str, tuple[int, float]]:
    """kcal and water per person per day by age group, as they apply to this household.

    A household that never stored a composition (a new one) uses the age-category
    defaults; every stored household keeps what it has, so nothing changes for it.
    """
    if base.age_categories is None and base.number_of_people is None:
        return {
            k: (DEFAULT_AGE_CATEGORY_CALORIES[k], DEFAULT_AGE_CATEGORY_WATER_LITERS[k])
            for k in AGE_CATEGORIES
        }
    return {
        t.key: (t.calories_per_day, t.water_liters_per_day)
        for t in base.category_targets()
    }


def settings_for_answers(
    base: ReadinessSettings, answers: WizardAnswers
) -> ReadinessSettings:
    """Readiness settings as they would be after the answers (per-person values kept)."""
    current = _per_person_values(base)
    categories = tuple(
        AgeCategoryTarget(
            key=k,
            count=answers.counts[k],
            calories_per_day=current[k][0],
            water_liters_per_day=current[k][1],
        )
        for k in AGE_CATEGORIES
    )
    pet_food_categories = base.pet_food_categories
    if answers.pets and not pet_food_categories:
        # Same seeding as ``first_run_options``, so stock already in "Pet food" counts.
        taken = {c.strip().lower() for c in (*base.food_categories, *base.water_categories)}
        pet_food_categories = tuple(
            c for c in DEFAULT_PET_FOOD_CATEGORIES if c.strip().lower() not in taken
        )
    return replace(
        base,
        pet_food_categories=pet_food_categories,
        number_of_people=answers.people,
        duration_hours=answers.duration_hours,
        age_categories=categories,
        pets=answers.pets,
    )


def first_run_options(
    options: Mapping[str, Any], answers: WizardAnswers
) -> dict[str, Any]:
    """Options after a first run: composition, duration, pets saved, pending cleared.

    Same shape the options flow writes. The first pet also opts into pet food
    categories, exactly like adding a pet in the options.
    """
    updated = dict(options)
    effective = _per_person_values(ReadinessSettings.from_options(dict(options)))
    for key in AGE_CATEGORIES:
        updated[conf_count(key)] = answers.counts[key]
        updated.setdefault(conf_calories(key), effective[key][0])
        updated.setdefault(conf_water(key), effective[key][1])
    updated[CONF_NUMBER_OF_PEOPLE] = answers.people
    updated[CONF_CALORIES_PER_PERSON_PER_DAY] = updated[conf_calories(AGE_CATEGORY_ADULTS)]
    updated[CONF_WATER_LITERS_PER_PERSON_PER_DAY] = updated[
        conf_water(AGE_CATEGORY_ADULTS)
    ]
    updated[CONF_DURATION_HOURS] = answers.duration_hours
    updated[CONF_PETS] = [
        {
            "id": p.id,
            "name": p.name,
            "type": p.type,
            "food_grams_per_day": p.food_grams_per_day,
            "water_liters_per_day": p.water_liters_per_day,
        }
        for p in answers.pets
    ]
    if answers.pets and CONF_PET_FOOD_CATEGORIES not in options:
        food = list(options.get(CONF_FOOD_CATEGORIES) or DEFAULT_FOOD_CATEGORIES)
        water = list(options.get(CONF_WATER_CATEGORIES) or DEFAULT_WATER_CATEGORIES)
        taken = {c.strip().lower() for c in (*food, *water)}
        seeded = [c for c in DEFAULT_PET_FOOD_CATEGORIES if c.strip().lower() not in taken]
        updated[CONF_PET_FOOD_CATEGORIES] = seeded
        categories = list(options.get(CONF_CATEGORIES) or DEFAULT_CATEGORIES)
        have = {c.strip().lower() for c in categories}
        updated[CONF_CATEGORIES] = [
            *categories,
            *(c for c in seeded if c.strip().lower() not in have),
        ]
    updated.pop(CONF_SETUP_PENDING, None)
    return updated


# ---------------------------------------------------------------------------
# Scaling
# ---------------------------------------------------------------------------


def _ceil(value: float) -> int:
    """Ceiling that ignores floating point noise (3.0000000001 stays 3)."""
    return math.ceil(round(value, 9))


@dataclass(frozen=True, slots=True)
class Targets:
    """The readiness targets the water/food/pet food rows are sized from."""

    water_liters: float
    food_kcal: float
    pet_food_g: float


@dataclass(frozen=True, slots=True)
class Cash:
    """Emergency cash for the household, in whole currency units."""

    amount: int
    currency: str


@dataclass(frozen=True, slots=True)
class _Household:
    adults: int
    children: int
    babies: int
    seniors: int
    pets: int
    days: float
    targets: Targets
    on_hand: Targets
    cash: Cash
    profile: CountryProfile

    @property
    def people(self) -> int:
        return self.adults + self.children + self.babies + self.seniors


def cash_for(counts: Mapping[str, int], profile: CountryProfile) -> Cash:
    """Per adult/senior and per child (babies and toddlers count as children)."""
    adults = counts[AGE_CATEGORY_ADULTS] + counts[AGE_CATEGORY_SENIORS]
    children = counts[AGE_CATEGORY_CHILDREN] + counts[AGE_CATEGORY_BABIES_TODDLERS]
    return Cash(
        amount=profile.cash_per_adult * adults + profile.cash_per_child * children,
        currency=profile.currency,
    )


def targets_for(settings: ReadinessSettings) -> Targets:
    """Targets straight from the existing readiness functions."""
    return Targets(
        water_liters=settings.water_target_liters() or 0.0,
        food_kcal=settings.food_target_calories() or 0.0,
        pet_food_g=settings.pet_food_target_grams() or 0.0,
    )


def _on_hand(settings: ReadinessSettings, items: Sequence[InventoryItem]) -> Targets:
    """What existing, non-expired stock already contributes, via the readiness code."""
    if not items:
        return Targets(0.0, 0.0, 0.0)
    a = assess(list(items), settings)
    return Targets(
        water_liters=a.water_on_hand,
        food_kcal=a.food_on_hand,
        pet_food_g=a.pet_food_on_hand,
    )


def _household(
    base: ReadinessSettings,
    answers: WizardAnswers,
    profile: CountryProfile,
    items: Sequence[InventoryItem] = (),
) -> _Household:
    settings = settings_for_answers(base, answers)
    c = answers.counts
    return _Household(
        adults=c[AGE_CATEGORY_ADULTS],
        children=c[AGE_CATEGORY_CHILDREN],
        babies=c[AGE_CATEGORY_BABIES_TODDLERS],
        seniors=c[AGE_CATEGORY_SENIORS],
        pets=len(answers.pets),
        days=answers.duration_hours / 24.0,
        targets=targets_for(settings),
        on_hand=_on_hand(settings, items),
        cash=cash_for(c, profile),
        profile=profile,
    )


def _pack_count(target: float, on_hand: float, item: KitTemplateItem) -> int:
    """Packs still needed: the target minus what existing stock already covers."""
    if not item.pack_size:
        return 0
    return _ceil(max(0.0, target - on_hand) / item.pack_size)


def scaled_quantity(item: KitTemplateItem, h: _Household) -> int:
    """Desired quantity of one row for the household (0 = nothing to suggest)."""
    scale = item.scale
    if scale == SCALE_FIXED:
        return _ceil(item.desired_quantity)
    if scale == SCALE_PER_HOUSEHOLD:
        return _ceil(item.factor)
    if scale == SCALE_HOUSEHOLD_LONG:
        return _ceil(item.factor) + (1 if h.days >= 7 else 0)
    if scale == SCALE_PER_PERSON:
        return _ceil(h.people * item.factor / item.divisor)
    if scale == SCALE_PER_PERSON_DAY:
        return _ceil(h.people * h.days * item.factor / item.divisor)
    if scale == SCALE_PER_BABY:
        return _ceil(h.babies * item.factor / item.divisor)
    if scale == SCALE_PER_BABY_DAY:
        return _ceil(h.babies * h.days * item.factor / item.divisor)
    if scale == SCALE_PER_BABY_PERIOD:
        return h.babies * _ceil(h.days / item.divisor)
    if scale == SCALE_PER_PET:
        return h.pets
    if scale == SCALE_TARGET_WATER:
        return _pack_count(h.targets.water_liters, h.on_hand.water_liters, item)
    if scale == SCALE_TARGET_FOOD:
        return _pack_count(h.targets.food_kcal, h.on_hand.food_kcal, item)
    if scale == SCALE_TARGET_PET_FOOD:
        return _pack_count(h.targets.pet_food_g, h.on_hand.pet_food_g, item)
    if scale == SCALE_CASH:
        return h.cash.amount
    raise ValueError(f"Unknown scale: {scale}")


def _applies(item: KitTemplateItem, h: _Household) -> bool:
    if item.requires == REQUIRES_BABIES:
        return h.babies > 0
    if item.requires == REQUIRES_PETS:
        return h.pets > 0
    return True


# ---------------------------------------------------------------------------
# Plan
# ---------------------------------------------------------------------------


@dataclass(frozen=True, slots=True)
class PlanRow:
    """One suggested row for this household."""

    template_id: str
    item: KitTemplateItem
    desired_quantity: int
    ignored: bool
    exists: bool


@dataclass(frozen=True, slots=True)
class WizardPlan:
    """Everything a preview shows."""

    targets: Targets
    cash: Cash
    rows: tuple[PlanRow, ...]
    default_duration_hours: int = 72
    on_hand: Targets = Targets(0.0, 0.0, 0.0)
    country: str = "OTHER"
    # The official minimum guidance is verified for this country (see countries.py).
    guidance_verified: bool = False

    def templates(self) -> list[tuple[KitTemplate, list[PlanRow]]]:
        """Rows grouped by template in template order; templates without rows left out."""
        grouped: list[tuple[KitTemplate, list[PlanRow]]] = []
        for template in KIT_TEMPLATES:
            rows = [r for r in self.rows if r.template_id == template.id]
            if rows:
                grouped.append((template, rows))
        return grouped

    def row(self, template_id: str, key: str) -> PlanRow | None:
        for r in self.rows:
            if r.template_id == template_id and r.item.key == key:
                return r
        return None


def plan_wizard(
    base: ReadinessSettings,
    answers: WizardAnswers,
    *,
    country: str | None = None,
    ignored: Mapping[str, Iterable[str]] | None = None,
    existing_names: Iterable[str] = (),
    items: Sequence[InventoryItem] = (),
) -> WizardPlan:
    """Scale every wizard row to the answers (read-only).

    Superseded rows (``cash_small_bills``), rows that do not apply (baby or pet rows
    without babies or pets) and rows that would be 0 are left out. ``ignored`` are the
    household's stored ignores by key; ``existing_names`` the current item names.
    ``items`` (the household's inventory) also lets water, food and pet food rows shrink
    to the part of the target that existing stock does not cover yet (0 = left out).
    """
    profile = profile_for(country)
    h = _household(base, answers, profile, items)
    ignored_keys = {tid: set(keys) for tid, keys in (ignored or {}).items()}
    names = {normalize_item_name(n) for n in (*existing_names, *(i.name for i in items))}
    rows: list[PlanRow] = []
    for template in KIT_TEMPLATES:
        for item in template.items:
            if item.superseded_by or not _applies(item, h):
                continue
            quantity = scaled_quantity(item, h)
            if quantity <= 0:
                continue
            rows.append(
                PlanRow(
                    template_id=template.id,
                    item=item,
                    desired_quantity=quantity,
                    ignored=item.key in ignored_keys.get(template.id, set()),
                    exists=normalize_item_name(item.name) in names,
                )
            )
    return WizardPlan(
        targets=h.targets,
        cash=h.cash,
        rows=tuple(rows),
        default_duration_hours=profile.default_duration_hours,
        on_hand=h.on_hand,
        country=normalize_country(country),
        guidance_verified=is_guidance_verified(country),
    )


def row_to_dict(row: PlanRow, *, verified: bool = True) -> dict[str, Any]:
    """Preview row (contract: websocket `wizard/preview`).

    ``basis`` is ``official`` only when the item says so AND the country's guidance is
    verified; anywhere else the quantity is shown as an estimate.
    """
    i = row.item
    basis = i.basis if verified else BASIS_SUGGESTION
    return {
        "key": i.key,
        "name": i.name,
        "category": i.category,
        "desired_quantity": row.desired_quantity,
        "priority": i.priority.value,
        "unit": i.unit.value,
        "ignored": row.ignored,
        "exists": row.exists,
        "basis": basis,
        "sources": list(i.sources),
        "hint": i.hint,
    }


def preview_payload(plan: WizardPlan) -> dict[str, Any]:
    """The whole `wizard/preview` result."""
    templates = plan.templates()
    verified = plan.guidance_verified
    footer = "review_footer" if verified else "review_footer_common"
    used = {
        "duration_note",
        "duration_min_verified" if verified else "duration_min_common",
        "detail_estimate",
        "detail_estimate_add",
        "detail_no_source",
        footer,
        "review_reminder",
        "hint_pet_water",
    }
    if verified:
        used.add("detail_official")
    used.update(r.item.hint for _, rows in templates for r in rows if r.item.hint)
    return {
        "targets": {
            "water_liters": plan.targets.water_liters,
            "food_kcal": plan.targets.food_kcal,
            "pet_food_g": plan.targets.pet_food_g,
        },
        "on_hand": {
            "water_liters": plan.on_hand.water_liters,
            "food_kcal": plan.on_hand.food_kcal,
            "pet_food_g": plan.on_hand.pet_food_g,
        },
        "templates": [
            {"id": t.id, "name": t.name, "items": [row_to_dict(r, verified=verified) for r in rows]}
            for t, rows in templates
        ],
        "cash": {"amount": plan.cash.amount, "currency": plan.cash.currency},
        "default_duration_hours": plan.default_duration_hours,
        "duration_note": "duration_note",
        "guidance": {"verified": verified, "country": plan.country},
        "texts": {key: WIZARD_TEXTS[key] for key in sorted(used)},
    }


# ---------------------------------------------------------------------------
# Apply
# ---------------------------------------------------------------------------


def parse_key_mapping(raw: Any, field: str) -> dict[str, list[str]]:
    """Validate ``{template_id: [item_key]}``: known template, keys of that template."""
    if raw is None:
        return {}
    if not isinstance(raw, Mapping):
        raise WizardError(f"{field} must be an object")
    result: dict[str, list[str]] = {}
    for tid, keys in raw.items():
        template = get_kit_template(tid) if isinstance(tid, str) else None
        if template is None:
            raise WizardError(f"{field}: unknown template {tid!r}")
        if not isinstance(keys, (list, tuple)) or len(keys) > MAX_KEYS_PER_TEMPLATE:
            raise WizardError(f"{field}: keys of {tid} must be a short list")
        known = {i.key for i in template.items}
        for key in keys:
            if not isinstance(key, str) or key not in known:
                raise WizardError(f"{field}: unknown item {key!r} in {tid}")
        unique = list(dict.fromkeys(keys))
        if unique:
            result[tid] = unique
    return result


@dataclass(frozen=True, slots=True)
class ApplyPlan:
    """What an apply will do, decided before anything is changed."""

    items: tuple[InventoryItem, ...]
    skipped_count: int
    ignore_add: dict[str, list[str]]
    ignore_remove: dict[str, list[str]]

    @property
    def ignored_count(self) -> int:
        return sum(len(v) for v in self.ignore_add.values())


def build_item(row: PlanRow) -> InventoryItem:
    """New inventory row: scaled desired quantity, zero stock."""
    i = row.item
    return InventoryItem(
        name=i.name,
        quantity=0.0,
        desired_quantity=float(row.desired_quantity),
        unit=i.unit,
        category=i.category,
        priority=i.priority,
        contents_per_unit=i.contents_per_unit,
        contents_unit=i.contents_unit,
        calories_per_unit=i.calories_per_unit,
    ).with_synced_derived()


def plan_apply(
    plan: WizardPlan,
    selected: Mapping[str, list[str]],
    ignored: Mapping[str, list[str]],
    *,
    stored_ignored: Mapping[str, Iterable[str]],
    item_count: int,
) -> ApplyPlan:
    """Validate and decide an apply without changing anything.

    Selected rows are added unless an item with the same name exists (skipped). A
    selected row that is currently ignored is added anyway and its ignore is lifted.
    Ignored keys are added to the stored ignores. Raises ``WizardError``:
    ``invalid_format`` (row not suggested here, or selected and ignored together) or
    ``inventory_full`` (the new total would exceed the cap).
    """
    for tid, keys in ignored.items():
        clash = set(keys) & set(selected.get(tid, []))
        if clash:
            raise WizardError(f"{tid}: {', '.join(sorted(clash))} cannot be both")
    new_items: list[InventoryItem] = []
    skipped = 0
    remove: dict[str, list[str]] = {}
    for template in KIT_TEMPLATES:
        wanted = set(selected.get(template.id, []))
        for item in template.items:
            if item.key not in wanted:
                continue
            row = plan.row(template.id, item.key)
            if row is None:
                raise WizardError(f"{template.id}: {item.key} is not suggested here")
            if item.key in set(stored_ignored.get(template.id, ())):
                remove.setdefault(template.id, []).append(item.key)
            if row.exists:
                skipped += 1
            else:
                new_items.append(build_item(row))
    if item_count + len(new_items) > MAX_INVENTORY_ITEMS:
        raise WizardError(
            f"Inventory is full (max {MAX_INVENTORY_ITEMS} items)", ERR_INVENTORY_FULL
        )
    return ApplyPlan(
        items=tuple(new_items),
        skipped_count=skipped,
        ignore_add={tid: list(keys) for tid, keys in ignored.items() if keys},
        ignore_remove=remove,
    )
