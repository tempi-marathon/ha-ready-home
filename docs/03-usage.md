# 3. Usage

After [installation](01-installation.md), open **Ready Home** in the Home Assistant sidebar.

## Sidebar panel

The panel shows:

- Readiness cards (overall, water, food, pet food) and a category completeness card when checklist items exist. Not sure how readiness and completeness differ? See [Readiness or completeness?](07-readiness.md#readiness-or-completeness). Select a card for more:
  - **Readiness** explains what it measures
  - **Water** shows the household's water needs: people per age category, litres per person and per day, each pet's daily water, and the total for your chosen duration
  - **Food** shows the household's food needs: people per age category, calories per person and per day, and the total for your chosen duration
  - **Pet food** shows each pet's daily food in grams and the total for your chosen duration
  - **Completeness** is red below 20%, amber from 20% to 90% and green above 90%. It explains what it measures, then lists per category which items are missing and why (`2 of 5` in stock, or `expired`). It always covers the whole household, whatever inventory filter is active
  - The Readiness, Water, Food, Pet food and Completeness dialogs end with a short note on where the underlying settings are changed (the integration's **Configure** menu: **Readiness targets**, **Pets**, **Locations and categories**). Administrators also get a link to the Ready Home integration page; other users are told to ask an administrator
- Search, sort, and filters: type in the search field, or open **Filters** to pick one or more statuses (expired, expiring, low stock, each with a count; items matching any of them are shown), a location, category or readiness, then press **Apply**. The location and category lists can be searched by typing. Escape, the close button or a click outside discards the choices, and **Reset** clears them. The filter button shows how many filters are active.
- Full inventory list with edit / remove. Removing an item asks for confirmation in a dialog that follows your Home Assistant theme, and saving, removing or sending the restock list shows a short message at the bottom of the screen. Dialogs close with Escape or their close button; the item form ignores clicks outside it so typed values are not lost. Select a row to open the item. In a narrow window, or on a phone, each row becomes a card that shows the same details with labels. The expiry date is plain text; the status badge shows whether an item is expired, expiring or low
- **Add from template** (admins) for first-aid, go-bag, tools, water and food, hygiene and warmth, baby care and pet care checklists (see [Kit templates](04-actions.md#kit-templates)). Each template shows how many items are missing and an expandable list of them with checkboxes (all checked by default, plus select all). Only checked items are added. **Ignore** (next to an item) hides a template item you do not want: it is no longer suggested or pre-selected, now or later. Each template then shows **Show ignored (n)**, where **Restore** brings an item back. Ignoring is saved per household, never changes items already in your inventory, and is remembered by a stable item key, so it keeps working in English and Dutch and if an item is ever reworded. Only admins can ignore or restore

On a phone, the header shows **Add item** and a **⋮** (More actions) button. **Scan**, **Add from template** and **Push restock list** (when a restock list is set up) are in that menu. On wider screens they are separate buttons.

![Desktop panel](images/panel-desktop.png)

![Mobile panel](images/panel-mobile.png)

## Several households

With one household the panel looks exactly as it always did. Once you add a second Ready Home (**Settings → Devices & services → Add integration**, see [Configuration](02-configuration.md)), a **Household** picker appears in the header of the panel, right after the Ready Home logo. Each entry shows the household's name and country; a long name is shortened and shows in full when you hover over it. On a phone, and on a window too narrow to fit it next to the header buttons, it sits on its own row under the header, above the readiness cards, and spans the full width.

- Everything below the picker belongs to the household you picked: readiness, the item list, templates, ignored template items, the restock list and every action (add, edit, remove, apply a template, push the restock list). Switching closes any open dialog, clears the old figures at once and shows the other household's data; nothing from the previous household stays on screen.
- **Your choice is remembered per Home Assistant user, on the server.** You see the same household on every phone, tablet and computer you use, and other people keep their own choice. It is stored in Home Assistant's own per-user data and only written when you switch.
- Before you have ever switched you see the default household: the one that existed before several households were possible (or, if that one was deleted, the oldest remaining household).
- If the household you last used is deleted, the panel shows the default household and does not change your saved choice. If a household is added, renamed or removed while the panel is open, the picker updates without a reload. If a push is ever missed, it also catches up when you return to the browser tab or the connection to Home Assistant comes back.
- Filters, search and sort are remembered separately for each household. The filters you had before this feature stay with your original household.
- The picker is always available, also when a household cannot be loaded: choose another one to carry on. If remembering your choice fails (for example Home Assistant cannot save it), the switch still works and you see the default household next time.
- Everyone can view and switch households. Adding, editing, removing, templates and importing are still limited to administrators.

## Kit templates and where the quantities come from

Every template row is marked with where its quantity comes from: **Official advice** (a public source gives that quantity: 72 hours as the minimum, 3 litres of water per person per day, EUR 70 cash per adult and EUR 30 per child) or **Our suggestion** (ours, change it freely), plus the sources that list the item. See [9. Preparedness sources](09-preparedness-sources.md); this is generic guidance, not medical advice. Check your kit every 6 months.

- **Water and food** rows follow your readiness targets: the water row is the water target in 1.5 litre bottles, the food row is the food target in packs of about 2,000 kcal. Water, food and pet food you already have (in the water, food or pet food categories, not expired) is subtracted, so a household that already has enough gets no such row, and one that has some gets a smaller quantity.
- **Emergency cash** is counted in euros, per household (adults and seniors, babies and toddlers count as children). It replaces the older **Cash (small bills)** row in suggestions; that row still exists in the go-bag template and in inventories that already have it.
- **Baby care** and **Pet care** rows are only suggested when the household has babies or toddlers, or pets.
- The setup wizard scales quantities to the household. Added items start at quantity 0, and items that already exist (same name) or that you ignored are skipped.

## Add and edit items

Use **Add item** (or **Edit** on a row). You can set quantity, desired quantity, location, category, priority, package contents (liters/calories), and expiry. Number fields accept digits and one decimal separator (comma or dot); other characters are ignored as you type. The location and category lists can be searched by typing.

Contents and calories are required for categories mapped to food, and contents for water; for pet food (grams or kilograms) contents are required and calories are not asked. These count toward readiness. For other categories they are optional and do not affect readiness scores.

![Add item](images/panel-add-item.png)

## Barcode

- **Desktop:** enter a barcode and tap **Lookup** (Open Food Facts).
- **Companion app:** use **Scan** with the device camera when available.

Lookup is also available via the `ready_home.lookup_barcode` [action](04-actions.md).

## Sensors

Readiness and attention counts appear as Home Assistant entities on the Ready Home device. See [5. Sensors and events](05-sensors-and-events.md).

![Sensors](images/ha-sensors.png)

---

**Previous:** [2. Configuration](02-configuration.md) · **Next:** [4. Actions](04-actions.md)
