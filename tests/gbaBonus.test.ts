import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as gbaBonus from '../src/data/gbaBonus';
import * as gbaBonusMeta from '../src/data/gbaBonusMeta';
import { ALL_PROGRESS_IDS } from '../src/data/progressIds';
import {
  ALLOWED_GBA_BONUS_IDS,
  clearGbaBonusChecked,
  GBA_BONUS_MAX_BYTES,
  GBA_BONUS_STORAGE_KEY,
  getGbaBonusStorageKey,
  loadGbaBonusChecked,
  readGbaBonusStorageState,
  sanitizeGbaBonusChecked,
  saveGbaBonusChecked,
} from '../src/lib/gbaBonusStorage';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

// All 23 protected spoiler terms enforced by scripts/audit-search.mjs
// (including curly-apostrophe variants for apostrophe terms)
const PROTECTED_SPOILER_TERMS = [
  'World of Ruin',
  "Kefka's Tower",
  'Kefka’s Tower',
  'Warring Triad',
  'Gogo',
  'Umaro',
  'Shadow dies',
  "Shadow's death",
  'Shadow’s death',
  'kills Shadow',
  'Celes cliff',
  "Celes's cliff",
  'Celes’s cliff',
  'Cid dies',
  "Paladin's Shield",
  'Paladin’s Shield',
  'Lightbringer',
  'Statue of the Gods',
  'Kaiser Dragon',
  'Omega Weapon',
  'Deathgaze',
  'General Leo',
  'Ruined Town',
  'reshapes the world',
  'reshape the world',
  'loses Shadow',
  'Shadow was not saved',
] as const;

const FORBIDDEN_COPY_PATTERNS: readonly [string, RegExp][] = [
  [
    'dev-jargon',
    /\b(?:canonical|hydration|telemetry|payload|monolith|PONRs?|scaffold|schema|schemaVersion|guideSlug|checksum|parity|audit|invariant|flagship|fenced|denominator|wire|wired|wiring|fallback|heuristic|spec|Firestore|localStorage|JSON|ROM[- ]verified|ROM|datamined|decompiled|GameFAQs|trackables?|offline-first|single-source|corroborated|uncited|placeholder|prototype-pollution|backwards-compatible)\b/gi,
  ],
  [
    'fancy-prose',
    /\b(?:dossiers?|matrix|taxonomy|sub-ledgers?|ledgers?|compendiums?|compendia|provenance|mitigation|traversal|stratagem|exhaustive|esoteric|arbiter|arbitration|cadence|verbatim|pernicious|monotonic|disambiguation|orthogonal|idempotent)\b/gi,
  ],
  [
    'obscure-acronym',
    /\b(?:BiS|QoL|CEV|JLV|WotL|TZA|TIC)\b|\bST(?=\s+(?:physical|magic|attack|hit|nuke|burst|damage|heal|counter|spell|Firaga|Meteor))|\bPR(?=\s+(?:chest|loot|drop|steal|version|edition|job|bestiary|trophy|achievement|only|fix|route|map|shop|spell|boss|stats|growth|exclusiv))/g,
  ],
];

function escapeRegex(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function collectStrings(
  value: unknown,
  pathPrefix: string,
  options: { skipSpoilerFields: boolean },
  out: { path: string; text: string }[] = [],
): { path: string; text: string }[] {
  if (typeof value === 'string') {
    out.push({ path: pathPrefix, text: value });
    return out;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectStrings(value[i], `${pathPrefix}[${i}]`, options, out);
    }
    return out;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, nested] of Object.entries(value)) {
      if (options.skipSpoilerFields && key.startsWith('spoiler')) {
        continue;
      }
      out.push({ path: `${pathPrefix}.${key}(key)`, text: key });
      collectStrings(nested, `${pathPrefix}.${key}`, options, out);
    }
  }
  return out;
}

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

describe('FFVI Advance bonus postgame dataset integrity', () => {
  it('matches exact verified counts and core facts across every section', () => {
    // 10 milestones
    expect(gbaBonus.GBA_BONUS_MILESTONES).toHaveLength(10);
    expect(gbaBonus.ALL_GBA_BONUS_CHECK_IDS).toHaveLength(10);
    expect(new Set(gbaBonus.ALL_GBA_BONUS_CHECK_IDS).size).toBe(10);

    // 4 editions
    expect(gbaBonus.GBA_EDITION_COMPARISON).toHaveLength(4);
    const prRow = gbaBonus.GBA_EDITION_COMPARISON.find(
      (row) => row.id === 'edition-pixel-remaster',
    );
    expect(prRow).toBeDefined();
    expect(prRow?.esperCount).toBe(27);
    expect(prRow?.hasBonusEspers).toBe(false);
    expect(prRow?.hasDragonsDen).toBe(false);
    expect(prRow?.hasSoulShrine).toBe(false);
    expect(prRow?.hasExclusiveGear).toBe(false);
    expect(prRow?.evadeBugFixed).toBe(true);
    expect(prRow?.cyanBushidoMenuSelect).toBe(true);

    // 4 Bonus Espers with exact verified MP costs
    expect(gbaBonus.GBA_BONUS_ESPERS).toHaveLength(4);
    expect(
      Object.fromEntries(
        gbaBonus.GBA_BONUS_ESPERS.map((esper) => [esper.name, esper.mpCost]),
      ),
    ).toEqual({
      Leviathan: 70,
      Gilgamesh: 80,
      Cactuar: 50,
      Diabolos: 80,
    });

    // Dragons' Den unlock (NO Clear Save required), 15 sub-areas, 5 route phases
    expect(gbaBonus.DRAGONS_DEN_OVERVIEW.clearSaveRequired).toBe(false);
    expect(gbaBonus.DRAGONS_DEN_OVERVIEW.keyItem).toBe('Stone Tablet');
    expect(gbaBonus.DRAGONS_DEN_SUB_AREAS).toHaveLength(15);
    expect(
      gbaBonus.DRAGONS_DEN_SUB_AREAS.filter((area) => area.isSafeHub).map(
        (area) => area.name,
      ),
    ).toEqual(['Shrine of Serenity', 'Shrine of Repose']);

    expect(gbaBonus.DRAGONS_DEN_ROUTE_PHASES).toHaveLength(5);
    expect(gbaBonus.DRAGONS_DEN_ROUTE_PHASES[3].puzzleCallout).toContain(
      'THEK INGO FDRA GONS',
    );
    expect(gbaBonus.DRAGONS_DEN_ROUTE_PHASES[4].puzzleCallout).toMatch(
      /3rd switch|last-party/i,
    );

    // 15 Advance-exclusive gear items (12 weapons + Dueling Mask + Bone Wrist + Excalipoor; NO Valkyrie!)
    expect(gbaBonus.GBA_EXCLUSIVE_GEAR).toHaveLength(15);
    expect(
      gbaBonus.GBA_EXCLUSIVE_GEAR.filter((item) => item.category === 'weapon'),
    ).toHaveLength(13); // 12 ultimate weapons + Excalipoor
    expect(
      gbaBonus.GBA_EXCLUSIVE_GEAR.filter((item) => item.category === 'hat').map(
        (item) => item.name,
      ),
    ).toEqual(['Dueling Mask']);
    expect(
      gbaBonus.GBA_EXCLUSIVE_GEAR.filter((item) => item.category === 'relic').map(
        (item) => item.name,
      ),
    ).toEqual(['Bone Wrist']);

    // 8 Upgraded Dragons (all Level 97)
    expect(gbaBonus.UPGRADED_DRAGONS).toHaveLength(8);
    for (const dragon of gbaBonus.UPGRADED_DRAGONS) {
      expect(dragon.level).toBe(97);
    }

    // 2 Sanctum Superbosses (#383 with 9 Barrier Change states & #384 with 3 lives)
    expect(gbaBonus.SANCTUM_SUPERBOSSES).toHaveLength(2);
    expect(gbaBonus.SANCTUM_SUPERBOSSES.map((b) => b.bestiaryNo)).toEqual([
      '#383',
      '#384',
    ]);
    expect(gbaBonus.SANCTUM_SUPERBOSSES[0].lives).toBe(5);
    expect(gbaBonus.SANCTUM_SUPERBOSSES[0].barrierStates).toHaveLength(9);
    expect(gbaBonus.SANCTUM_SUPERBOSSES[1].lives).toBe(3);
    expect(gbaBonus.SANCTUM_SUPERBOSSES[1].phases).toHaveLength(3);

    // Soul Shrine: west of Mobliz, 4 Glutturns, 10 waves summing to exact 128 battles with 9 breaks
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.location).toMatch(/west of Mobliz/i);
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.totalBattles).toBe(128);
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.totalWaves).toBe(10);
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.interWaveBreaks).toBe(9);
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.completionRewardName).toBe(
      'Master’s Crown',
    );
    expect(gbaBonus.SOUL_SHRINE_OVERVIEW.breakRoomRules).not.toMatch(
      /\b(?:Tent|Game Over)\b/i,
    );

    expect(gbaBonus.SOUL_SHRINE_GLUTTURNS).toHaveLength(4);
    expect(gbaBonus.SOUL_SHRINE_GLUTTURNS.map((g) => g.color)).toEqual([
      'Green Glutturn',
      'Blue Glutturn',
      'Yellow Glutturn',
      'Red Glutturn',
    ]);

    expect(gbaBonus.SOUL_SHRINE_WAVES).toHaveLength(10);
    let expectedStart = 1;
    let totalWaveBattles = 0;
    let breakCount = 0;
    for (const wave of gbaBonus.SOUL_SHRINE_WAVES) {
      expect(wave.startBattle).toBe(expectedStart);
      expect(wave.endBattle - wave.startBattle + 1).toBe(wave.battleCount);
      expectedStart = wave.endBattle + 1;
      totalWaveBattles += wave.battleCount;
      if (wave.breakAfter) {
        breakCount += 1;
      }
    }
    expect(totalWaveBattles).toBe(128);
    expect(expectedStart).toBe(129);
    expect(breakCount).toBe(9);
    expect(gbaBonus.SOUL_SHRINE_WAVES[9].breakAfter).toBe(false);
  });

  it('never includes debunked gear or non-existent Glutturn colors', () => {
    const allText = [
      ...collectStrings(gbaBonus, 'gbaBonus', { skipSpoilerFields: false }),
      ...collectStrings(gbaBonusMeta, 'gbaBonusMeta', {
        skipSpoilerFields: false,
      }),
    ]
      .map((entry) => entry.text)
      .join(' ');

    expect(allText).not.toMatch(/\bValkyrie\b/i);
    expect(allText).not.toMatch(
      /\b(?:Purple|White|Black)\s+Glutturns?\b/i,
    );
  });

  it('keeps 1:1 allowlist alignment and zero ID collisions with Pixel Remaster ALL_PROGRESS_IDS (610 untouched)', () => {
    expect(ALL_PROGRESS_IDS).toHaveLength(610);
    expect(ALLOWED_GBA_BONUS_IDS.size).toBe(10);
    expect(new Set(gbaBonus.ALL_GBA_BONUS_CHECK_IDS)).toEqual(
      ALLOWED_GBA_BONUS_IDS,
    );

    const prIdSet = new Set(ALL_PROGRESS_IDS);
    for (const id of gbaBonus.ALL_GBA_BONUS_CHECK_IDS) {
      expect(prIdSet.has(id)).toBe(false);
    }
  });

  it('keeps gbaBonusMeta.ts completely decoupled from gbaBonus.ts with unique search docs', () => {
    const metaSource = fs.readFileSync(
      path.join(repoRoot, 'src/data/gbaBonusMeta.ts'),
      'utf8',
    );
    expect(metaSource).not.toMatch(
      /(?:from|import\s*\()\s*['"][^'"]*gbaBonus(?:\.ts)?['"]/,
    );

    const seenIds = new Set<string>();
    const validTabs: Record<gbaBonusMeta.GbaBonusMetaSubTab, true> = {
      'bonus-espers': true,
      'dragons-den': true,
      'den-bosses': true,
      'soul-shrine': true,
    };
    for (const doc of gbaBonusMeta.GBA_BONUS_SEARCH_SUMMARIES) {
      expect(doc.id.trim().length).toBeGreaterThan(0);
      expect(seenIds.has(doc.id)).toBe(false);
      seenIds.add(doc.id);
      expect(validTabs[doc.subTab]).toBe(true);
      expect(doc.anchorId.trim().length).toBeGreaterThan(0);
      expect(doc.title.trim().length).toBeGreaterThan(0);
      expect(doc.subtitle.trim().length).toBeGreaterThan(0);
      expect(doc.keywords.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('Spoiler safety & plain player-voice enforcement', () => {
  it('leaks ZERO of the 23 protected spoiler terms (straight or curly apostrophes) in any non-spoiler field of gbaBonus.ts or gbaBonusMeta.ts', () => {
    const safeEntries = [
      ...collectStrings(gbaBonus, 'gbaBonus', { skipSpoilerFields: true }),
      ...collectStrings(gbaBonusMeta, 'gbaBonusMeta', {
        skipSpoilerFields: true,
      }),
    ];

    const leaks: string[] = [];
    for (const entry of safeEntries) {
      for (const term of PROTECTED_SPOILER_TERMS) {
        const re = new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
        if (re.test(entry.text)) {
          leaks.push(`${entry.path} leaked '${term}' in "${entry.text}"`);
        }
      }
    }
    expect(leaks).toEqual([]);
  });

  it('blocks multi-token substring matches for all 23 protected queries when spoilerSafe=true and surfaces bonus spoilers when spoilerSafe=false', () => {
    const matchSummaries = (query: string, spoilerSafe: boolean) => {
      const tokens = query
        .trim()
        .toLowerCase()
        .replace(/’/g, "'")
        .split(/\s+/)
        .filter(Boolean);
      return gbaBonusMeta.GBA_BONUS_SEARCH_SUMMARIES.filter((doc) => {
        const title =
          !spoilerSafe && doc.spoilerTitle ? doc.spoilerTitle : doc.title;
        const subtitle =
          !spoilerSafe && doc.spoilerSubtitle
            ? doc.spoilerSubtitle
            : doc.subtitle;
        const extra =
          !spoilerSafe && doc.spoilerKeywords ? ` ${doc.spoilerKeywords}` : '';
        const haystack = `${title} ${subtitle} ${doc.keywords}${extra}`
          .toLowerCase()
          .replace(/’/g, "'");
        return tokens.every((token) => haystack.includes(token));
      });
    };

    for (const term of PROTECTED_SPOILER_TERMS) {
      const hits = matchSummaries(term, true);
      expect(
        hits,
        `Expected 0 spoiler-safe search hits for '${term}', got ${hits.map((h) => h.id).join(', ')}`,
      ).toHaveLength(0);
    }

    for (const spoilerQuery of [
      'Kaiser Dragon',
      'Omega Weapon',
      'World of Ruin',
      "Kefka's Tower",
      'Warring Triad',
      'Gogo',
      'Umaro',
      "Paladin's Shield",
      'Lightbringer',
      'Deathgaze',
    ]) {
      expect(
        matchSummaries(spoilerQuery, false).length,
        `Expected >= 1 full-spoiler search hit for '${spoilerQuery}'`,
      ).toBeGreaterThan(0);
    }
  });

  it('contains ZERO forbidden developer or pretentious copy words and zero bare /255 fractions', () => {
    const allEntries = [
      ...collectStrings(gbaBonus, 'gbaBonus', { skipSpoilerFields: false }),
      ...collectStrings(gbaBonusMeta, 'gbaBonusMeta', {
        skipSpoilerFields: false,
      }),
    ].filter((entry) => !entry.path.endsWith('(key)'));

    const violations: string[] = [];
    for (const entry of allEntries) {
      for (const [ruleName, pattern] of FORBIDDEN_COPY_PATTERNS) {
        const matches = entry.text.match(pattern);
        if (matches) {
          violations.push(`${entry.path} [${ruleName}]: ${matches.join(', ')}`);
        }
      }
      for (const odds of entry.text.matchAll(/\b\d{1,3}\/255\b/g)) {
        const idx = odds.index ?? 0;
        const before = entry.text.slice(Math.max(0, idx - 24), idx);
        const after = entry.text.slice(
          idx + odds[0].length,
          idx + odds[0].length + 24,
        );
        if (
          !/\d\s*%\s*\(?\s*$/.test(before) &&
          !/^\s*\(?\s*[~≈]?\s*\d+(?:\.\d+)?\s*%/.test(after)
        ) {
          violations.push(`${entry.path} [bare-255]: ${odds[0]}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

describe('gbaBonusStorage isolation, per-UID scoping & security', () => {
  beforeEach(() => {
    originalWindowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      'window',
    );
    mockStorage = new MemoryStorage();
    installMockWindow(mockStorage);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'window');
    }
  });

  it('has zero static reference to main guide storage keys, companion key, or progressIds', () => {
    const source = fs.readFileSync(
      path.join(repoRoot, 'src/lib/gbaBonusStorage.ts'),
      'utf8',
    );
    expect(source).not.toContain('ff6Guide.state.v2');
    expect(source).not.toContain('ff-guides:companion:ff6');
    expect(source).not.toContain('progressIds');
  });

  it('never touches main guide or companion storage records during save, load, or clear', () => {
    const mainPayload = '{"checked":{"step-01":true},"updatedAt":123}';
    const companionPayload = '{"playstyle":"100%","updatedAt":456}';
    mockStorage.setItem('ff6Guide.state.v2', mainPayload);
    mockStorage.setItem('ff6Guide.state.v2:guest', mainPayload);
    mockStorage.setItem('ff-guides:companion:ff6', companionPayload);

    expect(saveGbaBonusChecked({ 'gb6-check-leviathan': true })).toEqual({
      'gb6-check-leviathan': true,
    });
    expect(
      saveGbaBonusChecked({ 'gb6-check-soul-shrine': true }, 'player-1'),
    ).toEqual({
      'gb6-check-soul-shrine': true,
    });

    expect(loadGbaBonusChecked()).toEqual({ 'gb6-check-leviathan': true });
    expect(loadGbaBonusChecked('player-1')).toEqual({
      'gb6-check-soul-shrine': true,
    });

    clearGbaBonusChecked();
    clearGbaBonusChecked('player-1');

    expect(mockStorage.getItem('ff6Guide.state.v2')).toBe(mainPayload);
    expect(mockStorage.getItem('ff6Guide.state.v2:guest')).toBe(mainPayload);
    expect(mockStorage.getItem('ff-guides:companion:ff6')).toBe(
      companionPayload,
    );
  });

  it('scopes storage keys cleanly per UID and keeps guest and signed-in accounts isolated', () => {
    expect(getGbaBonusStorageKey()).toBe(GBA_BONUS_STORAGE_KEY);
    expect(getGbaBonusStorageKey(null)).toBe(GBA_BONUS_STORAGE_KEY);
    expect(getGbaBonusStorageKey('   ')).toBe(GBA_BONUS_STORAGE_KEY);
    expect(getGbaBonusStorageKey('  uid-alpha  ')).toBe(
      `${GBA_BONUS_STORAGE_KEY}:uid:uid-alpha`,
    );

    saveGbaBonusChecked({ 'gb6-check-leviathan': true });
    saveGbaBonusChecked({ 'gb6-check-den-unlock': true }, 'uid-alpha');
    saveGbaBonusChecked({ 'gb6-check-sanctum-dragon': true }, 'uid-beta');

    expect(loadGbaBonusChecked()).toEqual({ 'gb6-check-leviathan': true });
    expect(loadGbaBonusChecked('uid-alpha')).toEqual({
      'gb6-check-den-unlock': true,
    });
    expect(loadGbaBonusChecked('uid-beta')).toEqual({
      'gb6-check-sanctum-dragon': true,
    });

    clearGbaBonusChecked('uid-alpha');
    expect(loadGbaBonusChecked('uid-alpha')).toEqual({});
    expect(loadGbaBonusChecked()).toEqual({ 'gb6-check-leviathan': true });
    expect(loadGbaBonusChecked('uid-beta')).toEqual({
      'gb6-check-sanctum-dragon': true,
    });
  });

  it('blocks prototype pollution, unknown IDs, and non-true values and returns sanitized state from saveGbaBonusChecked', () => {
    const poisoned = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"x":1}},"prototype":{"y":1},"gb6-check-gilgamesh":true,"gb6-check-cactuar":false,"gb6-check-diabolos":"yes","step-01":true}',
    ) as unknown;

    const clean = sanitizeGbaBonusChecked(poisoned);
    expect(clean).toEqual({ 'gb6-check-gilgamesh': true });
    expect('polluted' in {}).toBe(false);
    expect(
      Object.getOwnPropertyDescriptor(Object.prototype, 'polluted'),
    ).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(clean, 'constructor')).toBe(
      false,
    );
    expect(Object.prototype.hasOwnProperty.call(clean, 'step-01')).toBe(false);

    const saved = saveGbaBonusChecked(
      poisoned as Record<string, boolean>,
      'uid-clean',
    );
    expect(saved).toEqual({ 'gb6-check-gilgamesh': true });
    expect(loadGbaBonusChecked('uid-clean')).toEqual({
      'gb6-check-gilgamesh': true,
    });

    expect(sanitizeGbaBonusChecked(null)).toEqual({});
    expect(sanitizeGbaBonusChecked(['gb6-check-leviathan'])).toEqual({});
    expect(sanitizeGbaBonusChecked('gb6-check-leviathan')).toEqual({});
    expect(sanitizeGbaBonusChecked(42)).toEqual({});
  });

  it('reports readGbaBonusStorageState readable flag accurately and recovers from malformed JSON, throwing storage, and missing window', () => {
    // Empty storage is readable
    expect(readGbaBonusStorageState()).toEqual({ readable: true, checked: {} });

    // Valid persisted state is readable
    saveGbaBonusChecked({ 'gb6-check-cactuar': true });
    expect(readGbaBonusStorageState()).toEqual({
      readable: true,
      checked: { 'gb6-check-cactuar': true },
    });

    // Malformed JSON sets readable: false; valid non-object JSON sets readable: true with empty sanitized state
    mockStorage.setItem(GBA_BONUS_STORAGE_KEY, '{broken');
    expect(readGbaBonusStorageState()).toEqual({
      readable: false,
      checked: {},
    });
    expect(loadGbaBonusChecked()).toEqual({});

    for (const nonRecord of ['[]', 'null', '123', '"text"', '']) {
      mockStorage.setItem(GBA_BONUS_STORAGE_KEY, nonRecord);
      expect(readGbaBonusStorageState()).toEqual({
        readable: true,
        checked: {},
      });
    }

    // Throwing storage (QuotaExceededError / SecurityError)
    const quotaStorage: Storage = {
      length: 0,
      clear: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      getItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      key: () => null,
      removeItem: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      },
    };
    installMockWindow(quotaStorage);

    expect(
      saveGbaBonusChecked({
        'gb6-check-leviathan': true,
        'invalid-key': true,
      }),
    ).toEqual({ 'gb6-check-leviathan': true });
    expect(readGbaBonusStorageState()).toEqual({
      readable: false,
      checked: {},
    });
    expect(loadGbaBonusChecked()).toEqual({});
    expect(() => clearGbaBonusChecked()).not.toThrow();

    // Throwing window.localStorage getter
    installMockWindow(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });
    expect(saveGbaBonusChecked({ 'gb6-check-diabolos': true })).toEqual({
      'gb6-check-diabolos': true,
    });
    expect(readGbaBonusStorageState()).toEqual({
      readable: false,
      checked: {},
    });
    expect(() => clearGbaBonusChecked()).not.toThrow();

    // Missing window (SSR / Node)
    Reflect.deleteProperty(globalThis, 'window');
    expect(saveGbaBonusChecked({ 'gb6-check-soul-shrine': true })).toEqual({
      'gb6-check-soul-shrine': true,
    });
    expect(readGbaBonusStorageState()).toEqual({
      readable: false,
      checked: {},
    });
    expect(() => clearGbaBonusChecked()).not.toThrow();
  });

  it('enforces the 16 KB UTF-8 byte cap before JSON.parse for ASCII and multi-byte strings', () => {
    expect(GBA_BONUS_MAX_BYTES).toBe(16 * 1024);

    // 1. Oversized ASCII (> 16,384 chars) rejected on fast length check before JSON.parse
    const parseSpy = vi.spyOn(JSON, 'parse');
    const oversizedAscii = `{"gb6-check-leviathan":true${' '.repeat(GBA_BONUS_MAX_BYTES)}}`;
    expect(oversizedAscii.length).toBeGreaterThan(GBA_BONUS_MAX_BYTES);
    mockStorage.setItem(GBA_BONUS_STORAGE_KEY, oversizedAscii);
    expect(readGbaBonusStorageState()).toEqual({ readable: true, checked: {} });
    expect(parseSpy).not.toHaveBeenCalled();

    // 2. Oversized 3-byte UTF-8 (CJK) whose JS string length <= 16,384 rejected before JSON.parse
    const threeByteOversize = `{"a":"${'あ'.repeat(5462)}"}`;
    expect(threeByteOversize.length).toBeLessThanOrEqual(GBA_BONUS_MAX_BYTES);
    expect(
      new TextEncoder().encode(threeByteOversize).byteLength,
    ).toBeGreaterThan(GBA_BONUS_MAX_BYTES);
    mockStorage.setItem(GBA_BONUS_STORAGE_KEY, threeByteOversize);
    expect(readGbaBonusStorageState()).toEqual({ readable: true, checked: {} });
    expect(parseSpy).not.toHaveBeenCalled();

    // 3. Oversized 4-byte UTF-8 (emoji surrogate pairs) whose JS string length <= 16,384 rejected before JSON.parse
    const fourByteOversize = `{"a":"${'😀'.repeat(4097)}"}`;
    expect(fourByteOversize.length).toBeLessThanOrEqual(GBA_BONUS_MAX_BYTES);
    expect(
      new TextEncoder().encode(fourByteOversize).byteLength,
    ).toBeGreaterThan(GBA_BONUS_MAX_BYTES);
    mockStorage.setItem(GBA_BONUS_STORAGE_KEY, fourByteOversize);
    expect(readGbaBonusStorageState()).toEqual({ readable: true, checked: {} });
    expect(parseSpy).not.toHaveBeenCalled();

    // 4. Valid payload at exact 16,384 UTF-8 bytes still loads cleanly
    const base = '{"gb6-check-diabolos":true}';
    const exactCap = `${base.slice(0, -1)}${' '.repeat(GBA_BONUS_MAX_BYTES - base.length)}}`;
    expect(new TextEncoder().encode(exactCap).byteLength).toBe(
      GBA_BONUS_MAX_BYTES,
    );
    mockStorage.setItem(GBA_BONUS_STORAGE_KEY, exactCap);
    expect(readGbaBonusStorageState()).toEqual({
      readable: true,
      checked: { 'gb6-check-diabolos': true },
    });
    expect(parseSpy).toHaveBeenCalledTimes(1);
  });
});
