"""The shared bucket fixture matches the backend's attention rules.

`tests/fixtures/bucket_parity.json` is also read by the panel tests (dashboard callouts), so
the Dashboard, the Inventory filters and the backend agree on what each bucket holds.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pytest

from custom_components.ready_home.attention import build_buckets
from custom_components.ready_home.models import InventoryItem

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "bucket_parity.json").read_text())


@pytest.mark.parametrize("case", FIXTURE["cases"], ids=lambda c: c["name"])
def test_backend_buckets_match_fixture(case: dict) -> None:
    items = [
        InventoryItem(
            id=i["id"],
            name=i["name"],
            quantity=i["quantity"],
            desired_quantity=i["desired_quantity"],
            expiry_date=i["expiry_date"],
        )
        for i in case["items"]
    ]
    buckets = build_buckets(
        items,
        today=date.fromisoformat(case["today"]),
        urgent_days=case["urgent_days"],
        expiring_days=case["expiring_days"],
    )
    got = {
        "expired": [i.id for i in buckets.expired],
        "within_urgent": [i.id for i in buckets.within_urgent],
        "within_expiring": [i.id for i in buckets.within_expiring],
        "low_stock": [i.id for i in buckets.low_stock],
    }
    assert got == case["expected"]
