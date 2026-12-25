# 4. Actions

Use **Developer Tools → Actions**. The sidebar panel uses `add_item`, `update_item`, and `remove_item` for writes; `adjust_quantity`, `list_items`, and `lookup_barcode` are mainly for automations and scripts.

Write actions (`add_item`, `update_item`, `adjust_quantity`, `remove_item`, `lookup_barcode`) require an **admin** user when called from the UI / Developer Tools. Automations and scripts (no user context) may still call them. `list_items` is available to any logged-in user.

## Several households

You can add Ready Home more than once (**Settings → Devices & services → Add integration**); each one is a **household** with its own inventory, targets, pets, ignored template items and sensors.

- With **one** household you never need to say which one. Everything works as before.
- With **two or more** households every action must say which household it is for, with `config_entry_id` (in the action editor this is the **Household** picker). A call without it is rejected with an error that mentions the household; an unknown id is rejected too. Nothing is ever guessed, so an automation can never change the wrong household.
- Existing automations written for a single household keep working until you add a second household. Then add `config_entry_id` to each Ready Home action.
- The same rule applies to the panel's websocket commands: `ready_home/items/list`, `settings`, `subscribe`, `kit_templates/list` and `kit_templates/set_ignored` need `config_entry_id` when there are several households, and answer with the error code `config_entry_required` (missing) or `unknown_household` (not a loaded household). `ready_home/barcode/lookup` does not depend on a household.

```yaml
action: ready_home.add_item
data:
  config_entry_id: 01J8EXAMPLEENTRYID   # pick the household in the UI editor
  name: Bottled water
  quantity: 6
```

Find a household's id with the websocket command `ready_home/households/list`, or in the YAML view of the action editor after picking the household. `ready_home/households/list` returns `{ households: [{ config_entry_id, name, country, setup_pending, loaded }] }` with the default household first, then the others by creation date. `ready_home/households/subscribe` returns the same list now and pushes it again when a household is added, removed, renamed, loaded or unloaded, or changes country. Any logged-in user may read them.

The default household is the one that existed before several households were possible. If it is deleted, the oldest remaining household takes over.

Each household's todo list for restocking is its own setting (**Configure → Restock**), so `push_restock_list` and automatic restock pushes only use the list of the household they run for. Export and import are per household; the export format is unchanged and contains no country.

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

Adds checklist items from a built-in template (`first_aid`, `go_bag`, `basic_tools`, `water_food`, `hygiene_warmth`, `baby_care`, `pet_care`; see [Kit templates](#kit-templates)). Existing names (case-insensitive) are skipped; new items start at quantity `0` with a `desired_quantity`.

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

Response shape: `{ version, exported_at, items: [...], ignored_template_items: { <template_id>: [<item key>, ...] } }` (full item dicts; the ignored kit template items of this household).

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

## Kit templates

Built-in templates (keys never change; new templates and rows are only ever added):

| Template | Items | Notes |
|----------|-------|-------|
| `first_aid` | 6 | unchanged keys and names |
| `go_bag` | 12 | adds `emergency_cash`, `spare_keys`, `phone_list_paper`, `go_bag_backpack`, `foldable_jerrycan` |
| `basic_tools` | 7 | adds `basic_hand_tools`, `camping_stove` |
| `water_food` | 2 | `drinking_water` (1.5 L bottles), `food_ready_to_eat` (packs of about 2,000 kcal) |
| `hygiene_warmth` | 11 | toilet paper, wet wipes, hygiene, blankets, power bank, light |
| `baby_care` | 5 | formula, diapers, wipes, cream, pain reliever |
| `pet_care` | 5 | pet food, carrier/leash, waste bags, medication, records |

`emergency_cash` is counted in euros (the quantity is the amount, the unit stays `piece`). The old `cash_small_bills` row stays in `go_bag`, in this action and in existing inventories, but the setup wizard no longer suggests it. Priorities of a few existing rows were adjusted; this only affects items you add afterwards, never what is already stored.

`apply_kit_template` adds each row with its fixed starting quantity; the wizard below scales the quantities to your household. Each row also carries `basis` (`official` or `suggestion`; the wizard preview reports `suggestion` for every row when the household's country is not one where the official guidance is verified, and says so in `guidance.verified`), `sources` (ids listed in [9. Preparedness sources](09-preparedness-sources.md)) and an optional `hint` key in the `ready_home/kit_templates/list` result.

## Setup wizard (websocket)

Three commands serve the panel's setup wizard. All take an optional `config_entry_id` (required with several households) and use the household's own targets; the wizard has no formulas of its own.

**`ready_home/wizard/preview`** (any user, read-only). In: `answers` = `{ counts: { adults, children, babies_toddlers, seniors }, duration_hours, pets: [{ name, type, food_grams_per_day, water_liters_per_day }] }`. Each count is 0 to 50 with at least one person in total; `duration_hours` is 24 to 8760 (the panel offers the presets 72, 168, 336 and 720, and a custom number of days from 1 to 365). Out: `targets` (`water_liters`, `food_kcal`, `pet_food_g`), `on_hand` (the part of those targets that existing, non-expired stock already covers, counted with the household's category mapping), `templates` (each with `id`, `name` and `items`: `key`, `name`, `category`, `desired_quantity`, `priority`, `unit`, `ignored`, `exists`, `basis`, `sources`, `hint`), `cash` (`amount`, `currency`), `default_duration_hours`, `duration_note`, `guidance` (`verified`, `country`: whether the official minimum guidance is verified for the household's country, true for the EU member states) and `texts` (the en/nl text of every hint key and note in the result). Baby rows only appear with babies or toddlers, pet rows only with pets, and `cash_small_bills` never appears. The water, food and pet food rows are sized to what is still missing (target minus `on_hand`) and are left out when existing stock already covers the target. Ignored rows are included with `ignored: true`; rows whose name already exists have `exists: true`.

**`ready_home/wizard/apply`** (admin or automation). In: `answers`, `selected` = `{ template_id: [item key] }` and `ignored` = `{ template_id: [item key] }`. Selected rows are added with the scaled quantity and zero stock (an existing name is skipped; a selected row that was ignored is added and its ignore is lifted). Ignored keys are added to the household's ignores. Out: `added_count`, `skipped_count`, `ignored_count` (keys newly ignored) and `setup_pending: false`. Apply is atomic: everything is checked first (including the 2000 item limit), items, ignores and, on the first run, settings change together, or nothing changes at all. Errors: `unauthorized`, `invalid_format`, `inventory_full`, `apply_failed` (nothing changed; a pending household stays pending). On the **first run** of a household that is still set up pending, apply also saves the composition, duration and pets as the household's settings and ends the pending state. On every later run it **never** saves settings: the answers only scale the suggestions.

**`ready_home/wizard/complete`** (admin or automation). Marks a pending household as set up without creating anything (Skip). Repeating it is harmless. Out: `{ setup_pending: false }`.

## Notifications (websocket)

The panel's notification centre uses four websocket commands. They are new and only add to what exists; nothing else changed. **Any logged-in user** may use all four: read and dismissed state belongs to the person asking, so you can only change your own, and it is kept on the server, so it follows you to your other devices.

`config_entry_id` is optional on all four. Leave it out for every household plus the system notifications; give it for one household plus the system notifications. Unlike the other commands, leaving it out with several households is **not** an error. A household that does not exist (or is not loaded) answers `unknown_household`.

**`ready_home/notifications/list`**. In: optional `config_entry_id`, optional `include_dismissed` (default `false`). Out: `{ notifications, unread_count, supported_action_kinds }`. Each notification has `id`, `type`, `kind` (`condition` or `one_shot`), `source`, `severity` (`info`, `warning` or `critical`), `config_entry_id` and `household` (both `null` for system notifications), `created_at`, `updated_at`, `rev`, `params` (for example `count` and `item_ids`, which lists at most 5 ids while `count` is the full number), `actions`, `texts` (only for `whats_new` and `migration_note`: `{ title: { en, nl }, body: { en: [...], nl: [...] }, link }`, otherwise `null`), and `read` and `dismissed` for the caller. Sorted by severity (critical, warning, info), then newest first. `unread_count` counts what is neither read nor dismissed. Dismissed notifications are left out unless `include_dismissed` is set.

**`ready_home/notifications/subscribe`**. In: optional `config_entry_id`. Sends the same object as `list` now and again after every change that affects the caller: a notification appears, is raised again, clears or expires, the caller reads or dismisses one on any device, or a household is removed. Several changes at once give one message. Unsubscribe the usual way.

**`ready_home/notifications/mark_read`**. In: exactly one of `ids` (a list) or `all: true` (everything `list` would show for the same `config_entry_id`), plus optional `config_entry_id`. Out: `{ unread_count }`. Giving both or neither is `invalid_format`.

**`ready_home/notifications/dismiss`**. In: `ids`, optional `config_entry_id` (only used to work out `unread_count`). Dismissing also marks read. Out: `{ unread_count }`.

An id that does not exist is `not_found` and **nothing** is changed, even for the ids that do exist. A notification that is raised again becomes unread (and undismissed) for everybody. An older panel that does not know these commands is unaffected, and the new panel treats `unknown_command` as "not supported" and hides the bell.

## Settings (websocket)

The panel reads the household's settings with the `ready_home/settings` websocket command (`config_entry_id` is optional with one household and required with several); the same object is the `settings` part of every `ready_home/subscribe` snapshot. Besides the readiness targets and lists it carries `country`: the household's country code from the supported list (two-letter ISO code, or `OTHER`). Households that existed before countries got their country from Home Assistant's own country setting when they were upgraded (`OTHER` when it is unknown); a household with no stored country reports `OTHER`. It also carries `config_entry_id`, `household_name` and `setup_pending` (always `false` for households created before this release). The fields are additive; older panels ignore them. `ready_home/households/list` reports `setup_pending` per household too.

---

**Previous:** [3. Usage](03-usage.md) · **Next:** [5. Sensors and events](05-sensors-and-events.md)
