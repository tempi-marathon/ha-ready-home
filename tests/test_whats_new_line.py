"""The repository's whats_new.json must be complete for the manifest's release line.

The 0.6 entry exists (slice C), so the strict check (what the release workflow runs for a
final release) passes against the committed manifest. Every later major or minor bump needs
its entry in the same change as the bump, or this test fails.
"""

from pathlib import Path

from scripts.release.check_whats_new import main

REPO = Path(__file__).parents[1]


def test_repository_has_a_complete_whats_new_entry_for_its_line(capsys):
    assert main(["check", str(REPO), "stable"]) == 0, capsys.readouterr().err
