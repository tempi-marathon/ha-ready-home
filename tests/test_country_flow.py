"""Country in the setup flow, the options flow and the settings payload (real HA)."""

from __future__ import annotations

from typing import Any
from unittest.mock import MagicMock

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType, InvalidData
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home.const import DOMAIN
from custom_components.ready_home.countries import COUNTRIES
from custom_components.ready_home.models import ReadinessSettings
from custom_components.ready_home.websocket_api import _settings_dict

pytestmark = pytest.mark.usefixtures("light_setup")


def _default_of(result: dict[str, Any], field: str) -> Any:
    for marker in result["data_schema"].schema:
        if str(marker) == field:
            return marker.default()
    raise AssertionError(f"{field} not in form")


@pytest.mark.parametrize(
    ("ha_country", "expected"),
    [("NL", "NL"), ("de", "DE"), ("JP", "OTHER"), (None, "OTHER")],
)
async def test_setup_form_prefills_country_from_home_assistant(
    hass: HomeAssistant, ha_country: str | None, expected: str
) -> None:
    hass.config.country = ha_country
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM
    assert _default_of(result, "country") == expected.lower()


async def test_setup_saves_the_chosen_country(hass: HomeAssistant) -> None:
    hass.config.country = "NL"
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {"name": "Cabin", "country": "de"},
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    entry = result["result"]
    assert entry.options["country"] == "DE"
    assert entry.minor_version == 2
    assert entry.options["setup_pending"] is True
    await hass.async_block_till_done()


async def test_setup_rejects_a_country_outside_the_list(hass: HomeAssistant) -> None:
    hass.config.country = "FR"
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    with pytest.raises(InvalidData):  # the selector refuses values outside the list
        await hass.config_entries.flow.async_configure(
            result["flow_id"], {"name": "X", "country": "zz"}
        )


async def test_options_profile_edits_the_country(hass: HomeAssistant) -> None:
    hass.config.country = "NL"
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
    assert entry.options["country"] == "NL"  # migrated from Home Assistant

    flow = await hass.config_entries.options.async_init(entry.entry_id)
    menu = await hass.config_entries.options.async_configure(
        flow["flow_id"], {"next_step_id": "profile"}
    )
    assert menu["step_id"] == "profile"
    assert _default_of(menu, "country") == "nl"
    done = await hass.config_entries.options.async_configure(
        flow["flow_id"], {"name": "Home", "country": "be"}
    )
    assert done["type"] is FlowResultType.MENU
    assert entry.options["country"] == "BE"
    assert entry.options["number_of_people"] == 2, "other options untouched"
    await hass.async_block_till_done()
    assert hass.data[DOMAIN][entry.entry_id].settings.country == "BE"


def test_settings_payload_includes_the_country() -> None:
    coordinator = MagicMock()
    coordinator.settings = ReadinessSettings.from_options({"number_of_people": 2})
    assert _settings_dict(coordinator)["country"] == "OTHER"  # none stored
    coordinator.settings = ReadinessSettings.from_options({"country": "US"})
    assert _settings_dict(coordinator)["country"] == "US"


def test_every_supported_country_is_selectable() -> None:
    from custom_components.ready_home.config_flow import _country_selector

    selector = _country_selector()
    for code in COUNTRIES:
        assert selector(code.lower()) == code.lower()
