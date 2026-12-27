"""Merging content, presets and household data into the plan document."""

from __future__ import annotations

import copy
import json
import random

import pytest

from custom_components.ready_home import plans

CONTENT = plans.shipped_content()
PRESETS = plans.shipped_presets()


def doc(data=None, *, plan="household", country="NL", language="en", include_hidden=False):
    return plans.build_document(
        CONTENT,
        PRESETS,
        data or {},
        plan_id=plan,
        country=country,
        language=language,
        include_hidden=include_hidden,
    )


def field(document, field_id):
    for section in document["sections"]:
        for item in section["fields"]:
            if item["id"] == field_id:
                return item
    raise AssertionError(field_id)


def test_preset_only_view_for_the_netherlands():
    d = doc()
    numbers = field(d, "important_numbers")
    assert [(e["value"], e["origin"]) for e in numbers["entries"]] == [("112", "preset")]
    assert numbers["entries"][0]["source"]["url"].startswith("https://")
    assert numbers["entries"][0]["source"]["accessed"] == "2026-12-25"
    assert d["preset_checked"] == "2026-12-25"
    assert field(d, "warning_services")["entries"][0]["label"] == "NL-Alert"
    assert field(d, "meeting_place_near")["origin"] == "empty"
    assert field(d, "household_contacts")["empty"] is True


def test_other_has_no_preset_entries_and_the_same_structure():
    nl, other = doc(country="NL"), doc(country="OTHER")
    assert [s["id"] for s in nl["sections"]] == [s["id"] for s in other["sections"]]
    for section in other["sections"]:
        for item in section["fields"]:
            if item["type"] == "list":
                assert item["entries"] == [] and item["empty"] is True
    assert other["preset_checked"] is None


def test_user_entries_follow_the_presets_and_are_tagged():
    data = {
        "lists": {"radio": {"entries": [{"id": "c1", "label": "Local radio", "value": "94.5 MHz"}]}}
    }
    entries = field(doc(data), "radio")["entries"]
    assert [e["origin"] for e in entries] == ["preset", "user"]
    assert entries[1]["value"] == "94.5 MHz"
    assert plans.validate_plan_data(data, CONTENT) == []


def test_hidden_presets_are_removed_and_counted_and_can_be_shown():
    data = {"lists": {"radio": {"hidden_preset_ids": ["nl_regional", "does_not_exist"]}}}
    d = doc(data)
    radio = field(d, "radio")
    assert radio["entries"] == [] and radio["empty"] is True and radio["hidden_count"] == 1
    shown = field(doc(data, include_hidden=True), "radio")
    assert shown["entries"][0]["hidden"] is True and shown["empty"] is True


def test_country_change_swaps_presets_and_keeps_user_data():
    data = {
        "values": {"meeting_place_near": "The bench"},
        "lists": {"radio": {"entries": [{"id": "c1", "label": "Mine", "value": "90.0"}]}},
    }
    nl, us = doc(data, country="NL"), doc(data, country="US")
    assert field(nl, "radio")["entries"][0]["id"] == "nl_regional"
    assert field(us, "radio")["entries"][0]["id"] == "us_nwr_freq"
    for d in (nl, us):
        assert field(d, "meeting_place_near")["value"] == "The bench"
        assert field(d, "radio")["entries"][-1]["label"] == "Mine"


def test_language_is_resolved_with_english_fallback():
    assert doc(language="nl")["title"] == "Huishoudplan"
    assert doc(language="nl-NL")["title"] == "Huishoudplan"
    assert doc(language="de")["title"] == "Household plan"
    assert doc(language=None)["language"] == "en"
    nl = field(doc(language="nl"), "warning_services")
    assert nl["label"] == "Hoe de overheid waarschuwt"
    assert field(doc(language="nl"), "info_links")["entries"][1]["note"].startswith("De sirene")


def test_scenario_documents_have_guidance_sections_and_checklists():
    d = doc(plan="flood", language="en")
    assert d["kind"] == "scenario" and d["icon"] == "flood"
    assert set(d["guidance"]) == {"before", "during", "after"} and d["guidance"]["during"]
    assert [f["id"] for f in d["sections"][0]["fields"]] == ["flood_high_ground", "flood_valuables"]
    scopes = [i["scope"] for i in d["checklist"]]
    assert scopes[0] == "flood" and scopes[-1] == "*"
    assert "intro" not in d and doc()["kind"] == "household" and "guidance" not in doc()


def test_private_fields_are_flagged_for_the_pdf():
    assert field(doc(), "medical")["private"] is True
    assert field(doc(), "pets")["private"] is False


def test_unknown_plan_raises_key_error():
    with pytest.raises(KeyError):
        doc(plan="tsunami")


def test_checklist_order_hidden_and_custom_items():
    data = {
        "checklist": {
            "custom": {
                "flood": [{"id": "c1", "text": "Call grandma"}],
                "*": [{"id": "c2", "text": "Feed the cat"}],
            },
            "hidden_ids": ["flood_2", "g_1"],
        }
    }
    items = plans.resolve_checklist(CONTENT, data, "flood", "en")
    ids = [i["id"] for i in items]
    assert "flood_2" not in ids and "g_1" not in ids
    assert ids.index("flood_1") < ids.index("c1") < ids.index("g_2") < ids.index("c2")
    assert [i["origin"] for i in items if i["id"] in ("c1", "c2")] == ["user", "user"]
    everything = plans.resolve_checklist(CONTENT, data, "flood", "en", include_hidden=True)
    assert {i["id"] for i in everything if i.get("hidden")} == {"flood_2", "g_1"}
    # no scenario: only the generic items
    generic = plans.resolve_checklist(CONTENT, {}, None, "nl")
    assert {i["scope"] for i in generic} == {"*"} and generic[0]["text"].startswith("Controleer")


def test_checklist_items_never_repeat_between_scenario_and_generic():
    for scenario in plans.SCENARIO_IDS:
        ids = [i["id"] for i in plans.resolve_checklist(CONTENT, {}, scenario, "en")]
        assert len(ids) == len(set(ids))


def test_progress_counts_filled_fields():
    filled, total = plans.plan_progress(CONTENT, PRESETS, {}, plan_id="household", country="NL")
    assert (filled, total) == (4, 14)  # emergency numbers, warning services, radio, info links
    data = {"values": {"pets": "Cat"}}
    assert plans.plan_progress(CONTENT, PRESETS, data, plan_id="household", country="NL")[0] == 5
    assert plans.plan_progress(CONTENT, PRESETS, {}, plan_id="household", country="OTHER")[0] == 0
    assert plans.plan_progress(CONTENT, PRESETS, {}, plan_id="flood", country="NL") == (0, 2)


def test_tolerant_of_malformed_household_data():
    junk = {
        "values": [],
        "lists": {"radio": "x", "pets": 5},
        "checklist": {"custom": [], "hidden_ids": "x"},
    }
    d = doc(junk)
    assert field(d, "radio")["entries"][0]["origin"] == "preset"
    assert plans.resolve_checklist(CONTENT, junk, "fire", "en")


def test_merge_does_not_modify_its_inputs():
    data = {
        "values": {"pets": "Cat"},
        "lists": {"radio": {"entries": [{"id": "c1", "label": "A", "value": "1"}]}},
    }
    before = (copy.deepcopy(data), copy.deepcopy(PRESETS), copy.deepcopy(CONTENT))
    doc(data, plan="household", language="nl", include_hidden=True)
    doc(data, plan="fire")
    assert (data, PRESETS, CONTENT) == before


def _random_data(rng: random.Random) -> dict:
    values = {
        fid: "v" * rng.randint(1, 20)
        for fid, f in CONTENT["fields"].items()
        if f["type"] == "text" and rng.random() < 0.4
    }
    lists: dict = {}
    n = 0
    for fid, f in CONTENT["fields"].items():
        if f["type"] != "list" or rng.random() < 0.4:
            continue
        entries = []
        for _ in range(rng.randint(0, 3)):
            n += 1
            e = {"id": f"c{n}", "label": f"entry {n}"}
            if f["item"] == "labelled_value":
                e["value"] = (
                    "112"
                    if f["value_format"] == "phone"
                    else "94.5"
                    if f["value_format"] == "frequency"
                    else "x"
                )
            if f["item"] == "link":
                e["url"] = "https://example.com/x"
            entries.append(e)
        presets_here = [
            p["id"] for p in plans.preset_entries(PRESETS, "NL", f.get("preset") or "", "en")
        ]
        lists[fid] = {
            "entries": entries,
            "hidden_preset_ids": [i for i in presets_here if rng.random() < 0.5],
        }
    return {"values": values, "lists": lists}


@pytest.mark.parametrize("seed", range(25))
def test_property_round_trips(seed):
    rng = random.Random(seed)
    data = _random_data(rng)
    assert plans.validate_plan_data(data, CONTENT) == []
    country = rng.choice(["NL", "US", "OTHER", "CH"])
    # removing all user data yields exactly the preset view
    bare = doc({}, country=country)
    for section in bare["sections"]:
        for f in section["fields"]:
            if f["type"] == "list":
                assert all(e["origin"] == "preset" for e in f["entries"])
    # hiding then unhiding every preset is the identity on the visible entries
    hidden = doc(data, country=country)
    unhidden_data = copy.deepcopy(data)
    for block in unhidden_data["lists"].values():
        block["hidden_preset_ids"] = []
    visible_with_hidden_flag = doc(data, country=country, include_hidden=True)
    unhidden = doc(unhidden_data, country=country)
    for sec_a, sec_b in zip(
        visible_with_hidden_flag["sections"], unhidden["sections"], strict=True
    ):
        for fa, fb in zip(sec_a["fields"], sec_b["fields"], strict=True):
            if fa["type"] == "list":
                stripped = [{k: v for k, v in e.items() if k != "hidden"} for e in fa["entries"]]
                assert stripped == fb["entries"]
    # user data never carries a preset value into the document by itself
    assert json.dumps(data).count("162.400") == 0
    assert hidden["country"] == plans.normalize_country(country)
