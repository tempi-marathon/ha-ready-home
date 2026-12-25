# 3. Usage

After [installation](01-installation.md), open **Ready Home** in the Home Assistant sidebar.

## Sidebar panel

The panel has two pages, **Dashboard** and **Inventory**. The page you were on last is remembered (see [Pages, links and the last page you used](#pages-links-and-the-last-page-you-used)); the first time, you land on the Dashboard.

### Dashboard

The Dashboard shows what needs attention first, then the cards.

- **What needs attention**: one box for each of *Expired*, *Expiring urgently* (within the urgent days), *Expiring soon* (within the expiring days) and *Low stock*, only when there is something in it. Each box shows how many items it holds, the names of up to three of them, an icon and a text label (so it never depends on colour alone). Select a box to open the Inventory showing exactly those items. When nothing needs attention and there is stock, the Dashboard says so. The counts use the same rules and the household's own urgent and expiring days as the Inventory filters, so the number on a box is the number of rows you get.
- **Readiness cards** (overall, water, food, pet food) and a category completeness card when checklist items exist. Not sure how readiness and completeness differ? See [Readiness or completeness?](07-readiness.md#readiness-or-completeness). Select a card for more:
  - **Readiness** explains what it measures
  - **Water** shows the household's water needs: people per age category, litres per person and per day, each pet's daily water, and the total for your chosen duration
  - **Food** shows the household's food needs: people per age category, calories per person and per day, and the total for your chosen duration
  - **Pet food** shows each pet's daily food in grams and the total for your chosen duration
  - **Completeness** is red below 20%, amber from 20% to 90% and green above 90%. It explains what it measures, then lists per category which items are missing and why (`2 of 5` in stock, or `expired`). It always covers the whole household, whatever inventory filter is active
  - The Readiness, Water, Food, Pet food and Completeness dialogs end with a short note on where the underlying settings are changed (the integration's **Configure** menu: **Readiness targets**, **Pets**, **Locations and categories**). Administrators also get a link to the Ready Home integration page; other users are told to ask an administrator

A new household does not look like an emergency. Right after the setup wizard every item still has no stock, so the Dashboard shows a friendly "Start filling your supplies" box instead of a low stock alarm (the low stock box appears as soon as one item has stock). With no items at all, administrators get **Add items** and **Add from template** (they open the Inventory with the right dialog); other users see a short note. If the wizard was skipped and the number of people is not set, the Dashboard says why readiness, water and food show "—" and, for administrators, links to the settings.

### Inventory

- Search, sort, and filters: type in the search field, or open **Filters** to pick one or more statuses (expired, expiring urgently, expiring soon, expiring (both), low stock, each with a count; items matching any of them are shown), a location, category or readiness, then press **Apply**. The location and category lists can be searched by typing. Escape, the close button or a click outside discards the choices, and **Reset** clears them. The filter button shows how many filters are active.
- Full inventory list with edit / remove. Removing an item asks for confirmation in a dialog that follows your Home Assistant theme, and saving, removing or sending the restock list shows a short message at the bottom of the screen. Dialogs close with Escape or their close button; the item form ignores clicks outside it so typed values are not lost. Select a row to open the item. In a narrow window, or on a phone, each row becomes a card that shows the same details with labels. The expiry date is plain text; the status badge shows whether an item is expired, expiring or low
- **Actions** (administrators): **Scan**, **Add from template**, **Push restock list** (when a restock list is set up) and **Add item** sit on the Inventory page. On a desktop they are buttons in the toolbar next to search, filters and sort, with **Add item** as the filled main button. On a phone there is a slim row above the list with **Add item** and a **⋮** (More actions) menu holding the others. Other users see no actions. *These used to be in the header; the header now holds the page navigation.*
- **Add from template** opens a dialog with suggested items sized from your household's saved people, duration and pets (see [Add from template](#add-from-template)). The older template lists are now suggestions inside that dialog

### Pages, links and the last page you used

The header has the same layout on every screen: on the left the Home Assistant menu button (on narrow screens) and the Ready Home logo, then the household picker when there are several households; on the right the navigation. On a desktop the navigation is two tabs, **Dashboard** and **Inventory**, with the current one marked. On a phone it is one button showing the current page; select it to open a list of pages. On very small screens (below 360 px) the button shows only the page icon and an arrow; its name is still announced by screen readers. While a household is still being set up there is no navigation.

- Each page has its own link: `#dashboard` and `#inventory` at the end of the panel address (for example `/ready_home#inventory`). The browser's Back and Forward buttons move between the pages you opened, and a link ending in `#inventory` opens the panel straight on the Inventory. `#inventory?status=expired` (also `urgent`, `expiring_soon`, `low_stock`) opens the Inventory showing only those items; this is what the boxes on the Dashboard use.
- **The last page you used is remembered per Home Assistant user, on the server**, together with your household choice, so you return to where you were on every device. A link in the address wins over what is remembered. Your choice is only saved when you change page yourself. An unknown or unreadable value means the Dashboard.
- Pages follow the household you picked: switching household keeps you on the same page.

### The bell and the notification center

The bell in the header shows how many notifications you have not read yet. On a desktop it sits at the far right, after the page tabs; on a phone it sits just before the page button. It is there on every page. If the number is above 99 it shows **99+**. Screen readers hear the count as part of its name ("Notifications, 3 unread"). If Home Assistant is still running an older Ready Home integration that does not have notifications yet (for example right after a downgrade while the browser still shows the newer panel), the bell is simply not shown and everything else works as before; reload the page after updating.

Select the bell to open the **notification center**: a dialog on a desktop and a full-height sheet on a phone. Close it with the **✕** button or the Escape key; focus returns to the bell.

- **What you see**: the notifications of the household you are looking at, plus the ones that belong to Ready Home itself (such as "What's new"). With two or more households a switch at the top (**This household and Ready Home** or **All households**) lets you change the scope. The notifications that belong to Ready Home itself are labelled **Ready Home**; in **All households** every notification also names where it comes from, so household notifications show their household. The bell counts the unread notifications of the household you are looking at and the Ready Home ones.
- **Critical warnings**: a notification with severity Critical is also shown as a banner at the top of the Dashboard until you read or dismiss it. Nothing in this release creates one; the surface is there for later features.
- **Order**: most important first (Critical, then Warning, then Info), newest first within each. The importance is always shown as an icon and a word, never by colour alone.
- **Kinds**: expired items, items expiring soon, low stock, readiness below your target, and "What's new in Ready Home" after an upgrade. A notification stands for a situation, not for a single item: "3 items are past their expiry date". Each notification remembers only a handful of the affected items (at most 5, the ones that need attention first); the count is always the full number. It disappears by itself when the situation is over. If it gets worse after you read or dismissed it (more expired items, a more urgent warning), it comes back as unread.
- **Actions**: **Show items** opens the Inventory showing exactly those items (switching household first when needed); **Show readiness** opens the readiness explanation; **Read more** opens a documentation page in a new tab.
- **Mark as read**, **Mark all as read** (everything in the scope you are looking at) and **Dismiss** only change your own view. They are kept on the server for your Home Assistant user, so they follow you to other devices, and other users keep their own. Notifications that arrive while the panel is open show up at once.
- **Nothing to show**: the center says "You are all caught up".

Ready Home notifications are separate from Home Assistant's own notifications and are never copied there. To get them on your phone, use the `ready_home_notification_created` event in an automation (see [Automations](06-automations.md)).

![Desktop panel](images/panel-desktop.png)

![Mobile panel](images/panel-mobile.png)

## Setting up a new household

A household you add in Home Assistant starts **setup pending**: opening it in the panel shows a setup wizard instead of the inventory. Only administrators see the wizard. Other users see a short notice ("Ask an administrator to finish setting up this household."), without a link, because only administrators can open the integration settings. If the household is empty and unwanted, an administrator can delete it under **Settings → Devices & services**.

The wizard sits in a centred column (about 700 px wide) on a desktop; on a phone it uses the full width. A progress header shows the steps (People, Duration, Pets, Items, Review) as numbered circles: the current step is highlighted, finished steps get a tick. On a phone it shrinks to a line such as "Step 2 of 5 · Duration" with a thin progress bar.

1. **Start.** Choose **Skip: start from scratch** to mark the household as set up without creating anything (you get the normal, empty inventory), or **Continue**.
2. **Who lives here?** The number of adults, children, babies and toddlers, and seniors. At least one person is required.
3. **How long?** The question is asked once and every choice shows hours and days: 72 hours (3 days), 1 week (168 hours), 2 weeks (336 hours), 1 month (720 hours), or a custom number of whole days (1 to 365) with the hours shown next to it. For Dutch and other EU households the 72-hour choice carries an **Official minimum** label and the note that it is the minimum recommended by the EU; for other countries it only says that a common minimum is 72 hours. The duration is stored in hours, so existing settings are unchanged.
4. **Pets.** For each pet its name, optional type, food in grams per day and water in litres per day. The about 50 ml per kg body weight per day hint helps with the water. Skip the step when you have no pets.
5. **Minimum set.** The suggested items, grouped by template (water and food, hygiene and warmth, go bag and so on) with the scaled quantity, one compact line per item (checkbox, name, quantity, **Ignore**). The chevron next to the quantity opens a short detail: the public sources that list the item (or that it is our own addition), whether the quantity is an estimate, and any note for the item. Only the few quantities that are official (water, cash) carry an **Official minimum** label, and only for Dutch and other EU households. Untick an item to leave it out this time, or **Ignore** it to never have it suggested again. Items you ignored earlier sit under **Show ignored** with a **Restore** button, and items that are already in the inventory are skipped. The quantities come from the server and cannot be typed over here; change them afterwards by editing the item.
6. **Review.** The resulting targets for water, food and pet food, the items that will be added (with zero stock), a reminder to check your kit every 6 months and a line that these quantities are generic guidance and not medical advice.

Pressing **Finish setup** saves the people, duration and pets as the household's settings, adds the items and stores the ignores, all in one step, then shows the normal view. If something goes wrong (for example the inventory limit of 2000 items would be exceeded, or you are no longer an administrator), nothing is changed, a message explains it, your answers stay on screen and the household stays pending, so you can fix it and try again.

Nothing is saved before you finish. If you close the panel or the browser tab halfway, the household stays pending and the wizard starts again at the beginning next time.

**You are never stuck in the wizard.** With two or more households the household picker stays visible and usable at every step, also on the administrator notice. Choose another household at any moment: the wizard's answers are thrown away, the pending household stays pending, and the wizard shows again when you come back. The first time you open the panel after a new household was added, the panel opens that household for you (the newest one, if several are waiting), once per user. After that your remembered household applies again and there is no redirect, also when it is a pending one. Other households and their sensors, services and the panel keep working normally.

### Add from template

**Add from template** (on the Inventory page: toolbar button, or the **⋮** menu on a phone) opens a dialog with the suggested items only. It asks no questions: the quantities are sized from the household's saved people, duration and pets, and the top of the dialog says which ones ("Based on your household: 2 adults, 1 child, 3 days, 1 pet. Change this in the settings."). **This never changes your saved settings or targets.** You can untick items, ignore or restore them, and press **Add** after a short review. Items whose name already exists, and items you ignored, are skipped; water, food and pet food you already have in stock is subtracted from the suggested quantity. A short message afterwards says how many items were added and skipped. The `apply_kit_template` action is unchanged for automations.

## Several households

With one household the panel looks exactly as it always did. Once you add a second Ready Home (**Settings → Devices & services → Add integration**, see [Configuration](02-configuration.md)), a **Household** picker appears in the header of the panel, right after the Ready Home logo. Each entry shows the household's name and country; a long name is shortened and shows in full when you hover over it. On a phone, and on a window too narrow to fit it next to the page tabs, it sits on its own slim row under the header and spans the full width.

- Everything below the picker belongs to the household you picked: readiness, the item list, templates, ignored template items, the restock list and every action (add, edit, remove, apply a template, push the restock list). Switching closes any open dialog, clears the old figures at once and shows the other household's data; nothing from the previous household stays on screen.
- **Your choice is remembered per Home Assistant user, on the server.** You see the same household on every phone, tablet and computer you use, and other people keep their own choice. It is stored in Home Assistant's own per-user data and only written when you switch (and once when a new household is opened for you). Next to the choice it keeps a short list of pending households you have already opened, so the first-open step happens only once; ids of removed households are dropped from it.
- Before you have ever switched you see the default household: the one that existed before several households were possible (or, if that one was deleted, the oldest remaining household).
- If the household you last used is deleted, the panel shows the default household and does not change your saved choice. If a household is added, renamed or removed while the panel is open, the picker updates without a reload. If a push is ever missed, it also catches up when you return to the browser tab or the connection to Home Assistant comes back.
- Filters, search and sort are remembered separately for each household. The filters you had before this feature stay with your original household.
- The picker is always available, also when a household cannot be loaded: choose another one to carry on. If remembering your choice fails (for example Home Assistant cannot save it), the switch still works and you see the default household next time.
- Everyone can view and switch households. Adding, editing, removing, templates and importing are still limited to administrators.

## Kit templates and where the quantities come from

Rows whose quantity comes from public guidance (72 hours as the minimum, 3 litres of water per person per day, EUR 70 cash per adult and EUR 30 per child) are labelled **Official minimum** for Dutch and other EU households; every other quantity is our estimate, change it freely. Each row's detail lists the sources that mention the item. See [9. Preparedness sources](09-preparedness-sources.md); this is generic guidance, not medical advice. Check your kit every 6 months.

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
