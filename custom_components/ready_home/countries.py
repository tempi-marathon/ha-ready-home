"""Countries a household can be set to (pure, no Home Assistant imports).

The country is only stored and shown for now; later releases attach regional
presets to it by code. ``OTHER`` is the sentinel for everything not listed.
"""

from __future__ import annotations

from typing import Final

OTHER: Final = "OTHER"

# The 27 EU member states, then the extra countries, then the sentinel.
EU_COUNTRIES: Final[tuple[str, ...]] = (
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
    "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
    "SE",
)  # fmt: skip
EXTRA_COUNTRIES: Final[tuple[str, ...]] = ("CH", "CA", "AU", "GB", "US")

COUNTRIES: Final[tuple[str, ...]] = (*EU_COUNTRIES, *EXTRA_COUNTRIES, OTHER)

# Countries whose preparedness guidance (the 72-hour minimum and the quantities behind
# the "official" rows) has been checked: the Netherlands and the other EU member states.
# Everywhere else the panel shows neutral wording and no "official" label.
GUIDANCE_VERIFIED_COUNTRIES: Final[frozenset[str]] = frozenset(EU_COUNTRIES)

# Households that existed before countries were introduced are treated as Dutch.
DEFAULT_MIGRATED: Final = "NL"


def is_supported_country(code: object) -> bool:
    """True when ``code`` is exactly one of the listed codes."""
    return isinstance(code, str) and code in COUNTRIES


def default_country(ha_country: str | None) -> str:
    """Country to preselect for a new household from Home Assistant's own country.

    Case-insensitive; None, empty or unsupported values give ``OTHER``.
    """
    if not isinstance(ha_country, str):
        return OTHER
    code = ha_country.strip().upper()
    return code if code in COUNTRIES and code != "" else OTHER


def normalize_country(value: object) -> str:
    """Read a stored country: absent means ``DEFAULT_MIGRATED``, unknown ``OTHER``."""
    if value is None:
        return DEFAULT_MIGRATED
    return default_country(value if isinstance(value, str) else None)


def is_guidance_verified(code: object) -> bool:
    """True when the official minimum guidance is verified for this country code.

    ``None`` (no country stored) reads as ``DEFAULT_MIGRATED``, like a legacy household.
    """
    return normalize_country(code) in GUIDANCE_VERIFIED_COUNTRIES
