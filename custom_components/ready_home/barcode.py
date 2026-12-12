"""Open Food Facts barcode lookup."""

from __future__ import annotations

import html
import json
import logging
import re
import time
from typing import Any
from urllib.parse import quote

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import (
    BARCODE_LOOKUP_COOLDOWN_SECONDS,
    BARCODE_LOOKUP_MAX_BYTES,
    DOMAIN,
    VERSION,
)

_LOGGER = logging.getLogger(__name__)

OFF_PRODUCT_URL = "https://world.openfoodfacts.org/api/v2/product/{barcode}.json"
USER_AGENT = f"ReadyHomeHomeAssistant/{VERSION}"
# EAN/UPC digits and Code 128 alphanumerics; blocks path/query separators.
BARCODE_PATTERN = re.compile(r"^[A-Za-z0-9]{4,32}$")
_LOG_BARCODE_MAX = 16
_RATE_LIMIT_KEY = f"{DOMAIN}_barcode_rate"
_REQUEST_TIMEOUT = aiohttp.ClientTimeout(total=15)
_READ_CHUNK_BYTES = 65_536


class BarcodeRateLimitError(HomeAssistantError):
    """The caller looks up barcodes too frequently."""


class BarcodeLookupError(HomeAssistantError):
    """Open Food Facts could not be reached or gave an unusable answer.

    Distinct from "product not found" (``None``): the caller can offer a retry.
    """

# OFF unit tokens → (ContentsUnit value, multiplier applied to the numeric amount).
_UNIT_MAP: dict[str, tuple[str, float]] = {
    "g": ("gram", 1.0),
    "gr": ("gram", 1.0),
    "gram": ("gram", 1.0),
    "grams": ("gram", 1.0),
    "kg": ("kilogram", 1.0),
    "kilogram": ("kilogram", 1.0),
    "kilograms": ("kilogram", 1.0),
    "ml": ("milliliter", 1.0),
    "milliliter": ("milliliter", 1.0),
    "milliliters": ("milliliter", 1.0),
    "millilitre": ("milliliter", 1.0),
    "millilitres": ("milliliter", 1.0),
    "l": ("liter", 1.0),
    "liter": ("liter", 1.0),
    "liters": ("liter", 1.0),
    "litre": ("liter", 1.0),
    "litres": ("liter", 1.0),
    "cl": ("milliliter", 10.0),
    "dl": ("milliliter", 100.0),
}

_QUANTITY_RE = re.compile(
    r"(?P<amount>\d+(?:[.,]\d+)?)\s*(?P<unit>[A-Za-z]+)",
)


def is_valid_barcode(barcode: str) -> bool:
    """Return True when barcode is safe to embed in the OFF product URL."""
    return bool(BARCODE_PATTERN.fullmatch(barcode))


def _log_barcode(barcode: str) -> str:
    """Truncate barcode for logs."""
    if len(barcode) <= _LOG_BARCODE_MAX:
        return barcode
    return f"{barcode[:_LOG_BARCODE_MAX]}…"


def _decode_text(value: Any) -> str:
    """Strip and HTML-unescape a product text field."""
    if not isinstance(value, str):
        return ""
    return html.unescape(value).strip()


def _parse_amount(value: Any) -> float | None:
    """Parse a numeric amount from OFF (int, float, or decimal string)."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        amount = float(value)
        return amount if amount > 0 else None
    if isinstance(value, str):
        text = value.strip().replace(",", ".")
        if not text:
            return None
        try:
            amount = float(text)
        except ValueError:
            return None
        return amount if amount > 0 else None
    return None


def _map_unit(unit: str | None) -> tuple[str, float] | None:
    """Map an OFF unit token to (contents_unit, amount multiplier)."""
    if not unit:
        return None
    return _UNIT_MAP.get(unit.strip().lower())


def _contents_from_product(product: dict[str, Any]) -> tuple[float | None, str | None]:
    """Extract contents_per_unit and contents_unit from an OFF product."""
    amount = _parse_amount(product.get("product_quantity"))
    mapped = _map_unit(
        product.get("product_quantity_unit")
        if isinstance(product.get("product_quantity_unit"), str)
        else None
    )
    if amount is not None and mapped is not None:
        unit, multiplier = mapped
        return amount * multiplier, unit

    quantity = product.get("quantity")
    if isinstance(quantity, str):
        match = _QUANTITY_RE.search(quantity)
        if match:
            amount = _parse_amount(match.group("amount"))
            mapped = _map_unit(match.group("unit"))
            if amount is not None and mapped is not None:
                unit, multiplier = mapped
                return amount * multiplier, unit

    return None, None


def _optional_float(value: Any) -> float | None:
    """Coerce a nutriment value to float, or None."""
    if value is None or isinstance(value, bool):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _enforce_rate_limit(hass: HomeAssistant, rate_key: str | None) -> None:
    """Raise when the caller looks up barcodes too frequently."""
    if not rate_key:
        return
    now = time.monotonic()
    buckets: dict[str, float] = hass.data.setdefault(_RATE_LIMIT_KEY, {})
    # Drop callers whose cooldown has passed so the map cannot grow without bound.
    for key in [
        k for k, t in buckets.items() if (now - t) >= BARCODE_LOOKUP_COOLDOWN_SECONDS
    ]:
        del buckets[key]
    if rate_key in buckets:
        raise BarcodeRateLimitError(
            "Barcode lookup rate limit exceeded; try again in a moment"
        )
    buckets[rate_key] = now


async def _read_limited(content: Any, limit: int) -> bytes | None:
    """Read a whole response body, or None when it is larger than ``limit``.

    ``StreamReader.read(n)`` returns whatever is buffered (not n bytes), so a body
    that arrives in several chunks has to be read in a loop.
    """
    body = bytearray()
    while True:
        chunk = await content.read(_READ_CHUNK_BYTES)
        if not chunk:
            return bytes(body)
        body.extend(chunk)
        if len(body) > limit:
            return None


def _is_json_content_type(content_type: str | None) -> bool:
    if not content_type:
        return False
    return "application/json" in content_type.split(";")[0].strip().lower()


async def lookup_product(
    hass: HomeAssistant,
    barcode: str,
    *,
    rate_key: str | None = None,
) -> dict[str, Any] | None:
    """Look up a barcode on Open Food Facts.

    Returns name, brand, contents, calories, and barcode — or None if not found.
    """
    barcode = barcode.strip()
    if not barcode or not is_valid_barcode(barcode):
        return None

    _enforce_rate_limit(hass, rate_key)

    session = async_get_clientsession(hass)
    url = OFF_PRODUCT_URL.format(barcode=quote(barcode, safe=""))
    logged = _log_barcode(barcode)
    try:
        async with session.get(
            url,
            headers={"User-Agent": USER_AGENT},
            timeout=_REQUEST_TIMEOUT,
            allow_redirects=False,
        ) as response:
            if response.status == 404:
                return None
            if response.status in (301, 302, 303, 307, 308):
                raise BarcodeLookupError(
                    f"Open Food Facts redirected the request (status {response.status})"
                )
            if response.status >= 400:
                raise BarcodeLookupError(
                    f"Open Food Facts returned status {response.status}"
                )
            if not _is_json_content_type(response.headers.get("Content-Type")):
                raise BarcodeLookupError("Open Food Facts returned a non-JSON answer")
            raw = await _read_limited(response.content, BARCODE_LOOKUP_MAX_BYTES)
            if raw is None:
                raise BarcodeLookupError("Open Food Facts answer was too large")
            try:
                payload = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, ValueError, TypeError) as err:
                raise BarcodeLookupError(
                    "Open Food Facts returned invalid JSON"
                ) from err
    except BarcodeLookupError as err:
        _LOGGER.warning("Barcode lookup failed for %s: %s", logged, err)
        raise
    except (aiohttp.ClientError, TimeoutError, OSError) as err:
        _LOGGER.warning("Could not reach Open Food Facts for %s: %s", logged, err)
        raise BarcodeLookupError("Could not reach Open Food Facts") from err

    if not isinstance(payload, dict):
        return None

    if payload.get("status") != 1:
        return None

    product = payload.get("product") or {}
    if not isinstance(product, dict):
        product = {}
    name = _decode_text(
        product.get("product_name") or product.get("product_name_en") or ""
    )
    brand = _decode_text(product.get("brands") or "")
    contents_per_unit, contents_unit = _contents_from_product(product)

    nutriments = product.get("nutriments") or {}
    if not isinstance(nutriments, dict):
        nutriments = {}
    kcal_100g = nutriments.get("energy-kcal_100g")
    if kcal_100g is None:
        kcal_100g = nutriments.get("energy-kcal_value")
    kcal_100ml = nutriments.get("energy-kcal_100ml")

    return {
        "barcode": barcode,
        "name": name,
        "brand": brand,
        "contents_per_unit": contents_per_unit,
        "contents_unit": contents_unit,
        "calories_per_100g": _optional_float(kcal_100g),
        "calories_per_100ml": _optional_float(kcal_100ml),
        "raw_name": name,
    }
