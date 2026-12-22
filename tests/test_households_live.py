"""The household list pushed over a real websocket connection stays live."""

from __future__ import annotations

from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.ready_home.const import DOMAIN


@pytest.fixture(autouse=True)
async def _real_http(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> None:
    """Like ``light_setup`` but with the real http and websocket stack."""
    hass.config.components.update({"frontend", "panel_custom", "logbook"})

    async def _noop(*_a: Any, **_k: Any) -> None:
        return None

    monkeypatch.setattr("custom_components.ready_home.panel.async_setup_panel", _noop)
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "websocket_api", {})


async def _entry(hass: HomeAssistant, name: str, unique_id: str) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"number_of_people": 2, "country": "NL"},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_open_connection_gets_every_household_change(
    hass: HomeAssistant, hass_ws_client: Any
) -> None:
    home = await _entry(hass, "Home", DOMAIN)
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "ready_home/households/subscribe"})
    assert (await client.receive_json())["success"] is True
    first = (await client.receive_json())["event"]["households"]
    assert [h["config_entry_id"] for h in first] == [home.entry_id]

    # A second household added through the config flow, as in Settings.
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"name": "Cabin", "country": "nl", "number_of_people": 2}
    )
    await hass.async_block_till_done()
    assert result["type"] == "create_entry"
    added = (await client.receive_json())["event"]["households"]
    assert [(h["name"], h["loaded"]) for h in added] == [("Home", True), ("Cabin", True)]
    cabin_id = added[1]["config_entry_id"]
    cabin = hass.config_entries.async_get_entry(cabin_id)

    # Rename.
    hass.config_entries.async_update_entry(cabin, title="Lake house", data={"name": "Lake house"})
    await hass.async_block_till_done()
    renamed = (await client.receive_json())["event"]["households"]
    assert [h["name"] for h in renamed] == ["Home", "Lake house"]

    # Remove.
    await hass.config_entries.async_remove(cabin_id)
    await hass.async_block_till_done()
    # Removing unloads first (still listed, not loaded), then drops the household.
    removed = (await client.receive_json())["event"]["households"]
    while len(removed) > 1:
        removed = (await client.receive_json())["event"]["households"]
    assert [h["config_entry_id"] for h in removed] == [home.entry_id]
