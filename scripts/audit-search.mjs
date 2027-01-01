import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function loadTsModule(relPath) {
  const result = await esbuild.build({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const [searchMod, walkthroughMod, achMod] = await Promise.all([
  loadTsModule('src/lib/search.ts'),
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/achievementsAndEditions.ts'),
]);

const { SEARCH_DOCUMENTS, searchGuide } = searchMod;
const { WALKTHROUGH_STEPS } = walkthroughMod;
const { ACHIEVEMENTS } = achMod;

// 1. ALL 12 SearchDocument kinds populated & zero duplicate document IDs
const kinds = new Set(SEARCH_DOCUMENTS.map((d) => d.kind));
assert.deepEqual(
  [...kinds].sort(),
  [
    'ability',
    'achievement',
    'bestiary',
    'character',
    'chest',
    'coliseum',
    'esper',
    'gba-bonus',
    'item',
    'shop',
    'spell',
    'walkthrough',
  ],
  'SEARCH_DOCUMENTS must span ALL 12 SearchDocument kinds',
);

const seenIds = new Set();
for (const doc of SEARCH_DOCUMENTS) {
  assert.ok(doc.id && !seenIds.has(doc.id), `Duplicate or empty search doc id: ${doc.id}`);
  seenIds.add(doc.id);
  assert.ok(doc.title.trim().length > 0, `Empty title on ${doc.id}`);
  assert.ok(doc.subtitle.trim().length > 0, `Empty subtitle on ${doc.id}`);
  assert.ok(doc.keywords.trim().length > 0, `Empty keywords on ${doc.id}`);
  assert.ok(doc.anchorId && doc.anchorId.trim().length > 0, `Missing anchorId on ${doc.id}`);
}

// 2. ZERO protected spoiler leaks in spoilerSafe=true search fields AND walkthrough safe prose
const PROTECTED_SPOILER_TERMS = [
  'World of Ruin',
  "Kefka's Tower",
  'Warring Triad',
  'Gogo',
  'Umaro',
  'Shadow dies',
  "Shadow's death",
  'kills Shadow',
  'Celes cliff',
  "Celes's cliff",
  'Cid dies',
  "Paladin's Shield",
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
];

for (const doc of SEARCH_DOCUMENTS) {
  const safeCombined = `${doc.title} ${doc.subtitle} ${doc.keywords}`.toLowerCase();
  for (const term of PROTECTED_SPOILER_TERMS) {
    const re = new RegExp(`\\b${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    assert.ok(
      !re.test(safeCombined),
      `SPOILER LEAK in SEARCH_DOCUMENTS safe text '${doc.id}': found '${term}'`,
    );
  }
}

for (const step of WALKTHROUGH_STEPS) {
  const safeProse = [
    step.actTitle,
    step.title,
    step.location,
    step.summary,
    step.editionNote ?? '',
    ...step.directions,
    ...step.pickupChecks.map((p) => `${p.label} ${p.location} ${p.note ?? ''}`),
    ...(step.bossCards ?? []).map((b) => `${b.name} ${b.tactics} ${b.stealDropWarning}`),
    step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
  ].join(' ');

  for (const term of PROTECTED_SPOILER_TERMS) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    assert.ok(
      !re.test(safeProse),
      `SPOILER LEAK in walkthrough safe prose '${step.id}': found '${term}'`,
    );
  }
}

// Verify raw ACHIEVEMENTS safe prose never leaks protected spoiler terms
for (const ach of ACHIEVEMENTS) {
  const safeAchProse = `${ach.name} ${ach.description} ${ach.howToUnlock}`;
  for (const term of PROTECTED_SPOILER_TERMS) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    assert.ok(
      !re.test(safeAchProse),
      `SPOILER LEAK in ACHIEVEMENTS safe text '${ach.id}': found '${term}'`,
    );
  }
}

// 3. Every protected spoiler query MUST return 0 hits when spoilerSafe=true and >= 1 hit when spoilerSafe=false
for (const secretQuery of [
  'World of Ruin',
  "Kefka's Tower",
  'Warring Triad',
  'Gogo',
  'Umaro',
  'Shadow dies',
  'Celes cliff',
  'Cid dies',
  "Paladin's Shield",
  'Lightbringer',
  'Statue of the Gods',
  'Kaiser Dragon',
  'Omega Weapon',
  'Deathgaze',
]) {
  const safeHits = searchGuide(secretQuery, true);
  assert.equal(
    safeHits.length,
    0,
    `Expected 0 results for '${secretQuery}' in spoilerSafe=true, got ${safeHits.length} (${safeHits[0]?.id ?? ''})`,
  );
  const fullHits = searchGuide(secretQuery, false);
  assert.ok(
    fullHits.length > 0,
    `Expected >= 1 result for '${secretQuery}' in spoilerSafe=false, got 0`,
  );
}

// Verify exact title swapping between spoilerSafe=true and spoilerSafe=false
const safeFinal = searchGuide('Final God', true).find((d) => d.anchorId === 'bestiary-346');
assert.ok(safeFinal && safeFinal.title === '#346 Final God');
const fullFinal = searchGuide('Kefka', false).find((d) => d.anchorId === 'bestiary-346');
assert.ok(fullFinal && fullFinal.title === '#346 Kefka (Final)');

const safeLightbringer = searchGuide('Coliseum Ultimate Sword', true).find((d) => d.anchorId === 'item-wep-lightbringer');
assert.ok(safeLightbringer && safeLightbringer.title === 'Coliseum Ultimate Sword');
const fullLightbringer = searchGuide('Lightbringer', false).find((d) => d.anchorId === 'item-wep-lightbringer');
assert.ok(fullLightbringer && fullLightbringer.title === 'Lightbringer');

const safePaladin = searchGuide('Uncursed Ultimate Shield', true).find((d) => d.anchorId === 'item-arm-paladins-shield');
assert.ok(safePaladin && safePaladin.title === 'Uncursed Ultimate Shield');
const fullPaladin = searchGuide("Paladin's Shield", false).find((d) => d.anchorId === 'item-arm-paladins-shield');
assert.ok(fullPaladin && fullPaladin.title === "Paladin's Shield");

// 4. Empty & whitespace queries return curated quick jumps respecting spoilerSafe & limit
const safeQuick = searchGuide('', true, 24);
const wsQuick = searchGuide('   ', true, 24);
assert.ok(safeQuick.length >= 12 && safeQuick.length <= 24);
assert.deepEqual(wsQuick, safeQuick);
assert.equal(searchGuide('', true, 6).length, 6);

// 5. High-recall 35+ player queries across ALL 11 kinds under spoilerSafe=true + spoiler-off ultimate queries
const REQUIRED_SAFE_RECALL = [
  ['Phantom Rush', 'blitz-phantom-rush'],
  ['Meteor Strike', 'blitz-meteor-strike'],
  ['Tempest', 'bushido-tempest'],
  ['Chainsaw', 'tool-chainsaw'],
  ['Air Anchor', 'tool-air-anchor'],
  ['Force Field', 'lore-force-field'],
  ['Grand Delta', 'lore-grand-delta'],
  ['Mighty Guard', 'lore-mighty-guard'],
  ['Water Harmony', 'dance-water-harmony'],
  ['Snowman Rondo', 'dance-snowman-rondo'],
  ["Joker's Death", 'sub-ability-slots-rages'],
  ['Rafflesia', 'sub-ability-slots-rages'],
  ['Doberman', 'sub-ability-slots-rages'],
  ['Cursed Shield', 'item-arm-cursed-shield'],
  ['Cursed Shield 256', 'cursed-shield'],
  ['Imperial Banquet 93', 'banquet-guide'],
  ['Cid Fish', 'cid-fish'],
  ["Master's Scroll", 'item-rel-masters-scroll'],
  ['Celestriad', 'item-rel-celestriad'],
  ['Soul of Thamasa', 'item-rel-soul-of-thamasa'],
  ['Miracle Shoes', 'item-rel-miracle-shoes'],
  ['Miracle Shoes Coliseum', 'col-05-miracle-shoes'],
  ['Ultima Weapon', 'item-wep-ultima-weapon'],
  ['Valiant Knife', 'item-wep-valiant-knife'],
  ['Fixed Dice', 'item-wep-fixed-dice'],
  ["Molulu's Charm", 'item-rel-molulus-charm'],
  ["Mololu's Charm", 'item-rel-molulus-charm'],
  ['Wait for Shadow', 'step-14-air-force-floating-continent'],
  ['Imperial Banquet', 'step-11-imperial-banquet'],
  ['Crumbling House', 'loc-crumbling-house'],
  ['Raiden', 'esper-raiden'],
  ['Crusader', 'esper-crusader'],
  ['Ifrit', 'esper-ifrit'],
  ['Ultima', 'spell-black-ultima'],
  ['Quick', 'spell-grey-quick'],
  ['Thamasa', 'shop-wob-thamasa'],
  ['Terra', 'char-terra'],
  ['Shadow', 'char-shadow'],
  ['Eight Legendary Dragons', 'eight-dragons'],
  ['Red Dragon', 'dragon-red'],
  ['Chest Upgrade', 'chest-upgrades'],
  ['Coliseum', 'coliseum-trades'],
  ['Naude', 'bestiary-113'],
  ['Zone Eater', 'bestiary-195'],
  ['Siegfried', 'bestiary-238'],
  ['Missable Bestiary', 'missable-bestiary'],
  ['Missable Chests', 'missable-chests'],
  ['Master Gambler', 'ach-master-gambler'],
  ['Field Research- Professional', 'ach-field-research-professional'],
];

for (const [query, expectedAnchor] of REQUIRED_SAFE_RECALL) {
  const hits = searchGuide(query, true, 30);
  assert.ok(
    hits.some((h) => h.anchorId === expectedAnchor),
    `Player query '${query}' (spoilerSafe=true) failed to recall anchor '${expectedAnchor}'`,
  );
}

const REQUIRED_FULL_RECALL = [
  ['Lightbringer', 'item-wep-lightbringer'],
  ["Paladin's Shield", 'item-arm-paladins-shield'],
  ['Gogo', 'char-gogo'],
  ['Umaro', 'char-umaro'],
  ['Deathgaze', 'bestiary-318'],
  ['Statue of the Gods', 'bestiary-337'],
  ["Kefka's Tower", 'step-24-final-tower'],
  ['Kaiser Dragon', 'delta-bonus-superbosses'],
  ['Omega Weapon', 'delta-bonus-superbosses'],
];

for (const [query, expectedAnchor] of REQUIRED_FULL_RECALL) {
  const hits = searchGuide(query, false, 30);
  assert.ok(
    hits.some((h) => h.anchorId === expectedAnchor),
    `Player query '${query}' (spoilerSafe=false) failed to recall anchor '${expectedAnchor}'`,
  );
}

// Verify GBA Advance bonus high-recall & spoiler toggles
for (const [q, expectedAnchor] of [
  ['Leviathan', 'esper-leviathan'],
  ['Gilgamesh', 'esper-gilgamesh'],
  ['Diabolos', 'esper-diabolos'],
  ['Apocalypse', 'gear-apocalypse'],
  ['Dueling Mask', 'gear-dueling-mask'],
  ['Soul Shrine', 'soul-shrine-overview'],
  ['Glutturn', 'glutturn-green'],
  ['Master’s Crown', 'soul-shrine-overview'],
]) {
  const hit = searchGuide(q, true).find((d) => d.anchorId === expectedAnchor);
  assert.ok(hit, `Missing GBA bonus safe search hit for '${q}' -> '${expectedAnchor}'`);
}

const fullKaiser = searchGuide('Kaiser Dragon', false).find((d) => d.anchorId === 'boss-sanctum-dragon');
assert.ok(fullKaiser && fullKaiser.title.includes('Kaiser Dragon'), 'Missing Kaiser Dragon in spoilerSafe=false');
const fullOmega = searchGuide('Omega Weapon', false).find((d) => d.anchorId === 'boss-sanctum-rematch');
assert.ok(fullOmega && fullOmega.title.includes('Omega Weapon'), 'Missing Omega Weapon in spoilerSafe=false');

console.log(
  `[audit-search] PASS — ${SEARCH_DOCUMENTS.length} indexed documents across all 12 kinds, zero spoiler leaks in spoilerSafe=true, ${REQUIRED_SAFE_RECALL.length + 8} safe queries + ${REQUIRED_FULL_RECALL.length + 2} full-spoiler queries & 16 spoiler toggles verified.`,
);
