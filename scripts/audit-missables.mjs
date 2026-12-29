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

const [walkthroughMod, bestiaryMod, chestsMod, espersMod, partyMod, itemsMod, progressMod] =
  await Promise.all([
    loadTsModule('src/data/walkthrough.ts'),
    loadTsModule('src/data/bestiary.ts'),
    loadTsModule('src/data/chestsDragonsColiseum.ts'),
    loadTsModule('src/data/espersMagicShops.ts'),
    loadTsModule('src/data/partyAndAbilities.ts'),
    loadTsModule('src/data/itemsEncyclopedia.ts'),
    loadTsModule('src/data/progressIds.ts'),
  ]);

const { WALKTHROUGH_STEPS } = walkthroughMod;
const { BESTIARY } = bestiaryMod;
const { CHEST_LOCATIONS } = chestsMod;
const { ESPERS } = espersMod;
const { LORES, DANCES, PARTY_CHARACTERS } = partyMod;
const { ITEMS_ENCYCLOPEDIA } = itemsMod;
const { ALL_PROGRESS_IDS, PROGRESS_LABEL_BY_ID, getPlaystyleIds, evaluateGate } = progressMod;

const VALID_RECOVERY = new Set([
  'permanent-missable',
  'wob-cutoff',
  'revisitable',
  'gba-advance-only',
]);

const allIdSet = new Set(ALL_PROGRESS_IDS);
const storySet = new Set(getPlaystyleIds('story'));
const platSet = new Set(getPlaystyleIds('platinum'));
const true100Set = new Set(getPlaystyleIds('100%'));

// 1. Valid RecoveryStatus across all datasets + exact 88 missable chests / 16 missable hidden / 103 missable bestiary
for (const loc of CHEST_LOCATIONS) assert.ok(VALID_RECOVERY.has(loc.recovery));
for (const item of ITEMS_ENCYCLOPEDIA) assert.ok(VALID_RECOVERY.has(item.recovery));
for (const esper of ESPERS) assert.ok(VALID_RECOVERY.has(esper.recovery));
for (const lore of LORES) assert.ok(VALID_RECOVERY.has(lore.recovery));
for (const dance of DANCES) assert.ok(VALID_RECOVERY.has(dance.recovery));
for (const ch of PARTY_CHARACTERS) assert.ok(VALID_RECOVERY.has(ch.recovery));
for (const step of WALKTHROUGH_STEPS) {
  for (const pickup of step.pickupChecks) assert.ok(VALID_RECOVERY.has(pickup.recovery));
}

assert.equal(
  CHEST_LOCATIONS.reduce((sum, l) => sum + l.missableChestCount, 0),
  88,
  'Total permanently missable chests must equal EXACTLY 88',
);
assert.equal(
  CHEST_LOCATIONS.reduce((sum, l) => sum + l.missableHiddenCount, 0),
  16,
  'Total permanently missable hidden items must equal EXACTLY 16',
);
assert.equal(
  BESTIARY.filter((e) => e.isMissable).length,
  103,
  'Total one-run missable Bestiary entries must equal EXACTLY 103',
);

// 2. Story / Casual · Zero Missables NEVER hides ANY permanent missable or WOB cutoff!
for (const loc of CHEST_LOCATIONS.filter((l) => l.missableChestCount > 0 || l.missableHiddenCount > 0)) {
  assert.ok(storySet.has(loc.id), `STORY_IDS missing missable location '${loc.id}'`);
  assert.ok(platSet.has(loc.id), `PLATINUM_IDS missing missable location '${loc.id}'`);
  assert.ok(true100Set.has(loc.id), `TRUE_100_IDS missing missable location '${loc.id}'`);
}
for (const enemy of BESTIARY.filter((e) => e.isMissable)) {
  assert.ok(storySet.has(enemy.id), `STORY_IDS missing missable bestiary '${enemy.id}'`);
}
for (const esper of ESPERS.filter((e) => e.recovery === 'permanent-missable')) {
  assert.ok(storySet.has(esper.checkId), `STORY_IDS missing missable esper '${esper.checkId}'`);
}
for (const lore of LORES.filter((l) => l.recovery === 'permanent-missable')) {
  assert.ok(storySet.has(lore.id), `STORY_IDS missing missable lore '${lore.id}'`);
}
for (const dance of DANCES.filter((d) => d.recovery === 'permanent-missable')) {
  assert.ok(storySet.has(dance.id), `STORY_IDS missing missable dance '${dance.id}'`);
}
for (const step of WALKTHROUGH_STEPS) {
  for (const pickup of step.pickupChecks) {
    if (pickup.recovery === 'permanent-missable' || pickup.recovery === 'wob-cutoff') {
      assert.ok(storySet.has(pickup.id), `STORY_IDS missing permanent/cutoff pickup '${pickup.id}'`);
    }
  }
}

// 3. Validate ALL 14 Permanent PONR Gates across Story, Platinum & True 100%
const gates = WALKTHROUGH_STEPS.filter((s) => Boolean(s.gate)).map((s) => ({
  stepId: s.id,
  gate: s.gate,
}));

const REQUIRED_GATE_IDS = [
  'gate-south-figaro-cave-swap-ponr',
  'gate-sabin-scenario-ponr',
  'gate-battle-for-narshe-ponr',
  'gate-opera-house-ponr',
  'gate-magitek-factory-ponr',
  'gate-sealed-gate-ponr',
  'gate-imperial-banquet-ponr',
  'gate-burning-home-ponr',
  'gate-wob-end-ponr',
  'gate-floating-continent-ponr',
  'gate-crumbling-house-ponr',
  'gate-owzer-paintings-ponr',
  'gate-cyan-dreamscape-ponr',
  'gate-final-tower-force-field-ponr',
];

assert.equal(gates.length, REQUIRED_GATE_IDS.length, `Expected ${REQUIRED_GATE_IDS.length} PONR gates, got ${gates.length}`);
for (const gateId of REQUIRED_GATE_IDS) {
  const match = gates.find((g) => g.gate.id === gateId)?.gate;
  assert.ok(match, `Missing required PONR gate '${gateId}'`);
  assert.equal(match.isPermanentPonr, true, `Gate '${gateId}' MUST have isPermanentPonr: true`);
}

const seenGateIds = new Set();
for (const { stepId, gate } of gates) {
  assert.ok(!seenGateIds.has(gate.id), `Duplicate gate id: ${gate.id}`);
  seenGateIds.add(gate.id);
  assert.ok(VALID_RECOVERY.has(gate.recovery));
  assert.ok(gate.requiredCheckIds.length > 0, `Gate ${gate.id} on ${stepId} must require >= 1 check`);

  for (const reqId of gate.requiredCheckIds) {
    assert.ok(allIdSet.has(reqId), `Gate ${gate.id} references unregistered checkId '${reqId}'`);
    assert.ok(PROGRESS_LABEL_BY_ID[reqId], `Gate ${gate.id} checkId '${reqId}' missing label`);
    assert.ok(true100Set.has(reqId), `Gate ${gate.id} checkId '${reqId}' must be in True 100%`);
    assert.ok(platSet.has(reqId), `Gate ${gate.id} checkId '${reqId}' must be in Platinum`);
    assert.ok(storySet.has(reqId), `Permanent PONR gate '${gate.id}' checkId '${reqId}' MUST be in Story mode!`);
  }

  for (const mode of ['story', 'platinum', '100%']) {
    const emptyEval = evaluateGate(gate, mode, {});
    assert.equal(emptyEval.isSafe, false, `Gate ${gate.id} released empty in '${mode}' mode!`);
    assert.equal(emptyEval.enforced, true);
    assert.equal(emptyEval.totalCount, new Set(gate.requiredCheckIds).size);
  }

  for (const missingId of gate.requiredCheckIds) {
    const partial = {};
    for (const id of gate.requiredCheckIds) {
      if (id !== missingId) partial[id] = true;
    }
    for (const mode of ['story', 'platinum', '100%']) {
      const partialEval = evaluateGate(gate, mode, partial);
      assert.equal(
        partialEval.isSafe,
        false,
        `Gate Release Invariant violated on ${gate.id} (${mode}): released while '${missingId}' unchecked!`,
      );
      assert.deepEqual(partialEval.remainingIds, [missingId]);
    }
  }

  const allChecked = Object.fromEntries(gate.requiredCheckIds.map((id) => [id, true]));
  for (const mode of ['story', 'platinum', '100%']) {
    assert.equal(evaluateGate(gate, mode, allChecked).isSafe, true);
  }
}

// 4. Pre-Trigger Paradox Audit: NO gate requires its own step, any future step check, or the lockout trigger!
const stepOrderById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s.order]));
const stepById = new Map(WALKTHROUGH_STEPS.map((s) => [s.id, s]));
const checkIdToStepOrder = new Map();
for (const step of WALKTHROUGH_STEPS) {
  checkIdToStepOrder.set(step.checkId, step.order);
  for (const pickup of step.pickupChecks) {
    checkIdToStepOrder.set(pickup.id, step.order);
  }
}

for (const { stepId, gate } of gates) {
  const stepOrder = stepOrderById.get(stepId);
  const step = stepById.get(stepId);
  assert.ok(
    !gate.requiredCheckIds.includes(step.checkId),
    `Gate ${gate.id} cannot require its own step completion '${step.checkId}'`,
  );
  for (const reqId of gate.requiredCheckIds) {
    const reqOrder = checkIdToStepOrder.get(reqId);
    if (reqOrder !== undefined) {
      assert.ok(
        reqOrder <= stepOrder,
        `Gate ${gate.id} (Step ${stepOrder}) requires future check '${reqId}' from Step ${reqOrder}`,
      );
    }
  }
}

const PRE_TRIGGER_AUDIT = [
  {
    gateId: 'gate-south-figaro-cave-swap-ponr',
    mustInclude: ['bestiary-011', 'bestiary-012', 'bestiary-013', 'pickup-genji-glove-banon'],
    mustExclude: ['bestiary-269', 'ach-prevailing-hope'],
  },
  {
    gateId: 'gate-sabin-scenario-ponr',
    mustInclude: ['loc-imperial-camp', 'bestiary-039', 'loc-phantom-train', 'bestiary-047', 'bestiary-048', 'loc-serpent-trench'],
    mustExclude: ['bestiary-271'], // Defeating Phantom Train ends the train!
  },
  {
    gateId: 'gate-battle-for-narshe-ponr',
    mustInclude: ['bestiary-024', 'bestiary-053', 'bestiary-054', 'bestiary-055', 'bestiary-273'],
    mustExclude: ['bestiary-274', 'ach-defend-the-esper'], // Talking to Kefka ends defense!
  },
  {
    gateId: 'gate-opera-house-ponr',
    mustInclude: ['bestiary-066', 'bestiary-067'],
    mustExclude: ['bestiary-276', 'ach-taking-off'],
  },
  {
    gateId: 'gate-magitek-factory-ponr',
    mustInclude: ['loc-magitek-factory', 'loc-magitek-research-facility', 'esper-ifrit', 'esper-shiva', 'bestiary-075', 'bestiary-086'],
    mustExclude: ['bestiary-280', 'bestiary-283', 'bestiary-284'],
  },
  {
    gateId: 'gate-sealed-gate-ponr',
    mustInclude: ['loc-cave-to-sealed-gate', 'bestiary-087', 'bestiary-091', 'bestiary-112'],
    mustExclude: ['ach-steps-toward-peace'],
  },
  {
    gateId: 'gate-imperial-banquet-ponr',
    mustInclude: ['pickup-banquet-armory-67', 'loc-imperial-palace', 'loc-imperial-observation-post', 'bestiary-092', 'bestiary-093'],
    mustExclude: ['ach-steps-toward-peace'],
  },
  {
    gateId: 'gate-burning-home-ponr',
    mustInclude: ['loc-burning-home', 'bestiary-098'],
    mustExclude: ['bestiary-285'], // Flame Eater extinguishes Burning Home!
  },
  {
    gateId: 'gate-wob-end-ponr',
    mustInclude: ['dance-water-harmony', 'pickup-wob-wayfarer-stables', 'bestiary-097', 'loc-mt-kolts', 'loc-returners-hideout', 'loc-dragons-neck-cabin', 'loc-thamasa-pots', 'loc-esper-cave'],
    mustExclude: ['loc-floating-continent', 'bestiary-113', 'ach-end-of-the-world'],
  },
  {
    gateId: 'gate-floating-continent-ponr',
    mustInclude: ['bestiary-292', 'loc-floating-continent', 'bestiary-113', 'bestiary-293', 'pickup-wait-for-shadow'],
    mustExclude: ['bestiary-294', 'bestiary-295', 'ach-end-of-the-world'],
  },
  {
    gateId: 'gate-crumbling-house-ponr',
    mustInclude: ['loc-crumbling-house', 'bestiary-123', 'bestiary-124', 'bestiary-125'],
    mustExclude: ['ach-looking-for-friends-1'],
  },
  {
    gateId: 'gate-owzer-paintings-ponr',
    mustInclude: ['bestiary-156', 'bestiary-157', 'bestiary-158'],
    mustExclude: ['bestiary-306', 'esper-lakshmi'], // Chadarnook clears paintings!
  },
  {
    gateId: 'gate-cyan-dreamscape-ponr',
    mustInclude: ['loc-dreamscape-phantom-train', 'bestiary-206', 'bestiary-209', 'bestiary-210', 'bestiary-211', 'bestiary-212', 'bestiary-213', 'bestiary-215'],
    mustExclude: ['bestiary-313', 'esper-alexander', 'ach-master-samurai'], // Wrexsoul closes Dreamscape!
  },
  {
    gateId: 'gate-final-tower-force-field-ponr',
    mustInclude: ['lore-force-field', 'bestiary-195', 'bestiary-238', 'bestiary-316'],
    mustExclude: ['bestiary-337', 'bestiary-346', 'ach-breath-of-new-life', 'ach-master-of-vi'],
  },
];

assert.equal(PRE_TRIGGER_AUDIT.length, gates.length);
for (const spec of PRE_TRIGGER_AUDIT) {
  const gate = gates.find((g) => g.gate.id === spec.gateId)?.gate;
  assert.ok(gate, `Missing audited gate '${spec.gateId}'`);
  for (const req of spec.mustInclude) {
    assert.ok(gate.requiredCheckIds.includes(req), `Pre-trigger audit failed: ${spec.gateId} missing '${req}'`);
  }
  for (const forbidden of spec.mustExclude) {
    assert.ok(!gate.requiredCheckIds.includes(forbidden), `Pre-trigger paradox on ${spec.gateId}: MUST NOT require '${forbidden}'`);
  }
}

// 5. Verify non-missable trophy grinds (e.g. Master Gambler, Master of the Wild) are in Platinum & 100%, NOT Story
assert.ok(!storySet.has('ach-master-gambler'), 'Story mode should not require Master Gambler grind');
assert.ok(platSet.has('ach-master-gambler'), 'Platinum mode must include Master Gambler');
assert.ok(true100Set.has('ach-master-gambler'), 'True 100% must include Master Gambler');

console.log(
  `[audit-missables] PASS — All 14 permanent PONR gates verified across story/platinum/100%, zero pre-trigger paradoxes, exact 88 missable chests / 16 missable hidden / 103 missable bestiary enforced.`,
);
