"""Config flow: household name and country only, created setup pending (real HA)."""

from __future__ import annotations

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType, InvalidData
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home.const import AGE_CATEGORIES, DOMAIN, conf_count

pytestmark = pytest.mark.usefixtures("light_setup")


def _fields(result: dict[str, Any]) -> list[str]:
    return [str(marker) for marker in result["data_schema"].schema]


def _default_of(result: dict[str, Any], field: str) -> Any:
    for marker in result["data_schema"].schema:
        if str(marker) == field:
            return marker.default()
    raise AssertionError(f"{field} not in form")


async def _init(hass: HomeAssistant) -> dict[str, Any]:
    return await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})


async def test_form_asks_only_name_and_country(hass: HomeAssistant) -> None:
    result = await _init(hass)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert sorted(_fields(result)) == ["country", "name"]


async def test_form_has_no_people_field_and_rejects_one(hass: HomeAssistant) -> None:
    result = await _init(hass)
    with pytest.raises(InvalidData):
        await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": "Cabin", "country": "nl", "number_of_people": 2}
        )


async def test_create_entry_is_setup_pending_without_people_keys(
    hass: HomeAssistant,
) -> None:
    hass.config.country = "DE"
    result = await _init(hass)
    assert _default_of(result, "country") == "de"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": " Cabin ", "country": "be"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    entry = result["result"]
    assert entry.title == "Cabin" and entry.data == {"name": "Cabin"}
    assert entry.options["country"] == "BE"
    assert entry.options["setup_pending"] is True
    forbidden = {
        "number_of_people",
        "duration_hours",
        "pets",
        "calories_per_person_per_day",
        "water_liters_per_person_per_day",
        *(conf_count(k) for k in AGE_CATEGORIES),
    }
    assert not forbidden & set(entry.options)
    # The lists a household needs to be usable when setup is skipped.
    assert entry.options["locations"] and entry.options["categories"]
    await hass.async_block_till_done()
    # Its entities exist from the start (documented), readiness just has no people yet.
    assert hass.states.get("sensor.ready_home_cabin_readiness") is not None


async def test_fresh_install_first_household_is_pending(hass: HomeAssistant) -> None:
    assert not hass.config_entries.async_entries(DOMAIN)
    result = await _init(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Home", "country": "nl"}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["result"].options["setup_pending"] is True
    await hass.async_block_till_done()


async def test_cancelled_flow_creates_nothing(hass: HomeAssistant) -> None:
    result = await _init(hass)
    hass.config_entries.flow.async_abort(result["flow_id"])
    assert not hass.config_entries.async_entries(DOMAIN)
    assert not hass.config_entries.flow.async_progress()


@pytest.mark.parametrize(
    ("name", "error"),
    [("cabin", "name_in_use"), ("Home", "name_reserved"), ("ready home", "name_reserved")],
)
async def test_name_rules_still_apply(
    hass: HomeAssistant, name: str, error: str
) -> None:
    for title, uid in (("Home", DOMAIN), ("Cabin", "uuid-cabin")):
        MockConfigEntry(
            domain=DOMAIN,
            title=title,
            unique_id=uid,
            data={"name": title},
            options={"country": "NL"},
            minor_version=2,
        ).add_to_hass(hass)
    result = await _init(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": name, "country": "nl"}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": error}


@pytest.mark.parametrize(
    ("ha_country", "expected"), [("NL", "nl"), ("us", "us"), ("JP", "other"), (None, "other")]
)
async def test_country_prefill_from_home_assistant(
    hass: HomeAssistant, ha_country: str | None, expected: str
) -> None:
    hass.config.country = ha_country
    assert _default_of(await _init(hass), "country") == expected


async def test_existing_households_are_never_pending(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Home",
        unique_id=DOMAIN,
        minor_version=1,
        data={"name": "Home"},
        options={"number_of_people": 2, "duration_hours": 72},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert "setup_pending" not in entry.options
    assert "number_of_people" in entry.options


async def test_options_profile_step_keeps_name_and_country(hass: HomeAssistant) -> None:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Cabin",
        unique_id="uuid-cabin",
        data={"name": "Cabin"},
        options={"country": "DE", "setup_pending": True},
        minor_version=2,
    )
    entry.add_to_hass(hass)
    flow = await hass.config_entries.options.async_init(entry.entry_id)
    form = await hass.config_entries.options.async_configure(
        flow["flow_id"], {"next_step_id": "profile"}
    )
    assert sorted(_fields(form)) == ["country", "name"]
