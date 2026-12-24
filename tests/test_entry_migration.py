"""Tests for the config entry 1.1 -> 1.2 migration and the country reads."""

from __future__ import annotations

import copy
from typing import Any
from unittest.mock import MagicMock

import pytest

from custom_components.ready_home import async_migrate_entry
from custom_components.ready_home.config_flow import ReadyHomeConfigFlow
from custom_components.ready_home.helpers import migrate_entry_options
from custom_components.ready_home.models import ReadinessSettings


def test_flow_declares_minor_version_two() -> None:
    assert (ReadyHomeConfigFlow.VERSION, ReadyHomeConfigFlow.MINOR_VERSION) == (1, 2)


def test_migration_adds_only_country(legacy_options: dict[str, Any]) -> None:
    before = copy.deepcopy(legacy_options)
    options, changed = migrate_entry_options(1, 1, legacy_options, "BE")
    assert changed is True
    assert options == {**before, "country": "BE"}
    assert "setup_pending" not in options
    assert legacy_options == before, "input must not be mutated"


def test_migration_is_idempotent(legacy_options: dict[str, Any]) -> None:
    once, _ = migrate_entry_options(1, 1, legacy_options, "BE")
    twice, changed = migrate_entry_options(1, 2, once, "DE")
    assert twice == once
    assert changed is False
    again, changed = migrate_entry_options(1, 1, once, "DE")
    assert again == once
    assert changed is False


def test_migration_keeps_an_existing_country() -> None:
    options, changed = migrate_entry_options(1, 1, {"country": "DE"}, "BE")
    assert options == {"country": "DE"}
    assert changed is False


def test_migration_of_empty_options_defaults_to_other() -> None:
    assert migrate_entry_options(1, 1, {}) == ({"country": "OTHER"}, True)
    assert migrate_entry_options(1, 1, {}, "US") == ({"country": "US"}, True)


def test_reads_default_to_other_when_the_migration_was_skipped(
    legacy_options: dict[str, Any],
) -> None:
    settings = ReadinessSettings.from_options(legacy_options)
    assert settings.country == "OTHER"
    assert settings.setup_pending is False


def test_reads_stored_country_and_pending_flag() -> None:
    settings = ReadinessSettings.from_options({"country": "DE", "setup_pending": True})
    assert settings.country == "DE"
    assert settings.setup_pending is True
    assert ReadinessSettings.from_options({"country": "ZZ"}).country == "OTHER"
    assert ReadinessSettings.from_options({"setup_pending": "yes"}).setup_pending is False


def _entry(version: int, minor: int, options: dict[str, Any]) -> MagicMock:
    entry = MagicMock()
    entry.entry_id = "e1"
    entry.version = version
    entry.minor_version = minor
    entry.options = options
    return entry


def _apply_update(entry: MagicMock, **kw: Any) -> bool:
    if "options" in kw:
        entry.options = kw["options"]
    if "minor_version" in kw:
        entry.minor_version = kw["minor_version"]
    return True


def _hass() -> MagicMock:
    hass = MagicMock()
    hass.config_entries.async_update_entry.side_effect = _apply_update
    return hass


async def test_async_migrate_entry_updates_options_and_minor_version(
    legacy_options: dict[str, Any],
) -> None:
    hass, entry = _hass(), _entry(1, 1, legacy_options)
    hass.config.country = "BE"
    assert await async_migrate_entry(hass, entry) is True
    assert entry.minor_version == 2
    assert entry.options == {**legacy_options, "country": "BE"}


@pytest.mark.parametrize(
    ("ha_country", "expected"),
    [
        ("BE", "BE"),
        ("be", "BE"),
        ("NL", "NL"),
        ("DE", "DE"),
        ("US", "US"),
        ("GB", "GB"),
        (" de ", "DE"),
        ("JP", "OTHER"),  # not in our list
        ("UK", "OTHER"),  # Home Assistant uses GB
        ("", "OTHER"),
        (None, "OTHER"),
    ],
)
async def test_async_migrate_entry_uses_the_home_assistant_country(
    legacy_options: dict[str, Any], ha_country: str | None, expected: str
) -> None:
    hass, entry = _hass(), _entry(1, 1, legacy_options)
    hass.config.country = ha_country
    assert await async_migrate_entry(hass, entry) is True
    assert entry.options["country"] == expected
    assert "setup_pending" not in entry.options
    assert {k: v for k, v in entry.options.items() if k != "country"} == legacy_options


async def test_async_migrate_entry_never_overwrites_an_existing_country() -> None:
    hass, entry = _hass(), _entry(1, 1, {"country": "DE"})
    hass.config.country = "US"
    assert await async_migrate_entry(hass, entry) is True
    assert entry.options == {"country": "DE"}
    assert entry.minor_version == 2


async def test_async_migrate_entry_is_a_noop_when_current() -> None:
    hass, entry = _hass(), _entry(1, 2, {"country": "DE"})
    assert await async_migrate_entry(hass, entry) is True
    hass.config_entries.async_update_entry.assert_not_called()


async def test_async_migrate_entry_accepts_a_newer_minor_version() -> None:
    hass, entry = _hass(), _entry(1, 7, {"country": "DE"})
    assert await async_migrate_entry(hass, entry) is True
    hass.config_entries.async_update_entry.assert_not_called()


async def test_async_migrate_entry_refuses_a_future_major_version() -> None:
    hass, entry = _hass(), _entry(2, 0, {})
    assert await async_migrate_entry(hass, entry) is False
    hass.config_entries.async_update_entry.assert_not_called()


async def test_async_migrate_entry_error_keeps_the_entry_loadable(
    legacy_options: dict[str, Any], caplog: pytest.LogCaptureFixture
) -> None:
    hass, entry = _hass(), _entry(1, 1, legacy_options)
    hass.config_entries.async_update_entry.side_effect = RuntimeError("boom")
    assert await async_migrate_entry(hass, entry) is True
    assert entry.options == legacy_options
    assert "Could not migrate Ready Home entry" in caplog.text
    # Reads still work and default to Other (the migration's own fallback).
    assert ReadinessSettings.from_options(dict(entry.options)).country == "OTHER"

    # The next start retries and uses the Home Assistant country.
    hass.config_entries.async_update_entry.side_effect = _apply_update
    hass.config.country = "BE"
    assert await async_migrate_entry(hass, entry) is True
    assert entry.options["country"] == "BE"
    assert entry.minor_version == 2
