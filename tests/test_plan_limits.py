"""Limits of the household plan data: every cap is enforced and the worst case fits the file."""

from __future__ import annotations

import copy

import pytest

from custom_components.ready_home import plans
from custom_components.ready_home.const import (
    PLAN_MAX_CHECKLIST_CUSTOM,
    PLAN_MAX_CHECKLIST_TEXT,
    PLAN_MAX_ENTRIES_PER_FIELD,
    PLAN_MAX_ENTRIES_TOTAL,
    PLAN_MAX_FILE_BYTES,
    PLAN_MAX_HIDDEN_ITEMS,
    PLAN_MAX_HIDDEN_PRESET_IDS,
    PLAN_MAX_LABEL,
    PLAN_MAX_NOTE,
    PLAN_MAX_USER_URL,
    PLAN_MAX_VALUE,
)

CONTENT = plans.shipped_content()
LIST_FIELDS = [fid for fid, f in CONTENT["fields"].items() if f["type"] == "list"]
LONG_URL = "https://example.com/" + "p" * (PLAN_MAX_USER_URL - len("https://example.com/"))


def _entry(fid: str, number: int) -> dict:
    fdef = CONTENT["fields"][fid]
    entry = {"id": f"c{number}", "label": "l" * PLAN_MAX_LABEL, "note": "n" * PLAN_MAX_NOTE}
    if fdef["item"] == "labelled_value":
        entry["value"] = "1" * (40 if fdef["value_format"] == "phone" else PLAN_MAX_VALUE)
        if fdef["value_format"] == "frequency":
            entry["value"] = "9" * 4  # the format allows no free text; keep it valid
    else:
        entry["url"] = LONG_URL
    if fdef["item"] == "service":
        entry["kind"] = "other"
    return entry


def worst_case() -> dict:
    """Every cap reached at once, with the biggest entries first."""
    values = {fid: "x" * f["max"] for fid, f in CONTENT["fields"].items() if f["type"] == "text"}
    order = sorted(LIST_FIELDS, key=lambda f: CONTENT["fields"][f]["item"] == "labelled_value")
    lists: dict = {}
    number = 0
    for fid in order:
        entries = []
        for _ in range(PLAN_MAX_ENTRIES_PER_FIELD):
            if number >= PLAN_MAX_ENTRIES_TOTAL:
                break
            number += 1
            entries.append(_entry(fid, number))
        lists[fid] = {
            "entries": entries,
            "hidden_preset_ids": [
                f"h{i:02d}_" + "x" * 34 for i in range(PLAN_MAX_HIDDEN_PRESET_IDS)
            ],
        }
    custom = {}
    for k, scope in enumerate((*plans.SCENARIO_IDS, plans.GENERIC_SCOPE)):
        custom[scope] = [
            {"id": f"c{1000 + 100 * k + i}", "text": "t" * PLAN_MAX_CHECKLIST_TEXT}
            for i in range(PLAN_MAX_CHECKLIST_CUSTOM)
        ]
    return {
        "values": values,
        "lists": lists,
        "checklist": {
            "custom": custom,
            "hidden_ids": [f"i{i:02d}_" + "x" * 34 for i in range(PLAN_MAX_HIDDEN_ITEMS)],
        },
        "updated_at": "2026-12-27T10:00:00+00:00",
    }


def test_worst_case_is_valid_and_fits_the_file_budget():
    data = worst_case()
    assert plans.validate_plan_data(data, CONTENT) == []
    entries = sum(len(b["entries"]) for b in data["lists"].values())
    assert entries == PLAN_MAX_ENTRIES_TOTAL
    # The emergency section arrives later: reserve room for 60 checked items with long ids.
    checked = {f"item_{i:02d}_" + "x" * 28: "2026-12-27T10:00:00+00:00" for i in range(60)}
    size = plans.plan_data_size({"plan": data, "emergency": {"checked": checked}, "meta": {}})
    assert size < PLAN_MAX_FILE_BYTES, f"worst case is {size} bytes"


def test_empty_data_is_valid():
    assert plans.validate_plan_data({}, CONTENT) == []
    assert plans.validate_plan_data({"values": {}, "lists": {}, "checklist": {}}, CONTENT) == []


def _bad(mutate):
    data = {"values": {}, "lists": {}, "checklist": {}}
    mutate(data)
    return plans.validate_plan_data(data, CONTENT)


@pytest.mark.parametrize(
    "mutate, field",
    [
        (lambda d: d["values"].update(pets="x" * 1001), "values.pets"),
        (lambda d: d["values"].update(medical="x" * 2001), "values.medical"),
        (lambda d: d["values"].update(radio="not a text field"), "values.radio"),
        (lambda d: d["values"].update(nope="x"), "values.nope"),
        (lambda d: d["values"].update(pets="bad\x00char"), "values.pets"),
        (lambda d: d["lists"].update(pets={"entries": []}), "lists.pets"),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "c1", "label": "x" * 61, "value": "a"}]}
            ),
            "lists.roles.c1.label",
        ),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "c1", "label": "", "value": "a"}]}
            ),
            "lists.roles.c1.label",
        ),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "c1", "label": "a", "value": "x" * 101}]}
            ),
            "lists.roles.c1.value",
        ),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "c1", "label": "a", "note": "x" * 101}]}
            ),
            "lists.roles.c1.note",
        ),
        (
            lambda d: d["lists"].update(
                household_contacts={"entries": [{"id": "c1", "label": "a", "value": "call me"}]}
            ),
            "household_contacts.c1.value",
        ),
        (
            lambda d: d["lists"].update(
                radio={"entries": [{"id": "c1", "label": "a", "value": "loud"}]}
            ),
            "radio.c1.value",
        ),
        (
            lambda d: d["lists"].update(info_links={"entries": [{"id": "c1", "label": "a"}]}),
            "info_links.c1.url",
        ),
        (
            lambda d: d["lists"].update(
                info_links={"entries": [{"id": "c1", "label": "a", "url": "javascript:alert(1)"}]}
            ),
            "info_links.c1.url",
        ),
        (
            lambda d: d["lists"].update(
                info_links={"entries": [{"id": "c1", "label": "a", "url": "http://example.com"}]}
            ),
            "info_links.c1.url",
        ),
        (
            lambda d: d["lists"].update(
                info_links={
                    "entries": [{"id": "c1", "label": "a", "url": "https://e.com/" + "p" * 200}]
                }
            ),
            "info_links.c1.url",
        ),
        (
            lambda d: d["lists"].update(
                warning_services={
                    "entries": [{"id": "c1", "label": "a", "kind": "smoke", "url": LONG_URL}]
                }
            ),
            "kind",
        ),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "x1", "label": "a", "value": "b"}]}
            ),
            "needs an id",
        ),
        (
            lambda d: d["lists"].update(
                roles={"entries": [{"id": "c1", "label": "a"}, {"id": "c1", "label": "b"}]}
            ),
            "duplicate id",
        ),
        (
            lambda d: d["lists"].update(
                roles={
                    "entries": [
                        {"id": f"c{i}", "label": "a"} for i in range(PLAN_MAX_ENTRIES_PER_FIELD + 1)
                    ]
                }
            ),
            "more than 20 entries",
        ),
        (
            lambda d: d["lists"].update(
                roles={
                    "hidden_preset_ids": [f"i{i}" for i in range(PLAN_MAX_HIDDEN_PRESET_IDS + 1)]
                }
            ),
            "hidden_preset_ids",
        ),
        (lambda d: d["lists"].update(roles={"hidden_preset_ids": ["Bad Id"]}), "hidden_preset_ids"),
        (lambda d: d["checklist"].update(custom={"tsunami": []}), "checklist.custom.tsunami"),
        (
            lambda d: d["checklist"].update(custom={"flood": [{"id": "c1", "text": "x" * 101}]}),
            "checklist.custom.flood.c1.text",
        ),
        (
            lambda d: d["checklist"].update(custom={"flood": [{"id": "c1", "text": " "}]}),
            "checklist.custom.flood.c1.text",
        ),
        (
            lambda d: d["checklist"].update(
                custom={
                    "flood": [
                        {"id": f"c{i}", "text": "a"} for i in range(PLAN_MAX_CHECKLIST_CUSTOM + 1)
                    ]
                }
            ),
            "more than 10 items",
        ),
        (
            lambda d: d["checklist"].update(
                hidden_ids=[f"i{i}" for i in range(PLAN_MAX_HIDDEN_ITEMS + 1)]
            ),
            "hidden_ids",
        ),
    ],
)
def test_every_limit_is_enforced_and_names_the_field(mutate, field):
    errors = _bad(mutate)
    assert errors, "expected an error"
    assert any(field in e for e in errors), errors


def test_total_entries_across_fields_is_capped():
    data = {"lists": {}}
    number = 0
    for fid in LIST_FIELDS:
        entries = []
        for _ in range(10):
            number += 1
            entries.append(
                {
                    "id": f"c{number}",
                    "label": "a",
                    "value": "1" if CONTENT["fields"][fid]["value_format"] != "free" else "x",
                    "url": LONG_URL,
                }
            )
        data["lists"][fid] = {"entries": entries}
    errors = plans.validate_plan_data(data, CONTENT)
    assert any(f"more than {PLAN_MAX_ENTRIES_TOTAL} entries in total" in e for e in errors)


def test_validation_does_not_modify_the_data():
    data = worst_case()
    before = copy.deepcopy(data)
    plans.validate_plan_data(data, CONTENT)
    assert data == before


def test_non_objects_are_reported_not_raised():
    assert plans.validate_plan_data([], CONTENT) == ["plan: not an object"]
    assert plans.validate_plan_data({"values": 5, "lists": 5, "checklist": 5}, CONTENT)
