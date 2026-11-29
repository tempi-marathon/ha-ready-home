# Manual check results: ha-ready-home on `@tempi-marathon/ha-panel-ui` 0.3.0

Checks come from the library's `docs/qa/manual-checks.md`. This file records the outcome for
ha-ready-home. **Status: automated results filled in; manual sections pending** (they need a real
Home Assistant instance, a desktop browser and a phone).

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

- Home Assistant version:
- Integration build: beta pre-release `v0.4.0-beta.N` (or the release candidate)
- Browsers and versions:
- Phone and Companion app version:
- Nabu Casa remote access used: yes / no

## Each of: desktop light, desktop dark, phone light, phone dark

| Check | Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|---|
| 1. Theme colours and font follow the active HA theme | pending | pending | pending | pending |
| 2. Narrow: table becomes cards, modals become full-height sheets, sidebar menu button shows | n/a | n/a | pending | pending |
| 3. Switch to a community theme and back: nothing unstyled or unreadable | pending | pending | pending | pending |

Also look at: a result toast in dark mode (fixed in 0.3.0), and the confirmation dialog in dark mode.

## Keyboard only, desktop

| Flow | Result |
|---|---|
| Add: open the form, fill every field, submit, success toast | pending |
| Edit: change a field, save; invalid input shows the inline error; Esc cancels and focus returns | pending |
| Filter: search, open the filter panel, pick filters, Apply, active-count badge, Reset | pending |
| Sort: change the sort select; see the order change | pending (the manual-checks list says "column header"; the panel sorts with a select, see below) |
| Delete: confirm dialog traps focus, Esc cancels, confirm completes and shows a toast | pending |

## Behavior parity

See `parity-checklist-ha-ready-home.md`. Items marked `manual` there are to be confirmed here:
card layout on a phone (23), barcode camera (31), real Escape and backdrop clicks (34, 39).

## Connection loss

Not applicable as written: the panel had no connection banner before the migration and the
migration adds none. Behavior to confirm: after restarting Home Assistant the panel recovers its
data. Follow-up if wanted: adopt the library's `hpu-banner` (new feature).

## Sign-off

- App: ha-ready-home
- Library version: 0.3.0
- Home Assistant version:
- Devices:
- Pass / fail per section:
- Follow-ups:
