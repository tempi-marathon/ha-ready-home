"""Built-in kit templates that seed inventory checklist items."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any

from .models import ContentsUnit, InventoryPriority, InventoryUnit

# Quantity basis of a row: ``official`` only when a public source states that quantity.
BASIS_OFFICIAL = "official"
BASIS_SUGGESTION = "suggestion"

# How the wizard scales a row (``fixed``: the row's desired_quantity as written).
# P people, B babies/toddlers, N pets, D = duration hours / 24, factor/divisor per row.
SCALE_FIXED = "fixed"
SCALE_PER_HOUSEHOLD = "per_household"  # factor
SCALE_HOUSEHOLD_LONG = "household_long"  # factor, +1 when D >= 7
SCALE_PER_PERSON = "per_person"  # ceil(P * factor / divisor)
SCALE_PER_PERSON_DAY = "per_person_day"  # ceil(P * D * factor / divisor)
SCALE_PER_BABY = "per_baby"  # ceil(B * factor / divisor)
SCALE_PER_BABY_DAY = "per_baby_day"  # ceil(B * D * factor / divisor)
SCALE_PER_BABY_PERIOD = "per_baby_period"  # B * ceil(D / divisor)
SCALE_PER_PET = "per_pet"  # N
SCALE_TARGET_WATER = "target_water"  # ceil(water target L / pack_size)
SCALE_TARGET_FOOD = "target_food"  # ceil(food target kcal / pack_size)
SCALE_TARGET_PET_FOOD = "target_pet_food"  # ceil(pet food target g / pack_size)
SCALE_CASH = "cash"  # cash from the country profile, in currency units

REQUIRES_BABIES = "babies_toddlers"
REQUIRES_PETS = "pets"

# Public sources (access date 2026-12-12); see docs/09-preparedness-sources.md.
SOURCES: dict[str, dict[str, str]] = {
    "S1": {
        "label": "Denk Vooruit: put together an emergency kit",
        "url": "https://www.denkvooruit.nl/bereid-je-voor/stel-je-noodpakket-samen",
    },
    "S2": {
        "label": "Denk Vooruit: emergency kit FAQ",
        "url": "https://www.denkvooruit.nl/veelgestelde-vragen/noodpakket",
    },
    "S3": {
        "label": "Rijksoverheid: what is in an emergency kit",
        "url": (
            "https://www.rijksoverheid.nl/onderwerpen/veiligheidsregios-en-crisisbeheersing"
            "/vraag-en-antwoord/wat-zit-er-in-een-noodpakket"
        ),
    },
    "S4": {
        "label": "Red Cross (NL): what is in an emergency kit",
        "url": (
            "https://www.rodekruis.nl/wat-doen-wij/hulp-in-nederland/goed-voorbereid"
            "/wat-zit-er-in-een-noodpakket/"
        ),
    },
    "S8": {
        "label": "IFAW: emergency plan for your pet",
        "url": "https://www.ifaw.org/nl/journal/voorbereid-op-rampen-noodplan-huisdier",
    },
    "S9": {"label": "ready.gov: build a kit", "url": "https://www.ready.gov/kit"},
    "S11": {
        "label": "European Commission: preparedness",
        "url": "https://commission.europa.eu/topics/preparedness_en",
    },
    "S12": {
        "label": "Swedish MCF: home preparedness",
        "url": (
            "https://www.mcf.se/en/advice-for-individuals/home-preparedness--prepping-for-at-"
            "least-a-week/basics-of-home-emergency-preparedness/"
        ),
    },
    "S13": {
        "label": "Norwegian DSB: self-preparedness FAQ",
        "url": (
            "https://www.dsb.no/en/Safe-everyday-life/Self-preparedness/"
            "Frequently-asked-questions-about-self-preparedness/"
        ),
    },
}


@dataclass(frozen=True, slots=True)
class KitTemplateItem:
    """One suggested inventory row from a kit template.

    ``key`` is the stable identity (ignores are stored by it): never change it,
    even when ``name`` is reworded or translated.

    Everything after ``quantity`` is optional wizard metadata; the defaults keep every
    existing row and the ``apply_kit_template`` service exactly as before.
    """

    key: str
    name: str
    category: str
    desired_quantity: float
    priority: InventoryPriority = InventoryPriority.IMPORTANT
    unit: InventoryUnit = InventoryUnit.PIECE
    quantity: float = 0.0
    scale: str = SCALE_FIXED
    factor: float = 1.0
    divisor: float = 1.0
    requires: str | None = None
    pack_size: float | None = None
    contents_per_unit: float | None = None
    contents_unit: ContentsUnit | None = None
    calories_per_unit: float | None = None
    basis: str = BASIS_SUGGESTION
    sources: tuple[str, ...] = ()
    hint: str | None = None
    superseded_by: str | None = None


@dataclass(frozen=True, slots=True)
class KitTemplate:
    """Named preset list of checklist items."""

    id: str
    name: str
    description: str
    items: tuple[KitTemplateItem, ...]


_ESS = InventoryPriority.ESSENTIAL
_IMP = InventoryPriority.IMPORTANT
_OPT = InventoryPriority.OPTIONAL
_PACK = InventoryUnit.PACK
_S1_S4 = ("S1", "S3", "S4")  # S2 is cited per row where it applies

KIT_TEMPLATES: tuple[KitTemplate, ...] = (
    KitTemplate(
        id="first_aid",
        name="First aid",
        description="Basic medical supplies for household emergencies.",
        items=(
            KitTemplateItem(
                key="first_aid_kit",
                name="First aid kit",
                category="Medical",
                desired_quantity=1,
                priority=_ESS,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S1", "S3", "S4", "S9"),
            ),
            KitTemplateItem(
                key="pain_relievers",
                name="Pain relievers",
                category="Medical",
                desired_quantity=1,
                priority=_IMP,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S9",),
            ),
            KitTemplateItem(
                key="bandages_gauze",
                name="Bandages / gauze",
                category="Medical",
                desired_quantity=2,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                factor=2,
                hint="hint_bandages",
            ),
            KitTemplateItem(
                key="antiseptic",
                name="Antiseptic",
                category="Medical",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
            ),
            KitTemplateItem(
                key="thermometer",
                name="Thermometer",
                category="Medical",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
            ),
            KitTemplateItem(
                key="prescription_meds",
                name="Prescription meds (3+ days)",
                category="Medical",
                desired_quantity=1,
                priority=_ESS,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S1", "S3", "S4", "S9", "S13"),
                hint="hint_meds",
            ),
        ),
    ),
    KitTemplate(
        id="go_bag",
        name="Go-bag",
        description="Portable essentials if you need to leave quickly.",
        items=(
            KitTemplateItem(
                key="flashlight_headlamp",
                name="Flashlight / headlamp",
                category="Tools",
                desired_quantity=2,
                priority=_IMP,
                scale=SCALE_PER_PERSON,
                divisor=2,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="spare_batteries",
                name="Batteries (spare)",
                category="Tools",
                desired_quantity=1,
                priority=_IMP,
                scale=SCALE_PER_HOUSEHOLD,
                factor=2,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="multi_tool_knife",
                name="Multi-tool / knife",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
            ),
            KitTemplateItem(
                key="emergency_radio",
                name="Emergency radio",
                category="Tools",
                desired_quantity=1,
                priority=_ESS,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S1", "S2", "S3", "S4"),
            ),
            KitTemplateItem(
                key="whistle",
                name="Whistle",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_PERSON,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="id_document_copies",
                name="Copies of IDs / documents",
                category="Other",
                desired_quantity=1,
                priority=_IMP,
                scale=SCALE_PER_PERSON,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="cash_small_bills",
                name="Cash (small bills)",
                category="Other",
                desired_quantity=1,
                sources=("S1", "S2", "S3", "S4"),
                superseded_by="emergency_cash",
            ),
            KitTemplateItem(
                key="emergency_cash",
                name="Emergency cash (EUR, small notes)",
                category="Other",
                # One adult at the NL profile; the wizard scales it to the household.
                desired_quantity=70,
                priority=_ESS,
                scale=SCALE_CASH,
                basis=BASIS_OFFICIAL,
                sources=("S1", "S2", "S3", "S4"),
                hint="hint_cash",
            ),
            KitTemplateItem(
                key="spare_keys",
                name="Spare keys",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_HOUSEHOLD,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="phone_list_paper",
                name="Phone numbers on paper",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S1", "S3", "S4", "S12"),
            ),
            KitTemplateItem(
                key="go_bag_backpack",
                name="Go-bag backpack",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S1", "S2"),
            ),
            KitTemplateItem(
                key="foldable_jerrycan",
                name="Foldable jerrycan",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S4",),
            ),
        ),
    ),
    KitTemplate(
        id="basic_tools",
        name="Basic tools",
        description="Household tools useful during outages and repairs.",
        items=(
            KitTemplateItem(
                key="duct_tape",
                name="Duct tape",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
            ),
            KitTemplateItem(
                key="work_gloves",
                name="Work gloves",
                category="Tools",
                desired_quantity=2,
                priority=_OPT,
            ),
            KitTemplateItem(
                key="manual_can_opener",
                name="Manual can opener",
                category="Tools",
                desired_quantity=1,
                priority=_IMP,
            ),
            KitTemplateItem(
                key="fire_extinguisher",
                name="Fire extinguisher",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
            ),
            KitTemplateItem(
                key="matches_lighter",
                name="Matches / lighter",
                category="Tools",
                desired_quantity=1,
                priority=_IMP,
                sources=("S1", "S3", "S4", "S12"),
            ),
            KitTemplateItem(
                key="basic_hand_tools",
                name="Basic hand tools (hammer, saw, pliers)",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="camping_stove",
                name="Camping stove",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S2", "S12"),
                hint="hint_stove",
            ),
        ),
    ),
    KitTemplate(
        id="water_food",
        name="Water and food",
        description="Drinking water and ready-to-eat food, sized to your household targets.",
        items=(
            KitTemplateItem(
                key="drinking_water",
                name="Drinking water (1.5 L bottles)",
                category="Water",
                # 1 adult for 72 h at 3 L per day: 9 L.
                desired_quantity=6,
                priority=_ESS,
                scale=SCALE_TARGET_WATER,
                pack_size=1.5,
                contents_per_unit=1.5,
                contents_unit=ContentsUnit.LITER,
                basis=BASIS_OFFICIAL,
                sources=_S1_S4,
                hint="hint_water",
            ),
            KitTemplateItem(
                key="food_ready_to_eat",
                name="Ready-to-eat food (packs of about 2,000 kcal)",
                category="Food",
                # 1 adult for 72 h at 2200 kcal per day: 6,600 kcal.
                desired_quantity=4,
                priority=_ESS,
                scale=SCALE_TARGET_FOOD,
                pack_size=2000,
                calories_per_unit=2000,
                sources=("S1", "S12"),
                hint="hint_food",
            ),
        ),
    ),
    KitTemplate(
        id="hygiene_warmth",
        name="Hygiene and warmth",
        description="Hygiene supplies, warmth and power for a few days without services.",
        items=(
            KitTemplateItem(
                key="toilet_paper",
                name="Toilet paper",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_PERSON_DAY,
                divisor=3,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="wet_wipes",
                name="Wet wipes",
                category="Other",
                desired_quantity=1,
                unit=_PACK,
                scale=SCALE_HOUSEHOLD_LONG,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="hand_sanitizer",
                name="Hand sanitizer",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_HOUSEHOLD,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="soap",
                name="Soap",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
            ),
            KitTemplateItem(
                key="toothbrush_paste",
                name="Toothbrush and toothpaste",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_PERSON,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="sanitary_products",
                name="Sanitary products",
                category="Other",
                desired_quantity=1,
                unit=_PACK,
                scale=SCALE_PER_HOUSEHOLD,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="garbage_bags",
                name="Garbage bags",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                sources=("S9", "S12"),
            ),
            KitTemplateItem(
                key="blankets",
                name="Blankets",
                category="Other",
                desired_quantity=1,
                scale=SCALE_PER_PERSON,
                sources=_S1_S4,
            ),
            KitTemplateItem(
                key="warm_layers",
                name="Warm clothing layers",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_PERSON,
                sources=("S12",),
            ),
            KitTemplateItem(
                key="power_bank",
                name="Power bank",
                category="Tools",
                desired_quantity=1,
                scale=SCALE_PER_PERSON,
                divisor=2,
                sources=("S1", "S3", "S4", "S9"),
            ),
            KitTemplateItem(
                key="candles_light",
                name="Candles / lanterns",
                category="Tools",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                sources=_S1_S4,
            ),
        ),
    ),
    KitTemplate(
        id="baby_care",
        name="Baby care",
        description="Supplies for babies and toddlers (0-3 years).",
        items=(
            KitTemplateItem(
                key="baby_food_formula",
                name="Baby food / formula",
                category="Food",
                desired_quantity=1,
                priority=_ESS,
                unit=_PACK,
                scale=SCALE_PER_BABY_PERIOD,
                divisor=3,
                requires=REQUIRES_BABIES,
                sources=("S1", "S3"),
                hint="hint_formula",
            ),
            KitTemplateItem(
                key="diapers",
                name="Diapers (packs of 30)",
                category="Other",
                desired_quantity=1,
                unit=_PACK,
                scale=SCALE_PER_BABY_DAY,
                factor=8,
                divisor=30,
                requires=REQUIRES_BABIES,
                sources=("S2", "S9", "S12"),
                hint="hint_diapers",
            ),
            KitTemplateItem(
                key="baby_wipes",
                name="Baby wipes",
                category="Other",
                desired_quantity=1,
                unit=_PACK,
                scale=SCALE_PER_BABY,
                requires=REQUIRES_BABIES,
                sources=("S9",),
            ),
            KitTemplateItem(
                key="diaper_rash_cream",
                name="Diaper rash cream",
                category="Medical",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_BABY,
                requires=REQUIRES_BABIES,
                sources=("S9",),
            ),
            KitTemplateItem(
                key="baby_pain_reliever",
                name="Baby pain reliever",
                category="Medical",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_BABY,
                requires=REQUIRES_BABIES,
                hint="hint_baby_pain",
            ),
        ),
    ),
    KitTemplate(
        id="pet_care",
        name="Pet care",
        description="Food and supplies for your pets.",
        items=(
            KitTemplateItem(
                key="pet_food",
                name="Pet food (1 kg packs)",
                category="Pet food",
                desired_quantity=1,
                priority=_ESS,
                scale=SCALE_TARGET_PET_FOOD,
                pack_size=1000,
                contents_per_unit=1,
                contents_unit=ContentsUnit.KILOGRAM,
                requires=REQUIRES_PETS,
                sources=("S1", "S3", "S4", "S8"),
                hint="hint_pet_food",
            ),
            KitTemplateItem(
                key="pet_carrier_leash",
                name="Pet carrier / leash",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_PET,
                requires=REQUIRES_PETS,
                sources=("S8", "S9"),
            ),
            KitTemplateItem(
                key="pet_waste",
                name="Pet waste bags / litter",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_PET,
                requires=REQUIRES_PETS,
                sources=("S8", "S9"),
            ),
            KitTemplateItem(
                key="pet_medication",
                name="Pet medication",
                category="Medical",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_HOUSEHOLD,
                requires=REQUIRES_PETS,
                sources=("S2", "S8", "S9"),
                hint="hint_pet_meds",
            ),
            KitTemplateItem(
                key="pet_records",
                name="Pet ID and vaccination records",
                category="Other",
                desired_quantity=1,
                priority=_OPT,
                scale=SCALE_PER_PET,
                requires=REQUIRES_PETS,
                sources=("S8",),
            ),
        ),
    ),
)

_BY_ID = {t.id: t for t in KIT_TEMPLATES}


def get_kit_template(template_id: str) -> KitTemplate | None:
    """Return a template by id, or None."""
    return _BY_ID.get(template_id)


def normalize_item_name(name: str) -> str:
    """Identity key of a template item: trimmed, case-insensitive name."""
    return name.strip().lower()


def template_item_keys(template: KitTemplate) -> set[str]:
    """Stable keys of every item in a template."""
    return {i.key for i in template.items}


def resolve_item_key(template: KitTemplate, value: str) -> str | None:
    """Return the stable key for a stored/imported key or (English) item name.

    A key wins over a name; names match trimmed and case-insensitively. Returns
    None when the value matches nothing in the template.
    """
    if not isinstance(value, str):
        return None
    text = value.strip()
    for item in template.items:
        if item.key == text:
            return item.key
    wanted = normalize_item_name(text)
    for item in template.items:
        if normalize_item_name(item.name) == wanted:
            return item.key
    return None


def migrate_ignored_mapping(raw: Any) -> tuple[dict[str, list[str]], bool]:
    """Map stored ignores (keys or legacy names) to keys without losing entries.

    Entries that match nothing (unknown template, or an item no longer in the
    template) are kept untouched. Returns the mapping and whether it changed.
    """
    result: dict[str, list[str]] = {}
    changed = False
    if not isinstance(raw, dict):
        return result, raw is not None
    for tid, values in raw.items():
        if not isinstance(values, list):
            changed = True
            continue
        template = _BY_ID.get(tid)
        out: list[str] = []
        for value in values:
            if not isinstance(value, str) or not value:
                changed = True
                continue
            key = resolve_item_key(template, value) if template else None
            if key is None:
                key = value
            elif key != value:
                changed = True
            if key in out:
                changed = True
            else:
                out.append(key)
        if out:
            result[str(tid)] = out
    return result, changed


def sanitize_ignored_mapping(raw: Any) -> dict[str, list[str]]:
    """Resolve untrusted (imported) ignores to keys; drop unknown templates/items."""
    result: dict[str, list[str]] = {}
    if not isinstance(raw, dict):
        return result
    for tid, values in raw.items():
        template = _BY_ID.get(tid) if isinstance(tid, str) else None
        if template is None or not isinstance(values, list):
            continue
        keep = list(
            dict.fromkeys(
                k for v in values if (k := resolve_item_key(template, v)) is not None
            )
        )
        if keep:
            result[tid] = keep
    return result


def select_template_items(
    template: KitTemplate,
    item_names: list[str] | None,
    item_keys: list[str] | None = None,
) -> tuple[KitTemplateItem, ...]:
    """Return template rows matching item_names and/or item_keys (None for both: all).

    Names match trimmed and case-insensitively; keys match exactly. When both are
    given the result is the union. Template order is preserved. Raises ValueError
    listing any name or key that is not part of the template.
    """
    if item_names is None and item_keys is None:
        return template.items
    wanted: set[str] = set()
    unknown: list[str] = []
    by_name = {normalize_item_name(i.name): i.key for i in template.items}
    for name in item_names or []:
        key = by_name.get(normalize_item_name(name))
        if key is None:
            unknown.append(name)
        else:
            wanted.add(key)
    known_keys = template_item_keys(template)
    for key in item_keys or []:
        if key in known_keys:
            wanted.add(key)
        else:
            unknown.append(key)
    if unknown:
        raise ValueError(f"Unknown template items: {', '.join(sorted(unknown))}")
    return tuple(i for i in template.items if i.key in wanted)


def list_kit_templates() -> list[dict[str, Any]]:
    """Serialize templates for services / websocket (no full item payloads)."""
    return [
        {
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "item_count": len(t.items),
        }
        for t in KIT_TEMPLATES
    ]


def template_items_dicts(
    template: KitTemplate, ignored: Iterable[str] = ()
) -> list[dict[str, Any]]:
    """Serialize template item rows for UI preview (ignored: item keys)."""
    ignored_keys = set(ignored)
    return [
        {
            "key": i.key,
            "ignored": i.key in ignored_keys,
            "name": i.name,
            "category": i.category,
            "desired_quantity": i.desired_quantity,
            "quantity": i.quantity,
            "priority": i.priority.value,
            "unit": i.unit.value,
            "basis": i.basis,
            "sources": list(i.sources),
            "hint": i.hint,
        }
        for i in template.items
    ]
