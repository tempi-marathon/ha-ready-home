"""Wizard engine: validation, scaling, targets, ignores (pure)."""

from __future__ import annotations

import math
from dataclasses import replace
from typing import Any

import pytest

from custom_components.ready_home.kit_templates import (
    KIT_TEMPLATES,
    get_kit_template,
    list_kit_templates,
)
from custom_components.ready_home.models import (
    ContentsUnit,
    InventoryItem,
    InventoryUnit,
    ReadinessSettings,
)
from custom_components.ready_home.profiles import profile_for
from custom_components.ready_home.wizard import (
    WizardError,
    first_run_options,
    parse_answers,
    parse_key_mapping,
    plan_apply,
    plan_wizard,
    preview_payload,
    settings_for_answers,
    targets_for,
)

DOG = {
    "name": "Rex",
    "type": "dog",
    "food_grams_per_day": 200,
    "water_liters_per_day": 0.5,
}


def answers(
    adults: int = 2,
    children: int = 0,
    babies: int = 0,
    seniors: int = 0,
    hours: int = 72,
    pets: list[dict[str, Any]] | None = None,
):
    return parse_answers(
        {
            "counts": {
                "adults": adults,
                "children": children,
                "babies_toddlers": babies,
                "seniors": seniors,
            },
            "duration_hours": hours,
            "pets": pets or [],
        }
    )


def qty(plan, template_id: str, key: str) -> int | None:
    row = plan.row(template_id, key)
    return None if row is None else row.desired_quantity


def plan_for(a, **kw):
    return plan_wizard(ReadinessSettings(), a, **kw)


# --- validation -----------------------------------------------------------------


@pytest.mark.parametrize("hours", [24, 72, 168, 336, 720, 100, 500, 8760])
def test_duration_accepts_presets_and_custom_range(hours: int) -> None:
    assert answers(hours=hours).duration_hours == hours


@pytest.mark.parametrize("hours", [23, 8761, 0, -72, True, "72", None, 72.5])
def test_duration_rejects_outside_range_and_bad_types(hours: Any) -> None:
    with pytest.raises(WizardError) as err:
        parse_answers({"counts": {"adults": 1}, "duration_hours": hours})
    assert err.value.code == "invalid_format"


@pytest.mark.parametrize(
    "counts",
    [
        {},
        {"adults": 0},
        {"adults": 51},
        {"adults": -1, "children": 3},
        {"adults": "2"},
        {"adults": True},
        {"adults": 1, "dogs": 1},
        "two",
    ],
)
def test_counts_rejected(counts: Any) -> None:
    with pytest.raises(WizardError):
        parse_answers({"counts": counts, "duration_hours": 72})


def test_counts_edges_and_total() -> None:
    assert answers(adults=50).people == 50
    assert answers(adults=0, babies=1).people == 1


@pytest.mark.parametrize(
    "pet",
    [
        {"name": "", "food_grams_per_day": 1, "water_liters_per_day": 1},
        {"name": "x", "food_grams_per_day": -1, "water_liters_per_day": 1},
        {"name": "x", "food_grams_per_day": 1, "water_liters_per_day": float("nan")},
        {"name": "x", "food_grams_per_day": "a", "water_liters_per_day": 1},
        {"name": "x", "food_grams_per_day": 1},
        "dog",
    ],
)
def test_pet_validation(pet: Any) -> None:
    with pytest.raises(WizardError):
        parse_answers(
            {"counts": {"adults": 1}, "duration_hours": 72, "pets": [pet]}
        )


def test_key_mapping_validation() -> None:
    assert parse_key_mapping(None, "selected") == {}
    assert parse_key_mapping({"first_aid": ["first_aid_kit", "first_aid_kit"]}, "s") == {
        "first_aid": ["first_aid_kit"]
    }
    for bad in (
        {"nope": ["x"]},
        {"first_aid": ["nope"]},
        {"first_aid": "first_aid_kit"},
        {"first_aid": ["first_aid_kit"] * 101},
        ["first_aid"],
    ):
        with pytest.raises(WizardError):
            parse_key_mapping(bad, "selected")


# --- scaling table ------------------------------------------------------------------


def test_scaling_for_two_adults_one_child_one_pet() -> None:
    plan = plan_for(answers(2, 1, pets=[DOG]))
    assert qty(plan, "first_aid", "first_aid_kit") == 1
    assert qty(plan, "first_aid", "bandages_gauze") == 2
    assert qty(plan, "go_bag", "flashlight_headlamp") == 2  # ceil(3 / 2)
    assert qty(plan, "go_bag", "spare_batteries") == 2
    assert qty(plan, "go_bag", "whistle") == 3
    assert qty(plan, "go_bag", "id_document_copies") == 3
    assert qty(plan, "hygiene_warmth", "toilet_paper") == 3  # ceil(3 * 3 / 3)
    assert qty(plan, "hygiene_warmth", "wet_wipes") == 1
    assert qty(plan, "hygiene_warmth", "blankets") == 3
    assert qty(plan, "hygiene_warmth", "power_bank") == 2
    assert qty(plan, "pet_care", "pet_carrier_leash") == 1
    assert qty(plan, "pet_care", "pet_food") == 1  # 200 g x 3 days = 600 g
    assert plan.targets.water_liters == pytest.approx(28.5)
    assert qty(plan, "water_food", "drinking_water") == 19  # ceil(28.5 / 1.5)
    assert qty(plan, "water_food", "food_ready_to_eat") == 10  # ceil(18600 / 2000)
    assert plan.cash.amount == 170 and plan.cash.currency == "EUR"
    assert qty(plan, "go_bag", "emergency_cash") == 170


def test_baby_rows_scale_with_babies_and_days() -> None:
    plan = plan_for(answers(1, babies=2, hours=168))
    assert qty(plan, "baby_care", "baby_food_formula") == 2 * math.ceil(7 / 3)
    assert qty(plan, "baby_care", "diapers") == math.ceil(2 * 8 * 7 / 30)
    assert qty(plan, "baby_care", "baby_wipes") == 2
    assert qty(plan, "baby_care", "diaper_rash_cream") == 2
    assert qty(plan, "baby_care", "baby_pain_reliever") == 2
    assert qty(plan, "hygiene_warmth", "toilet_paper") == math.ceil(3 * 7 / 3)
    assert qty(plan, "hygiene_warmth", "wet_wipes") == 2  # +1 from one week on


def test_wet_wipes_extra_pack_starts_at_seven_days() -> None:
    assert qty(plan_for(answers(hours=144)), "hygiene_warmth", "wet_wipes") == 1
    assert qty(plan_for(answers(hours=168)), "hygiene_warmth", "wet_wipes") == 2


def test_cash_counts_seniors_as_adults_and_babies_as_children() -> None:
    plan = plan_for(answers(adults=1, children=1, babies=1, seniors=1))
    assert plan.cash.amount == 70 * 2 + 30 * 2
    assert plan.cash.amount == (
        70 * (1 + 1) + 30 * (1 + 1)
    )  # profile-driven, see test_profiles


def test_conditional_rows_only_when_relevant() -> None:
    plan = plan_for(answers(2))
    assert all(r.template_id not in {"baby_care", "pet_care"} for r in plan.rows)
    assert plan.templates() and "baby_care" not in {t.id for t, _ in plan.templates()}
    with_pet = plan_for(answers(2, pets=[DOG]))
    assert {t.id for t, _ in with_pet.templates()} >= {"pet_care"}
    assert "baby_care" not in {t.id for t, _ in with_pet.templates()}


def test_pet_food_row_left_out_when_target_is_zero() -> None:
    pet = {**DOG, "food_grams_per_day": 0}
    plan = plan_for(answers(2, pets=[pet]))
    assert plan.row("pet_care", "pet_food") is None
    assert plan.row("pet_care", "pet_carrier_leash") is not None


@pytest.mark.parametrize("hours", [24, 72, 168, 336, 720, 25, 719])
def test_water_and_food_rows_equal_readiness_targets(hours: int) -> None:
    base = ReadinessSettings()
    a = answers(2, 1, 1, 1, hours=hours, pets=[DOG])
    plan = plan_wizard(base, a)
    settings = settings_for_answers(base, a)
    water = settings.water_target_liters()
    food = settings.food_target_calories()
    pet = settings.pet_food_target_grams()
    assert plan.targets.water_liters == water
    assert plan.targets.food_kcal == food
    assert plan.targets.pet_food_g == pet
    assert qty(plan, "water_food", "drinking_water") == math.ceil(round(water / 1.5, 9))
    assert qty(plan, "water_food", "food_ready_to_eat") == math.ceil(round(food / 2000, 9))
    assert qty(plan, "pet_care", "pet_food") == math.ceil(round(pet / 1000, 9))
    assert targets_for(settings) == plan.targets


def test_targets_use_the_household_per_person_values() -> None:
    base = ReadinessSettings.from_options(
        {"count_adults": 1, "calories_per_day_adults": 3000, "water_liters_per_day_adults": 4}
    )
    plan = plan_wizard(base, answers(adults=2))
    assert plan.targets.food_kcal == 2 * 3000 * 3
    assert plan.targets.water_liters == 2 * 4 * 3


def test_existing_rows_have_a_scaling_rule_and_plan_never_exceeds_templates() -> None:
    plan = plan_for(answers(2, 1, 1, pets=[DOG]))
    visible = {(r.template_id, r.item.key) for r in plan.rows}
    all_keys = {(t.id, i.key) for t in KIT_TEMPLATES for i in t.items}
    assert visible < all_keys
    assert all_keys - visible == {("go_bag", "cash_small_bills")}


def test_item_names_are_unique_across_templates() -> None:
    names = [i.name.strip().lower() for t in KIT_TEMPLATES for i in t.items]
    assert len(names) == len(set(names))


# --- cash_small_bills and the superseded row -------------------------------------------


def test_cash_small_bills_hidden_in_suggestions_but_kept_in_template() -> None:
    plan = plan_for(answers(2))
    assert plan.row("go_bag", "cash_small_bills") is None
    template = get_kit_template("go_bag")
    row = next(i for i in template.items if i.key == "cash_small_bills")
    assert row.superseded_by == "emergency_cash"
    assert row.name == "Cash (small bills)"
    assert [t["item_count"] for t in list_kit_templates() if t["id"] == "go_bag"] == [12]


def test_emergency_cash_is_counted_in_euros_with_unit_piece() -> None:
    row = next(
        i for i in get_kit_template("go_bag").items if i.key == "emergency_cash"
    )
    assert row.unit is InventoryUnit.PIECE
    assert set(InventoryUnit) == {
        InventoryUnit.PIECE,
        InventoryUnit.PACK,
        InventoryUnit.BOX,
        InventoryUnit.GRAM,
        InventoryUnit.KILOGRAM,
        InventoryUnit.LITER,
        InventoryUnit.MILLILITER,
    }
    plan = plan_for(answers(adults=2, children=1, babies=1, seniors=1))
    assert qty(plan, "go_bag", "emergency_cash") == 70 * 3 + 30 * 2
    assert profile_for("NL").cash_per_adult == 70


# --- ignores and existing names --------------------------------------------------------


def test_ignored_and_existing_flags_in_the_plan() -> None:
    plan = plan_for(
        answers(2),
        ignored={"go_bag": ["whistle"]},
        existing_names=["  FIRST AID KIT "],
    )
    assert plan.row("go_bag", "whistle").ignored is True
    assert plan.row("go_bag", "spare_keys").ignored is False
    assert plan.row("first_aid", "first_aid_kit").exists is True
    assert plan.row("first_aid", "antiseptic").exists is False


def test_apply_plan_adds_selected_skips_existing_and_keeps_ignores() -> None:
    plan = plan_for(answers(2), existing_names=["Whistle"], ignored={"go_bag": ["spare_keys"]})
    result = plan_apply(
        plan,
        {"go_bag": ["whistle", "spare_keys", "emergency_cash"], "first_aid": ["antiseptic"]},
        {"go_bag": ["foldable_jerrycan"]},
        stored_ignored={"go_bag": ["spare_keys"]},
        item_count=0,
    )
    names = {i.name for i in result.items}
    # an explicitly selected, ignored row is added and its ignore lifted
    assert names == {"Spare keys", "Emergency cash (EUR, small notes)", "Antiseptic"}
    assert result.skipped_count == 1
    assert result.ignore_remove == {"go_bag": ["spare_keys"]}
    assert result.ignore_add == {"go_bag": ["foldable_jerrycan"]}
    assert result.ignored_count == 1
    assert all(i.quantity == 0 for i in result.items)
    cash = next(i for i in result.items if i.name.startswith("Emergency"))
    assert cash.desired_quantity == 140


def test_apply_plan_builds_measurable_water_and_food_rows() -> None:
    plan = plan_for(answers(2))
    result = plan_apply(
        plan,
        {"water_food": ["drinking_water", "food_ready_to_eat"]},
        {},
        stored_ignored={},
        item_count=0,
    )
    water, food = result.items
    assert water.liters_per_unit == 1.5 and water.category == "Water"
    assert food.calories_per_unit == 2000 and food.category == "Food"
    settings = settings_for_answers(ReadinessSettings(), answers(2))
    full_water = replace(water, quantity=water.desired_quantity)
    full_food = replace(food, quantity=food.desired_quantity)
    assert full_water.water_liters_on_hand() >= settings.water_target_liters()
    assert full_food.calories_on_hand() >= settings.food_target_calories()
    assert settings.food_target_calories() == 2 * 2200 * 3


def test_apply_plan_rejects_rows_not_suggested_here() -> None:
    plan = plan_for(answers(2))
    for selected in (
        {"baby_care": ["diapers"]},  # no babies
        {"go_bag": ["cash_small_bills"]},  # superseded
    ):
        with pytest.raises(WizardError) as err:
            plan_apply(plan, selected, {}, stored_ignored={}, item_count=0)
        assert err.value.code == "invalid_format"


def test_apply_plan_rejects_a_key_that_is_selected_and_ignored() -> None:
    plan = plan_for(answers(2))
    with pytest.raises(WizardError):
        plan_apply(
            plan, {"go_bag": ["whistle"]}, {"go_bag": ["whistle"]}, stored_ignored={}, item_count=0
        )


def test_apply_plan_inventory_cap() -> None:
    plan = plan_for(answers(2))
    selected = {"go_bag": ["whistle", "spare_keys"]}
    plan_apply(plan, selected, {}, stored_ignored={}, item_count=1998)
    with pytest.raises(WizardError) as err:
        plan_apply(plan, selected, {}, stored_ignored={}, item_count=1999)
    assert err.value.code == "inventory_full"


# --- first run options -----------------------------------------------------------------


def test_first_run_options_match_what_the_options_flow_writes() -> None:
    a = answers(2, 1, 0, 1, hours=168, pets=[DOG])
    options = first_run_options({"setup_pending": True, "country": "DE"}, a)
    assert "setup_pending" not in options
    assert options["country"] == "DE"
    assert options["count_adults"] == 2 and options["count_seniors"] == 1
    assert options["number_of_people"] == 4
    assert options["duration_hours"] == 168
    assert options["calories_per_day_adults"] == 2200
    assert options["pets"][0]["name"] == "Rex"
    assert options["pet_food_categories"] == ["Pet food"]
    assert "Pet food" in options["categories"]
    settings = ReadinessSettings.from_options(options)
    assert settings.number_of_people == 4
    assert settings.pet_food_target_grams() == 200 * 7


def test_first_run_without_pets_leaves_pet_categories_alone() -> None:
    options = first_run_options({}, answers(1))
    assert "pet_food_categories" not in options
    assert options["pets"] == []


# --- preview payload ---------------------------------------------------------------------


def test_preview_payload_rows_carry_basis_sources_and_hint() -> None:
    payload = preview_payload(plan_for(answers(2, babies=1, pets=[DOG]), country="NL"))
    assert set(payload["targets"]) == {"water_liters", "food_kcal", "pet_food_g"}
    assert payload["cash"] == {"amount": 170, "currency": "EUR"}
    assert payload["default_duration_hours"] == 72
    assert payload["duration_note"] in payload["texts"]
    rows = {r["key"]: r for t in payload["templates"] for r in t["items"]}
    assert rows["drinking_water"]["basis"] == "official"
    assert rows["emergency_cash"]["basis"] == "official"
    assert rows["whistle"]["basis"] == "suggestion"
    assert rows["whistle"]["sources"] == ["S1", "S3", "S4"]
    assert rows["baby_food_formula"]["hint"] == "hint_formula"
    for row in rows.values():
        assert {"key", "name", "category", "desired_quantity", "priority", "unit",
                "ignored", "exists", "basis", "sources", "hint"} <= set(row)
        if row["hint"]:
            assert set(payload["texts"][row["hint"]]) == {"en", "nl"}


def test_formula_hint_has_no_number_and_pet_water_hint_keeps_50_ml() -> None:
    payload = preview_payload(plan_for(answers(1, babies=1, pets=[DOG])))
    formula = payload["texts"]["hint_formula"]
    for text in formula.values():
        assert not any(ch.isdigit() for ch in text)
    assert "follow the amount on the pack" in formula["en"].lower()
    assert "50 ml" in payload["texts"]["hint_pet_water"]["en"]
    assert "50 ml" in payload["texts"]["hint_pet_water"]["nl"]


# --- per-person values ----------------------------------------------------------------


def test_new_household_uses_age_category_defaults_stored_legacy_keeps_its_own() -> None:
    fresh = plan_wizard(ReadinessSettings.from_options({}), answers(adults=1, seniors=1))
    assert fresh.targets.food_kcal == (2200 + 1900) * 3
    legacy = ReadinessSettings.from_options({"number_of_people": 2})
    kept = plan_wizard(legacy, answers(adults=2))
    assert kept.targets.food_kcal == 2 * 2000 * 3


def test_every_hint_key_has_en_and_nl_text() -> None:
    from custom_components.ready_home.wizard import WIZARD_TEXTS

    hints = {i.hint for t in KIT_TEMPLATES for i in t.items if i.hint}
    assert hints <= set(WIZARD_TEXTS)
    for key, texts in WIZARD_TEXTS.items():
        assert set(texts) == {"en", "nl"}, key
        assert all(texts.values()), key


def test_template_listing_rows_gain_basis_sources_and_hint_only() -> None:
    from custom_components.ready_home.kit_templates import template_items_dicts

    row = template_items_dicts(get_kit_template("go_bag"))[0]
    assert row["key"] == "flashlight_headlamp"
    assert row["basis"] == "suggestion" and row["sources"] == ["S1", "S3", "S4"]
    assert row["hint"] is None
    assert {"key", "ignored", "name", "category", "desired_quantity", "quantity",
            "priority", "unit"} <= set(row)


# --- existing stock covers part of the water/food/pet food targets -----------------------


def _stock(name: str, quantity: float, category: str, **kw: Any) -> InventoryItem:
    return InventoryItem(name=name, quantity=quantity, category=category, **kw)


def test_empty_household_keeps_full_quantities() -> None:
    a = answers(2, 1, pets=[DOG])
    assert qty(plan_wizard(ReadinessSettings(), a, items=[]), "water_food", "drinking_water") == 19
    assert qty(plan_wizard(ReadinessSettings(), a), "water_food", "drinking_water") == 19


def test_existing_water_in_the_water_category_reduces_the_suggestion() -> None:
    a = answers(2, 1, pets=[DOG])  # water target 28.5 L
    bottled = _stock(
        "Bottled water", 6, "Water", contents_per_unit=1.5, contents_unit=ContentsUnit.LITER
    )
    plan = plan_wizard(ReadinessSettings(), a, items=[bottled])
    assert plan.on_hand.water_liters == 9.0
    assert qty(plan, "water_food", "drinking_water") == math.ceil((28.5 - 9) / 1.5)  # 13
    assert plan.targets.water_liters == pytest.approx(28.5)  # targets stay the full targets


def test_fully_covered_water_and_food_rows_are_not_suggested() -> None:
    a = answers(2)  # 18 L, 13,200 kcal
    water = _stock("Water crates", 20, "Water", liters_per_unit=1.0)
    food = _stock("Pasta and tins", 1, "Food", calories_per_unit=20000)
    plan = plan_wizard(ReadinessSettings(), a, items=[water, food])
    assert plan.row("water_food", "drinking_water") is None
    assert plan.row("water_food", "food_ready_to_eat") is None
    assert plan.row("go_bag", "whistle") is not None  # other rows unaffected


def test_existing_food_and_pet_food_reduce_their_rows() -> None:
    a = answers(2, pets=[DOG])  # food 13,200 kcal, pet food 600 g
    food = _stock("Rice", 2, "Food", calories_per_unit=3000)
    pet = _stock(
        "Kibble", 1, "Pet food", contents_per_unit=1, contents_unit=ContentsUnit.KILOGRAM
    )
    plan = plan_wizard(ReadinessSettings(), a, items=[food, pet])
    assert plan.on_hand.pet_food_g == 1000
    assert qty(plan, "water_food", "food_ready_to_eat") == math.ceil((13200 - 6000) / 2000)
    assert plan.row("pet_care", "pet_food") is None  # 1 kg covers 600 g


def test_expired_and_zero_stock_do_not_count() -> None:
    a = answers(2)
    expired = _stock("Old water", 50, "Water", liters_per_unit=1.0, expiry_date="2001-01-01")
    empty = _stock("Bottled water", 0, "Water", liters_per_unit=1.5)
    plan = plan_wizard(ReadinessSettings(), a, items=[expired, empty])
    assert qty(plan, "water_food", "drinking_water") == 12  # full 18 L
    assert plan.on_hand.water_liters == 0


def test_items_in_other_categories_do_not_cover_water() -> None:
    a = answers(2)
    other = _stock("Water filter", 5, "Tools", liters_per_unit=1.0)
    plan = plan_wizard(ReadinessSettings(), a, items=[other])
    assert qty(plan, "water_food", "drinking_water") == 12


def test_legacy_items_without_optional_fields_do_not_crash() -> None:
    legacy = InventoryItem.from_dict({"name": "Bottled water", "quantity": 3, "resource": "water"})
    unmeasurable = InventoryItem.from_dict({"name": "Soup", "quantity": 4, "category": "Food"})
    plan = plan_wizard(ReadinessSettings(), answers(2), items=[legacy, unmeasurable])
    assert qty(plan, "water_food", "drinking_water") == 12  # unmeasurable stock adds nothing
    assert qty(plan, "water_food", "food_ready_to_eat") == 7  # 13,200 kcal / 2,000


def test_existing_name_is_still_skipped_by_name() -> None:
    row_name = get_kit_template("water_food").items[0].name
    plan = plan_wizard(
        ReadinessSettings(), answers(2), items=[_stock(row_name, 1, "Water", liters_per_unit=1.5)]
    )
    assert plan.row("water_food", "drinking_water").exists is True
    plan = plan_wizard(ReadinessSettings(), answers(2), existing_names=[row_name.upper()])
    assert plan.row("water_food", "drinking_water").exists is True


def test_preview_payload_reports_on_hand_and_new_hint_text() -> None:
    water = _stock("Bottled water", 6, "Water", liters_per_unit=1.5)
    payload = preview_payload(plan_wizard(ReadinessSettings(), answers(2), items=[water]))
    assert payload["on_hand"] == {"water_liters": 9.0, "food_kcal": 0.0, "pet_food_g": 0.0}
    meds = payload["texts"]["hint_meds"]
    assert "duration" not in meds["en"].lower() and "duur" not in meds["nl"].lower()
    assert "per household" in meds["en"].lower() and "per huishouden" in meds["nl"].lower()


def test_long_durations_up_to_a_year_scale_and_load() -> None:
    """365 days is the new maximum; the stored value is plain hours as before."""
    from custom_components.ready_home.wizard import first_run_options

    a = answers(2, hours=8760)
    options = first_run_options({}, a)
    assert options["duration_hours"] == 8760
    assert ReadinessSettings.from_options(options).duration_hours == 8760
    assert qty(plan_for(a), "water_food", "drinking_water") > qty(
        plan_for(answers(2, hours=72)), "water_food", "drinking_water"
    )


# --- country guidance --------------------------------------------------------------------


@pytest.mark.parametrize("country", ["NL", "DE", "AT", "ES"])
def test_verified_countries_keep_official_rows(country: str) -> None:
    payload = preview_payload(plan_for(answers(2), country=country))
    assert payload["guidance"]["verified"] is True
    rows = {r["key"]: r for t in payload["templates"] for r in t["items"]}
    assert {k for k, r in rows.items() if r["basis"] == "official"} == {
        "drinking_water",
        "emergency_cash",
    }
    assert "duration_min_verified" in payload["texts"]
    assert "detail_official" in payload["texts"]
    assert "duration_min_common" not in payload["texts"]


def test_missing_country_reads_as_other_without_official_rows() -> None:
    payload = preview_payload(plan_for(answers(2), country=None))
    assert payload["guidance"] == {"verified": False, "country": "OTHER"}
    rows = {r["key"]: r for t in payload["templates"] for r in t["items"]}
    assert not any(r["basis"] == "official" for r in rows.values())


@pytest.mark.parametrize("country", ["CH", "GB", "US", "CA", "AU", "OTHER"])
def test_other_countries_show_no_official_row_or_text(country: str) -> None:
    payload = preview_payload(plan_for(answers(2), country=country))
    assert payload["guidance"] == {"verified": False, "country": country}
    rows = [r for t in payload["templates"] for r in t["items"]]
    assert rows
    assert all(r["basis"] == "suggestion" for r in rows)
    assert "duration_min_common" in payload["texts"]
    assert "duration_min_verified" not in payload["texts"]
    assert "detail_official" not in payload["texts"]
    assert payload["texts"]["duration_note"]["en"] == "A common minimum is 72 hours."


def test_preview_texts_do_not_call_unverified_advice_official() -> None:
    texts = preview_payload(plan_for(answers(2), country="US"))["texts"]
    for entry in texts.values():
        assert "official" not in entry["en"].lower()


def test_official_minimum_text_names_only_the_eu() -> None:
    texts = preview_payload(plan_for(answers(2), country="NL"))["texts"]
    assert texts["duration_min_verified"] == {
        "en": "Minimum recommended by the EU.",
        "nl": "Minimaal aanbevolen door de EU.",
    }
    assert texts["detail_official"] == texts["duration_min_verified"]
    for entry in texts.values():
        assert "Dutch government" not in entry["en"]
        assert "Nederlandse overheid" not in entry["nl"]


def test_estimate_texts_explain_how_to_change_the_quantity() -> None:
    texts = preview_payload(plan_for(answers(2), country="NL"))["texts"]
    assert texts["detail_estimate"]["en"] == (
        "Quantity is an estimate. You can change it after setup by editing the item in "
        "your inventory."
    )
    assert texts["detail_estimate_add"]["en"] == (
        "Quantity is an estimate. You can change it after adding by editing the item."
    )
    assert texts["detail_estimate"]["nl"].startswith("De hoeveelheid is een schatting.")
    assert texts["detail_estimate_add"]["nl"].startswith("De hoeveelheid is een schatting.")
