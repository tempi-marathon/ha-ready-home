"""The shipped What's new data, the announcer and migration notes."""

from __future__ import annotations

import asyncio
import copy
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
)

from custom_components.ready_home.const import (
    DOMAIN,
    EVENT_NOTIFICATION_CREATED,
    NOTIFICATION_STORAGE_KEY,
)
from custom_components.ready_home.notification_store import get_hub
from custom_components.ready_home.whats_new import (
    DATA_KEY,
    WHATS_NEW_PATH,
    Texts,
    WhatsNewData,
    async_announce_whats_new,
    async_create_migration_note,
    decide_announcement,
    parse_whats_new,
    read_whats_new,
    release_line,
    valid_link,
)

FIXTURES = Path(__file__).parent / "fixtures" / "v0_5_0"
NOW = datetime(2026, 12, 24, 9, 0, tzinfo=UTC)


def _texts(**over: Any) -> dict[str, Any]:
    raw: dict[str, Any] = {
        "line": "0.6",
        "title": {"en": "T", "nl": "T nl"},
        "body": {"en": ["a"], "nl": ["b"]},
    }
    raw.update(over)
    return raw


# -- the shipped file ---------------------------------------------------------------------


def test_the_shipped_file_has_a_complete_0_6_entry_in_both_languages() -> None:
    data = read_whats_new()
    entry = data.entries["0.6"]
    for lang in ("en", "nl"):
        assert entry.title[lang].strip()
        assert entry.body[lang]
    # English and Dutch say the same things: same number of lines.
    assert len(entry.body["en"]) == len(entry.body["nl"])
    assert entry.link is not None and valid_link(entry.link)
    assert data.migrations == {}  # no data migration needs a note in 0.6


def test_the_shipped_file_is_plain_text_without_markup_or_pr_numbers() -> None:
    raw = json.loads(WHATS_NEW_PATH.read_text("utf-8"))
    for entry in raw["entries"]:
        lines = [*entry["title"].values()]
        lines += [text for texts in entry["body"].values() for text in texts]
        for line in lines:
            assert "<" not in line and "](" not in line and "#" not in line, line
            assert "PR " not in line


def test_parse_skips_bad_entries_but_keeps_good_ones() -> None:
    raw = {
        "entries": [
            _texts(),
            _texts(line="0.7", title={"en": "only english"}),
            _texts(line="oops"),
            "nonsense",
            _texts(line="0.8", body={"en": ["x"], "nl": []}),
        ],
        "migrations": [
            {"key": "ok", **{k: v for k, v in _texts().items() if k != "line"}},
            {"key": "Bad Key", **{k: v for k, v in _texts().items() if k != "line"}},
        ],
    }
    data = parse_whats_new(raw)
    assert list(data.entries) == ["0.6"]
    assert list(data.migrations) == ["ok"]


@pytest.mark.parametrize("raw", [None, [], "x", 3, {"entries": "no"}])
def test_parse_tolerates_garbage(raw: Any) -> None:
    assert parse_whats_new(raw) == WhatsNewData()


def test_a_corrupt_or_missing_file_is_tolerated(tmp_path: Path) -> None:
    bad = tmp_path / "w.json"
    bad.write_text("{not json")
    assert read_whats_new(bad) == WhatsNewData()
    assert read_whats_new(tmp_path / "missing.json") == WhatsNewData()


@pytest.mark.parametrize(
    "link, ok",
    [
        ("https://github.com/tempi-marathon/ha-ready-home/releases", True),
        ("docs/03-usage.md", True),
        ("http://example.com", False),
        ("javascript:alert(1)", False),
        ("data:text/html,x", False),
        ("//evil.example", False),
        ("../secret", False),
        ("", False),
        (None, False),
        ("https://exa mple.com", False),
    ],
)
def test_links_are_validated_like_open_link(link: Any, ok: bool) -> None:
    assert valid_link(link) is ok


def test_a_bad_link_is_dropped_but_the_text_stays() -> None:
    data = parse_whats_new({"entries": [_texts(link="javascript:alert(1)")]})
    assert data.entries["0.6"].link is None


# -- the decision (pure) -------------------------------------------------------------------


def _data(*lines: str) -> WhatsNewData:
    t = Texts(title={"en": "t", "nl": "t"}, body={"en": ["x"], "nl": ["x"]})
    return WhatsNewData(entries={line: t for line in lines})


@pytest.mark.parametrize(
    "version, announced, existing, lines, expected",
    [
        ("0.6.0", None, True, ("0.6",), ("announce", "0.6")),
        ("0.6.0-beta.2", None, True, ("0.6",), ("announce", "0.6")),
        ("0.6.0", "0.6", True, ("0.6",), ("none", "0.6")),  # once per line
        ("0.6.1", "0.6", True, ("0.6",), ("none", "0.6")),  # patch releases never repeat
        ("0.6.0", "0.4", True, ("0.4", "0.5", "0.6"), ("announce", "0.6")),  # latest only
        ("0.5.0", "0.6", True, ("0.5", "0.6"), ("none", "0.5")),  # downgrade
        ("0.6.0", None, False, ("0.6",), ("remember", "0.6")),  # fresh install
        ("0.7.0", "0.6", True, ("0.6",), ("missing", "0.7")),  # no entry written
        ("0.7.0", "0.6", True, ("0.6", "0.7"), ("announce", "0.7")),
        ("1.0.0", "0.9", True, ("1.0",), ("announce", "1.0")),
        ("0.10.0", "0.9", True, ("0.10",), ("announce", "0.10")),  # numeric, not text order
        ("garbage", None, True, ("0.6",), ("none", None)),
    ],
)
def test_decide_announcement(
    version: str, announced: str | None, existing: bool, lines: tuple[str, ...], expected: Any
) -> None:
    assert decide_announcement(
        version=version, announced_line=announced, existing_install=existing, data=_data(*lines)
    ) == expected


def test_release_line_ignores_suffixes() -> None:
    assert release_line("0.6.0-beta.2") == (0, 6)
    assert release_line("1.12.3") == (1, 12)
    assert release_line("x") is None
    assert release_line(None) is None


# -- real setups ---------------------------------------------------------------------------


def _entry(unique_id: str = DOMAIN, name: str = "Home", **options: Any) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title=name,
        unique_id=unique_id,
        version=1,
        minor_version=2,
        data={"name": name},
        options={"number_of_people": 2, "country": "NL", **options},
    )


async def _start(hass: HomeAssistant, entry: MockConfigEntry) -> MockConfigEntry:
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _whats_new(hass: HomeAssistant) -> list[Any]:
    hub = get_hub(hass)
    assert hub is not None
    return [n for n in hub.notifications if n.type == "whats_new"]


def _v050_entry(**over: Any) -> MockConfigEntry:
    raw = json.loads((FIXTURES / "entry.json").read_text())
    return MockConfigEntry(
        domain=raw["domain"],
        title=raw["title"],
        unique_id=raw["unique_id"],
        entry_id=raw["entry_id"],
        version=raw["version"],
        minor_version=raw["minor_version"],
        data=raw["data"],
        options={**raw["options"], **over},
    )


def _put_v050_inventory(hass_storage: dict[str, Any]) -> None:
    raw = json.loads((FIXTURES / "store.json").read_text())
    hass_storage[raw["key"]] = {
        "version": raw["version"],
        "minor_version": raw["minor_version"],
        "key": raw["key"],
        "data": copy.deepcopy(raw["data"]),
    }


@pytest.mark.usefixtures("light_setup")
async def test_an_install_upgraded_from_0_5_0_gets_exactly_one_whats_new(
    hass: HomeAssistant, hass_storage: dict[str, Any], freezer: Any
) -> None:
    freezer.move_to("2026-08-15 12:00:00+00:00")
    _put_v050_inventory(hass_storage)
    assert NOTIFICATION_STORAGE_KEY not in hass_storage
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)

    entry = await _start(hass, _v050_entry())

    (note,) = _whats_new(hass)
    assert note.id == "sys:whats_new:0.6"
    assert (note.severity, note.kind, note.source) == ("info", "one_shot", "system")
    assert note.config_entry_id is None
    assert note.params == {"line": "0.6", "version": "0.6.0"}
    assert note.expires_at is not None
    assert datetime.fromisoformat(note.expires_at) - datetime.fromisoformat(
        note.created_at
    ) == timedelta(days=90)
    assert hub_line(hass) == "0.6"
    sent = [e.data for e in events if e.data["type"] == "whats_new"]
    assert sent == [
        {
            "notification_id": "sys:whats_new:0.6",
            "type": "whats_new",
            "severity": "info",
            "config_entry_id": None,
            "household": None,
            "rev": 1,
        }
    ]

    # Another refresh, an unload/setup and a full restart do not repeat it.
    await hass.data[DOMAIN][entry.entry_id].async_refresh()
    for _ in range(2):
        assert await hass.config_entries.async_unload(entry.entry_id)
        await hass.async_block_till_done()
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    assert len(_whats_new(hass)) == 1
    assert len([e for e in events if e.data["type"] == "whats_new"]) == 1


def hub_line(hass: HomeAssistant) -> str | None:
    hub = get_hub(hass)
    return hub.announced_line if hub else None


@pytest.mark.usefixtures("light_setup")
async def test_a_brand_new_install_is_never_announced(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    entry = await _start(hass, _entry(setup_pending=True))

    assert _whats_new(hass) == []
    assert hub_line(hass) == "0.6"  # remembered silently

    # Finishing the wizard later does not announce either.
    hass.config_entries.async_update_entry(entry, options={**entry.options, "setup_pending": False})
    await hass.async_block_till_done()
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert _whats_new(hass) == []
    assert [e for e in events if e.data["type"] == "whats_new"] == []


@pytest.mark.usefixtures("light_setup")
async def test_a_pending_household_loading_first_does_not_hide_the_announcement(
    hass: HomeAssistant,
) -> None:
    """An existing install with an extra pending household is still an existing install."""
    await _start(hass, _entry("uuid-new", "New", setup_pending=True))
    assert hub_line(hass) == "0.6"
    # Simulate the existing household having been there before: fresh state, then load it.
    hass.data["ready_home_notifications"]._announced_line = None
    await _start(hass, _entry(DOMAIN, "Home"))
    assert len(_whats_new(hass)) == 1


@pytest.mark.usefixtures("light_setup")
async def test_downgrade_then_upgrade_again_does_not_repeat(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    entry = await _start(hass, _entry())
    assert len(_whats_new(hass)) == 1
    hub = get_hub(hass)
    assert hub is not None
    note = _whats_new(hass)[0]
    hub.dismiss("u1", [note.id])

    # v0.5.x never touches the file. Whole-stack restart with the file left on disk:
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    saved = hass_storage[NOTIFICATION_STORAGE_KEY]["data"]
    assert saved["meta"]["announced_line"] == "0.6"

    # An older build announces nothing (the line is not greater) ...
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert await async_announce_whats_new(hass, version="0.5.0") is False
    # ... and coming back to 0.6 does not repeat, nor bring back the dismissed one.
    assert await async_announce_whats_new(hass, version="0.6.0") is False
    assert len(_whats_new(hass)) == 1
    assert hub.effective_state("u1", _whats_new(hass)[0]) == (True, True)


@pytest.mark.usefixtures("light_setup")
async def test_beta_builds_of_one_line_announce_once(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    hub = get_hub(hass)
    assert hub is not None
    hub._notifications.clear()
    hub._announced_line = None

    assert await async_announce_whats_new(hass, version="0.6.0-beta.1", now=NOW) is True
    assert await async_announce_whats_new(hass, version="0.6.0-beta.2", now=NOW) is False
    assert await async_announce_whats_new(hass, version="0.6.0", now=NOW) is False
    (note,) = _whats_new(hass)
    assert note.params["version"] == "0.6.0-beta.1"


@pytest.mark.usefixtures("light_setup")
async def test_skipped_versions_announce_only_the_latest(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    hub = get_hub(hass)
    assert hub is not None
    hub._notifications.clear()
    hub._announced_line = "0.3"
    hass.data[DATA_KEY] = WhatsNewData(
        entries={
            line: Texts(title={"en": line, "nl": line}, body={"en": ["x"], "nl": ["x"]})
            for line in ("0.4", "0.5", "0.6", "0.7")
        }
    )

    assert await async_announce_whats_new(hass, version="0.7.0", now=NOW) is True
    assert [n.id for n in _whats_new(hass)] == ["sys:whats_new:0.7"]


@pytest.mark.usefixtures("light_setup")
async def test_a_missing_entry_logs_a_warning_and_announces_nothing(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    await _start(hass, _entry())
    hub = get_hub(hass)
    assert hub is not None

    assert await async_announce_whats_new(hass, version="0.9.0", now=NOW) is False

    assert "no What's new entry for release line 0.9" in caplog.text
    assert hub.announced_line == "0.6"
    assert len(_whats_new(hass)) == 1  # only the 0.6 one from setup


@pytest.mark.usefixtures("light_setup")
async def test_two_households_loading_together_announce_once(hass: HomeAssistant) -> None:
    entries = [_entry(DOMAIN, "Home"), _entry("uuid-cabin", "Cabin")]
    for entry in entries:
        entry.add_to_hass(hass)
    await asyncio.gather(*(hass.config_entries.async_setup(e.entry_id) for e in entries))
    await hass.async_block_till_done()

    assert len(_whats_new(hass)) == 1


@pytest.mark.usefixtures("light_setup")
async def test_a_failing_announcement_never_breaks_setup(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch
) -> None:
    def boom(*_a: Any, **_k: Any) -> None:
        raise RuntimeError("boom")

    monkeypatch.setattr("custom_components.ready_home.whats_new.decide_announcement", boom)
    entry = await _start(hass, _entry())
    assert entry.state.value == "loaded"


@pytest.mark.usefixtures("light_setup")
async def test_a_corrupt_shipped_file_never_breaks_setup(
    hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    bad = tmp_path / "whats_new.json"
    bad.write_text("{oops")
    monkeypatch.setattr("custom_components.ready_home.whats_new.WHATS_NEW_PATH", bad)
    monkeypatch.setattr(
        "custom_components.ready_home.whats_new.read_whats_new",
        lambda path=bad: read_whats_new(path),
    )
    entry = await _start(hass, _entry())
    assert entry.state.value == "loaded"
    assert _whats_new(hass) == []


# -- migration notes -----------------------------------------------------------------------


def _with_migration(hass: HomeAssistant, key: str = "data_upgraded") -> None:
    hass.data[DATA_KEY] = WhatsNewData(
        entries=read_whats_new().entries,
        migrations={
            key: Texts(
                title={"en": "Your data was upgraded", "nl": "Je gegevens zijn bijgewerkt"},
                body={"en": ["Nothing to do."], "nl": ["Je hoeft niets te doen."]},
            )
        },
    )


@pytest.mark.usefixtures("light_setup")
async def test_a_migration_note_is_created_exactly_once(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    events = async_capture_events(hass, EVENT_NOTIFICATION_CREATED)
    _with_migration(hass)

    assert await async_create_migration_note(hass, "data_upgraded", now=NOW) is True
    assert await async_create_migration_note(hass, "data_upgraded", now=NOW) is False

    hub = get_hub(hass)
    assert hub is not None
    note = hub.get("sys:migration:data_upgraded")
    assert note is not None
    assert (note.type, note.kind, note.severity, note.config_entry_id) == (
        "migration_note",
        "one_shot",
        "info",
        None,
    )
    assert note.params == {"key": "data_upgraded"}
    assert [e.data["type"] for e in events] == ["migration_note"]
    assert events[0].data["config_entry_id"] is None


@pytest.mark.usefixtures("light_setup")
async def test_a_migration_note_is_not_recreated_after_it_expired(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    _with_migration(hass)
    hub = get_hub(hass)
    assert hub is not None
    assert await async_create_migration_note(hass, "data_upgraded", now=NOW)
    assert hub.async_expire(NOW + timedelta(days=91))
    assert hub.get("sys:migration:data_upgraded") is None

    assert await async_create_migration_note(hass, "data_upgraded", now=NOW) is False
    assert hub.get("sys:migration:data_upgraded") is None


@pytest.mark.usefixtures("light_setup")
async def test_an_unknown_migration_key_creates_nothing(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    assert await async_create_migration_note(hass, "not_shipped", now=NOW) is False


@pytest.mark.usefixtures("light_setup")
async def test_concurrent_migration_notes_create_one(hass: HomeAssistant) -> None:
    await _start(hass, _entry())
    _with_migration(hass)
    results = await asyncio.gather(
        *(async_create_migration_note(hass, "data_upgraded", now=NOW) for _ in range(4))
    )
    assert results.count(True) == 1


@pytest.mark.usefixtures("light_setup")
async def test_migration_texts_reach_the_websocket_payload(hass: HomeAssistant) -> None:
    from custom_components.ready_home.notification_ws import build_list_payload

    await _start(hass, _entry())
    _with_migration(hass)
    await async_create_migration_note(hass, "data_upgraded", now=NOW)

    payload = build_list_payload(hass, get_hub(hass), "u1", None)
    (note,) = [n for n in payload["notifications"] if n["type"] == "migration_note"]
    assert note["texts"] == {
        "title": {"en": "Your data was upgraded", "nl": "Je gegevens zijn bijgewerkt"},
        "body": {"en": ["Nothing to do."], "nl": ["Je hoeft niets te doen."]},
        "link": None,
    }
    assert note["actions"] == []


@pytest.mark.usefixtures("light_setup")
async def test_a_notification_whose_text_is_gone_has_null_texts(hass: HomeAssistant) -> None:
    from custom_components.ready_home.notification_ws import build_list_payload

    await _start(hass, _entry())
    hub = get_hub(hass)
    assert hub is not None
    (note,) = _whats_new(hass)
    note.params["line"] = "0.0"  # a line this build no longer ships

    payload = build_list_payload(hass, hub, "u1", None)
    assert payload["notifications"][0]["texts"] is None

