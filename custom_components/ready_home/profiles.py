"""Per-country preparedness profile (pure, no Home Assistant imports).

The wizard reads cash amounts, the default duration and the currency from here, so a
later release can add countries without changing the wizard. In this release every
country returns the Dutch (NL) profile.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class CountryProfile:
    """Generic guidance values for one country."""

    # Reference only: readiness water targets come from the household's own settings.
    water_l_per_person_day: float = 3.0
    default_duration_hours: int = 72
    cash_per_adult: int = 70
    cash_per_child: int = 30
    currency: str = "EUR"


NL_PROFILE = CountryProfile()


def profile_for(country_code: str | None) -> CountryProfile:
    """Return the profile for a country code (the NL profile for every code for now)."""
    return NL_PROFILE
