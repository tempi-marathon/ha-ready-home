"""Built-in kit templates that seed inventory checklist items."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any

from .models import InventoryPriority, InventoryUnit


@dataclass(frozen=True, slots=True)
class KitTemplateItem:
    """One suggested inventory row from a kit template."""

    name: str
    category: str
    desired_quantity: float
    priority: InventoryPriority = InventoryPriority.IMPORTANT
    unit: InventoryUnit = InventoryUnit.PIECE
    quantity: float = 0.0


@dataclass(frozen=True, slots=True)
class KitTemplate:
    """Named preset list of checklist items."""

    id: str
    name: str
    description: str
    items: tuple[KitTemplateItem, ...]


KIT_TEMPLATES: tuple[KitTemplate, ...] = (
    KitTemplate(
        id="first_aid",
        name="First aid",
        description="Basic medical supplies for household emergencies.",
        items=(
            KitTemplateItem(
                name="First aid kit",
                category="Medical",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Pain relievers",
                category="Medical",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Bandages / gauze",
                category="Medical",
                desired_quantity=2,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Antiseptic",
                category="Medical",
                desired_quantity=1,
            ),
            KitTemplateItem(
                name="Thermometer",
                category="Medical",
                desired_quantity=1,
            ),
            KitTemplateItem(
                name="Prescription meds (3+ days)",
                category="Medical",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
        ),
    ),
    KitTemplate(
        id="go_bag",
        name="Go-bag",
        description="Portable essentials if you need to leave quickly.",
        items=(
            KitTemplateItem(
                name="Flashlight / headlamp",
                category="Tools",
                desired_quantity=2,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Batteries (spare)",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Multi-tool / knife",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Emergency radio",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                name="Whistle",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                name="Copies of IDs / documents",
                category="Other",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Cash (small bills)",
                category="Other",
                desired_quantity=1,
            ),
        ),
    ),
    KitTemplate(
        id="basic_tools",
        name="Basic tools",
        description="Household tools useful during outages and repairs.",
        items=(
            KitTemplateItem(
                name="Duct tape",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                name="Work gloves",
                category="Tools",
                desired_quantity=2,
            ),
            KitTemplateItem(
                name="Manual can opener",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Fire extinguisher",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                name="Matches / lighter",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
        ),
    ),
)

_BY_ID = {t.id: t for t in KIT_TEMPLATES}


def get_kit_template(template_id: str) -> KitTemplate | None:
    """Return a template by id, or None."""
    return _BY_ID.get(template_id)


def normalize_item_name(name: str) -> str:
    """Identity key of a template item: trimmed, case-insensitive name."""
    return name.strip().lower()


def template_item_keys(template: KitTemplate) -> set[str]:
    """Normalized names of every item in a template."""
    return {normalize_item_name(i.name) for i in template.items}


def sanitize_ignored_mapping(raw: Any) -> dict[str, list[str]]:
    """Keep only known templates and item names from untrusted (imported) data."""
    result: dict[str, list[str]] = {}
    if not isinstance(raw, dict):
        return result
    for tid, names in raw.items():
        template = _BY_ID.get(tid) if isinstance(tid, str) else None
        if template is None or not isinstance(names, list):
            continue
        known = template_item_keys(template)
        keep = list(
            dict.fromkeys(
                k
                for n in names
                if isinstance(n, str) and (k := normalize_item_name(n)) in known
            )
        )
        if keep:
            result[tid] = keep
    return result


def select_template_items(
    template: KitTemplate, item_names: list[str] | None
) -> tuple[KitTemplateItem, ...]:
    """Return template rows matching item_names (None means all rows).

    Names match trimmed and case-insensitively; template order is preserved.
    Raises ValueError listing any name that is not part of the template.
    """
    if item_names is None:
        return template.items
    wanted = {n.strip().lower() for n in item_names}
    known = {i.name.strip().lower() for i in template.items}
    unknown = sorted(n for n in item_names if n.strip().lower() not in known)
    if unknown:
        raise ValueError(f"Unknown template items: {', '.join(unknown)}")
    return tuple(i for i in template.items if i.name.strip().lower() in wanted)


def list_kit_templates() -> list[dict[str, Any]]:
    """Serialize templates for services / websocket (no full item payloads)."""
    return [
        {
            "id": t.id,
            "name": t.name,
            "description": t.description,
            "item_count": len(t.items),
        }
        for t in KIT_TEMPLATES
    ]


def template_items_dicts(
    template: KitTemplate, ignored: Iterable[str] = ()
) -> list[dict[str, Any]]:
    """Serialize template item rows for UI preview (ignored: normalized names)."""
    ignored_keys = set(ignored)
    return [
        {
            "ignored": normalize_item_name(i.name) in ignored_keys,
            "name": i.name,
            "category": i.category,
            "desired_quantity": i.desired_quantity,
            "quantity": i.quantity,
            "priority": i.priority.value,
            "unit": i.unit.value,
        }
        for i in template.items
    ]
