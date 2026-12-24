import json
from pathlib import Path

import pytest

from scripts.release.check_whats_new import main, release_line

REPO = Path(__file__).parents[2]

GOOD = {
    "line": "0.6",
    "kind": "whats_new",
    "title": {"en": "What's new", "nl": "Wat is er nieuw"},
    "body": {"en": ["A dashboard."], "nl": ["Een dashboard."]},
}


def make_repo(tmp_path, version="0.6.0", entries=None, raw=None):
    (tmp_path / "custom_components/ready_home").mkdir(parents=True)
    (tmp_path / "custom_components/ready_home/manifest.json").write_text(
        json.dumps({"version": version}), encoding="utf-8"
    )
    if raw is not None:
        (tmp_path / "custom_components/ready_home/whats_new.json").write_text(raw, "utf-8")
    elif entries is not None:
        (tmp_path / "custom_components/ready_home/whats_new.json").write_text(
            json.dumps({"format": 1, "entries": entries, "migrations": []}), "utf-8"
        )
    return tmp_path


def run(root):
    return main(["c", str(root)])


def test_complete_entry_passes(tmp_path, capsys):
    assert run(make_repo(tmp_path, entries=[GOOD])) == 0
    assert "entry present" in capsys.readouterr().out


def test_missing_line_fails_with_clear_text(tmp_path, capsys):
    assert run(make_repo(tmp_path, version="0.7.0", entries=[GOOD])) == 1
    err = capsys.readouterr().err
    assert "release line 0.7" in err and "docs/08-releasing.md" in err


@pytest.mark.parametrize("field", ["title", "body"])
@pytest.mark.parametrize("lang", ["en", "nl"])
def test_missing_language_fails(tmp_path, capsys, field, lang):
    entry = json.loads(json.dumps(GOOD))
    del entry[field][lang]
    assert run(make_repo(tmp_path, entries=[entry])) == 1
    assert f"{field}.{lang}" in capsys.readouterr().err


def test_blank_text_fails(tmp_path):
    entry = json.loads(json.dumps(GOOD))
    entry["body"]["nl"] = ["  "]
    assert run(make_repo(tmp_path, entries=[entry])) == 1


@pytest.mark.parametrize("version", ["0.5.0", "0.4.1", "0.5.9-beta.3"])
def test_lines_below_0_6_are_skipped(tmp_path, capsys, version):
    assert run(make_repo(tmp_path, version=version, entries=[])) == 0
    assert "not enforced" in capsys.readouterr().out


def test_old_line_passes_without_the_file(tmp_path):
    assert run(make_repo(tmp_path, version="0.5.0")) == 0


def pre(root):
    return main(["c", str(root), "prerelease"])


@pytest.mark.parametrize("version", ["0.6.0-beta.2", "0.6.0-rc.1"])
def test_prerelease_suffix_uses_base_line(tmp_path, version):
    assert run(make_repo(tmp_path, version=version, entries=[GOOD])) == 0
    assert run(make_repo(tmp_path / "x", version=version, entries=[])) == 1


@pytest.mark.parametrize("version", ["0.6.0", "0.6.0-beta.1", "0.6.0-rc.1"])
def test_prerelease_does_not_need_an_entry(tmp_path, capsys, version):
    assert pre(make_repo(tmp_path, version=version, entries=[])) == 0
    out = capsys.readouterr().out
    assert "pre-release: What's new entry not enforced (required for the final release)" in out


def test_prerelease_with_complete_entry_passes(tmp_path):
    assert pre(make_repo(tmp_path, entries=[GOOD])) == 0


def test_prerelease_with_incomplete_entry_fails(tmp_path, capsys):
    entry = json.loads(json.dumps(GOOD))
    del entry["body"]["nl"]
    assert pre(make_repo(tmp_path, entries=[entry])) == 1
    assert "body.nl" in capsys.readouterr().err


def test_prerelease_with_broken_file_still_fails(tmp_path, capsys):
    assert pre(make_repo(tmp_path, raw="{not json")) == 1
    assert "cannot be read" in capsys.readouterr().err
    assert pre(make_repo(tmp_path / "y", raw='{"entries": "x"}')) == 1
    assert pre(make_repo(tmp_path / "z")) == 1  # file missing


def test_prerelease_below_0_6_is_skipped(tmp_path, capsys):
    assert pre(make_repo(tmp_path, version="0.5.0")) == 0
    assert "before 0.6" in capsys.readouterr().out


def test_stable_argument_is_strict(tmp_path):
    assert main(["c", str(make_repo(tmp_path, entries=[])), "stable"]) == 1


def test_unknown_kind_is_a_usage_error(tmp_path):
    assert main(["c", str(make_repo(tmp_path, entries=[])), "beta"]) == 2


def test_later_major_is_enforced(tmp_path):
    assert run(make_repo(tmp_path, version="1.0.0", entries=[GOOD])) == 1


def test_missing_file_fails(tmp_path, capsys):
    assert run(make_repo(tmp_path)) == 1
    assert "missing" in capsys.readouterr().err


def test_corrupt_file_fails(tmp_path, capsys):
    assert run(make_repo(tmp_path, raw="{not json")) == 1
    assert "cannot be read" in capsys.readouterr().err


def test_wrong_shape_fails(tmp_path):
    assert run(make_repo(tmp_path, raw='{"entries": "x"}')) == 1
    assert run(make_repo(tmp_path / "y", raw="[]")) == 1


def test_release_line_parsing():
    assert release_line("0.6.0-beta.2") == (0, 6)
    assert release_line("1.10.3") == (1, 10)
    with pytest.raises(ValueError):
        release_line("nonsense")


def test_bad_usage_and_version(tmp_path):
    assert main(["c"]) == 2
    assert run(make_repo(tmp_path, version="x")) == 1
