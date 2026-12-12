# 4. Actions

Use **Developer Tools → Actions**. The sidebar panel uses `add_item`, `update_item`, and `remove_item` for writes; `adjust_quantity`, `list_items`, and `lookup_barcode` are mainly for automations and scripts.

Write actions (`add_item`, `update_item`, `adjust_quantity`, `remove_item`, `lookup_barcode`) require an **admin** user when called from the UI / Developer Tools. Automations and scripts (no user context) may still call them. `list_items` is available to any logged-in user.

**Stock vs contents:** `unit` is how you count stock (`piece` / `pack` / `box`). Package size goes in `contents_per_unit` + `contents_unit` (e.g. 1.5 liter per bottle). Prefer those over `liters_per_unit` / `calories_per_unit`.

## Add a water six-pack

```yaml
action: ready_home.add_item
data:
  name: Bottled water
  quantity: 6
  desired_quantity: 12
  unit: piece
  location: Garage
  category: Water
  contents_per_unit: 1.5
  contents_unit: liter
  priority: essential
```

## Add food with calories

```yaml
action: ready_home.add_item
data:
  name: Instant rice
  quantity: 10
  unit: pack
  category: Food
  contents_per_unit: 400
  contents_unit: gram
  calories_per_content: 3.54
  expiry_date: "2027-06-01"
```

## Update an item

```yaml
action: ready_home.update_item
data:
  name: Bottled water
  quantity: 4
  desired_quantity: 12
```

## Remove an item

```yaml
action: ready_home.remove_item
data:
  name: Instant rice
```

## Consume one unit

```yaml
action: ready_home.adjust_quantity
data:
  name: Bottled water
  delta: -1
```

## Look up a barcode

```yaml
action: ready_home.lookup_barcode
data:
  barcode: "3017620422003"
```

The response has `found: true` with the product details, or `found: false` when Open Food Facts does not know the barcode. If Open Food Facts cannot be reached or gives an unusable answer (timeout, server error), the action fails with an error instead, so a script can tell "no such product" from "try again later". Lookups are limited to one per second per user.

## List low-stock items

```yaml
action: ready_home.list_items
data:
  status: low_stock
```

`status` may be `expired`, `expiring`, `low_stock`, or `ok`. You can also filter with `location`, `category`, and `readiness` (`food` / `water` / `pet_food` / `none`). The response is `{ count, items }` where each item is the same summary shape used on sensors and events (see [5. Sensors and events](05-sensors-and-events.md)).

```yaml
action: ready_home.list_items
data:
  status: expired
```

```yaml
action: ready_home.list_items
data:
  status: expiring
  location: Pantry
```

## Apply a kit template

Adds checklist items from a built-in template (`first_aid`, `go_bag`, `basic_tools`). Existing names (case-insensitive) are skipped; new items start at quantity `0` with a `desired_quantity`.

```yaml
action: ready_home.apply_kit_template
data:
  template_id: first_aid
```

To add only some of the missing items, pass `item_names` (names are matched case-insensitively and must belong to the template; an unknown name is rejected, an empty list adds nothing). You can also pass `item_keys` (the stable key of each item, for example `spare_batteries`; list them with the `ready_home/kit_templates/list` websocket command) instead of or together with `item_names`; both together add the union, and an unknown key is rejected. Leave both out to add every missing item **except ignored ones** (ignored items are listed in the response as `ignored` / `ignored_count`). Names or keys passed explicitly are always added, even when ignored.

```yaml
action: ready_home.apply_kit_template
data:
  template_id: first_aid
  item_names:
    - Bandages
    - Gauze
```

## Push low-stock items to a todo list

Uses the todo entity from **Configure → Restock**, or `entity_id` in the call. Skips lines that already exist on the list.

```yaml
action: ready_home.push_restock_list
data:
  entity_id: todo.shopping_list
```

## Export / import inventory

```yaml
action: ready_home.export_inventory
```

Response shape: `{ version, exported_at, items: [...], ignored_template_items: { <template_id>: [<item key>, ...] } }` (full item dicts; the ignored kit template items of this profile).

```yaml
action: ready_home.import_inventory
data:
  mode: merge   # or replace
  items:
    - name: Bottled water
      quantity: 6
      desired_quantity: 12
      unit: piece
      category: Water
```

`ignored_template_items` is optional on import, so exports from older versions still import. Entries may be item keys or the English item names used before item keys existed; both are resolved to keys. `replace` overwrites the ignored items only when it is given, `merge` adds to them; unknown templates and item names are dropped.

`merge` upserts by `id`, else by unique case-insensitive name. `replace` swaps the whole inventory in one step.

Every imported item is checked like an `add_item` call: `name` is required (up to 200 characters), numbers must be finite and between 0 and 1,000,000,000, `barcode` must be 4-32 letters or digits, `expiry_date` must be `YYYY-MM-DD`, `unit` and `priority` must be known values, and `id` (optional) may only contain letters, digits, `-` and `_`. If any item is invalid, the action fails with the index of the first bad item and **nothing is imported**. Unknown keys are ignored, and the same `id` twice in one import is rejected.

## Ignoring kit template items (websocket)

The panel uses two websocket commands (admin only for writes): `ready_home/kit_templates/list` (optional `config_entry_id`; each item has a stable `key` and an `ignored` flag) and `ready_home/kit_templates/set_ignored` with `template_id`, `item_keys` (at most 100 keys of up to 100 characters, each belonging to the template), `ignored` (`true` to ignore, `false` to restore) and optional `config_entry_id`. Unknown templates or names are rejected and nothing changes.

## Settings (websocket)

The panel reads the profile's settings with the `ready_home/settings` websocket command (optional `config_entry_id`); the same object is the `settings` part of every `ready_home/subscribe` snapshot. Besides the readiness targets and lists it carries `country`: the profile's country code from the supported list (two-letter ISO code, or `OTHER`). Profiles that existed before countries report `NL`. The field is additive; older panels ignore it.

---

**Previous:** [3. Usage](03-usage.md) · **Next:** [5. Sensors and events](05-sensors-and-events.md)
