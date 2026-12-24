"""The repository's whats_new.json must be well-formed, and complete for its line if present.

The committed manifest holds the base version without a beta/rc suffix, so bumping it to 0.6.0
before the 0.6 entry is written must not break the normal suite (the entry is written later,
with the notifications work). This test therefore runs the check in pre-release mode: a missing
entry is allowed, a broken file or an incomplete entry is not. The hard requirement for final
releases lives in the release workflow, which runs the strict check on the tag's kind.
"""

from pathlib import Path

from scripts.release.check_whats_new import main

REPO = Path(__file__).parents[1]


def test_repository_whats_new_file_is_sound(capsys):
    assert main(["check", str(REPO), "prerelease"]) == 0, capsys.readouterr().err
