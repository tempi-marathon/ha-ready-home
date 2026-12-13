"""Tests for sidebar panel registration helpers."""

from __future__ import annotations

import asyncio
import sys
import types
from unittest.mock import MagicMock

# Stub HA frontend modules before importing panel (real HA may lack them unloaded).
for _name in (
    "homeassistant.components.frontend",
    "homeassistant.components.panel_custom",
    "homeassistant.components.http",
):
    sys.modules.setdefault(_name, types.ModuleType(_name))

sys.modules["homeassistant.components.http"].StaticPathConfig = MagicMock  # type: ignore[attr-defined]
sys.modules["homeassistant.components.frontend"].async_remove_panel = MagicMock()  # type: ignore[attr-defined]
sys.modules["homeassistant.components.panel_custom"].async_register_panel = MagicMock()  # type: ignore[attr-defined]

from custom_components.ready_home.panel import (  # noqa: E402
    _PANEL_KEY,
    async_unregister_panel,
)


def test_unregister_removes_panel_when_registered() -> None:
    hass = MagicMock()
    hass.data = {_PANEL_KEY: True}
    frontend = sys.modules["homeassistant.components.frontend"]
    frontend.async_remove_panel = MagicMock()  # type: ignore[attr-defined]
    async_unregister_panel(hass)
    frontend.async_remove_panel.assert_called_once_with(hass, "ready_home")
    assert _PANEL_KEY not in hass.data


def test_unregister_noop_when_not_registered() -> None:
    hass = MagicMock()
    hass.data = {}
    frontend = sys.modules["homeassistant.components.frontend"]
    frontend.async_remove_panel = MagicMock()  # type: ignore[attr-defined]
    async_unregister_panel(hass)
    frontend.async_remove_panel.assert_not_called()


def test_concurrent_setup_registers_the_panel_once(tmp_path, monkeypatch) -> None:
    from custom_components.ready_home import panel

    dist = tmp_path / "dist"
    dist.mkdir()
    (dist / panel.PANEL_FILENAME).write_text("//")
    monkeypatch.setattr(panel, "DIST_DIR", dist)

    registered: list[str] = []

    async def slow_register(*_a, **_k) -> None:
        await asyncio.sleep(0.01)  # yield, like the real registration does
        registered.append("panel")

    monkeypatch.setattr(panel.panel_custom, "async_register_panel", slow_register)

    async def run() -> dict:
        hass = MagicMock()
        hass.data = {}

        async def executor(func, *args):
            return func(*args)

        async def register_static(_paths) -> None:
            await asyncio.sleep(0)

        async def cleanup(_hass) -> None:
            await asyncio.sleep(0)

        hass.async_add_executor_job = executor
        hass.http.async_register_static_paths = register_static
        monkeypatch.setattr(
            "custom_components.ready_home.frontend.async_cleanup_legacy_lovelace_resource",
            cleanup,
        )
        await asyncio.gather(*(panel.async_setup_panel(hass) for _ in range(5)))
        return hass.data

    data = asyncio.run(run())
    assert registered == ["panel"]
    assert data[panel._PANEL_KEY] is True


def test_failed_registration_can_be_retried(tmp_path, monkeypatch) -> None:
    from custom_components.ready_home import panel

    monkeypatch.setattr(panel, "DIST_DIR", tmp_path)  # bundle missing

    async def run() -> bool:
        hass = MagicMock()
        hass.data = {}

        async def executor(func, *args):
            return func(*args)

        hass.async_add_executor_job = executor
        await panel.async_setup_panel(hass)
        await panel.async_setup_panel(hass)  # lock was released, no deadlock
        return bool(hass.data.get(panel._PANEL_KEY))

    assert asyncio.run(run()) is False
