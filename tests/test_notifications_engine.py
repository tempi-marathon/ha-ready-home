"""The pure notification engine: conditions, severities and the re-raise rule."""

from __future__ import annotations

import ast
import json
import subprocess
import sys
from dataclasses import replace
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace

import pytest

from custom_components.ready_home import notifications as engine
from custom_components.ready_home.attention import build_buckets
from custom_components.ready_home.const import NOTIFICATION_GRACE_DAYS, NOTIFICATION_MAX_ITEM_IDS
from custom_components.ready_home.models import InventoryItem
from custom_components.ready_home.notifications import (
    ConditionInput,
    Notification,
    evaluate_conditions,
    event_payload,
    inputs_from_snapshot,
    reconcile,
)

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = Path(__file__).parent / "fixtures"
NOW = datetime(2026, 12, 24, 9, 0, tzinfo=UTC)
LONG_AGO = NOW - timedelta(days=NOTIFICATION_GRACE_DAYS + 1)


def _pairs(*ids: str) -> tuple[tuple[str, str | None], ...]:
    return tuple((i, f"2026-12-{n:02d}") for n, i in enumerate(ids, start=1))


def _input(**kw: object) -> ConditionInput:
    base = {
        "pending": False,
        "people": 2,
        "has_stock": True,
        "expired": (),
        "urgent": (),
        "expiring": (),
        "low_stock": (),
        "supply_hours": 100.0,
        "duration_hours": 72.0,
        "tone": "ok",
        "first_seen": LONG_AGO,
        "now": NOW,
    }
    base.update(kw)
    return ConditionInput(**base)  # type: ignore[arg-type]


def _one(inputs: ConditionInput, type_: str) -> engine.Condition:
    return evaluate_conditions(inputs)[type_]


# -- conditions -------------------------------------------------------------


def test_a_quiet_household_has_no_conditions() -> None:
    assert evaluate_conditions(_input()) == {}


def test_expired_is_a_warning_with_the_exact_count() -> None:
    cond = _one(_input(expired=_pairs("a", "b", "c")), "stock_expired")
    assert cond.severity == "warning"
    assert cond.count == 3
    assert cond.params["count"] == 3
    assert cond.params["item_ids"] == ["a", "b", "c"]
    assert cond.actions[0]["kind"] == "open_inventory"
    assert cond.actions[0]["status"] == "expired"


def test_item_ids_are_capped_oldest_expiry_first_but_the_count_stays_exact() -> None:
    pairs = tuple((f"i{n}", f"2026-01-{(n % 28) + 1:02d}") for n in range(60))
    cond = _one(_input(expired=pairs), "stock_expired")
    assert cond.count == 60
    assert len(cond.params["item_ids"]) == NOTIFICATION_MAX_ITEM_IDS
    dates = dict(pairs)
    shown = [dates[i] for i in cond.params["item_ids"]]
    assert shown == sorted(shown)


@pytest.mark.parametrize(
    ("urgent", "expiring", "severity", "count"),
    [
        (("u1",), (), "warning", 1),
        ((), ("e1", "e2"), "info", 2),
        (("u1",), ("e1", "e2"), "warning", 3),
    ],
)
def test_expiring_is_a_warning_only_when_something_is_urgent(
    urgent: tuple[str, ...], expiring: tuple[str, ...], severity: str, count: int
) -> None:
    cond = _one(_input(urgent=_pairs(*urgent), expiring=_pairs(*expiring)), "stock_expiring")
    assert (cond.severity, cond.count) == (severity, count)
    assert cond.params["urgent_count"] == len(urgent)


def test_low_stock_is_info() -> None:
    cond = _one(_input(low_stock=_pairs("a")), "stock_low")
    assert (cond.severity, cond.count) == ("info", 1)


def test_low_stock_is_withheld_while_nothing_is_stocked() -> None:
    assert evaluate_conditions(_input(low_stock=_pairs("a"), has_stock=False)) == {}


def test_expiry_notifications_do_not_need_stock_or_people() -> None:
    conds = evaluate_conditions(
        _input(expired=_pairs("a"), has_stock=False, people=None, first_seen=None)
    )
    assert set(conds) == {"stock_expired"}


@pytest.mark.parametrize(
    ("tone", "hours", "expected"),
    [("bad", 0.0, "warning"), ("warn", 40.0, "info")],
)
def test_readiness_follows_the_existing_tone(tone: str, hours: float, expected: str) -> None:
    cond = _one(_input(tone=tone, supply_hours=hours), "readiness_low")
    assert cond.severity == expected
    assert cond.params["tone"] == tone
    assert cond.params["duration_hours"] == 72.0
    assert cond.actions[0]["dialog"] == "readiness"


@pytest.mark.parametrize("tone", ["ok", ""])
def test_readiness_is_silent_at_ok_or_unknown(tone: str) -> None:
    assert "readiness_low" not in evaluate_conditions(_input(tone=tone))


@pytest.mark.parametrize(
    "gate",
    [
        {"people": None},
        {"people": 0},
        {"has_stock": False},
        {"first_seen": None},
        {"first_seen": NOW - timedelta(days=NOTIFICATION_GRACE_DAYS) + timedelta(seconds=1)},
        {"first_seen": NOW},
    ],
)
def test_readiness_gates(gate: dict[str, object]) -> None:
    assert "readiness_low" not in evaluate_conditions(_input(tone="bad", supply_hours=0, **gate))


def test_readiness_is_allowed_exactly_after_the_grace_period() -> None:
    inputs = _input(tone="warn", supply_hours=10.0, first_seen=NOW - timedelta(days=7))
    assert "readiness_low" in evaluate_conditions(inputs)


def test_a_clock_moving_backwards_only_extends_the_grace_period() -> None:
    inputs = _input(tone="bad", supply_hours=0, first_seen=NOW + timedelta(days=3))
    assert "readiness_low" not in evaluate_conditions(inputs)


def test_a_pending_household_has_no_conditions_at_all() -> None:
    inputs = _input(
        pending=True,
        expired=_pairs("a"),
        urgent=_pairs("b"),
        low_stock=_pairs("c"),
        tone="bad",
        supply_hours=0,
    )
    assert evaluate_conditions(inputs) == {}


# -- reconcile: create, raise, silent, clear ---------------------------------


def _cond(count: int, severity: str = "warning", type_: str = "stock_expired", **params):
    return engine.Condition(
        type=type_,
        source="stock",
        severity=severity,
        count=count,
        params={"count": count, "item_ids": [f"i{n}" for n in range(count)], **params},
        actions=({"id": "show", "kind": "open_inventory", "status": "expired"},),
    )


def _apply(prev: Notification | None, cond: engine.Condition | None, at: datetime = NOW):
    return reconcile(prev, cond, entry_id="e1", now=at)


def test_create_sets_revision_one_and_the_reference_count() -> None:
    change, note = _apply(None, _cond(3))
    assert change == "create"
    assert note is not None
    assert (note.id, note.rev, note.raised_count) == ("e1:stock_expired", 1, 3)
    assert note.kind == "condition"
    assert note.config_entry_id == "e1"
    assert note.created_at == note.updated_at == NOW.isoformat()


def test_nothing_to_do_without_condition_or_notification() -> None:
    assert _apply(None, None) == ("none", None)


def test_same_condition_again_changes_nothing() -> None:
    _, note = _apply(None, _cond(3))
    later = NOW + timedelta(days=1)
    change, same = _apply(note, _cond(3), later)
    assert change == "none"
    assert same == note


def test_count_rising_above_the_reference_raises() -> None:
    _, note = _apply(None, _cond(3))
    later = NOW + timedelta(hours=1)
    change, raised = _apply(note, _cond(4), later)
    assert change == "raise"
    assert raised is not None
    assert (raised.rev, raised.raised_count, raised.updated_at) == (2, 4, later.isoformat())
    assert raised.created_at == note.created_at


def test_count_falling_lowers_the_reference_without_raising() -> None:
    _, note = _apply(None, _cond(5))
    change, lowered = _apply(note, _cond(2), NOW + timedelta(hours=1))
    assert change == "update_silent"
    assert lowered is not None
    assert (lowered.rev, lowered.raised_count) == (1, 2)
    assert lowered.updated_at == note.updated_at
    assert lowered.params["count"] == 2


def test_down_then_up_raises_again() -> None:
    _, note = _apply(None, _cond(5))
    _, note = _apply(note, _cond(2))
    change, raised = _apply(note, _cond(3))
    assert change == "raise"
    assert raised is not None
    assert raised.rev == 2


def test_back_up_to_the_original_count_after_a_dip_raises() -> None:
    # 5 -> 2 lowered the reference to 2, so 5 again is above it.
    _, note = _apply(None, _cond(5))
    _, note = _apply(note, _cond(2))
    assert _apply(note, _cond(5))[0] == "raise"


def test_severity_increase_raises_even_with_a_lower_count() -> None:
    _, note = _apply(None, _cond(5, "info", "stock_expiring"))
    change, raised = _apply(note, _cond(3, "warning", "stock_expiring"))
    assert change == "raise"
    assert raised is not None
    assert (raised.rev, raised.severity, raised.raised_count) == (2, "warning", 3)


def test_severity_decrease_is_silent_and_a_later_increase_raises_again() -> None:
    _, note = _apply(None, _cond(2, "warning", "stock_expiring"))
    change, down = _apply(note, _cond(2, "info", "stock_expiring"))
    assert change == "update_silent"
    assert down is not None
    assert (down.rev, down.severity) == (1, "info")
    assert _apply(down, _cond(2, "warning", "stock_expiring"))[0] == "raise"


def test_one_item_leaves_while_another_joins_does_not_raise() -> None:
    """Documented edge case: the count is equal, so there is no re-raise."""
    _, note = _apply(None, _cond(2))
    swapped = engine.Condition(
        type="stock_expired",
        source="stock",
        severity="warning",
        count=2,
        params={"count": 2, "item_ids": ["i0", "new"]},
        actions=_cond(2).actions,
    )
    change, kept = _apply(note, swapped)
    assert change == "update_silent"  # the id list is refreshed quietly
    assert kept is not None
    assert (kept.rev, kept.updated_at) == (note.rev, note.updated_at)
    assert kept.params["item_ids"] == ["i0", "new"]


def test_clear_removes_the_notification() -> None:
    _, note = _apply(None, _cond(2))
    assert _apply(note, None) == ("clear", None)


def test_after_a_clear_a_new_condition_is_a_fresh_notification() -> None:
    _, note = _apply(None, _cond(2))
    _apply(note, None)
    change, fresh = _apply(None, _cond(2))
    assert (change, fresh.rev) == ("create", 1)  # type: ignore[union-attr]


def test_reconcile_never_modifies_its_input() -> None:
    _, note = _apply(None, _cond(5))
    before = note.to_dict()  # type: ignore[union-attr]
    _apply(note, _cond(9))
    _apply(note, _cond(1))
    assert note.to_dict() == before  # type: ignore[union-attr]


def test_a_drifting_supply_figure_never_writes() -> None:
    first = engine.Condition(
        type="readiness_low",
        source="readiness",
        severity="info",
        count=1,
        params={"tone": "warn", "supply_hours": 40.0, "duration_hours": 72.0},
        actions=(),
    )
    _, note = _apply(None, first)
    drifted = replace(first, params={**first.params, "supply_hours": 41.5})
    change, kept = _apply(note, drifted)
    assert change == "none"
    assert kept == note
    assert kept.params["supply_hours"] == 40.0  # type: ignore[union-attr]


def test_warn_to_bad_is_a_severity_increase() -> None:
    warn = engine.Condition("readiness_low", "readiness", "info", 1, {"tone": "warn"}, ())
    bad = engine.Condition("readiness_low", "readiness", "warning", 1, {"tone": "bad"}, ())
    _, note = _apply(None, warn)
    change, raised = _apply(note, bad)
    assert change == "raise"
    assert raised.rev == 2  # type: ignore[union-attr]


# -- severities --------------------------------------------------------------


def test_severity_levels_are_exactly_three_ordered_values() -> None:
    assert engine.SEVERITY_RANK == {"info": 1, "warning": 2, "critical": 3}


def test_no_condition_produces_critical() -> None:
    inputs = _input(
        expired=_pairs("a"), urgent=_pairs("b"), low_stock=_pairs("c"), tone="bad", supply_hours=0
    )
    assert {c.severity for c in evaluate_conditions(inputs).values()} <= {"info", "warning"}


# -- shared fixtures -----------------------------------------------------------


BUCKET_FIXTURE = json.loads((FIXTURES / "bucket_parity.json").read_text())


@pytest.mark.parametrize("case", BUCKET_FIXTURE["cases"], ids=lambda c: c["name"])
def test_engine_counts_equal_the_shared_bucket_fixture(case: dict) -> None:
    items = [
        InventoryItem(
            id=i["id"],
            name=i["name"],
            quantity=i["quantity"],
            desired_quantity=i["desired_quantity"],
            expiry_date=i["expiry_date"],
        )
        for i in case["items"]
    ]
    buckets = build_buckets(
        items,
        today=date.fromisoformat(case["today"]),
        urgent_days=case["urgent_days"],
        expiring_days=case["expiring_days"],
    )
    settings = SimpleNamespace(setup_pending=False, number_of_people=2, duration_hours=72)
    assessment = SimpleNamespace(supply_hours=100.0)
    conds = evaluate_conditions(
        inputs_from_snapshot(
            items=items,
            buckets=buckets,
            settings=settings,
            assessment=assessment,
            first_seen=LONG_AGO,
            now=NOW,
        )
    )
    expected = case["expected"]
    has_stock = any(i.quantity > 0 for i in items)
    assert conds.get("stock_expired", _none).count == len(expected["expired"])
    assert conds.get("stock_expiring", _none).count == len(expected["within_urgent"]) + len(
        expected["within_expiring"]
    )
    assert conds.get("stock_low", _none).count == (len(expected["low_stock"]) if has_stock else 0)


_none = SimpleNamespace(count=0)


# -- event payload ------------------------------------------------------------


def test_event_payload_has_no_names_and_the_agreed_fields() -> None:
    _, note = _apply(None, _cond(3))
    assert event_payload(note, "Home") == {  # type: ignore[arg-type]
        "notification_id": "e1:stock_expired",
        "type": "stock_expired",
        "severity": "warning",
        "config_entry_id": "e1",
        "household": "Home",
        "rev": 1,
        "count": 3,
    }


def test_system_notifications_carry_no_household_and_no_count() -> None:
    note = Notification(
        id="sys:whats_new:0.6",
        type="whats_new",
        kind="one_shot",
        source="system",
        severity="info",
        created_at=NOW.isoformat(),
        updated_at=NOW.isoformat(),
        params={"line": "0.6"},
    )
    data = event_payload(note, "Home")
    assert data["config_entry_id"] is None
    assert data["household"] is None
    assert "count" not in data


# -- purity ---------------------------------------------------------------------


def test_the_engine_imports_nothing_from_home_assistant() -> None:
    code = (
        "import sys\n"
        "class Block:\n"
        "    def find_spec(self, name, path=None, target=None):\n"
        "        if name == 'homeassistant' or name.startswith('homeassistant.'):\n"
        "            raise ImportError('blocked ' + name)\n"
        "sys.meta_path.insert(0, Block())\n"
        "import types\n"
        "pkg = types.ModuleType('ready_home_pure')\n"
        "pkg.__path__ = ['custom_components/ready_home']\n"
        "sys.modules['ready_home_pure'] = pkg\n"
        "import ready_home_pure.notifications\n"
        "print('ok')\n"
    )
    result = subprocess.run(  # noqa: S603
        [sys.executable, "-I", "-c", code],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.stdout.strip() == "ok", result.stderr


def test_the_engine_has_no_threshold_literals() -> None:
    """Windows, percents and durations come from settings, never from this module."""
    tree = ast.parse((ROOT / "custom_components/ready_home/notifications.py").read_text())
    numbers = {
        node.value
        for node in ast.walk(tree)
        if isinstance(node, ast.Constant)
        and isinstance(node.value, (int, float))
        and not isinstance(node.value, bool)
    }
    # 0 and 1 (counts, revisions, rounding), 2 and 3 (severity ranks); nothing like
    # 7, 30, 50, 60 or 72.
    assert numbers <= {0, 1, 2, 3}


def test_the_grace_period_is_counted_in_utc_across_a_daylight_saving_change() -> None:
    """Europe moved its clocks on 2026-03-29: seven elapsed days are still seven days."""
    first_seen = datetime(2026, 3, 25, 12, 0, tzinfo=UTC)
    just_short = first_seen + timedelta(days=7) - timedelta(seconds=1)
    exactly = first_seen + timedelta(days=7)
    low = {"tone": "bad", "supply_hours": 0, "first_seen": first_seen}
    assert "readiness_low" not in evaluate_conditions(_input(now=just_short, **low))
    assert "readiness_low" in evaluate_conditions(_input(now=exactly, **low))
