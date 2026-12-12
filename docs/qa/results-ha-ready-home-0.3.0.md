# Manual check results: ha-ready-home on `@tempi-marathon/ha-panel-ui` 0.4.0

Checks come from the library's `docs/qa/manual-checks.md`. This file records the outcome for
ha-ready-home. **Status: manual checks run by the owner on `v0.4.0-beta.1` to `v0.4.0-beta.8`;
signed off on beta.8, with the caveats listed under Sign-off.** (The file name keeps the library version the checks
started on, 0.3.0, so existing links still work.)

## Automated (run on the slice 8 branch)

| Check | Result |
|---|---|
| `ruff check custom_components scripts tests` | passed |
| `pytest tests/` | 284 passed |
| `npm run lint`, `npm test`, `npm run build` | passed (Vitest: see the slice 8 PR for the count) |
| No colour literals in `frontend/src` (hex, `rgb()`, `hsl()`) outside icon path data | none found |
| No native `confirm()` in `frontend/src` | none found |
| `frontend/src/panel.ts` length | under 1,500 lines |

## Setup

- Home Assistant: Home Assistant OS 18.5; Core 2026.12.0; Supervisor 2026.12.0; Frontend 20261125.4
- Integration builds: `v0.4.0-beta.1` (library 0.3.0), `v0.4.0-beta.2` (library 0.4.0), then
  `v0.4.0-beta.3` (library 0.6.0), `v0.4.0-beta.4` (library 0.6.2), `v0.4.0-beta.5` (library 0.7.0),
  `v0.4.0-beta.6` (library 0.8.0), then `v0.4.0-beta.7` and `v0.4.0-beta.8` (library 0.9.0)
- Browser: desktop Safari on macOS
- Phone and Companion app version: iPhone 17, iOS 27.2.1, Home Assistant app 26.12.10 (26.3412)
- Nabu Casa remote access used: not reported

## Each of: desktop light, desktop dark, phone light, phone dark

| Check | Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|---|
| 1. Theme colours and font follow the active HA theme | pass | pass | pass | pass |
| 2. Narrow: table becomes cards, modals become sheets, sidebar menu button shows | n/a | n/a | pass (beta.3) | pass (beta.3) |
| 3. Switch to a community theme and back: nothing unstyled or unreadable | not tested | not tested | not tested | not tested |

- Check 1 passed on beta.1 and nothing theme-related changed after it.
- Check 2 failed on beta.1: dialogs went under the status bar and the heading and close button were hidden. Fixed in library 0.4.0 and passed on beta.2. Open follow-ups: the filter sheet's Apply button is too close to the bottom edge, the item form scrolls sideways because of the date field, and cards show empty fields. All three passed on beta.3.
- Check 3 was not tested because no community theme is installed. Only the default themes were checked.
- A result toast and the confirmation dialog in dark mode: pass (beta.2).

## Keyboard only, desktop

| Flow | Result |
|---|---|
| Add: open the form, fill every field, submit, success toast | pass (beta.1) |
| Edit: change a field, save; invalid input shows the inline error; Esc cancels and focus returns | pass (beta.1) |
| Filter: search, open the filter panel, pick filters, Apply, active-count badge, Reset | pass (beta.1); on beta.2 also: several statuses, close button, Reset before Apply |
| Sort: change the sort select; see the order change | pass (beta.1); the panel sorts with a select, not column headers. On the iPhone app (beta.3) the list opens, but tapping another option closes it without changing the sort: open (library gap) |
| Delete: confirm dialog traps focus, Esc cancels, confirm completes and shows a toast | pass; on beta.1 Cancel had focus, the owner wants Remove. Fixed in library 0.4.0 (`initialFocus`) and passed on beta.2 |

## Behavior parity

See `parity-checklist-ha-ready-home.md`. Items marked `manual` there:

| Item | Result |
|---|---|
| Card layout on a phone (23) | pass (beta.3): empty fields are left out |
| Barcode camera (31) | pass (beta.2); Scan and Lookup line up with the input when the "not found" error shows (beta.3) |
| Real Escape and backdrop clicks (34, 39) | Escape: pass. Backdrop click (beta.3): closes the dialogs on the iPhone; on desktop the add/edit item form stays open, as intended (outside clicks are ignored there so typed input isn't lost). Pass |

Fixes checked on beta.2:
- pass: full-width desktop table without wrapping, searchable location and category lists, the barcode row without an error, card icon colours.
- fail: number fields still accept letters. The panel cleans the value, but the library input keeps showing what was typed, so the fix needs the library. The panel will add validation on save.

Fixes checked on beta.3 (library 0.6.0), all pass:
- stat card status bars; warning and danger stand out
- search inside the open dropdown, in the item form and the filter panel
- Scan and Lookup line up with the barcode input when its error shows
- number fields drop letters
- phone: cards leave out empty fields, the item form doesn't scroll sideways, the filter sheet's
  Apply button clears the bottom edge
- dialogs without buttons have no empty footer strip

Checked on beta.5 to beta.8 (libraries 0.7.0 to 0.9.0):
- beta.5: the Filters button now matches the fields beside it (pass); phone stat cards are still too
  big and too tall compared with `v0.3.0` (library gap: a compact card that changes the layout)
- beta.6 (library 0.8.0, three stat cards per row on a phone): stat cards pass
- beta.7 (library 0.9.0: library page header, data table with total rows for the household
  dialogs, list and section for the Completeness dialog, template cards): all pass
- beta.8 (review fixes: barcode lookup, import validation, atomic replace, time zone, header logo):
  barcode lookup, export and import, the header logo and expiry dates all pass

Found on beta.3, checked on beta.4 (library 0.6.2):
- pass: dark mode tone colours, sort in the iPhone app, date alignment, phone toolbar, Completeness
  colours (red below 20%, amber, green above 90%), Water card dialog
- not enough: phone stat cards are still too tall and take about half the screen; library 0.7.0 adds a
  compact card and an odd last card spans the row (to check on the next beta)

Found on beta.3:
- the date value sits at the top of the field instead of centred, in desktop Safari and on the
  iPhone (library gap)
- sort: in the iPhone app the list opens, but tapping another option closes it without changing
  the sort; desktop works (library gap)
- (fixed and passed on beta.4) dark mode: tone colours are too dark: the Filters button looks disabled, its count badge and
  the blue and red text (Edit, Reset, Remove, selected chips) are hard to read (library gap: the
  dark-mode token rules don't reach panels inside Home Assistant)

## Connection loss

Not applicable as written: the panel had no connection banner before the migration and the
migration adds none. Restarting Home Assistant with the panel open: the panel recovers its data.
**Pass** (beta.2). Follow-up if wanted: adopt the library's `hpu-banner` (new feature).

## Sign-off

- App: ha-ready-home
- Library version: 0.9.0 (beta.8)
- Home Assistant version: Core 2026.12.0 (Home Assistant OS 18.5)
- Devices: desktop Mac with Safari, iPhone 17 (iOS 27.2.1) with the Home Assistant app 26.12.10
- Pass / fail per section: themes pass (community theme not tested); narrow layout passes;
  keyboard flows pass; parity passes; connection loss passes
- Follow-ups from beta.1 and beta.2, all fixed and passed on beta.3 (library 0.4.0 to 0.6.0, and
  the panel's own validation):
  - the filter sheet's Apply button is too close to the bottom edge on an iPhone
  - number fields keep typed letters
  - Scan and Lookup line up with the barcode error text
  - the date field is too wide on an iPhone, so the item form scrolls sideways
  - phone cards show empty fields
  - select search should be inside the dropdown (feature request)
  - dialogs without buttons show an empty footer strip
  - panel: validate every number field on save
- Fixed and passed on beta.4 to beta.8: dark-mode tone colours, sort in the iPhone app, date
  alignment, phone toolbar, Completeness colours, Water card dialog, phone stat cards, the Filters
  button, the library page header and dialogs, and the review fixes
- Not tested: a community theme (none installed), and Nabu Casa remote access (not reported)
- Signed off on `v0.4.0-beta.8` (commit `5069c26`). Stable `v0.4.0` is built from that commit.
