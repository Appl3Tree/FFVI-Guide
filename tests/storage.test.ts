import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildResetGuideState,
  extractUpdatedAt,
} from '../src/hooks/useGuideProgress';
import {
  firebaseEnabled,
  GUIDE_SLUG,
  loadFirebaseClients,
} from '../src/lib/firebase';
import { firebaseAuthOrigin } from '../src/lib/firebaseAuthDomain';
import {
  createDefaultState,
  exportBackupJson,
  loadLocalState,
  MAX_BACKUP_BYTES,
  MAX_CHECKED_JOINED_CHARS,
  MAX_CHECKED_KEYS,
  MAX_NOTES_LENGTH,
  parseBackupJson,
  sanitizeChecked,
  sanitizeState,
  saveLocalState,
  STORAGE_KEY,
  THEME_MIRROR_KEY,
} from '../src/lib/storage';

const JARGON_PATTERN =
  /firebase|firestore|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b/i;

class MemoryStorage implements Storage {
  private readonly store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

let originalWindowDescriptor: PropertyDescriptor | undefined;
let mockStorage: MemoryStorage;

function installMockWindow(storage: Storage | (() => Storage)): void {
  const mockWin: Record<string, unknown> = {};
  if (typeof storage === 'function') {
    Object.defineProperty(mockWin, 'localStorage', {
      configurable: true,
      get: storage,
    });
  } else {
    Object.defineProperty(mockWin, 'localStorage', {
      configurable: true,
      value: storage,
    });
  }

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: mockWin,
  });
}

describe('firebaseAuthOrigin & firebase config defaults', () => {
  it('validates authDomain hostnames and blocks CSP injection payloads and IPv4 literals', () => {
    expect(firebaseAuthOrigin('ff6-guide.firebaseapp.com')).toBe(
      'https://ff6-guide.firebaseapp.com',
    );
    expect(firebaseAuthOrigin('  FF6-Guide.FirebaseApp.COM  ')).toBe(
      'https://ff6-guide.firebaseapp.com',
    );
    expect(firebaseAuthOrigin('ff-guides.xn--p1ai')).toBe(
      'https://ff-guides.xn--p1ai',
    );
    expect(firebaseAuthOrigin('')).toBeNull();
    expect(firebaseAuthOrigin('   ')).toBeNull();
    expect(firebaseAuthOrigin('localhost')).toBeNull();
    expect(firebaseAuthOrigin('127.0.0.1')).toBeNull();
    expect(firebaseAuthOrigin('169.254.169.254')).toBeNull();
    expect(firebaseAuthOrigin('https://ff6-guide.firebaseapp.com')).toBeNull();
    expect(
      firebaseAuthOrigin('ff6.firebaseapp.com; script-src https://evil.test'),
    ).toBeNull();
    expect(firebaseAuthOrigin('ff6.firebaseapp.com/path')).toBeNull();
    expect(firebaseAuthOrigin('ff6.firebaseapp.com:443')).toBeNull();
    expect(firebaseAuthOrigin('-bad.firebaseapp.com')).toBeNull();
    expect(firebaseAuthOrigin('bad..firebaseapp.com')).toBeNull();
    expect(firebaseAuthOrigin(`${'a'.repeat(250)}.com`)).toBeNull();
  });

  it('defaults to safe local-only mode when Firebase env vars are unset without loading Firebase SDK', async () => {
    expect(GUIDE_SLUG).toBe('ff6');
    expect(firebaseEnabled).toBe(false);
    expect(await loadFirebaseClients()).toBeNull();
  });
});

describe('FF VI storage sanitization, per-UID scoping, and backup validation', () => {
  beforeEach(() => {
    originalWindowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      'window',
    );
    mockStorage = new MemoryStorage();
    installMockWindow(mockStorage);
  });

  afterEach(() => {
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'window');
    }
  });

  it('uses ff6 v2 storage defaults (dark theme, spoiler-safe ON, pixel-remaster)', () => {
    expect(STORAGE_KEY).toBe('ff6Guide.state.v2');
    expect(THEME_MIRROR_KEY).toBe('ff6-guide-theme');
    expect(MAX_BACKUP_BYTES).toBe(1_048_576);
    expect(MAX_CHECKED_KEYS).toBe(2000);
    expect(MAX_CHECKED_JOINED_CHARS).toBe(64_000);
    expect(MAX_NOTES_LENGTH).toBe(8000);

    const state = createDefaultState();
    expect(state).toEqual({
      schemaVersion: 2,
      guideSlug: 'ff6',
      checked: {},
      preferences: {
        theme: 'dark',
        spoilerSafe: true,
        platform: 'pixel-remaster',
      },
      notes: '',
      updatedAt: 0,
    });
  });

  it('rejects prototype-pollution and non-Firestore-safe keys and enforces key and joined-char caps in sanitizeChecked', () => {
    const raw = JSON.parse(
      '{"__proto__":true,"constructor":true,"prototype":true,"CONSTRUCTOR":true,"__defineGetter__":true,"__custom__":true,"toString":true,"hasOwnProperty":true,"Step-Upper":true,"chest:colon":true,"step-01":true,"bestiary-346":true,"chest_floating_continent_01":true,"step-02":false,"step-03":"yes"}',
    );
    const clean = sanitizeChecked(raw);

    expect(clean).toEqual({
      'step-01': true,
      'bestiary-346': true,
      chest_floating_continent_01: true,
    });
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(clean, 'constructor')).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(clean, 'prototype')).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(clean, '__custom__')).toBe(
      false,
    );
    expect('polluted' in ({} as Record<string, unknown>)).toBe(false);

    const oversized: Record<string, boolean> = {};
    for (let i = 0; i < MAX_CHECKED_KEYS + 350; i += 1) {
      oversized[`item-${i}`] = true;
    }
    expect(Object.keys(sanitizeChecked(oversized))).toHaveLength(
      MAX_CHECKED_KEYS,
    );

    const longJoined: Record<string, boolean> = {};
    for (let i = 0; i < 1200; i += 1) {
      longJoined[`k${String(i).padStart(4, '0')}-${'a'.repeat(58)}`] = true;
    }
    const sanitizedLong = sanitizeChecked(longJoined);
    expect(Object.keys(sanitizedLong).join(',').length).toBeLessThanOrEqual(
      MAX_CHECKED_JOINED_CHARS,
    );
  });

  it('sanitizes notes (strips C0, C1 & BiDi chars, caps at 8000), unsafe timestamps, and platform preferences', () => {
    const dirtyNotes = `Line 1\u0000\u0007\u009B\u202E\n\tLine 2\u007F${'x'.repeat(MAX_NOTES_LENGTH + 500)}`;
    const state = sanitizeState({
      schemaVersion: 99,
      guideSlug: 'wrong',
      checked: { 'step-01': true, __proto__: true },
      preferences: {
        theme: 'neon',
        spoilerSafe: 'nope',
        platform: 'snes-jp',
      },
      notes: dirtyNotes,
      updatedAt: -42,
    });

    expect(state.schemaVersion).toBe(2);
    expect(state.guideSlug).toBe('ff6');
    expect(state.preferences).toEqual({
      theme: 'dark',
      spoilerSafe: true,
      platform: 'pixel-remaster',
    });
    expect(state.notes.length).toBe(MAX_NOTES_LENGTH);
    expect(state.notes.startsWith('Line 1\n\tLine 2')).toBe(true);
    expect(state.notes).not.toContain('\u0000');
    expect(state.notes).not.toContain('\u009B');
    expect(state.notes).not.toContain('\u202E');
    expect(state.updatedAt).toBe(0);

    expect(
      sanitizeState({ preferences: { platform: 'pixel-remaster' } }).preferences
        .platform,
    ).toBe('pixel-remaster');
    expect(
      sanitizeState({ preferences: { platform: 'gba-advance' } }).preferences
        .platform,
    ).toBe('gba-advance');
    expect(
      sanitizeState({ preferences: { platform: '3d-remake' } }).preferences
        .platform,
    ).toBe('pixel-remaster');
    expect(sanitizeState({ updatedAt: 8_640_000_000_000_000 }).updatedAt).toBe(
      8_640_000_000_000_000,
    );
    expect(sanitizeState({ updatedAt: 8_640_000_000_000_001 }).updatedAt).toBe(
      0,
    );
  });

  it('does not split a UTF-16 surrogate pair at the 8000-char notes boundary', () => {
    const prefix = 'a'.repeat(MAX_NOTES_LENGTH - 1);
    const state = sanitizeState({ notes: `${prefix}\uD83D\uDEE1` });
    expect(state.notes.length).toBe(MAX_NOTES_LENGTH - 1);
  });

  it('isolates per-UID localStorage keys, mirrors theme to ff6-guide-theme, and reads bare legacy key only for guest', () => {
    const guestState = sanitizeState({
      checked: { 'step-01': true },
      notes: 'Floating Continent: wait for Shadow at 0:05 and kill Mega Armor #093',
      preferences: {
        theme: 'light',
        spoilerSafe: false,
        platform: 'gba-advance',
      },
      updatedAt: 1000,
    });
    const uidAState = sanitizeState({
      checked: { 'step-01': true, 'step-02': true },
      notes: 'Account A',
      updatedAt: 2000,
    });

    saveLocalState(guestState, null);
    expect(mockStorage.getItem(THEME_MIRROR_KEY)).toBe('light');

    saveLocalState(uidAState, 'opera-a');
    expect(mockStorage.getItem(THEME_MIRROR_KEY)).toBe('dark');

    expect(mockStorage.getItem('ff6Guide.state.v2:guest')).not.toBeNull();
    expect(
      mockStorage.getItem('ff6Guide.state.v2:uid:opera-a'),
    ).not.toBeNull();
    expect(mockStorage.getItem('ff-guides:companion:ff6')).toBeNull();

    expect(loadLocalState(null).notes).toBe(
      'Floating Continent: wait for Shadow at 0:05 and kill Mega Armor #093',
    );
    expect(loadLocalState(null).preferences.platform).toBe('gba-advance');
    expect(loadLocalState('opera-a').notes).toBe('Account A');
    expect(loadLocalState('opera-b')).toEqual(createDefaultState());

    // Bare key fallback applies to guest when :guest is absent, never to signed-in UIDs.
    mockStorage.clear();
    mockStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: { 'step-legacy': true },
        notes: 'Legacy guest save',
        updatedAt: 555,
      }),
    );

    expect(loadLocalState().checked).toEqual({ 'step-legacy': true });
    expect(loadLocalState(null).notes).toBe('Legacy guest save');
    expect(loadLocalState('opera-a')).toEqual(createDefaultState());
  });

  it('recovers gracefully when window.localStorage getter throws, hits QuotaExceededError, or holds corrupt data', () => {
    mockStorage.setItem('ff6Guide.state.v2:guest', '{broken json');
    expect(loadLocalState(null)).toEqual(createDefaultState());

    installMockWindow(() => {
      throw new Error('SecurityError: storage denied');
    });

    expect(() => loadLocalState(null)).not.toThrow();
    expect(loadLocalState(null)).toEqual(createDefaultState());
    expect(() =>
      saveLocalState(createDefaultState(), 'uid-1'),
    ).not.toThrow();

    const quotaStorage: Storage = {
      get length() {
        return 0;
      },
      clear() {},
      getItem() {
        return null;
      },
      key() {
        return null;
      },
      removeItem() {},
      setItem() {
        throw new DOMException(
          'Setting the value exceeded the quota.',
          'QuotaExceededError',
        );
      },
    };
    installMockWindow(quotaStorage);
    expect(() =>
      saveLocalState(
        sanitizeState({ checked: { 'step-01': true }, notes: 'Quota check' }),
        null,
      ),
    ).not.toThrow();
  });

  it('exports schemaVersion: 2 backups, round-trips cleanly across both platforms, and accepts legacy version: 2 backups', () => {
    const pixelRemasterOriginal = sanitizeState({
      checked: { 'step-24': true, 'step-01': true, 'bestiary-346': true },
      preferences: {
        theme: 'light',
        spoilerSafe: false,
        platform: 'pixel-remaster',
      },
      notes: 'Send Strago through the west door for Force Field from Fiend #334.',
      updatedAt: 1735430400000,
    });

    const exportedPr = exportBackupJson(pixelRemasterOriginal);
    const exportedPrRaw = JSON.parse(exportedPr) as Record<string, unknown>;
    expect(exportedPrRaw.schemaVersion).toBe(2);
    expect(exportedPrRaw.guideSlug).toBe('ff6');
    expect(exportedPrRaw.version).toBeUndefined();

    const parsedPr = parseBackupJson(exportedPr);
    expect(parsedPr.ok).toBe(true);
    if (parsedPr.ok) {
      expect(parsedPr.state).toEqual(pixelRemasterOriginal);
    }

    const gbaOriginal = sanitizeState({
      checked: { 'step-16': true, 'bestiary-334': true },
      preferences: {
        theme: 'dark',
        spoilerSafe: true,
        platform: 'gba-advance',
      },
      notes: "GBA Advance Dragon's Den and Soul Shrine checklist.",
      updatedAt: 1735430500000,
    });
    const parsedGba = parseBackupJson(exportBackupJson(gbaOriginal));
    expect(parsedGba.ok).toBe(true);
    if (parsedGba.ok) {
      expect(parsedGba.state).toEqual(gbaOriginal);
    }

    // Legacy backups carrying `version: 2` instead of `schemaVersion: 2` import cleanly and normalize.
    const legacyBackup = JSON.stringify({
      version: 2,
      guideSlug: 'ff6',
      checked: { 'step-01': true },
      preferences: {
        theme: 'dark',
        spoilerSafe: true,
        platform: 'gba-advance',
      },
      notes: 'Legacy backup',
      updatedAt: 123456,
    });
    const parsedLegacy = parseBackupJson(legacyBackup);
    expect(parsedLegacy.ok).toBe(true);
    if (parsedLegacy.ok) {
      expect(parsedLegacy.state.schemaVersion).toBe(2);
      expect(parsedLegacy.state.guideSlug).toBe('ff6');
      expect(parsedLegacy.state.checked).toEqual({ 'step-01': true });
      expect(parsedLegacy.state.preferences.platform).toBe('gba-advance');
      expect(parsedLegacy.state.notes).toBe('Legacy backup');
    }
  });

  it('rejects prototype-pollution, oversized, wrong-guide, and malformed backups with player-facing errors', () => {
    const invalidPayloads: string[] = [
      '',
      '   ',
      'not valid json',
      '[]',
      'null',
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff5',
        checked: {},
        preferences: {},
        notes: '',
      }),
      JSON.stringify({
        schemaVersion: 1,
        guideSlug: 'ff6',
        checked: {},
        preferences: {},
        notes: '',
      }),
      JSON.stringify({
        schemaVersion: 3,
        version: 2,
        guideSlug: 'ff6',
        checked: {},
      }),
      '{"schemaVersion":2,"guideSlug":"ff6","__proto__":{"polluted":true},"checked":{}}',
      '{"schemaVersion":2,"guideSlug":"ff6","checked":{"__proto__":true}}',
      '{"schemaVersion":2,"guideSlug":"ff6","checked":{"constructor":true}}',
      '{"schemaVersion":2,"guideSlug":"ff6","checked":{"prototype":true}}',
      '{"schemaVersion":2,"guideSlug":"ff6","checked":{"__anything__":true}}',
      '{"schemaVersion":2,"guideSlug":"ff6","checked":{},"preferences":{"constructor":{"polluted":true}}}',
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: { 'step-01': 'true' },
      }),
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: {},
        notes: 'n'.repeat(MAX_NOTES_LENGTH + 1),
      }),
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: {},
        notes: 42,
      }),
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: {},
        preferences: 'dark',
      }),
    ];

    for (const payload of invalidPayloads) {
      const res = parseBackupJson(payload);
      expect(res.ok, `expected rejection for ${payload.slice(0, 60)}`).toBe(
        false,
      );
      if (!res.ok) {
        expect(res.error.length).toBeGreaterThan(0);
        expect(res.error).not.toMatch(JARGON_PATTERN);
      }
    }

    // Exceeds 2000 checked keys cap
    const tooManyChecked: Record<string, boolean> = {};
    for (let i = 0; i <= MAX_CHECKED_KEYS; i += 1) {
      tooManyChecked[`k-${i}`] = true;
    }
    const overKeys = parseBackupJson(
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: tooManyChecked,
      }),
    );
    expect(overKeys.ok).toBe(false);

    // Exceeds exact 1 MiB byte cap (both ASCII and multi-byte UTF-8); size check precedes trim()
    const overAscii = ' '.repeat(MAX_BACKUP_BYTES + 1);
    const overAsciiResult = parseBackupJson(overAscii);
    expect(overAsciiResult.ok).toBe(false);
    if (!overAsciiResult.ok) {
      expect(overAsciiResult.error).toMatch(/1 MB/i);
    }

    // Multi-byte UTF-8 string whose char length < 1 MiB but UTF-8 byte length > 1 MiB
    const multibytePad = '\u3042'.repeat(Math.ceil(MAX_BACKUP_BYTES / 3) + 10);
    expect(multibytePad.length).toBeLessThan(MAX_BACKUP_BYTES);
    expect(new TextEncoder().encode(multibytePad).byteLength).toBeGreaterThan(
      MAX_BACKUP_BYTES,
    );
    expect(parseBackupJson(multibytePad).ok).toBe(false);

    // Multi-byte Unicode whitespace (\u3000) whose char length < 1 MiB but UTF-8 byte length > 1 MiB
    // MUST fail the 1 MB size cap BEFORE raw.trim() runs (not return empty-file error)
    const multibyteWhitespace = '\u3000'.repeat(
      Math.ceil(MAX_BACKUP_BYTES / 3) + 10,
    );
    expect(multibyteWhitespace.length).toBeLessThan(MAX_BACKUP_BYTES);
    expect(
      new TextEncoder().encode(multibyteWhitespace).byteLength,
    ).toBeGreaterThan(MAX_BACKUP_BYTES);
    const overMultibyteWsResult = parseBackupJson(multibyteWhitespace);
    expect(overMultibyteWsResult.ok).toBe(false);
    if (!overMultibyteWsResult.ok) {
      expect(overMultibyteWsResult.error).toMatch(/1 MB/i);
    }

    // Confirm Object.prototype remained unpolluted across all malicious payloads
    expect('polluted' in ({} as Record<string, unknown>)).toBe(false);
  });

  it('hardens unbounded timestamps, C1 control chars, joined-key cap, and IPv4 auth domains', () => {
    // Rejects unbounded updatedAt (1e20) back to 0 so Firestore int rule is never violated
    const poisonedTs = parseBackupJson(
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: { 'step-01-narshe-opening': true },
        notes: 'ok\u009B[31mred\u009D',
        updatedAt: 1e20,
      }),
    );
    expect(poisonedTs.ok).toBe(true);
    if (poisonedTs.ok) {
      expect(poisonedTs.state.updatedAt).toBe(0);
      expect(poisonedTs.state.notes).toBe('ok[31mred');
    }

    // Rejects backups whose truthy checked keys exceed the 64,000-char Firestore joined cap (map and array)
    const hugeJoined: Record<string, boolean> = {};
    const hugeJoinedArray: string[] = [];
    for (let i = 0; i < 1100; i += 1) {
      const k = `k${String(i).padStart(4, '0')}-${'a'.repeat(58)}`;
      hugeJoined[k] = true;
      hugeJoinedArray.push(k);
    }
    const overJoinedMap = parseBackupJson(
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: hugeJoined,
      }),
    );
    expect(overJoinedMap.ok).toBe(false);

    const overJoinedArray = parseBackupJson(
      JSON.stringify({
        schemaVersion: 2,
        guideSlug: 'ff6',
        checked: hugeJoinedArray,
      }),
    );
    expect(overJoinedArray.ok).toBe(false);

    // Rejects all-numeric IPv4 auth domains
    expect(firebaseAuthOrigin('127.0.0.1')).toBeNull();
    expect(firebaseAuthOrigin('169.254.169.254')).toBeNull();
    expect(firebaseAuthOrigin('ff-guides.firebaseapp.com')).toBe(
      'https://ff-guides.firebaseapp.com',
    );
  });

  it('preserves both preferences and user notes when resetting guide progress', () => {
    const existing = sanitizeState({
      checked: {
        'step-01': true,
        'loc-floating-continent': true,
        'bestiary-346': true,
        'esper-bahamut': true,
      },
      preferences: {
        theme: 'light',
        spoilerSafe: false,
        platform: 'gba-advance',
      },
      notes: 'Bet Ragnarok at Coliseum for Lightbringer.\nKeep Narshe Mines Ribbon chest unopened until World of Ruin!',
      updatedAt: 1_700_000_000_000,
    });

    const reset = buildResetGuideState(existing, 1_700_000_050_000);

    expect(reset.checked).toEqual({});
    expect(reset.preferences).toEqual({
      theme: 'light',
      spoilerSafe: false,
      platform: 'gba-advance',
    });
    expect(reset.preferences).not.toBe(existing.preferences);
    expect(reset.notes).toBe(
      'Bet Ragnarok at Coliseum for Lightbringer.\nKeep Narshe Mines Ribbon chest unopened until World of Ruin!',
    );
    expect(reset.updatedAt).toBe(1_700_000_050_000);
    expect(reset.schemaVersion).toBe(2);
    expect(reset.guideSlug).toBe('ff6');
  });

  it('prefers authoritative server updatedAt Timestamp over clientUpdatedAt when parsing cloud docs', () => {
    expect(
      extractUpdatedAt({
        updatedAt: { toMillis: () => 1_735_430_400_000 },
        clientUpdatedAt: 8_640_000_000_000_000,
      }),
    ).toBe(1_735_430_400_000);

    // Falls back to clientUpdatedAt when server Timestamp is absent or non-Timestamp
    expect(
      extractUpdatedAt({
        updatedAt: undefined,
        clientUpdatedAt: 1_735_430_400_123,
      }),
    ).toBe(1_735_430_400_123);

    expect(
      extractUpdatedAt({
        updatedAt: { toMillis: () => 8_640_000_000_000_001 },
        clientUpdatedAt: 1_735_430_400_456,
      }),
    ).toBe(1_735_430_400_456);

    // Rejects out-of-range timestamps completely
    expect(
      extractUpdatedAt({
        updatedAt: { toMillis: () => Number.NaN },
        clientUpdatedAt: 8_640_000_000_000_001,
      }),
    ).toBe(0);
  });
});
