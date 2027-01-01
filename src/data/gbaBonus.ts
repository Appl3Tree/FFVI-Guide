/**
 * Isolated Advance Bonus Postgame Guide data for Final Fantasy VI Advance
 * and the discontinued 2014/2015 Mobile & Old Steam editions.
 *
 * Completely separate from Pixel Remaster walkthrough data and progress IDs.
 * Every non-`spoiler*` field is 100% spoiler-safe against all 23 protected terms.
 */

export type GbaBonusSubTab =
  | 'bonus-espers'
  | 'dragons-den'
  | 'den-bosses'
  | 'soul-shrine';

export interface GbaBonusMilestone {
  id: string;
  order: number;
  subTab: GbaBonusSubTab;
  title: string;
  spoilerTitle?: string;
  detail: string;
  spoilerDetail?: string;
  anchorId: string;
}

export interface GbaEditionComparisonRow {
  id: string;
  edition: string;
  releaseWindow: string;
  esperCount: number;
  hasBonusEspers: boolean;
  hasDragonsDen: boolean;
  hasSoulShrine: boolean;
  hasExclusiveGear: boolean;
  evadeBugFixed: boolean;
  cyanBushidoMenuSelect: boolean;
  summary: string;
}

export interface GbaBonusEsperSpell {
  name: string;
  rate: string;
}

export interface GbaBonusEsper {
  id: string;
  name: string;
  questName: string;
  unlockLocation: string;
  spoilerUnlockLocation?: string;
  unlockSteps: readonly string[];
  spoilerUnlockSteps?: readonly string[];
  bossName: string;
  spoilerBossName?: string;
  bossLevel: number;
  bossHp: string;
  bossMp: string;
  bossStatsNote?: string;
  bossWeaknesses: readonly string[];
  bossAbsorbs: readonly string[];
  bossImmunities: readonly string[];
  bossSteal?: string;
  bossDrop?: string;
  bossTactics: string;
  spoilerBossTactics?: string;
  spells: readonly GbaBonusEsperSpell[];
  levelUpBonus: string;
  mpCost: number;
  summonName: string;
  summonEffect: string;
  extraTip?: string;
  spoilerExtraTip?: string;
}

export interface DragonsDenOverview {
  notice: string;
  unlockSummary: string;
  spoilerUnlockSummary?: string;
  clearSaveRequired: boolean;
  keyItem: string;
  location: string;
  partyFormat: string;
  rules: readonly string[];
  finalSwitchRule: string;
  spoilerFinalSwitchRule?: string;
}

export interface DragonsDenSubArea {
  id: string;
  order: number;
  name: string;
  spoilerName?: string;
  isSafeHub?: boolean;
  isOptional?: boolean;
  notableFeatures: string;
  spoilerNotableFeatures?: string;
  notableLoot: readonly string[];
  bossesPresent: readonly string[];
  spoilerBossesPresent?: readonly string[];
}

export interface DragonsDenRoutePhase {
  id: string;
  phaseNumber: number;
  title: string;
  spoilerTitle?: string;
  dragonsCleared: readonly string[];
  steps: readonly string[];
  spoilerSteps?: readonly string[];
  puzzleCallout?: string;
  spoilerPuzzleCallout?: string;
}

export type GbaExclusiveGearCategory = 'weapon' | 'hat' | 'relic';

export interface GbaExclusiveGearItem {
  id: string;
  name: string;
  category: GbaExclusiveGearCategory;
  itemType: string;
  wearer: string;
  spoilerWearer?: string;
  primaryStat: string;
  statBonuses: string;
  specialEffects: string;
  source: string;
  coliseumSwap: string;
  caveat?: string;
}

export interface UpgradedDragonBoss {
  id: string;
  order: number;
  name: string;
  location: string;
  level: number;
  hp: string;
  mp: string;
  weaknesses: readonly string[];
  absorbs: readonly string[];
  mpKillable: boolean;
  gimmick: string;
  winningTactic: string;
  spoilerWinningTactic?: string;
  guaranteedReward: string;
  rewardWearer: string;
  spoilerRewardWearer?: string;
  statCaveat?: string;
}

export interface SanctumBarrierState {
  weakness: string;
  attacks: string;
  counter: string;
}

export interface SanctumSuperbossPhase {
  label: string;
  hp: string;
  signatureMove?: string;
  behavior: string;
  spoilerBehavior?: string;
  counter: string;
  spoilerCounter?: string;
  phaseEndCounter?: string;
}

export interface SanctumSuperboss {
  id: string;
  bestiaryNo: string;
  name: string;
  spoilerName?: string;
  location: string;
  spoilerLocation?: string;
  unlockTrigger: string;
  spoilerUnlockTrigger?: string;
  level: number;
  lives: number;
  hpPerLife: string;
  effectiveHp: string;
  mp: string;
  statsLine: string;
  mpKillable: boolean;
  steal: string;
  drop: string;
  dropCaveat?: string;
  openingAndCycle: string;
  barrierStates?: readonly SanctumBarrierState[];
  phases: readonly SanctumSuperbossPhase[];
  deathCounter?: string;
  winningSetup: readonly string[];
  rewardSummary: string;
  spoilerRewardSummary?: string;
}

export interface SoulShrineOverview {
  notice: string;
  location: string;
  unlockCondition: string;
  spoilerUnlockCondition?: string;
  unlockSourceNote: string;
  totalBattles: number;
  totalWaves: number;
  interWaveBreaks: number;
  breakRoomRules: string;
  preparationTip: string;
  rewardRules: string;
  completionRewardName: string;
  completionRewardDetail: string;
}

export interface SoulShrineGlutturn {
  id: string;
  color: string;
  alternateColorName?: string;
  askedItem: string;
  refusalAttacks: string;
  farewellAttack: string;
  rareSteal: string;
  tactic: string;
}

export interface SoulShrineWave {
  id: string;
  waveNumber: number;
  startBattle: number;
  endBattle: number;
  battleCount: number;
  breakAfter: boolean;
  summary: string;
  spoilerSummary?: string;
  highlights: readonly string[];
  spoilerHighlights?: readonly string[];
}

export const GBA_BONUS_MILESTONES: readonly GbaBonusMilestone[] = [
  {
    id: 'gb6-check-leviathan',
    order: 1,
    subTab: 'bonus-espers',
    title: 'Claim Leviathan Magicite',
    detail:
      'Ride the Second Half ferry between South Figaro and Nikeah, defeat Leviathan underwater, and claim its Magicite.',
    spoilerDetail:
      'Ride the World of Ruin ferry between South Figaro and Nikeah, defeat Leviathan underwater, and claim its Magicite.',
    anchorId: 'esper-leviathan',
  },
  {
    id: 'gb6-check-gilgamesh',
    order: 2,
    subTab: 'bonus-espers',
    title: 'Claim Gilgamesh Magicite',
    detail:
      'Buy Excalipoor for 500,000 Gil at the Jidoor Auction House, wager it at the Dragon’s Neck Coliseum, and defeat Gilgamesh.',
    anchorId: 'esper-gilgamesh',
  },
  {
    id: 'gb6-check-cactuar',
    order: 3,
    subTab: 'bonus-espers',
    title: 'Claim Cactuar Magicite',
    detail:
      'Defeat 10 Cactuars in the desert south of Maranda, beat Gigantuar in the southwest corner, and survive its parting Needles volley.',
    anchorId: 'esper-cactuar',
  },
  {
    id: 'gb6-check-den-unlock',
    order: 4,
    subTab: 'dragons-den',
    title: 'Unlock Dragons’ Den (Stone Tablet)',
    detail:
      'Defeat all 8 original Legendary Dragons to receive the Stone Tablet and land on the single-tree island north of the Coliseum.',
    anchorId: 'dragons-den-unlock',
  },
  {
    id: 'gb6-check-eight-redux-dragons',
    order: 5,
    subTab: 'den-bosses',
    title: 'Defeat All 8 Upgraded Dragons',
    detail:
      'Clear every Level 97 upgraded Dragon inside Dragons’ Den to shatter all elemental seals and claim their exclusive weapons.',
    anchorId: 'redux-ice-dragon',
  },
  {
    id: 'gb6-check-temple-treasure-room',
    order: 6,
    subTab: 'dragons-den',
    title: 'Clear the Dragon Temple Treasure Room',
    detail:
      'Carve THEK INGO FDRA GONS on the blank tomb in Dragon Temple and loot both Treasure Room wings, including Dueling Mask and Bone Wrist.',
    anchorId: 'gear-dueling-mask',
  },
  {
    id: 'gb6-check-sanctum-dragon',
    order: 7,
    subTab: 'den-bosses',
    title: 'Defeat #383 Sanctum Ultimate Dragon',
    spoilerTitle: 'Defeat #383 Kaiser Dragon',
    detail:
      'Coordinate all 3 parties onto the final switches and survive all 5 Barrier Change lives plus the final Ultima death counter.',
    anchorId: 'boss-sanctum-dragon',
  },
  {
    id: 'gb6-check-diabolos',
    order: 8,
    subTab: 'bonus-espers',
    title: 'Claim Diabolos Magicite',
    detail:
      'Walk north past the Sanctum Ultimate Dragon chamber to collect the 31st and final Advance Esper.',
    spoilerDetail:
      'Walk north past Kaiser Dragon in Kaiser’s Lair to collect the 31st and final Advance Esper.',
    anchorId: 'esper-diabolos',
  },
  {
    id: 'gb6-check-sanctum-rematch',
    order: 9,
    subTab: 'den-bosses',
    title: 'Defeat #384 Sanctum Rematch Superboss',
    spoilerTitle: 'Defeat #384 Omega Weapon',
    detail:
      'Return to Inner Dragon Sanctum on a second trip through Dragons’ Den and overcome all 3 lives to register Bestiary #384.',
    spoilerDetail:
      'Return to Kaiser’s Lair on a second trip through Dragons’ Den and defeat Omega Weapon across all 3 lives for Bestiary #384.',
    anchorId: 'boss-sanctum-rematch',
  },
  {
    id: 'gb6-check-soul-shrine',
    order: 10,
    subTab: 'soul-shrine',
    title: 'Clear the Soul Shrine (128 Battles)',
    detail:
      'Survive all 10 waves on the island west of Mobliz — ending with the Battle #128 rematch — to earn the Master’s Crown.',
    spoilerDetail:
      'Survive all 10 waves on the island west of Mobliz — ending with the Kaiser Dragon rematch at Battle #128 — to earn the Master’s Crown.',
    anchorId: 'soul-shrine-overview',
  },
];

export const ALL_GBA_BONUS_CHECK_IDS: readonly string[] =
  GBA_BONUS_MILESTONES.map((milestone) => milestone.id);

export const GBA_EDITION_COMPARISON: readonly GbaEditionComparisonRow[] = [
  {
    id: 'edition-snes-ps1',
    edition: 'SNES (1994) & PlayStation (1999)',
    releaseWindow: '1994 / 1999',
    esperCount: 27,
    hasBonusEspers: false,
    hasDragonsDen: false,
    hasSoulShrine: false,
    hasExclusiveGear: false,
    evadeBugFixed: false,
    cyanBushidoMenuSelect: false,
    summary:
      'Original release and PlayStation port with 27 Espers (26 held at once after Odin upgrades to Raiden). Physical Evasion is bugged so Magic Evasion handles both physical and magic dodges, Blind and Vanish-Doom bugs exist, Celes’s Runic absorbs Banish and Imp, and Cyan’s Bushido bar freezes battle menus while charging.',
  },
  {
    id: 'edition-gba-advance',
    edition: 'Game Boy Advance (FFVI Advance)',
    releaseWindow: '2006 / 2007',
    esperCount: 31,
    hasBonusEspers: true,
    hasDragonsDen: true,
    hasSoulShrine: true,
    hasExclusiveGear: true,
    evadeBugFixed: true,
    cyanBushidoMenuSelect: false,
    summary:
      'Adds all 4 Bonus Espers, Dragons’ Den (8 upgraded Dragons plus 2 superbosses), the 128-battle Soul Shrine, and 15 exclusive items. Fixes the Evasion, Blind, and Vanish-Doom bugs; Banish and Imp are no longer absorbed by Runic. Cyan’s Bushido still uses the original manual charging bar.',
  },
  {
    id: 'edition-mobile-old-steam',
    edition: 'Discontinued 2014/2015 Mobile & Old Steam',
    releaseWindow: '2014 / 2015 (delisted)',
    esperCount: 31,
    hasBonusEspers: true,
    hasDragonsDen: true,
    hasSoulShrine: true,
    hasExclusiveGear: true,
    evadeBugFixed: true,
    cyanBushidoMenuSelect: true,
    summary:
      'Retains every Advance bonus Esper, dungeon, superboss, and exclusive gear piece, while adding menu-select convenience for Cyan’s Bushido so he charges in the background while allies act. Removed from digital stores when Pixel Remaster launched.',
  },
  {
    id: 'edition-pixel-remaster',
    edition: 'Pixel Remaster (PC, Mobile & Console)',
    releaseWindow: '2022 / 2023',
    esperCount: 27,
    hasBonusEspers: false,
    hasDragonsDen: false,
    hasSoulShrine: false,
    hasExclusiveGear: false,
    evadeBugFixed: true,
    cyanBushidoMenuSelect: true,
    summary:
      'Based on the original 1994 release: contains NONE of the 4 Bonus Espers, Dragons’ Den, Soul Shrine, Advance superbosses, or Advance-exclusive gear. Keeps the Evasion and status bug fixes alongside Cyan’s menu-select Bushido improvement.',
  },
];

export const GBA_BONUS_ESPERS: readonly GbaBonusEsper[] = [
  {
    id: 'esper-leviathan',
    name: 'Leviathan',
    questName: 'The Lord of the Sea',
    unlockLocation: 'Ferry between South Figaro and Nikeah (Second Half)',
    spoilerUnlockLocation:
      'Ferry between South Figaro and Nikeah (World of Ruin)',
    unlockSteps: [
      'After reclaiming the Falcon airship in the Second Half, fly to either South Figaro or Nikeah.',
      'Board the passenger ferry running between the two ports.',
      'Mid-voyage, Leviathan drags the ship underwater and ambushes your party. Defeat it to claim its Magicite.',
    ],
    spoilerUnlockSteps: [
      'After reclaiming the Falcon airship in the World of Ruin, fly to either South Figaro or Nikeah.',
      'Board the passenger ferry running between the two ports.',
      'Mid-voyage, Leviathan drags the ship underwater and ambushes your party. Defeat it to claim its Magicite.',
    ],
    bossName: 'Leviathan',
    bossLevel: 91,
    bossHp: '32,000',
    bossMp: '7,000',
    bossWeaknesses: [],
    bossAbsorbs: ['Water'],
    bossImmunities: [],
    bossTactics:
      'Leviathan opens with Tsunami, casts double Tsunami every 20 seconds, and counters any Magic or Lore command with El Niño (100% chance). Equip Water-absorbing gear (such as Imp equipment or the Uncursed Ultimate Shield) and finish it quickly with physical attacks, Blitz, Tools, Bushido, or Jump instead of Magic or Lore.',
    spoilerBossTactics:
      'Leviathan opens with Tsunami, casts double Tsunami every 20 seconds, and counters any Magic or Lore command with El Niño (100% chance). Equip Water-absorbing gear (such as Imp equipment or Paladin’s Shield) and finish it quickly with physical attacks, Blitz, Tools, Bushido, or Jump instead of Magic or Lore.',
    spells: [{ name: 'Flood', rate: '×2' }],
    levelUpBonus: 'Stamina +2',
    mpCost: 70,
    summonName: 'Tidal Wave',
    summonEffect: '130-power unblockable Water damage to all enemies.',
    extraTip:
      'If Mog missed the Water Harmony dance during the First Half, bring him along — this underwater battle gives him a rare second chance to learn it.',
    spoilerExtraTip:
      'If Mog missed the Water Harmony dance in the World of Balance, bring him along — this underwater battle gives him a rare second chance to learn it.',
  },
  {
    id: 'esper-gilgamesh',
    name: 'Gilgamesh',
    questName: 'The Sword Collector',
    unlockLocation: 'Jidoor Auction House -> Dragon’s Neck Coliseum (Second Half)',
    spoilerUnlockLocation:
      'Jidoor Auction House -> Dragon’s Neck Coliseum (World of Ruin)',
    unlockSteps: [
      'In the Second Half, talk to the townspeople standing outside the Jidoor Auction House to hear rumors of a legendary blade.',
      'Enter the auction and buy Excalipoor for 500,000 Gil (it has a 50% chance to appear in each round).',
      'Fly to the Dragon’s Neck Coliseum and wager Excalipoor to fight Onion Dasher (prize: Merit Award).',
      'Win or lose against Onion Dasher, Gilgamesh immediately crashes the arena and ambushes your full, controllable 4-person party.',
    ],
    spoilerUnlockSteps: [
      'In the World of Ruin, talk to the townspeople standing outside the Jidoor Auction House to hear rumors of a legendary blade.',
      'Enter the auction and buy Excalipoor for 500,000 Gil (it has a 50% chance to appear in each round).',
      'Fly to the Dragon’s Neck Coliseum and wager Excalipoor to fight Onion Dasher (prize: Merit Award).',
      'Win or lose against Onion Dasher, Gilgamesh immediately crashes the arena and ambushes your full, controllable 4-person party.',
    ],
    bossName: 'Gilgamesh',
    bossLevel: 97,
    bossHp: '38,000',
    bossMp: '3,200',
    bossStatsNote: 'Humanoid · Full 4-character controllable ambush',
    bossWeaknesses: [],
    bossAbsorbs: [],
    bossImmunities: [],
    bossSteal: 'Genji Glove 87.5% (7/8) · Genji Shield 12.5% (1/8)',
    bossDrop: 'Genji Helm 87.5% (7/8) · Genji Armor 12.5% (1/8)',
    bossTactics:
      'At 25,600 HP or below, Gilgamesh casts Protect, Shell, and Haste on himself, then attacks with Jump, Blade Dance plus triple Attack, and Throws high-tier swords for 9,999 damage. Dispel his buffs immediately and cast Invisible (Phantom or Vanish) on your party during Phase 2 — every single Phase 2 attack is physical and misses Invisible allies completely.',
    spoilerBossTactics:
      'At 25,600 HP or below, Gilgamesh casts Protect, Shell, and Haste on himself, then attacks with Jump, Blade Dance plus triple Attack, and Throws Lightbringer, Ragnarok, Zantetsuken, or Mutsunokami for 9,999 damage. Dispel his buffs immediately and cast Invisible (Phantom or Vanish) on your party during Phase 2 — every single Phase 2 attack is physical and misses Invisible allies completely.',
    spells: [
      { name: 'Valor', rate: '×5' },
      { name: 'Quick', rate: '×1' },
    ],
    levelUpBonus: 'Strength +2',
    mpCost: 80,
    summonName: 'Sword Arts (4 Random Outcomes)',
    summonEffect:
      '25% chance each for one unblockable hit: Excalipoor (1 fixed damage), Masamune (99-power non-elemental, ignores Defense), Excalibur (120-power Holy, ignores Defense), or Enkidu (200-power non-elemental, ignores Defense).',
  },
  {
    id: 'esper-cactuar',
    name: 'Cactuar',
    questName: 'The Giant Cactuar',
    unlockLocation: 'Desert south of Maranda (Second Half)',
    spoilerUnlockLocation: 'Desert south of Maranda (World of Ruin)',
    unlockSteps: [
      'Speak with the resident in Maranda who mentions sightings of a giant Cactuar.',
      'Fight in the desert south of Maranda until you have defeated 10 regular Cactuars.',
      'Step onto the trigger tile in the southwest corner of the desert to challenge Gigantuar.',
    ],
    bossName: 'Gigantuar',
    bossLevel: 91,
    bossHp: '30,000',
    bossMp: '4,500',
    bossStatsNote: '200 Defense · 200 Magic Defense · 200 Evasion · 200 Magic Evasion',
    bossWeaknesses: [],
    bossAbsorbs: ['Water'],
    bossImmunities: ['Fire'],
    bossTactics:
      'Gigantuar uses 2× 1000 Needles on turns 1–2 and 4× 1000 Needles on turn 3, counters hits with Knockdown (500% physical damage, ~66% chance), and fires 10× 1000 Needles when defeated! Because of its 200 Evasion and 200 Magic Evasion, attack only with Defense-ignoring, unblockable moves (Ultima, Meteor, Fixed Dice, Valiant Knife, Master’s Scroll, Phantom Rush, or Jump). Cast Reraise on at least two characters before landing the final blow so you survive the 10× 1000 Needles death counter.',
    spells: [
      { name: 'Teleport', rate: '×20' },
      { name: 'Vanish', rate: '×10' },
      { name: 'Hastega', rate: '×5' },
    ],
    levelUpBonus: 'Speed +2',
    mpCost: 50,
    summonName: '1000 Needles / 10,000 Needles?',
    summonEffect:
      'Randomly deals either 1,000 or 9,999 unblockable fixed non-elemental damage to all enemies.',
    extraTip:
      'Do not use Water spells here — even though some guides mention a mixed Water tag, Water attacks heal Gigantuar.',
  },
  {
    id: 'esper-diabolos',
    name: 'Diabolos',
    questName: 'Heart of Dragons’ Den',
    unlockLocation: 'Chamber north of Inner Dragon Sanctum (Dragons’ Den)',
    spoilerUnlockLocation:
      'Chamber north of Kaiser’s Lair (deepest room of Dragons’ Den)',
    unlockSteps: [
      'Unlock Dragons’ Den by defeating all 8 original Legendary Dragons.',
      'Clear all 8 upgraded Level 97 Dragons inside Dragons’ Den and coordinate all 3 parties onto the final switches.',
      'Defeat the Sanctum Ultimate Dragon in Inner Dragon Sanctum, then walk north into the chamber behind it to collect the Diabolos Magicite.',
    ],
    spoilerUnlockSteps: [
      'Unlock Dragons’ Den by defeating all 8 original Legendary Dragons.',
      'Clear all 8 upgraded Level 97 Dragons inside Dragons’ Den and coordinate all 3 parties onto the final switches.',
      'Defeat Kaiser Dragon in Kaiser’s Lair, then walk north into the chamber behind it to collect the Diabolos Magicite.',
    ],
    bossName: '#383 Sanctum Ultimate Dragon',
    spoilerBossName: '#383 Kaiser Dragon',
    bossLevel: 97,
    bossHp: '65,500 × 5 lives (327,500 total)',
    bossMp: '60,000',
    bossWeaknesses: ['Changes with Barrier Change (9 states)'],
    bossAbsorbs: ['1 absorbed element per Barrier state'],
    bossImmunities: ['Nullifies the other 6 non-weak elements per Barrier state'],
    bossSteal: 'Celestriad 12.5% (1/8)',
    bossDrop: 'None (Diabolos Magicite waits in the north chamber)',
    bossTactics:
      'See the full 5-life Barrier Change and Life 5 Ultima survival guide on the Den Bosses tab. Equip Ribbons on everyone, abuse Quick to skip counters, and keep Reraise or Runic ready for the 100% parting Ultima.',
    spells: [
      { name: 'Graviga', rate: '×5' },
      { name: 'Gravija', rate: '×3' },
    ],
    levelUpBonus: 'HP +100%',
    mpCost: 80,
    summonName: 'Dark Messenger',
    summonEffect:
      'Unblockable gravity damage to all enemies equal to 15/16 (93.75%) of their current HP; ignores instant-KO protection.',
  },
];

export const DRAGONS_DEN_OVERVIEW: DragonsDenOverview = {
  notice:
    'Exclusive to Game Boy Advance and the discontinued 2014/2015 Mobile & Old Steam versions — not present in Pixel Remaster, SNES, or PlayStation.',
  unlockSummary:
    'Defeat all 8 original Legendary Dragons in the Second Half to receive both the Crusader Magicite and the Stone Tablet key item. Dragons’ Den opens immediately — you do NOT need a Clear Save or final boss victory to enter or finish it.',
  spoilerUnlockSummary:
    'Defeat all 8 original Legendary Dragons in the World of Ruin to receive both the Crusader Magicite and the Stone Tablet key item. Dragons’ Den opens immediately — you do NOT need a Clear Save or final boss victory to enter or finish it.',
  clearSaveRequired: false,
  keyItem: 'Stone Tablet',
  location:
    'Isolated island with a single tree, located due north of the Dragon’s Neck Coliseum (northeast of the Veldt).',
  partyFormat:
    '3 separate parties (up to 12 characters total) swapping control to hold switches, push weights, and unseal new wings.',
  rules: [
    '0 Magic AP: No battle inside Dragons’ Den grants Magic AP. Teach key spells (Reraise, Quick, Ultima, Rasp, Osmose, Reflect, Dispel, Vanish) before you land.',
    'No Veldt or Rages: Enemies found in Dragons’ Den never appear on the Veldt and cannot be learned as Rages.',
    'Two Save Shrines: Shrine of Serenity and Shrine of Repose both offer Save Points and glowing regroup sparkles where all 3 parties can trade gear and members.',
    'Every upgraded Dragon breaks its elemental seal permanently across the dungeon, opening shortcuts and new chambers.',
  ],
  finalSwitchRule:
    'When all 3 parties reach their separate final floor switches in Sanctum Approach, the LAST party to step on its switch is teleported to Inner Dragon Sanctum to fight the boss. Always move your two support parties onto their switches first, and step on the final switch last with your strongest boss-fighting team!',
  spoilerFinalSwitchRule:
    'When all 3 parties reach their separate final floor switches in Kaiser’s Breath, the LAST party to step on its switch is teleported to Kaiser’s Lair to fight Kaiser Dragon (or Omega Weapon on repeat visits). Always move your two support parties onto their switches first, and step on the final switch last with your strongest boss-fighting team!',
};

export const DRAGONS_DEN_SUB_AREAS: readonly DragonsDenSubArea[] = [
  {
    id: 'sub-01-entrance',
    order: 1,
    name: 'Dragons’ Den',
    notableFeatures:
      'Entry cavern where you divide your roster into 3 separate parties to split across the left and right caves.',
    notableLoot: [],
    bossesPresent: [],
  },
  {
    id: 'sub-02-earth-labyrinth',
    order: 2,
    name: 'Earth Labyrinth',
    notableFeatures:
      'Opening eastern and northern caverns housing the first ice and earth seals plus the raised west switch and pillar stairs to Dragon Temple.',
    notableLoot: ['X-Potion', 'Remedy', 'Elixir'],
    bossesPresent: ['Ice Dragon ×4', 'Earth Dragon'],
  },
  {
    id: 'sub-03-shrine-of-serenity',
    order: 3,
    name: 'Shrine of Serenity',
    isSafeHub: true,
    notableFeatures:
      'First Save Point and 3-party regroup sparkle. Use the bridge switch just outside to bring all 3 teams together.',
    notableLoot: [],
    bossesPresent: [],
  },
  {
    id: 'sub-04-burning-labyrinth',
    order: 4,
    name: 'Burning Labyrinth',
    notableFeatures:
      'Lava stepping-stone puzzle requiring two parties to hold separate lava switches while a third crosses to reach Storm Dragon.',
    notableLoot: ['Rename Card', 'Hi-Ether'],
    bossesPresent: ['Storm Dragon'],
  },
  {
    id: 'sub-05-dragon-temple',
    order: 5,
    name: 'Dragon Temple',
    notableFeatures:
      'Central flooded temple with a rideable turtle pond, eastern tomb chamber, central approach door, and 4 inscribed tombstones reading THEK / INGO / FDRA / GONS.',
    notableLoot: [],
    bossesPresent: ['Blue Dragon', 'Gold Dragon'],
  },
  {
    id: 'sub-06-flame-labyrinth',
    order: 6,
    name: 'Flame Labyrinth',
    notableFeatures:
      'Fiery southeast labyrinth holding Red Dragon’s 100-second survival arena, the east switch, and the newly revealed northern passage toward Grand Cavern.',
    notableLoot: ['Teleport Stone', 'Magicite Shard', 'Hidden Megalixir'],
    bossesPresent: ['Red Dragon'],
  },
  {
    id: 'sub-07-grand-cavern',
    order: 7,
    name: 'Grand Cavern',
    notableFeatures:
      'Narrow bridges patrolled by bridge-hopping green figures that knock you down to the Cloister of Trials if touched; clearing Skull Dragon spawns shortcut stairs.',
    notableLoot: ['Celestriad', 'Elixir', 'X-Ether'],
    bossesPresent: ['Skull Dragon'],
  },
  {
    id: 'sub-08-shrine-of-repose',
    order: 8,
    name: 'Shrine of Repose',
    isSafeHub: true,
    notableFeatures:
      'Second Save Point and 3-party regroup sparkle tucked off Grand Cavern — your main staging base for the deeper half of the dungeon.',
    notableLoot: [],
    bossesPresent: [],
  },
  {
    id: 'sub-09-cloister-of-trials',
    order: 9,
    name: 'Cloister of Trials',
    isOptional: true,
    notableFeatures:
      'Optional pitfall chamber beneath the Grand Cavern bridges containing 5 respawning Bestiary mini-bosses: Earth Eater, Malboro Menace, Gargantua, Dark Behemoth, and Abyss Worm.',
    notableLoot: ['Bestiary entries for 5 Advance mini-bosses'],
    bossesPresent: [
      'Earth Eater',
      'Malboro Menace',
      'Gargantua',
      'Dark Behemoth',
      'Abyss Worm',
    ],
  },
  {
    id: 'sub-10-inner-eye-labyrinth',
    order: 10,
    name: 'Inner Eye Labyrinth',
    notableFeatures:
      'Weight-drop and stepping-stone coordination puzzle. Inspect the wall between the two lava "eyes" to trigger a hidden switch opening Holy Palace.',
    notableLoot: ['Force Armor', 'X-Potion'],
    bossesPresent: [],
  },
  {
    id: 'sub-11-holy-palace',
    order: 11,
    name: 'Holy Palace',
    notableFeatures:
      'Radiant chamber unlocked by the hidden wall switch between the lava pools in Inner Eye Labyrinth.',
    notableLoot: ['Magus Robe'],
    bossesPresent: ['Holy Dragon'],
  },
  {
    id: 'sub-12-temple-cloister',
    order: 12,
    name: 'Dragon Temple - Cloister',
    notableFeatures:
      'Secret wing unlocked by carving THEK INGO FDRA GONS onto the blank northeast tombstone in Dragon Temple. Holds the floor switch that opens Wing 2 of the Treasure Room.',
    notableLoot: ['Elixir', 'Phoenix Down', 'Ribbon'],
    bossesPresent: [],
  },
  {
    id: 'sub-13-temple-treasure-room',
    order: 13,
    name: 'Dragon Temple - Treasure Room',
    notableFeatures:
      'Two-wing vault packed with Advance-exclusive gear and 3 Monster-in-a-Box chests: Plague (Angel Brush), Neslug (Gungnir), and Flan Princess ×5 (Oborozuki).',
    notableLoot: [
      'Ribbon',
      'Bone Wrist',
      'Stardust Rod',
      'Dueling Mask',
      'Genji Glove',
      'Crystal Orb',
      'Angel Brush (Plague)',
      'Gungnir (Neslug)',
      'Oborozuki (Flan Princess ×5)',
    ],
    bossesPresent: ['Plague', 'Neslug', 'Flan Princess ×5'],
  },
  {
    id: 'sub-14-sanctum-approach',
    order: 14,
    name: 'Sanctum Approach',
    spoilerName: 'Kaiser’s Breath',
    notableFeatures:
      'Three separate linear corridors leading to the 3 final floor switches. Remember: the last party to step on its switch is teleported to the sanctum boss!',
    notableLoot: [],
    bossesPresent: [],
  },
  {
    id: 'sub-15-inner-sanctum',
    order: 15,
    name: 'Inner Dragon Sanctum',
    spoilerName: 'Kaiser’s Lair',
    notableFeatures:
      'Deepest chamber of Dragons’ Den. First visit: face the Sanctum Ultimate Dragon and claim Diabolos north of the arena. Second and later visits: face the Sanctum Rematch Superboss.',
    spoilerNotableFeatures:
      'Deepest chamber of Dragons’ Den. First visit: defeat Kaiser Dragon and walk north for the Diabolos Magicite. Second and later visits: battle Omega Weapon for Bestiary #384.',
    notableLoot: ['Diabolos Magicite (north chamber after 1st victory)'],
    bossesPresent: [
      '#383 Sanctum Ultimate Dragon (1st trip)',
      '#384 Sanctum Rematch Superboss (2nd+ trip)',
    ],
    spoilerBossesPresent: [
      '#383 Kaiser Dragon (1st trip)',
      '#384 Omega Weapon (2nd+ trip)',
    ],
  },
];

export const DRAGONS_DEN_ROUTE_PHASES: readonly DragonsDenRoutePhase[] = [
  {
    id: 'phase-01-opening',
    phaseNumber: 1,
    title: 'Ice Dragon ×4, Storm Dragon & Earth Dragon -> Shrine of Serenity',
    dragonsCleared: ['Ice Dragon ×4', 'Storm Dragon', 'Earth Dragon'],
    steps: [
      'Send Party 1 into the right cave (Earth Labyrinth), defeat Ice Dragon ×4 to break the Seals of Ice, and park them on the raised west floor switch.',
      'Send Party 2 into the left cave -> middle door and step on the lava switch so Party 3 can pick up the Rename Card.',
      'Send Party 3 through the right cave into Burning Labyrinth to hold the west switch, then move Party 1 back out and through the left cave -> east door to hold the second lava switch.',
      'Move Party 2 through the left cave -> west door, cross the raised stepping stones, and defeat Storm Dragon to break the Seal of Wind.',
      'Continue with Party 2 into the deeper Earth Labyrinth to defeat Earth Dragon (breaking the Seal of Earth), unlock Shrine of Serenity, and step on the bridge switch outside so all 3 parties regroup and save.',
    ],
  },
  {
    id: 'phase-02-blue-red',
    phaseNumber: 2,
    title: 'Blue Dragon & Red Dragon',
    dragonsCleared: ['Blue Dragon', 'Red Dragon'],
    steps: [
      'Send one party down the newly unsealed pillar stairs in Earth Labyrinth to enter Dragon Temple.',
      'Ride the turtle north across the pond and defeat Blue Dragon to break the Seals of Water.',
      'Regroup at Shrine of Serenity and prepare a party with Fire absorption, Reraise, and Celes’s Runic.',
      'Head southeast into Flame Labyrinth, survive Red Dragon’s 100-second timer to break the Seals of Fire, grab the hidden Megalixir, and leave a party holding the east switch.',
    ],
  },
  {
    id: 'phase-03-skull-holy',
    phaseNumber: 3,
    title: 'Skull Dragon, Inner Eye Puzzle & Holy Dragon',
    dragonsCleared: ['Skull Dragon', 'Holy Dragon'],
    steps: [
      'Move Party 1 into Flame Labyrinth through the newly opened northern passage and stand on the switch so Party 2 can take the eastern north exit into Grand Cavern.',
      'Save at Shrine of Repose, cross the green-figure bridges carefully (grabbing the Celestriad chest), and defeat Skull Dragon by draining its 14,000 MP to break the Seal of Darkness and spawn shortcut stairs.',
      'Move Party 2 into Inner Eye Labyrinth, push the heavy weight onto its switch, and hold the west switch while Party 1 enters from Flame Labyrinth and crosses the stepping stones.',
      'Regroup everyone at Shrine of Repose, then inspect the wall directly between the two lava pools in Inner Eye Labyrinth to open Holy Palace and defeat Holy Dragon (breaking the Seal of Heaven).',
    ],
    puzzleCallout:
      'Optional detour: letting a bridge-hopping green figure knock you off a Grand Cavern bridge drops you into the Cloister of Trials to hunt 5 respawning Advance mini-bosses for Bestiary completion.',
  },
  {
    id: 'phase-04-gold-treasure',
    phaseNumber: 4,
    title: 'Gold Dragon, Tombstone Code & Dragon Temple Treasure Room',
    dragonsCleared: ['Gold Dragon'],
    steps: [
      'Return all 3 parties to Dragon Temple (teleport out or backtrack via the shortcuts) and defeat Gold Dragon in the eastern tomb room to break the Seals of Lightning.',
      'Inspect all 4 inscribed tombstones in Dragon Temple to read the four fragments: THEK, INGO, FDRA, and GONS.',
      'Walk to the blank tombstone in the northeast corner and carve THEK INGO FDRA GONS to unlock Dragon Temple - Cloister and the Treasure Room.',
      'Send Party 3 into Treasure Room Wing 1 to collect Ribbon, Bone Wrist, Stardust Rod, Plague (Angel Brush), and Neslug (Gungnir), then park Party 3 on the Cloister floor switch.',
      'Send Party 1 into Treasure Room Wing 2 to collect Dueling Mask, Genji Glove, Crystal Orb, and defeat Flan Princess ×5 for Oborozuki.',
    ],
    puzzleCallout:
      'Tombstone phrase: carve THEK INGO FDRA GONS ("THE KING OF DRAGONS") in that exact 4-block order on the blank northeast stone.',
  },
  {
    id: 'phase-05-final-switches',
    phaseNumber: 5,
    title: 'Final 3-Party Switch Coordination -> Inner Dragon Sanctum',
    spoilerTitle: 'Kaiser’s Breath 3-Switch Coordination -> Kaiser’s Lair',
    dragonsCleared: ['All 8 Elemental Seals Broken'],
    steps: [
      'Park Party 1 on the darkened tile west of the carved tomb in Dragon Temple to open the central door for Party 2 (shortest route to Final Switch #1).',
      'Send Party 3 west by turtle to Grand Cavern -> Inner Eye Labyrinth and hold the stepping-stone switch so Party 1 can reach the northwest Save Point and enter Corridor #2.',
      'Move Party 3 back to Grand Cavern and take Skull Dragon’s shortcut stairs west to enter Corridor #3.',
      'CRITICAL: Have your two support parties step onto their switches FIRST, and step onto the third switch LAST with your main boss-fighting party!',
    ],
    spoilerSteps: [
      'Park Party 1 on the darkened tile west of the carved tomb in Dragon Temple to open the central door for Party 2 (shortest route to Kaiser’s Breath #1).',
      'Send Party 3 west by turtle to Grand Cavern -> Inner Eye Labyrinth and hold the stepping-stone switch so Party 1 can reach the northwest Save Point and enter Kaiser’s Breath #2.',
      'Move Party 3 back to Grand Cavern and take Skull Dragon’s shortcut stairs west to enter Kaiser’s Breath #3.',
      'CRITICAL: Have your two support parties step onto their switches FIRST, and step onto the third switch LAST with the party you want teleported into Kaiser’s Lair!',
    ],
    puzzleCallout:
      'Last-party rule: whichever party activates the 3rd switch is immediately teleported to the sanctum boss arena. Double-check Ribbons, Quick, and Reraise on that party before stepping on the final pad!',
  },
];

export const GBA_EXCLUSIVE_GEAR: readonly GbaExclusiveGearItem[] = [
  {
    id: 'gear-apocalypse',
    name: 'Apocalypse',
    category: 'weapon',
    itemType: 'Sword',
    wearer: 'Terra',
    primaryStat: '250 ATK',
    statBonuses: 'STR +7, MAG +7, EVA +20%, M.EVA +20%',
    specialEffects:
      'Spends MP for automatic critical hits; compatible with Runic, Bushido, and two-handed grip.',
    source: 'Guaranteed drop: Red Dragon (Flame Labyrinth)',
    coliseumSwap: 'Bet Save the Queen vs. Brachiosaur',
  },
  {
    id: 'gear-save-the-queen',
    name: 'Save the Queen',
    category: 'weapon',
    itemType: 'Sword',
    wearer: 'Celes',
    primaryStat: '240 ATK',
    statBonuses: 'MAG +7, SPD +4, STA +3, EVA +40%, M.EVA +40%',
    specialEffects:
      'Compatible with Runic, Bushido, and two-handed grip; huge Magic Evasion boost.',
    source: 'Guaranteed drop: Blue Dragon (Dragon Temple)',
    coliseumSwap: 'Bet Apocalypse vs. Fiend Dragon',
  },
  {
    id: 'gear-zwill-crossblade',
    name: 'Zwill Crossblade',
    category: 'weapon',
    itemType: 'Dagger',
    wearer: 'Locke',
    primaryStat: '220 ATK',
    statBonuses: 'SPD +7, STR +3, STA +3, EVA +30%, M.EVA +20%',
    specialEffects:
      'Wind-elemental; 25% chance to cast Sleep; compatible with Runic and two-handed grip.',
    source: 'Guaranteed drop: Gold Dragon (Dragon Temple)',
    coliseumSwap: 'Bet Oborozuki vs. Outsider',
  },
  {
    id: 'gear-oborozuki',
    name: 'Oborozuki',
    category: 'weapon',
    itemType: 'Ninja Dagger',
    wearer: 'Shadow',
    primaryStat: '225 ATK',
    statBonuses: 'STR +7, SPD +7, EVA +50%, M.EVA +10%',
    specialEffects:
      'Massive +50% Physical Evasion; compatible with Runic and two-handed grip.',
    source: 'Drop: Flan Princess ×5 (Dragon Temple - Treasure Room)',
    coliseumSwap: 'Bet Zwill Crossblade vs. Tonberry',
  },
  {
    id: 'gear-zanmato',
    name: 'Zanmato',
    category: 'weapon',
    itemType: 'Katana',
    wearer: 'Cyan',
    primaryStat: '245 ATK',
    statBonuses: 'STR +7, STA +7, EVA +30%',
    specialEffects:
      'Holy-elemental; compatible with Runic, Bushido, and two-handed grip.',
    source: 'Guaranteed drop: Holy Dragon (Holy Palace)',
    coliseumSwap: 'Bet Godhand vs. Great Behemoth',
  },
  {
    id: 'gear-longinus',
    name: 'Longinus',
    category: 'weapon',
    itemType: 'Spear',
    wearer: 'Edgar',
    primaryStat: '235 ATK',
    statBonuses: 'STR +7, SPD +3, STA +3',
    specialEffects: 'Compatible with Runic and two-handed grip.',
    source: 'Guaranteed drop: Storm Dragon (Burning Labyrinth)',
    coliseumSwap: 'Bet Gungnir at Dragon’s Neck Coliseum',
    caveat: 'Does NOT grant the standard 2× Spear Jump damage bonus.',
  },
  {
    id: 'gear-gungnir',
    name: 'Gungnir',
    category: 'weapon',
    itemType: 'Spear',
    wearer: 'Mog',
    primaryStat: '240 ATK',
    statBonuses: 'STA +7, MAG +7',
    specialEffects: 'Compatible with Runic and two-handed grip.',
    source: 'Drop: Neslug (Dragon Temple - Treasure Room)',
    coliseumSwap: 'Bet Longinus at Dragon’s Neck Coliseum',
    caveat: 'Does NOT grant the standard 2× Spear Jump damage bonus.',
  },
  {
    id: 'gear-godhand',
    name: 'Godhand',
    category: 'weapon',
    itemType: 'Claw',
    wearer: 'Sabin',
    primaryStat: '220 ATK',
    statBonuses: 'STR +7, STA +7, SPD +3',
    specialEffects: 'Holy-elemental claw.',
    source: 'Guaranteed drop: Earth Dragon (Earth Labyrinth)',
    coliseumSwap: 'Bet Zanmato vs. Yojimbo',
  },
  {
    id: 'gear-scorpion-tail',
    name: 'Scorpion Tail',
    category: 'weapon',
    itemType: 'Mace / Flail',
    wearer: 'Hidden Mime Ally',
    spoilerWearer: 'Gogo',
    primaryStat: '225 ATK',
    statBonuses: 'STR +4, SPD +4, STA +4, MAG +4',
    specialEffects:
      'Poison-elemental; 25% chance to cast Bio; full damage from the back row; compatible with two-handed grip.',
    source: 'Guaranteed drop: Skull Dragon (Grand Cavern)',
    coliseumSwap: 'Bet Final Trump vs. Ahriman',
  },
  {
    id: 'gear-final-trump',
    name: 'Final Trump',
    category: 'weapon',
    itemType: 'Gambler',
    wearer: 'Setzer',
    primaryStat: '215 ATK',
    statBonuses: 'SPD +4, STA +4, STR +3',
    specialEffects:
      'Spends MP for automatic critical hits; full damage from the back row.',
    source: 'Guaranteed drop: Ice Dragon ×4 (Earth Labyrinth)',
    coliseumSwap: 'Bet Scorpion Tail vs. Vector Chimera',
  },
  {
    id: 'gear-stardust-rod',
    name: 'Stardust Rod',
    category: 'weapon',
    itemType: 'Rod',
    wearer: 'Strago',
    primaryStat: '180 ATK',
    statBonuses: 'MAG +7, STA +4',
    specialEffects:
      '25% chance to cast single-target Meteor; compatible with two-handed grip.',
    source: 'Chest: Dragon Temple - Treasure Room (Wing 1)',
    coliseumSwap: 'Bet Angel Brush vs. Gamma',
  },
  {
    id: 'gear-angel-brush',
    name: 'Angel Brush',
    category: 'weapon',
    itemType: 'Brush',
    wearer: 'Relm',
    primaryStat: '170 ATK',
    statBonuses: 'MAG +7, SPD +7',
    specialEffects:
      '25% chance to cast Confuse; compatible with two-handed grip.',
    source: 'Drop: Plague (Dragon Temple - Treasure Room)',
    coliseumSwap: 'Bet Stardust Rod vs. Dark Force',
  },
  {
    id: 'gear-dueling-mask',
    name: 'Dueling Mask',
    category: 'hat',
    itemType: 'Hat',
    wearer: 'Gau',
    primaryStat: '40 DEF / 40 M.DEF',
    statBonuses: 'Max HP +25%, STR/SPD/STA/MAG +6, EVA/M.EVA +10%',
    specialEffects:
      'Halves damage from all 8 elements (Fire, Ice, Lightning, Water, Earth, Wind, Poison, Holy).',
    source: 'Chest: Dragon Temple - Treasure Room (Wing 2)',
    coliseumSwap: 'Bet Bone Wrist vs. Duel Armor',
  },
  {
    id: 'gear-bone-wrist',
    name: 'Bone Wrist',
    category: 'relic',
    itemType: 'Relic',
    wearer: 'Hidden Yeti Ally',
    spoilerWearer: 'Umaro',
    primaryStat: '+10 DEF / +10 M.DEF',
    statBonuses:
      'Max HP +50%, Strength +50%, STR/SPD/STA/MAG +5, EVA/M.EVA +10%',
    specialEffects:
      'Boosts physical and magic damage by 25% and makes attacks unblockable with perfect accuracy.',
    source: 'Chest: Dragon Temple - Treasure Room (Wing 1)',
    coliseumSwap: 'Bet Dueling Mask vs. Daedalus',
  },
  {
    id: 'gear-excalipoor',
    name: 'Excalipoor',
    category: 'weapon',
    itemType: 'Sword',
    wearer: 'Terra, Locke, Edgar, Celes',
    primaryStat: '1 ATK (Perfect Hit)',
    statBonuses: 'None',
    specialEffects:
      'Works with Runic, Bushido, and two-handed grip; wagering it at the Dragon’s Neck Coliseum triggers the Gilgamesh ambush.',
    source: 'Buy at Jidoor Auction House for 500,000 Gil (50% auction spawn)',
    coliseumSwap: 'Wager vs. Onion Dasher -> Merit Award + Gilgamesh ambush',
  },
];

export const UPGRADED_DRAGONS: readonly UpgradedDragonBoss[] = [
  {
    id: 'redux-ice-dragon',
    order: 1,
    name: 'Ice Dragon ×4',
    location: 'Earth Labyrinth',
    level: 97,
    hp: '32,000 each',
    mp: '20,000',
    weaknesses: ['Fire'],
    absorbs: ['Ice'],
    mpKillable: true,
    gimmick:
      'Splits into 4 mirror images at battle start. Each time you defeat one copy, the survivors escalate to Freezing Dust, Absolute Zero, Avalanche, Northern Cross, and death counters.',
    winningTactic:
      'Equip Ice-absorbing or Ice-nullifying gear (Ice Shield, Flame Shield, or Uncursed Ultimate Shield). Chip all 4 copies down evenly with single-target Firaga, then defeat all 4 at once with multi-target Firaga or Meltdown.',
    spoilerWinningTactic:
      'Equip Ice-absorbing or Ice-nullifying gear (Ice Shield, Flame Shield, or Paladin’s Shield). Chip all 4 copies down evenly with single-target Firaga, then defeat all 4 at once with multi-target Firaga or Meltdown.',
    guaranteedReward: 'Final Trump',
    rewardWearer: 'Setzer',
  },
  {
    id: 'redux-storm-dragon',
    order: 2,
    name: 'Storm Dragon',
    location: 'Burning Labyrinth',
    level: 97,
    hp: '62,000',
    mp: '10,000',
    weaknesses: ['Lightning'],
    absorbs: ['Wind'],
    mpKillable: false,
    gimmick:
      '200 Evasion, 80 Magic Evasion, 90 Speed, and innate Float. Below 25,600 HP it tries to apply Haste and Image and acts twice per turn (Aero, Cyclonic, Tornado, and double Icarus Wing at 300% damage).',
    winningTactic:
      'Rely on unblockable attacks (Ultima, Meteor, Flood, Phantom Rush, Jump, Throw, Master’s Scroll, or Flare Star Rage) while defending against Wind with Fenrir, Protect, and Shell.',
    guaranteedReward: 'Longinus',
    rewardWearer: 'Edgar',
  },
  {
    id: 'redux-earth-dragon',
    order: 3,
    name: 'Earth Dragon',
    location: 'Earth Labyrinth',
    level: 97,
    hp: '58,000',
    mp: '24,000',
    weaknesses: ['Water', 'Wind'],
    absorbs: ['Earth'],
    mpKillable: false,
    gimmick:
      'If any party member has Float, it loops 50 Gs -> Magnitude 8 -> Quake. Below 25,600 HP it enrages into pure physical attacks: 4× Attack, 2× Savage (400% damage), and a 100% physical counter.',
    winningTactic:
      'Equip Angel Wings (its innate Float cannot be stripped by 50 Gs) to stall Phase 1 safely, then cast Invisible (Phantom or Vanish) in Phase 2 — Earth Dragon stops casting magic completely once enraged!',
    guaranteedReward: 'Godhand',
    rewardWearer: 'Sabin',
  },
  {
    id: 'redux-blue-dragon',
    order: 4,
    name: 'Blue Dragon',
    location: 'Dragon Temple',
    level: 97,
    hp: '57,000',
    mp: '16,000',
    weaknesses: ['Lightning'],
    absorbs: ['Water'],
    mpKillable: false,
    gimmick:
      'Whenever any ally has Protect, Shell, or Haste, Blue Dragon inflicts Blind, Poison, Stop, and Slow on itself and casts Rippler to swap those ailments onto that ally.',
    winningTactic:
      'Put a Ribbon and Haste on your first party member: Ribbon blocks Rippler, leaving Blue Dragon stuck with Slow, Blind, and Poison while your team fries it with Thundaga!',
    guaranteedReward: 'Save the Queen',
    rewardWearer: 'Celes',
  },
  {
    id: 'redux-red-dragon',
    order: 5,
    name: 'Red Dragon',
    location: 'Flame Labyrinth',
    level: 97,
    hp: '59,000',
    mp: '12,000',
    weaknesses: ['Ice', 'Water'],
    absorbs: ['Fire'],
    mpKillable: false,
    gimmick:
      'Completely invincible on a 100-second survival timer! Unleashes 3-action fire turns (Firaga, Meltdown, Flare), 8× physical Attacks, Blaze, and Flare Star. At 100 seconds it casts Ultima followed by Flare, then collapses automatically.',
    winningTactic:
      'Equip Fire absorption or immunity plus Protect and Fenrir (Image). Keep Reraise on at least two allies — or time Celes’s Runic — to survive the 100-second Ultima and Flare finisher. (Casting Quick while Reraise is active also lets you wait out the timer safely.)',
    guaranteedReward: 'Apocalypse',
    rewardWearer: 'Terra',
  },
  {
    id: 'redux-skull-dragon',
    order: 6,
    name: 'Skull Dragon',
    location: 'Grand Cavern',
    level: 97,
    hp: '61,000',
    mp: '14,000',
    weaknesses: ['Fire', 'Holy'],
    absorbs: ['Poison'],
    mpKillable: true,
    gimmick:
      'Cannot be defeated through HP damage — it revives to full HP every time its HP hits 0! You must drain all 14,000 MP to win. Attacks with Fear (Zombie), Lv. 5 Death, and Disaster.',
    winningTactic:
      'Equip Ribbons on everyone plus Safety Bit or Memento Ring if your level is a multiple of 5, then spam Rasp and Osmose (Dualcast and Quick speed up the MP drain dramatically).',
    guaranteedReward: 'Scorpion Tail',
    rewardWearer: 'Hidden Mime Ally',
    spoilerRewardWearer: 'Gogo',
    statCaveat:
      'Reference guides differ on EXP earned here (0 EXP vs. 7,550 EXP); Gil and Magic AP are 0 across all 8 upgraded Dragons.',
  },
  {
    id: 'redux-holy-dragon',
    order: 7,
    name: 'Holy Dragon',
    location: 'Holy Palace',
    level: 97,
    hp: '55,000',
    mp: '22,000',
    weaknesses: [],
    absorbs: ['Holy'],
    mpKillable: false,
    gimmick:
      'Innate Regen; escalates after 20 seconds to multi-Saintly Beam, Holy, and Heavenly Wrath (300% damage). Every hit triggers independent counters: Curaga on itself (~66% chance) and Heartless Angel (~33% chance).',
    winningTactic:
      'Cast Reflect on Holy Dragon so its Curaga counters bounce onto your party! Use Quick (attack on your first turn, heal or buff on your second turn to skip counters) or Strago’s Force Field to shut down Holy damage.',
    spoilerWinningTactic:
      'Cast Reflect on Holy Dragon so its Curaga counters bounce onto your party! Use Quick (attack on your first turn, heal or buff on your second turn to skip counters) or Strago’s/Gogo’s Force Field to shut down Holy damage.',
    guaranteedReward: 'Zanmato',
    rewardWearer: 'Cyan',
    statCaveat:
      'Most stat tables list 55,000 HP and 22,000 MP, though one major walkthrough lists 45,000 HP and 10,000 MP.',
  },
  {
    id: 'redux-gold-dragon',
    order: 8,
    name: 'Gold Dragon',
    location: 'Dragon Temple',
    level: 97,
    hp: '60,000',
    mp: '18,000',
    weaknesses: ['Water'],
    absorbs: ['Lightning'],
    mpKillable: true,
    gimmick:
      'Permanent Runic status absorbs almost every offensive and healing Magic spell! Below 25,600 HP it gains Protect and adds Mighty Claw (Confuse), Plasma, and Wave Cannon.',
    winningTactic:
      'Equip Lightning absorption and Confuse immunity, then attack with moves Runic cannot absorb: Flood, Meteor, Quake, Meltdown, physical attacks, Blitz, Water Scrolls via Throw, Lore, and Summons.',
    guaranteedReward: 'Zwill Crossblade',
    rewardWearer: 'Locke',
  },
];

export const SANCTUM_SUPERBOSSES: readonly SanctumSuperboss[] = [
  {
    id: 'boss-sanctum-dragon',
    bestiaryNo: '#383',
    name: 'Sanctum Ultimate Dragon',
    spoilerName: 'Kaiser Dragon',
    location: 'Inner Dragon Sanctum (Dragons’ Den)',
    spoilerLocation: 'Kaiser’s Lair (deepest chamber of Dragons’ Den)',
    unlockTrigger:
      'Break all 8 elemental seals inside Dragons’ Den and step on all 3 final switches in Sanctum Approach (the last party to step on its switch fights the boss).',
    spoilerUnlockTrigger:
      'Break all 8 elemental seals inside Dragons’ Den and step on all 3 final switches in Kaiser’s Breath (the last party to step on its switch teleports to Kaiser’s Lair).',
    level: 97,
    lives: 5,
    hpPerLife: '65,500',
    effectiveHp: '327,500',
    mp: '60,000',
    statsLine:
      '200 DEF · 200 M.DEF · 0 EVA · 0 M.EVA · 90 Speed · Innate Float',
    mpKillable: false,
    steal: 'Celestriad 12.5% (1/8)',
    drop: 'None',
    openingAndCycle:
      'Uses Barrier Change immediately at battle start, whenever 30 seconds pass on Lives 1–4, or whenever HP hits 0 on Lives 1–4. Each Barrier Change advances it by 1 life and resets HP to 65,500 across 9 possible elemental weakness states.',
    barrierStates: [
      {
        weakness: 'Fire-weak',
        attacks: 'Firaga, Meteor, Flare, Meltdown, Flare Star',
        counter: 'Southern Cross (~66%)',
      },
      {
        weakness: 'Ice-weak',
        attacks: 'Blizzaga, Absolute Zero, Avalanche, Northern Cross',
        counter: 'Freezing Dust (~66%)',
      },
      {
        weakness: 'Lightning-weak',
        attacks: 'Plasma, Thundaga, Gigavolt',
        counter: 'Wave Cannon (~66%)',
      },
      {
        weakness: 'Poison-weak',
        attacks:
          'Scintillation, Venomist, Doom, Lullaby, Crypt Dust, Disaster, Cloudy Heaven',
        counter: 'Bio (~66%)',
      },
      {
        weakness: 'Wind-weak',
        attacks: 'Attack, Aero, Tornado, Cyclonic',
        counter: 'Wind Slash (~66%)',
      },
      {
        weakness: 'Holy-weak',
        attacks:
          'Reflect + Reflect ???, Protect / Shell / Haste, Lv.? Holy, Holy',
        counter: 'Hyperdrive (~66%)',
      },
      {
        weakness: 'Earth-weak',
        attacks: 'Multi-Attack, Last Breath (800% damage)',
        counter: 'Quake (reported in some guides; none listed in others)',
      },
      {
        weakness: 'Water-weak',
        attacks: 'Aqua Breath, El Niño, Tsunami, Flash Rain',
        counter: 'Acid Rain (reported in some guides; none listed in others)',
      },
      {
        weakness: 'No elemental weakness',
        attacks: 'Attack, Shockwave, Metal Cutter, Blaster, Trine',
        counter: 'Attack (~66%)',
      },
    ],
    phases: [
      {
        label: 'Lives 1–4 (Barrier Change Rotation)',
        hp: '65,500 HP per life (4 lives)',
        behavior:
          'Cycles randomly among the 9 Barrier Change states at battle start, every 30 seconds, or when a life reaches 0 HP. Each state shifts both its weakness and its spell list.',
        counter: 'Element-matched counterattack (~66% chance on damage)',
      },
      {
        label: 'Life 5 (Final Form)',
        hp: '65,500 HP',
        signatureMove: 'Heartless Angel (~66%) + Mind Blast (~33%) every 15s',
        behavior:
          'Turns cycle through Meltdown / Quake / Hyperdrive -> Flash Rain / Gale Cut / Absolute Zero -> 2× Attack + Last Breath.',
        counter: 'Last Breath (~33%) or Revenge Blast (~33%) on any damage',
        phaseEndCounter:
          '100% parting Ultima (~6,000+ damage to all allies) upon defeat!',
      },
    ],
    deathCounter:
      'Casts Ultima (100% chance, ~6,000+ damage to everyone) the instant its 5th life falls!',
    winningSetup: [
      'Equip Ribbons on all 4 characters and keep Protect, Shell, Haste, and Fenrir active.',
      'Use Quick to deal damage on your first extra turn and heal or buff on your second turn — ending with a non-damaging action skips its brutal counters.',
      'Lean on Defense-ignoring damage that works across every Barrier state: Ultima, Fixed Dice, Valiant Knife, Ultima Weapon, and Flare.',
      'Keep Reraise active on multiple allies (or time Celes’s Runic) during Life 5 so the parting Ultima cannot wipe you at the finish line.',
    ],
    rewardSummary:
      'Walk north into the chamber behind the arena to claim Diabolos Magicite, unlock the Soul Shrine (alongside Clear Data), and spawn the Sanctum Rematch Superboss on your next visit.',
    spoilerRewardSummary:
      'Walk north into the chamber behind Kaiser’s Lair to claim Diabolos Magicite, unlock the Soul Shrine (alongside Clear Data), and spawn Omega Weapon on your next trip to Kaiser’s Lair.',
  },
  {
    id: 'boss-sanctum-rematch',
    bestiaryNo: '#384',
    name: 'Sanctum Rematch Superboss',
    spoilerName: 'Omega Weapon',
    location: 'Inner Dragon Sanctum (2nd+ Dragons’ Den trip)',
    spoilerLocation: 'Kaiser’s Lair (2nd and later visits to Dragons’ Den)',
    unlockTrigger:
      'Defeat the Sanctum Ultimate Dragon once, leave Dragons’ Den, and return to Inner Dragon Sanctum on a second trip.',
    spoilerUnlockTrigger:
      'Defeat Kaiser Dragon once, exit Dragons’ Den, and return to Kaiser’s Lair on a second trip.',
    level: 97,
    lives: 3,
    hpPerLife: '65,000',
    effectiveHp: '195,000',
    mp: '65,000',
    statsLine:
      '111 ATK · 222 DEF · 222 M.DEF · 55 EVA · 55 M.EVA · 88 Speed · Innate Float',
    mpKillable: true,
    steal: 'Megalixir 12.5% (1/8)',
    drop: 'Murakumo',
    dropCaveat:
      'Most guides list Murakumo as a 12.5% (1/8) rare drop, while one major reference lists it as a 100% drop.',
    openingAndCycle:
      'Opens with Lv.? Holy. Every 20 seconds it flashes "Focusing energy" (buffing Protect, Shell, and Haste), then unleashes its current life’s signature attack on the next turn: Grand Delta (Life 1), Mind Blast (Life 2), or Forsaken (Life 3).',
    phases: [
      {
        label: 'Life 1',
        hp: '65,000 HP',
        signatureMove: 'Grand Delta (every 20s after Focusing energy)',
        behavior:
          'Uses Meteor, Quake, Aero, Flare Star, Tornado, Tsunami, Lv. 3 Confuse, Lv. 4 Flare, and Lv. 5 Death above 32,000 HP, then adds Southern Cross at 32,000 HP or below.',
        counter: 'Dischord (~33%) or Freezing Dust (~66%)',
        phaseEndCounter: 'Vengeance (dispels every buff on your party)',
      },
      {
        label: 'Life 2',
        hp: '65,000 HP',
        signatureMove: 'Mind Blast (every 20s after Focusing energy)',
        behavior:
          'Uses Atomic Ray, Absolute Zero, Delta Attack, Wave Cannon, Gravity Bomb, Magnitude 8, Metal Cutter, Blaster, and Launcher.',
        counter: 'Attack / Missile + Missile / Blaster',
        phaseEndCounter: 'Heartless Angel (100% chance — drops party HP to 1)',
      },
      {
        label: 'Life 3 (Double-Act Finale)',
        hp: '65,000 HP',
        signatureMove: 'Forsaken (every 20s after Focusing energy)',
        behavior:
          'Acts TWICE every turn, mixing Life 2 and Life 1 spells (including Lv. 3 Confuse, Lv. 4 Flare, Lv. 5 Death, and Lv.? Holy).',
        counter:
          'Signature 150%-damage physical finisher, Freezing Dust + finisher, or Blaster',
        spoilerCounter:
          'Omega Drive (150% damage), Freezing Dust + Omega Drive, or Blaster',
      },
    ],
    winningSetup: [
      'Equip Ribbons on all 4 characters and avoid party levels divisible by 4 or 5 (or wear Safety Bit / Memento Ring against Lv. 5 Death).',
      'Skip heavy buffing during Life 1 because Vengeance strips all buffs when Life 1 ends; apply Protect, Shell, Haste, and Reraise once Life 2 begins.',
      'Heal immediately after Life 2’s Heartless Angel before Life 3’s double-actions start.',
      'Use Quick (attack Turn 1, heal or buff Turn 2) with Ultima, Fixed Dice, or Master’s Scroll to bypass its brutal counterattacks. (It can technically be defeated at 0 MP, but draining 65,000 MP is much slower than HP damage.)',
    ],
    rewardSummary:
      'Awards no Key Item, Esper, or cutscene on Game Boy Advance — only the Murakumo drop and Bestiary #384 completion (the discontinued 2014/2015 Mobile & Old Steam release also awarded the "Congratulations!" achievement).',
  },
];

export const SOUL_SHRINE_OVERVIEW: SoulShrineOverview = {
  notice:
    'Exclusive to Game Boy Advance and the discontinued 2014/2015 Mobile & Old Steam versions — not included in Pixel Remaster, SNES, or PlayStation.',
  location:
    'Isolated island immediately west of Mobliz (not south of Mobliz).',
  unlockCondition:
    'Requires Clear Data (finishing the main story) AND clearing Dragons’ Den (defeating the Sanctum Ultimate Dragon).',
  spoilerUnlockCondition:
    'Requires Clear Data (finishing the main story) AND clearing Dragons’ Den (defeating Kaiser Dragon).',
  unlockSourceNote:
    'Full walkthroughs confirm both Clear Data and defeating the Dragons’ Den boss are needed, though a few brief summaries mention only clearing Dragons’ Den.',
  totalBattles: 128,
  totalWaves: 10,
  interWaveBreaks: 9,
  breakRoomRules:
    'There are 9 inter-wave breaks (after Waves 1 through 9) and zero pauses inside a wave. During each break you return to the ghost room where you can heal with spells or items, open the menu, swap equipment and Espers, or leave. Leaving resets the entire 128-battle gauntlet back to Battle 1.',
  preparationTip:
    'Pack plenty of Ethers, Hi-Ethers, X-Ethers, Elixirs, and Megalixirs (both for your party and for the 4 Glutturns). Reliable guides document menu healing and re-equipping between waves, so do not count on saving inside the break room.',
  rewardRules:
    'Battles grant EXP normally, and formations programmed with it grant Magic AP. Drops, Steal, Ragnarok’s Metamorphose, Strago’s Lore learning, Bestiary registration, and Veldt encounter unlocks all work normally — except the 4 Glutturns, which have no Bestiary entries.',
  completionRewardName: 'Master’s Crown',
  completionRewardDetail:
    'First clear awards the Master’s Crown, a key/trophy item with no gameplay effect. Repeat clears do not grant extra copies or items.',
};

export const SOUL_SHRINE_GLUTTURNS: readonly SoulShrineGlutturn[] = [
  {
    id: 'glutturn-green',
    color: 'Green Glutturn',
    askedItem: 'Ether',
    refusalAttacks: '4 physical attacks per turn',
    farewellAttack: '10-hit physical farewell volley',
    rareSteal: 'Force Shield',
    tactic:
      'Give it an Ether to pass safely. If you want to steal its Force Shield, cast Vanish (or Phantom) or stack physical evasion so its multi-hit physical attacks miss.',
  },
  {
    id: 'glutturn-blue',
    color: 'Blue Glutturn',
    askedItem: 'Hi-Ether',
    refusalAttacks: 'Punish ×2 per turn (instant KO)',
    farewellAttack: 'Blaster ×2 on departure',
    rareSteal: 'Celestriad',
    tactic:
      'Hand over a Hi-Ether for a peaceful clear. If you refuse or hunt its Celestriad steal, wear Safety Bit / Memento Ring and keep Reraise active against double Punish and double Blaster.',
  },
  {
    id: 'glutturn-yellow',
    color: 'Yellow Glutturn',
    askedItem: 'X-Ether',
    refusalAttacks: 'Mega Berserk, Overture, Entice, Cloudy Heaven',
    farewellAttack: 'Disaster + Diabolic Whistle',
    rareSteal: 'Master’s Scroll',
    tactic:
      'Ribbons do NOT make this fight safe — Entice, Overture, and Cloudy Heaven bypass standard status protection. Only refuse if you are specifically trying to steal a Master’s Scroll with Quick and Reraise ready.',
  },
  {
    id: 'glutturn-red',
    color: 'Red Glutturn',
    alternateColorName: 'Pink Glutturn',
    askedItem: 'Elixir',
    refusalAttacks: 'Ultima',
    farewellAttack: 'Heartless Angel',
    rareSteal: 'Soul of Thamasa',
    tactic:
      'Give it an Elixir unless you are farming Soul of Thamasa steals. Celes’s Runic can absorb Ultima, but this Glutturn is faster than an unhasted Celes — give her Haste (or Miracle Shoes) and keep Reraise ready.',
  },
];

export const SOUL_SHRINE_WAVES: readonly SoulShrineWave[] = [
  {
    id: 'wave-01',
    waveNumber: 1,
    startBattle: 1,
    endBattle: 20,
    battleCount: 20,
    breakAfter: true,
    summary:
      'Early-game enemy formations with your first rare Glutturn chance and Io near the end.',
    highlights: [
      'Battle #15: Death Warden or Blue Glutturn (asks for Hi-Ether · Steal: Celestriad)',
      'Battle #18: Io',
    ],
  },
  {
    id: 'wave-02',
    waveNumber: 2,
    startBattle: 21,
    endBattle: 41,
    battleCount: 21,
    breakAfter: true,
    summary:
      'Early and midgame formations mixed with alternate Advance enemies.',
    highlights: [
      'Battle #35: Green Glutturn (asks for Ether · Steal: Force Shield) or Cactuar',
      'Battle #41: Ends with Tonberries or Dark Behemoth',
    ],
  },
  {
    id: 'wave-03',
    waveNumber: 3,
    startBattle: 42,
    endBattle: 61,
    battleCount: 20,
    breakAfter: true,
    summary: 'Second Half random encounters with notable status threats.',
    spoilerSummary: 'World of Ruin random encounters with notable status threats.',
    highlights: [
      'Battle #51: Red (Pink) Glutturn (asks for Elixir · Steal: Soul of Thamasa) or Magna Roaders',
      'Battle #53: Rafflesia ×3 (watch out for Entice)',
    ],
  },
  {
    id: 'wave-04',
    waveNumber: 4,
    startBattle: 62,
    endBattle: 78,
    battleCount: 17,
    breakAfter: true,
    summary: 'Late Second Half and Cultists’ Tower enemies.',
    spoilerSummary: 'Late World of Ruin and Cultists’ Tower enemies.',
    highlights: [
      'Battle #78: Yellow Glutturn (asks for X-Ether · Steal: Master’s Scroll) or Magic Urns',
    ],
  },
  {
    id: 'wave-05',
    waveNumber: 5,
    startBattle: 79,
    endBattle: 87,
    battleCount: 9,
    breakAfter: true,
    summary: 'Earlier story bosses and tough field monsters back-to-back.',
    highlights: [
      'Includes Angler Whelk, Dadaluma, Cranes or Earth Eater, and Number 024 or Number 128',
      'Closes with Flame Eater or Red Glutturn, Air Force or Crystal Dragon, Master Tonberry, and Brachiosaur',
    ],
  },
  {
    id: 'wave-06',
    waveNumber: 6,
    startBattle: 88,
    endBattle: 97,
    battleCount: 10,
    breakAfter: true,
    summary: 'High-tier late-game random encounters and rare AP/drop enemies.',
    highlights: [
      'Includes Blue Glutturn or Muud Suud and Mover ×3',
      'Features Fiend Dragon or Flan Princess',
    ],
  },
  {
    id: 'wave-07',
    waveNumber: 7,
    startBattle: 98,
    endBattle: 105,
    battleCount: 8,
    breakAfter: true,
    summary: 'All 8 original Legendary Dragons back-to-back.',
    highlights: [
      'Re-fight every original Legendary Dragon consecutively — great for missing steals, drops, or Bestiary entries.',
    ],
  },
  {
    id: 'wave-08',
    waveNumber: 8,
    startBattle: 106,
    endBattle: 114,
    battleCount: 9,
    breakAfter: true,
    summary:
      'Late-game bosses from Tentacles all the way through the Airborne Roaming Boss.',
    spoilerSummary:
      'Late-game bosses from Tentacles all the way through Deathgaze.',
    highlights: [
      'Includes Tentacles, Dullahan, Humbaba, Stooges, Samurai Soul, Magic Master (bring Reraise for Ultima!), Hidon, and the Airborne Roaming Boss.',
    ],
    spoilerHighlights: [
      'Includes Tentacles, Dullahan, Humbaba, Stooges, Samurai Soul, Magic Master (bring Reraise for Ultima!), Hidon, and Deathgaze.',
    ],
  },
  {
    id: 'wave-09',
    waveNumber: 9,
    startBattle: 115,
    endBattle: 119,
    battleCount: 5,
    breakAfter: true,
    summary:
      'Final Tower guardian bosses — no final story boss appears in this wave.',
    spoilerSummary:
      'Kefka’s Tower guardian bosses including the Warring Triad — no Kefka battle appears in this wave.',
    highlights: [
      'Inferno, Guardian, Demon, Goddess, and Fiend (last ghost-room break follows Battle #119 — re-equip Ribbons and Quick for Wave 10!).',
    ],
  },
  {
    id: 'wave-10',
    waveNumber: 10,
    startBattle: 120,
    endBattle: 128,
    battleCount: 9,
    breakAfter: false,
    summary:
      'All 8 upgraded Dragons’ Den Dragons in sequence, ending with the Sanctum Ultimate Dragon rematch at Battle #128!',
    spoilerSummary:
      'All 8 upgraded Dragons’ Den Dragons in sequence, ending with the Kaiser Dragon rematch at Battle #128!',
    highlights: [
      'Battles #120–#127: All 8 Level 97 upgraded Dragons (remember MP drain for Skull Dragon, Reflect for Holy Dragon, and 100s Reraise for Red Dragon).',
      'Battle #128: Sanctum Ultimate Dragon rematch — keep Reraise or Runic ready for the 100% parting Ultima to claim the Master’s Crown!',
    ],
    spoilerHighlights: [
      'Battles #120–#127: All 8 Level 97 upgraded Dragons (remember MP drain for Skull Dragon, Reflect for Holy Dragon, and 100s Reraise for Red Dragon).',
      'Battle #128: Kaiser Dragon rematch — keep Reraise or Runic ready for the 100% parting Ultima to claim the Master’s Crown!',
    ],
  },
];
