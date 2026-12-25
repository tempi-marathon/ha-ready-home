# Ready Home for Home Assistant

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.8%2B-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![Marketplace](https://img.shields.io/badge/Install-Marketplace-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://www.hacs.xyz/docs/marketplace/)
[![GitHub Release](https://img.shields.io/github/v/release/tempi-marathon/ha-ready-home?style=for-the-badge&include_prereleases&logo=github&logoColor=white)](https://github.com/tempi-marathon/ha-ready-home/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-green?style=for-the-badge&logo=github&logoColor=white)](SECURITY.md)
[![Buy me a coffee](https://img.shields.io/badge/Donate-Buy%20me%20a%20coffee-red?style=for-the-badge&logo=kofi)]([https://www.buymeacoffee.com/clooos](https://ko-fi.com/tempi_marathon/tip))

Track household emergency supplies, measure readiness against water and calorie targets, and surface expired, expiring, and low-stock items as Home Assistant sensors, events, in-app notifications and a sidebar panel with a dashboard.

<p align="center">
  <img src="https://raw.githubusercontent.com/tempi-marathon/ha-ready-home/main/docs/images/hero.png" alt="Ready Home" width="640" />
</p>

## Features

- **Dashboard** — The panel opens on a Dashboard that shows what needs attention first: expired items, items expiring urgently, items expiring soon and low stock, each as a box you can select to see exactly those items. Readiness cards (overall, water, food, pet food) and category completeness follow. A brand-new household shows a friendly "start filling your supplies" box instead of an alarm
- **Page menu with links** — Switch between **Dashboard** and **Inventory** from the header (tabs on a desktop, one menu button on a phone). Every page has its own link (`#dashboard`, `#inventory`), so Back and Forward work and you can bookmark a page. The page you used last is remembered per user. **Scan**, **Add item**, **Add from template** and **Push restock list** now sit on the Inventory page
- **Notification center** — A bell in the header counts what you have not read yet. It lists expired items, items expiring soon, low stock and readiness below your target, as one clear message per situation, with a button that opens the matching items. Mark as read and dismiss are kept per user on the server, so they follow you across devices. Ready Home never creates Home Assistant persistent notifications
- **What's new notice** — After you upgrade to a new release line (such as 0.6), a short "What's new" message appears once in the bell, in English or Dutch. Nothing is fetched from the internet
- **Notification event** — `ready_home_notification_created` fires when a notification appears or gets worse, so an automation can send it to your phone. It never contains item names
- **Several households** — Add Ready Home more than once (home, cabin, parents' house). Each household is separate: its own inventory, targets, pets, sensors and country. One sidebar panel with a **Household** picker, remembered per user
- **Setup wizard** — A new household opens with a short wizard in the panel that suggests a minimum set of supplies scaled to the people, days and pets. Each item has a short note on where it comes from; quantities from official guidance are marked **Official minimum**, everything else is an estimate you can change later. You can ignore items you never want suggested
- **Inventory** — Items with quantity, desired quantity, expiry, priority, location, and category
- **Readiness** — Water (liters) and food (calories) on-hand vs per-person targets over a configurable duration (default 72 hours). Optionally add **pets**: their water joins the water target and their food is a separate target in grams
- **Category completeness** — Checklist scoring for non–food/water categories; kit templates (first aid, go bag, tools, water and food, hygiene and warmth, baby care, pet care) seed checklist items
- **Sensors** — Overall / water / food readiness %, category completeness, expired / expiring / low-stock counts, needs-attention binary sensor
- **Actions** — Inventory CRUD, barcode lookup, kit templates, restock → todo list, import/export
- **Events** — Enter and clear transitions for expired / expiring / low stock, plus the notification event
- **Sidebar** — Ready Home panel (en/nl) with Dashboard, Inventory, setup wizard and household picker
- **Barcode** — Open Food Facts lookup via action, websocket, or sidebar panel. Camera scan uses the Home Assistant Companion app; on desktop enter the code and tap Lookup

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/tempi-marathon/ha-ready-home/main/docs/images/panel-mobile.png" alt="Ready Home on mobile" width="280" /><br />
  <em>Mobile panel — readiness cards and inventory list</em>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/tempi-marathon/ha-ready-home/main/docs/images/panel-add-item.png" alt="Add item with barcode lookup" width="360" /><br />
  <em>Add / edit item — barcode lookup, stock, calories, expiry</em>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/tempi-marathon/ha-ready-home/main/docs/images/ha-sensors.png" alt="Home Assistant readiness sensors" width="280" /><br />
  <em>Home Assistant sensors — readiness %, expired, expiring, low stock</em>
</p>

## Install

### Home Assistant 2026.11+ (Marketplace)

[![Open Ready Home in the Home Assistant Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=tempi-marathon&repository=ha-ready-home&category=integration)

1. Settings → **Marketplace** → search for **Ready Home**, or use the button above (custom repository if needed)
2. Download **Ready Home** (restart if Home Assistant asks)
3. Settings → Devices & Services → Add Integration → **Ready Home**, or use the setup button below
4. Enter a name for the household and check its country. Then open **Ready Home** in the sidebar: a short setup wizard asks who lives there, for how long you want to be prepared and about pets, and suggests a minimum set of supplies (you can skip it)

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=ready_home)

<!-- ha-marketplace:exclude-start -->
### Home Assistant 2026.10 and older (HACS)

[![Open Ready Home on Home Assistant Community Store (HACS).](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=tempi-marathon&repository=ha-ready-home&category=integration)

1. Open HACS → search for **Ready Home**, or use the button above (custom repository if needed)
2. Download **Ready Home**, restart Home Assistant
3. Settings → Devices & Services → Add Integration → **Ready Home**, or use the setup button above
4. Enter a name for the household and check its country. Then open **Ready Home** in the sidebar: a short setup wizard asks who lives there, for how long you want to be prepared and about pets, and suggests a minimum set of supplies (you can skip it)

<!-- ha-marketplace:exclude-end -->

Full guide: [1. Installation](docs/01-installation.md) · [2. Configuration](docs/02-configuration.md) · [3. Usage](docs/03-usage.md)

Upgrading from an older version? Everything you have stays as it is; see [Upgrading and downgrading](docs/01-installation.md#upgrading-and-downgrading).

## Documentation

1. [Installation](docs/01-installation.md)
2. [Configuration](docs/02-configuration.md)
3. [Usage](docs/03-usage.md)
4. [Actions](docs/04-actions.md)
5. [Sensors and events](docs/05-sensors-and-events.md)
6. [Automations](docs/06-automations.md)
7. [Readiness math](docs/07-readiness.md)
9. [Preparedness sources](docs/09-preparedness-sources.md) — where the template quantities come from, and what is official advice

## Donate

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/Z6A229BZSN)

## License

[MIT](LICENSE)
