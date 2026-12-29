import type {
  GuidePlatform,
  GuidePreferences,
  GuideTheme,
  PersistedGuideState,
} from '../types/guide';

export const STORAGE_KEY = 'ff6Guide.state.v2';
export const THEME_MIRROR_KEY = 'ff6-guide-theme';
export const MAX_BACKUP_BYTES = 1_048_576;
export const MAX_CHECKED_KEYS = 2000;
// Must stay 1:1 with firestore.rules validCheckedKeys (`^[a-z0-9][a-z0-9_-]{0,63}$`, joined <= 64000).
export const MAX_CHECKED_JOINED_CHARS = 64_000;
export const MAX_NOTES_LENGTH = 8000;

const GUIDE_SLUG = 'ff6' as const;
const SCHEMA_VERSION = 2 as const;
const MAX_KEY_LENGTH = 64;
const MAX_PARSE_DEPTH = 12;
const UTF8_ENCODER = new TextEncoder();

const FORBIDDEN_KEYS: Readonly<Record<string, true>> = Object.assign(
  Object.create(null) as Record<string, true>,
  {
    __proto__: true,
    constructor: true,
    prototype: true,
  },
);

const OBJECT_PROTO_KEYS_LOWER: Readonly<Record<string, true>> = (() => {
  const map = Object.create(null) as Record<string, true>;
  for (const prop of Object.getOwnPropertyNames(Object.prototype)) {
    map[prop.toLowerCase()] = true;
  }
  return map;
})();

const DUNDER_KEY_PATTERN = /^__.*__$/;
const SAFE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;

const MAX_VALID_TIMESTAMP_MS = 8_640_000_000_000_000;

// Strips C0/C1 control characters (preserving \t, \n, \r), DEL, and Unicode BiDi override/isolate marks.
const UNSAFE_NOTE_CHARS_PATTERN =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

const DEFAULT_PREFERENCES: Readonly<GuidePreferences> = Object.freeze({
  theme: 'dark',
  spoilerSafe: true,
  platform: 'pixel-remaster',
});

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isForbiddenPropertyName(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    FORBIDDEN_KEYS[lower] === true ||
    OBJECT_PROTO_KEYS_LOWER[lower] === true ||
    DUNDER_KEY_PATTERN.test(key) ||
    key in Object.prototype
  );
}

export function isSafeCheckedKey(key: unknown): key is string {
  if (typeof key !== 'string' || key.length === 0 || key.length > MAX_KEY_LENGTH) {
    return false;
  }
  if (isForbiddenPropertyName(key)) {
    return false;
  }
  return SAFE_KEY_PATTERN.test(key);
}

function hasForbiddenKeyDeep(value: unknown, depth = 0): boolean {
  if (depth > MAX_PARSE_DEPTH) return true;
  if (Array.isArray(value)) {
    for (const item of value) {
      if (hasForbiddenKeyDeep(item, depth + 1)) return true;
    }
    return false;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, nested] of Object.entries(value)) {
      if (isForbiddenPropertyName(key)) return true;
      if (hasForbiddenKeyDeep(nested, depth + 1)) {
        return true;
      }
    }
  }
  return false;
}

function safeSlice(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  if (maxLen <= 0) return '';
  const lastCode = text.charCodeAt(maxLen - 1);
  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    return text.slice(0, maxLen - 1);
  }
  return text.slice(0, maxLen);
}

export function sanitizeNotes(input: unknown): string {
  if (typeof input !== 'string') return '';
  return safeSlice(input.replace(UNSAFE_NOTE_CHARS_PATTERN, ''), MAX_NOTES_LENGTH);
}

export function sanitizePreferences(input: unknown): GuidePreferences {
  if (!isPlainRecord(input)) {
    return { ...DEFAULT_PREFERENCES };
  }
  const theme: GuideTheme =
    input.theme === 'light' || input.theme === 'dark'
      ? input.theme
      : DEFAULT_PREFERENCES.theme;
  const spoilerSafe =
    typeof input.spoilerSafe === 'boolean'
      ? input.spoilerSafe
      : DEFAULT_PREFERENCES.spoilerSafe;
  const platform: GuidePlatform =
    input.platform === 'pixel-remaster' || input.platform === 'gba-advance'
      ? input.platform
      : DEFAULT_PREFERENCES.platform;

  return { theme, spoilerSafe, platform };
}

function sanitizeUpdatedAt(input: unknown): number {
  if (typeof input !== 'number' || !Number.isFinite(input) || input < 0) {
    return 0;
  }
  const floored = Math.floor(input);
  if (!Number.isSafeInteger(floored) || floored > MAX_VALID_TIMESTAMP_MS) {
    return 0;
  }
  return floored;
}

export function createDefaultState(): PersistedGuideState {
  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: {},
    preferences: { ...DEFAULT_PREFERENCES },
    notes: '',
    updatedAt: 0,
  };
}

export function sanitizeChecked(input: unknown): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  let count = 0;
  let joinedLength = 0;

  const tryInsert = (key: string): boolean => {
    if (!isSafeCheckedKey(key)) return true;
    if (Object.prototype.hasOwnProperty.call(result, key)) return true;
    if (count >= MAX_CHECKED_KEYS) return false;
    const nextJoined = count === 0 ? key.length : joinedLength + 1 + key.length;
    if (nextJoined > MAX_CHECKED_JOINED_CHARS) return false;
    Object.defineProperty(result, key, {
      value: true,
      enumerable: true,
      writable: true,
      configurable: true,
    });
    count += 1;
    joinedLength = nextJoined;
    return true;
  };

  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item !== 'string') continue;
      if (!tryInsert(item)) break;
    }
    return result;
  }

  if (!isPlainRecord(input)) {
    return result;
  }

  for (const key of Object.keys(input)) {
    if (input[key] !== true) continue;
    if (!tryInsert(key)) break;
  }

  return result;
}

export function sanitizeState(input: unknown): PersistedGuideState {
  if (!isPlainRecord(input)) {
    return createDefaultState();
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    guideSlug: GUIDE_SLUG,
    checked: sanitizeChecked(input.checked),
    preferences: sanitizePreferences(input.preferences),
    notes: sanitizeNotes(input.notes),
    updatedAt: sanitizeUpdatedAt(input.updatedAt),
  };
}

export function getScopedStorageKey(uid?: string | null): string {
  const trimmedUid = typeof uid === 'string' ? uid.trim() : '';
  return trimmedUid ? `${STORAGE_KEY}:uid:${trimmedUid}` : `${STORAGE_KEY}:guest`;
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function hasLocalStateRecord(uid?: string | null): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) return false;
  try {
    const trimmedUid = typeof uid === 'string' ? uid.trim() : '';
    if (storage.getItem(getScopedStorageKey(trimmedUid || null)) !== null) {
      return true;
    }
    if (!trimmedUid) {
      return storage.getItem(STORAGE_KEY) !== null;
    }
    return false;
  } catch {
    return false;
  }
}

export function clearLocalState(uid?: string | null): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    const trimmedUid = typeof uid === 'string' ? uid.trim() : '';
    storage.removeItem(getScopedStorageKey(trimmedUid || null));
    if (!trimmedUid) {
      storage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage removal errors
  }
}

export function loadLocalState(uid?: string | null): PersistedGuideState {
  const storage = getSafeLocalStorage();
  if (!storage) return createDefaultState();

  const trimmedUid = typeof uid === 'string' ? uid.trim() : '';
  const scopedKey = getScopedStorageKey(trimmedUid || null);

  try {
    const raw = storage.getItem(scopedKey);
    if (raw !== null) {
      return sanitizeState(JSON.parse(raw));
    }
    if (!trimmedUid) {
      const legacyRaw = storage.getItem(STORAGE_KEY);
      if (legacyRaw !== null) {
        return sanitizeState(JSON.parse(legacyRaw));
      }
    }
    return createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(
  state: PersistedGuideState,
  uid?: string | null,
): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;

  const clean = sanitizeState(state);
  const scopedKey = getScopedStorageKey(uid);

  try {
    storage.setItem(scopedKey, JSON.stringify(clean));
    storage.setItem(THEME_MIRROR_KEY, clean.preferences.theme);
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function exportBackupJson(state: PersistedGuideState): string {
  const clean = sanitizeState(state);
  const sortedChecked: Record<string, boolean> = {};
  for (const key of Object.keys(clean.checked).sort()) {
    Object.defineProperty(sortedChecked, key, {
      value: true,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }

  const payload = JSON.stringify(
    {
      schemaVersion: SCHEMA_VERSION,
      guideSlug: GUIDE_SLUG,
      exportedAt: new Date().toISOString(),
      checked: sortedChecked,
      preferences: clean.preferences,
      notes: clean.notes,
      updatedAt: clean.updatedAt,
    },
    null,
    2,
  );

  if (UTF8_ENCODER.encode(payload).byteLength > MAX_BACKUP_BYTES) {
    throw new Error(
      'This save exceeds the 1 MB backup limit. Shorten your notes before exporting.',
    );
  }

  return payload;
}

export function parseBackupJson(
  raw: string,
): { ok: true; state: PersistedGuideState } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'The backup file is empty.' };
  }

  if (
    raw.length > MAX_BACKUP_BYTES ||
    (raw.length * 3 > MAX_BACKUP_BYTES &&
      UTF8_ENCODER.encode(raw).byteLength > MAX_BACKUP_BYTES)
  ) {
    return {
      ok: false,
      error: 'This backup file exceeds the 1 MB maximum size.',
    };
  }

  if (raw.trim().length === 0) {
    return { ok: false, error: 'The backup file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'This backup file could not be read. Choose an unmodified backup file.',
    };
  }

  if (!isPlainRecord(parsed)) {
    return { ok: false, error: 'This backup file format is not valid.' };
  }

  if (hasForbiddenKeyDeep(parsed)) {
    return {
      ok: false,
      error: 'This backup file contains disallowed properties and cannot be imported.',
    };
  }

  if (parsed.guideSlug !== GUIDE_SLUG) {
    return {
      ok: false,
      error: 'This backup belongs to a different guide and cannot be restored here.',
    };
  }

  const parsedVersion =
    parsed.schemaVersion !== undefined ? parsed.schemaVersion : parsed.version;
  if (parsedVersion !== SCHEMA_VERSION) {
    return {
      ok: false,
      error: 'This backup file uses an unsupported save version.',
    };
  }

  if (!Array.isArray(parsed.checked) && !isPlainRecord(parsed.checked)) {
    return { ok: false, error: 'This backup checklist is not valid.' };
  }

  if (Array.isArray(parsed.checked)) {
    if (parsed.checked.length > MAX_CHECKED_KEYS) {
      return {
        ok: false,
        error: `This backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`,
      };
    }
    const seen = new Set<string>();
    let joinedLength = 0;
    for (const entry of parsed.checked) {
      if (!isSafeCheckedKey(entry)) {
        return {
          ok: false,
          error: 'This backup checklist contains invalid entries.',
        };
      }
      if (!seen.has(entry)) {
        seen.add(entry);
        joinedLength += (seen.size > 1 ? 1 : 0) + entry.length;
        if (joinedLength > MAX_CHECKED_JOINED_CHARS) {
          return {
            ok: false,
            error: 'This backup checklist exceeds the maximum allowed size.',
          };
        }
      }
    }
  } else {
    const keys = Object.keys(parsed.checked);
    if (keys.length > MAX_CHECKED_KEYS) {
      return {
        ok: false,
        error: `This backup exceeds the maximum of ${MAX_CHECKED_KEYS} checked items.`,
      };
    }
    let truthyCount = 0;
    let joinedLength = 0;
    for (const key of keys) {
      if (!isSafeCheckedKey(key) || typeof parsed.checked[key] !== 'boolean') {
        return {
          ok: false,
          error: 'This backup checklist contains invalid entries.',
        };
      }
      if (parsed.checked[key] === true) {
        truthyCount += 1;
        joinedLength += (truthyCount > 1 ? 1 : 0) + key.length;
        if (joinedLength > MAX_CHECKED_JOINED_CHARS) {
          return {
            ok: false,
            error: 'This backup checklist exceeds the maximum allowed size.',
          };
        }
      }
    }
  }

  if (parsed.notes !== undefined) {
    if (typeof parsed.notes !== 'string') {
      return { ok: false, error: 'This backup notes section is not valid.' };
    }
    if (parsed.notes.length > MAX_NOTES_LENGTH) {
      return {
        ok: false,
        error: `Backup notes exceed the ${MAX_NOTES_LENGTH.toLocaleString('en-US')}-character limit.`,
      };
    }
  }

  if (parsed.preferences !== undefined && !isPlainRecord(parsed.preferences)) {
    return { ok: false, error: 'This backup settings section is not valid.' };
  }

  return { ok: true, state: sanitizeState(parsed) };
}
