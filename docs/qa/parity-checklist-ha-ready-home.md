# Parity checklist: panel before and after the UI library migration

Compares the panel before the migration (`main` at `3efc66a`, release 0.3.0) with the panel after
slices 1 to 8 (library `@tempi-marathon/ha-panel-ui` 0.3.0). The backend, websocket commands,
services, entities and stored data did not change (`git diff` of `custom_components/**/*.py` and
`tests/**/*.py` across the slices is empty).

**Status values**: `unchanged` (same behavior), `accepted` (intended difference, listed in the spec),
`changed` (visible difference found while migrating, called out in the slice PR), `manual` (cannot be
shown by the automated tests; to be confirmed in `results-ha-ready-home-0.3.0.md`).

## Header and actions

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 1 | Brand logo switches to the dark logo in dark mode | unchanged | logic untouched; dark mode now also mirrored to the library (`theme_wiring.test.ts`) |
| 1a | Header bar | changed | library page (`hpu-page`, library 0.9.0): a 56px bar with the logo, a menu button on phones and the same buttons on the right; the bar has its own background and a bottom border (`manual`, check phone and wide in light and dark) |
| 2 | Wide screens show Scan, Add from template and Add item as buttons | unchanged | `panel.test.ts` "header actions" |
| 3 | Narrow screens show Add item plus a More actions menu (Scan, Add from template, Push restock list when a list is set) | unchanged | `panel.test.ts` "header actions" |
| 4 | More menu: arrow keys move, Escape closes and refocuses the trigger, an outside click closes | unchanged | `panel.test.ts` "header actions" |
| 5 | Users who cannot change inventory see no action buttons and no Remove | unchanged | `panel.test.ts`, `inventory_table.test.ts` |
| 6 | Narrow screens show the sidebar menu button | unchanged | code path untouched |
| 7 | Push restock list reports errors inline | unchanged | plus a result toast (accepted) |

## Readiness cards

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 8 | Readiness, Food, Pet food and Completeness cards open an explanation dialog; Water is not clickable | unchanged | `panel.test.ts`, `stat_cards.test.ts` |
| 9 | Pet food card only appears when pets create a pet food target | unchanged | `panel.test.ts` "pet food" |
| 10 | Card and time-on-hand colour follow supply hours; only low values colour the time line | unchanged | card icon and time-on-hand line follow supply hours; Completeness is red below 20%, green above 90% and amber in between, with the same start-side bar (`stat_cards.test.ts`). The supply cards have their full-colour start-side bar back (library 0.5.0 `accent`) |
| 11 | Cards are announced as opening a dialog; closing the dialog returns focus to the card | unchanged | `panel.test.ts` "household modals", "readiness and completeness"; library 0.2.0 |
| 12 | Cards always sit three across | changed | responsive grid (min 11rem): three per row on a phone from 360px wide (min 6.5rem), where the cards turn compact (library 0.8.0: icon beside the label, small text, one-line figure); under 360px two per row with a last odd card spanning the row (owner feedback on `v0.4.0-beta.3` to `beta.5`; `manual`) |

## Search, filters and sort

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 13 | Search narrows the list by text | unchanged | `filter_bar.test.ts` |
| 14 | Status (expired / expiring / low stock), location, category and readiness filters narrow the list; Reset clears the filters | unchanged | `filter_bar.test.ts`; Reset is in the filter panel |
| 15 | Sort by name, expiry or quantity | unchanged | sort `hpu-select`, `manual-sort` table |
| 16 | Search, filters and sort are remembered per config entry | unchanged | `view_state.test.ts`, `filter_bar.test.ts` |
| 17 | Filters applied instantly | accepted | filter bar panel with an Apply step (spec SC-008, slice 4) |
| 18 | Status chips and their counts always visible | accepted | counts now inside the filter panel |
| 19 | Saved view survives the upgrade | changed | resets once (library stores view state under a different key layout, slice 4 PR) |
| 20 | A pet food readiness filter exists in English and Dutch | unchanged | `panel.test.ts` "pet food filter" |
| 20a | One status filter at a time | changed | several statuses can be chosen; items matching any are shown. A single status saved before this change is still read (owner feedback on `v0.4.0-beta.1`; `filter_bar.test.ts`, `view_state.test.ts`, `inventory_view.test.ts`) |
| 20b | Location and category lists are plain selects | changed | searchable, in the filter panel and the item form (owner feedback on `v0.4.0-beta.1`) |

## Inventory list

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 21 | Same columns and values: name, status badge, quantity, litres/kcal, location, category, expiry | unchanged | `inventory_table.test.ts` |
| 22 | Edit (or View when read-only) and Remove per row; Remove disabled while pending | unchanged | `inventory_table.test.ts` |
| 23 | Narrow screens show cards with the same details | unchanged | library card mode; `manual` |
| 24 | Only the name link and Edit open an item | changed | clicking anywhere on a row opens it (slice 5 PR) |
| 25 | Expired and expiring dates coloured, rows tinted by status | changed | plain text; the status badge carries the status (slice 5 PR) |
| 26 | Empty list shows "No items match." with Scan and Add an item for admins | unchanged | `inventory_table.test.ts` |
| 27 | Loading shows "Loading inventory…" | changed | skeleton rows (slice 5 PR) |

## Item dialog

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 28 | Fields, defaults (quantity 1, desired 0, unit piece, priority important) | unchanged | `form_fields.test.ts` |
| 29 | Required-field and measure validation messages, shown per field; clearing on edit | unchanged | `form_fields.test.ts` |
| 30 | Contents, calories and "not counted toward readiness" hints depend on the category | unchanged | logic untouched (`inventory_view.test.ts`) |
| 31 | Barcode scan and lookup, with the "not found" message | unchanged | `barcode-scan.test.ts`; `manual` for the camera |
| 32 | Add and Update send the same payloads | unchanged | `dialogs_toasts.test.ts` (save path), logic untouched |
| 33 | Read-only users see disabled fields and only Close | unchanged | code path untouched |
| 34 | Escape closes the dialog; clicking outside does not | unchanged | `dialogs_toasts.test.ts`; Escape on a real keyboard is `manual` |
| 35 | Enter in a field does nothing | accepted | Enter submits (hpu-form, slice 6) |
| 35a | Number fields accept any text and are checked on save | changed | letters and other characters are dropped as they are typed; save validation is unchanged (owner feedback on `v0.4.0-beta.1`; `inventory_view.test.ts` `sanitizeDecimal`) |

## Other dialogs

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 36 | Template picker: only missing items, collapsed, select-all with a mixed state, add-selected count, resets on reopen | unchanged | `panel.test.ts` "template item selection dialog" |
| 37 | Template result notice "Added N, skipped M." appears and clears | unchanged | `panel.test.ts` |
| 38 | Completeness, Readiness and household dialogs show the same content, in English and Dutch | unchanged | `panel.test.ts` |
| 39 | Escape, close button and (for these dialogs) outside click close them | unchanged | `panel.test.ts` "household modals"; real Escape and backdrop are `manual` |

## Removal, messages and language

| # | Behavior before | Status | Evidence |
|---|---|---|---|
| 40 | Removing asked with the browser's `confirm()` | accepted | themed confirmation (spec SC-008, slice 6). Remove has focus when it opens, as with `confirm()` before (library 0.4.0 `initialFocus`; `dialogs_toasts.test.ts`) |
| 41 | No message after saving, removing or sending the restock list | accepted | result toasts (spec SC-008, slice 6) |
| 42 | English and Dutch strings, falling back to English | unchanged | `localize.test.ts`, `household.test.ts` |
| 43 | Error text for Home Assistant errors | changed | the library's `formatHassError` returns the code (not JSON) for objects without a message (slice 7 PR) |
| 44 | Panel follows the Home Assistant theme | unchanged | tokens and theme sync (slice 1); colours now come from `--hpu-*` tokens. Dark-mode tone colours apply inside Home Assistant (library 0.6.1; `theme_wiring.test.ts`) |
| 45 | Page content capped at 1,100px wide | changed | uses the full width, like Home Assistant's own tables (owner feedback on `v0.4.0-beta.1`) |
| 46 | Table cells wrap when the window is narrow | changed | status, quantity, expiry and the buttons stay on one line; the table scrolls sideways (library 0.4.0 column `nowrap`; `inventory_table.test.ts`) |
| 46a | Empty location, category and expiry show "—"; empty litres/kcal are blank | changed | every empty cell shows "—" in the table; phone cards hide empty fields (library 0.5.0 `empty-cell`; `inventory_table.test.ts`) |
| 47 | Dialogs on a phone | changed | explanation dialogs are a bottom sheet sized to their content; the item form and templates fill the screen; both keep clear of the status bar (library 0.4.0; `manual`) |
| 47a | Water card opens a dialog | changed | water needs per age category, per pet, and the total for the duration, like Food (owner feedback on `v0.4.0-beta.3`; `panel.test.ts` "water needs modal") |
| 47b | Search, Filters and sort share one line | changed | on a phone the sort select has its own line below search and Filters, so the placeholder and sort label are not cut off (owner feedback on `v0.4.0-beta.3`; `manual`) |
| 47c | Water, Food and Pet food dialogs | changed | library data table with total rows (library 0.9.0); on a phone each row becomes a card, totals at the end (`manual`) |
| 47d | Completeness dialog | changed | one section per category with a score badge, missing items in a library list; "expired" stays red, a complete category shows a green badge with a check (`manual`) |

## Beyond the spec: found while preparing the manual checks

- The library's manual checks mention a **connection-loss banner** and **column-header sorting**. The
  panel had neither before the migration (sort is the select next to the filters), so these are not
  parity items. Adopting `hpu-banner` and sortable columns would be new features.
