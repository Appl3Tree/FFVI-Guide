import assert from 'node:assert/strict';
import fs from 'node:fs';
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

const [
  walkthroughMod,
  bestiaryMod,
  bestiaryMetaMod,
  itemsMod,
  ragesMod,
  espersMod,
  partyMod,
  chestsMod,
  achMod,
  progressMod,
  gbaBonusMod,
  gbaBonusMetaMod,
  gbaBonusStorageMod,
] = await Promise.all([
  loadTsModule('src/data/walkthrough.ts'),
  loadTsModule('src/data/bestiary.ts'),
  loadTsModule('src/data/bestiaryMeta.ts'),
  loadTsModule('src/data/itemsEncyclopedia.ts'),
  loadTsModule('src/data/ragesEncyclopedia.ts'),
  loadTsModule('src/data/espersMagicShops.ts'),
  loadTsModule('src/data/partyAndAbilities.ts'),
  loadTsModule('src/data/chestsDragonsColiseum.ts'),
  loadTsModule('src/data/achievementsAndEditions.ts'),
  loadTsModule('src/data/progressIds.ts'),
  loadTsModule('src/data/gbaBonus.ts'),
  loadTsModule('src/data/gbaBonusMeta.ts'),
  loadTsModule('src/lib/gbaBonusStorage.ts'),
]);

const {
  WALKTHROUGH_STEPS,
  WALKTHROUGH_BY_ID,
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  TOTAL_MISSABLE_HIDDEN,
} = walkthroughMod;
const { BESTIARY, BESTIARY_BY_NO, MISSABLE_BESTIARY_COUNT, NON_VELDT_KILL_ON_SIGHT } = bestiaryMod;
const { BESTIARY_COUNT, BESTIARY_SUMMARY_ROWS, BESTIARY_SPOILER_NAMES } = bestiaryMetaMod;
const { ITEMS_ENCYCLOPEDIA, ITEMS_BY_ID } = itemsMod;
const {
  RAGES_ENCYCLOPEDIA,
  RAGES_BY_ID,
  RAGES_NON_BESTIARY_COUNT,
  RAGES_STARTING_COUNT,
  RAGES_META_TOP20_COUNT,
  RAGES_MISSABLE_COUNT,
} = ragesMod;
const { ESPERS, ESPER_BY_ID, MAGIC_SPELLS, SPELL_BY_ID, TOWN_SHOPS, TOWN_SHOP_BY_ID } = espersMod;
const {
  PARTY_CHARACTERS,
  CHARACTER_BY_ID,
  BLITZES,
  BUSHIDOS,
  TOOLS,
  LORES,
  DANCES,
  SLOT_OUTCOMES,
  TOP_RAGES,
} = partyMod;
const {
  CHEST_LOCATIONS,
  CHEST_LOCATION_BY_ID,
  CHEST_UPGRADE_TRAPS,
  LEGENDARY_DRAGONS,
  COLISEUM_TRADES,
  BANQUET_SCORE_GUIDE,
  CID_FISH_GUIDE,
  CURSED_SHIELD_GUIDE,
} = chestsMod;
const { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, EDITION_DELTAS } = achMod;
const {
  ALL_PROGRESS_IDS,
  PROGRESS_ID_SET,
  PROGRESS_LABEL_BY_ID,
  TOTAL_TRACKABLES,
  getProgressLabel,
  getPlaystyleIds,
} = progressMod;

const SAFE_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;

// 0. Cold-Load Hygiene: progressIds.ts & search.ts MUST NEVER statically import bestiary.ts or itemsEncyclopedia.ts
for (const relFile of ['src/data/progressIds.ts', 'src/lib/search.ts']) {
  const src = fs.readFileSync(path.join(root, relFile), 'utf8');
  assert.ok(
    !/from\s+['"][^'"]*\/bestiary(?:\.ts)?['"]/.test(src) &&
      !/from\s+['"]\.\/bestiary(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import bestiary.ts (use bestiaryMeta.ts)!`,
  );
  assert.ok(
    !/from\s+['"][^'"]*itemsEncyclopedia(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import itemsEncyclopedia.ts!`,
  );
  assert.ok(
    !/from\s+['"][^'"]*ragesEncyclopedia(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import ragesEncyclopedia.ts!`,
  );
}
for (const relFile of [
  'src/data/progressIds.ts',
  'src/lib/search.ts',
  'src/data/gbaBonusMeta.ts',
  'src/components/ui/CommandPalette.tsx',
  'src/App.tsx',
  'src/components/views/OperaHubView.tsx',
]) {
  const src = fs.readFileSync(path.join(root, relFile), 'utf8');
  assert.ok(
    !/(?:from|import\s*\()\s*['"][^'"]*gbaBonus(?:\.ts)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import gbaBonus.ts (use gbaBonusMeta.ts)!`,
  );
  assert.ok(
    !/from\s+['"][^'"]*GbaBonusView(?:\.tsx)?['"]/.test(src),
    `Cold-load violation: ${relFile} must NOT statically import GbaBonusView.tsx!`,
  );
}

// 1. Bestiary: EXACT 346 sequential entries (#001-#346), 262 normal + 84 bosses,
//    EXACT 103 missables, EXACT 4 non-Veldt kill-on-sight, 1:1 bestiaryMeta parity
assert.equal(BESTIARY.length, 346, `Expected 346 bestiary entries, got ${BESTIARY.length}`);
assert.equal(BESTIARY_COUNT, 346, `Expected BESTIARY_COUNT=346, got ${BESTIARY_COUNT}`);
assert.equal(
  BESTIARY_SUMMARY_ROWS.length,
  BESTIARY.length,
  `BESTIARY_SUMMARY_ROWS length (${BESTIARY_SUMMARY_ROWS.length}) != BESTIARY.length`,
);
assert.equal(MISSABLE_BESTIARY_COUNT, 103);
assert.equal(
  BESTIARY.filter((e) => e.isMissable).length,
  103,
  `Expected EXACT 103 missable bestiary entries, got ${BESTIARY.filter((e) => e.isMissable).length}`,
);

const nonVeldtEntries = BESTIARY.filter((e) => e.isNonVeldtKillOnSight);
assert.deepEqual(
  nonVeldtEntries.map((e) => e.no),
  ['047', '048', '093', '113'],
  'EXACT 4 non-Veldt kill-on-sight entries must be #047, #048, #093, #113',
);
assert.deepEqual(
  NON_VELDT_KILL_ON_SIGHT.map((e) => e.no),
  ['047', '048', '093', '113'],
  'NON_VELDT_KILL_ON_SIGHT must list exact 4 entries #047, #048, #093, #113',
);

const STATUS_ONLY_RE =
  /\b(KO|Silence|Sleep|Darkness|Petrify|Confuse|Imp|Berserk|Slow|Stop|Zombie|Doom)\b/;
const ELEMENT_ONLY_RE = /\b(Fire|Ice|Lightning|Earth|Water|Holy|Wind)\b/;
const FORBIDDEN_LOCATION_SPOILER_RE =
  /\b(World of Ruin|Kefka's Tower|Warring Triad|Gogo|Umaro|Paladin's Shield|Lightbringer|Statue of the Gods|Kaiser Dragon|Omega Weapon|Deathgaze)\b/i;
const GLUED_LOCATION_RE = /([a-z][A-Z]|%|\s{2,})/;

let normalCount = 0;
let bossCount = 0;

for (let i = 0; i < 346; i += 1) {
  const expectedNo = String(i + 1).padStart(3, '0');
  const entry = BESTIARY[i];
  const [metaNo, metaId, metaName, metaMissable, metaNonVeldt] = BESTIARY_SUMMARY_ROWS[i];

  assert.equal(entry.no, expectedNo, `Bestiary index ${i} expected #${expectedNo}, got #${entry.no}`);
  assert.equal(entry.id, `bestiary-${expectedNo}`, `Bestiary #${expectedNo} id mismatch`);
  assert.equal(BESTIARY_BY_NO[expectedNo], entry, `BESTIARY_BY_NO missing #${expectedNo}`);

  // 1:1 bestiaryMeta parity
  assert.equal(metaNo, entry.no);
  assert.equal(metaId, entry.id);
  assert.equal(metaName, entry.name);
  assert.equal(metaMissable, Boolean(entry.isMissable));
  assert.equal(metaNonVeldt, Boolean(entry.isNonVeldtKillOnSight));
  if (entry.spoilerName) {
    assert.equal(BESTIARY_SPOILER_NAMES[entry.id], entry.spoilerName);
  }

  for (const field of ['level', 'exp', 'gil']) {
    assert.ok(
      typeof entry[field] === 'number' && Number.isInteger(entry[field]) && entry[field] >= 0,
      `Bestiary #${expectedNo} invalid integer ${field}: ${entry[field]}`,
    );
  }
  for (const field of ['name', 'hp', 'locations', 'weaknesses', 'elementalResistances', 'statusVulnerabilities', 'notes']) {
    assert.ok(
      typeof entry[field] === 'string' && entry[field].trim().length > 0,
      `Bestiary #${expectedNo} missing non-empty ${field}`,
    );
  }
  assert.ok(
    !STATUS_ONLY_RE.test(entry.elementalResistances),
    `Bestiary #${expectedNo} conflates status into elementalResistances: '${entry.elementalResistances}'`,
  );
  assert.ok(
    !ELEMENT_ONLY_RE.test(entry.statusVulnerabilities),
    `Bestiary #${expectedNo} conflates element into statusVulnerabilities: '${entry.statusVulnerabilities}'`,
  );
  assert.ok(
    !FORBIDDEN_LOCATION_SPOILER_RE.test(entry.locations),
    `Bestiary #${expectedNo} leaks spoiler in locations: '${entry.locations}'`,
  );
  assert.ok(
    !GLUED_LOCATION_RE.test(entry.locations),
    `Bestiary #${expectedNo} has glued/malformed location tokens: '${entry.locations}'`,
  );

  if (i + 1 >= 263) {
    assert.equal(entry.isBoss, true, `Bestiary #${expectedNo} must have isBoss: true`);
    bossCount += 1;
  } else {
    assert.ok(!entry.isBoss, `Normal enemy #${expectedNo} must not have isBoss: true`);
    normalCount += 1;
  }

  if (entry.isMissable) {
    assert.ok(
      typeof entry.missableCutoff === 'string' && entry.missableCutoff.trim().length > 0,
      `Missable #${expectedNo} missing missableCutoff`,
    );
  }
}

assert.equal(normalCount, 262, `Expected 262 normal enemies, got ${normalCount}`);
assert.equal(bossCount, 84, `Expected 84 bosses (#263-#346), got ${bossCount}`);
assert.equal(BESTIARY_BY_NO['001'].name, 'Guard');
assert.equal(BESTIARY_BY_NO['318'].spoilerName, 'Deathgaze');
assert.equal(BESTIARY_BY_NO['337'].spoilerName, 'Statue of the Gods A');
assert.equal(BESTIARY_BY_NO['345'].spoilerName, 'Statue of the Gods I');
assert.equal(BESTIARY_BY_NO['346'].spoilerName, 'Kefka (Final)');
assert.ok(BESTIARY_BY_NO['195'].notes.toLowerCase().includes('inhale'), '#195 Zone Eater must document kill-1-then-inhale rule');
assert.ok(BESTIARY_BY_NO['238'].notes.toLowerCase().includes('megalixir'), '#238 Coliseum Siegfried must document Megalixir kill rule');

// 2. Items Encyclopedia: comprehensive PR catalog, 100% bidirectional droppedByNos, ZERO GBA-only items
assert.ok(ITEMS_ENCYCLOPEDIA.length >= 250, `Expected >= 250 PR items, got ${ITEMS_ENCYCLOPEDIA.length}`);
const seenItemIds = new Set();
const itemByCanonicalName = new Map();

for (const item of ITEMS_ENCYCLOPEDIA) {
  assert.ok(SAFE_KEY_PATTERN.test(item.id), `Invalid item id: ${item.id}`);
  assert.ok(!seenItemIds.has(item.id), `Duplicate item id: ${item.id}`);
  seenItemIds.add(item.id);
  assert.equal(ITEMS_BY_ID[item.id], item);
  assert.ok(
    !/Bonuses|[a-z]\.[A-Z]{2,4}\s*\+/.test(`${item.stats} ${item.effect}`),
    `Glued stat string in item ${item.id}: '${item.stats}' / '${item.effect}'`,
  );
  const canonName = item.spoilerName ?? item.name;
  assert.ok(!itemByCanonicalName.has(canonName), `Duplicate item name: ${canonName}`);
  itemByCanonicalName.set(canonName, item);
  if (item.spoilerName) {
    itemByCanonicalName.set(item.name, item);
  }

  const seenNos = new Set();
  for (const no of item.droppedByNos) {
    assert.ok(!seenNos.has(no), `Item ${item.id} duplicate droppedByNos '${no}'`);
    seenNos.add(no);
    const enemy = BESTIARY_BY_NO[no];
    assert.ok(enemy, `Item '${canonName}' references unknown bestiary #${no}`);
    assert.ok(
      enemy.drops.some((dr) => dr.item === canonName || dr.item === item.name),
      `Bidirectional mismatch: Item '${canonName}' lists #${no} (${enemy.name}), but #${no}.drops lacks '${canonName}'`,
    );
  }
}

for (const enemy of BESTIARY) {
  for (const drop of enemy.drops) {
    const enc = itemByCanonicalName.get(drop.item);
    assert.ok(enc, `Bestiary #${enemy.no} (${enemy.name}) drop '${drop.item}' missing from ITEMS_ENCYCLOPEDIA`);
    assert.ok(
      enc.droppedByNos.includes(enemy.no),
      `Reverse bidirectional mismatch: #${enemy.no} drops '${drop.item}', but item.droppedByNos omits '${enemy.no}'`,
    );
  }
}

// Verify battle-usable rods/weapons tagged & ZERO FF6 GBA-only items leaked!
const battleUsable = ITEMS_ENCYCLOPEDIA.filter((it) => Boolean(it.battleCastSpell));
assert.ok(battleUsable.length >= 10, `Expected >= 10 battleCastSpell items, got ${battleUsable.length}`);
for (const forbidden of [
  'Apocalypse',
  'Zwill Crossblade',
  'Save the Queen',
  'Longinus',
  'Godhand',
  'Oborozuki',
  'Zanmato',
  'Final Trump',
  'Gungnir',
  'Stardust Rod',
  'Angel Brush',
  'Scorpion Tail',
  'Dueling Mask',
  'Bone Wrist',
  'Excalipoor',
]) {
  assert.ok(!itemByCanonicalName.has(forbidden), `GBA-only item '${forbidden}' must NOT appear in PR ITEMS_ENCYCLOPEDIA!`);
}

// 3. Espers (EXACT 27 PR Espers), Spells (EXACT 54: 9W/24B/21G), Shops (WOB & WOR, all items valid)
assert.equal(ESPERS.length, 27, `Expected 27 PR Espers, got ${ESPERS.length}`);
assert.ok(ESPER_BY_ID['esper-odin'].statBonusPr.includes('Speed +2'), 'PR v1.1.0+ Odin must be Speed +2');
assert.ok(ESPER_BY_ID['esper-raiden'].statBonusPr.includes('Speed +2'), 'PR v1.1.0+ Raiden must be Speed +2');
assert.ok(ESPER_BY_ID['esper-quetzalli'].statBonusPr.includes('Speed +1'), 'PR v1.1.0+ Quetzalli must be Speed +1');
assert.ok(ESPER_BY_ID['esper-alexander'].statBonusPr.includes('Strength +2'), 'PR v1.1.0+ Alexander must be Strength +2');
assert.equal(ESPER_BY_ID['esper-ifrit'].recovery, 'permanent-missable');
assert.equal(ESPER_BY_ID['esper-shiva'].recovery, 'permanent-missable');
assert.equal(ESPER_BY_ID['esper-ragnarok'].recovery, 'permanent-missable');
for (const gbaEsper of ['Leviathan', 'Gilgamesh', 'Cactuar', 'Gigantuar', 'Diabolos']) {
  assert.ok(!ESPERS.some((e) => e.name === gbaEsper), `GBA bonus Esper '${gbaEsper}' must NOT appear in PR ESPERS!`);
}

assert.equal(MAGIC_SPELLS.length, 54, `Expected 54 PR spells, got ${MAGIC_SPELLS.length}`);
assert.equal(MAGIC_SPELLS.filter((s) => s.category === 'white').length, 9);
assert.equal(MAGIC_SPELLS.filter((s) => s.category === 'black').length, 24);
assert.equal(MAGIC_SPELLS.filter((s) => s.category === 'grey').length, 21);
for (const sp of MAGIC_SPELLS) {
  assert.ok(SAFE_KEY_PATTERN.test(sp.id));
  assert.equal(SPELL_BY_ID[sp.id], sp);
}

assert.ok(TOWN_SHOPS.length >= 25, `Expected >= 25 WOB/WOR shop inventories, got ${TOWN_SHOPS.length}`);
assert.ok(TOWN_SHOPS.some((s) => s.edgarDiscount && s.id.includes('figaro')));
assert.ok(TOWN_SHOPS.some((s) => s.edgarDiscount && s.id === 'shop-wor-south-figaro'));
assert.ok(TOWN_SHOPS.some((s) => s.closesAfterWob));
for (const shop of TOWN_SHOPS) {
  assert.equal(TOWN_SHOP_BY_ID[shop.id], shop);
  for (const list of [shop.weapons, shop.armor, shop.relics, shop.items]) {
    for (const entry of list) {
      assert.ok(
        itemByCanonicalName.has(entry.name),
        `Shop '${shop.town}' references unknown item '${entry.name}'`,
      );
    }
  }
}

// 4. Party (14 Characters) & Sub-Abilities (8/8/8/24/8/8/20)
assert.equal(PARTY_CHARACTERS.length, 14, `Expected 14 playable characters, got ${PARTY_CHARACTERS.length}`);
for (const ch of PARTY_CHARACTERS) {
  assert.ok(SAFE_KEY_PATTERN.test(ch.id));
  assert.equal(CHARACTER_BY_ID[ch.id], ch);
}
assert.equal(BLITZES.length, 8);
assert.equal(BUSHIDOS.length, 8);
assert.equal(TOOLS.length, 8);
assert.equal(LORES.length, 24);
const missableLores = LORES.filter((l) => l.recovery === 'permanent-missable').map((l) => l.name);
assert.deepEqual(missableLores, ['Force Field'], 'ONLY Force Field should be permanent-missable among 24 Lores');
assert.equal(DANCES.length, 8);
const missableDances = DANCES.filter((d) => d.recovery === 'permanent-missable').map((d) => d.name);
assert.deepEqual(missableDances, ['Water Harmony'], 'ONLY Water Harmony should be permanent-missable among 8 Dances');
assert.equal(SLOT_OUTCOMES.length, 8);
assert.equal(SLOT_OUTCOMES.filter((s) => s.countsForTrophy).length, 1);
assert.ok(SLOT_OUTCOMES.find((s) => s.countsForTrophy).reels.includes('7 – 7 – 7'));
assert.equal(TOP_RAGES.length, 20);
for (const r of TOP_RAGES) {
  assert.ok(r.bestiaryNo && BESTIARY_BY_NO[r.bestiaryNo], `Top Rage '${r.monster}' unknown bestiaryNo '${r.bestiaryNo}'`);
}

// 4b. Complete 252 Pixel Remaster Gau Rage Encyclopedia
assert.equal(RAGES_ENCYCLOPEDIA.length, 252, `Expected EXACT 252 PR Rages, got ${RAGES_ENCYCLOPEDIA.length}`);
assert.equal(RAGES_NON_BESTIARY_COUNT, 4, `Expected EXACT 4 non-Bestiary Rages, got ${RAGES_NON_BESTIARY_COUNT}`);
assert.equal(RAGES_STARTING_COUNT, 9, `Expected EXACT 9 Starting Rages, got ${RAGES_STARTING_COUNT}`);
assert.equal(RAGES_META_TOP20_COUNT, 20, `Expected EXACT 20 Meta Top-20 Rages, got ${RAGES_META_TOP20_COUNT}`);
assert.equal(RAGES_MISSABLE_COUNT, 114, `Expected EXACT 114 missable Rages, got ${RAGES_MISSABLE_COUNT}`);
assert.deepEqual(
  RAGES_ENCYCLOPEDIA.filter((r) => r.isNonBestiary).map((r) => r.monster),
  ['Doberman', 'Darkside', 'Specter', 'Eukaryote'],
  'Exact 4 non-Bestiary Rages must be Doberman, Darkside, Specter, Eukaryote',
);
const forbiddenRages = new Set(['Death Warden', 'Siegfried', 'Typhon', 'Tonberries']);
const seenRageIds = new Set();
const seenRageNames = new Set();
for (let i = 0; i < 252; i += 1) {
  const rage = RAGES_ENCYCLOPEDIA[i];
  const expectedNo = i + 1;
  const expectedId = `rage-${String(expectedNo).padStart(3, '0')}`;
  assert.equal(rage.no, expectedNo, `Rage index ${i} expected #${expectedNo}, got #${rage.no}`);
  assert.equal(rage.id, expectedId, `Rage #${expectedNo} id mismatch: ${rage.id}`);
  assert.equal(RAGES_BY_ID[rage.id], rage);
  assert.ok(!seenRageIds.has(rage.id));
  seenRageIds.add(rage.id);
  assert.ok(!seenRageNames.has(rage.monster), `Duplicate Rage monster: ${rage.monster}`);
  seenRageNames.add(rage.monster);
  assert.ok(!forbiddenRages.has(rage.monster), `Unobtainable/GBA-only Rage '${rage.monster}' must NOT appear in PR catalog!`);
  if (rage.isNonBestiary) {
    assert.equal(rage.bestiaryNo, undefined, `Non-Bestiary Rage '${rage.monster}' must omit bestiaryNo`);
  } else {
    assert.ok(rage.bestiaryNo && BESTIARY_BY_NO[rage.bestiaryNo], `Rage '${rage.monster}' unknown bestiaryNo '${rage.bestiaryNo}'`);
  }
  assert.ok(rage.specialAbility.trim().length > 0 && rage.veldtNote.trim().length > 0 && rage.primaryArea.trim().length > 0);
  if (rage.isMissable) {
    assert.ok(typeof rage.missableCutoff === 'string' && rage.missableCutoff.trim().length > 0, `Missable Rage '${rage.monster}' missing missableCutoff`);
  }
}
for (const top of TOP_RAGES) {
  const match = RAGES_ENCYCLOPEDIA.find((r) => r.monster === top.monster);
  assert.ok(match?.isMetaTop20, `TOP_RAGES entry '${top.monster}' must have isMetaTop20: true in RAGES_ENCYCLOPEDIA`);
}

// 5. Chests (EXACT 214/88), Hidden Items (EXACT 50/16), Upgrade Traps, 8 Dragons, 22+ Coliseum Trades & Guides
const locChests = CHEST_LOCATIONS.reduce((s, l) => s + l.chestCount, 0);
const locMissChests = CHEST_LOCATIONS.reduce((s, l) => s + l.missableChestCount, 0);
const locHidden = CHEST_LOCATIONS.reduce((s, l) => s + l.hiddenItemCount, 0);
const locMissHidden = CHEST_LOCATIONS.reduce((s, l) => s + l.missableHiddenCount, 0);
assert.equal(locChests, 214, `CHEST_LOCATIONS chests must equal 214, got ${locChests}`);
assert.equal(locMissChests, 88, `CHEST_LOCATIONS missable chests must equal 88, got ${locMissChests}`);
assert.equal(locHidden, 50, `CHEST_LOCATIONS hidden items must equal 50, got ${locHidden}`);
assert.equal(locMissHidden, 16, `CHEST_LOCATIONS missable hidden items must equal 16, got ${locMissHidden}`);
for (const loc of CHEST_LOCATIONS) {
  assert.ok(SAFE_KEY_PATTERN.test(loc.id));
  assert.equal(CHEST_LOCATION_BY_ID[loc.id], loc);
  assert.ok(WALKTHROUGH_BY_ID[loc.walkthroughStepId], `Location ${loc.id} points to unknown step ${loc.walkthroughStepId}`);
}
assert.ok(CHEST_UPGRADE_TRAPS.length >= 7);
assert.equal(LEGENDARY_DRAGONS.length, 8);
for (const d of LEGENDARY_DRAGONS) {
  assert.ok(BESTIARY_BY_NO[d.bestiaryNo], `Dragon '${d.name}' unknown bestiary #${d.bestiaryNo}`);
}
assert.ok(COLISEUM_TRADES.length >= 22, `Expected >= 22 Coliseum trades, got ${COLISEUM_TRADES.length}`);
assert.equal(BANQUET_SCORE_GUIDE.maxPoints, 93);
assert.equal(CID_FISH_GUIDE.startHp, 120);
assert.equal(CID_FISH_GUIDE.liveThreshold, 256);

assert.equal(CURSED_SHIELD_GUIDE.battlesRequired, 256);

// 6. Walkthrough: EXACT 24 chronological stops summing to 214/88 chests & 50/16 hidden + exact checkpoints
assert.equal(TOTAL_CHESTS, 214);
assert.equal(TOTAL_HIDDEN_ITEMS, 50);
assert.equal(TOTAL_MISSABLE_CHESTS, 88);
assert.equal(TOTAL_MISSABLE_HIDDEN, 16);
assert.equal(WALKTHROUGH_STEPS.length, 24, `Expected 24 walkthrough steps, got ${WALKTHROUGH_STEPS.length}`);

let runChests = 0;
let runMissChests = 0;
let runHidden = 0;
let runMissHidden = 0;
const linkedLocIds = new Set();

for (let i = 0; i < WALKTHROUGH_STEPS.length; i += 1) {
  const step = WALKTHROUGH_STEPS[i];
  assert.equal(step.order, i + 1);
  assert.ok(SAFE_KEY_PATTERN.test(step.checkId));
  assert.equal(WALKTHROUGH_BY_ID[step.id], step);
  assert.ok(step.directions.length >= 3, `Step ${step.id} needs >= 3 directions`);

  runChests += step.chestDelta;
  runMissChests += step.missableChestCount;
  runHidden += step.hiddenItemDelta;
  runMissHidden += step.missableHiddenCount;
  assert.equal(step.cumulativeChests, runChests, `Step ${step.id} cumulativeChests mismatch`);
  assert.equal(step.cumulativeHiddenItems, runHidden, `Step ${step.id} cumulativeHiddenItems mismatch`);

  let stepC = 0;
  let stepMC = 0;
  let stepH = 0;
  let stepMH = 0;
  for (const locId of step.linkedChestLocationIds ?? []) {
    const loc = CHEST_LOCATION_BY_ID[locId];
    assert.ok(loc, `Step ${step.id} unknown chest location '${locId}'`);
    assert.ok(!linkedLocIds.has(locId), `Chest location '${locId}' linked more than once`);
    linkedLocIds.add(locId);
    stepC += loc.chestCount;
    stepMC += loc.missableChestCount;
    stepH += loc.hiddenItemCount;
    stepMH += loc.missableHiddenCount;
  }
  assert.equal(stepC, step.chestDelta, `Step ${step.id} linked chest sum (${stepC}) != chestDelta (${step.chestDelta})`);
  assert.equal(stepMC, step.missableChestCount, `Step ${step.id} linked missable chest sum != missableChestCount`);
  assert.equal(stepH, step.hiddenItemDelta, `Step ${step.id} linked hidden sum != hiddenItemDelta`);
  assert.equal(stepMH, step.missableHiddenCount, `Step ${step.id} linked missable hidden sum != missableHiddenCount`);

  for (const no of step.linkedBestiaryNos ?? []) assert.ok(BESTIARY_BY_NO[no], `Step ${step.id} unknown #${no}`);
  for (const eId of step.linkedEsperIds ?? []) assert.ok(ESPER_BY_ID[eId], `Step ${step.id} unknown esper ${eId}`);
  for (const cId of step.linkedCharacterIds ?? []) assert.ok(CHARACTER_BY_ID[cId], `Step ${step.id} unknown char ${cId}`);
  for (const aId of step.linkedAchievementIds ?? []) assert.ok(ACHIEVEMENT_BY_ID[aId], `Step ${step.id} unknown ach ${aId}`);
  for (const shop of step.inlineShops ?? []) {
    if (shop.targetShopId) assert.ok(TOWN_SHOP_BY_ID[shop.targetShopId], `Step ${step.id} unknown shop ${shop.targetShopId}`);
  }
  for (const boss of step.bossCards ?? []) assert.ok(BESTIARY_BY_NO[boss.bestiaryNo], `Step ${step.id} bossCard unknown #${boss.bestiaryNo}`);
  for (const pickup of step.pickupChecks) {
    assert.ok(SAFE_KEY_PATTERN.test(pickup.id));
    assert.ok(PROGRESS_ID_SET.has(pickup.id), `Orphaned pickupCheck ID '${pickup.id}' on ${step.id}`);
  }
}

assert.equal(runChests, 214);
assert.equal(runMissChests, 88);
assert.equal(runHidden, 50);
assert.equal(runMissHidden, 16);
assert.equal(linkedLocIds.size, CHEST_LOCATIONS.length, 'Every CHEST_LOCATION must be linked once in WALKTHROUGH_STEPS');
assert.equal(WALKTHROUGH_BY_ID['step-13-wob-final-sweep'].cumulativeChests, 118, 'Pre-Floating Continent must equal 118/214 chests');
assert.equal(WALKTHROUGH_BY_ID['step-13-wob-final-sweep'].cumulativeHiddenItems, 45, 'Pre-Floating Continent must equal 45/50 hidden');
assert.equal(WALKTHROUGH_BY_ID['step-14-air-force-floating-continent'].cumulativeChests, 122, 'End of WOB must equal 122/214 chests');
assert.equal(WALKTHROUGH_BY_ID['step-23-cultists-dragons-coliseum'].cumulativeChests, 198, 'Pre-Final Tower must equal 198/214 chests');
assert.equal(WALKTHROUGH_BY_ID['step-24-final-tower'].cumulativeChests, 214, 'Final Tower must finish at 214/214 chests');

// 7. Achievements (37 PS4/Steam: 1P/4G/14S/18B = 1,350 pts; 36 Xbox = EXACT 1,000G) & Edition Deltas
assert.equal(ACHIEVEMENTS.length, 37, `Expected 37 achievements, got ${ACHIEVEMENTS.length}`);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Platinum').length, 1);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Gold').length, 4);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Silver').length, 14);
assert.equal(ACHIEVEMENTS.filter((a) => a.psGrade === 'Bronze').length, 18);
const psPoints = 1 * 300 + 4 * 90 + 14 * 30 + 18 * 15; // 300 + 360 + 420 + 270 = 1,350
assert.equal(psPoints, 1350);

assert.equal(ACHIEVEMENT_BY_ID['ach-master-of-vi'].xboxGamerscore, null);
const xboxAchs = ACHIEVEMENTS.filter((a) => a.xboxGamerscore !== null);
assert.equal(xboxAchs.length, 36, `Expected 36 Xbox achievements, got ${xboxAchs.length}`);
const xboxTotal = xboxAchs.reduce((s, a) => s + a.xboxGamerscore, 0);
assert.equal(xboxTotal, 1000, `Expected EXACT 1,000G Xbox Gamerscore, got ${xboxTotal}G`);
assert.ok(EDITION_DELTAS.length >= 6);

// 8. Progress IDs: unique, Firestore-safe, <2000 keys, <=64000 chars, 1:1 True 100% parity
assert.equal(PROGRESS_ID_SET.size, ALL_PROGRESS_IDS.length, 'Duplicate IDs in ALL_PROGRESS_IDS');
assert.equal(TOTAL_TRACKABLES, ALL_PROGRESS_IDS.length);
assert.deepEqual(getPlaystyleIds('100%'), ALL_PROGRESS_IDS, '1:1 Hub Parity violated');
assert.ok(ALL_PROGRESS_IDS.length < 2000, `ALL_PROGRESS_IDS (${ALL_PROGRESS_IDS.length}) exceeds 2000 Firestore key cap`);
const joinedLen = ALL_PROGRESS_IDS.join(',').length;
assert.ok(joinedLen <= 64000, `Joined progress IDs length (${joinedLen}) exceeds 64,000`);

for (const id of ALL_PROGRESS_IDS) {
  assert.ok(SAFE_KEY_PATTERN.test(id), `Progress ID '${id}' fails Firestore SAFE_KEY_PATTERN`);
  assert.ok(PROGRESS_LABEL_BY_ID[id]?.trim().length > 0, `Missing label for '${id}'`);
  assert.ok(getProgressLabel(id, true).trim().length > 0);
  assert.ok(getProgressLabel(id, false).trim().length > 0);
}
for (const mode of ['story', 'platinum', '100%']) {
  const ids = getPlaystyleIds(mode);
  assert.equal(new Set(ids).size, ids.length, `Duplicate IDs in playstyle '${mode}'`);
}

// 9. Isolated GBA Advance Bonus Postgame Checks (610 PR IDs untouched)
const {
  ALL_GBA_BONUS_CHECK_IDS,
  GBA_BONUS_ESPERS,
  DRAGONS_DEN_SUB_AREAS,
  GBA_EXCLUSIVE_GEAR,
  UPGRADED_DRAGONS,
  SANCTUM_SUPERBOSSES,
  SOUL_SHRINE_GLUTTURNS,
  SOUL_SHRINE_WAVES,
} = gbaBonusMod;
const { ALLOWED_GBA_BONUS_IDS } = gbaBonusStorageMod;

assert.equal(TOTAL_TRACKABLES, 610, `Expected 610 untouched PR progress IDs, got ${TOTAL_TRACKABLES}`);
assert.equal(ALL_GBA_BONUS_CHECK_IDS.length, 10, 'Expected 10 isolated GBA bonus milestone IDs');
assert.deepEqual(
  [...ALLOWED_GBA_BONUS_IDS].sort(),
  [...ALL_GBA_BONUS_CHECK_IDS].sort(),
  'ALLOWED_GBA_BONUS_IDS must match ALL_GBA_BONUS_CHECK_IDS 1:1',
);
for (const bonusId of ALL_GBA_BONUS_CHECK_IDS) {
  assert.ok(!PROGRESS_ID_SET.has(bonusId), `GBA bonus ID '${bonusId}' collides with PR progressIds!`);
}
assert.equal(GBA_BONUS_ESPERS.length, 4, 'Expected 4 GBA bonus Espers');
assert.equal(DRAGONS_DEN_SUB_AREAS.length, 15, 'Expected 15 Dragons Den sub-areas');
assert.equal(GBA_EXCLUSIVE_GEAR.length, 15, 'Expected 15 Advance-exclusive items');
assert.equal(UPGRADED_DRAGONS.length, 8, 'Expected 8 Upgraded Dragons');
assert.equal(SANCTUM_SUPERBOSSES.length, 2, 'Expected 2 Sanctum Superbosses');
assert.equal(SOUL_SHRINE_GLUTTURNS.length, 4, 'Expected 4 Soul Shrine Glutturns');
assert.equal(SOUL_SHRINE_WAVES.length, 10, 'Expected 10 Soul Shrine waves');
assert.equal(
  SOUL_SHRINE_WAVES.reduce((sum, w) => sum + w.battleCount, 0),
  128,
  'Expected 128 total Soul Shrine battles',
);

// Verify 1:1 anchor parity in lightweight gbaBonusMeta.ts
const gbaMetaAnchors = new Set(gbaBonusMetaMod.GBA_BONUS_SEARCH_SUMMARIES.map((m) => m.anchorId));
for (const expectedAnchor of [
  'bonus-espers-overview',
  'dragons-den-unlock',
  'den-bosses-overview',
  'soul-shrine-overview',
  'soul-shrine-waves',
  ...GBA_BONUS_ESPERS.map((e) => e.id),
  ...UPGRADED_DRAGONS.map((d) => d.id),
  ...SANCTUM_SUPERBOSSES.map((b) => b.id),
]) {
  assert.ok(
    gbaMetaAnchors.has(expectedAnchor),
    `gbaBonusMeta.ts missing search summary for anchor '${expectedAnchor}'`,
  );
}

console.log(
  `[audit-data] PASS — 346 Bestiary (262+84, 103 missable, 4 non-Veldt), ${ITEMS_ENCYCLOPEDIA.length} Items (100% bidirectional), 252 Gau Rages (114 missable, 4 non-Bestiary, 9 starting, 20 meta), 27 Espers, 54 Spells, ${TOWN_SHOPS.length} Shops, 14 Heroes (8/8/8/24/8/8/252), 214/88 Chests, 50/16 Hidden, 8 Dragons, ${COLISEUM_TRADES.length} Coliseum Trades, 37 Trophies / 36 Xbox (1,000G), ${TOTAL_TRACKABLES} Firestore-safe progress IDs, plus isolated GBA Advance Bonus (4 Espers, 15 Dragons' Den rooms, 15 exclusive items, 8 Upgraded Dragons, 2 Sanctum Superbosses, 4 Glutturns, 10-wave / 128-battle Soul Shrine).`,
);
