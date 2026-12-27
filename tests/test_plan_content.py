"""The shipped plan content: structure, English/Dutch parity, ids and country neutrality."""

from __future__ import annotations

import copy
import json
import re
from pathlib import Path

import pytest

from custom_components.ready_home import plans
from custom_components.ready_home.const import PLAN_CONTENT_FORMAT

CONTENT_FILE = Path(plans.__file__).parent / "plan_content.json"
ID_RE = re.compile(r"^[a-z][a-z0-9_]{0,39}$")


@pytest.fixture
def content() -> dict:
    return json.loads(CONTENT_FILE.read_text(encoding="utf-8"))


def _texts(node, path=""):
    """Every string in the file with its path (used for the neutrality checks)."""
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for key, value in node.items():
            yield from _texts(value, f"{path}.{key}")
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from _texts(value, f"{path}[{index}]")


def test_shipped_content_is_valid_and_cached():
    assert plans.validate_content(json.loads(CONTENT_FILE.read_text(encoding="utf-8"))) == []
    assert plans.shipped_content() is plans.shipped_content()


def test_plans_are_the_household_plan_then_six_scenarios_in_order(content):
    assert [p["id"] for p in content["plans"]] == [
        "household",
        "flood",
        "fire",
        "power_outage",
        "earthquake",
        "heatwave",
        "winter_storm",
    ]
    assert content["plans"][0]["kind"] == "household"
    assert {p["kind"] for p in content["plans"][1:]} == {"scenario"}


def test_every_text_exists_in_english_and_dutch(content):
    def walk(node, path):
        if isinstance(node, dict):
            if set(node) == {"en", "nl"}:
                for lang in ("en", "nl"):
                    assert node[lang], f"{path}.{lang} is empty"
                return
            for key, value in node.items():
                walk(value, f"{path}.{key}")
        elif isinstance(node, list):
            for index, value in enumerate(node):
                walk(value, f"{path}[{index}]")

    walk(content["plans"], "plans")
    walk(content["fields"], "fields")
    for key in ("disclaimer", "privacy_note"):
        assert set(content[key]) == {"en", "nl"}


def test_guidance_has_the_same_number_of_lines_in_both_languages(content):
    for plan in content["plans"][1:]:
        for phase, value in plan["guidance"].items():
            assert len(value["en"]) == len(value["nl"]), (plan["id"], phase)
    for plan in content["plans"]:
        if "intro" in plan:
            assert len(plan["intro"]["en"]) == len(plan["intro"]["nl"])


def test_ids_are_well_formed_and_unique(content):
    seen: set[str] = set()
    ids = [p["id"] for p in content["plans"]]
    for plan in content["plans"]:
        ids += [s["id"] for s in plan["sections"]]
        ids += [i["id"] for i in plan["checklist"]]
    for value in ids:
        assert ID_RE.match(value), value
        assert value not in seen, f"duplicate id {value}"
        seen.add(value)
    assert all(ID_RE.match(f) for f in content["fields"])


def test_every_field_is_used_once_and_exists(content):
    used = [f for p in content["plans"] for s in p["sections"] for f in s["fields"]]
    assert sorted(used) == sorted(set(used))
    assert set(used) == set(content["fields"])


def test_every_scenario_has_guidance_fields_and_a_checklist(content):
    for plan in content["plans"][1:]:
        assert set(plan["guidance"]) == {"before", "during", "after"}
        assert len(plan["checklist"]) >= 5
        assert len(plan["sections"][0]["fields"]) >= 1


def test_generic_checklist_items_exist(content):
    assert len(content["plans"][0]["checklist"]) >= 3


def test_text_limits_match_the_declared_constants(content):
    from custom_components.ready_home.const import (
        PLAN_MAX_CHECKLIST_TEXT,
        PLAN_MAX_TEXT,
        PLAN_MAX_TEXT_PRIVATE,
    )

    for fdef in content["fields"].values():
        if fdef["type"] == "text":
            assert fdef["max"] == (PLAN_MAX_TEXT_PRIVATE if fdef.get("private") else PLAN_MAX_TEXT)
    for plan in content["plans"]:
        for item in plan["checklist"]:
            assert all(len(t) <= PLAN_MAX_CHECKLIST_TEXT for t in item["text"].values())
    assert content["fields"]["medical"]["private"] is True


def test_content_names_no_country_specific_number_or_service(content):
    """Guidance is country neutral: numbers and services come only from reviewed presets."""
    forbidden = re.compile(
        r"\b(112|911|999|000|110|117|118|144|NL-Alert|NINA|FEMA|NOAA|IT-alert|FR-Alert)\b"
    )
    for path, text in _texts(content):
        assert not forbidden.search(text), f"{path}: {text}"


def test_content_has_no_markup_or_links(content):
    for path, text in _texts(content):
        assert "<" not in text and "http" not in text and "](" not in text, path


@pytest.mark.parametrize(
    "mutate, expected",
    [
        (lambda c: c["plans"][1]["title"].pop("nl"), "needs exactly the keys en and nl"),
        (lambda c: c["plans"].pop(), "plans: ids must be exactly"),
        (lambda c: c["plans"][2].__setitem__("id", "flood"), "duplicate id"),
        (lambda c: c["plans"][1]["sections"][0]["fields"].append("nope"), "unknown field"),
        (
            lambda c: c["fields"].__setitem__("Bad-Id", copy.deepcopy(c["fields"]["notes"])),
            "bad id",
        ),
        (lambda c: c["plans"][1]["guidance"].pop("after"), "guidance"),
        (
            lambda c: c["plans"][1]["checklist"][0]["text"].__setitem__("en", " "),
            "must not be empty",
        ),
        (lambda c: c.__setitem__("data_version", ""), "data_version"),
        (lambda c: c["fields"]["radio"].__setitem__("preset", "bogus"), "unknown preset list"),
    ],
)
def test_broken_content_is_rejected(content, mutate, expected):
    mutate(content)
    errors = plans.validate_content(content)
    assert any(expected in e for e in errors), errors
    with pytest.raises(plans.PlanDataError):
        plans.load_content(content)


def test_a_newer_content_format_is_refused_gracefully(content):
    content["format"] = PLAN_CONTENT_FORMAT + 1
    with pytest.raises(plans.UnsupportedFormatError):
        plans.load_content(content)


def test_a_non_object_is_rejected():
    assert plans.validate_content([]) == ["content: not an object"]
