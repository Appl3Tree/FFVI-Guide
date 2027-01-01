/**
 * Isolated per-UID progress persistence for the Final Fantasy VI Advance Bonus Postgame Guide.
 *
 * Intentionally has zero dependency on the main guide's storage, companion storage,
 * or Pixel Remaster progress IDs so main checklist totals, backups, and cloud sync
 * remain completely untouched.
 */

export const GBA_BONUS_STORAGE_KEY = 'ff6-gba-bonus-progress-v1';
export const GBA_BONUS_MAX_BYTES = 16 * 1024;

export const ALLOWED_GBA_BONUS_IDS: ReadonlySet<string> = new Set([
  'gb6-check-leviathan',
  'gb6-check-gilgamesh',
  'gb6-check-cactuar',
  'gb6-check-den-unlock',
  'gb6-check-eight-redux-dragons',
  'gb6-check-temple-treasure-room',
  'gb6-check-sanctum-dragon',
  'gb6-check-diabolos',
  'gb6-check-sanctum-rematch',
  'gb6-check-soul-shrine',
]);

const UTF8_ENCODER = new TextEncoder();

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function exceedsMaxBytes(text: string, maxBytes: number): boolean {
  if (text.length > maxBytes) {
    return true;
  }
  if (text.length * 3 <= maxBytes) {
    return false;
  }
  return UTF8_ENCODER.encode(text).byteLength > maxBytes;
}

function getSafeStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function getGbaBonusStorageKey(uid?: string | null): string {
  const trimmedUid = typeof uid === 'string' ? uid.trim() : '';
  return trimmedUid
    ? `${GBA_BONUS_STORAGE_KEY}:uid:${trimmedUid}`
    : GBA_BONUS_STORAGE_KEY;
}

export function sanitizeGbaBonusChecked(input: unknown): Record<string, boolean> {
  const clean: Record<string, boolean> = {};
  if (!isPlainRecord(input)) {
    return clean;
  }

  for (const key of Object.keys(input)) {
    if (!ALLOWED_GBA_BONUS_IDS.has(key)) {
      continue;
    }
    if (input[key] !== true) {
      continue;
    }
    Object.defineProperty(clean, key, {
      value: true,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }

  return clean;
}

export function readGbaBonusStorageState(uid?: string | null): {
  readable: boolean;
  checked: Record<string, boolean>;
} {
  const storage = getSafeStorage();
  if (!storage) {
    return { readable: false, checked: {} };
  }

  try {
    const raw = storage.getItem(getGbaBonusStorageKey(uid));
    if (typeof raw !== 'string' || raw.length === 0) {
      return { readable: true, checked: {} };
    }
    if (exceedsMaxBytes(raw, GBA_BONUS_MAX_BYTES)) {
      return { readable: true, checked: {} };
    }
    const parsed: unknown = JSON.parse(raw);
    return { readable: true, checked: sanitizeGbaBonusChecked(parsed) };
  } catch {
    return { readable: false, checked: {} };
  }
}

export function loadGbaBonusChecked(
  uid?: string | null,
): Record<string, boolean> {
  return readGbaBonusStorageState(uid).checked;
}

export function saveGbaBonusChecked(
  checked: Readonly<Record<string, boolean>>,
  uid?: string | null,
): Record<string, boolean> {
  const clean = sanitizeGbaBonusChecked(checked);
  const storage = getSafeStorage();
  if (!storage) {
    return clean;
  }

  try {
    const serialized = JSON.stringify(clean);
    if (exceedsMaxBytes(serialized, GBA_BONUS_MAX_BYTES)) {
      return clean;
    }
    storage.setItem(getGbaBonusStorageKey(uid), serialized);
  } catch {
    // Ignore storage quota or restricted-mode errors
  }

  return clean;
}

export function clearGbaBonusChecked(uid?: string | null): void {
  const storage = getSafeStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(getGbaBonusStorageKey(uid));
  } catch {
    // Ignore restricted-mode removal errors
  }
}
