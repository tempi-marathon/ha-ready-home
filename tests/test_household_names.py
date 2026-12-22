"""Household name rules (pure helper and the real config / options flows)."""

from __future__ import annotations

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home.const import DOMAIN
from custom_components.ready_home.helpers import (
    household_name_error,
    ordered_entries,
    validate_household_name,
)

pytestmark = pytest.mark.usefixtures("light_setup")

ORIGINAL = ("Home", True)


@pytest.mark.parametrize(
    ("name", "others", "original", "expected"),
    [
        ("Cabin", [ORIGINAL], False, None),
        ("  Cabin  ", [ORIGINAL], False, None),
        ("", [ORIGINAL], False, "invalid_name"),
        ("   ", [ORIGINAL], False, "invalid_name"),
        ("cabin", [ORIGINAL, ("Cabin", False)], False, "name_in_use"),
        (" CABIN ", [ORIGINAL, ("Cabin", False)], False, "name_in_use"),
        ("Home", [ORIGINAL], False, "name_reserved"),
        ("ready home", [ORIGINAL], False, "name_reserved"),
        ("  HOME", [ORIGINAL], False, "name_reserved"),
        # The original keeps its names, also after a rename back.
        ("Ready Home", [("Cabin", False)], True, None),
        ("Home", [("Cabin", False)], True, None),
        # No original household: nothing is reserved any more ...
        ("Home", [("Cabin", False)], False, None),
        ("Ready Home", [("Cabin", False)], False, None),
        # ... but Home and Ready Home are still one name (same entity ids).
        ("Ready Home", [("Home", False)], False, "name_in_use"),
    ],
)
def test_validate_household_name(name, others, original, expected) -> None:
    cleaned, error = validate_household_name(name, others, is_original=original)
    assert error == expected
    assert cleaned == name.strip()


def _add(hass: HomeAssistant, title: str, unique_id: str, **kw) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN, title=title, unique_id=unique_id, data={"name": title}, **kw
    )
    entry.add_to_hass(hass)
    return entry


async def test_second_household_flow_rules(hass: HomeAssistant) -> None:
    _add(hass, "Home", DOMAIN)
    _add(hass, "Cabin", "uuid-cabin")
    for name, error in (
        ("cabin ", "name_in_use"),
        ("Home", "name_reserved"),
        ("Ready Home", "name_reserved"),
    ):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": name, "number_of_people": 2, "country": "nl"}
        )
        assert result["type"] is FlowResultType.FORM
        assert result["errors"] == {"base": error}


async def test_new_entries_get_a_random_unique_id(hass: HomeAssistant) -> None:
    ids = []
    for name in ("Cabin", "Boat"):
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": name, "number_of_people": 1, "country": "nl"}
        )
        assert result["type"] is FlowResultType.CREATE_ENTRY
        ids.append(result["result"].unique_id)
        await hass.async_block_till_done()
    assert DOMAIN not in ids
    assert len(set(ids)) == 2


async def test_options_rename_rules(hass: HomeAssistant) -> None:
    _add(hass, "Home", DOMAIN)
    cabin = _add(hass, "Cabin", "uuid-cabin")
    for name, error in (("HOME", "name_reserved"), ("home", "name_reserved")):
        flow = await hass.config_entries.options.async_init(cabin.entry_id)
        form = await hass.config_entries.options.async_configure(
            flow["flow_id"], {"next_step_id": "profile"}
        )
        assert form["step_id"] == "profile"
        form = await hass.config_entries.options.async_configure(
            flow["flow_id"], {"name": name, "country": "de"}
        )
        assert form["errors"] == {"base": error}
    assert cabin.title == "Cabin"


async def test_keeping_the_name_never_errors(hass: HomeAssistant) -> None:
    _add(hass, "Home", DOMAIN)
    cabin = _add(hass, "Cabin", "uuid-cabin")
    assert household_name_error(hass, "cabin", exclude_entry_id=cabin.entry_id)[1] is None
    assert household_name_error(hass, "Home", exclude_entry_id=cabin.entry_id)[1] == (
        "name_reserved"
    )


async def test_names_are_free_after_the_original_is_deleted(hass: HomeAssistant) -> None:
    original = _add(hass, "Home", DOMAIN)
    cabin = _add(hass, "Cabin", "uuid-cabin")
    assert household_name_error(hass, "Home")[1] == "name_reserved"
    await hass.config_entries.async_remove(original.entry_id)
    assert household_name_error(hass, "Home")[1] is None
    assert household_name_error(hass, "Ready Home", exclude_entry_id=cabin.entry_id)[1] is None


async def test_default_household_is_original_then_oldest(hass: HomeAssistant) -> None:
    older = _add(hass, "Boat", "uuid-boat")
    original = _add(hass, "Home", DOMAIN)
    newer = _add(hass, "Cabin", "uuid-cabin")
    # Creation order differs from the order they were added to the test.
    older.created_at = original.created_at.replace(year=2020)
    newer.created_at = original.created_at.replace(year=2030)
    entries = hass.config_entries.async_entries(DOMAIN)
    assert [e.title for e in ordered_entries(entries)] == ["Home", "Boat", "Cabin"]
    await hass.config_entries.async_remove(original.entry_id)
    entries = hass.config_entries.async_entries(DOMAIN)
    assert [e.title for e in ordered_entries(entries)] == ["Boat", "Cabin"]
