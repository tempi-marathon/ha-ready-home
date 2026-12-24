/**
 * The panel's per-user preferences, stored in Home Assistant's frontend user data.
 *
 * One key (`ready_home`) holds `{ household, seen, view }`. Home Assistant's
 * `frontend/set_user_data` REPLACES the whole value, so every write goes through
 * {@link PrefsStore}: it reads the stored value, changes only the fields it was asked to
 * change and sends the complete value back, including fields this version does not know
 * (a newer or older panel may have added them). Nothing here ever throws.
 */

import type { HomeAssistant } from "./types";

/** Home Assistant frontend user data key. */
export const USER_DATA_KEY = "ready_home";

/** Cap on stored ids: far above any real number of households, so the value cannot grow without bound. */
export const MAX_SEEN = 50;

/** What this version understands of the stored value. */
export interface UserPrefs {
  /** The household this user last chose, or null. */
  household: string | null;
  /** Pending households this user has already opened once. */
  seen: string[];
  /** The view this user used last (a destination id), or null. Not validated here. */
  view: string | null;
}

/** Fields to change; a field left out stays as stored, `null` removes `household` or `view`. */
export interface PrefsPatch {
  household?: string | null;
  seen?: readonly string[];
  view?: string | null;
}

const EMPTY: UserPrefs = { household: null, seen: [], view: null };

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? { ...(value as Record<string, unknown>) } : {};

/**
 * Read the stored value. Old installs stored `{ household }` only and 0.5.0 added `seen`;
 * both stay valid. Anything unusable is ignored.
 */
export function parseUserPrefs(value: unknown): UserPrefs {
  const raw = asRecord(value);
  const household = typeof raw.household === "string" && raw.household ? raw.household : null;
  const seen = Array.isArray(raw.seen)
    ? [...new Set(raw.seen.filter((id): id is string => typeof id === "string" && !!id))].slice(0, MAX_SEEN)
    : [];
  const view = typeof raw.view === "string" && /^[a-z][a-z0-9_]{0,31}$/.test(raw.view) ? raw.view : null;
  return { household, seen, view };
}

/** The stored value with `patch` applied; every other field (known or not) is kept as it is. */
export function mergePrefs(stored: unknown, patch: PrefsPatch): Record<string, unknown> {
  const next = asRecord(stored);
  if (patch.household !== undefined) {
    if (patch.household) next.household = patch.household;
    else delete next.household;
  }
  if (patch.seen !== undefined) {
    next.seen = patch.seen.slice(0, MAX_SEEN);
  } else if (!Array.isArray(next.seen)) {
    next.seen = [];
  }
  if (patch.view !== undefined) {
    if (patch.view) next.view = patch.view;
    else delete next.view;
  }
  return next;
}

export class PrefsStore {
  private _loaded: UserPrefs | null = null;
  private _queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly _hass: () => HomeAssistant | undefined) {}

  /** The stored value as it is on the server now; null when it could not be read. */
  private async _read(): Promise<{ value: unknown } | null> {
    const hass = this._hass();
    if (!hass) return null;
    try {
      const result = await hass.connection.sendMessagePromise<{ value?: unknown } | null>({
        type: "frontend/get_user_data",
        key: USER_DATA_KEY,
      });
      return { value: result?.value ?? null };
    } catch {
      return null;
    }
  }

  /** The user's stored preferences; defaults when nothing usable is stored. Never throws. */
  async load(): Promise<UserPrefs> {
    const read = await this._read();
    this._loaded = read ? parseUserPrefs(read.value) : { ...EMPTY };
    return this._loaded;
  }

  /** What `load` last returned, without a request. */
  get current(): UserPrefs {
    return this._loaded ?? { ...EMPTY };
  }

  /**
   * Store the changed fields and keep every other field of the stored value. The value is read
   * again right before writing, so a change made on another device in the meantime is not
   * overwritten. Nothing is sent when nothing would change, or when the stored value cannot be
   * read (writing then could drop fields). Resolves to whether the value is stored.
   */
  save(patch: PrefsPatch): Promise<boolean> {
    const run = async (): Promise<boolean> => {
      const read = await this._read();
      if (!read) return false;
      const next = mergePrefs(read.value, patch);
      const hass = this._hass();
      if (!hass) return false;
      const same = JSON.stringify(next) === JSON.stringify(asRecord(read.value));
      try {
        if (!same) {
          await hass.connection.sendMessagePromise({
            type: "frontend/set_user_data",
            key: USER_DATA_KEY,
            value: next,
          });
        }
        this._loaded = parseUserPrefs(next);
        return true;
      } catch {
        return false;
      }
    };
    const result = this._queue.then(run, run);
    this._queue = result;
    return result;
  }
}
