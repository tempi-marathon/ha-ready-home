# 5. Sensors and events

## Sensors

Ready Home exposes entities such as:

| Entity (object id) | Platform | State | Useful attributes |
|--------------------|----------|-------|-------------------|
| `readiness` / `water_readiness` / `food_readiness` | sensor | % ready | people, duration, on-hand / target totals |
| `category_completeness` | sensor | average % for non–food/water checklist categories | `categories` — per-category percent / complete / total / missing names |
| `pet_food_readiness` | sensor | % of the pet food target on hand; unknown when there is no pet food target (no pets, or no pet with food above 0 g/day), 0 when there is a target and no stock | `pet_food_on_hand`, `pet_food_target`, `pet_food_percent`, `pet_food_supply_hours` with `*_unit` companions (`g`, `h`) |
| `expired_items` | sensor | count | `items` — capped list of item summaries |
| `expiring_items` | sensor | urgent + expiring count | `items`, `urgent_count`, `urgent_items` |
| `low_stock_items` | sensor | count | `items` |
| `items` | sensor | total inventory count | (diagnostic) |
| `needs_attention` | binary_sensor (`problem`) | `on` when any attention bucket is non-empty | see below |

Category completeness only scores items with `desired_quantity > 0` in categories that are **not** mapped to food or water. An item counts as complete when it is not expired and `quantity >= desired_quantity`.

Entity ids depend on the household's name. The examples on this page and in [6. Automations](06-automations.md) use the first household (`sensor.ready_home_expired_items`, `binary_sensor.ready_home_needs_attention`). Every other household gets its own ids with its name in them (see [Several households](#several-households) below): replace `ready_home_` with `ready_home_<name>_`, and check the real ids under **Settings → Devices & services → Entities**.

### Several households

Each household has its own device and its own set of entities, and they never share ids:

| Household | Device name | Example entity ids |
|-----------|-------------|--------------------|
| The first one (named *Home* or *Ready Home*) | Ready Home | `sensor.ready_home_readiness`, `binary_sensor.ready_home_needs_attention` (unchanged from before) |
| Another one named *Cabin* | Ready Home Cabin | `sensor.ready_home_cabin_readiness`, `binary_sensor.ready_home_cabin_needs_attention` |

A household's entities exist from the moment it is created, even before it has any items. Renaming a household changes the device name but never an entity id that already exists. The device name is "Ready Home" followed by the household name (before v0.5.0-beta.3 it was written "Ready Home (Cabin)"). Existing households get the new device name when Home Assistant starts; entity ids are not affected, because the id is built from the same words either way.

**Household names** must be unique, ignoring capital letters and spaces around the name (`cabin` and ` Cabin ` are the same). *Home* and *Ready Home* are reserved for the first household, the one that existed before several households were possible; they count as the same name. If that household is deleted the names are free again. The setup and rename forms show "Another household already uses this name" or a message that the name is reserved.

![Home Assistant sensors](images/ha-sensors.png)

Diagnostic attributes (people, duration, targets, totals) are also available on the device. The people sensor additionally has `age_categories` (people per category), `daily_calories`, `daily_water_liters` (people and pets) and `pet_count`. The readiness, food and pet food readiness sensors carry `pet_food_on_hand`, `pet_food_target`, `pet_food_percent` and `pet_food_supply_hours` with `pet_food_*_unit` companions (`g`, `h`):

![Diagnostics](images/ha-diagnostics.png)

### Households waiting for setup

A household that is still set up pending (waiting for the panel's setup wizard) already has all its entities from the moment it is created. Until the wizard is applied or skipped it has no people configured, so there are no targets: the readiness sensors (`readiness`, `water_readiness`, `food_readiness`) report `unknown` with the attribute `needs_people_count: true` (the overall readiness is 0 %), and the inventory sensors show an empty inventory. They fill in as soon as the household has people. Households that existed before this release are never pending.

### Needs-attention (problem) attributes

| Attribute | Meaning |
|-----------|---------|
| `expired_count` | Items past expiry |
| `urgent_count` | Items inside the urgent window |
| `expiring_count` | Items inside the wider expiring window (excluding urgent) |
| `low_stock_count` | Items at or below desired quantity |
| `causes` | List of active cause keys, e.g. `["expired","low_stock"]` |
| `cause` | Short human string, e.g. `"1 expired, 2 low stock"` |

### List attributes (`items` / `urgent_items`)

Each entry is an **item summary** (same shape as `list_items` responses). Lists are capped (100 items).

**Always present:**

| Field | Notes |
|-------|--------|
| `id` | Stable item id |
| `name` | |
| `quantity` / `desired_quantity` | |
| `unit` | Stock unit (`piece` / `pack` / `box`, …) |
| `location` / `category` | |
| `notes` / `barcode` | |
| `priority` | `essential` / `important` / `optional` |
| `expiry_date` | ISO `YYYY-MM-DD` or `null` |

**Optional** (only when set / computable): `contents_per_unit`, `contents_unit`, `calories_per_content`, `calories_per_unit`, `calories_on_hand`, `liters_per_unit`, `water_liters_on_hand`, and `pet_food_grams_on_hand` (only for items in a pet food category).

`expiring_items` puts urgent items first in `items`, and also exposes `urgent_items` (urgent-only) plus `urgent_count`.

## Events

These fire **once when an item newly enters or leaves** an attention bucket (deduped via persisted bucket state). Leaving a bucket and entering again later can fire again.

| Event | When |
|-------|------|
| `ready_home_item_expired` | Item moves into the expired bucket |
| `ready_home_item_expiring` | Item moves into the urgent **or** wider expiring window |
| `ready_home_item_low_stock` | Item newly becomes low stock |
| `ready_home_item_expired_cleared` | Item leaves the expired bucket |
| `ready_home_item_expiring_cleared` | Item leaves the urgent/expiring window |
| `ready_home_item_low_stock_cleared` | Item is no longer low stock |

There is **no** dedicated “problem” event — use the household's needs-attention binary sensor, for example `binary_sensor.ready_home_needs_attention` (or the list sensors) for state-based automations.

### Event payloads

Every event also carries `config_entry_id` (the household's id) and `household` (its name), so an automation can tell households apart. Both fields are additive; automations that ignore them keep working.

Event `item` objects use a **lean** summary: same stock / readiness fields as list attributes, but **without** `notes` or `barcode` (those stay on the panel, websocket snapshot, and sensor attributes only).

**Expired / expiring:**

```yaml
item:   # lean item summary (no notes/barcode)
bucket: "expired"   # or "expiring"
```

`bucket` is only `"expired"` or `"expiring"`. Urgent vs wider-expiring is **not** distinguished in the payload (both use `ready_home_item_expiring` with `bucket: expiring`).

**Low stock / low stock cleared:**

```yaml
item:   # lean item summary (no notes/barcode)
```

(no `bucket` field)

**Expired / expiring cleared:** same shape as enter events (`item` + `bucket`).

See [6. Automations](06-automations.md) for examples.

---

**Previous:** [4. Actions](04-actions.md) · **Next:** [6. Automations](06-automations.md)
