"""The shipped "What's new" and migration-note texts, and the rule for announcing them.

Everything comes from ``whats_new.json`` inside the integration: no network request, no
download. The file is read-only data with an English and a Dutch text per entry.

This module has no Home Assistant imports except in ``async_load``; the parsing and the
"should this line be announced" decision are pure so they can be tested directly.

A corrupt file, or a single bad entry, never breaks setup: the bad part is skipped and a
warning is logged.
"""

from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path
from typing import TYPE_CHECKING, Any, Final

from .const import DOMAIN, NOTIFICATION_ONE_SHOT_TTL_DAYS
from .notifications import (
    ACTION_OPEN_LINK,
    KIND_ONE_SHOT,
    SEVERITY_INFO,
    SOURCE_SYSTEM,
    Notification,
)

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

LANGUAGES: Final = ("en", "nl")
TYPE_WHATS_NEW: Final = "whats_new"
TYPE_MIGRATION_NOTE: Final = "migration_note"
WHATS_NEW_PATH: Final = Path(__file__).with_name("whats_new.json")
DATA_KEY: Final = f"{DOMAIN}_whats_new"
# Same rule as the panel's ``open_link`` action: https only, or a path under the project docs.
_LINK_RE = re.compile(r"^(https://[^\s]+|[A-Za-z0-9][A-Za-z0-9_./#?=&%-]*)$")
_VERSION_RE = re.compile(r"^(\d+)\.(\d+)")
_KEY_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
MAX_LINES: Final = 8
MAX_LINE_LENGTH: Final = 300
MAX_TITLE_LENGTH: Final = 100


@dataclass(frozen=True, slots=True)
class Texts:
    """Title and body in every shipped language, plus an optional link."""

    title: dict[str, str]
    body: dict[str, list[str]]
    link: str | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": dict(self.title),
            "body": {lang: list(lines) for lang, lines in self.body.items()},
            "link": self.link,
        }


@dataclass(frozen=True, slots=True)
class WhatsNewData:
    entries: dict[str, Texts] = field(default_factory=dict)  # by "major.minor"
    migrations: dict[str, Texts] = field(default_factory=dict)  # by key


def release_line(version: str | None) -> tuple[int, int] | None:
    """(major, minor) of ``0.6.0`` or ``0.6.0-beta.2``; ``None`` if unreadable."""
    match = _VERSION_RE.match(version or "")
    return (int(match.group(1)), int(match.group(2))) if match else None


def format_line(line: tuple[int, int]) -> str:
    return f"{line[0]}.{line[1]}"


def valid_link(value: Any) -> bool:
    """A link is an https URL or a relative path; anything else is rejected."""
    if not isinstance(value, str):
        return False
    low = value.lower()
    if ":" in value and not low.startswith("https://"):
        return False  # javascript:, http:, data:, mailto: ...
    return bool(_LINK_RE.match(value)) and ".." not in value.split("/")


def _text(value: Any, limit: int) -> str | None:
    if isinstance(value, str) and value.strip() and len(value) <= limit:
        return value.strip()
    return None


def _parse_texts(raw: Any) -> Texts:
    """Parse one entry; ``ValueError`` when a language is missing or empty."""
    if not isinstance(raw, dict):
        raise ValueError("not an object")
    title_raw = raw.get("title")
    body_raw = raw.get("body")
    if not isinstance(title_raw, dict) or not isinstance(body_raw, dict):
        raise ValueError("title and body must be objects")
    title: dict[str, str] = {}
    body: dict[str, list[str]] = {}
    for lang in LANGUAGES:
        text = _text(title_raw.get(lang), MAX_TITLE_LENGTH)
        lines_raw = body_raw.get(lang)
        if text is None:
            raise ValueError(f"no title.{lang}")
        if not isinstance(lines_raw, list) or not 0 < len(lines_raw) <= MAX_LINES:
            raise ValueError(f"no body.{lang}")
        lines = [_text(line, MAX_LINE_LENGTH) for line in lines_raw]
        if any(line is None for line in lines):
            raise ValueError(f"empty or too long line in body.{lang}")
        title[lang] = text
        body[lang] = [line for line in lines if line is not None]
    link = raw.get("link")
    if link is not None and not valid_link(link):
        link = None  # a bad link never hides the text
    return Texts(title=title, body=body, link=link)


def parse_whats_new(raw: Any) -> WhatsNewData:
    """Tolerant parse of the file content; bad entries are skipped with a warning."""
    if not isinstance(raw, dict):
        _LOGGER.warning("whats_new.json is not an object; ignoring it")
        return WhatsNewData()
    entries: dict[str, Texts] = {}
    for item in raw.get("entries") if isinstance(raw.get("entries"), list) else []:
        line = release_line(item.get("line") if isinstance(item, dict) else None)
        try:
            if line is None:
                raise ValueError("bad line")
            entries[format_line(line)] = _parse_texts(item)
        except ValueError as err:
            _LOGGER.warning("Skipping a What's new entry: %s", err)
    migrations: dict[str, Texts] = {}
    for item in raw.get("migrations") if isinstance(raw.get("migrations"), list) else []:
        key = item.get("key") if isinstance(item, dict) else None
        try:
            if not isinstance(key, str) or not _KEY_RE.match(key):
                raise ValueError("bad key")
            migrations[key] = _parse_texts(item)
        except ValueError as err:
            _LOGGER.warning("Skipping a migration note: %s", err)
    return WhatsNewData(entries=entries, migrations=migrations)


def read_whats_new(path: Path = WHATS_NEW_PATH) -> WhatsNewData:
    """Blocking read of the shipped file; never raises."""
    try:
        return parse_whats_new(json.loads(path.read_text("utf-8")))
    except (OSError, ValueError) as err:
        _LOGGER.warning("Could not read the shipped What's new file: %s", err)
        return WhatsNewData()


async def async_get_whats_new(hass: HomeAssistant) -> WhatsNewData:
    """The shipped data, read once off the event loop and cached in ``hass.data``."""
    data = hass.data.get(DATA_KEY)
    if isinstance(data, WhatsNewData):
        return data
    data = await hass.async_add_executor_job(read_whats_new)
    hass.data[DATA_KEY] = data
    return data


def texts_for(note: Notification, data: WhatsNewData | None) -> Texts | None:
    """The shipped texts a ``whats_new`` / ``migration_note`` notification points at."""
    if data is None:
        return None
    if note.type == TYPE_WHATS_NEW:
        return data.entries.get(str(note.params.get("line")))
    if note.type == TYPE_MIGRATION_NOTE:
        return data.migrations.get(str(note.params.get("key")))
    return None


# -- announcing ------------------------------------------------------------


def whats_new_id(line: str) -> str:
    return f"sys:whats_new:{line}"


def migration_id(key: str) -> str:
    return f"sys:migration:{key}"


def _link_actions(texts: Texts) -> list[dict[str, Any]]:
    if texts.link is None:
        return []
    return [
        {
            "id": "more",
            "kind": ACTION_OPEN_LINK,
            "href": texts.link,
            "label_key": "notifications.action.read_more",
        }
    ]


def _one_shot(
    *, nid: str, type_: str, params: dict[str, Any], texts: Texts, now: datetime
) -> Notification:
    stamp = now.isoformat()
    return Notification(
        id=nid,
        type=type_,
        kind=KIND_ONE_SHOT,
        source=SOURCE_SYSTEM,
        severity=SEVERITY_INFO,
        created_at=stamp,
        updated_at=stamp,
        config_entry_id=None,
        rev=1,
        params=params,
        actions=_link_actions(texts),
        expires_at=(now + timedelta(days=NOTIFICATION_ONE_SHOT_TTL_DAYS)).isoformat(),
        raised_count=None,
    )


def build_whats_new(line: str, version: str, texts: Texts, now: datetime) -> Notification:
    return _one_shot(
        nid=whats_new_id(line),
        type_=TYPE_WHATS_NEW,
        params={"line": line, "version": version},
        texts=texts,
        now=now,
    )


def build_migration_note(key: str, texts: Texts, now: datetime) -> Notification:
    return _one_shot(
        nid=migration_id(key),
        type_=TYPE_MIGRATION_NOTE,
        params={"key": key},
        texts=texts,
        now=now,
    )


def decide_announcement(
    *,
    version: str,
    announced_line: str | None,
    existing_install: bool,
    data: WhatsNewData,
) -> tuple[str, str | None]:
    """What to do about the current release line.

    Returns ``(action, line)`` with action one of:

    * ``"none"``: nothing to do (same or older line already announced, unreadable version).
    * ``"remember"``: a new install; remember the line silently so it is never announced.
    * ``"announce"``: create the notification for ``line`` and remember it.
    * ``"missing"``: an existing install but the file has no entry for the line (a release
      process error); announce nothing and remember nothing.
    """
    current = release_line(version)
    if current is None:
        return "none", None
    line = format_line(current)
    previous = release_line(announced_line)
    if previous is not None and current <= previous:
        return "none", line
    if not existing_install:
        return "remember", line
    if line not in data.entries:
        return "missing", line
    return "announce", line


# -- hub integration ----------------------------------------------------------


def _fire_created(hass: HomeAssistant, note: Notification) -> None:
    from .const import EVENT_NOTIFICATION_CREATED
    from .notifications import event_payload

    hass.bus.async_fire(EVENT_NOTIFICATION_CREATED, event_payload(note, None))


def _is_existing_install(hass: HomeAssistant) -> bool:
    """True when at least one household has finished setup (a new install has none)."""
    from .const import CONF_SETUP_PENDING

    return any(
        not entry.options.get(CONF_SETUP_PENDING)
        for entry in hass.config_entries.async_entries(DOMAIN)
    )


async def async_announce_whats_new(
    hass: HomeAssistant, *, version: str | None = None, now: datetime | None = None
) -> bool:
    """Create the "What's new" notification for the running release line, at most once.

    Called after a household has loaded. Existing installs only, latest entry only, once
    per ``major.minor`` line (beta suffixes ignored); a brand-new install remembers the
    line silently. The decision and the write happen without an ``await`` in between, so
    two households loading at once cannot announce twice. Never raises.
    """
    from homeassistant.loader import async_get_integration
    from homeassistant.util import dt as dt_util

    from .notification_store import get_hub

    try:
        data = await async_get_whats_new(hass)
        if version is None:
            version = str((await async_get_integration(hass, DOMAIN)).version)
        hub = get_hub(hass)
        if hub is None:
            return False
        action, line = decide_announcement(
            version=version,
            announced_line=hub.announced_line,
            existing_install=_is_existing_install(hass),
            data=data,
        )
        if line is None or action == "none":
            return False
        if action == "missing":
            _LOGGER.warning(
                "Ready Home has no What's new entry for release line %s; "
                "nothing is announced",
                line,
            )
            return False
        if action == "remember":
            hub.set_announced_line(line)
            return False
        stamp = now or dt_util.utcnow()
        note = build_whats_new(line, version, data.entries[line], stamp)
        hub.set_announced_line(line)
        if hub.add_one_shot(note, stamp):
            _fire_created(hass, note)
            return True
    except Exception:  # noqa: BLE001 - an announcement must never break setup
        _LOGGER.exception("Could not announce what's new")
    return False


async def async_create_migration_note(
    hass: HomeAssistant, key: str, *, now: datetime | None = None
) -> bool:
    """Create the one-off system notification for migration note ``key``, exactly once.

    The key is remembered, so the note is not created again after it expired or the
    store was pruned. Returns True when a notification was created now. Never raises.
    """
    from homeassistant.util import dt as dt_util

    from .notification_store import get_hub

    try:
        data = await async_get_whats_new(hass)
        hub = get_hub(hass)
        texts = data.migrations.get(key)
        if hub is None or texts is None:
            if texts is None:
                _LOGGER.warning("No shipped migration note for key %r", key)
            return False
        if hub.has_one_shot_key(key) or hub.get(migration_id(key)) is not None:
            return False
        stamp = now or dt_util.utcnow()
        note = build_migration_note(key, texts, stamp)
        hub.remember_one_shot_key(key)
        if hub.add_one_shot(note, stamp):
            _fire_created(hass, note)
            return True
    except Exception:  # noqa: BLE001
        _LOGGER.exception("Could not create the migration note %r", key)
    return False
