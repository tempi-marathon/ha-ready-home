/** Ready Home sidebar management panel. */

import { LitElement, html, nothing } from "lit";
import { MDI_CHEVRON_DOWN, MDI_DOTS_VERTICAL, STOCK_UNITS, ucfirst } from "./panel_constants";
import { panelStyles } from "./panel_styles";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import "@tempi-marathon/ha-panel-ui/components/badge/badge.js";
import "@tempi-marathon/ha-panel-ui/components/button/button.js";
import "@tempi-marathon/ha-panel-ui/components/checkbox/checkbox.js";
import "@tempi-marathon/ha-panel-ui/components/data-table/data-table.js";
import { formatHassError } from "@tempi-marathon/ha-panel-ui/helpers/errors.js";
import { confirm as confirmDialog } from "@tempi-marathon/ha-panel-ui/components/confirm/confirm.js";
import "@tempi-marathon/ha-panel-ui/components/filter-bar/filter-bar.js";
import "@tempi-marathon/ha-panel-ui/components/form/form-section.js";
import "@tempi-marathon/ha-panel-ui/components/form/form.js";
import "@tempi-marathon/ha-panel-ui/components/grid/grid.js";
import "@tempi-marathon/ha-panel-ui/components/list/list-item.js";
import "@tempi-marathon/ha-panel-ui/components/list/list.js";
import "@tempi-marathon/ha-panel-ui/components/page/page.js";
import "@tempi-marathon/ha-panel-ui/components/section/section.js";
import "@tempi-marathon/ha-panel-ui/components/icon/icon.js";
import "@tempi-marathon/ha-panel-ui/components/icon-button/icon-button.js";
import "@tempi-marathon/ha-panel-ui/components/modal/modal.js";
import "@tempi-marathon/ha-panel-ui/components/input/input.js";
import "@tempi-marathon/ha-panel-ui/components/select/select.js";
import "@tempi-marathon/ha-panel-ui/components/stat-card/stat-card.js";
import { showToast } from "@tempi-marathon/ha-panel-ui/components/toast/toast.js";
import type { Column } from "@tempi-marathon/ha-panel-ui/components/data-table/data-table.js";
import type {
  FilterBarValue,
  FilterDef,
} from "@tempi-marathon/ha-panel-ui/components/filter-bar/filter-bar.js";
import type { FilterValue } from "@tempi-marathon/ha-panel-ui/list/types.js";
import { configureLibrary } from "@tempi-marathon/ha-panel-ui/helpers/i18n-runtime.js";
import { applyTheme } from "@tempi-marathon/ha-panel-ui/tokens/theme-sync.js";
import { installTokens } from "@tempi-marathon/ha-panel-ui/tokens/tokens.js";
import {
  type HouseholdDto,
  type InventoryItemDto,
  type SettingsDto,
  type Snapshot,
  type NotificationDto,
  dismissNotifications,
  getSettings,
  isUnknownCommand,
  listHouseholds,
  markNotificationsRead,
  subscribeNotifications,
  lookupBarcode,
  subscribeHouseholds,
  subscribeInventory,
} from "./api";
import {
  defaultHouseholdId,
  firstOpenHousehold,
  hasHousehold,
  markPendingSeen,
  pruneSeen,
  resolveActiveHousehold,
} from "./household_state";
import { useSearchableSelect, watchNativeSelects } from "./native_selects";
import { TOUCH_QUERY, renderSelect } from "./select_mode";
import { installViewportFit, trackVisualViewport } from "./viewport_fit";
import { PHONE_QUERY, householdPlacement, renderHouseholdSwitcher } from "./household_switcher";
import {
  applyBarcodeLookupToForm,
  hasCompanionBarcodeScanner,
  scanProductBarcode,
  type ScanHandle,
} from "./barcode-scan";
import { BARCODE_NOT_FOUND_MESSAGE, isBarcodeNotFound } from "./errors";
import {
  filterAndSortItems,
  formatItemMeasure,
  itemStatus,
  measurePayload,
  readinessKind,
  type ReadinessKind,
  showCaloriesField,
  validateMeasureFields,
  contentsToLiters,
  parseDecimal,
  sortedOptionList,
} from "./inventory_view";
import { type InventoryAction, inventoryActions } from "./inventory_actions";
import { DEFAULT_VIEW, DESTINATIONS, asViewId, visibleDestinations, type Destination, type ViewId } from "./navigation";
import { PrefsStore } from "./prefs";
import { RouteController, formatRoute, parseHash, type Route, type RouteStatus } from "./route";
import type { Callout } from "./dashboard";
import { createPanelLocalize, statusLabel } from "./localize";
import {
  migrateLegacyViewState,
  panelViewState,
  SORTS,
  type PanelSort,
} from "./view_state";
import { readinessTone } from "./readiness_tone";
import { renderCompletenessDialog, renderReadinessDialog } from "./views/explain_dialogs";
import { renderDashboard } from "./views/dashboard_view";
import { renderBell, renderNotificationCenter } from "./views/notification_center";
import {
  inScope,
  isUnread,
  parsePayload,
  unreadCount,
  unreadKeys,
  type ResolvedAction,
  type Scope,
} from "./notifications_state";
import { renderHouseholdDialog } from "./views/household_dialog";
import { renderItemDialog } from "./views/item_dialog";
import { renderPendingNotice } from "./views/pending_notice";
import type { WizardDoneDetail } from "./views/wizard_dialog";
import "./views/wizard_dialog";
import type { HomeAssistant } from "./types";

installViewportFit();

const PANEL_TAG = "ready-home-panel";
const BRAND_BASE = "/api/ready_home/brand";
const BRAND_LOGO_URL = `${BRAND_BASE}/logo.png`;
const BRAND_LOGO_2X_URL = `${BRAND_BASE}/logo@2x.png`;
const BRAND_DARK_LOGO_URL = `${BRAND_BASE}/dark_logo.png`;
const BRAND_DARK_LOGO_2X_URL = `${BRAND_BASE}/dark_logo@2x.png`;

const TEMPLATE_NOTICE_MS = 6000;

let tokensInstalled = false;

/** Adopt the shared design tokens into the document once for the whole page. */
function installTokensOnce(): void {
  if (tokensInstalled) return;
  tokensInstalled = true;
  installTokens(document);
}

/** The part of Home Assistant's websocket connection that announces a reconnect. */
interface ConnectionEvents {
  addEventListener?: (type: "ready", listener: () => void) => void;
  removeEventListener?: (type: "ready", listener: () => void) => void;
}

export class ReadyHomePanel extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ type: Boolean }) public narrow = false;
  @property({ attribute: false }) public panel?: {
    config?: Record<string, unknown>;
  };

  @state() _households: HouseholdDto[] = [];
  /** The household the panel shows; null while unknown or on a backend without households. */
  @state() _activeId: string | null = null;
  @state() _snapshot: Snapshot | null = null;
  @state() _settings: SettingsDto | null = null;
  @state() private _search = "";
  @state() private _filterStatus: string[] = [];
  @state() private _filterLocation = "";
  @state() private _filterCategory = "";
  @state() private _filterReadiness = "";
  @state() private _sort: PanelSort = "name";
  @state() private _dialogOpen = false;
  @state() _editing: InventoryItemDto | null = null;
  @state() _form: Record<string, string> = {};
  @state() _error = "";
  @state() _barcodeError = "";
  @state() _fieldErrors: Record<string, string> = {};
  @state() _saving = false;
  @state() _scanning = false;
  @state() private _pendingRemoveIds: string[] = [];
  @state() private _completenessOpen = false;
  /** The open header or Inventory menu: the phone navigation or the Inventory "More" menu. */
  @state() private _menu: "nav" | "more" | null = null;
  /** The view shown: from the URL hash, else the remembered one, else the Dashboard. */
  @state() _view: ViewId = DEFAULT_VIEW;
  /** The view is settled (hash, remembered view); nothing is drawn before, so no wrong view flashes. */
  @state() private _viewReady = false;
  @state() private _readinessOpen = false;
  @state() private _householdModal: "water" | "food" | "pet_food" | null = null;
  /** "Add from template" (the wizard on a household that is already set up) is open. */
  @state() _wizardOpen = false;
  /** Bumped on every household switch: a new value means a new wizard with fresh answers. */
  private _wizardSession = 0;
  @state() _templateNotice = "";
  private _templateNoticeTimer: ReturnType<typeof setTimeout> | null = null;

  /** Notifications of every household plus the system ones (the panel filters by scope). */
  @state() _notifications: NotificationDto[] = [];
  /** null: not known yet; false: the backend has no notifications (older integration), no bell. */
  @state() _notifSupported: boolean | null = null;
  @state() _centerOpen = false;
  /** Ids in the list when the centre opened: only cards that arrive later are live regions. */
  _centerBaseline: Set<string> | null = null;
  @state() _notifScope: Scope = "household";
  /** Text for the polite live region (new notifications while the panel is open). */
  @state() _liveMessage = "";
  private _notifUnsub: (() => void) | null = null;
  private _notifGeneration = 0;
  private _notifStarting = false;
  private _notifSeen: Set<string> | null = null;
  private _notifConnection: ConnectionEvents | null = null;

  private _unsub: (() => void) | null = null;
  private _unsubHouseholds: (() => void) | null = null;
  private _householdsStarted = false;
  /** The connection whose "ready" (reconnect) event we listen to, to remove it again. */
  private _readyConnection: ConnectionEvents | null = null;
  private _connecting = false;
  /** Bumped whenever the inventory subscription is replaced; late answers are dropped. */
  private _generation = 0;
  /** Generation of a subscription that is still being set up (blocks duplicate starts). */
  private _startingGeneration: number | null = null;
  /** The choice saved on the server for this user (null: none, or unreadable). */
  private _savedHousehold: string | null = null;
  /** The user data under the `ready_home` key (household, seen list, last view). */
  private _prefs = new PrefsStore(() => this.hass);
  private _route = new RouteController(
    window,
    (hash) => this._onHashChange(hash),
    () => (this._isPending() || !this._viewReady ? "" : formatRoute({ view: this._view })),
  );
  /** A status from a link (`#inventory?status=expired`), applied once to the Inventory filters. */
  private _arrivalStatus: RouteStatus | null = null;
  /** Pending households this user already opened (stored with the choice, per user). */
  private _seenPending: string[] = [];
  private _connected = false;
  /** Phone layout (the picker leaves the header) and the panel's own width. */
  /** Phone-sized layout (see `PHONE_QUERY`). */
  @state() _phone = false;
  /** Touch screen or narrow window: selects are the phone's own picker, nothing grabs focus. */
  @state() _touch = false;
  private _touchQuery: MediaQueryList | null = null;
  private _stopViewport: (() => void) | null = null;
  private _watchedBar: Element | null = null;
  private _stopBarWatch: (() => void) | null = null;
  @state() private _width = 0;
  private _phoneQuery: MediaQueryList | null = null;
  private _resize: ResizeObserver | null = null;
  private _scanHandle: ScanHandle | null = null;
  private _viewHydrated = false;
  private _localize = createPanelLocalize(() => this.hass);

  connectedCallback(): void {
    super.connectedCallback();
    this._connected = true;
    installTokensOnce();
    window.addEventListener("keydown", this._onWindowKeyDown);
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    this._watchLayout();
    this._startRouting();
    void this._connect();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._connected = false;
    window.removeEventListener("keydown", this._onWindowKeyDown);
    document.removeEventListener("visibilitychange", this._onVisibilityChange);
    this._stopWatchingReconnect();
    this._stopNotifications();
    this._centerOpen = false;
    this._stopWatchingLayout();
    this._stopBarWatch?.();
    this._stopBarWatch = null;
    this._watchedBar = null;
    document.removeEventListener("click", this._onDocumentClick);
    this._route.stop();
    this._abortScan();
    this._setTemplateNotice("");
    this._stopInventory();
    this._unsubHouseholds?.();
    this._unsubHouseholds = null;
    this._householdsStarted = false;
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && this.hass) {
      // Mirror Home Assistant's dark mode and language onto the shared UI library.
      applyTheme(this, this.hass.themes);
      configureLibrary({ language: this.hass.language });
    }
    // A menu belongs to one layout (and the "More" menu to the Inventory): close it when that ends.
    if (this._menu === "nav" && (!this._phone || this._isPending())) this._menu = null;
    if (this._menu === "more" && (!this._phone || this._view !== "inventory")) this._menu = null;
  }

  protected updated(changed: Map<string, unknown>): void {
    // The filter bar builds its selects itself: flag them native on a phone and for short lists.
    const bar = this.shadowRoot?.querySelector("hpu-filter-bar") ?? null;
    if (bar !== this._watchedBar || changed.has("_touch")) {
      this._stopBarWatch?.();
      this._watchedBar = bar;
      this._stopBarWatch = bar ? watchNativeSelects(bar, () => this._touch, (label) => this._filterPlaceholder(label)) : null;
    }
    // Options that arrive after the first render do not mutate the bar's DOM: look again once
    // the bar has drawn them.
    const watcher = this._stopBarWatch as (() => void) & { refresh?: () => void } | null;
    if (bar && watcher?.refresh) void (bar as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete?.then(watcher.refresh);
    if (changed.has("hass") && this.hass && !this._unsub && this._connected) {
      void this._connect();
    }
    if (changed.has("_view") || changed.has("_households") || changed.has("_viewReady")) this._syncHash();
  }

  private async _connect() {
    if (!this.hass || this._unsub || this._connecting || this._startingGeneration !== null) return;
    this._connecting = true;
    try {
      await this._startHouseholds();
      if (this._connected) void this._startNotifications();
      if (this._connected && !this._unsub) await this._startInventory();
    } finally {
      this._connecting = false;
    }
  }

  /**
   * Follow the notifications. An older backend answers `unknown_command`: the bell stays hidden
   * and nothing is retried until the panel reloads. Any other failure is silent and retried when
   * the connection returns or the tab becomes visible again.
   */
  private async _startNotifications() {
    if (this._notifSupported === false || this._notifUnsub || this._notifStarting || !this.hass) return;
    this._notifStarting = true;
    const generation = ++this._notifGeneration;
    try {
      const unsub = await subscribeNotifications(this.hass, (raw) => {
        if (generation === this._notifGeneration) this._applyNotifications(raw);
      });
      if (generation !== this._notifGeneration || !this._connected) {
        unsub();
        return;
      }
      this._notifUnsub = unsub;
      const connection = this.hass.connection as unknown as ConnectionEvents;
      if (!this._notifConnection && connection?.addEventListener) {
        connection.addEventListener("ready", this._onNotifReady);
        this._notifConnection = connection;
      }
    } catch (err) {
      if (generation === this._notifGeneration && isUnknownCommand(err)) {
        this._notifSupported = false;
        this._notifications = [];
      }
    } finally {
      this._notifStarting = false;
    }
  }

  private _stopNotifications() {
    this._notifGeneration++;
    this._notifStarting = false;
    this._notifUnsub?.();
    this._notifUnsub = null;
    this._notifConnection?.removeEventListener?.("ready", this._onNotifReady);
    this._notifConnection = null;
    this._notifSeen = null;
    this._liveMessage = "";
  }

  /** The connection came back: subscribe afresh, so the list is current at once. */
  private _onNotifReady = () => {
    if (!this._connected || this._notifSupported === false) return;
    this._notifGeneration++;
    this._notifUnsub?.();
    this._notifUnsub = null;
    this._notifStarting = false;
    void this._startNotifications();
  };

  private _applyNotifications(raw: unknown) {
    const payload = parsePayload(raw);
    if (!payload) return;
    this._notifSupported = true;
    const previous = this._notifSeen;
    this._notifications = payload.notifications;
    const inView = inScope(payload.notifications, "household", this._activeId);
    const keys = unreadKeys(inView);
    if (previous) {
      let fresh = 0;
      for (const key of keys) if (!previous.has(key)) fresh++;
      if (fresh > 0) {
        this._liveMessage = this._t(fresh === 1 ? "notifications.live_new_one" : "notifications.live_new_other", { count: fresh });
      }
    }
    this._notifSeen = keys;
  }

  /** The number on the bell: unread notifications of the household in use and the system ones. */
  _bellCount(): number {
    return unreadCount(inScope(this._notifications, "household", this._activeId));
  }

  _openNotifications = () => {
    this._closeMenu({ refocus: false });
    this._liveMessage = "";
    this._centerBaseline = new Set(this._notifications.map((n) => n.id));
    this._centerOpen = true;
  };

  _closeNotifications = () => {
    if (!this._centerOpen) return;
    this._centerOpen = false;
    this._centerBaseline = null;
    void this.updateComplete.then(() =>
      this.shadowRoot?.querySelector<HTMLElement>("[data-notifications-bell]")?.focus(),
    );
  };

  _setNotifScope(scope: Scope) {
    this._notifScope = scope;
  }

  /** Run a notification call for the user; a failure is shown once, a stale id is not an error. */
  private async _notifCall(run: () => Promise<unknown>) {
    try {
      await run();
    } catch (err) {
      const code = (err as { code?: unknown } | null)?.code;
      if (code === "not_found" || isUnknownCommand(err)) return;
      this._toast(formatHassError(err), "danger");
    }
  }

  async _markNotificationRead(n: NotificationDto) {
    if (!isUnread(n)) return;
    await this._notifCall(() => markNotificationsRead(this.hass, { ids: [n.id] }));
  }

  async _dismissNotification(n: NotificationDto) {
    await this._notifCall(() => dismissNotifications(this.hass, [n.id]));
  }

  _markAllNotificationsRead = async () => {
    const target =
      this._notifScope === "all" || !this._activeId
        ? ({ all: true } as const)
        : ({ all: true, configEntryId: this._activeId } as const);
    await this._notifCall(() => markNotificationsRead(this.hass, target));
  };

  /** Run a notification's action: mark it read, move to its household, then open what it names. */
  _runNotificationAction(n: NotificationDto, action: ResolvedAction) {
    if (action.kind === "open_link") return;
    const household = n.config_entry_id;
    if (household && household !== this._activeId) {
      if (!hasHousehold(this._households, household)) {
        this._toast(this._t("notifications.household_gone"), "danger");
        return;
      }
      this._switchHousehold(household);
    }
    void this._markNotificationRead(n);
    this._centerOpen = false;
    if (action.kind === "open_inventory") this._goTo({ view: "inventory", status: action.status });
    else if (!this._isPending()) {
      if (action.dialog === "readiness") this._openReadiness();
      else this._openCompleteness();
    }
  }

  /**
   * Learn the households and pick the active one. Any failure (an older backend, a
   * missing answer) leaves the panel without a household id, as before households.
   */
  private async _startHouseholds() {
    if (this._householdsStarted) return;
    let list: HouseholdDto[] | null = null;
    try {
      list = await listHouseholds(this.hass);
    } catch {
      list = null;
    }
    if (!this._connected) return;
    if (list?.length) {
      const prefs = await this._prefs.load();
      this._savedHousehold = prefs.household;
      this._households = list;
      // A pending household this user has not opened yet is shown once, then the normal
      // rule (the remembered household) applies again.
      const fresh = this._activeId ? null : firstOpenHousehold(list, prefs.seen);
      this._seenPending = markPendingSeen(list, prefs.seen);
      if (fresh) {
        this._savedHousehold = fresh;
        this._activeId = fresh;
        void this._prefs.save({ household: fresh, seen: this._seenPending });
      } else {
        this._activeId = resolveActiveHousehold(list, this._savedHousehold, this._activeId);
        if (this._seenPending.length !== prefs.seen.length) {
          // Only housekeeping (forgotten households dropped, pending ones noted).
          void this._prefs.save({ household: prefs.household, seen: this._seenPending });
        }
      }
      migrateLegacyViewState(defaultHouseholdId(list) as string);
      this._householdsStarted = true;
      this._watchReconnect();
      await this._subscribeHouseholds();
    } else {
      // No households (an older backend): the last view is still remembered.
      await this._prefs.load();
    }
    this._resolveInitialView(asViewId(this._prefs.current.view, { pending: false, canWrite: this._canWrite() }));
    this._restoreViewState();
  }

  /** Follow the live list. A failure is not fatal: the list is refetched later (see below). */
  private async _subscribeHouseholds() {
    if (this._unsubHouseholds || !this._connected) return;
    try {
      const unsub = await subscribeHouseholds(this.hass, this._onHouseholds);
      if (!this._connected || this._unsubHouseholds) {
        unsub();
        return;
      }
      this._unsubHouseholds = unsub;
    } catch {
      // The list is still right; it just will not update live until the next refetch.
    }
  }

  /**
   * Safety net next to the live subscription: fetch the list again when the tab becomes
   * visible and when the connection comes back, and restart a subscription that never
   * got going. An unchanged list changes nothing (no flicker, no writes).
   */
  private _refreshHouseholds = async () => {
    if (!this._connected || !this.hass) return;
    if (!this._householdsStarted) {
      if (this._connecting) return;
      this._connecting = true;
      const before = this._activeId;
      try {
        await this._startHouseholds();
      } finally {
        this._connecting = false;
      }
      if (this._connected && before === null && this._activeId !== null) {
        this._showHousehold(this._activeId);
      }
      return;
    }
    let list: HouseholdDto[] | null = null;
    try {
      list = await listHouseholds(this.hass);
    } catch {
      return;
    }
    if (!this._connected || !list) return;
    this._applyHouseholds(list);
    await this._subscribeHouseholds();
  };

  private _onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      void this._refreshHouseholds();
      void this._startNotifications();
    }
  };

  private _onPhoneChange = (e: { matches: boolean }) => {
    this._phone = e.matches;
  };

  private _onTouchChange = (e: { matches: boolean }) => {
    this._touch = e.matches;
  };

  private _watchLayout() {
    this._phoneQuery = window.matchMedia?.(PHONE_QUERY) ?? null;
    this._phone = this._phoneQuery?.matches ?? false;
    this._phoneQuery?.addEventListener?.("change", this._onPhoneChange);
    this._touchQuery = window.matchMedia?.(TOUCH_QUERY) ?? null;
    this._touch = this._touchQuery?.matches ?? false;
    this._touchQuery?.addEventListener?.("change", this._onTouchChange);
    this._stopViewport = trackVisualViewport();
    if (typeof ResizeObserver !== "undefined") {
      this._resize = new ResizeObserver((entries) => {
        this._width = Math.round(entries[entries.length - 1]?.contentRect.width ?? 0);
      });
      this._resize.observe(this);
    }
  }

  private _stopWatchingLayout() {
    this._phoneQuery?.removeEventListener?.("change", this._onPhoneChange);
    this._phoneQuery = null;
    this._touchQuery?.removeEventListener?.("change", this._onTouchChange);
    this._touchQuery = null;
    this._stopViewport?.();
    this._stopViewport = null;
    this._resize?.disconnect();
    this._resize = null;
  }

  private _watchReconnect() {
    this._stopWatchingReconnect();
    const connection = this.hass?.connection as unknown as ConnectionEvents | undefined;
    if (!connection?.addEventListener) return;
    connection.addEventListener("ready", this._refreshHouseholds);
    this._readyConnection = connection;
  }

  private _stopWatchingReconnect() {
    this._readyConnection?.removeEventListener?.("ready", this._refreshHouseholds);
    this._readyConnection = null;
  }

  /** Households were added, removed, renamed or reloaded while the panel is open. */
  private _onHouseholds = (list: HouseholdDto[]) => {
    if (this._connected) this._applyHouseholds(list);
  };

  private _applyHouseholds(list: HouseholdDto[]) {
    if (!list.length || JSON.stringify(list) === JSON.stringify(this._households)) return;
    const wasLoaded = this._households.find(
      (h) => h.config_entry_id === this._activeId,
    )?.loaded;
    this._households = list;
    // The household in use stays; a removed one falls back without writing the preference.
    const next = resolveActiveHousehold(list, this._savedHousehold, this._activeId);
    if (next !== this._activeId) {
      this._showHousehold(next);
      return;
    }
    const nowLoaded = list.find((h) => h.config_entry_id === next)?.loaded;
    if (wasLoaded === false && nowLoaded !== false) {
      this._stopInventory();
      void this._startInventory();
    }
  }

  /** Subscribe to the active household's inventory, replacing any earlier subscription. */
  private async _startInventory() {
    this._unsub?.();
    this._unsub = null;
    const generation = ++this._generation;
    this._startingGeneration = generation;
    const id = this._activeId;
    try {
      const settings = await getSettings(this.hass, id);
      if (generation !== this._generation) return;
      this._settings = settings;
      const unsub = await subscribeInventory(
        this.hass,
        (snap) => {
          if (generation === this._generation) this._applySnapshot(snap);
        },
        id,
      );
      if (generation !== this._generation) {
        unsub();
        return;
      }
      this._unsub = unsub;
      this._error = "";
    } catch (err) {
      if (generation === this._generation) this._error = formatHassError(err);
    } finally {
      if (this._startingGeneration === generation) this._startingGeneration = null;
    }
  }

  /** Drop the subscription and everything shown from it, so nothing stale remains. */
  private _stopInventory() {
    this._generation++;
    this._startingGeneration = null;
    this._unsub?.();
    this._unsub = null;
    this._snapshot = null;
    this._settings = null;
    this._pendingRemoveIds = [];
  }

  /** Show another household: close dialogs, restore its view state, load its data. */
  private _showHousehold(id: string | null) {
    this._closeOverlaysForSwitch();
    this._stopInventory();
    this._activeId = id;
    this._restoreViewState();
    void this._startInventory();
  }

  private _closeOverlaysForSwitch() {
    this._closeMenu({ refocus: false });
    this._abortScan();
    this._dialogOpen = false;
    this._editing = null;
    this._fieldErrors = {};
    this._barcodeError = "";
    this._completenessOpen = false;
    this._readinessOpen = false;
    this._householdModal = null;
    // The wizard keeps its answers only in memory: a new session discards them.
    this._wizardOpen = false;
    this._wizardSession++;
    this._setTemplateNotice("");
    this._error = "";
  }

  /** The user picked a household: remember it on the server (best effort) and show it. */
  private _switchHousehold = (id: string) => {
    if (id === this._activeId || !hasHousehold(this._households, id)) return;
    this._savedHousehold = id;
    const pending = this._households.some((h) => h.config_entry_id === id && h.setup_pending === true);
    this._seenPending = pruneSeen(this._households, pending ? [...this._seenPending, id] : this._seenPending);
    void this._prefs.save({ household: id, seen: this._seenPending });
    this._showHousehold(id);
  };

  /** The ids a link may name, whatever the household's state (a pending household ignores them later). */
  private static readonly _ALL_VIEWS = DESTINATIONS.map((d) => d.id);

  /** Take the view from the URL hash right away (a link needs no waiting for the user data). */
  private _startRouting() {
    const route = parseHash(this._route.hash, ReadyHomePanel._ALL_VIEWS);
    if (route) this._applyRoute(route, { save: false });
    this._route.start();
  }

  /** Hash first, then the remembered view, then the Dashboard. Writes nothing. */
  private _resolveInitialView(remembered: ViewId | null) {
    if (!this._viewReady) {
      const fromUrl = parseHash(this._route.hash, ReadyHomePanel._ALL_VIEWS);
      if (!fromUrl) this._view = remembered ?? DEFAULT_VIEW;
    }
    this._viewReady = true;
  }

  /** Back, Forward or a typed link: show what the hash names, ignore anything else. */
  private _onHashChange(hash: string) {
    const route = parseHash(hash, ReadyHomePanel._ALL_VIEWS);
    if (route) this._applyRoute(route, { save: true });
  }

  /** The user picked a destination or followed a callout: a new history entry, then show it. */
  _goTo(route: Route) {
    if (this._isPending()) return;
    this._route.navigate(route);
    this._applyRoute(route, { save: true });
  }

  private _applyRoute(route: Route, opts: { save: boolean }) {
    const changed = route.view !== this._view;
    this._view = route.view;
    this._viewReady = true;
    this._closeMenu({ refocus: false });
    if (route.status) {
      this._arrivalStatus = route.status;
      if (this._viewHydrated) this._applyArrivalStatus();
    }
    // Only a change the user made is remembered; opening the panel on a view writes nothing.
    if (changed && opts.save) void this._prefs.save({ view: route.view });
  }

  /** A status from a link: the Inventory shows exactly that status, once, with no other filter. */
  private _applyArrivalStatus() {
    const status = this._arrivalStatus;
    if (!status) return;
    this._arrivalStatus = null;
    this._search = "";
    this._filterStatus = [status];
    this._filterLocation = "";
    this._filterCategory = "";
    this._filterReadiness = "";
    this._persistViewState();
    // The filter is now ordinary view state: the URL goes back to plain `#inventory`.
    if (!this._isPending()) this._route.replace({ view: "inventory" });
  }

  /** Keep the hash naming the view in use (also after the household leaves "pending"). */
  private _syncHash() {
    if (!this._viewReady || this._isPending() || this._arrivalStatus) return;
    const wanted = formatRoute({ view: this._view });
    if (this._route.hash !== wanted && !this._route.hash.startsWith(`${wanted}?`)) this._route.replace({ view: this._view });
  }

  /** A callout was activated: the Inventory, filtered to that status. */
  _openCallout(callout: Callout) {
    this._goTo({ view: "inventory", status: callout.status });
  }

  _openInventory() {
    this._goTo({ view: "inventory" });
  }

  /** Dashboard call to action: the Inventory with the add dialog open. */
  _addItemsFromDashboard() {
    this._goTo({ view: "inventory" });
    this._openAdd();
  }

  /** Dashboard call to action: the Inventory with the template wizard open. */
  _addFromTemplateFromDashboard() {
    this._goTo({ view: "inventory" });
    this._openWizard();
  }

  /** Service data for the active household (nothing added while it is unknown). */
  private _serviceData(data: Record<string, unknown>): Record<string, unknown> {
    return this._activeId ? { ...data, config_entry_id: this._activeId } : data;
  }

  /** Admins can mutate inventory; other logged-in users are read-only. */
  _canWrite(): boolean {
    return this.hass?.user?.is_admin === true;
  }

  private _viewKey(): string {
    return this._activeId ?? "default";
  }

  private _restoreViewState() {
    const saved = panelViewState.load(this._viewKey());
    this._search = saved.search;
    this._filterStatus = saved.filterStatus;
    this._filterLocation = saved.filterLocation;
    this._filterCategory = saved.filterCategory;
    this._filterReadiness = saved.filterReadiness;
    this._sort = saved.sort;
    this._viewHydrated = true;
    this._applyArrivalStatus();
  }

  private _persistViewState() {
    if (!this._viewHydrated) return;
    panelViewState.save(this._viewKey(), {
      search: this._search,
      filterStatus: this._filterStatus,
      filterLocation: this._filterLocation,
      filterCategory: this._filterCategory,
      filterReadiness: this._filterReadiness,
      sort: this._sort,
    });
  }

  private _applySnapshot(snap: Snapshot) {
    this._snapshot = snap;
    if (snap.settings) {
      this._settings = snap.settings;
    }
    if (!this._pendingRemoveIds.length) return;
    const present = new Set(snap.items.map((i) => i.id));
    const remaining = this._pendingRemoveIds.filter((id) => present.has(id));
    if (remaining.length !== this._pendingRemoveIds.length) {
      this._pendingRemoveIds = remaining;
    }
  }

  private _isRemovePending(itemId: string): boolean {
    return this._pendingRemoveIds.includes(itemId);
  }

  get _assessment() {
    return (this._snapshot?.assessment ?? {}) as Record<string, number | null>;
  }

  private get _bucketCounts() {
    const b = this._snapshot?.buckets;
    return {
      expired: b?.expired.length ?? 0,
      urgent: b?.within_urgent.length ?? 0,
      expiring_soon: b?.within_expiring.length ?? 0,
      expiring:
        (b?.within_urgent.length ?? 0) + (b?.within_expiring.length ?? 0),
      low_stock: b?.low_stock.length ?? 0,
    };
  }

  private _readinessKind(category: string): ReadinessKind {
    return readinessKind(category, this._settings);
  }

  private get _items(): InventoryItemDto[] {
    return filterAndSortItems(
      this._snapshot?.items ?? [],
      this._snapshot?.buckets,
      this._settings,
      {
        search: this._search,
        filterStatus: this._filterStatus,
        filterLocation: this._filterLocation,
        filterCategory: this._filterCategory,
        filterReadiness: this._filterReadiness,
        sort: this._sort,
      },
    );
  }

  private _itemStatus(item: InventoryItemDto): string {
    return itemStatus(item, this._snapshot?.buckets);
  }

  _t(key: string, vars?: Record<string, string | number>): string {
    return this._localize(key, vars);
  }

  private _statusLabel(status: string): string {
    return statusLabel(this._localize, status);
  }

  /** The empty choice of a filter select, by its label ("All locations"). */
  private _filterPlaceholder(label: string): string | undefined {
    if (label === this._t("field.location")) return this._t("filter.all_location");
    if (label === this._t("field.category")) return this._t("filter.all_category");
    return undefined;
  }

  /** Filter definitions for the filter bar (status chips, then one list per field). */
  private _filterDefs(): FilterDef[] {
    const counts = this._bucketCounts;
    const locations = sortedOptionList(this._settings?.locations ?? []);
    const categories = sortedOptionList(this._settings?.categories ?? []);
    const toOptions = (values: string[]) =>
      values.map((v) => ({ value: v, label: v }));
    return [
      {
        key: "status",
        label: this._t("filter.status_label"),
        multiple: true,
        options: [
          { value: "expired", label: this._t("status.expired"), count: counts.expired },
          { value: "urgent", label: this._t("filter.status_urgent"), count: counts.urgent },
          { value: "expiring_soon", label: this._t("filter.status_expiring_soon"), count: counts.expiring_soon },
          { value: "expiring", label: this._t("filter.status_expiring_all"), count: counts.expiring },
          { value: "low_stock", label: this._t("status.low"), count: counts.low_stock },
        ],
      },
      {
        key: "location",
        label: this._t("field.location"),
        type: "select",
        searchable: useSearchableSelect({ touch: this._touch, options: locations.length }),
        searchMode: "list",
        options: toOptions(locations),
      },
      {
        key: "category",
        label: this._t("field.category"),
        type: "select",
        searchable: useSearchableSelect({ touch: this._touch, options: categories.length }),
        searchMode: "list",
        options: toOptions(categories),
      },
      {
        key: "readiness",
        label: this._t("filter.readiness_label"),
        options: [
          { value: "water", label: this._t("filter.readiness_water") },
          { value: "food", label: this._t("filter.readiness_food") },
          { value: "pet_food", label: this._t("filter.readiness_pet_food") },
          { value: "none", label: this._t("filter.readiness_none") },
        ],
      },
    ];
  }

  private get _filterValue(): FilterBarValue {
    const filters: Record<string, FilterValue> = {};
    if (this._filterStatus.length) filters.status = this._filterStatus;
    if (this._filterLocation) filters.location = this._filterLocation;
    if (this._filterCategory) filters.category = this._filterCategory;
    if (this._filterReadiness) filters.readiness = this._filterReadiness;
    return { search: this._search, filters };
  }

  private _onFilterChange = (e: CustomEvent<{ value: FilterBarValue }>) => {
    const { search, filters } = e.detail.value;
    const one = (key: string): string => {
      const v = filters[key];
      return (Array.isArray(v) ? v[0] : v) ?? "";
    };
    this._search = search;
    const status = filters.status;
    this._filterStatus = Array.isArray(status) ? status : status ? [status] : [];
    this._filterLocation = one("location");
    this._filterCategory = one("category");
    this._filterReadiness = one("readiness");
    this._persistViewState();
  };

  _pct(value: number | null | undefined): string {
    if (value == null || Number.isNaN(Number(value))) return "—";
    return `${Math.round(Number(value))}%`;
  }

  _completenessPercent(): number | null {
    const raw = this._snapshot?.completeness?.overall_percent;
    if (raw == null || Number.isNaN(Number(raw))) return null;
    return Number(raw);
  }

  _formatHours(hours: number | null | undefined): string {
    if (hours == null || Number.isNaN(Number(hours))) return "—";
    const h = Math.max(0, Math.round(Number(hours)));
    if (h < 48) return `${h}h`;
    const days = Math.round(h / 24);
    return `${days}d`;
  }

  _formatAmount(value: number | null | undefined, unit: string): string {
    if (value == null || Number.isNaN(Number(value))) return "—";
    const n = Number(value);
    const rounded =
      Math.abs(n - Math.round(n)) < 0.05 ? Math.round(n) : Math.round(n * 10) / 10;
    return `${rounded} ${unit}`;
  }

  private _durationHours(): number {
    return (
      this._assessment.duration_hours ?? this._settings?.duration_hours ?? 72
    );
  }

  /** Card (icon) tone from how long supplies last; primary when there is no figure. */
  _cardTone(hours: number | null | undefined) {
    const tone = readinessTone(hours, this._durationHours());
    return tone === "ok"
      ? "success"
      : tone === "warn"
        ? "warning"
        : tone === "bad"
          ? "danger"
          : "primary";
  }

  /** Completeness tone: red below 20%, green above 90%, amber in between. */
  _completenessTone(percent: number) {
    return percent < 20 ? "danger" : percent > 90 ? "success" : "warning";
  }

  /** Tone of the time-on-hand line: only low values are coloured. */
  _detailTone(hours: number | null | undefined) {
    const tone = readinessTone(hours, this._durationHours());
    return tone === "bad" ? "danger" : tone === "warn" ? "warning" : undefined;
  }

  /** Format a stored YYYY-MM-DD using the HA user locale / date_format. */
  private _formatDate(iso: string | null | undefined): string {
    if (!iso) return "—";
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    if (!match) return iso;
    const date = new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
    );
    if (Number.isNaN(date.getTime())) return iso;

    const locale = this.hass?.locale;
    const language =
      locale?.language || this.hass?.language || navigator.language || "en";
    const dateFormat = locale?.date_format ?? "language";
    const localeTag = dateFormat === "system" ? undefined : language;

    const formatter = new Intl.DateTimeFormat(localeTag, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    if (dateFormat === "language" || dateFormat === "system") {
      return formatter.format(date);
    }

    const parts = formatter.formatToParts(date);
    const literal = parts.find((p) => p.type === "literal")?.value ?? "/";
    const day = parts.find((p) => p.type === "day")?.value ?? "";
    const month = parts.find((p) => p.type === "month")?.value ?? "";
    const year = parts.find((p) => p.type === "year")?.value ?? "";
    const last = parts[parts.length - 1];
    const lastLiteral = last?.type === "literal" ? last.value : "";

    if (dateFormat === "DMY") {
      return `${day}${literal}${month}${literal}${year}${lastLiteral}`;
    }
    if (dateFormat === "MDY") {
      return `${month}${literal}${day}${literal}${year}${lastLiteral}`;
    }
    return `${year}${literal}${month}${literal}${day}${lastLiteral}`;
  }

  _optionList(options: string[], current: string): string[] {
    return sortedOptionList(options, current);
  }

  private _runInventoryAction(action: InventoryAction) {
    switch (action) {
      case "scan":
        void this._scanFromPanel();
        break;
      case "add_from_template":
        this._openWizard();
        break;
      case "push_restock":
        void this._pushRestock();
        break;
      case "add_item":
        this._openAdd();
        break;
    }
  }

  private _inventoryActionLabel(action: InventoryAction): string {
    return this._t(`action.${action}`);
  }

  private get _actions() {
    return inventoryActions({
      canWrite: this._canWrite(),
      phone: this._phone,
      hasRestockList: Boolean(this._settings?.todo_entity_id),
    });
  }

  /**
   * The Inventory actions (Scan, Add from template, Push to restock list, Add item). They live
   * on the Inventory page only: next to search, filters and sort on desktop, on a slim row above
   * the list on a phone (Add item and a "More" menu). Nobody without write access sees any.
   */
  private _renderInventoryActions() {
    const { buttons, menu } = this._actions;
    if (!buttons.length && !menu.length) return nothing;
    return html`
      <div class="inventory-actions ${this._phone ? "phone" : ""}" role="group" aria-label=${this._t("inventory.actions")}>
        ${buttons.map((action) =>
          this._mdButton(this._inventoryActionLabel(action), {
            variant: action === "add_item" ? "filled" : "outlined",
            disabled: action === "scan" && this._scanning,
            onClick: () => this._runInventoryAction(action),
          }),
        )}
        ${menu.length ? this._renderMoreMenu(menu) : nothing}
      </div>
    `;
  }

  private _renderMoreMenu(menu: InventoryAction[]) {
    return html`
      <div class="more">
        <hpu-icon-button class="more-btn"
          path=${MDI_DOTS_VERTICAL}
          label=${this._t("action.more")}
          haspopup="menu"
          expanded=${this._menu === "more" ? "true" : "false"}
          @hpu-click=${() => this._toggleMenu("more")}
        ></hpu-icon-button>
        ${this._menu === "more"
          ? html`
              <div
                class="more-menu"
                role="menu"
                @keydown=${this._onMenuKeyDown}
              >
                ${menu.map(
                  (action) => html`
                    <button
                      type="button"
                      class="more-item"
                      role="menuitem"
                      ?disabled=${action === "scan" && this._scanning}
                      @click=${() => {
                        this._closeMenu();
                        this._runInventoryAction(action);
                      }}
                    >
                      ${this._inventoryActionLabel(action)}
                    </button>
                  `,
                )}
              </div>
            `
          : nothing}
      </div>
    `;
  }

  /** The destinations the header offers now (none while the household is being set up). */
  private _destinations(): Destination[] {
    return visibleDestinations({ pending: this._isPending(), canWrite: this._canWrite() });
  }

  /** Header navigation: tabs on desktop, a button with a dropdown on a phone. */
  private _renderNavigation() {
    const destinations = this._destinations();
    if (!destinations.length) return nothing;
    return this._phone ? this._renderNavMenu(destinations) : this._renderNavTabs(destinations);
  }

  private _onNavClick(e: MouseEvent, view: ViewId) {
    // Let the browser handle modified clicks (new tab) and anything but a plain left click.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    this._closeMenu({ refocus: false });
    this._goTo({ view });
  }

  private _renderNavTabs(destinations: Destination[]) {
    return html`
      <nav class="nav-tabs" aria-label=${this._t("nav.label")} @keydown=${this._onTabKeyDown}>
        ${destinations.map(
          (d) => html`
            <a
              class="nav-tab"
              href=${formatRoute({ view: d.id })}
              data-nav=${d.id}
              aria-current=${this._view === d.id ? "page" : nothing}
              @click=${(e: MouseEvent) => this._onNavClick(e, d.id)}
            >
              <hpu-icon class="nav-icon" .path=${d.icon}></hpu-icon>
              <span class="nav-label">${this._t(d.labelKey)}</span>
            </a>
          `,
        )}
      </nav>
    `;
  }

  private _renderNavMenu(destinations: Destination[]) {
    const current = destinations.find((d) => d.id === this._view) ?? destinations[0]!;
    const open = this._menu === "nav";
    return html`
      <nav class="nav-menu-wrap" aria-label=${this._t("nav.label")}>
        <button
          type="button"
          class="nav-btn"
          aria-haspopup="menu"
          aria-expanded=${open ? "true" : "false"}
          aria-label=${this._t("nav.current", { page: this._t(current.labelKey) })}
          @click=${() => this._toggleMenu("nav")}
        >
          <hpu-icon class="nav-icon" .path=${current.icon}></hpu-icon>
          <span class="nav-label">${this._t(current.labelKey)}</span>
          <hpu-icon class="nav-caret" .path=${MDI_CHEVRON_DOWN}></hpu-icon>
        </button>
        ${open
          ? html`
              <div class="nav-menu" role="menu" @keydown=${this._onMenuKeyDown}>
                ${destinations.map(
                  (d) => html`
                    <a
                      class="nav-item"
                      role="menuitem"
                      href=${formatRoute({ view: d.id })}
                      data-nav=${d.id}
                      aria-current=${d.id === this._view ? "page" : nothing}
                      @click=${(e: MouseEvent) => this._onNavClick(e, d.id)}
                    >
                      <hpu-icon class="nav-icon" .path=${d.icon}></hpu-icon>
                      <span>${this._t(d.labelKey)}</span>
                    </a>
                  `,
                )}
              </div>
            `
          : nothing}
      </nav>
    `;
  }

  /** Arrow keys, Home and End move between the header tabs (each one stays a normal link). */
  private _onTabKeyDown = (e: KeyboardEvent) => {
    const tabs = Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>(".nav-tab") ?? []);
    const at = tabs.indexOf(e.composedPath()[0] as HTMLElement);
    if (at < 0) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const next =
      e.key === "ArrowRight" ? at + (rtl ? -1 : 1)
      : e.key === "ArrowLeft" ? at + (rtl ? 1 : -1)
      : e.key === "Home" ? 0
      : e.key === "End" ? tabs.length - 1
      : null;
    if (next == null) return;
    e.preventDefault();
    tabs[(next + tabs.length) % tabs.length]?.focus();
  };

  private _menuParts(menu: "nav" | "more") {
    return menu === "nav"
      ? { wrap: ".nav-menu-wrap", trigger: ".nav-btn", items: '.nav-menu [role="menuitem"]' }
      : { wrap: ".more", trigger: ".more-btn", items: '.more-menu [role="menuitem"]:not([disabled])' };
  }

  private _toggleMenu(menu: "nav" | "more") {
    if (this._menu === menu) {
      this._closeMenu();
      return;
    }
    if (this._menu) this._closeMenu({ refocus: false });
    this._menu = menu;
    document.addEventListener("click", this._onDocumentClick);
    void this.updateComplete.then(() => this._menuItems()[0]?.focus());
  }

  private _closeMenu(opts: { refocus?: boolean } = { refocus: true }) {
    const menu = this._menu;
    if (!menu) return;
    this._menu = null;
    document.removeEventListener("click", this._onDocumentClick);
    if (opts.refocus !== false) {
      void this.updateComplete.then(() =>
        this.shadowRoot?.querySelector<HTMLElement>(this._menuParts(menu).trigger)?.focus(),
      );
    }
  }

  private _onDocumentClick = (e: Event) => {
    if (!this._menu) return;
    const wrap = this.shadowRoot?.querySelector(this._menuParts(this._menu).wrap);
    if (wrap && e.composedPath().includes(wrap)) return;
    this._closeMenu({ refocus: false });
  };

  private _menuItems(): HTMLElement[] {
    if (!this._menu) return [];
    return Array.from(this.shadowRoot?.querySelectorAll<HTMLElement>(this._menuParts(this._menu).items) ?? []);
  }

  private _onMenuKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = this._menuItems();
    if (!items.length) return;
    e.preventDefault();
    const current = items.indexOf(this.shadowRoot?.activeElement as HTMLElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    items[(current + step + items.length) % items.length]!.focus();
  };

  _mdButton(
    label: string,
    opts: {
      variant?: "filled" | "outlined" | "text" | "danger-text";
      disabled?: boolean;
      onClick: (e: Event) => void;
    },
  ) {
    const variant = opts.variant ?? "outlined";
    const danger = variant === "danger-text";
    return html`
      <hpu-button
        variant=${danger ? "text" : variant}
        tone=${danger ? "danger" : "primary"}
        ?disabled=${opts.disabled ?? false}
        @hpu-click=${opts.onClick}
        >${label}</hpu-button
      >
    `;
  }

  protected render() {
    const items = this._items;
    const pending = this._isPending();
    const darkLogo = this.hass?.themes?.darkMode === true;
    const logoSrc = darkLogo ? BRAND_DARK_LOGO_URL : BRAND_LOGO_URL;
    const logoSrcset = darkLogo
      ? `${BRAND_DARK_LOGO_URL} 1x, ${BRAND_DARK_LOGO_2X_URL} 2x`
      : `${BRAND_LOGO_URL} 1x, ${BRAND_LOGO_2X_URL} 2x`;

    const logo = (slotted: boolean) => html`<img
      slot=${slotted ? "brand" : nothing}
      class="brand-logo"
      src=${logoSrc}
      srcset=${logoSrcset}
      alt="Ready Home"
    />`;
    const switcher = (compact: boolean) =>
      renderHouseholdSwitcher({
        households: this._households,
        activeId: this._activeId,
        language: this.hass?.language ?? "en",
        t: (key, vars) => this._t(key, vars),
        onChange: this._switchHousehold,
        compact,
        native: this._touch,
      });
    const inHeader =
      this._households.length >= 2 &&
      householdPlacement({
        phone: this._phone,
        destinations: this._destinations().length,
        width: this._width,
      }) === "header";

    return html`
      <div class="page">
        <hpu-page
          heading="Ready Home"
          width="full"
          ?narrow=${this.narrow}
        >
          ${inHeader
            ? html`<span slot="brand" class="brand">${logo(false)}${switcher(true)}</span>`
            : logo(true)}
          <div slot="toolbar" class="header-end">
            ${this._phone ? renderBell(this) : nothing} ${this._renderNavigation()} ${this._phone ? nothing : renderBell(this)}
          </div>

          ${inHeader ? nothing : switcher(false)}

          ${pending
            ? this._renderPending()
            : !this._viewReady
              ? nothing
              : this._view === "inventory"
                ? this._renderInventory(items)
                : renderDashboard(this)}
        </hpu-page>
      </div>

      <div class="overlays"></div>
      ${this._centerOpen && this._notifSupported ? renderNotificationCenter(this) : nothing}
      ${this._dialogOpen ? renderItemDialog(this) : nothing}
      ${this._completenessOpen ? renderCompletenessDialog(this) : nothing}
      ${this._readinessOpen ? renderReadinessDialog(this) : nothing}
      ${this._householdModal
        ? renderHouseholdDialog(this, this._householdModal)
        : nothing}
      ${this._wizardOpen && !pending
        ? html`<ready-home-wizard
            .hass=${this.hass}
            .configEntryId=${this._activeId}
            .prefill=${this._settings}
            mode="add"
            modal
            data-session=${this._wizardSession}
            @wizard-done=${this._onWizardDone}
            @wizard-close=${this._closeWizard}
          ></ready-home-wizard>`
        : nothing}
    `;
  }

  /** The Inventory view: actions, search, filters, sort and the table. */
  private _renderInventory(items: InventoryItemDto[]) {
    return html`
      <section class="inventory" data-view="inventory">
        ${this._phone ? this._renderInventoryActions() : nothing}
        <div class="toolbar">
          <div class="toolbar-row">
            <hpu-filter-bar
              class="filter-bar"
              .filters=${this._filterDefs()}
              .value=${this._filterValue}
              search-label=${this._t("filter.search_placeholder")}
              search-placeholder=${this._t("filter.search_placeholder")}
              @hpu-filter-change=${this._onFilterChange}
            ></hpu-filter-bar>
            ${renderSelect({
              touch: this._touch,
              className: "sort",
              hideLabel: true,
              label: this._t("filter.sort"),
              options: SORTS.map((value) => ({
                value,
                label: `${this._t("filter.sort")}: ${this._t(`filter.sort_${value}`)}`,
              })),
              value: this._sort,
              searchable: false,
              onChange: (value) => {
                this._sort = value as PanelSort;
                this._persistViewState();
              },
            })}
            ${this._phone ? nothing : this._renderInventoryActions()}
          </div>
          <div class="inventory-meta">
            <span class="item-count"
              >${items.length}/${this._snapshot?.items.length ?? 0}</span
            >
          </div>
        </div>

        ${this._templateNotice
          ? html`<div class="field-hint" role="status">${this._templateNotice}</div>`
          : nothing}
        ${this._error
          ? html`<div class="error" role="alert">${this._error}</div>`
          : nothing}

        <hpu-data-table
          class="inventory-table"
          empty-cell="—"
          label=${this._t("action.inventory")}
          manual-sort
          rows-clickable
          ?loading=${!this._snapshot}
          .columns=${this._columns()}
          .rows=${items}
          @hpu-row-click=${(e: CustomEvent<{ row: InventoryItemDto }>) =>
            this._openEdit(e.detail.row)}
        >
          ${this._renderEmpty()}
        </hpu-data-table>
      </section>
    `;
  }

  /** A household that is still being set up: the wizard for admins, a notice for everyone else. */
  private _renderPending() {
    if (!this._canWrite()) return renderPendingNotice(this);
    return keyed(
      `${this._activeId}:${this._wizardSession}`,
      html`<ready-home-wizard
        .hass=${this.hass}
        .configEntryId=${this._activeId}
        mode="first"
        @wizard-done=${this._onWizardDone}
      ></ready-home-wizard>`,
    );
  }

  private _renderEmpty() {
    return html`
      <div slot="empty" class="empty">
        No items match.
        ${this._canWrite()
          ? html`
              <div class="empty-actions">
                ${this._mdButton("Scan", {
                  variant: "outlined",
                  disabled: this._scanning,
                  onClick: () => void this._scanFromPanel(),
                })}
                ${this._mdButton("Add an item", {
                  variant: "text",
                  onClick: this._openAdd,
                })}
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private _qtyText(item: InventoryItemDto): string {
    const desired = item.desired_quantity ? ` / ${item.desired_quantity}` : "";
    return `${item.quantity}${desired} ${item.unit}`;
  }

  private _renderMeasure(item: InventoryItemDto) {
    return formatItemMeasure(item, this._readinessKind(item.category));
  }

  private _contentsToLiters(amount: number, unit: string): number | null {
    return contentsToLiters(amount, unit);
  }

  _formatMeasureNumber(value: number): string {
    const n = Number(value);
    if (Number.isNaN(n)) return "—";
    return Math.abs(n - Math.round(n)) < 0.05
      ? String(Math.round(n))
      : String(Math.round(n * 100) / 100);
  }

  _contentsUnitLabel(unit: string): string {
    return ucfirst(unit || "unit");
  }

  _formTotalContents(): number | null {
    const qty = this._parseDecimal(this._form.quantity || "0");
    const contents = this._parseDecimal(this._form.contents_per_unit || "");
    if (!this._form.contents_per_unit || Number.isNaN(contents)) return null;
    return qty * contents;
  }

  _formTotalCalories(): number | null {
    const total = this._formTotalContents();
    const cal = this._parseDecimal(this._form.calories_per_content || "");
    if (total == null || !this._form.calories_per_content || Number.isNaN(cal)) {
      return null;
    }
    return total * cal;
  }

  _formTotalLiters(): number | null {
    const total = this._formTotalContents();
    if (total == null || !this._form.contents_unit) return null;
    return this._contentsToLiters(total, this._form.contents_unit);
  }

  private _validateForm(): Record<string, string> {
    const f = this._form;
    const errors: Record<string, string> = {};
    if (!(f.name || "").trim()) errors.name = "Name is required";
    if (!(f.location || "").trim()) errors.location = "Location is required";
    if (!(f.category || "").trim()) errors.category = "Category is required";
    const qty = this._parseDecimal(f.quantity);
    if (f.quantity === "" || Number.isNaN(qty) || qty < 0) {
      errors.quantity = "Enter a valid quantity";
    }
    const desired = (f.desired_quantity || "").trim();
    if (desired !== "" && Number.isNaN(this._parseDecimal(desired))) {
      errors.desired_quantity = "Enter a valid quantity";
    }
    if (!(f.unit || "").trim()) errors.unit = "Unit is required";

    Object.assign(
      errors,
      validateMeasureFields(this._formReadiness(), {
        contents_per_unit: f.contents_per_unit || "",
        contents_unit: f.contents_unit || "",
        calories_per_content: f.calories_per_content || "",
      }),
    );
    return errors;
  }

  private _renderStatusBadge(status: string) {
    if (!status) return null;
    const tone =
      status === "expired"
        ? "danger"
        : status === "low"
          ? "info"
          : "warning";
    return html`<hpu-badge tone=${tone} size="sm"
      >${this._statusLabel(status)}</hpu-badge
    >`;
  }

  _openHousehold(which: "water" | "food" | "pet_food") {
    this._householdModal = which;
  }

  _closeHousehold = () => {
    const which = this._householdModal;
    if (!which) return;
    this._householdModal = null;
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>(`[data-stat="${which}"]`)
        ?.focus(),
    );
  };

  private _columns(): Column<InventoryItemDto>[] {
    const write = this._canWrite();
    return [
      { key: "name", label: "Name", primary: true },
      {
        key: "status",
        label: "Status",
        nowrap: true,
        render: (item) => this._renderStatusBadge(this._itemStatus(item)),
      },
      { key: "quantity", label: "Quantity", nowrap: true, render: (i) => this._qtyText(i) },
      { key: "measure", label: "L / kcal", render: (i) => this._renderMeasure(i) || null },
      { key: "location", label: "Location", render: (i) => i.location || null },
      { key: "category", label: "Category", render: (i) => i.category || null },
      {
        key: "expiry_date",
        label: "Expiry",
        nowrap: true,
        render: (i) => (i.expiry_date ? this._formatDate(i.expiry_date) : null),
      },
      {
        key: "actions",
        label: "Actions",
        align: "end",
        nowrap: true,
        render: (item) => html`
          ${this._mdButton(write ? "Edit" : "View", {
            variant: "outlined",
            onClick: () => this._openEdit(item),
          })}
          ${write
            ? this._mdButton("Remove", {
                variant: "danger-text",
                disabled: this._isRemovePending(item.id),
                onClick: () => void this._remove(item),
              })
            : nothing}
        `,
      },
    ];
  }

  _formReadiness(): ReadinessKind {
    return this._readinessKind(this._form.category || "");
  }

  _showCaloriesField(): boolean {
    return showCaloriesField(this._formReadiness());
  }

  _onField(key: string) {
    return (e: Event) => {
      const value = (e as CustomEvent<{ value: string }>).detail.value;
      this._form = { ...this._form, [key]: value };
      if (key === "barcode" && this._barcodeError) {
        this._barcodeError = "";
      }
      if (this._fieldErrors[key]) {
        const next = { ...this._fieldErrors };
        delete next[key];
        this._fieldErrors = next;
      }
    };
  }

  /** Comma or dot decimal; anything else is NaN (see `parseDecimal`). */
  private _parseDecimal(raw: string): number {
    return parseDecimal(raw);
  }

  private _blankForm(): Record<string, string> {
    return {
      name: "",
      quantity: "1",
      desired_quantity: "0",
      unit: "piece",
      location: "",
      category: "",
      priority: "important",
      notes: "",
      barcode: "",
      expiry_date: "",
      contents_per_unit: "",
      contents_unit: "",
      calories_per_content: "",
    };
  }

  /** "Add from template": the item-only dialog on a household that is already set up. */
  _openWizard() {
    if (!this.hass || !this._canWrite() || this._isPending()) return;
    this._error = "";
    this._setTemplateNotice("");
    this._wizardOpen = true;
  }

  _openReadiness = () => {
    this._readinessOpen = true;
  };

  _closeReadiness = () => {
    this._readinessOpen = false;
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>('[data-stat="readiness"]')
        ?.focus(),
    );
  };

  _openCompleteness = () => {
    this._completenessOpen = true;
  };

  _closeCompleteness = () => {
    this._completenessOpen = false;
    void this.updateComplete.then(() =>
      this.shadowRoot
        ?.querySelector<HTMLElement>('[data-stat="completeness"]')
        ?.focus(),
    );
  };

  _closeWizard = () => {
    this._wizardOpen = false;
  };

  private _setTemplateNotice(text: string) {
    if (this._templateNoticeTimer) clearTimeout(this._templateNoticeTimer);
    this._templateNoticeTimer = null;
    this._templateNotice = text;
    if (text) {
      this._templateNoticeTimer = setTimeout(() => {
        this._templateNotice = "";
        this._templateNoticeTimer = null;
      }, TEMPLATE_NOTICE_MS);
    }
  }

  /** The wizard finished: the item-only dialog reports what it added, a first run shows the normal view. */
  private _onWizardDone = (e: Event) => {
    const { mode, result } = (e as CustomEvent<WizardDoneDetail>).detail;
    // The households push can arrive before the apply result and remove the wizard, or the
    // user may have switched away meanwhile: only report for the household that is shown.
    const id = (e.target as { configEntryId?: string | null } | null)?.configEntryId ?? null;
    if (id !== this._activeId) return;
    if (mode === "add") {
      this._wizardOpen = false;
      if (result) {
        this._setTemplateNotice(
          this._t("template.added_result", {
            added: result.added_count,
            skipped: result.skipped_count,
          }),
        );
      }
      return;
    }
    // The household is set up now; the live list confirms it, this just avoids a flash.
    this._households = this._households.map((h) =>
      h.config_entry_id === id ? { ...h, setup_pending: false } : h,
    );
    if (result) {
      this._setTemplateNotice(
        this._t("template.added_result", {
          added: result.added_count,
          skipped: result.skipped_count,
        }),
      );
    }
  };

  /** True while the active household still has to be set up (read from the live households list). */
  _isPending(): boolean {
    return this._households.some(
      (h) => h.config_entry_id === this._activeId && h.setup_pending === true,
    );
  }

  private async _pushRestock() {
    if (!this.hass) return;
    this._error = "";
    try {
      await this.hass.callService(
        "ready_home",
        "push_restock_list",
        this._serviceData({}),
      );
      this._toast(this._t("toast.restock_pushed"), "success");
    } catch (err) {
      this._error = formatHassError(err);
      this._toast(this._error, "danger");
    }
  }

  _openAdd = () => {
    if (!this._canWrite()) return;
    this._editing = null;
    this._form = this._blankForm();
    this._fieldErrors = {};
    this._error = "";
    this._barcodeError = "";
    this._dialogOpen = true;
  };

  private _openEdit = (item: InventoryItemDto) => {
    this._editing = item;
    const stockUnit = (STOCK_UNITS as readonly string[]).includes(item.unit)
      ? item.unit
      : "piece";
    let contentsPer = item.contents_per_unit;
    let contentsUnit = item.contents_unit || "";
    let caloriesPerContent = item.calories_per_content;
    if (contentsPer == null && item.liters_per_unit != null) {
      contentsPer = item.liters_per_unit;
      contentsUnit = "liter";
    }
    if (
      caloriesPerContent == null &&
      item.calories_per_unit != null &&
      contentsPer == null
    ) {
      contentsPer = 1;
      contentsUnit = contentsUnit || "gram";
      caloriesPerContent = item.calories_per_unit;
    }
    this._form = {
      name: item.name,
      quantity: String(item.quantity),
      desired_quantity: String(item.desired_quantity),
      unit: stockUnit,
      location: item.location,
      category: item.category,
      priority: item.priority,
      notes: item.notes || "",
      barcode: item.barcode || "",
      expiry_date: item.expiry_date || "",
      contents_per_unit: contentsPer != null ? String(contentsPer) : "",
      contents_unit: contentsUnit,
      calories_per_content:
        caloriesPerContent != null ? String(caloriesPerContent) : "",
    };
    this._fieldErrors = {};
    this._error = "";
    this._barcodeError = "";
    this._dialogOpen = true;
  };

  _closeDialog = () => {
    this._abortScan();
    this._dialogOpen = false;
    this._fieldErrors = {};
    this._error = "";
    this._barcodeError = "";
  };

  private _onWindowKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !this._menu) return;
    e.preventDefault();
    this._closeMenu();
  };

  private _abortScan() {
    const handle = this._scanHandle;
    this._scanHandle = null;
    handle?.abort();
  }

  private async _remove(item: InventoryItemDto) {
    if (!this._canWrite()) return;
    if (this._isRemovePending(item.id)) return;
    const confirmed = await confirmDialog({
      title: this._t("confirm.remove_title"),
      message: this._t("confirm.remove_message", { name: item.name }),
      tone: "danger",
      // Owner's choice: Remove has focus, as with the browser's confirm() before.
      initialFocus: "confirm",
      confirmLabel: this._t("action.remove"),
      cancelLabel: this._t("action.cancel"),
      host: this._overlayHost(),
    });
    if (!confirmed) return;
    this._pendingRemoveIds = [...this._pendingRemoveIds, item.id];
    this._error = "";
    try {
      await this.hass.callService(
        "ready_home",
        "remove_item",
        this._serviceData({ item_id: item.id }),
      );
      this._toast(this._t("toast.removed", { name: item.name }), "success");
    } catch (err) {
      this._pendingRemoveIds = this._pendingRemoveIds.filter(
        (id) => id !== item.id,
      );
      this._error = formatHassError(err);
      this._toast(this._error, "danger");
    }
  }

  /** Show a result toast in the panel, so it follows the panel's theme. */
  private _toast(message: string, tone: "success" | "danger") {
    showToast({ message, tone, host: this._overlayHost() });
  }

  /** Themed overlays mount inside the panel so they inherit its theme. */
  private _overlayHost(): HTMLElement | undefined {
    return this.shadowRoot?.querySelector<HTMLElement>(".overlays") ?? undefined;
  }

  async _save() {
    if (!this._canWrite()) return;
    const errors = this._validateForm();
    this._fieldErrors = errors;
    if (Object.keys(errors).length) {
      return;
    }

    const f = this._form;
    const name = (f.name || "").trim();
    const kind = this._formReadiness();
    const payload: Record<string, unknown> = {
      quantity: this._parseDecimal(f.quantity || "0"),
      desired_quantity: this._parseDecimal(f.desired_quantity || "0"),
      unit: f.unit || "piece",
      location: f.location || "",
      category: f.category || "",
      priority: f.priority || "important",
      barcode: f.barcode || "",
      notes: f.notes || "",
    };
    if (f.expiry_date) payload.expiry_date = f.expiry_date;

    Object.assign(
      payload,
      measurePayload(kind, {
        contents_per_unit: f.contents_per_unit || "",
        contents_unit: f.contents_unit || "",
        calories_per_content: f.calories_per_content || "",
      }),
    );

    this._saving = true;
    this._error = "";
    try {
      if (this._editing) {
        await this.hass.callService(
          "ready_home",
          "update_item",
          this._serviceData({
            item_id: this._editing.id,
            new_name: name,
            ...payload,
          }),
        );
      } else {
        await this.hass.callService(
          "ready_home",
          "add_item",
          this._serviceData({ name, ...payload }),
        );
      }
      this._dialogOpen = false;
      this._fieldErrors = {};
      this._barcodeError = "";
      this._toast(this._t("toast.saved", { name }), "success");
    } catch (err) {
      this._error = formatHassError(err);
      this._toast(this._error, "danger");
    } finally {
      this._saving = false;
    }
  }

  async _lookupBarcode() {
    if (!this._canWrite()) return;
    const code = this._form.barcode?.trim();
    if (!code) return;
    this._scanning = true;
    this._barcodeError = "";
    this._error = "";
    try {
      const result = await lookupBarcode(this.hass, code);
      const fallback =
        this._settings?.food_categories?.[0]?.trim() || "Food";
      this._form = applyBarcodeLookupToForm(this._form, result, fallback);
    } catch (err) {
      this._barcodeError = isBarcodeNotFound(err)
        ? BARCODE_NOT_FOUND_MESSAGE
        : `Barcode lookup failed: ${formatHassError(err)}`;
    } finally {
      this._scanning = false;
    }
  }

  /** Header / empty-state Scan: camera first; open add dialog only when needed. */
  private async _scanFromPanel() {
    if (!this._canWrite()) return;
    if (!hasCompanionBarcodeScanner(this.hass)) {
      this._openAdd();
      this._barcodeError = this._t("companion.scan_needed");
      return;
    }

    this._scanning = true;
    this._error = "";
    this._barcodeError = "";
    this._abortScan();
    const handle = scanProductBarcode(this.hass);
    this._scanHandle = handle;
    try {
      const code = await handle.done;
      if (this._scanHandle === handle) this._scanHandle = null;
      if (!code) return;
      this._openAdd();
      this._form = { ...this._form, barcode: code };
      this._scanning = false;
      await this._lookupBarcode();
    } catch (err) {
      if (this._scanHandle === handle) this._scanHandle = null;
      this._openAdd();
      this._barcodeError = `Camera scan failed: ${formatHassError(err)}`;
    } finally {
      this._scanning = false;
    }
  }

  /** Dialog Scan button. */
  async _scanBarcode() {
    if (!this._canWrite()) return;
    if (!hasCompanionBarcodeScanner(this.hass)) {
      this._barcodeError = this._t("companion.scan_needed");
      return;
    }

    this._scanning = true;
    this._barcodeError = "";
    this._error = "";
    this._abortScan();
    const handle = scanProductBarcode(this.hass);
    this._scanHandle = handle;
    try {
      const code = await handle.done;
      if (this._scanHandle === handle) this._scanHandle = null;
      if (!code) return;
      this._form = { ...this._form, barcode: code };
      this._scanning = false;
      await this._lookupBarcode();
    } catch (err) {
      if (this._scanHandle === handle) this._scanHandle = null;
      this._barcodeError = `Camera scan failed: ${formatHassError(err)}`;
    } finally {
      this._scanning = false;
    }
  }

  static styles = panelStyles;
}

declare global {
  interface HTMLElementTagNameMap {
    "ready-home-panel": ReadyHomePanel;
  }
}

// Always define on the current registry (HA may use a scoped one).
// get() can see a global registration and skip define here, leaving the
// panel host unupgraded and blank. Retrying define is safe via try/catch.
try {
  customElements.define(PANEL_TAG, ReadyHomePanel);
} catch {
  // Already defined in this registry.
}
