"""Pure plan engine: shipped content, country presets, household data and the plan document.

No Home Assistant imports. Three layers are merged here and nowhere else:

* **content** (``plan_content.json``): what a plan contains (sections, fields, guidance,
  "do now" items), in English and Dutch;
* **presets** (``plan_presets.json``): verified starting values per country, each with a
  source and an access date. A country without presets, and ``OTHER``, has none: nothing is
  ever guessed or taken from another country;
* **household data**: only what the household typed or hid. Preset values are never copied
  into it, so a corrected preset reaches every household.

``build_document`` returns one ordered, language-resolved, origin-tagged document. The Plans
page renders it now and a later PDF export renders the same document.
"""

from __future__ import annotations

import json
import re
from collections.abc import Mapping
from datetime import date
from functools import lru_cache
from pathlib import Path
from typing import Any, Final
from urllib.parse import urlsplit

from .const import (
    PLAN_CONTENT_FORMAT,
    PLAN_MAX_CHECKLIST_CUSTOM,
    PLAN_MAX_CHECKLIST_TEXT,
    PLAN_MAX_ENTRIES_PER_FIELD,
    PLAN_MAX_ENTRIES_TOTAL,
    PLAN_MAX_HIDDEN_ITEMS,
    PLAN_MAX_HIDDEN_PRESET_IDS,
    PLAN_MAX_LABEL,
    PLAN_MAX_NOTE,
    PLAN_MAX_TEXT,
    PLAN_MAX_TEXT_PRIVATE,
    PLAN_MAX_URL,
    PLAN_MAX_USER_URL,
    PLAN_MAX_VALUE,
    PLAN_PRESETS_FORMAT,
)
from .countries import COUNTRIES, OTHER, normalize_country

LANGUAGES: Final = ("en", "nl")
DEFAULT_LANGUAGE: Final = "en"

HOUSEHOLD_PLAN: Final = "household"
SCENARIO_IDS: Final = (
    "flood",
    "fire",
    "power_outage",
    "earthquake",
    "heatwave",
    "winter_storm",
)
# Scope of checklist items that belong to every emergency.
GENERIC_SCOPE: Final = "*"

PRESET_FIELDS: Final = ("emergency_numbers", "warning_services", "radio", "info_links")
# Value format of the entries of each preset list.
PRESET_FORMATS: Final[dict[str, str | None]] = {
    "emergency_numbers": "phone",
    "radio": "frequency",
    "warning_services": None,
    "info_links": None,
}
WARNING_KINDS: Final = ("cell_broadcast", "app", "website", "siren", "radio", "other")
ITEM_KINDS: Final = ("labelled_value", "service", "link")
VALUE_FORMATS: Final = ("phone", "frequency", "free")

_ID_RE: Final = re.compile(r"^[a-z][a-z0-9_]{0,39}$")
_USER_ID_RE: Final = re.compile(r"^c[0-9]{1,6}$")
_PHONE_RE: Final = re.compile(r"^[0-9+()\-.#* ]{1,40}$")
_NUMBER: Final = r"\d{1,4}(?:[.,]\d{1,3})?"
_FREQUENCY_RE: Final = re.compile(
    rf"^{_NUMBER}(?:\s*(?:MHz|kHz|FM|AM))*(?:\s*[,;/]\s*{_NUMBER}(?:\s*(?:MHz|kHz|FM|AM))*)*$",
    re.IGNORECASE,
)
_CONTROL_RE: Final = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")
_PACKAGE_DIR: Final = Path(__file__).parent


class PlanDataError(ValueError):
    """Shipped plan data is malformed."""


class UnsupportedFormatError(PlanDataError):
    """The data file was written for a newer format than this version understands."""


# -- small validators ---------------------------------------------------------------


def validate_url(value: Any, *, max_length: int = PLAN_MAX_URL) -> str | None:
    """None when ``value`` is an https URL with a host, else a short reason."""
    if not isinstance(value, str) or not value:
        return "must be a text"
    if len(value) > max_length:
        return f"is longer than {max_length} characters"
    if _CONTROL_RE.search(value) or any(c.isspace() for c in value) or "\\" in value:
        return "contains spaces or control characters"
    try:
        parts = urlsplit(value)
    except ValueError:
        return "is not a valid address"
    if parts.scheme != "https":
        return "must start with https://"
    if not parts.hostname or parts.username or parts.password:
        return "needs a host and no credentials"
    return None


def validate_value(value_format: str, value: Any) -> str | None:
    """None when ``value`` fits ``value_format`` (``phone``, ``frequency`` or ``free``).

    An empty string is valid for every format (an unset value); callers decide whether a
    value is required.
    """
    if not isinstance(value, str):
        return "must be a text"
    if value == "":
        return None
    if len(value) > PLAN_MAX_VALUE or _CONTROL_RE.search(value) or "\n" in value:
        return f"must be one line of at most {PLAN_MAX_VALUE} characters"
    if value_format == "phone":
        if not _PHONE_RE.match(value) or not any(c.isdigit() for c in value):
            return "may only contain digits, spaces and + ( ) - . # *"
    elif value_format == "frequency":
        if not _FREQUENCY_RE.match(value.strip()):
            return "must be numbers such as 94.5 MHz, separated by commas"
    elif value_format != "free":
        return "has an unknown format"
    return None


def _is_iso_date(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True


def _bilingual(value: Any, path: str, errors: list[str], *, lines: bool = False) -> None:
    """Record an error unless ``value`` has non-empty text for exactly en and nl."""
    if not isinstance(value, dict) or set(value) != set(LANGUAGES):
        errors.append(f"{path}: needs exactly the keys en and nl")
        return
    for lang in LANGUAGES:
        item = value[lang]
        if lines:
            ok = (
                isinstance(item, list)
                and item
                and all(isinstance(x, str) and x.strip() for x in item)
            )
        else:
            ok = isinstance(item, str) and item.strip()
        if not ok:
            errors.append(f"{path}.{lang}: must not be empty")
        elif not lines and _CONTROL_RE.search(item):
            errors.append(f"{path}.{lang}: contains control characters")


# -- shipped content ----------------------------------------------------------------


def validate_content(raw: Any) -> list[str]:
    """Problems found in a content file (empty list when it is valid)."""
    errors: list[str] = []
    if not isinstance(raw, dict):
        return ["content: not an object"]
    if raw.get("format") != PLAN_CONTENT_FORMAT:
        errors.append(f"format: expected {PLAN_CONTENT_FORMAT}")
    if not isinstance(raw.get("data_version"), str) or not raw["data_version"]:
        errors.append("data_version: missing")
    _bilingual(raw.get("disclaimer"), "disclaimer", errors)
    _bilingual(raw.get("privacy_note"), "privacy_note", errors)

    fields = raw.get("fields")
    if not isinstance(fields, dict) or not fields:
        return [*errors, "fields: missing"]
    for fid, fdef in fields.items():
        path = f"fields.{fid}"
        if not _ID_RE.match(fid):
            errors.append(f"{path}: bad id")
        if not isinstance(fdef, dict):
            errors.append(f"{path}: not an object")
            continue
        _bilingual(fdef.get("label"), f"{path}.label", errors)
        _bilingual(fdef.get("hint"), f"{path}.hint", errors)
        if fdef.get("type") == "text":
            limit = PLAN_MAX_TEXT_PRIVATE if fdef.get("private") else PLAN_MAX_TEXT
            if fdef.get("max") != limit:
                errors.append(f"{path}.max: expected {limit}")
        elif fdef.get("type") == "list":
            if fdef.get("item") not in ITEM_KINDS:
                errors.append(f"{path}.item: unknown kind")
            if fdef.get("value_format") not in VALUE_FORMATS:
                errors.append(f"{path}.value_format: unknown")
            preset = fdef.get("preset")
            if preset is not None and preset not in PRESET_FIELDS:
                errors.append(f"{path}.preset: unknown preset list")
            elif preset and PRESET_FORMATS[preset] not in (None, fdef.get("value_format")):
                errors.append(f"{path}.value_format: must be {PRESET_FORMATS[preset]}")
        else:
            errors.append(f"{path}.type: must be text or list")

    plans = raw.get("plans")
    if not isinstance(plans, list) or not plans:
        return [*errors, "plans: missing"]
    expected = (HOUSEHOLD_PLAN, *SCENARIO_IDS)
    if [p.get("id") for p in plans if isinstance(p, dict)] != list(expected):
        errors.append(f"plans: ids must be exactly {list(expected)} in this order")
    seen_ids: set[str] = set()
    used_fields: set[str] = set()
    for plan in plans:
        if not isinstance(plan, dict):
            errors.append("plans: entry is not an object")
            continue
        pid = str(plan.get("id"))
        path = f"plans.{pid}"
        _register_id(pid, seen_ids, path, errors)
        _bilingual(plan.get("title"), f"{path}.title", errors)
        is_household = pid == HOUSEHOLD_PLAN
        if plan.get("kind") != ("household" if is_household else "scenario"):
            errors.append(f"{path}.kind: wrong kind")
        if is_household:
            _bilingual(plan.get("intro"), f"{path}.intro", errors, lines=True)
        else:
            if not isinstance(plan.get("icon"), str) or not plan["icon"]:
                errors.append(f"{path}.icon: missing")
            guidance = plan.get("guidance")
            if not isinstance(guidance, dict) or set(guidance) != {"before", "during", "after"}:
                errors.append(f"{path}.guidance: needs before, during and after")
            else:
                for phase, value in guidance.items():
                    _bilingual(value, f"{path}.guidance.{phase}", errors, lines=True)
        for section in plan.get("sections", []):
            spath = f"{path}.sections.{section.get('id')}"
            _register_id(str(section.get("id")), seen_ids, spath, errors)
            _bilingual(section.get("title"), f"{spath}.title", errors)
            for fid in section.get("fields", []):
                if fid not in fields:
                    errors.append(f"{spath}: unknown field {fid}")
                elif fid in used_fields:
                    errors.append(f"{spath}: field {fid} used twice")
                used_fields.add(fid)
        checklist = plan.get("checklist", [])
        if len(checklist) < (5 if not is_household else 3):
            errors.append(f"{path}.checklist: too few items")
        for item in checklist:
            ipath = f"{path}.checklist.{item.get('id')}"
            _register_id(str(item.get("id")), seen_ids, ipath, errors)
            _bilingual(item.get("text"), f"{ipath}.text", errors)
            text = item.get("text")
            if isinstance(text, dict) and any(
                isinstance(v, str) and len(v) > PLAN_MAX_CHECKLIST_TEXT for v in text.values()
            ):
                errors.append(f"{ipath}.text: longer than {PLAN_MAX_CHECKLIST_TEXT}")
    for fid in fields:
        if fid not in used_fields:
            errors.append(f"fields.{fid}: not used by any plan section")
    return errors


def _register_id(value: str, seen: set[str], path: str, errors: list[str]) -> None:
    if not _ID_RE.match(value):
        errors.append(f"{path}: bad id")
    elif value in seen:
        errors.append(f"{path}: duplicate id")
    seen.add(value)


def load_content(raw: Any) -> dict[str, Any]:
    """Validated content. Raises ``UnsupportedFormatError`` for a newer format."""
    fmt = raw.get("format") if isinstance(raw, dict) else None
    if isinstance(fmt, int) and fmt > PLAN_CONTENT_FORMAT:
        raise UnsupportedFormatError("plan content is newer than this version")
    errors = validate_content(raw)
    if errors:
        raise PlanDataError("; ".join(errors[:10]))
    return raw  # type: ignore[no-any-return]


# -- shipped presets ----------------------------------------------------------------


def validate_presets(raw: Any) -> list[str]:
    """Problems found in a presets file (empty list when it is valid)."""
    errors: list[str] = []
    if not isinstance(raw, dict):
        return ["presets: not an object"]
    if raw.get("format") != PLAN_PRESETS_FORMAT:
        errors.append(f"format: expected {PLAN_PRESETS_FORMAT}")
    if not isinstance(raw.get("data_version"), str) or not raw["data_version"]:
        errors.append("data_version: missing")
    sources = raw.get("sources")
    if not isinstance(sources, dict) or not sources:
        return [*errors, "sources: missing"]
    for sid, source in sources.items():
        path = f"sources.{sid}"
        if not _ID_RE.match(sid):
            errors.append(f"{path}: bad id")
        if not isinstance(source, dict):
            errors.append(f"{path}: not an object")
            continue
        if not isinstance(source.get("title"), str) or not source["title"].strip():
            errors.append(f"{path}.title: missing")
        problem = validate_url(source.get("url"))
        if problem:
            errors.append(f"{path}.url: {problem}")
        if not _is_iso_date(source.get("accessed")):
            errors.append(f"{path}.accessed: needs an ISO date")
    countries = raw.get("countries")
    if not isinstance(countries, dict):
        return [*errors, "countries: missing"]
    allowed = {code for code in COUNTRIES if code != OTHER}
    seen_ids: set[str] = set()
    for code, block in countries.items():
        path = f"countries.{code}"
        if code not in allowed:
            errors.append(f"{path}: not a supported country code (or OTHER, which has none)")
            continue
        if not isinstance(block, dict):
            errors.append(f"{path}: not an object")
            continue
        if not _is_iso_date(block.get("checked")):
            errors.append(f"{path}.checked: needs an ISO date")
        for name in block:
            if name != "checked" and name not in PRESET_FIELDS:
                errors.append(f"{path}.{name}: unknown preset list")
        for name in PRESET_FIELDS:
            entries = block.get(name, [])
            if not isinstance(entries, list):
                errors.append(f"{path}.{name}: not a list")
                continue
            for entry in entries:
                _validate_preset_entry(entry, name, f"{path}.{name}", sources, seen_ids, errors)
    return errors


def _validate_preset_entry(
    entry: Any,
    name: str,
    path: str,
    sources: Mapping[str, Any],
    seen_ids: set[str],
    errors: list[str],
) -> None:
    if not isinstance(entry, dict):
        errors.append(f"{path}: entry is not an object")
        return
    eid = str(entry.get("id"))
    path = f"{path}.{eid}"
    _register_id(eid, seen_ids, path, errors)
    _bilingual(entry.get("label"), f"{path}.label", errors)
    if entry.get("source") not in sources:
        errors.append(f"{path}.source: must name a registered source")
    if "note" in entry:
        _bilingual(entry["note"], f"{path}.note", errors)
    url = entry.get("url")
    if url is not None:
        problem = validate_url(url)
        if problem:
            errors.append(f"{path}.url: {problem}")
    value_format = PRESET_FORMATS[name]
    if value_format is not None:
        value = entry.get("value")
        problem = validate_value(value_format, value)
        if problem:
            errors.append(f"{path}.value: {problem}")
        elif value == "" and ("note" not in entry or url is None):
            # A pointer ("look it up here") has no value but must say what it points to.
            errors.append(f"{path}: an empty value needs a note and a link")
    elif "value" in entry:
        errors.append(f"{path}: this list has no value")
    if name == "warning_services":
        if entry.get("kind") not in WARNING_KINDS:
            errors.append(f"{path}.kind: unknown kind")
        if url is None:
            errors.append(f"{path}.url: required")
    if name == "info_links" and url is None:
        errors.append(f"{path}.url: required")


def load_presets(raw: Any) -> dict[str, Any]:
    """Validated presets. Raises ``UnsupportedFormatError`` for a newer format."""
    fmt = raw.get("format") if isinstance(raw, dict) else None
    if isinstance(fmt, int) and fmt > PLAN_PRESETS_FORMAT:
        raise UnsupportedFormatError("plan presets are newer than this version")
    errors = validate_presets(raw)
    if errors:
        raise PlanDataError("; ".join(errors[:10]))
    return raw  # type: ignore[no-any-return]


def read_json(path: Path) -> Any:
    """Read a JSON file (blocking: call from an executor inside Home Assistant)."""
    return json.loads(path.read_text(encoding="utf-8"))


@lru_cache(maxsize=1)
def shipped_content() -> dict[str, Any]:
    """The content file shipped with the integration, validated and cached."""
    return load_content(read_json(_PACKAGE_DIR / "plan_content.json"))


@lru_cache(maxsize=1)
def shipped_presets() -> dict[str, Any]:
    """The presets file shipped with the integration, validated and cached."""
    return load_presets(read_json(_PACKAGE_DIR / "plan_presets.json"))


def preset_tuples(presets: Mapping[str, Any]) -> list[list[str]]:
    """Every shipped preset value as ``[country, list, id, value, source]``, sorted.

    The approved snapshot test compares this with a reviewed fixture, so a value can only
    change by editing two files on purpose.
    """
    rows: list[list[str]] = []
    for code, block in presets["countries"].items():
        for name in PRESET_FIELDS:
            for entry in block.get(name, []):
                value = entry.get("value", entry.get("url", ""))
                rows.append([code, name, entry["id"], str(value), entry["source"]])
    return sorted(rows)


# -- language and merging -----------------------------------------------------------


def resolve_language(language: Any) -> str:
    """``en`` or ``nl``; anything else (or a region suffix) falls back sensibly."""
    if isinstance(language, str):
        short = language.lower().split("-")[0].split("_")[0]
        if short in LANGUAGES:
            return short
    return DEFAULT_LANGUAGE


def _text(value: Any, lang: str) -> str:
    if isinstance(value, dict):
        return str(value.get(lang) or value.get(DEFAULT_LANGUAGE) or "")
    return str(value) if isinstance(value, str) else ""


def _lines(value: Any, lang: str) -> list[str]:
    if isinstance(value, dict):
        picked = value.get(lang) or value.get(DEFAULT_LANGUAGE) or []
        return [str(line) for line in picked]
    return []


def preset_entries(
    presets: Mapping[str, Any], country: Any, name: str, lang: str
) -> list[dict[str, Any]]:
    """Preset entries of one list for a country, normalised. Empty for an unknown country."""
    code = normalize_country(country)
    if code == OTHER or name not in PRESET_FIELDS:
        return []
    block = presets.get("countries", {}).get(code)
    if not isinstance(block, dict):
        return []
    sources = presets.get("sources", {})
    out: list[dict[str, Any]] = []
    for entry in block.get(name, []):
        item: dict[str, Any] = {
            "id": entry["id"],
            "label": _text(entry.get("label"), lang),
            "origin": "preset",
        }
        if entry.get("value"):
            item["value"] = entry["value"]
        if "note" in entry:
            item["note"] = _text(entry["note"], lang)
        if entry.get("url"):
            item["url"] = entry["url"]
        if entry.get("kind"):
            item["kind"] = entry["kind"]
        source = sources.get(entry.get("source"), {})
        item["source"] = {
            "id": entry.get("source"),
            "title": source.get("title", ""),
            "url": source.get("url", ""),
            "accessed": source.get("accessed", ""),
        }
        out.append(item)
    return out


def _list_data(data: Mapping[str, Any], field_id: str) -> tuple[list[dict[str, Any]], set[str]]:
    lists = data.get("lists") if isinstance(data, Mapping) else None
    block = lists.get(field_id) if isinstance(lists, Mapping) else None
    if not isinstance(block, Mapping):
        return [], set()
    raw_entries = block.get("entries")
    entries = (
        [e for e in raw_entries if isinstance(e, Mapping)] if isinstance(raw_entries, list) else []
    )
    raw_hidden = block.get("hidden_preset_ids")
    hidden = (
        {h for h in raw_hidden if isinstance(h, str)} if isinstance(raw_hidden, list) else set()
    )
    return [dict(e) for e in entries], hidden


def merge_list(
    field_def: Mapping[str, Any],
    field_id: str,
    presets: Mapping[str, Any],
    country: Any,
    data: Mapping[str, Any],
    lang: str,
    *,
    include_hidden: bool = False,
) -> list[dict[str, Any]]:
    """The entries a household sees for a list field: presets, minus hidden, plus its own."""
    entries, hidden = _list_data(data, field_id)
    result: list[dict[str, Any]] = []
    preset_name = field_def.get("preset")
    if preset_name:
        for entry in preset_entries(presets, country, preset_name, lang):
            if entry["id"] in hidden:
                if not include_hidden:
                    continue
                entry = {**entry, "hidden": True}
            result.append(entry)
    for entry in entries:
        item = {
            "id": str(entry.get("id", "")),
            "label": str(entry.get("label", "")),
            "origin": "user",
        }
        for key in ("value", "note", "url", "kind"):
            if entry.get(key):
                item[key] = entry[key]
        result.append(item)
    return result


def _custom_checklist(data: Mapping[str, Any], scope: str) -> list[dict[str, Any]]:
    block = data.get("checklist") if isinstance(data, Mapping) else None
    custom = block.get("custom") if isinstance(block, Mapping) else None
    items = custom.get(scope) if isinstance(custom, Mapping) else None
    if not isinstance(items, list):
        return []
    return [i for i in items if isinstance(i, Mapping) and isinstance(i.get("id"), str)]


def _hidden_checklist_ids(data: Mapping[str, Any]) -> set[str]:
    block = data.get("checklist") if isinstance(data, Mapping) else None
    hidden = block.get("hidden_ids") if isinstance(block, Mapping) else None
    return {h for h in hidden if isinstance(h, str)} if isinstance(hidden, list) else set()


def _plan(content: Mapping[str, Any], plan_id: str) -> Mapping[str, Any]:
    for plan in content["plans"]:
        if plan["id"] == plan_id:
            return plan  # type: ignore[no-any-return]
    raise KeyError(plan_id)


def resolve_checklist(
    content: Mapping[str, Any],
    data: Mapping[str, Any],
    scenario: str | None,
    language: Any,
    *,
    include_hidden: bool = False,
) -> list[dict[str, Any]]:
    """The "do now" list: scenario items, the household's own for it, then generic ones.

    Generic items (and the household's own generic ones) follow every scenario, and are the
    whole list when ``scenario`` is ``None``. Hidden shipped items are left out unless
    ``include_hidden``.
    """
    lang = resolve_language(language)
    hidden = _hidden_checklist_ids(data)
    out: list[dict[str, Any]] = []

    def add_shipped(plan_id: str, scope: str) -> None:
        for item in _plan(content, plan_id).get("checklist", []):
            is_hidden = item["id"] in hidden
            if is_hidden and not include_hidden:
                continue
            entry = {
                "id": item["id"],
                "text": _text(item["text"], lang),
                "origin": "shipped",
                "scope": scope,
            }
            if is_hidden:
                entry["hidden"] = True
            out.append(entry)

    def add_custom(scope: str) -> None:
        for item in _custom_checklist(data, scope):
            out.append(
                {
                    "id": item["id"],
                    "text": str(item.get("text", "")),
                    "origin": "user",
                    "scope": scope,
                }
            )

    if scenario in SCENARIO_IDS:
        add_shipped(scenario, scenario)  # type: ignore[arg-type]
        add_custom(scenario)  # type: ignore[arg-type]
    add_shipped(HOUSEHOLD_PLAN, GENERIC_SCOPE)
    add_custom(GENERIC_SCOPE)
    return out


def _text_value(data: Mapping[str, Any], field_id: str) -> str:
    values = data.get("values") if isinstance(data, Mapping) else None
    value = values.get(field_id) if isinstance(values, Mapping) else None
    return value if isinstance(value, str) else ""


def _document_field(
    content: Mapping[str, Any],
    field_id: str,
    presets: Mapping[str, Any],
    country: Any,
    data: Mapping[str, Any],
    lang: str,
    include_hidden: bool,
) -> dict[str, Any]:
    fdef = content["fields"][field_id]
    base: dict[str, Any] = {
        "id": field_id,
        "label": _text(fdef["label"], lang),
        "hint": _text(fdef["hint"], lang),
        "type": fdef["type"],
        "private": bool(fdef.get("private")),
    }
    if fdef["type"] == "text":
        value = _text_value(data, field_id)
        return {**base, "value": value, "origin": "user" if value else "empty", "max": fdef["max"]}
    entries = merge_list(
        fdef, field_id, presets, country, data, lang, include_hidden=include_hidden
    )
    visible = [e for e in entries if not e.get("hidden")]
    _, hidden_ids = _list_data(data, field_id)
    hidden_count = sum(
        1
        for e in preset_entries(presets, country, fdef.get("preset") or "", lang)
        if e["id"] in hidden_ids
    )
    return {
        **base,
        "item": fdef["item"],
        "value_format": fdef["value_format"],
        "has_preset": bool(fdef.get("preset")),
        "entries": entries,
        "empty": not visible,
        "hidden_count": hidden_count,
    }


def build_document(
    content: Mapping[str, Any],
    presets: Mapping[str, Any],
    data: Mapping[str, Any],
    *,
    plan_id: str,
    country: Any,
    language: Any,
    include_hidden: bool = False,
) -> dict[str, Any]:
    """The merged, ordered, language-resolved document of one plan.

    ``data`` is the household's ``plan`` section (``values``, ``lists``, ``checklist``);
    an empty mapping is a household that has not edited anything. Raises ``KeyError`` for an
    unknown ``plan_id``.
    """
    lang = resolve_language(language)
    plan = _plan(content, plan_id)
    code = normalize_country(country)
    block = presets.get("countries", {}).get(code) if code != OTHER else None
    doc: dict[str, Any] = {
        "plan": plan_id,
        "kind": plan["kind"],
        "title": _text(plan["title"], lang),
        "language": lang,
        "country": code,
        "content_version": content["data_version"],
        "preset_version": presets.get("data_version"),
        "preset_checked": block.get("checked") if isinstance(block, dict) else None,
        "disclaimer": _text(content["disclaimer"], lang),
        "privacy_note": _text(content["privacy_note"], lang),
    }
    if plan["kind"] == "household":
        doc["intro"] = _lines(plan["intro"], lang)
    else:
        doc["icon"] = plan["icon"]
        doc["guidance"] = {phase: _lines(value, lang) for phase, value in plan["guidance"].items()}
    doc["sections"] = [
        {
            "id": section["id"],
            "title": _text(section["title"], lang),
            "fields": [
                _document_field(content, fid, presets, country, data, lang, include_hidden)
                for fid in section["fields"]
            ],
        }
        for section in plan["sections"]
    ]
    scenario = plan_id if plan_id in SCENARIO_IDS else None
    doc["checklist"] = resolve_checklist(
        content, data, scenario, lang, include_hidden=include_hidden
    )
    return doc


def plan_progress(
    content: Mapping[str, Any],
    presets: Mapping[str, Any],
    data: Mapping[str, Any],
    *,
    plan_id: str,
    country: Any,
) -> tuple[int, int]:
    """``(filled, total)`` fields of a plan; a list counts as filled when it shows an entry."""
    plan = _plan(content, plan_id)
    filled = total = 0
    for section in plan["sections"]:
        for fid in section["fields"]:
            total += 1
            field = _document_field(content, fid, presets, country, data, DEFAULT_LANGUAGE, False)
            if field["type"] == "text":
                filled += bool(field["value"])
            else:
                filled += not field["empty"]
    return filled, total


# -- household data: limits ---------------------------------------------------------


def _single_line(value: Any, limit: int, path: str, errors: list[str]) -> None:
    if not isinstance(value, str) or not value.strip():
        errors.append(f"{path}: must not be empty")
    elif len(value) > limit or _CONTROL_RE.search(value) or "\n" in value:
        errors.append(f"{path}: must be one line of at most {limit} characters")


def validate_plan_data(data: Any, content: Mapping[str, Any]) -> list[str]:
    """Problems with a household's ``plan`` section against the shipped field definitions.

    Used for every write: unknown fields, over-long values, too many entries and non-https
    links are all reported with the field named.
    """
    errors: list[str] = []
    if not isinstance(data, Mapping):
        return ["plan: not an object"]
    fields = content["fields"]

    values = data.get("values", {})
    if not isinstance(values, Mapping):
        errors.append("values: not an object")
        values = {}
    for fid, value in values.items():
        fdef = fields.get(fid)
        if not fdef or fdef["type"] != "text":
            errors.append(f"values.{fid}: not a text field")
        elif not isinstance(value, str) or len(value) > fdef["max"] or _CONTROL_RE.search(value):
            errors.append(f"values.{fid}: must be text of at most {fdef['max']} characters")

    lists = data.get("lists", {})
    if not isinstance(lists, Mapping):
        errors.append("lists: not an object")
        lists = {}
    total = 0
    seen: set[str] = set()
    for fid, block in lists.items():
        fdef = fields.get(fid)
        path = f"lists.{fid}"
        if not fdef or fdef["type"] != "list" or not isinstance(block, Mapping):
            errors.append(f"{path}: not a list field")
            continue
        entries = block.get("entries", [])
        if not isinstance(entries, list):
            errors.append(f"{path}.entries: not a list")
            continue
        if len(entries) > PLAN_MAX_ENTRIES_PER_FIELD:
            errors.append(f"{path}: more than {PLAN_MAX_ENTRIES_PER_FIELD} entries")
        total += len(entries)
        for entry in entries:
            _validate_entry(entry, fdef, path, seen, errors)
        hidden = block.get("hidden_preset_ids", [])
        if not isinstance(hidden, list) or not all(
            isinstance(h, str) and _ID_RE.match(h) for h in hidden
        ):
            errors.append(f"{path}.hidden_preset_ids: must be a list of ids")
        elif len(hidden) > PLAN_MAX_HIDDEN_PRESET_IDS:
            errors.append(f"{path}.hidden_preset_ids: more than {PLAN_MAX_HIDDEN_PRESET_IDS}")
    if total > PLAN_MAX_ENTRIES_TOTAL:
        errors.append(f"lists: more than {PLAN_MAX_ENTRIES_TOTAL} entries in total")

    checklist = data.get("checklist", {})
    if not isinstance(checklist, Mapping):
        return [*errors, "checklist: not an object"]
    custom = checklist.get("custom", {})
    if not isinstance(custom, Mapping):
        errors.append("checklist.custom: not an object")
        custom = {}
    for scope, items in custom.items():
        path = f"checklist.custom.{scope}"
        if scope not in (*SCENARIO_IDS, GENERIC_SCOPE) or not isinstance(items, list):
            errors.append(f"{path}: unknown scope")
            continue
        if len(items) > PLAN_MAX_CHECKLIST_CUSTOM:
            errors.append(f"{path}: more than {PLAN_MAX_CHECKLIST_CUSTOM} items")
        for item in items:
            if not isinstance(item, Mapping) or not _USER_ID_RE.match(str(item.get("id", ""))):
                errors.append(f"{path}: item needs an id like c1")
                continue
            if item["id"] in seen:
                errors.append(f"{path}.{item['id']}: duplicate id")
            seen.add(item["id"])
            _single_line(
                item.get("text"), PLAN_MAX_CHECKLIST_TEXT, f"{path}.{item['id']}.text", errors
            )
    hidden_ids = checklist.get("hidden_ids", [])
    if not isinstance(hidden_ids, list) or not all(
        isinstance(h, str) and _ID_RE.match(h) for h in hidden_ids
    ):
        errors.append("checklist.hidden_ids: must be a list of ids")
    elif len(hidden_ids) > PLAN_MAX_HIDDEN_ITEMS:
        errors.append(f"checklist.hidden_ids: more than {PLAN_MAX_HIDDEN_ITEMS}")
    return errors


def _validate_entry(
    entry: Any, fdef: Mapping[str, Any], path: str, seen: set[str], errors: list[str]
) -> None:
    if not isinstance(entry, Mapping) or not _USER_ID_RE.match(str(entry.get("id", ""))):
        errors.append(f"{path}: entry needs an id like c1")
        return
    epath = f"{path}.{entry['id']}"
    if entry["id"] in seen:
        errors.append(f"{epath}: duplicate id")
    seen.add(entry["id"])
    _single_line(entry.get("label"), PLAN_MAX_LABEL, f"{epath}.label", errors)
    kind = fdef["item"]
    if kind == "labelled_value":
        problem = validate_value(fdef["value_format"], entry.get("value", ""))
        if problem:
            errors.append(f"{epath}.value: {problem}")
    elif entry.get("value"):
        errors.append(f"{epath}.value: this field has no value")
    if "note" in entry and entry["note"] not in ("", None):
        note = entry["note"]
        if not isinstance(note, str) or len(note) > PLAN_MAX_NOTE or _CONTROL_RE.search(note):
            errors.append(f"{epath}.note: at most {PLAN_MAX_NOTE} characters")
    url = entry.get("url")
    if kind == "link" and not url:
        errors.append(f"{epath}.url: required")
    if url:
        problem = validate_url(url, max_length=PLAN_MAX_USER_URL)
        if problem:
            errors.append(f"{epath}.url: {problem}")
    if entry.get("kind") and entry["kind"] not in WARNING_KINDS:
        errors.append(f"{epath}.kind: unknown kind")


def plan_data_size(data: Any) -> int:
    """Bytes of ``data`` as Home Assistant writes storage (indented JSON, UTF-8)."""
    return len(json.dumps(data, indent=2, ensure_ascii=False).encode("utf-8"))
