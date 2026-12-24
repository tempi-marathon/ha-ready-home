"""Every source id a template item lists is known to the panel's "Listed by" formatter."""

from __future__ import annotations

import re
from pathlib import Path

from custom_components.ready_home.kit_templates import KIT_TEMPLATES, SOURCES

SOURCES_TS = Path(__file__).resolve().parents[1] / "frontend" / "src" / "sources.ts"
TEST_TS = Path(__file__).resolve().parents[1] / "frontend" / "src" / "sources.test.ts"


def _panel_ids() -> set[str]:
    return set(re.findall(r'"(S\d+)"', SOURCES_TS.read_text(encoding="utf-8")))


def test_every_listed_source_id_is_known_to_the_panel() -> None:
    used = {sid for t in KIT_TEMPLATES for i in t.items for sid in i.sources}
    assert used
    assert used <= set(SOURCES)
    assert used <= _panel_ids()


def test_panel_knows_no_id_the_server_does_not() -> None:
    assert _panel_ids() <= set(SOURCES)


def test_the_panel_test_covers_every_distinct_set_of_ids() -> None:
    sets = {
        ",".join(i.sources) for t in KIT_TEMPLATES for i in t.items if i.sources
    }
    text = TEST_TS.read_text(encoding="utf-8")
    missing = [s for s in sets if f'"{s}":' not in text]
    assert not missing, missing
