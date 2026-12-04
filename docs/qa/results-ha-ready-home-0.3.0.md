# Manual check results: ha-ready-home on `@tempi-marathon/ha-panel-ui` 0.4.0

Checks come from the library's `docs/qa/manual-checks.md`. This file records the outcome for
ha-ready-home. **Status: manual checks run by the owner on `v0.4.0-beta.1` and `v0.4.0-beta.2`;
open follow-ups are listed under Sign-off.** (The file name keeps the library version the checks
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

## Setup (to fill in)

- Home Assistant version: (owner to fill in)
- Integration builds: `v0.4.0-beta.1` (library 0.3.0), then `v0.4.0-beta.2` (library 0.4.0)
- Browsers and versions: desktop Safari on macOS (owner to add versions)
- Phone and Companion app version: iPhone, Home Assistant iOS app (owner to add versions)
- Nabu Casa remote access used: (owner to fill in)

## Each of: desktop light, desktop dark, phone light, phone dark

| Check | Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|---|
| 1. Theme colours and font follow the active HA theme | pass | pass | pass | pass |
| 2. Narrow: table becomes cards, modals become sheets, sidebar menu button shows | n/a | n/a | pass on beta.2, with follow-ups | pass on beta.2, with follow-ups |
| 3. Switch to a community theme and back: nothing unstyled or unreadable | not tested | not tested | not tested | not tested |

- Check 1 passed on beta.1 and nothing theme-related changed after it.
- Check 2 failed on beta.1: dialogs went under the status bar and the heading and close button were hidden. Fixed in library 0.4.0 and passed on beta.2. Open follow-ups: the filter sheet's Apply button is too close to the bottom edge, the item form scrolls sideways because of the date field, and cards show empty fields.
- Check 3 was not tested because no community theme is installed. Only the default themes were checked.
- A result toast and the confirmation dialog in dark mode: pass (beta.2).

## Keyboard only, desktop

| Flow | Result |
|---|---|
| Add: open the form, fill every field, submit, success toast | pass (beta.1) |
| Edit: change a field, save; invalid input shows the inline error; Esc cancels and focus returns | pass (beta.1) |
| Filter: search, open the filter panel, pick filters, Apply, active-count badge, Reset | pass (beta.1); on beta.2 also: several statuses, close button, Reset before Apply |
| Sort: change the sort select; see the order change | pass (beta.1); the panel sorts with a select, not column headers |
| Delete: confirm dialog traps focus, Esc cancels, confirm completes and shows a toast | pass; on beta.1 Cancel had focus, the owner wants Remove. Fixed in library 0.4.0 (`initialFocus`) and passed on beta.2 |

## Behavior parity

See `parity-checklist-ha-ready-home.md`. Items marked `manual` there:

| Item | Result |
|---|---|
| Card layout on a phone (23) | pass, with a follow-up: empty fields such as Status and L / kcal still take a row |
| Barcode camera (31) | pass (beta.2). Follow-up: with the "not found" error showing, Scan and Lookup line up with the error text, not the input |
| Real Escape and backdrop clicks (34, 39) | Escape: pass (keyboard flows). Backdrop click not reported separately: to confirm |

Fixes checked on beta.2:
- pass: full-width desktop table without wrapping, searchable location and category lists, the barcode row without an error, card icon colours.
- fail: number fields still accept letters. The panel cleans the value, but the library input keeps showing what was typed, so the fix needs the library. The panel will add validation on save.

## Connection loss

Not applicable as written: the panel had no connection banner before the migration and the
migration adds none. Restarting Home Assistant with the panel open: the panel recovers its data.
**Pass** (beta.2). Follow-up if wanted: adopt the library's `hpu-banner` (new feature).

## Sign-off

- App: ha-ready-home
- Library version: 0.4.0 (beta.2)
- Home Assistant version: (owner to fill in)
- Devices: desktop Mac, iPhone with the Home Assistant app
- Pass / fail per section: themes pass (community theme not tested); narrow layout passes with
  follow-ups; keyboard flows pass; parity passes with follow-ups; connection loss passes
- Follow-ups. The first seven are reported as library gaps; the last is panel-side:
  - the filter sheet's Apply button is too close to the bottom edge on an iPhone
  - number fields keep typed letters
  - Scan and Lookup line up with the barcode error text
  - the date field is too wide on an iPhone, so the item form scrolls sideways
  - phone cards show empty fields
  - select search should be inside the dropdown (feature request)
  - dialogs without buttons show an empty footer strip
  - panel: validate every number field on save
- Not signed off yet: waiting for the library fixes and `v0.4.0-beta.3`.
