"""Tests for the pure country list."""

from __future__ import annotations

import pytest

from custom_components.ready_home.countries import (
    COUNTRIES,
    DEFAULT_MIGRATED,
    GUIDANCE_VERIFIED_COUNTRIES,
    OTHER,
    default_country,
    is_guidance_verified,
    normalize_country,
)

EU27 = {
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
    "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
    "SE",
}  # fmt: skip


def test_list_is_eu27_plus_five_plus_other() -> None:
    assert len(COUNTRIES) == 33
    assert len(set(COUNTRIES)) == 33
    assert set(COUNTRIES) >= EU27
    assert {"CH", "CA", "AU", "GB", "US", OTHER} <= set(COUNTRIES)
    assert set(COUNTRIES) == EU27 | {"CH", "CA", "AU", "GB", "US", OTHER}


def test_migrated_default_is_listed_netherlands() -> None:
    assert DEFAULT_MIGRATED == "NL"
    assert DEFAULT_MIGRATED in COUNTRIES


@pytest.mark.parametrize(
    ("ha_country", "expected"),
    [
        ("NL", "NL"),
        ("nl", "NL"),
        (" de ", "DE"),
        ("US", "US"),
        ("JP", OTHER),
        ("", OTHER),
        (None, OTHER),
        ("OTHER", OTHER),
        ("Netherlands", OTHER),
    ],
)
def test_default_country(ha_country: str | None, expected: str) -> None:
    assert default_country(ha_country) == expected


@pytest.mark.parametrize(
    ("stored", "expected"),
    [(None, "NL"), ("DE", "DE"), ("OTHER", "OTHER"), ("ZZ", OTHER), (5, OTHER)],
)
def test_normalize_country(stored: object, expected: str) -> None:
    assert normalize_country(stored) == expected


@pytest.mark.parametrize("code", COUNTRIES)
def test_guidance_verified_for_exactly_the_eu_members(code: str) -> None:
    assert is_guidance_verified(code) is (code in EU27)


def test_guidance_verified_set_is_the_27_eu_members_including_nl() -> None:
    assert GUIDANCE_VERIFIED_COUNTRIES == EU27
    assert "NL" in GUIDANCE_VERIFIED_COUNTRIES
    assert not GUIDANCE_VERIFIED_COUNTRIES & {"CH", "CA", "AU", "GB", "US", OTHER}


def test_guidance_verified_reads_missing_country_as_legacy_netherlands() -> None:
    assert is_guidance_verified(None) is True
    assert is_guidance_verified("XX") is False
    assert is_guidance_verified(5) is False
