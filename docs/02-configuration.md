# 2. Configuration

## Adding a household

**Settings → Devices & services → Add integration → Ready Home** (the step is called *Add household*) asks for just two things: the household's **name** and its **country**. The name must be unique (capital letters and surrounding spaces do not count), and *Home* and *Ready Home* are reserved for the first household that existed before several households were possible. The country is preselected from the country configured in Home Assistant (**Other** when that country is not in the list); you can change it.

The new household is created **setup pending**. It is not asked how many people live there: that is the job of the setup wizard in the Ready Home panel (see [Usage](03-usage.md#setting-up-a-new-household)); the Home Assistant dialog ends by telling you to open Ready Home in the sidebar to finish. This also applies to the very first household on a fresh install. Until the wizard is finished or skipped, the household has no people configured, so its readiness shows as unknown (see [Sensors and events](05-sensors-and-events.md#households-waiting-for-setup)). Finishing the wizard saves the people, duration and pets you entered as the household's settings; skipping it leaves them empty, and you can fill them in under **Configure → Readiness targets** and **Configure → Pets**.

Households that existed before this release are never setup pending, and nothing about them changes. A household you do not want can be removed like any integration entry (**Settings → Devices & services → Ready Home → ⋮ → Delete**); its items and ignored template items are deleted with it.

## Options

Each household has its own options. Open the household's entry under **Settings → Devices & services → Ready Home** → **Configure**:

- **Household** — the name of this household and its **country**. Renaming follows the same rules as setup (unique, *Home* and *Ready Home* reserved), and a new name changes the device name but never an existing entity id. The country comes from a built-in list (all EU member states plus Switzerland, Canada, Australia, the United Kingdom, the United States and **Other**) and is independent of your Home Assistant language. During setup it is preselected from the country configured in Home Assistant (**Other** when that country is not in the list); you can always change it. For now the country is only stored and shown (the panel mentions it in the dialogs behind the stat cards); it does not change any target or item. **Setups that existed before the country was added take the country from your Home Assistant settings** (or **Other** when that is not set or not in the list), the same way a new household is preselected; change it here if that is wrong. A household without a stored country is shown as **Other**.
- **Readiness targets** — a submenu with one entry per age category (adults 18–69, children 4–17, babies and toddlers 0–3, seniors 70+), a **Duration** entry, and **Back**. Each category form holds the number of people, kcal/person/day and liters/person/day (editable defaults per age category, based on average needs at a light activity level); Duration holds the readiness duration in days (1 to 365; a value saved earlier in hours is shown as days, for example 72 hours as 3 days). Saving returns to the submenu, whose description summarises the current people per category and the duration. At least one person is required across all categories. Existing setups appear as adults only, with their previous values.
- **Pets** — add, edit or remove any number of pets (name, food in grams per day, water in liters per day, optional type). Pet water is added to the water target; pet food is a separate target in grams. Existing setups have no pets.
- **Locations and categories** — storage locations, category labels, and which categories count as **food**, **water** or **pet food** (default `Pet food`) for readiness
- **Thresholds** — expiring window (default 30 days), urgent window (7 days)
- **Restock** — optional Home Assistant todo / shopping list entity, and whether to auto-push when an item newly becomes low stock

## Access

Any logged-in Home Assistant user can open the Ready Home sidebar and **view** the inventory (and call `ready_home.list_items`). **Changing** inventory — panel Add / Edit / Remove / barcode lookup / kit templates, and write actions — requires an **admin** user.

Automations and scripts (no user context) may still call those write actions. The settings of each household stay in its integration options (**Configure**), which are admin-only.

---

**Previous:** [1. Installation](01-installation.md) · **Next:** [3. Usage](03-usage.md)
