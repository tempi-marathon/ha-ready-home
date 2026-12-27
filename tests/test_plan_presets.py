"""Country presets: sources, formats, the approved snapshot and the "never guessed" rule."""

from __future__ import annotations

import copy
import json
from datetime import date
from pathlib import Path

import pytest

from custom_components.ready_home import plans
from custom_components.ready_home.const import PLAN_PRESETS_FORMAT
from custom_components.ready_home.countries import COUNTRIES, EU_COUNTRIES, OTHER

PRESETS_FILE = Path(plans.__file__).parent / "plan_presets.json"
APPROVED = Path(__file__).parent / "fixtures" / "plan_presets_approved.json"


@pytest.fixture
def presets() -> dict:
    return json.loads(PRESETS_FILE.read_text(encoding="utf-8"))


def test_shipped_presets_are_valid():
    assert plans.validate_presets(json.loads(PRESETS_FILE.read_text(encoding="utf-8"))) == []
    assert plans.shipped_presets() is plans.shipped_presets()


def test_data_file_equals_the_approved_snapshot(presets):
    """A value can only change by editing the data file AND this reviewed fixture."""
    approved = json.loads(APPROVED.read_text(encoding="utf-8"))
    assert approved["data_version"] == presets["data_version"]
    assert approved["values"] == plans.preset_tuples(presets)


def test_every_value_has_a_registered_source_with_https_url_and_date(presets):
    sources = presets["sources"]
    for source in sources.values():
        assert source["url"].startswith("https://")
        date.fromisoformat(source["accessed"])
        assert source["title"].strip()
    for code, block in presets["countries"].items():
        for name in plans.PRESET_FIELDS:
            for entry in block.get(name, []):
                assert entry["source"] in sources, (code, entry["id"])


def test_every_source_is_used(presets):
    used = {
        e["source"]
        for block in presets["countries"].values()
        for name in plans.PRESET_FIELDS
        for e in block.get(name, [])
    }
    assert used == set(presets["sources"])


def test_no_source_was_accessed_after_the_data_version(presets):
    version_day = presets["data_version"].split(".")[0]
    for source in presets["sources"].values():
        assert source["accessed"] <= version_day


def test_only_supported_countries_and_never_other(presets):
    for code in presets["countries"]:
        assert code in COUNTRIES and code != OTHER


def test_every_code_has_a_block_or_no_entries_and_other_never_has_any(presets):
    """A country without presets (and OTHER) has zero preset entries: nothing is guessed."""
    assert len(COUNTRIES) == 33  # 32 countries plus OTHER
    for code in COUNTRIES:
        if code in presets["countries"]:
            continue
        for name in plans.PRESET_FIELDS:
            assert plans.preset_entries(presets, code, name, "en") == [], code
    for name in plans.PRESET_FIELDS:
        assert plans.preset_entries(presets, OTHER, name, "en") == []
        assert plans.preset_entries(presets, None, name, "en") == []
        assert plans.preset_entries(presets, "ZZ", name, "en") == []


@pytest.mark.parametrize("code", [c for c in COUNTRIES if c != OTHER])
def test_removing_a_country_block_leaves_that_country_empty(presets, code):
    """No fallback to a neighbour, the EU or a language when a country has no block."""
    del presets["countries"][code]
    for name in plans.PRESET_FIELDS:
        assert plans.preset_entries(presets, code, name, "nl") == []
    doc = plans.build_document(
        plans.shipped_content(), presets, {}, plan_id="household", country=code, language="en"
    )
    assert doc["preset_checked"] is None
    assert all(f["empty"] for s in doc["sections"] for f in s["fields"] if f["type"] == "list")


def test_unknown_country_documents_have_no_preset_entries(presets):
    content = plans.shipped_content()
    for code in ("ZZ", OTHER, None):
        doc = plans.build_document(
            content, presets, {}, plan_id="household", country=code, language="en"
        )
        for section in doc["sections"]:
            for field in section["fields"]:
                if field["type"] == "list":
                    assert field["entries"] == [] and field["empty"] is True
        assert doc["preset_checked"] is None


def test_every_eu_member_state_has_112_from_the_eu_source(presets):
    for code in EU_COUNTRIES:
        numbers = presets["countries"][code]["emergency_numbers"]
        assert [(n["value"], n["source"]) for n in numbers] == [("112", "eu_112")], code


def test_netherlands_has_the_warning_service_and_a_radio_pointer_without_a_frequency(presets):
    nl = presets["countries"]["NL"]
    assert nl["warning_services"][0]["url"] == "https://www.nl-alert.nl/"
    pointer = nl["radio"][0]
    assert pointer["value"] == "" and pointer["url"] and pointer["note"]["en"]


def test_us_noaa_weather_radio_lists_the_seven_official_frequencies(presets):
    value = presets["countries"]["US"]["radio"][0]["value"]
    frequencies = [part.strip().split(" ")[0] for part in value.split(",")]
    assert frequencies == [
        "162.400", "162.425", "162.450", "162.475", "162.500", "162.525", "162.550",
    ]  # fmt: skip


def test_values_that_could_not_be_verified_are_not_shipped(presets):
    """Slice A's verification gate: no page opened, no value (see research.md)."""
    assert presets["countries"]["US"]["emergency_numbers"] == []
    assert [n["value"] for n in presets["countries"]["GB"]["emergency_numbers"]] == ["999"]
    assert [n["value"] for n in presets["countries"]["AU"]["emergency_numbers"]] == ["000"]
    assert presets["countries"]["AU"]["warning_services"] == []


@pytest.mark.parametrize(
    "mutate, expected",
    [
        (lambda p: p["countries"]["NL"]["emergency_numbers"][0].pop("source"), "registered source"),
        (
            lambda p: p["countries"]["NL"]["emergency_numbers"][0].__setitem__("source", "nope"),
            "registered source",
        ),
        (
            lambda p: p["countries"]["NL"]["emergency_numbers"][0].__setitem__("value", "11a"),
            "digits",
        ),
        (
            lambda p: p["countries"]["NL"]["emergency_numbers"][0].__setitem__("value", ""),
            "empty value needs",
        ),
        (lambda p: p["sources"]["eu_112"].__setitem__("url", "http://example.com"), "https"),
        (lambda p: p["sources"]["eu_112"].__setitem__("accessed", "yesterday"), "ISO date"),
        (
            lambda p: p["countries"].__setitem__("XX", copy.deepcopy(p["countries"]["NL"])),
            "not a supported country",
        ),
        (
            lambda p: p["countries"].__setitem__("OTHER", copy.deepcopy(p["countries"]["NL"])),
            "OTHER",
        ),
        (lambda p: p["countries"]["NL"].__setitem__("checked", "x"), "checked"),
        (
            lambda p: p["countries"]["NL"]["warning_services"][0].__setitem__("kind", "smoke"),
            "kind",
        ),
        (lambda p: p["countries"]["NL"]["warning_services"][0].pop("url"), "url: required"),
        (
            lambda p: p["countries"]["DE"]["emergency_numbers"][0].__setitem__("id", "nl_112"),
            "duplicate id",
        ),
        (lambda p: p["countries"]["NL"]["radio"][0]["label"].pop("nl"), "en and nl"),
        (lambda p: p["countries"]["NL"].__setitem__("hospitals", []), "unknown preset list"),
        (lambda p: p["countries"]["US"]["radio"][0].__setitem__("value", "loud"), "numbers"),
    ],
)
def test_bad_presets_are_rejected(presets, mutate, expected):
    mutate(presets)
    errors = plans.validate_presets(presets)
    assert any(expected in e for e in errors), errors
    with pytest.raises(plans.PlanDataError):
        plans.load_presets(presets)


def test_a_newer_presets_format_is_refused_gracefully(presets):
    presets["format"] = PLAN_PRESETS_FORMAT + 1
    with pytest.raises(plans.UnsupportedFormatError):
        plans.load_presets(presets)


def test_changing_a_value_without_the_snapshot_is_detected(presets):
    presets["countries"]["NL"]["emergency_numbers"][0]["value"] = "113"
    approved = json.loads(APPROVED.read_text(encoding="utf-8"))
    assert approved["values"] != plans.preset_tuples(presets)


@pytest.mark.parametrize(
    "fmt, good, bad",
    [
        (
            "phone",
            ["112", "+31 20 123 4567", "0800-117 117", "*100#"],
            ["abc", "1x2", "#", "1" * 101],
        ),
        (
            "frequency",
            ["94.5", "94,5 MHz", "162.400, 162.425 MHz", "88.9 FM"],
            ["fast", "94.5 MHz loud", "1.2.3"],
        ),
        ("free", ["anything at all", ""], ["a\nb", "x" * 101]),
    ],
)
def test_value_validators(fmt, good, bad):
    for value in good:
        assert plans.validate_value(fmt, value) is None, value
    for value in bad:
        assert plans.validate_value(fmt, value) is not None, value


@pytest.mark.parametrize(
    "url",
    [
        "javascript:alert(1)",
        "data:text/html,x",
        "http://example.com",
        "https://",
        "https://u:p@example.com",
        "https://exa mple.com",
        "//example.com",
        "https://example.com/\\x",
        "ftp://example.com",
        "",
    ],
)
def test_unsafe_urls_are_rejected(url):
    assert plans.validate_url(url) is not None


def test_https_urls_are_accepted():
    assert plans.validate_url("https://www.example.com/path?x=1") is None
