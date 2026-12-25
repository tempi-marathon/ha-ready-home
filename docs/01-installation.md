# 1. Installation

Ready Home is a custom **Integration**. On Home Assistant **2026.11+** it installs through the built-in [Marketplace](https://www.hacs.xyz/docs/marketplace/) (**Settings → Marketplace**). On **2026.10 and older**, use [HACS](https://hacs.xyz/).

**Requires Home Assistant 2026.8 or newer.** The panel now uses a shared UI library that supports 2026.8 and later. If you run an older version, stay on the previous release of Ready Home.

## Home Assistant 2026.11+ (Marketplace)

[![Open Ready Home in the Home Assistant Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=tempi-marathon&repository=ha-ready-home&category=integration)

### Steps

1. Settings → **Marketplace** → search for **Ready Home**, or use the button above (custom repository if needed).
2. Download **Ready Home** (restart if Home Assistant asks).
3. Settings → Devices & Services → Add Integration → **Ready Home**, or use the button below.
4. Enter a name for the household and check the country (preselected from your Home Assistant settings). That is all Home Assistant asks. Open **Ready Home** in the sidebar next: a short setup wizard asks who lives there, for how long you want to be prepared and about pets, and suggests a minimum set of supplies (see [Usage](03-usage.md#setting-up-a-new-household)).

[![Open your Home Assistant instance and start setting up a new integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=ready_home)

After setup, a **Ready Home** item appears in the sidebar for inventory management (add/edit/remove, filters, barcode). A new household opens with the setup wizard until you finish or skip it.

## Home Assistant 2026.10 and older (HACS)

[![Open Ready Home on Home Assistant Community Store (HACS).](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=tempi-marathon&repository=ha-ready-home&category=integration)

### Steps

1. Open HACS → search for **Ready Home**, or use the button above (custom repository if needed).
2. Download **Ready Home**, restart Home Assistant.
3. Settings → Devices & Services → Add Integration → **Ready Home**, or use the setup button in the Marketplace section above.
4. Enter a name for the household and check the country (preselected from your Home Assistant settings). That is all Home Assistant asks. Open **Ready Home** in the sidebar next: a short setup wizard asks who lives there, for how long you want to be prepared and about pets, and suggests a minimum set of supplies (see [Usage](03-usage.md#setting-up-a-new-household)).

## Upgrading and downgrading

Upgrading keeps everything: items, ignored template items, targets, pets, lists, thresholds and restock settings stay exactly as they were, and entity ids, unique ids and the device do not change. The only addition is a **country** on your existing household, taken from the country in your Home Assistant settings (**Other** when that is not set or not in our list); change it under **Configure → Household**. The inventory file is not touched by the upgrade. Version 0.6 adds one small file of its own for notifications (`.storage/ready_home.notifications`, created the first time it is needed) and remembers your last page in your Home Assistant user data; nothing else is created or changed. Your existing household keeps its name and entity ids (for example `sensor.ready_home_readiness`), is the default household, and is never shown the setup wizard; the wizard only appears for households you add afterwards. Automations, dashboards and actions written for one household keep working until you add a second household (then actions need a household, see [Actions](04-actions.md#several-households)).

If you go back to an older Ready Home release, Home Assistant keeps loading the entry; the older release simply ignores the country, the notification file and the remembered page, and has no bell or Dashboard. Going forward again later picks up where you left off, and the "What's new" notice does not come back. Nothing is lost and no manual step is needed. An older release only supports one household, though: before going back, delete any extra households you added (Settings → Devices & services → Ready Home → ⋮ → Delete); only the original household is supported there.

**Beta releases** (versions with `-beta` in the name) are for trying new things. They are meant to be safe, but as with any update, make a Home Assistant **backup** before installing one, so you can go back if something is not as you want.

## Lovelace resource cleanup

If you previously added a Lovelace resource for `/ready_home/ready-home.js`, you can remove it (Settings → Dashboards → ⋮ → Resources, or from YAML). Storage-mode installs clean that resource up automatically on the next load.

---

**Next:** [2. Configuration](02-configuration.md)
