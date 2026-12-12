"""Built-in kit templates that seed inventory checklist items."""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from typing import Any

from .models import InventoryPriority, InventoryUnit


@dataclass(frozen=True, slots=True)
class KitTemplateItem:
    """One suggested inventory row from a kit template.

    ``key`` is the stable identity (ignores are stored by it): never change it,
    even when ``name`` is reworded or translated.
    """

    key: str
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
                key="first_aid_kit",
                name="First aid kit",
                category="Medical",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="pain_relievers",
                name="Pain relievers",
                category="Medical",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="bandages_gauze",
                name="Bandages / gauze",
                category="Medical",
                desired_quantity=2,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="antiseptic",
                name="Antiseptic",
                category="Medical",
                desired_quantity=1,
            ),
            KitTemplateItem(
                key="thermometer",
                name="Thermometer",
                category="Medical",
                desired_quantity=1,
            ),
            KitTemplateItem(
                key="prescription_meds",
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
                key="flashlight_headlamp",
                name="Flashlight / headlamp",
                category="Tools",
                desired_quantity=2,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="spare_batteries",
                name="Batteries (spare)",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="multi_tool_knife",
                name="Multi-tool / knife",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="emergency_radio",
                name="Emergency radio",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                key="whistle",
                name="Whistle",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                key="id_document_copies",
                name="Copies of IDs / documents",
                category="Other",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="cash_small_bills",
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
                key="duct_tape",
                name="Duct tape",
                category="Tools",
                desired_quantity=1,
            ),
            KitTemplateItem(
                key="work_gloves",
                name="Work gloves",
                category="Tools",
                desired_quantity=2,
            ),
            KitTemplateItem(
                key="manual_can_opener",
                name="Manual can opener",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="fire_extinguisher",
                name="Fire extinguisher",
                category="Tools",
                desired_quantity=1,
                priority=InventoryPriority.ESSENTIAL,
            ),
            KitTemplateItem(
                key="matches_lighter",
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
    """Stable keys of every item in a template."""
    return {i.key for i in template.items}


def resolve_item_key(template: KitTemplate, value: str) -> str | None:
    """Return the stable key for a stored/imported key or (English) item name.

    A key wins over a name; names match trimmed and case-insensitively. Returns
    None when the value matches nothing in the template.
    """
    if not isinstance(value, str):
        return None
    text = value.strip()
    for item in template.items:
        if item.key == text:
            return item.key
    wanted = normalize_item_name(text)
    for item in template.items:
        if normalize_item_name(item.name) == wanted:
            return item.key
    return None


def migrate_ignored_mapping(raw: Any) -> tuple[dict[str, list[str]], bool]:
    """Map stored ignores (keys or legacy names) to keys without losing entries.

    Entries that match nothing (unknown template, or an item no longer in the
    template) are kept untouched. Returns the mapping and whether it changed.
    """
    result: dict[str, list[str]] = {}
    changed = False
    if not isinstance(raw, dict):
        return result, raw is not None
    for tid, values in raw.items():
        if not isinstance(values, list):
            changed = True
            continue
        template = _BY_ID.get(tid)
        out: list[str] = []
        for value in values:
            if not isinstance(value, str) or not value:
                changed = True
                continue
            key = resolve_item_key(template, value) if template else None
            if key is None:
                key = value
            elif key != value:
                changed = True
            if key in out:
                changed = True
            else:
                out.append(key)
        if out:
            result[str(tid)] = out
    return result, changed


def sanitize_ignored_mapping(raw: Any) -> dict[str, list[str]]:
    """Resolve untrusted (imported) ignores to keys; drop unknown templates/items."""
    result: dict[str, list[str]] = {}
    if not isinstance(raw, dict):
        return result
    for tid, values in raw.items():
        template = _BY_ID.get(tid) if isinstance(tid, str) else None
        if template is None or not isinstance(values, list):
            continue
        keep = list(
            dict.fromkeys(
                k for v in values if (k := resolve_item_key(template, v)) is not None
            )
        )
        if keep:
            result[tid] = keep
    return result


def select_template_items(
    template: KitTemplate,
    item_names: list[str] | None,
    item_keys: list[str] | None = None,
) -> tuple[KitTemplateItem, ...]:
    """Return template rows matching item_names and/or item_keys (None for both: all).

    Names match trimmed and case-insensitively; keys match exactly. When both are
    given the result is the union. Template order is preserved. Raises ValueError
    listing any name or key that is not part of the template.
    """
    if item_names is None and item_keys is None:
        return template.items
    wanted: set[str] = set()
    unknown: list[str] = []
    by_name = {normalize_item_name(i.name): i.key for i in template.items}
    for name in item_names or []:
        key = by_name.get(normalize_item_name(name))
        if key is None:
            unknown.append(name)
        else:
            wanted.add(key)
    known_keys = template_item_keys(template)
    for key in item_keys or []:
        if key in known_keys:
            wanted.add(key)
        else:
            unknown.append(key)
    if unknown:
        raise ValueError(f"Unknown template items: {', '.join(sorted(unknown))}")
    return tuple(i for i in template.items if i.key in wanted)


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
    """Serialize template item rows for UI preview (ignored: item keys)."""
    ignored_keys = set(ignored)
    return [
        {
            "key": i.key,
            "ignored": i.key in ignored_keys,
            "name": i.name,
            "category": i.category,
            "desired_quantity": i.desired_quantity,
            "quantity": i.quantity,
            "priority": i.priority.value,
            "unit": i.unit.value,
        }
        for i in template.items
    ]
