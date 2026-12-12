"""Tests for Open Food Facts barcode lookup."""

from __future__ import annotations

from typing import Any
from unittest.mock import MagicMock, patch
from urllib.parse import quote

import aiohttp
import pytest

from custom_components.ready_home.barcode import (
    BarcodeLookupError,
    BarcodeRateLimitError,
    is_valid_barcode,
    lookup_product,
)
from custom_components.ready_home.const import BARCODE_LOOKUP_COOLDOWN_SECONDS


class _FakeContent:
    """Like aiohttp's StreamReader: read(n) returns what is buffered, at most n.

    ``chunk`` caps how much one read returns, to mimic a body that arrives in pieces.
    """

    def __init__(self, raw: bytes, chunk: int | None = None) -> None:
        self._raw = raw
        self._chunk = chunk

    async def read(self, n: int = -1) -> bytes:
        size = len(self._raw) if n < 0 else n
        if self._chunk is not None:
            size = min(size, self._chunk)
        out, self._raw = self._raw[:size], self._raw[size:]
        return out


class _FakeResponse:
    def __init__(
        self,
        status: int,
        payload: dict[str, Any] | bytes | None = None,
        *,
        content_type: str = "application/json",
        raw: bytes | None = None,
        chunk: int | None = None,
    ) -> None:
        self.status = status
        self.headers = {"Content-Type": content_type}
        if raw is not None:
            body = raw
        elif isinstance(payload, (bytes, bytearray)):
            body = bytes(payload)
        elif payload is None:
            body = b""
        else:
            import json

            body = json.dumps(payload).encode("utf-8")
        self.content = _FakeContent(body, chunk)

    async def __aenter__(self) -> _FakeResponse:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None


def _mock_lookup(
    payload: dict[str, Any],
    *,
    content_type: str = "application/json",
) -> tuple[MagicMock, MagicMock]:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(
        return_value=_FakeResponse(200, payload, content_type=content_type)
    )
    return hass, session


@pytest.mark.asyncio
async def test_lookup_product_success() -> None:
    hass, session = _mock_lookup(
        {
            "status": 1,
            "product": {
                "product_name": "Nutella",
                "brands": "Ferrero",
                "nutriments": {"energy-kcal_100g": 539},
            },
        }
    )

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        result = await lookup_product(hass, "3017620422003")

    assert result is not None
    assert result["name"] == "Nutella"
    assert result["brand"] == "Ferrero"
    assert result["calories_per_100g"] == 539.0
    assert result["calories_per_100ml"] is None
    assert result["contents_per_unit"] is None
    assert result["contents_unit"] is None
    assert result["barcode"] == "3017620422003"
    session.get.assert_called_once()
    kwargs = session.get.call_args.kwargs
    assert kwargs.get("allow_redirects") is False
    url = session.get.call_args.args[0]
    assert url.endswith(f"/{quote('3017620422003', safe='')}.json")


@pytest.mark.asyncio
async def test_lookup_decodes_html_entities_in_brand() -> None:
    hass, session = _mock_lookup(
        {
            "status": 1,
            "product": {
                "product_name": "Farfalle",
                "brands": "Grand&#039;Italia",
                "product_quantity": 500,
                "product_quantity_unit": "g",
                "nutriments": {"energy-kcal_100g": 357},
            },
        }
    )

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        result = await lookup_product(hass, "8000050836927")

    assert result is not None
    assert result["brand"] == "Grand'Italia"
    assert result["name"] == "Farfalle"
    assert result["contents_per_unit"] == 500.0
    assert result["contents_unit"] == "gram"
    assert result["calories_per_100g"] == 357.0


@pytest.mark.asyncio
async def test_lookup_parses_quantity_string_fallback() -> None:
    hass, session = _mock_lookup(
        {
            "status": 1,
            "product": {
                "product_name": "Olive oil",
                "brands": "Acme",
                "quantity": "75 cl",
                "nutriments": {"energy-kcal_100ml": 824},
            },
        }
    )

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        result = await lookup_product(hass, "3017620422003")

    assert result is not None
    assert result["contents_per_unit"] == 750.0
    assert result["contents_unit"] == "milliliter"
    assert result["calories_per_100ml"] == 824.0


@pytest.mark.asyncio
async def test_lookup_product_not_found() -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(200, {"status": 0}))

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        result = await lookup_product(hass, "0000")

    assert result is None


@pytest.mark.asyncio
async def test_lookup_empty_barcode() -> None:
    assert await lookup_product(MagicMock(), "  ") is None


@pytest.mark.parametrize(
    "barcode",
    [
        "../../evil",
        "abc/def",
        "code?x=1",
        "has space",
        "abc",  # too short
        "a" * 33,  # too long
    ],
)
@pytest.mark.asyncio
async def test_lookup_rejects_unsafe_barcode(barcode: str) -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        assert await lookup_product(hass, barcode) is None
    session.get.assert_not_called()


@pytest.mark.asyncio
async def test_lookup_rejects_redirect() -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(302, {}))

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ), pytest.raises(BarcodeLookupError, match="redirected"):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
async def test_lookup_rejects_non_json_content_type() -> None:
    hass, session = _mock_lookup(
        {"status": 1, "product": {}},
        content_type="text/html",
    )

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ), pytest.raises(BarcodeLookupError, match="non-JSON"):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
async def test_lookup_rate_limit() -> None:
    hass, session = _mock_lookup(
        {
            "status": 1,
            "product": {"product_name": "A", "brands": "B"},
        }
    )

    with patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    ):
        assert await lookup_product(hass, "3017620422003", rate_key="u1") is not None
        with pytest.raises(BarcodeRateLimitError, match="rate limit"):
            await lookup_product(hass, "3017620422003", rate_key="u1")

    assert BARCODE_LOOKUP_COOLDOWN_SECONDS > 0


def test_is_valid_barcode() -> None:
    assert is_valid_barcode("3017620422003")
    assert is_valid_barcode("Ab12")
    assert not is_valid_barcode("ab")
    assert not is_valid_barcode("../x")


def _patched(session: MagicMock):
    return patch(
        "custom_components.ready_home.barcode.async_get_clientsession",
        return_value=session,
    )


@pytest.mark.asyncio
async def test_lookup_reads_a_body_that_arrives_in_chunks() -> None:
    """A large answer split over several reads must not be cut off."""
    import json

    payload = {
        "status": 1,
        "product": {
            "product_name": "Big",
            "brands": "B",
            "filler": "x" * 200_000,
        },
    }
    raw = json.dumps(payload).encode()
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(200, raw=raw, chunk=4096))
    with _patched(session):
        result = await lookup_product(hass, "3017620422003")
    assert result is not None
    assert result["name"] == "Big"


@pytest.mark.asyncio
async def test_lookup_rejects_oversized_body() -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(
        return_value=_FakeResponse(200, raw=b"{" + b" " * 2_000_000 + b"}", chunk=65536)
    )
    with _patched(session), pytest.raises(BarcodeLookupError, match="too large"):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
@pytest.mark.parametrize("status", [429, 500, 503])
async def test_lookup_server_errors_are_not_reported_as_not_found(status: int) -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(status, {}))
    with _patched(session), pytest.raises(BarcodeLookupError, match=str(status)):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
async def test_lookup_invalid_json_raises() -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(200, raw=b"{not json"))
    with _patched(session), pytest.raises(BarcodeLookupError, match="invalid JSON"):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "error", [TimeoutError(), OSError("down"), aiohttp.ClientConnectionError("down")]
)
async def test_lookup_network_failure_raises_lookup_error(error: Exception) -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(side_effect=error)
    with _patched(session), pytest.raises(BarcodeLookupError, match="Could not reach"):
        await lookup_product(hass, "3017620422003")


@pytest.mark.asyncio
async def test_lookup_404_is_not_found() -> None:
    hass = MagicMock()
    hass.data = {}
    session = MagicMock()
    session.get = MagicMock(return_value=_FakeResponse(404, {}))
    with _patched(session):
        assert await lookup_product(hass, "3017620422003") is None


@pytest.mark.asyncio
async def test_rate_limit_map_drops_callers_after_the_cooldown() -> None:
    hass, session = _mock_lookup({"status": 1, "product": {"product_name": "A"}})
    with _patched(session), patch(
        "custom_components.ready_home.barcode.time.monotonic"
    ) as clock:
        clock.return_value = 100.0
        await lookup_product(hass, "3017620422003", rate_key="old-user")
        clock.return_value = 100.0 + BARCODE_LOOKUP_COOLDOWN_SECONDS + 1
        session.get = MagicMock(
            return_value=_FakeResponse(200, {"status": 1, "product": {}})
        )
        await lookup_product(hass, "3017620422003", rate_key="new-user")
    buckets = next(v for k, v in hass.data.items() if k.endswith("barcode_rate"))
    assert list(buckets) == ["new-user"]
