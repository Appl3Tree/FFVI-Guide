import type { PlaystyleMode, PreCutoffGate } from '../types/guide';
import { ACHIEVEMENTS } from './achievementsAndEditions';
import { BESTIARY_SPOILER_NAMES, BESTIARY_SUMMARY_ROWS } from './bestiaryMeta';
import { CHEST_LOCATIONS, LEGENDARY_DRAGONS } from './chestsDragonsColiseum';
import { ESPERS, MAGIC_SPELLS } from './espersMagicShops';
import { DANCES, LORES, PARTY_CHARACTERS, TOOLS } from './partyAndAbilities';
import { WALKTHROUGH_STEPS } from './walkthrough';

/**
 * Cold-Load-Safe Canonical Progress IDs & Single Production `evaluateGate` / `PLAYSTYLE_META`.
 * Imports ONLY `bestiaryMeta.ts` — NEVER statically imports `bestiary.ts` or `itemsEncyclopedia.ts`!
 */

export interface PlaystyleSummary {
  mode: PlaystyleMode;
  label: string;
  description: string;
  done: number;
  total: number;
  percent: number;
}

export const PLAYSTYLE_META: Record<
  PlaystyleMode,
  { label: string; shortLabel: string; description: string }
> = {
  story: {
    label: 'Story / Casual · Zero Missables',
    shortLabel: 'Story',
    description:
      'All 24 walkthrough stops plus every permanent missable (88 missable chests, 16 missable hidden items, the Floating Continent 0:05 "Wait" cutoff, picking up Ifrit and Shiva, Act I-only Water Harmony, Force Field Lore, all 4 non-Veldt enemies, and all 103 one-run missable Bestiary entries), without level, Slot, or Rage grinding.',
  },
  platinum: {
    label: 'Platinum / Achievements',
    shortLabel: 'Platinum',
    description:
      'Every requirement for Master of VI: all 24 stops, route pickups, 214 chests, 50 hidden items, 8 Legendary Dragons, all 14 characters, 27 Pixel Remaster Espers (25 of 27 needed for the trophy), 8 Tools, 346 Bestiary entries, and all 37 PS4/Steam (36 Xbox / 1,000G) trophies.',
  },
  '100%': {
    label: 'True 100% Completion',
    shortLabel: 'True 100%',
    description:
      'Everything in Platinum plus all 54 Pixel Remaster magic spells, all 24 Strago Lores (including missable Force Field), and all 8 Mog Dances (including Act I-only Water Harmony) for complete 100% progress.',
  },
};

const STEP_CHECK_IDS: readonly string[] = WALKTHROUGH_STEPS.map((step) => step.checkId);
const CHEST_LOCATION_IDS: readonly string[] = CHEST_LOCATIONS.map((loc) => loc.id);
const MISSABLE_CHEST_LOCATION_IDS: readonly string[] = CHEST_LOCATIONS.filter(
  (loc) => loc.missableChestCount > 0 || loc.missableHiddenCount > 0,
).map((loc) => loc.id);
const DRAGON_IDS: readonly string[] = LEGENDARY_DRAGONS.map((d) => d.checkId);
const ESPER_IDS: readonly string[] = ESPERS.map((e) => e.checkId);
const MISSABLE_ESPER_IDS: readonly string[] = ESPERS.filter(
  (e) => e.recovery === 'permanent-missable',
).map((e) => e.checkId);
const CHARACTER_IDS: readonly string[] = PARTY_CHARACTERS.map((c) => c.checkId);
const MISSABLE_CHARACTER_IDS: readonly string[] = PARTY_CHARACTERS.filter(
  (c) => c.recovery === 'permanent-missable' || c.recovery === 'wob-cutoff',
).map((c) => c.checkId);
const TOOL_IDS: readonly string[] = TOOLS.map((t) => t.id);
const LORE_IDS: readonly string[] = LORES.map((l) => l.id);
const MISSABLE_LORE_IDS: readonly string[] = LORES.filter(
  (l) => l.recovery === 'permanent-missable',
).map((l) => l.id);
const DANCE_IDS: readonly string[] = DANCES.map((d) => d.id);
const MISSABLE_DANCE_IDS: readonly string[] = DANCES.filter(
  (d) => d.recovery === 'permanent-missable',
).map((d) => d.id);
const SPELL_IDS: readonly string[] = MAGIC_SPELLS.map((s) => s.id);
const BESTIARY_IDS: readonly string[] = BESTIARY_SUMMARY_ROWS.map(([, id]) => id);
const MISSABLE_BESTIARY_IDS: readonly string[] = BESTIARY_SUMMARY_ROWS.filter(
  ([, , , isMissable]) => isMissable,
).map(([, id]) => id);
const ACHIEVEMENT_CHECK_IDS: readonly string[] = ACHIEVEMENTS.map((a) => a.checkId);

// Deduplicate shared pickup IDs (e.g. dragon-* pickups already tracked in DRAGON_IDS)
const SHARED_CANONICAL_SET: ReadonlySet<string> = new Set([
  ...DRAGON_IDS,
  ...ESPER_IDS,
  ...CHARACTER_IDS,
  ...TOOL_IDS,
  ...LORE_IDS,
  ...DANCE_IDS,
  ...CHEST_LOCATION_IDS,
  ...BESTIARY_IDS,
  ...ACHIEVEMENT_CHECK_IDS,
]);

const ALL_PICKUP_IDS: readonly string[] = WALKTHROUGH_STEPS.flatMap((step) =>
  step.pickupChecks.map((p) => p.id),
);
const UNIQUE_PICKUP_IDS: readonly string[] = ALL_PICKUP_IDS.filter(
  (id) => !SHARED_CANONICAL_SET.has(id),
);
const STORY_PICKUP_IDS: readonly string[] = WALKTHROUGH_STEPS.flatMap((step) =>
  step.pickupChecks
    .filter((p) => p.recovery === 'permanent-missable' || p.recovery === 'wob-cutoff')
    .map((p) => p.id),
);
const PERMANENT_PONR_CHECK_IDS: readonly string[] = WALKTHROUGH_STEPS.flatMap((step) =>
  step.gate?.isPermanentPonr ? step.gate.requiredCheckIds : [],
);

export const ALL_PROGRESS_IDS: readonly string[] = [
  ...STEP_CHECK_IDS,
  ...UNIQUE_PICKUP_IDS,
  ...CHEST_LOCATION_IDS,
  ...DRAGON_IDS,
  ...ESPER_IDS,
  ...CHARACTER_IDS,
  ...TOOL_IDS,
  ...LORE_IDS,
  ...DANCE_IDS,
  ...BESTIARY_IDS,
  ...ACHIEVEMENT_CHECK_IDS,
  ...SPELL_IDS,
];

export const PROGRESS_ID_SET: ReadonlySet<string> = new Set(ALL_PROGRESS_IDS);
export const TOTAL_TRACKABLES: number = ALL_PROGRESS_IDS.length;

const safeLabelEntries: [string, string][] = [];
const spoilerLabelEntries: [string, string][] = [];

for (const step of WALKTHROUGH_STEPS) {
  safeLabelEntries.push([step.checkId, `Step ${step.order}: ${step.title}`]);
  if (step.spoilerTitle) {
    spoilerLabelEntries.push([step.checkId, `Step ${step.order}: ${step.spoilerTitle}`]);
  }
  for (const pickup of step.pickupChecks) {
    if (!SHARED_CANONICAL_SET.has(pickup.id)) {
      safeLabelEntries.push([pickup.id, pickup.label]);
      if (pickup.spoilerLabel) {
        spoilerLabelEntries.push([pickup.id, pickup.spoilerLabel]);
      }
    }
  }
}

for (const loc of CHEST_LOCATIONS) {
  const parts: string[] = [];
  if (loc.chestCount > 0) parts.push(`${loc.chestCount} chests`);
  if (loc.hiddenItemCount > 0) parts.push(`${loc.hiddenItemCount} hidden`);
  const missBits: string[] = [];
  if (loc.missableChestCount > 0) missBits.push(`${loc.missableChestCount} missable chests`);
  if (loc.missableHiddenCount > 0) missBits.push(`${loc.missableHiddenCount} missable hidden`);
  const missTag = missBits.length > 0 ? ` · ${missBits.join(', ')}` : '';
  const suffix = ` (${parts.join(', ')}${missTag})`;
  safeLabelEntries.push([loc.id, `${loc.name}${suffix}`]);
  if (loc.spoilerName) {
    spoilerLabelEntries.push([loc.id, `${loc.spoilerName}${suffix}`]);
  }
}

for (const dragon of LEGENDARY_DRAGONS) {
  safeLabelEntries.push([
    dragon.checkId,
    `Dragon #${dragon.order}: ${dragon.name} (${dragon.location} · ${dragon.reward})`,
  ]);
  if (dragon.spoilerLocation) {
    spoilerLabelEntries.push([
      dragon.checkId,
      `Dragon #${dragon.order}: ${dragon.name} (${dragon.spoilerLocation} · ${dragon.reward})`,
    ]);
  }
}

for (const esper of ESPERS) {
  safeLabelEntries.push([esper.checkId, `${esper.name} Esper (${esper.statBonusPr})`]);
  if (esper.spoilerName) {
    spoilerLabelEntries.push([esper.checkId, `${esper.spoilerName} Esper (${esper.statBonusPr})`]);
  }
}

for (const ch of PARTY_CHARACTERS) {
  safeLabelEntries.push([ch.checkId, `${ch.name} (${ch.uniqueCommand})`]);
  if (ch.spoilerName) {
    spoilerLabelEntries.push([ch.checkId, `${ch.spoilerName} (${ch.uniqueCommand})`]);
  }
}

for (const tool of TOOLS) {
  safeLabelEntries.push([tool.id, `${tool.name} (Edgar Tool)`]);
}

for (const lore of LORES) {
  safeLabelEntries.push([lore.id, `${lore.name} (Lore · ${lore.mp} MP)`]);
}

for (const dance of DANCES) {
  safeLabelEntries.push([dance.id, `${dance.name} (Mog Dance)`]);
}

for (const [no, id, name] of BESTIARY_SUMMARY_ROWS) {
  safeLabelEntries.push([id, `#${no} ${name}`]);
  const spoilerName = BESTIARY_SPOILER_NAMES[id];
  if (spoilerName) {
    spoilerLabelEntries.push([id, `#${no} ${spoilerName}`]);
  }
}

for (const ach of ACHIEVEMENTS) {
  safeLabelEntries.push([ach.checkId, `${ach.name} (${ach.psGrade})`]);
  if (ach.spoilerName) {
    spoilerLabelEntries.push([ach.checkId, `${ach.spoilerName} (${ach.psGrade})`]);
  }
}

const CAT_LABELS = {
  white: 'White',
  black: 'Black',
  grey: 'Grey',
} as const;

for (const spell of MAGIC_SPELLS) {
  safeLabelEntries.push([
    spell.id,
    `${spell.name} (${CAT_LABELS[spell.category]} · ${spell.mp} MP)`,
  ]);
}

export const PROGRESS_LABEL_BY_ID: Readonly<Record<string, string>> =
  Object.fromEntries(safeLabelEntries);

const SPOILER_LABEL_BY_ID: Readonly<Record<string, string>> =
  Object.fromEntries(spoilerLabelEntries);

export function getProgressLabel(id: string, spoilerSafe: boolean): string {
  if (!spoilerSafe && SPOILER_LABEL_BY_ID[id]) {
    return SPOILER_LABEL_BY_ID[id];
  }
  return PROGRESS_LABEL_BY_ID[id] ?? id;
}

// Story / Casual · Zero Missables ALWAYS includes EVERY permanent missable & PONR check!
const STORY_IDS: readonly string[] = Array.from(
  new Set([
    ...STEP_CHECK_IDS,
    ...STORY_PICKUP_IDS,
    ...MISSABLE_CHEST_LOCATION_IDS,
    ...MISSABLE_ESPER_IDS,
    ...MISSABLE_CHARACTER_IDS,
    ...MISSABLE_LORE_IDS,
    ...MISSABLE_DANCE_IDS,
    ...MISSABLE_BESTIARY_IDS,
    ...PERMANENT_PONR_CHECK_IDS,
  ]),
);

const PLATINUM_IDS: readonly string[] = Array.from(
  new Set([
    ...STEP_CHECK_IDS,
    ...ALL_PICKUP_IDS,
    ...CHEST_LOCATION_IDS,
    ...DRAGON_IDS,
    ...ESPER_IDS,
    ...CHARACTER_IDS,
    ...TOOL_IDS,
    ...MISSABLE_LORE_IDS,
    ...MISSABLE_DANCE_IDS,
    ...BESTIARY_IDS,
    ...ACHIEVEMENT_CHECK_IDS,
  ]),
);

// 1:1 Hub Parity: TRUE_100_IDS equals ALL_PROGRESS_IDS cleanly!
const TRUE_100_IDS: readonly string[] = ALL_PROGRESS_IDS;

const PLAYSTYLE_SETS: Record<PlaystyleMode, ReadonlySet<string>> = {
  story: new Set(STORY_IDS),
  platinum: new Set(PLATINUM_IDS),
  '100%': new Set(TRUE_100_IDS),
};

export function getPlaystyleIds(mode: PlaystyleMode): readonly string[] {
  if (mode === 'story') return STORY_IDS;
  if (mode === 'platinum') return PLATINUM_IDS;
  return TRUE_100_IDS;
}

export function getPlaystyleSummary(
  mode: PlaystyleMode,
  checked: Record<string, boolean>,
): PlaystyleSummary {
  const ids = getPlaystyleIds(mode);
  let done = 0;
  for (const id of ids) {
    if (checked[id] === true) done += 1;
  }
  const total = ids.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const meta = PLAYSTYLE_META[mode];
  return {
    mode,
    label: meta.label,
    description: meta.description,
    done,
    total,
    percent,
  };
}

export interface GateEvaluation {
  remainingIds: string[];
  completedIds: string[];
  totalCount: number;
  isSafe: boolean;
  enforced: boolean;
}

/**
 * Single production `evaluateGate` shared across WalkthroughView, OperaHubView & tests.
 * - Permanent PONR gates (`isPermanentPonr` or `recovery === 'permanent-missable'`) enforce ALL
 *   deduplicated `requiredCheckIds` across EVERY playstyle (including Story / Zero Missables).
 * - Deduplicates via `seen` and checks strict `checked[id] === true`.
 */
export function evaluateGate(
  gate: PreCutoffGate | undefined | null,
  mode: PlaystyleMode,
  checked: Readonly<Record<string, boolean>>,
): GateEvaluation {
  if (!gate || gate.requiredCheckIds.length === 0) {
    return {
      remainingIds: [],
      completedIds: [],
      totalCount: 0,
      isSafe: true,
      enforced: false,
    };
  }

  const relevantIds =
    mode === '100%' || gate.isPermanentPonr || gate.recovery === 'permanent-missable'
      ? gate.requiredCheckIds
      : gate.requiredCheckIds.filter((id) => PLAYSTYLE_SETS[mode].has(id));

  if (relevantIds.length === 0) {
    return {
      remainingIds: [],
      completedIds: [],
      totalCount: 0,
      isSafe: true,
      enforced: false,
    };
  }

  const seen = new Set<string>();
  const completedIds: string[] = [];
  const remainingIds: string[] = [];

  for (const id of relevantIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    if (checked[id] === true) {
      completedIds.push(id);
    } else {
      remainingIds.push(id);
    }
  }

  const totalCount = completedIds.length + remainingIds.length;
  return {
    remainingIds,
    completedIds,
    totalCount,
    isSafe: remainingIds.length === 0,
    enforced: totalCount > 0,
  };
}
