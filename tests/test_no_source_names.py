"""Owner rule: no shipped text may name the three sources that must stay unnamed."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FORBIDDEN = ("noodplanopmaat", "voedingscentrum", "gezondheidsraad")
SCANNED = (
    ROOT / "custom_components",  # includes dist/ and translations/
    ROOT / "docs",
    ROOT / "README.md",
    ROOT / "frontend" / "src",
)
SKIP_DIRS = {"__pycache__", "node_modules", ".git"}


def _files(base: Path):
    if base.is_file():
        yield base
        return
    for path in base.rglob("*"):
        if path.is_file() and not SKIP_DIRS & set(path.parts):
            yield path


def test_no_forbidden_source_names_are_shipped() -> None:
    hits: list[str] = []
    scanned = 0
    for base in SCANNED:
        assert base.exists(), base
        for path in _files(base):
            scanned += 1
            data = path.read_bytes().decode("utf-8", errors="ignore").lower()
            hits.extend(
                f"{path.relative_to(ROOT)}: {name}" for name in FORBIDDEN if name in data
            )
    assert scanned > 50
    assert not hits, "\n".join(hits)


def test_the_sources_page_is_covered_by_the_scan() -> None:
    page = ROOT / "docs" / "09-preparedness-sources.md"
    assert page.exists()
    assert page in set(_files(ROOT / "docs"))
