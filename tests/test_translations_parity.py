"""strings.json, en.json and nl.json must expose the same keys; all countries named."""

from __future__ import annotations

import json
from pathlib import Path

from custom_components.ready_home.countries import COUNTRIES

BASE = Path(__file__).resolve().parents[1] / "custom_components" / "ready_home"


def _load(rel: str) -> dict:
    return json.loads((BASE / rel).read_text(encoding="utf-8"))


def _paths(node: object, prefix: str = "") -> set[str]:
    if isinstance(node, dict):
        out: set[str] = set()
        for key, value in node.items():
            out |= _paths(value, f"{prefix}.{key}" if prefix else key)
        return out
    return {prefix}


def test_en_matches_strings() -> None:
    assert _paths(_load("translations/en.json")) == _paths(_load("strings.json"))


def test_nl_has_every_key_of_en() -> None:
    en, nl = _paths(_load("translations/en.json")), _paths(_load("translations/nl.json"))
    assert en - nl == set(), "missing in nl"
    assert nl - en == set(), "extra in nl"


def test_every_country_has_a_name_in_both_languages() -> None:
    for rel in ("strings.json", "translations/en.json", "translations/nl.json"):
        names = _load(rel)["selector"]["country"]["options"]
        assert set(names) == set(COUNTRIES), rel
        assert all(isinstance(v, str) and v.strip() for v in names.values()), rel
