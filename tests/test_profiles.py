"""The per-country profile: every country returns the NL values in this release."""

from __future__ import annotations

from custom_components.ready_home import wizard
from custom_components.ready_home.countries import COUNTRIES
from custom_components.ready_home.profiles import CountryProfile, profile_for


def test_every_country_returns_the_nl_profile() -> None:
    nl = CountryProfile(
        water_l_per_person_day=3.0,
        default_duration_hours=72,
        cash_per_adult=70,
        cash_per_child=30,
        currency="EUR",
    )
    assert len(COUNTRIES) == 33
    for code in COUNTRIES:
        assert profile_for(code) == nl


def test_unknown_or_missing_code_still_returns_a_profile() -> None:
    assert profile_for("ZZ") == profile_for("NL")
    assert profile_for(None) == profile_for("NL")
    assert profile_for("") == profile_for("NL")


def test_wizard_reads_cash_and_currency_only_through_the_profile() -> None:
    plan_cash = wizard.cash_for(
        {"adults": 1, "children": 0, "babies_toddlers": 0, "seniors": 0},
        CountryProfile(cash_per_adult=11, cash_per_child=5, currency="XYZ"),
    )
    assert (plan_cash.amount, plan_cash.currency) == (11, "XYZ")


def test_plan_uses_the_profile_values(monkeypatch) -> None:
    from custom_components.ready_home.models import ReadinessSettings

    custom = CountryProfile(cash_per_adult=11, cash_per_child=5, currency="XYZ")
    monkeypatch.setattr(wizard, "profile_for", lambda code: custom)
    answers = wizard.parse_answers(
        {"counts": {"adults": 2, "children": 1}, "duration_hours": 72}
    )
    plan = wizard.plan_wizard(ReadinessSettings(), answers, country="NL")
    assert (plan.cash.amount, plan.cash.currency) == (27, "XYZ")
