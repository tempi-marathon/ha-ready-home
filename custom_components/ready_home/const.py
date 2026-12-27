"""Constants for the Ready Home integration."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Final

DOMAIN: Final = "ready_home"
_MANIFEST_PATH = Path(__file__).with_name("manifest.json")
VERSION: Final = json.loads(_MANIFEST_PATH.read_text(encoding="utf-8"))["version"]
STORAGE_KEY_LEGACY: Final = f"{DOMAIN}.inventory"
STORAGE_VERSION: Final = 1
SAVE_DELAY: Final = 1.0


def storage_key_for_entry(entry_id: str) -> str:
    """Return the Store key for a profile's inventory."""
    return f"{DOMAIN}.inventory.{entry_id}"

# Config / options keys
CONF_NAME: Final = "name"
CONF_NUMBER_OF_PEOPLE: Final = "number_of_people"
CONF_DURATION_HOURS: Final = "duration_hours"
CONF_WATER_LITERS_PER_PERSON_PER_DAY: Final = "water_liters_per_person_per_day"
CONF_CALORIES_PER_PERSON_PER_DAY: Final = "calories_per_person_per_day"
CONF_LOCATIONS: Final = "locations"
CONF_CATEGORIES: Final = "categories"
CONF_FOOD_CATEGORIES: Final = "food_categories"
CONF_WATER_CATEGORIES: Final = "water_categories"
CONF_PET_FOOD_CATEGORIES: Final = "pet_food_categories"
CONF_PETS: Final = "pets"
CONF_EXPIRING_DAYS: Final = "expiring_days"
CONF_URGENT_DAYS: Final = "urgent_days"
CONF_TODO_ENTITY_ID: Final = "todo_entity_id"
CONF_AUTO_PUSH_RESTOCK: Final = "auto_push_restock"
CONF_COUNTRY: Final = "country"
CONF_SETUP_PENDING: Final = "setup_pending"



def conf_count(category: str) -> str:
    """Option key holding the number of people in an age category."""
    return f"count_{category}"


def conf_calories(category: str) -> str:
    """Option key holding kcal per person per day for an age category."""
    return f"calories_per_day_{category}"


def conf_water(category: str) -> str:
    """Option key holding water liters per person per day for an age category."""
    return f"water_liters_per_day_{category}"


ATTR_CONFIG_ENTRY_ID: Final = "config_entry_id"
ATTR_CATEGORIES: Final = "categories"
ATTR_MISSING: Final = "missing"

# Defaults (match Ready Home App)
DEFAULT_PROFILE_NAME: Final = "Ready Home"
DEFAULT_DURATION_HOURS: Final = 72
DEFAULT_WATER_LITERS_PER_PERSON_PER_DAY: Final = 3.0
DEFAULT_CALORIES_PER_PERSON_PER_DAY: Final = 2000
# Age categories: editable defaults per category, based on average needs at a light
# activity level: key -> (kcal/day, water L/day)
AGE_CATEGORY_ADULTS: Final = "adults"
AGE_CATEGORY_CHILDREN: Final = "children"
AGE_CATEGORY_BABIES_TODDLERS: Final = "babies_toddlers"
AGE_CATEGORY_SENIORS: Final = "seniors"
AGE_CATEGORIES: Final = (
    AGE_CATEGORY_ADULTS,
    AGE_CATEGORY_CHILDREN,
    AGE_CATEGORY_BABIES_TODDLERS,
    AGE_CATEGORY_SENIORS,
)
DEFAULT_AGE_CATEGORY_CALORIES: Final = {
    AGE_CATEGORY_ADULTS: 2200,
    AGE_CATEGORY_CHILDREN: 1800,
    AGE_CATEGORY_BABIES_TODDLERS: 1000,
    AGE_CATEGORY_SENIORS: 1900,
}
DEFAULT_AGE_CATEGORY_WATER_LITERS: Final = {
    AGE_CATEGORY_ADULTS: 3.0,
    AGE_CATEGORY_CHILDREN: 3.0,
    AGE_CATEGORY_BABIES_TODDLERS: 3.0,
    AGE_CATEGORY_SENIORS: 3.0,
}
DEFAULT_EXPIRING_DAYS: Final = 30
DEFAULT_URGENT_DAYS: Final = 7
# Cap item lists on expired/expiring/low-stock sensor attributes (HA state size)
ATTRIBUTE_ITEM_CAP: Final = 100

# Sensor keys (unique id suffixes) removed in a later release; their registry
# entries are deleted on setup so they do not linger as "unavailable".
RETIRED_SENSOR_KEYS: Final = (
    "essential_readiness",
    "essential_water_readiness",
    "essential_food_readiness",
)
# Hard ceiling on inventory size (authenticated DoS guard)
MAX_INVENTORY_ITEMS: Final = 2000
# Minimum seconds between Open Food Facts lookups per user / connection
BARCODE_LOOKUP_COOLDOWN_SECONDS: Final = 1.0
# Max OFF JSON body we will parse
BARCODE_LOOKUP_MAX_BYTES: Final = 1_048_576
DEFAULT_LOCATIONS: Final = ["Pantry", "Garage", "Basement"]
DEFAULT_CATEGORIES: Final = ["Food", "Water", "Medical", "Tools", "Other"]
DEFAULT_FOOD_CATEGORIES: Final = ["Food"]
DEFAULT_WATER_CATEGORIES: Final = ["Water"]
DEFAULT_PET_FOOD_CATEGORIES: Final = ["Pet food"]

# Events
SIGNAL_HOUSEHOLDS_CHANGED: Final = f"{DOMAIN}_households_changed"

EVENT_ITEM_EXPIRED: Final = f"{DOMAIN}_item_expired"
EVENT_ITEM_EXPIRING: Final = f"{DOMAIN}_item_expiring"
EVENT_ITEM_LOW_STOCK: Final = f"{DOMAIN}_item_low_stock"
EVENT_ITEM_EXPIRED_CLEARED: Final = f"{DOMAIN}_item_expired_cleared"
EVENT_ITEM_EXPIRING_CLEARED: Final = f"{DOMAIN}_item_expiring_cleared"
EVENT_ITEM_LOW_STOCK_CLEARED: Final = f"{DOMAIN}_item_low_stock_cleared"
# Fired once when an in-app notification is created or raised again.
EVENT_NOTIFICATION_CREATED: Final = f"{DOMAIN}_notification_created"

# In-app notifications: one new store file for the whole integration. Older versions
# never read or write it, so a downgrade leaves it on disk, unused.
NOTIFICATION_STORAGE_KEY: Final = f"{DOMAIN}.notifications"
NOTIFICATION_STORAGE_VERSION: Final = 1
# The notification hub lives under its own key. ``hass.data[DOMAIN]`` maps entry id ->
# coordinator and its length means "number of loaded households".
NOTIFICATION_HUB_KEY: Final = f"{DOMAIN}_notifications"
# The only new threshold: no readiness notification within this many days of a
# household first being seen by the notification engine (e.g. straight after the wizard).
NOTIFICATION_GRACE_DAYS: Final = 7
# One-shot notifications (what's new, migration notes) expire after this many days.
NOTIFICATION_ONE_SHOT_TTL_DAYS: Final = 90
NOTIFICATION_MAX_ONE_SHOTS: Final = 20
NOTIFICATION_MAX_ONE_SHOT_KEYS: Final = 200
NOTIFICATION_MAX_ITEM_IDS: Final = 5
NOTIFICATION_MAX_ACTIONS: Final = 3
NOTIFICATION_MAX_STATE_PER_USER: Final = 120
NOTIFICATION_MAX_PARAM_STRING: Final = 200
NOTIFICATION_MAX_ID_LENGTH: Final = 128

# Plans: shipped content and presets (data files inside the integration) and the limits
# for what a household may store. Nothing here is persisted yet; the plan store comes later.
PLAN_CONTENT_FORMAT: Final = 1
PLAN_PRESETS_FORMAT: Final = 1
# Caps chosen so the worst case fits PLAN_MAX_FILE_BYTES (measured by tests/test_plan_limits.py).
PLAN_MAX_TEXT: Final = 1000
PLAN_MAX_TEXT_PRIVATE: Final = 2000
PLAN_MAX_LABEL: Final = 60
PLAN_MAX_VALUE: Final = 100
PLAN_MAX_NOTE: Final = 100
PLAN_MAX_URL: Final = 400  # shipped presets
PLAN_MAX_USER_URL: Final = 200  # household entries
PLAN_MAX_ENTRIES_PER_FIELD: Final = 20
PLAN_MAX_ENTRIES_TOTAL: Final = 40
PLAN_MAX_CHECKLIST_CUSTOM: Final = 10
PLAN_MAX_CHECKLIST_TEXT: Final = 100
PLAN_MAX_HIDDEN_PRESET_IDS: Final = 10  # per list field
PLAN_MAX_HIDDEN_ITEMS: Final = 20  # shipped checklist items a household may hide
PLAN_MAX_FILE_BYTES: Final = 64 * 1024

# Import/export payload version
EXPORT_FORMAT_VERSION: Final = 1

# Platforms
PLATFORMS: Final = ["sensor", "binary_sensor"]

# Sidebar panel: SPA at /ready_home, JS module at a separate URL
PANEL_URL_PATH: Final = DOMAIN
PANEL_WEBCOMPONENT: Final = "ready-home-panel"
PANEL_FILENAME: Final = "ready-home-panel.js"
PANEL_MODULE_URL: Final = f"/api/panel_custom/{DOMAIN}"
# Brand assets must not share the SPA path (/ready_home)
BRAND_URL_PATH: Final = f"/api/{DOMAIN}/brand"
PANEL_ICON: Final = "mdi:shield-home"
PANEL_TITLE: Final = "Ready Home"

# Attr keys
ATTR_ITEMS: Final = "items"
ATTR_WATER_ON_HAND: Final = "water_on_hand"
ATTR_WATER_TARGET: Final = "water_target"
ATTR_WATER_PERCENT: Final = "water_percent"
ATTR_WATER_SUPPLY_HOURS: Final = "water_supply_hours"
ATTR_FOOD_ON_HAND: Final = "food_on_hand"
ATTR_FOOD_TARGET: Final = "food_target"
ATTR_FOOD_PERCENT: Final = "food_percent"
ATTR_FOOD_SUPPLY_HOURS: Final = "food_supply_hours"
ATTR_PET_FOOD_ON_HAND: Final = "pet_food_on_hand"
ATTR_PET_FOOD_TARGET: Final = "pet_food_target"
ATTR_PET_FOOD_PERCENT: Final = "pet_food_percent"
ATTR_PET_FOOD_SUPPLY_HOURS: Final = "pet_food_supply_hours"
ATTR_PET_COUNT: Final = "pet_count"
ATTR_SUPPLY_HOURS: Final = "supply_hours"
ATTR_DURATION_HOURS: Final = "duration_hours"
ATTR_DAILY_CALORIES: Final = "daily_calories"
ATTR_DAILY_WATER_LITERS: Final = "daily_water_liters"
ATTR_AGE_CATEGORIES: Final = "age_categories"
ATTR_UNMEASURABLE_WATER: Final = "unmeasurable_water_count"
ATTR_UNMEASURABLE_FOOD: Final = "unmeasurable_food_count"
ATTR_NEEDS_PEOPLE_COUNT: Final = "needs_people_count"

# Companion unit attributes (HA cannot attach UoM to attributes)
ATTR_WATER_ON_HAND_UNIT: Final = "water_on_hand_unit"
ATTR_WATER_TARGET_UNIT: Final = "water_target_unit"
ATTR_WATER_SUPPLY_HOURS_UNIT: Final = "water_supply_hours_unit"
ATTR_FOOD_ON_HAND_UNIT: Final = "food_on_hand_unit"
ATTR_FOOD_TARGET_UNIT: Final = "food_target_unit"
ATTR_FOOD_SUPPLY_HOURS_UNIT: Final = "food_supply_hours_unit"
ATTR_PET_FOOD_ON_HAND_UNIT: Final = "pet_food_on_hand_unit"
ATTR_PET_FOOD_TARGET_UNIT: Final = "pet_food_target_unit"
ATTR_PET_FOOD_SUPPLY_HOURS_UNIT: Final = "pet_food_supply_hours_unit"
ATTR_SUPPLY_HOURS_UNIT: Final = "supply_hours_unit"
ATTR_DURATION_HOURS_UNIT: Final = "duration_hours_unit"

UNIT_KCAL: Final = "kcal"
UNIT_LITERS: Final = "L"
UNIT_GRAMS: Final = "g"
UNIT_HOURS: Final = "h"

# Problem-sensor cause attributes
ATTR_CAUSE: Final = "cause"
ATTR_CAUSES: Final = "causes"
ATTR_EXPIRED_COUNT: Final = "expired_count"
ATTR_URGENT_COUNT: Final = "urgent_count"
ATTR_EXPIRING_COUNT: Final = "expiring_count"
ATTR_LOW_STOCK_COUNT: Final = "low_stock_count"
