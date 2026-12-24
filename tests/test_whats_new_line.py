"""The repository's own release line must have a What's new entry (from line 0.6)."""

from pathlib import Path

from scripts.release.check_whats_new import main

REPO = Path(__file__).parents[1]


def test_repository_has_whats_new_entry_for_its_release_line(capsys):
    assert main(["check", str(REPO)]) == 0, capsys.readouterr().err
