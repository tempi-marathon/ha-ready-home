"""Pure notification engine: conditions from a snapshot, and the re-raise rule.

No Home Assistant imports. The engine never decides what "expired", "expiring", "low
stock" or "low readiness" mean: it takes the bucket lists that ``attention.build_buckets``
already computed (with the household's own windows and the strict low-stock rule) and the
supply-hours tone that ``readiness.supply_tone`` defines, so there is one definition of
each. The only numbers owned here are the 7-day grace period (from ``const``) and the
"has any stock" gate.

Everything a notification says is a type plus small parameters; the panel renders the
text. Item names are never stored.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any, Final, Literal

from .const import (
    NOTIFICATION_GRACE_DAYS,
    NOTIFICATION_MAX_ACTIONS,
    NOTIFICATION_MAX_ID_LENGTH,
    NOTIFICATION_MAX_ITEM_IDS,
    NOTIFICATION_MAX_PARAM_STRING,
)

SEVERITY_INFO: Final = "info"
SEVERITY_WARNING: Final = "warning"
SEVERITY_CRITICAL: Final = "critical"
# Ordering: critical > warning > info. ``critical`` is reserved for emergency mode and
# has no producer in this release.
SEVERITY_RANK: Final = {SEVERITY_INFO: 1, SEVERITY_WARNING: 2, SEVERITY_CRITICAL: 3}

KIND_CONDITION: Final = "condition"
KIND_ONE_SHOT: Final = "one_shot"

SOURCE_STOCK: Final = "stock"
SOURCE_READINESS: Final = "readiness"
SOURCE_SYSTEM: Final = "system"

TYPE_STOCK_EXPIRED: Final = "stock_expired"
TYPE_STOCK_EXPIRING: Final = "stock_expiring"
TYPE_STOCK_LOW: Final = "stock_low"
TYPE_READINESS_LOW: Final = "readiness_low"
CONDITION_TYPES: Final = (
    TYPE_STOCK_EXPIRED,
    TYPE_STOCK_EXPIRING,
    TYPE_STOCK_LOW,
    TYPE_READINESS_LOW,
)

ACTION_OPEN_INVENTORY: Final = "open_inventory"
ACTION_OPEN_DIALOG: Final = "open_dialog"
ACTION_OPEN_LINK: Final = "open_link"

Change = Literal["none", "create", "raise", "update_silent", "clear"]


def condition_id(entry_id: str, type_: str) -> str:
    """Stable id of a condition notification: one per household and type."""
    return f"{entry_id}:{type_}"


def _cap_text(value: Any) -> Any:
    if isinstance(value, str) and len(value) > NOTIFICATION_MAX_PARAM_STRING:
        return value[:NOTIFICATION_MAX_PARAM_STRING]
    return value


def clean_params(params: Mapping[str, Any]) -> dict[str, Any]:
    """Cap strings and the id list so a notification stays small."""
    out: dict[str, Any] = {}
    for key, value in params.items():
        if key == "item_ids" and isinstance(value, (list, tuple)):
            out[key] = [
                _cap_text(str(v)) for v in list(value)[:NOTIFICATION_MAX_ITEM_IDS]
            ]
        elif isinstance(value, (list, tuple)):
            out[key] = [_cap_text(v) for v in value]
        else:
            out[key] = _cap_text(value)
    return out


def _parse_time(value: Any) -> datetime | None:
    if not isinstance(value, str):
        return None
    try:
        return datetime.fromisoformat(value)
    except ValueError:
        return None


@dataclass(slots=True)
class Notification:
    """One notification (see data-model.md)."""

    id: str
    type: str
    kind: str
    source: str
    severity: str
    created_at: str
    updated_at: str
    config_entry_id: str | None = None
    rev: int = 1
    params: dict[str, Any] = field(default_factory=dict)
    actions: list[dict[str, Any]] = field(default_factory=list)
    expires_at: str | None = None
    raised_count: int | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "type": self.type,
            "kind": self.kind,
            "source": self.source,
            "severity": self.severity,
            "config_entry_id": self.config_entry_id,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "rev": self.rev,
            "params": dict(self.params),
            "actions": [dict(a) for a in self.actions],
            "expires_at": self.expires_at,
            "raised_count": self.raised_count,
        }

    @classmethod
    def from_dict(cls, raw: Any) -> Notification:
        """Tolerant parse: raises ``ValueError`` for an entry that cannot be used.

        Unknown types and sources are kept (readers tolerate them); an unknown severity
        reads as ``info`` and an unknown kind as ``condition`` is *not* guessed: it is
        rejected.
        """
        if not isinstance(raw, dict):
            raise ValueError("notification is not an object")
        nid = raw.get("id")
        type_ = raw.get("type")
        if not isinstance(nid, str) or not nid or len(nid) > NOTIFICATION_MAX_ID_LENGTH:
            raise ValueError("bad id")
        if not isinstance(type_, str) or not type_:
            raise ValueError("bad type")
        kind = raw.get("kind")
        if kind not in (KIND_CONDITION, KIND_ONE_SHOT):
            raise ValueError("bad kind")
        created = raw.get("created_at")
        if _parse_time(created) is None:
            raise ValueError("bad created_at")
        updated = raw.get("updated_at")
        if _parse_time(updated) is None:
            updated = created
        severity = raw.get("severity")
        if severity not in SEVERITY_RANK:
            severity = SEVERITY_INFO
        rev = raw.get("rev")
        if not isinstance(rev, int) or isinstance(rev, bool) or rev < 1:
            rev = 1
        entry_id = raw.get("config_entry_id")
        if entry_id is not None and not isinstance(entry_id, str):
            entry_id = None
        params = raw.get("params")
        actions = raw.get("actions")
        expires = raw.get("expires_at")
        raised = raw.get("raised_count")
        return cls(
            id=nid,
            type=type_,
            kind=kind,
            source=str(raw.get("source") or SOURCE_SYSTEM),
            severity=severity,
            created_at=str(created),
            updated_at=str(updated),
            config_entry_id=entry_id,
            rev=rev,
            params=clean_params(params) if isinstance(params, dict) else {},
            actions=[
                dict(a)
                for a in (actions if isinstance(actions, list) else [])
                if isinstance(a, dict)
            ][:NOTIFICATION_MAX_ACTIONS],
            expires_at=str(expires) if _parse_time(expires) is not None else None,
            raised_count=(
                raised
                if isinstance(raised, int) and not isinstance(raised, bool)
                else None
            ),
        )


@dataclass(frozen=True, slots=True)
class Condition:
    """What the engine says should exist for one household and type right now."""

    type: str
    source: str
    severity: str
    count: int
    params: dict[str, Any]
    actions: tuple[dict[str, Any], ...]


@dataclass(frozen=True, slots=True)
class ConditionInput:
    """Everything the engine needs, as plain values.

    ``expired``, ``urgent``, ``expiring`` and ``low_stock`` are ``(item_id, expiry)``
    pairs straight from the attention buckets (``expiry`` is an ISO date or ``None``).
    """

    pending: bool
    people: int | None
    has_stock: bool
    expired: tuple[tuple[str, str | None], ...]
    urgent: tuple[tuple[str, str | None], ...]
    expiring: tuple[tuple[str, str | None], ...]
    low_stock: tuple[tuple[str, str | None], ...]
    supply_hours: float | None
    duration_hours: float
    # "", "ok", "warn" or "bad": ``readiness.supply_tone`` of the two values above.
    tone: str
    first_seen: datetime | None
    now: datetime


def _ids_oldest_expiry_first(
    *groups: Iterable[tuple[str, str | None]],
) -> list[str]:
    merged = [pair for group in groups for pair in group]
    # ISO dates sort as text; items without a date (low stock) keep their order.
    merged.sort(key=lambda pair: pair[1] or "9999-12-31")
    return [item_id for item_id, _ in merged[:NOTIFICATION_MAX_ITEM_IDS]]


def _inventory_action(status: str) -> dict[str, Any]:
    return {
        "id": "show",
        "kind": ACTION_OPEN_INVENTORY,
        "status": status,
        "label_key": "notifications.action.show_items",
    }


def evaluate_conditions(inputs: ConditionInput) -> dict[str, Condition]:
    """Conditions that currently hold, keyed by type. Empty for a pending household."""
    if inputs.pending:
        return {}

    found: dict[str, Condition] = {}

    if inputs.expired:
        found[TYPE_STOCK_EXPIRED] = Condition(
            type=TYPE_STOCK_EXPIRED,
            source=SOURCE_STOCK,
            severity=SEVERITY_WARNING,
            count=len(inputs.expired),
            params={
                "count": len(inputs.expired),
                "item_ids": _ids_oldest_expiry_first(inputs.expired),
            },
            actions=(_inventory_action("expired"),),
        )

    # Same union the expiring_items sensor uses: urgent plus the wider window.
    expiring_count = len(inputs.urgent) + len(inputs.expiring)
    if expiring_count:
        urgent_count = len(inputs.urgent)
        found[TYPE_STOCK_EXPIRING] = Condition(
            type=TYPE_STOCK_EXPIRING,
            source=SOURCE_STOCK,
            severity=SEVERITY_WARNING if urgent_count else SEVERITY_INFO,
            count=expiring_count,
            params={
                "count": expiring_count,
                "urgent_count": urgent_count,
                "item_ids": _ids_oldest_expiry_first(inputs.urgent, inputs.expiring),
            },
            actions=(_inventory_action("expiring"),),
        )

    # Withheld while nothing is stocked: every never-stocked item is "low" by the
    # sensor rule, which would alarm a fresh household.
    if inputs.low_stock and inputs.has_stock:
        found[TYPE_STOCK_LOW] = Condition(
            type=TYPE_STOCK_LOW,
            source=SOURCE_STOCK,
            severity=SEVERITY_INFO,
            count=len(inputs.low_stock),
            params={
                "count": len(inputs.low_stock),
                "item_ids": _ids_oldest_expiry_first(inputs.low_stock),
            },
            actions=(_inventory_action("low_stock"),),
        )

    readiness = _readiness_condition(inputs)
    if readiness is not None:
        found[TYPE_READINESS_LOW] = readiness
    return found


def _readiness_condition(inputs: ConditionInput) -> Condition | None:
    if not inputs.people or inputs.people <= 0 or not inputs.has_stock:
        return None
    if inputs.first_seen is None:
        return None
    if inputs.now - inputs.first_seen < timedelta(days=NOTIFICATION_GRACE_DAYS):
        return None
    tone = inputs.tone
    if tone not in ("warn", "bad"):
        return None
    hours = inputs.supply_hours
    return Condition(
        type=TYPE_READINESS_LOW,
        source=SOURCE_READINESS,
        severity=SEVERITY_WARNING if tone == "bad" else SEVERITY_INFO,
        count=1,
        params={
            "tone": tone,
            "supply_hours": round(float(hours), 1) if hours is not None else None,
            "duration_hours": inputs.duration_hours,
        },
        actions=(
            {
                "id": "explain",
                "kind": ACTION_OPEN_DIALOG,
                "dialog": "readiness",
                "label_key": "notifications.action.show_readiness",
            },
        ),
    )


def reconcile(
    previous: Notification | None,
    condition: Condition | None,
    *,
    entry_id: str,
    now: datetime,
) -> tuple[Change, Notification | None]:
    """Apply one condition to the stored notification (or none).

    Returns the kind of change and the notification as it should be stored afterwards
    (``None`` after a clear). ``previous`` is never modified.

    The re-raise rule: raised again (revision +1, so unread for everyone) only when the
    count rises above the count at the last raise, or the severity increases. A falling
    count lowers the reference without raising. Known edge case: one item leaving while
    another joins in the same refresh leaves the count equal, so it does not re-raise.
    """
    stamp = now.isoformat()
    if condition is None:
        return ("clear", None) if previous is not None else ("none", None)

    params = clean_params(condition.params)
    actions = [dict(a) for a in condition.actions][:NOTIFICATION_MAX_ACTIONS]

    if previous is None:
        return "create", Notification(
            id=condition_id(entry_id, condition.type),
            type=condition.type,
            kind=KIND_CONDITION,
            source=condition.source,
            severity=condition.severity,
            created_at=stamp,
            updated_at=stamp,
            config_entry_id=entry_id,
            rev=1,
            params=params,
            actions=actions,
            expires_at=None,
            raised_count=condition.count,
        )

    reference = previous.raised_count if previous.raised_count is not None else 0
    severity_up = SEVERITY_RANK.get(condition.severity, 1) > SEVERITY_RANK.get(
        previous.severity, 1
    )
    if condition.count > reference or severity_up:
        return "raise", Notification(
            id=previous.id,
            type=previous.type,
            kind=previous.kind,
            source=condition.source,
            severity=condition.severity,
            created_at=previous.created_at,
            updated_at=stamp,
            config_entry_id=previous.config_entry_id,
            rev=previous.rev + 1,
            params=params,
            actions=actions,
            expires_at=previous.expires_at,
            raised_count=condition.count,
        )

    if previous.type == TYPE_READINESS_LOW:
        # "supply_hours at last raise": keep it, so a drifting figure never writes.
        params["supply_hours"] = previous.params.get("supply_hours")

    silent = Notification(
        id=previous.id,
        type=previous.type,
        kind=previous.kind,
        source=previous.source,
        severity=condition.severity,
        created_at=previous.created_at,
        updated_at=previous.updated_at,
        config_entry_id=previous.config_entry_id,
        rev=previous.rev,
        params=params,
        actions=actions,
        expires_at=previous.expires_at,
        raised_count=min(reference, condition.count),
    )
    if silent == previous:
        return "none", previous
    return "update_silent", silent


def inputs_from_snapshot(
    *,
    items: Iterable[Any],
    buckets: Any,
    settings: Any,
    assessment: Any,
    first_seen: datetime | None,
    now: datetime,
) -> ConditionInput:
    """Build the engine input from the coordinator's own values (duck typed).

    ``buckets`` is an ``AttentionBuckets``, ``settings`` a ``ReadinessSettings`` and
    ``assessment`` a ``ReadinessAssessment``; nothing is recomputed here.
    """

    # Imported here so this module itself imports nothing from Home Assistant.
    from .readiness import supply_tone

    def pairs(group: Iterable[Any]) -> tuple[tuple[str, str | None], ...]:
        return tuple((i.id, i.expiry_date) for i in group)

    return ConditionInput(
        pending=bool(settings.setup_pending),
        people=settings.number_of_people,
        has_stock=any(float(i.quantity) > 0 for i in items),
        expired=pairs(buckets.expired),
        urgent=pairs(buckets.within_urgent),
        expiring=pairs(buckets.within_expiring),
        low_stock=pairs(buckets.low_stock),
        supply_hours=assessment.supply_hours,
        duration_hours=float(settings.duration_hours),
        tone=supply_tone(assessment.supply_hours, settings.duration_hours),
        first_seen=first_seen,
        now=now,
    )


def event_payload(
    notification: Notification, household: str | None
) -> dict[str, Any]:
    """Bus event data. Never item names, notes, barcodes or rendered text."""
    data: dict[str, Any] = {
        "notification_id": notification.id,
        "type": notification.type,
        "severity": notification.severity,
        "config_entry_id": notification.config_entry_id,
        "household": household if notification.config_entry_id else None,
        "rev": notification.rev,
    }
    if notification.source in (SOURCE_STOCK, SOURCE_READINESS) and isinstance(
        notification.params.get("count"), int
    ):
        data["count"] = notification.params["count"]
    return data
