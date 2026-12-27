"""docs/11-plans-and-presets.md lists exactly the sources and countries of the data file."""

from __future__ import annotations

import re
from pathlib import Path

from custom_components.ready_home import plans

DOC = Path(__file__).parents[1] / "docs" / "11-plans-and-presets.md"


def test_the_sources_table_matches_the_presets_file():
    presets = plans.shipped_presets()
    text = DOC.read_text(encoding="utf-8")
    rows = re.findall(
        r"^\| `([a-z0-9_]+)` \| (.+?) \| <(https://[^>]+)> \| (\d{4}-\d{2}-\d{2}) \|$", text, re.M
    )
    documented = {sid: (title, url, accessed) for sid, title, url, accessed in rows}
    shipped = {sid: (s["title"], s["url"], s["accessed"]) for sid, s in presets["sources"].items()}
    assert documented == shipped


def test_the_country_table_matches_the_presets_file():
    presets = plans.shipped_presets()
    text = DOC.read_text(encoding="utf-8")
    rows = re.findall(
        r"^\| ([A-Z]{2}) \| (\d{4}-\d{2}-\d{2}) \| (yes|-) \| (yes|-) \| (yes|-) \| (yes|-) \|$",
        text,
        re.M,
    )
    documented = {r[0]: (r[1], r[2:]) for r in rows}
    expected = {
        code: (
            block["checked"],
            tuple("yes" if block.get(name) else "-" for name in plans.PRESET_FIELDS),
        )
        for code, block in presets["countries"].items()
    }
    assert {k: (v[0], tuple(v[1])) for k, v in documented.items()} == expected


def test_the_doc_states_the_data_versions():
    text = DOC.read_text(encoding="utf-8")
    assert plans.shipped_presets()["data_version"] in text
    assert plans.shipped_content()["data_version"] in text
