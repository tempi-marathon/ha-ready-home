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
| `low_stock_count` | Items below their desired quantity (strictly below: an item at exactly its desired quantity is not low) |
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

## Notification event

Besides the six item events above, Ready Home fires one more event for its own in-app notifications: `ready_home_notification_created`. Use it to forward a warning to your phone or to flash a light.

In-app notifications are grouped, not per item: each household has at most one for **expired** items, one for items **expiring soon**, one for **low stock** and one for **low readiness**. They clear by themselves when the situation ends.

| What happens | Event fires? |
|--------------|--------------|
| A notification appears for the first time | Yes |
| The same notification is raised again: more items are affected than when it was last raised, or it became more serious (for example expiring stock now includes an urgent item, or readiness went from "below target" to "nothing on hand") | Yes, with a higher `rev` |
| The situation is unchanged, Home Assistant restarts, items are fixed (fewer affected), or the notification clears | No |

One edge case: if one item is fixed and another becomes affected in the same moment, the count stays the same, so the notification is not raised again.

How serious each notification is:

| Notification | Severity | Appears when |
|--------------|----------|--------------|
| Expired items | `warning` | at least one item is past its expiry date |
| Expiring soon | `warning` when at least one item is inside the urgent window, otherwise `info` | at least one item is inside the urgent or the wider expiring window |
| Low stock | `info` | at least one item is below its desired quantity, and at least one item in the household has stock (a household where nothing has been stocked yet is not told every item is low) |
| Low readiness | `info` when the supply is below your target duration, `warning` when it is zero | the household has people set, has stock, and was first seen by this feature at least 7 days ago; see [7. Readiness math](07-readiness.md#the-low-readiness-notification) |

`critical` is a third severity level that is reserved for later features; nothing fires it today. A household that is still being set up (waiting for the setup wizard) has no notifications.

```yaml
notification_id: "01HXYZ...:stock_expired"
type: stock_expired       # stock_expired, stock_expiring, stock_low, readiness_low,
                          # whats_new or migration_note
severity: warning         # info, warning or critical
count: 3                  # how many items are affected (the three stock types only)
config_entry_id: "01HXYZ..."   # the household's id (null for system notifications)
household: "Home"         # the household's name (null for system notifications)
rev: 1                    # 2, 3, ... each time it is raised again
```

The event never contains item names, notes or barcodes, and no text: only the type, the count and the household, so it is safe in the recorder. Ready Home does **not** create Home Assistant persistent notifications, services or entities for these notifications; the event is the way to automate on them. The Activity / logbook shows a short line for each one (for example "3 items expired").

### What's new and system notifications

Besides the warnings above, Ready Home has a few notifications that belong to no household. They are called **system notifications** and show up for everyone, whichever household they are looking at.

**What's new.** When you upgrade to a version that starts a new release line (0.6, 0.7, 1.0 and so on), existing installs get one notification, "What's new in Ready Home 0.6", with a short text in English or Dutch and a link to the release page. The text comes from a file that ships with Ready Home. Ready Home does not go online to fetch it.

- It appears **once per release line**. Patch releases (0.6.1) and beta builds of the same line do not announce it again, and restarting, reloading or going back to an older version and forward again does not bring it back.
- If you skip several versions, you only get the entry for the version you are on now.
- A brand-new install never gets it. A household that is still waiting for the setup wizard does not count as an existing install.
- Each person can read or dismiss it for themselves. A dismissed one does not return. It disappears by itself after 90 days.
- When it appears it fires `ready_home_notification_created` like any other notification, with `type: whats_new`, `config_entry_id: null`, `household: null` and no `count`.

**Migration notes.** The same mechanism can show a one-off note when a release has to change stored data ("your data was upgraded"). Each note is created exactly once. This release does not need any, so you will not see one.

---

**Previous:** [4. Actions](04-actions.md) · **Next:** [6. Automations](06-automations.md)
