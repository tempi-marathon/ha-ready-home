"""Require a "What's new" entry (en and nl) for the manifest's major.minor release line.

Enforced from release line 0.6 onwards; older lines are skipped. The entry is only REQUIRED
for a stable release. For a pre-release (beta/rc) a missing entry is allowed, but a
whats_new.json that is unreadable or malformed, or an entry that exists but is incomplete,
still fails, because that file ships to users.

Usage: check_whats_new.py <repo root> [stable|prerelease]
The second argument is the "kind" output of validate_tag.py (the release workflow passes it).
Without it the check is strict (stable).
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

FIRST_ENFORCED_LINE = (0, 6)
LANGUAGES = ("en", "nl")
VERSION_RE = re.compile(r"^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$")
WHATS_NEW = "custom_components/ready_home/whats_new.json"


def release_line(version: str) -> tuple[int, int]:
    """Return (major, minor) of a version such as 0.6.0 or 0.6.0-beta.2."""
    match = VERSION_RE.match(version)
    if match is None:
        raise ValueError(f"Cannot read a release line from version {version!r}")
    return int(match.group(1)), int(match.group(2))


def _text_ok(value: object) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _body_ok(value: object) -> bool:
    return isinstance(value, list) and bool(value) and all(_text_ok(line) for line in value)


NO_ENTRY = "has no entry for release line"


def problems_for(root: Path) -> list[str]:
    """Return the reasons the repository has no complete entry for its release line.

    A missing entry is reported with a message starting "<file> has no entry for release
    line" so callers can tell it apart from a broken file or an incomplete entry.
    """
    manifest = json.loads((root / "custom_components/ready_home/manifest.json").read_text("utf-8"))
    major, minor = release_line(manifest["version"])
    if (major, minor) < FIRST_ENFORCED_LINE:
        return []
    line = f"{major}.{minor}"
    path = root / WHATS_NEW
    try:
        data = json.loads(path.read_text("utf-8"))
    except FileNotFoundError:
        return [f"{WHATS_NEW} is missing"]
    except (OSError, ValueError) as err:
        return [f"{WHATS_NEW} cannot be read: {err}"]
    entries = data.get("entries") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        return [f"{WHATS_NEW} has no 'entries' list"]
    found = [e for e in entries if isinstance(e, dict) and e.get("line") == line]
    if not found:
        return [f"{WHATS_NEW} {NO_ENTRY} {line}"]
    entry = found[0]
    problems = []
    for field, ok in (("title", _text_ok), ("body", _body_ok)):
        block = entry.get(field)
        for lang in LANGUAGES:
            if not ok(block.get(lang) if isinstance(block, dict) else None):
                problems.append(f"entry {line} has no non-empty {field}.{lang}")
    return problems


def main(argv: list[str]) -> int:
    if len(argv) not in (2, 3) or (len(argv) == 3 and argv[2] not in ("stable", "prerelease")):
        print("usage: check_whats_new.py <repo root> [stable|prerelease]", file=sys.stderr)
        return 2
    prerelease = len(argv) == 3 and argv[2] == "prerelease"
    try:
        problems = problems_for(Path(argv[1]))
        manifest = json.loads(
            (Path(argv[1]) / "custom_components/ready_home/manifest.json").read_text("utf-8")
        )
        line = release_line(manifest["version"])
    except (OSError, ValueError, KeyError) as err:
        print(f"::error::{err}", file=sys.stderr)
        return 1
    label = f"{line[0]}.{line[1]}"
    if line < FIRST_ENFORCED_LINE:
        print(f"Release line {label}: what's new check not enforced before 0.6")
        return 0
    if prerelease and len(problems) == 1 and NO_ENTRY in problems[0]:
        print(
            f"Release line {label}: pre-release: What's new entry not enforced "
            "(required for the final release)"
        )
        return 0
    if problems:
        print(
            f"::error::Release line {label} needs a What's new entry in English and Dutch "
            f"in {WHATS_NEW} (see docs/08-releasing.md). " + "; ".join(problems),
            file=sys.stderr,
        )
        return 1
    print(f"Release line {label}: what's new entry present (en, nl)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
