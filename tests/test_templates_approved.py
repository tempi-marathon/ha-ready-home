"""Every row of templates-approved.md exists with its key, category, priority, rule, labels."""

from __future__ import annotations

import pytest

from custom_components.ready_home.kit_templates import KIT_TEMPLATES, SOURCES, get_kit_template
from custom_components.ready_home.models import InventoryPriority as P
from custom_components.ready_home.models import ReadinessSettings
from custom_components.ready_home.wizard import parse_answers, plan_wizard

S134 = ["S1", "S3", "S4"]

# template, key, category, priority, qty basis, item sources
APPROVED = [
    ("first_aid", "first_aid_kit", "Medical", P.ESSENTIAL, "suggestion", ["S1", "S3", "S4", "S9"]),
    ("first_aid", "pain_relievers", "Medical", P.IMPORTANT, "suggestion", ["S9"]),
    ("first_aid", "bandages_gauze", "Medical", P.OPTIONAL, "suggestion", []),
    ("first_aid", "antiseptic", "Medical", P.OPTIONAL, "suggestion", []),
    ("first_aid", "thermometer", "Medical", P.OPTIONAL, "suggestion", []),
    ("first_aid", "prescription_meds", "Medical", P.ESSENTIAL, "suggestion",
     ["S1", "S3", "S4", "S9", "S13"]),
    ("go_bag", "flashlight_headlamp", "Tools", P.IMPORTANT, "suggestion", S134),
    ("go_bag", "spare_batteries", "Tools", P.IMPORTANT, "suggestion", S134),
    ("go_bag", "multi_tool_knife", "Tools", P.OPTIONAL, "suggestion", []),
    ("go_bag", "emergency_radio", "Tools", P.ESSENTIAL, "suggestion", ["S1", "S2", "S3", "S4"]),
    ("go_bag", "whistle", "Tools", P.OPTIONAL, "suggestion", S134),
    ("go_bag", "id_document_copies", "Other", P.IMPORTANT, "suggestion", S134),
    ("go_bag", "emergency_cash", "Other", P.ESSENTIAL, "official", ["S1", "S2", "S3", "S4"]),
    ("go_bag", "spare_keys", "Other", P.IMPORTANT, "suggestion", S134),
    ("go_bag", "phone_list_paper", "Other", P.IMPORTANT, "suggestion", ["S1", "S3", "S4", "S12"]),
    ("go_bag", "go_bag_backpack", "Other", P.IMPORTANT, "suggestion", ["S1", "S2"]),
    ("go_bag", "foldable_jerrycan", "Tools", P.OPTIONAL, "suggestion", ["S4"]),
    ("basic_tools", "duct_tape", "Tools", P.OPTIONAL, "suggestion", []),
    ("basic_tools", "work_gloves", "Tools", P.OPTIONAL, "suggestion", []),
    ("basic_tools", "manual_can_opener", "Tools", P.IMPORTANT, "suggestion", []),
    ("basic_tools", "fire_extinguisher", "Tools", P.OPTIONAL, "suggestion", []),
    ("basic_tools", "matches_lighter", "Tools", P.IMPORTANT, "suggestion",
     ["S1", "S3", "S4", "S12"]),
    ("basic_tools", "basic_hand_tools", "Tools", P.OPTIONAL, "suggestion", S134),
    ("basic_tools", "camping_stove", "Tools", P.OPTIONAL, "suggestion", ["S2", "S12"]),
    ("water_food", "drinking_water", "Water", P.ESSENTIAL, "official", S134),
    ("water_food", "food_ready_to_eat", "Food", P.ESSENTIAL, "suggestion", ["S1", "S12"]),
    ("hygiene_warmth", "toilet_paper", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "wet_wipes", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "hand_sanitizer", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "soap", "Other", P.OPTIONAL, "suggestion", []),
    ("hygiene_warmth", "toothbrush_paste", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "sanitary_products", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "garbage_bags", "Other", P.OPTIONAL, "suggestion", ["S9", "S12"]),
    ("hygiene_warmth", "blankets", "Other", P.IMPORTANT, "suggestion", S134),
    ("hygiene_warmth", "warm_layers", "Other", P.OPTIONAL, "suggestion", ["S12"]),
    ("hygiene_warmth", "power_bank", "Tools", P.IMPORTANT, "suggestion", ["S1", "S3", "S4", "S9"]),
    ("hygiene_warmth", "candles_light", "Tools", P.OPTIONAL, "suggestion", S134),
    ("baby_care", "baby_food_formula", "Food", P.ESSENTIAL, "suggestion", ["S1", "S3"]),
    ("baby_care", "diapers", "Other", P.IMPORTANT, "suggestion", ["S2", "S9", "S12"]),
    ("baby_care", "baby_wipes", "Other", P.IMPORTANT, "suggestion", ["S9"]),
    ("baby_care", "diaper_rash_cream", "Medical", P.OPTIONAL, "suggestion", ["S9"]),
    ("baby_care", "baby_pain_reliever", "Medical", P.OPTIONAL, "suggestion", []),
    ("pet_care", "pet_food", "Pet food", P.ESSENTIAL, "suggestion", ["S1", "S3", "S4", "S8"]),
    ("pet_care", "pet_carrier_leash", "Other", P.OPTIONAL, "suggestion", ["S8", "S9"]),
    ("pet_care", "pet_waste", "Other", P.OPTIONAL, "suggestion", ["S8", "S9"]),
    ("pet_care", "pet_medication", "Medical", P.OPTIONAL, "suggestion", ["S2", "S8", "S9"]),
    ("pet_care", "pet_records", "Other", P.OPTIONAL, "suggestion", ["S8"]),
]

# Rule per row for A=2 C=1 B=1 S=1 (P=5), N=1, D=3 (72 h), default settings.
# Expected quantities are written out from templates-approved.md, not from the code.
RULES_72H = {
    ("first_aid", "first_aid_kit"): 1,
    ("first_aid", "pain_relievers"): 1,
    ("first_aid", "bandages_gauze"): 2,
    ("first_aid", "antiseptic"): 1,
    ("first_aid", "thermometer"): 1,
    ("first_aid", "prescription_meds"): 1,
    ("go_bag", "flashlight_headlamp"): 3,  # ceil(P / 2)
    ("go_bag", "spare_batteries"): 2,
    ("go_bag", "multi_tool_knife"): 1,
    ("go_bag", "emergency_radio"): 1,
    ("go_bag", "whistle"): 5,
    ("go_bag", "id_document_copies"): 5,
    ("go_bag", "emergency_cash"): 70 * 3 + 30 * 2,
    ("go_bag", "spare_keys"): 1,
    ("go_bag", "phone_list_paper"): 1,
    ("go_bag", "go_bag_backpack"): 1,
    ("go_bag", "foldable_jerrycan"): 1,
    ("basic_tools", "duct_tape"): 1,
    ("basic_tools", "work_gloves"): 2,
    ("basic_tools", "manual_can_opener"): 1,
    ("basic_tools", "fire_extinguisher"): 1,
    ("basic_tools", "matches_lighter"): 1,
    ("basic_tools", "basic_hand_tools"): 1,
    ("basic_tools", "camping_stove"): 1,
    ("hygiene_warmth", "toilet_paper"): 5,  # ceil(5 * 3 / 3)
    ("hygiene_warmth", "wet_wipes"): 1,
    ("hygiene_warmth", "hand_sanitizer"): 1,
    ("hygiene_warmth", "soap"): 1,
    ("hygiene_warmth", "toothbrush_paste"): 5,
    ("hygiene_warmth", "sanitary_products"): 1,
    ("hygiene_warmth", "garbage_bags"): 1,
    ("hygiene_warmth", "blankets"): 5,
    ("hygiene_warmth", "warm_layers"): 5,
    ("hygiene_warmth", "power_bank"): 3,
    ("hygiene_warmth", "candles_light"): 1,
    ("baby_care", "baby_food_formula"): 1,  # 1 * ceil(3 / 3)
    ("baby_care", "diapers"): 1,  # ceil(1 * 8 * 3 / 30)
    ("baby_care", "baby_wipes"): 1,
    ("baby_care", "diaper_rash_cream"): 1,
    ("baby_care", "baby_pain_reliever"): 1,
    ("pet_care", "pet_carrier_leash"): 1,
    ("pet_care", "pet_waste"): 1,
    ("pet_care", "pet_medication"): 1,
    ("pet_care", "pet_records"): 1,
}


def _plan():
    answers = parse_answers(
        {
            "counts": {"adults": 2, "children": 1, "babies_toddlers": 1, "seniors": 1},
            "duration_hours": 72,
            "pets": [
                {"name": "Rex", "type": "dog", "food_grams_per_day": 300, "water_liters_per_day": 1}
            ],
        }
    )
    return plan_wizard(ReadinessSettings(), answers)


@pytest.mark.parametrize(("template", "key", "category", "priority", "basis", "sources"), APPROVED)
def test_approved_row(template, key, category, priority, basis, sources) -> None:
    item = next(i for i in get_kit_template(template).items if i.key == key)
    assert item.category == category
    assert item.priority == priority
    assert item.basis == basis
    assert list(item.sources) == sources


def test_every_approved_row_exists_and_nothing_else_is_extra() -> None:
    approved = {(t, k) for t, k, *_ in APPROVED}
    actual = {(t.id, i.key) for t in KIT_TEMPLATES for i in t.items}
    # cash_small_bills stays in its template but is not an approved wizard row
    assert actual - approved == {("go_bag", "cash_small_bills")}
    assert approved <= actual


def test_quantity_rules_for_a_sample_household() -> None:
    plan = _plan()
    for (template, key), expected in RULES_72H.items():
        row = plan.row(template, key)
        assert row is not None, (template, key)
        assert row.desired_quantity == expected, (template, key)
    # water: 5 people x 3 L x 3 days + 1 L pet water x 3 days = 48 L -> 32 bottles of 1.5 L
    assert plan.row("water_food", "drinking_water").desired_quantity == 32
    # food: (2 x 2200 + 1800 + 1000 + 1900) x 3 days = 27,300 kcal -> 14 packs of 2,000 kcal
    assert plan.row("water_food", "food_ready_to_eat").desired_quantity == 14
    # pet food: 300 g x 3 days = 900 g -> one 1 kg pack
    assert plan.row("pet_care", "pet_food").desired_quantity == 1


def test_official_only_on_water_and_cash() -> None:
    official = {
        (t.id, i.key) for t in KIT_TEMPLATES for i in t.items if i.basis == "official"
    }
    assert official == {("water_food", "drinking_water"), ("go_bag", "emergency_cash")}


def test_every_row_has_a_basis_and_only_allowed_sources() -> None:
    allowed = {"S1", "S2", "S3", "S4", "S8", "S9", "S11", "S12", "S13"}
    assert set(SOURCES) == allowed
    for t in KIT_TEMPLATES:
        for i in t.items:
            assert i.basis in {"official", "suggestion"}, i.key
            assert isinstance(i.sources, tuple), i.key
            assert set(i.sources) <= allowed, i.key


def test_existing_keys_and_names_are_unchanged() -> None:
    names = {
        ("first_aid", "first_aid_kit"): "First aid kit",
        ("first_aid", "pain_relievers"): "Pain relievers",
        ("first_aid", "bandages_gauze"): "Bandages / gauze",
        ("first_aid", "antiseptic"): "Antiseptic",
        ("first_aid", "thermometer"): "Thermometer",
        ("first_aid", "prescription_meds"): "Prescription meds (3+ days)",
        ("go_bag", "flashlight_headlamp"): "Flashlight / headlamp",
        ("go_bag", "spare_batteries"): "Batteries (spare)",
        ("go_bag", "multi_tool_knife"): "Multi-tool / knife",
        ("go_bag", "emergency_radio"): "Emergency radio",
        ("go_bag", "whistle"): "Whistle",
        ("go_bag", "id_document_copies"): "Copies of IDs / documents",
        ("go_bag", "cash_small_bills"): "Cash (small bills)",
        ("basic_tools", "duct_tape"): "Duct tape",
        ("basic_tools", "work_gloves"): "Work gloves",
        ("basic_tools", "manual_can_opener"): "Manual can opener",
        ("basic_tools", "fire_extinguisher"): "Fire extinguisher",
        ("basic_tools", "matches_lighter"): "Matches / lighter",
    }
    for (tid, key), name in names.items():
        item = next(i for i in get_kit_template(tid).items if i.key == key)
        assert item.name == name
    # the original rows stay first and in order
    assert [i.key for i in get_kit_template("first_aid").items] == [
        k for t, k in names if t == "first_aid"
    ]
    assert [i.key for i in get_kit_template("go_bag").items][:7] == [
        k for t, k in names if t == "go_bag"
    ]


def test_keys_are_unique_per_template_and_new_templates_have_expected_counts() -> None:
    for t in KIT_TEMPLATES:
        keys = [i.key for i in t.items]
        assert len(keys) == len(set(keys))
    counts = {t.id: len(t.items) for t in KIT_TEMPLATES}
    assert counts == {
        "first_aid": 6,
        "go_bag": 12,
        "basic_tools": 7,
        "water_food": 2,
        "hygiene_warmth": 11,
        "baby_care": 5,
        "pet_care": 5,
    }


def test_left_out_items_are_absent() -> None:
    text = " ".join(
        f"{i.key} {i.name}".lower() for t in KIT_TEMPLATES for i in t.items
    )
    for banned in ("iodine", "purification", "tablet", "dust mask", "board game", "book"):
        assert banned not in text
