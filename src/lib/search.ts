import type { SearchDocument } from '../types/guide';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../data/achievementsAndEditions';
import { BESTIARY_SPOILER_NAMES, BESTIARY_SUMMARY_ROWS } from '../data/bestiaryMeta';
import { GBA_BONUS_SEARCH_SUMMARIES } from '../data/gbaBonusMeta';
import {
  BANQUET_SCORE_GUIDE,
  CHEST_LOCATIONS,
  CHEST_UPGRADE_TRAPS,
  CID_FISH_GUIDE,
  COLISEUM_TRADES,
  CURSED_SHIELD_GUIDE,
  LEGENDARY_DRAGONS,
} from '../data/chestsDragonsColiseum';
import { ESPERS, MAGIC_SPELLS, TOWN_SHOPS } from '../data/espersMagicShops';
import {
  BLITZES,
  BUSHIDOS,
  DANCES,
  LORES,
  PARTY_CHARACTERS,
  SLOT_OUTCOMES,
  TOOLS,
  TOP_RAGES,
} from '../data/partyAndAbilities';
import { WALKTHROUGH_STEPS } from '../data/walkthrough';

/**
 * Cold-Load-Safe Global Search Index covering ALL 11 SearchDocument['kind'] types:
 *   walkthrough | bestiary | item | esper | spell | shop | chest | character | ability | coliseum | achievement
 *
 * Imports ONLY lightweight `bestiaryMeta.ts` — NEVER statically imports `bestiary.ts`
 * or `itemsEncyclopedia.ts` (0 B encyclopedia preload on cold load!).
 *
 * Strictly enforces ZERO spoiler leaks when `spoilerSafe === true`:
 *   World of Ruin, Kefka's Tower, Warring Triad, Gogo, Umaro, Shadow dies/death,
 *   Celes cliff / Cid dies, Paladin's Shield, Lightbringer, Statue of the Gods,
 *   Kaiser Dragon, Omega Weapon, Deathgaze.
 */

const PROTECTED_SPOILER_PATTERNS: readonly [RegExp, string][] = [
  [/\bWorld of Ruin\b/gi, 'Act II Overworld'],
  [/\bKefka['’]?s?\s+Tower\b/gi, 'Final Tower'],
  [/\bWarring Triad\b/gi, 'Three Ancient Statues'],
  [/\bGogo\b/gi, 'Secret Mimic Ally'],
  [/\bUmaro\b/gi, 'Yeti Ally'],
  [/\bShadow\s+dies\b/gi, 'exit timer cutoff'],
  [/\bShadow['’]?s?\s+death\b/gi, 'exit timer cutoff'],
  [/\bkills?\s+Shadow\b/gi, 'forfeits Shadow'],
  [/\bCeles['’]?s?\s+cliff\b/gi, 'Solitary Island drama'],
  [/\bCid\s+dies\b/gi, 'alternate island outcome'],
  [/\bPaladin['’]?s?\s+Shield\b/gi, 'Uncursed Ultimate Shield'],
  [/\bLightbringer\b/gi, 'Coliseum Ultimate Sword'],
  [/\bStatue of the Gods\b/gi, 'Final Pillar'],
  [/\bKaiser Dragon\b/gi, 'GBA Bonus Dragon Superboss'],
  [/\bOmega Weapon\b/gi, 'GBA Bonus Machine Superboss'],
  [/\bDeathgaze\b/gi, 'Roaming Sky Superboss'],
];

function sanitizeSafeText(text: string): string {
  let out = text;
  for (const [pattern, replacement] of PROTECTED_SPOILER_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

interface IconicItemSummary {
  id: string;
  name: string;
  spoilerName?: string;
  subtitle: string;
  keywords: string;
  spoilerKeywords?: string;
  badge: string;
}

const ICONIC_ITEM_SUMMARIES: readonly IconicItemSummary[] = [
  { id: 'item-wep-lightbringer', name: 'Coliseum Ultimate Sword', spoilerName: 'Lightbringer', subtitle: 'Sword · 255 ATK · +7 All Stats · +50% EVA/M.EVA · Random Holy · Bet Ragnarok at Coliseum', keywords: 'weapon sword ultimate 255 atk ragnarok coliseum illumina holy mp crit best sword', spoilerKeywords: 'Lightbringer Illumina World of Ruin', badge: 'Ultimate' },
  { id: 'item-wep-ragnarok', name: 'Ragnarok (Sword)', subtitle: 'Sword · 255 ATK · STR/VIT/MAG +7 · Random Flare · Narshe Weapon Shop choice w/ Locke', keywords: 'weapon sword ragnarok narshe choice esper vs sword coliseum flare', spoilerKeywords: 'Lightbringer World of Ruin', badge: 'Choice' },
  { id: 'item-wep-ultima-weapon', name: 'Ultima Weapon', subtitle: 'Sword · 255 ATK · Ignores Defense · HP-scaling · Cave to Sealed Gate chest', keywords: 'weapon sword ultima weapon atma weapon sealed gate ignores defense hp scaling', badge: 'Weapon' },
  { id: 'item-wep-valiant-knife', name: 'Valiant Knife', subtitle: 'Dagger · 145 ATK · Ignores Defense · Adds missing HP to damage · Locke Phoenix Cave', keywords: 'weapon dagger valiant knife locke phoenix cave ignores defense', badge: 'Weapon' },
  { id: 'item-wep-fixed-dice', name: 'Fixed Dice', subtitle: 'Dice · Ignores Defense & Master’s Scroll 50% penalty · Setzer Final Tower chest', keywords: 'weapon dice fixed dice setzer masters scroll back row ignores defense final tower', spoilerKeywords: "Kefka's Tower", badge: 'Ultimate' },
  { id: 'item-wep-ichigeki', name: 'Ichigeki', subtitle: 'Dagger · 190 ATK · Cave on the Veldt — DO NOT SELL! Bet at Coliseum to recruit Shadow', keywords: 'weapon dagger ichigeki striker shadow veldt cave coliseum recruit', badge: 'Key Trade' },
  { id: 'item-wep-kazekiri', name: 'Kazekiri', subtitle: 'Katana · 101 ATK · 50% chance to cast Wind Slash · Steal #280 Number 128 + Sealed Gate', keywords: 'weapon katana kazekiri tempest wind slash number 128 sealed gate cyan', badge: 'Weapon' },
  { id: 'item-wep-flame-rod', name: 'Flame Rod / Ice Rod / Thunder Rod', subtitle: 'Breakable Rods · Buy in Act I Thamasa (3,000 Gil) before restock — break in battle for Magic-Defense-ignoring AoE', keywords: 'weapon rod flame ice thunder poison gravity holy rod breakable battle-usable thamasa fira blizzara thundara', badge: 'Battle-Usable' },
  { id: 'item-arm-paladins-shield', name: 'Uncursed Ultimate Shield', spoilerName: "Paladin's Shield", subtitle: 'Shield · 59 DEF/M.DEF · +40% EVA · Absorbs 4 / Nulls 4 Elements · Teaches Ultima ×1 (256 wins!)', keywords: 'armor shield uncursed ultimate 256 battles ultima absorb null elements cursed shield', spoilerKeywords: "Paladin's Shield World of Ruin Gogo", badge: 'Ultimate' },
  { id: 'item-arm-cursed-shield', name: 'Cursed Shield', subtitle: 'Shield · Narshe North Locked House (Locke) · Win 256 battles with a living non-Mimic wearer -> Uncursed Ultimate Shield', keywords: 'armor shield cursed shield 256 battles narshe ribbon safety bit lich ring solitary island ultima', spoilerKeywords: "Paladin's Shield Gogo World of Ruin", badge: '256 Wins' },
  { id: 'item-arm-snow-scarf', name: 'Snow Scarf', subtitle: 'Body · 128 DEF / 90 M.DEF · Absorbs Ice · Bet Behemoth Suit at Coliseum (255 DEF Mog/Gau!)', keywords: 'armor body snow scarf snow muffler 128 def mog gau behemoth suit coliseum', spoilerKeywords: 'Umaro', badge: 'Armor' },
  { id: 'item-arm-minerva-bustier', name: 'Minerva Bustier', subtitle: 'Body · 88 DEF / 70 M.DEF · Nulls 4 Elements, Halves 4 · Terra/Celes · Bet Regal Gown', keywords: 'armor body minerva bustier terra celes regal gown tonberries final tower', spoilerKeywords: "Kefka's Tower", badge: 'Armor' },
  { id: 'item-arm-force-armor', name: 'Force Armor & Force Shield', subtitle: 'M.EVA +30/+50 · Halves Elements · Storm Dragon (#325) & Ice Dragon (#324) drops', keywords: 'armor force armor force shield storm dragon ice dragon magic evasion shell', badge: 'Armor' },
  { id: 'item-rel-masters-scroll', name: "Master's Scroll", subtitle: 'Relic · 4× Attack (8 hits w/ Genji Glove!) · 100% Drop: #316 Samurai Soul (DO NOT FLEE!)', keywords: 'relic masters scroll offering 4x attack samurai soul ancient castle fixed dice genji glove', badge: 'Ultimate' },
  { id: 'item-rel-celestriad', name: 'Celestriad', subtitle: 'Relic · All Magic/Lore/Summon costs 1 MP! · #171 Brachiosaur drop / #167 Galypdes steal', keywords: 'relic celestriad economizer 1 mp brachiosaur galypdes dinosaur forest ultima dualcast', badge: 'Ultimate' },
  { id: 'item-rel-soul-of-thamasa', name: 'Soul of Thamasa', subtitle: 'Relic · Dualcast Magic (2 spells/turn!) · Cultists’ Tower Summit chest', keywords: 'relic soul of thamasa gem box dualcast cultists tower fanatics tower ultima quick', badge: 'Ultimate' },
  { id: 'item-rel-miracle-shoes', name: 'Miracle Shoes', subtitle: 'Relic · Auto-Haste, Protect, Shell & Regen · Coliseum: Bet Rename Card (vs Fiend Dragon)', keywords: 'relic miracle shoes marvel shoes haste protect shell regen rename card elixir coliseum', badge: 'Ultimate' },
  { id: 'item-rel-genji-glove', name: 'Genji Glove', subtitle: 'Relic · Dual-Wield two weapons · Refuse Banon at Returners’ Hideout / Sealed Gate / Dreamscape', keywords: 'relic genji glove dual wield banon returners hideout sealed gate dreamscape', badge: 'Relic' },
  { id: 'item-rel-ribbon', name: 'Ribbon', subtitle: 'Relic · Blocks 10 Ailments · South Figaro / Narshe Mines Upgrade Trap! / Phoenix Cave / Final Tower', keywords: 'relic ribbon status immunity narshe mines upgrade trap south figaro phoenix cave', spoilerKeywords: "Kefka's Tower", badge: 'Relic' },
  { id: 'item-rel-growth-egg', name: 'Growth Egg', subtitle: 'Relic · 2× EXP · Darill’s Tomb secret tombstone puzzle / Coliseum bet Tintinnabulum', keywords: 'relic growth egg exp egg 2x exp darills tomb tintinnabulum level 50', badge: 'Relic' },
  { id: 'item-rel-molulus-charm', name: "Molulu's Charm", subtitle: 'Relic · Mog Exclusive · Zero Random Encounters · Hidden wall behind Mog in Act II Narshe Mines', keywords: "relic molulu's mololu's molulus mololus mololu charm moogle charm mog zero encounters narshe mines cultists tower phoenix cave", spoilerKeywords: 'World of Ruin', badge: 'Relic' },
  { id: 'item-rel-heijis-jitte', name: "Heiji's Jitte", subtitle: 'Relic · UNIQUE MISSABLE · Changes Slot -> Gil Toss · Cave to the Sealed Gate chest', keywords: 'relic heijis jitte coin toss gil toss setzer sealed gate unique missable', badge: 'Missable' },
  { id: 'item-rel-tintinnabulum', name: 'Tintinnabulum & Ward Bangle', subtitle: 'Relics · Imperial Banquet rewards (77+ pts & 90+ pts) · Stepping stones to Growth Egg & Dragon Horn', keywords: 'relic tintinnabulum ward bangle charm bangle imperial banquet 77 90 points growth egg', badge: 'Banquet' },
];

const QUICK_JUMP_IDS: readonly string[] = [
  'search-walkthrough-step-08-vector-magitek-factory',
  'search-walkthrough-step-10-cave-to-sealed-gate',
  'search-walkthrough-step-11-imperial-banquet',
  'search-walkthrough-step-13-wob-final-sweep',
  'search-walkthrough-step-14-air-force-floating-continent',
  'search-walkthrough-step-21-cyan-dreamscape',
  'search-walkthrough-step-24-final-tower',
  'search-ability-blitz-phantom-rush',
  'search-ability-tool-chainsaw',
  'search-ability-lore-force-field',
  'search-ability-dance-water-harmony',
  'search-ability-slots-jokers-death',
  'search-item-item-wep-lightbringer',
  'search-item-item-arm-paladins-shield',
  'search-item-item-arm-cursed-shield',
  'search-item-item-rel-masters-scroll',
  'search-esper-esper-raiden',
  'search-esper-esper-crusader',
  'search-chest-upgrades-guide',
  'search-coliseum-col-03-siegfried',
  'search-bestiary-113',
  'search-bestiary-238',
  'search-bestiary-334',
  'search-ach-ach-master-of-vi',
];

const BESTIARY_EXTRA_SPOILER_KEYWORDS: Readonly<Record<string, string>> = {
  'bestiary-195': 'Gogo Zone Eater World of Ruin',
  'bestiary-238': 'World of Ruin Coliseum Siegfried',
  'bestiary-309': 'Umaro Yeti Cave World of Ruin',
  'bestiary-318': 'Deathgaze World of Ruin Bahamut',
  'bestiary-334': "Warring Triad Kefka's Tower Fiend Force Field",
  'bestiary-335': "Warring Triad Kefka's Tower Goddess",
  'bestiary-336': "Warring Triad Kefka's Tower Demon",
  'bestiary-337': "Statue of the Gods Kefka's Tower",
  'bestiary-338': "Statue of the Gods Kefka's Tower",
  'bestiary-339': "Statue of the Gods Kefka's Tower",
  'bestiary-340': "Statue of the Gods Kefka's Tower",
  'bestiary-341': "Statue of the Gods Kefka's Tower",
  'bestiary-342': "Statue of the Gods Kefka's Tower",
  'bestiary-343': "Statue of the Gods Kefka's Tower",
  'bestiary-344': "Statue of the Gods Kefka's Tower Ragnarok",
  'bestiary-345': "Statue of the Gods Kefka's Tower Ultima Weapon",
  'bestiary-346': "Kefka Kefka's Tower Statue of the Gods Final Boss",
};

function buildDocuments(): readonly SearchDocument[] {
  const docs: SearchDocument[] = [];

  // 1. Walkthrough (24 chronological stops)
  for (const step of WALKTHROUGH_STEPS) {
    const safeBossNames = (step.bossCards ?? []).map((b) => sanitizeSafeText(b.name));
    const spoilerBossNames = (step.bossCards ?? [])
      .map((b) => b.spoilerName)
      .filter((n): n is string => Boolean(n));
    const missTag =
      step.missableChestCount > 0 ? ` · ${step.missableChestCount} missable chests` : '';
    const extraSpoiler = [
      step.spoilerActTitle ?? '',
      step.spoilerTitle ?? '',
      ...spoilerBossNames,
      step.eraTag === 'wor' ? 'World of Ruin' : '',
      step.id === 'step-14-air-force-floating-continent'
        ? "Warring Triad Shadow dies Shadow's death kills Shadow"
        : '',
      step.id === 'step-15-solitary-island' ? "World of Ruin Celes cliff Celes's cliff Cid dies" : '',
      step.id === 'step-18-mobliz-narshe-yeti' ? 'Umaro World of Ruin' : '',
      step.id === 'step-20-phoenix-cave-narshe-locks' ? "Paladin's Shield Lightbringer World of Ruin" : '',
      step.id === 'step-22-ancient-castle-zone-eater' ? 'Gogo World of Ruin' : '',
      step.id === 'step-23-cultists-dragons-coliseum' ? 'Deathgaze World of Ruin' : '',
      step.id === 'step-24-final-tower'
        ? "Kefka's Tower Warring Triad Statue of the Gods Kefka"
        : '',
    ]
      .filter(Boolean)
      .join(' ');

    docs.push({
      id: `search-walkthrough-${step.id}`,
      kind: 'walkthrough',
      title: `Step ${step.order}: ${sanitizeSafeText(step.title)}`,
      ...(step.spoilerTitle ? { spoilerTitle: `Step ${step.order}: ${step.spoilerTitle}` } : {}),
      subtitle: `${sanitizeSafeText(step.location)} · ${step.cumulativeChests}/214 chests · ${step.cumulativeHiddenItems}/50 hidden${missTag}`,
      keywords: sanitizeSafeText(
        [
          step.actTitle,
          step.location,
          step.summary,
          step.isOneTimeDungeon ? 'one-time dungeon missable' : '',
          step.isOneTimeDungeon || step.gate?.isPermanentPonr
            ? 'ponr one-time cutoff point of no return'
            : '',
          step.gate ? `${step.gate.title} ${step.gate.warning}` : '',
          step.id === 'step-08-vector-magitek-factory' ? 'imrf' : '',
          ...safeBossNames,
          ...step.pickupChecks.map((p) => p.label),
          ...(step.inlineShops ?? []).map((s) => s.town),
          step.id === 'step-14-air-force-floating-continent'
            ? 'wait for shadow 0:05 floating continent naude bit'
            : '',
          step.id === 'step-11-imperial-banquet'
            ? `banquet ${BANQUET_SCORE_GUIDE.maxPoints} points 67 77 90 armory tintinnabulum ward bangle`
            : '',
          step.id === 'step-15-solitary-island'
            ? `cid fish ${CID_FISH_GUIDE.startHp} ${CID_FISH_GUIDE.liveThreshold} solitary island`
            : '',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(extraSpoiler ? { spoilerKeywords: extraSpoiler } : {}),
      view: 'walkthrough',
      anchorId: step.id,
      badge: step.isOneTimeDungeon ? 'One-Time Cutoff' : step.act <= 2 ? 'Act I' : 'Act II',
    });
  }

  // 2. Bestiary (ALL 346 entries from cold-load-safe bestiaryMeta.ts)
  for (const [no, id, name, isMissable, isNonVeldt] of BESTIARY_SUMMARY_ROWS) {
    const safeName = sanitizeSafeText(name);
    const spoilerName = BESTIARY_SPOILER_NAMES[id];
    const extraSpoiler = BESTIARY_EXTRA_SPOILER_KEYWORDS[id];
    const num = Number(no);
    const isBoss = num >= 263;
    const tags = [
      isBoss ? 'Boss' : 'Enemy',
      isNonVeldt ? 'NON-VELDT KILL-ON-SIGHT' : '',
      isMissable ? 'ONE-RUN MISSABLE' : '',
    ].filter(Boolean);

    docs.push({
      id: `search-bestiary-${no}`,
      kind: 'bestiary',
      title: `#${no} ${safeName}`,
      ...(spoilerName ? { spoilerTitle: `#${no} ${spoilerName}` } : {}),
      subtitle: tags.join(' · '),
      keywords: sanitizeSafeText(
        [
          no,
          `#${no}`,
          safeName,
          isBoss ? 'boss' : 'monster enemy',
          isMissable ? 'missable ponr cutoff' : '',
          isNonVeldt ? 'non-veldt kill on sight' : '',
          no === '097' ? 'intangir triangle island meteor stop rasp osmose' : '',
          no === '113' ? 'naude floating continent escape non-veldt' : '',
          no === '195' ? 'zone eater triangle island kill 1 then inhale' : '',
          no === '238' ? 'siegfried coliseum megalixir kill rule' : '',
          no === '240' ? 'dark force 20 lores master blue mage' : '',
          no === '292' ? 'bit air force laser gun missable' : '',
          no === '316' ? 'samurai soul masters scroll ancient castle do not flee' : '',
          no === '317' ? 'magic master cultists tower reraise ultima' : '',
          no === '334' ? 'fiend force field west door party 1 strago missable lore' : '',
        ]
          .filter(Boolean)
          .join(' '),
      ),
      ...(spoilerName || extraSpoiler
        ? { spoilerKeywords: [spoilerName ?? '', extraSpoiler ?? ''].filter(Boolean).join(' ') }
        : {}),
      view: 'bestiary',
      anchorId: id,
      badge: isNonVeldt ? 'Non-Veldt' : isMissable ? 'Missable' : isBoss ? 'Boss' : `#${no}`,
    });
  }

  // Missable Bestiary overview quick anchor
  docs.push({
    id: 'search-bestiary-missables-overview',
    kind: 'bestiary',
    title: '103 Missable Bestiary & 4 Non-Veldt Kill-on-Sight',
    subtitle: 'Apparition (#047), Phantom Train Siegfried (#048), Mega Armor (#093), Naude (#113) + #238 Coliseum Siegfried',
    keywords: 'missable bestiary 103 346 non-veldt kill on sight apparition siegfried mega armor naude field research professional',
    view: 'bestiary',
    anchorId: 'missable-bestiary',
    badge: '103 Missable',
  });

  // 3. Items (curated iconic PR equipment, relics & breakable rods)
  for (const item of ICONIC_ITEM_SUMMARIES) {
    docs.push({
      id: `search-item-${item.id}`,
      kind: 'item',
      title: sanitizeSafeText(item.name),
      ...(item.spoilerName ? { spoilerTitle: item.spoilerName } : {}),
      subtitle: sanitizeSafeText(item.subtitle),
      keywords: sanitizeSafeText(`${item.name} ${item.subtitle} ${item.keywords}`),
      ...(item.spoilerKeywords ? { spoilerKeywords: item.spoilerKeywords } : {}),
      view: 'chests',
      anchorId: item.id,
      badge: item.badge,
    });
  }

  // 4. Espers (ALL 27 PR Espers)
  for (const esper of ESPERS) {
    const spellsTxt = esper.spellsTaught.map((s) => `${s.spell} ${s.rate}`).join(', ');
    const isWor = esper.era === 'World of Ruin';
    docs.push({
      id: `search-esper-${esper.id}`,
      kind: 'esper',
      title: `${sanitizeSafeText(esper.name)} (Esper)`,
      ...(esper.spoilerName ? { spoilerTitle: `${esper.spoilerName} (Esper)` } : {}),
      subtitle: `${esper.statBonusPr} · ${esper.summonName} (${esper.summonMp} MP) · ${spellsTxt}`,
      keywords: sanitizeSafeText(
        `esper magicite ${esper.name} ${esper.statBonusPr} ${esper.summonName} ${spellsTxt} ${esper.acquisition} ${esper.notes ?? ''}`,
      ),
      ...(isWor || esper.id === 'esper-bahamut' || esper.id === 'esper-ragnarok'
        ? {
            spoilerKeywords: [
              isWor ? 'World of Ruin' : '',
              esper.id === 'esper-bahamut' ? 'Deathgaze' : '',
              esper.id === 'esper-ragnarok' ? "Lightbringer Paladin's Shield" : '',
            ]
              .filter(Boolean)
              .join(' '),
          }
        : {}),
      view: 'espers',
      anchorId: esper.id,
      badge: esper.recovery === 'permanent-missable' ? 'Missable' : esper.statBonusGroup,
    });
  }

  // 5. Magic Spells (ALL 54 PR Spells)
  for (const spell of MAGIC_SPELLS) {
    docs.push({
      id: `search-spell-${spell.id}`,
      kind: 'spell',
      title: `${spell.name} (${spell.category} · ${spell.mp} MP)`,
      subtitle: `${sanitizeSafeText(spell.effect)} · Best: ${sanitizeSafeText(spell.bestEspers)}`,
      keywords: sanitizeSafeText(
        `magic spell ${spell.category} ${spell.name} ${spell.mp} mp ${spell.naturalLearner ?? ''} ${spell.bestEspers} ${spell.effect}`,
      ),
      ...(spell.name === 'Ultima' ? { spoilerKeywords: "Paladin's Shield" } : {}),
      view: 'espers',
      anchorId: spell.id,
      badge: `${spell.mp} MP`,
    });
  }

  // 6. Town Shops (ALL 27 PR Shops)
  for (const shop of TOWN_SHOPS) {
    const stockNames = [
      ...shop.weapons.map((x) => x.name),
      ...shop.armor.map((x) => x.name),
      ...shop.relics.map((x) => x.name),
      ...shop.items.map((x) => x.name),
    ].join(' ');
    docs.push({
      id: `search-shop-${shop.id}`,
      kind: 'shop',
      title: `${sanitizeSafeText(shop.town)} Shop`,
      ...(shop.spoilerTown ? { spoilerTitle: `${shop.spoilerTown} Shop` } : {}),
      subtitle: `${shop.edgarDiscount ? '50% Edgar Discount · ' : ''}${shop.closesAfterWob ? 'Act I Only (Closes Later) · ' : ''}${shop.weapons.length} Weapons · ${shop.armor.length} Armor · ${shop.relics.length} Relics · ${shop.items.length} Items`,
      keywords: sanitizeSafeText(
        `shop store buy gil ${shop.town} ${shop.edgarDiscount ? 'edgar 50% discount' : ''} ${shop.closesAfterWob ? 'closes missable wob' : ''} ${shop.availabilityNote ?? ''} ${stockNames}`,
      ),
      ...(shop.era === 'World of Ruin' ? { spoilerKeywords: `World of Ruin ${shop.spoilerTown ?? ''}` } : {}),
      view: 'espers',
      anchorId: shop.id,
      badge: shop.edgarDiscount ? '50% Off' : shop.closesAfterWob ? 'Closes' : 'Shop',
    });
  }

  // 7. Chest Locations (214/88 Chests, 50/16 Hidden), Upgrade Traps, 8 Dragons & Cursed Shield
  for (const loc of CHEST_LOCATIONS) {
    docs.push({
      id: `search-chest-${loc.id}`,
      kind: 'chest',
      title: sanitizeSafeText(loc.name),
      ...(loc.spoilerName ? { spoilerTitle: loc.spoilerName } : {}),
      subtitle: `${loc.chestCount} chests (${loc.missableChestCount} missable) · ${loc.hiddenItemCount} hidden (${loc.missableHiddenCount} missable)`,
      keywords: sanitizeSafeText(
        `chest treasure hidden item ${loc.name} ${loc.notableLoot.join(' ')} ${loc.notes}`,
      ),
      ...(loc.era === 'World of Ruin' || loc.spoilerName
        ? { spoilerKeywords: `World of Ruin ${loc.spoilerName ?? ''}` }
        : {}),
      view: 'chests',
      anchorId: loc.id,
      badge: loc.missableChestCount > 0 || loc.missableHiddenCount > 0 ? 'Missable' : 'Chests',
    });
  }

  docs.push({
    id: 'search-chest-upgrades-guide',
    kind: 'chest',
    title: 'Act I -> Act II Chest & Barrel Upgrade Traps (Safe for 214/50)',
    spoilerTitle: 'World of Balance -> World of Ruin Chest & Barrel Upgrade Traps (Safe for 214/50)',
    subtitle: `${CHEST_UPGRADE_TRAPS.length} upgrading groups: Narshe Mines Ribbon, South Figaro Cave Hero’s Ring, South Figaro barrels (Figaro Castle has NO upgrades!)`,
    keywords: sanitizeSafeText(
      `chest upgrade traps narshe mines ribbon guard bracelet south figaro cave hero ring barrels figaro castle no upgrades 214 50 ${CHEST_UPGRADE_TRAPS.map((t) => `${t.location} ${t.wobInitial} ${t.worUpgraded}`).join(' ')}`,
    ),
    spoilerKeywords: 'World of Ruin',
    view: 'chests',
    anchorId: 'chest-upgrades',
    badge: 'Upgrade Trap',
  });

  docs.push({
    id: 'search-chest-missables-summary',
    kind: 'chest',
    title: '88 Missable Chests & 16 Missable Hidden Items',
    subtitle: 'Before the Floating Continent: 118 chests and 45 hidden items on the route, or 112 and 38 in-game if you save all the upgrades.',
    keywords: 'missable chests 88 214 hidden items 16 50 legendary treasure hunter item detector single save file',
    spoilerKeywords: "Kefka's Tower World of Ruin",
    view: 'chests',
    anchorId: 'missable-chests',
    badge: '88 / 16',
  });

  docs.push({
    id: 'search-chest-eight-dragons',
    kind: 'chest',
    title: 'Eight Legendary Dragons Tracker (-> Crusader Esper)',
    subtitle: LEGENDARY_DRAGONS.map((d) => d.name).join(' · '),
    keywords: sanitizeSafeText(
      `eight legendary dragons 8 dragons crusader ${LEGENDARY_DRAGONS.map((d) => `${d.name} ${d.location} ${d.reward}`).join(' ')}`,
    ),
    spoilerKeywords: "Kefka's Tower World of Ruin",
    view: 'chests',
    anchorId: 'eight-dragons',
    badge: '8 Dragons',
  });

  for (const dragon of LEGENDARY_DRAGONS) {
    docs.push({
      id: `search-dragon-${dragon.id}`,
      kind: 'chest',
      title: `Legendary Dragon #${dragon.order}: ${dragon.name} (#${dragon.bestiaryNo})`,
      subtitle: `${sanitizeSafeText(dragon.location)} · Drop: ${dragon.reward} · Weak: ${dragon.weakness}`,
      keywords: sanitizeSafeText(
        `legendary dragon eight dragons crusader ${dragon.name} #${dragon.bestiaryNo} ${dragon.element} ${dragon.weakness} ${dragon.location} ${dragon.reward} ${dragon.tactics}`,
      ),
      spoilerKeywords: dragon.spoilerLocation
        ? `World of Ruin ${dragon.spoilerLocation}`
        : 'World of Ruin',
      view: 'chests',
      anchorId: dragon.id,
      badge: `Dragon #${dragon.order}`,
    });
  }

  docs.push({
    id: 'search-chest-banquet-guide',
    kind: 'chest',
    title: `Imperial Banquet ${BANQUET_SCORE_GUIDE.maxPoints}-Point Score & Dialogue Guide`,
    subtitle: '44 Soldiers + 49 Dinner = 93 points · 67+ Armory (12 missable chests and Flametongue), 77+ Tintinnabulum, 90+ Ward Bangle',
    keywords: sanitizeSafeText(
      `imperial banquet 93 points gestahl dinner dialogue 67 77 90 tintinnabulum ward bangle armory mega armor #093 ramparts ${BANQUET_SCORE_GUIDE.tips.join(' ')}`,
    ),
    view: 'chests',
    anchorId: 'banquet-guide',
    badge: '93 Pts',
  });

  docs.push({
    id: 'search-chest-cid-fish-guide',
    kind: 'chest',
    title: 'Solitary Island — Cid Fish Survival & Respawn Guide',
    subtitle: `Starts at ${CID_FISH_GUIDE.startHp} HP · Recovers at ${CID_FISH_GUIDE.liveThreshold} HP · Talk to Cid inside for new fish`,
    keywords: sanitizeSafeText(
      `cid fish solitary island delicious fast fish 120 256 respawn cabin talk to cid ${CID_FISH_GUIDE.summary}`,
    ),
    spoilerKeywords: "World of Ruin Cid dies Celes cliff Celes's cliff",
    view: 'chests',
    anchorId: 'cid-fish',
    badge: 'Sidequest',
  });

  docs.push({
    id: 'search-chest-cursed-shield-guide',
    kind: 'chest',
    title: `Cursed Shield -> ${CURSED_SHIELD_GUIDE.rewardName} (256 Battles Guide)`,
    spoilerTitle: `Cursed Shield -> ${CURSED_SHIELD_GUIDE.spoilerRewardName} (256 Battles Guide)`,
    subtitle: `256 wins with a living non-Mimic wearer · ${CURSED_SHIELD_GUIDE.bestFarmSpot}`,
    keywords: sanitizeSafeText(
      `cursed shield 256 battles uncurse ultima ribbon safety bit lich ring solitary island ${CURSED_SHIELD_GUIDE.rewardStats}`,
    ),
    spoilerKeywords: "Paladin's Shield Gogo World of Ruin",
    view: 'chests',
    anchorId: 'cursed-shield',
    badge: '256 Wins',
  });

  // 8. Playable Characters (ALL 14)
  for (const ch of PARTY_CHARACTERS) {
    docs.push({
      id: `search-char-${ch.id}`,
      kind: 'character',
      title: `${sanitizeSafeText(ch.name)} (${ch.uniqueCommand})`,
      ...(ch.spoilerName ? { spoilerTitle: `${ch.spoilerName} (${ch.uniqueCommand})` } : {}),
      subtitle: sanitizeSafeText(ch.baseStats),
      keywords: sanitizeSafeText(
        `character party hero recruit ${ch.name} ${ch.uniqueCommand} ${ch.wobRecruit} ${ch.worRecruit} ${ch.commandMechanics} ${ch.prFixNote}`,
      ),
      ...(ch.spoilerName || ch.spoilerWorRecruit
        ? {
            spoilerKeywords: [
              ch.spoilerName ?? '',
              ch.spoilerWorRecruit ?? '',
              ch.id === 'char-shadow' ? "Shadow dies Shadow's death kills Shadow" : '',
            ]
              .filter(Boolean)
              .join(' '),
          }
        : {}),
      view: 'party',
      anchorId: ch.id,
      badge: ch.recovery === 'permanent-missable' ? 'Missable' : ch.uniqueCommand,
    });
  }

  // 9. Sub-Abilities (8 Blitzes, 8 Bushidos, 8 Tools, 24 Lores, 8 Dances, 8 Slots, Full 252 Gau Rages)
  for (const b of BLITZES) {
    docs.push({
      id: `search-ability-${b.id}`,
      kind: 'ability',
      title: `${b.name} (Sabin Blitz · ${b.scaling})`,
      subtitle: `Input: ${b.input} · ${b.learnLevel} · ${b.effect}`,
      keywords: sanitizeSafeText(`sabin blitz martial arts ${b.name} ${b.input} ${b.scaling} ${b.learnLevel} ${b.effect}`),
      view: 'party',
      anchorId: b.id,
      badge: 'Blitz',
    });
  }

  for (const bu of BUSHIDOS) {
    docs.push({
      id: `search-ability-${bu.id}`,
      kind: 'ability',
      title: `${bu.name} (Cyan Bushido Lv ${bu.level})`,
      subtitle: `${bu.learnLevel} · Charge: ${bu.chargeTime} · ${bu.effect}`,
      keywords: sanitizeSafeText(`cyan bushido swordtech katana dreamscape ${bu.name} ${bu.learnLevel} ${bu.effect}`),
      view: 'party',
      anchorId: bu.id,
      badge: 'Bushido',
    });
  }

  for (const t of TOOLS) {
    docs.push({
      id: `search-ability-${t.id}`,
      kind: 'ability',
      title: `${t.name} (Edgar Tool)`,
      subtitle: `${t.cost} · ${t.source}`,
      keywords: sanitizeSafeText(`edgar tool machine master mechanist ${t.name} ${t.source} ${t.effect}`),
      view: 'party',
      anchorId: t.id,
      badge: 'Tool',
    });
  }

  for (const lore of LORES) {
    docs.push({
      id: `search-ability-${lore.id}`,
      kind: 'ability',
      title: `${lore.name} (Strago Lore · ${lore.mp} MP)`,
      subtitle: `${sanitizeSafeText(lore.source)}${lore.fallbackSource ? ` · Backup: ${sanitizeSafeText(lore.fallbackSource)}` : ''}`,
      keywords: sanitizeSafeText(
        `strago lore blue magic master blue mage ${lore.name} ${lore.source} ${lore.fallbackSource ?? ''} ${lore.effect}`,
      ),
      ...(lore.id === 'lore-force-field' ? { spoilerKeywords: "Kefka's Tower Warring Triad" } : {}),
      view: 'party',
      anchorId: lore.id,
      badge: lore.recovery === 'permanent-missable' ? 'Missable' : 'Lore',
    });
  }

  for (const dance of DANCES) {
    docs.push({
      id: `search-ability-${dance.id}`,
      kind: 'ability',
      title: `${dance.name} (Mog Dance)`,
      subtitle: `${sanitizeSafeText(dance.terrain)} · ${dance.subDances}`,
      keywords: sanitizeSafeText(
        `mog dance terrain ${dance.name} ${dance.name === 'Water Harmony' ? 'water rondo' : ''} ${dance.name === 'Snowman Rondo' ? 'snowman jazz' : ''} ${dance.terrain} ${dance.subDances} ${dance.note}`,
      ),
      view: 'party',
      anchorId: dance.id,
      badge: dance.recovery === 'permanent-missable' ? 'Act I Only' : 'Dance',
    });
  }

  docs.push({
    id: 'search-ability-slots-jokers-death',
    kind: 'ability',
    title: "Setzer Slots & Master Gambler (7-7-7 Joker's Death)",
    subtitle: 'Reported Auto-Battle odds: 7-7-7 (~0.195%, 1/512) counts for Master Gambler; 7-7-BAR (~6.06%, about 31/512) wipes the party',
    keywords: sanitizeSafeText(
      `setzer slot slots master gambler jokers death 7-7-7 777 7-7-bar pause buffer chocobo bahamut ${SLOT_OUTCOMES.map((s) => `${s.reels} ${s.name}`).join(' ')}`,
    ),
    view: 'party',
    anchorId: 'sub-ability-slots-rages',
    badge: 'Slots',
  });

  docs.push({
    id: 'search-ability-top-rages',
    kind: 'ability',
    title: 'Complete 252 Gau Rages List (Top 20 Picks, 114 Missable & 4 Non-Bestiary)',
    subtitle: '75% special move rate in Pixel Remaster · Includes Doberman, Darkside, Specter, Eukaryote & 55 Veldt Tables',
    keywords: sanitizeSafeText(
      `gau rage leap veldt 55 packs master of the wild 252 rages 114 missable non-bestiary doberman darkside specter eukaryote starting rages nightshade slam dancer ${TOP_RAGES.map((r) => `${r.monster} ${r.ability}`).join(' ')}`,
    ),
    view: 'party',
    anchorId: 'sub-ability-slots-rages',
    badge: '252 Rages',
  });

  // 10. Coliseum Trades (ALL PR Trades — exact trade.id anchors!)
  docs.push({
    id: 'search-coliseum-overview',
    kind: 'coliseum',
    title: `Dragon's Neck Coliseum — All ${COLISEUM_TRADES.length} Essential Pixel Remaster Trades & Chains`,
    subtitle: 'Bet Megalixir to defeat #238 Siegfried! Miracle Shoes, Snow Scarf, Minerva Bustier & Celestriad loop',
    keywords: 'coliseum dragon neck trades betting chains siegfried #238 megalixir typhon elixir',
    spoilerKeywords: 'World of Ruin Lightbringer Shadow',
    view: 'chests',
    anchorId: 'coliseum-trades',
    badge: `${COLISEUM_TRADES.length} Trades`,
  });

  for (const trade of COLISEUM_TRADES) {
    const spoilerTitle =
      trade.spoilerWager || trade.spoilerPrize
        ? `Coliseum: ${trade.spoilerWager ?? trade.wager} -> ${trade.spoilerPrize ?? trade.prize}`
        : undefined;
    const extraSpoiler = [
      'World of Ruin',
      trade.id === 'col-02-ultimate-sword' ? 'Lightbringer Illumina' : '',
      trade.spoilerWager ?? '',
      trade.spoilerOpponent ?? '',
      trade.spoilerPrize ?? '',
      trade.spoilerChainNote ?? '',
    ]
      .filter(Boolean)
      .join(' ');
    docs.push({
      id: `search-coliseum-${trade.id}`,
      kind: 'coliseum',
      title: `Coliseum: ${sanitizeSafeText(trade.wager)} -> ${sanitizeSafeText(trade.prize)}`,
      ...(spoilerTitle ? { spoilerTitle } : {}),
      subtitle: `vs. ${sanitizeSafeText(trade.opponent)} · ${sanitizeSafeText(trade.chainNote)}`,
      keywords: sanitizeSafeText(
        `coliseum wager bet chain trade dragon neck ${trade.wager} ${trade.opponent} ${trade.prize} ${trade.chainNote}`,
      ),
      spoilerKeywords: extraSpoiler,
      view: 'chests',
      anchorId: trade.id,
      badge: `Tier ${trade.priority}`,
    });
  }

  // 11. Achievements (ALL 37 Trophies / 36 Xbox 1,000G) & GBA Edition Deltas
  for (const ach of ACHIEVEMENTS) {
    docs.push({
      id: `search-ach-${ach.id}`,
      kind: 'achievement',
      title: sanitizeSafeText(ach.name),
      ...(ach.spoilerName ? { spoilerTitle: ach.spoilerName } : {}),
      subtitle: `${ach.psGrade}${ach.xboxGamerscore !== null ? ` · ${ach.xboxGamerscore}G` : ' · PS4/Steam Platinum'} · ${sanitizeSafeText(ach.description)}`,
      keywords: sanitizeSafeText(
        `trophy achievement ${ach.category} ${ach.psGrade} ${ach.name} ${ach.description} ${ach.howToUnlock}`,
      ),
      ...(ach.id === 'ach-end-of-the-world' ? { spoilerKeywords: 'Warring Triad World of Ruin' } : {}),
      ...(ach.id === 'ach-breath-of-new-life' ? { spoilerKeywords: "Kefka's Tower Kefka" } : {}),
      view: 'achievements',
      anchorId: ach.id,
      badge: ach.missable ? 'Missable' : ach.psGrade,
    });
  }

  for (const delta of EDITION_DELTAS) {
    docs.push({
      id: `search-delta-${delta.id}`,
      kind: 'achievement',
      title: `Pixel Remaster vs. GBA Advance: ${sanitizeSafeText(delta.topic)}`,
      subtitle: sanitizeSafeText(delta.pixelRemaster),
      keywords: sanitizeSafeText(
        `edition delta pixel remaster gba advance dragons den soul shrine ${delta.topic} ${delta.pixelRemaster} ${delta.gbaAdvance}`,
      ),
      ...(delta.spoilerGbaAdvance ? { spoilerKeywords: delta.spoilerGbaAdvance } : {}),
      view: 'achievements',
      anchorId: delta.id,
      badge: 'Edition',
    });
  }

  // 12. Isolated GBA Advance Bonus Postgame Guide (via lightweight gbaBonusMeta.ts)
  for (const entry of GBA_BONUS_SEARCH_SUMMARIES) {
    docs.push({
      id: `search-${entry.id}`,
      kind: 'gba-bonus',
      title: sanitizeSafeText(entry.title),
      ...(entry.spoilerTitle ? { spoilerTitle: entry.spoilerTitle } : {}),
      subtitle: sanitizeSafeText(entry.subtitle),
      ...(entry.spoilerSubtitle ? { spoilerSubtitle: entry.spoilerSubtitle } : {}),
      keywords: sanitizeSafeText(entry.keywords),
      ...(entry.spoilerKeywords ? { spoilerKeywords: entry.spoilerKeywords } : {}),
      view: 'gba-bonus',
      anchorId: entry.anchorId,
      badge: entry.badge,
    });
  }

  return docs;
}

export const SEARCH_DOCUMENTS: readonly SearchDocument[] = buildDocuments();

const DOC_BY_ID: Readonly<Record<string, SearchDocument>> = Object.fromEntries(
  SEARCH_DOCUMENTS.map((doc) => [doc.id, doc]),
);

function normalizeQuotes(text: string): string {
  return text.replace(/[\u2018\u2019]/g, "'");
}

function materializeDoc(doc: SearchDocument, spoilerSafe: boolean): SearchDocument {
  const resolvedTitle = !spoilerSafe && doc.spoilerTitle ? doc.spoilerTitle : doc.title;
  const resolvedSubtitle =
    !spoilerSafe && doc.spoilerSubtitle ? doc.spoilerSubtitle : doc.subtitle;
  if (resolvedTitle === doc.title && resolvedSubtitle === doc.subtitle) {
    return doc;
  }
  return { ...doc, title: resolvedTitle, subtitle: resolvedSubtitle };
}

export function searchGuide(
  query: string,
  spoilerSafe: boolean,
  limit = 30,
): SearchDocument[] {
  const trimmed = normalizeQuotes(query.trim()).toLowerCase();
  if (!trimmed) {
    const curated: SearchDocument[] = [];
    for (const id of QUICK_JUMP_IDS) {
      const doc = DOC_BY_ID[id];
      if (doc) curated.push(materializeDoc(doc, spoilerSafe));
      if (curated.length >= limit) break;
    }
    return curated;
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const scored: { doc: SearchDocument; score: number }[] = [];

  for (const doc of SEARCH_DOCUMENTS) {
    const title = normalizeQuotes(
      !spoilerSafe && doc.spoilerTitle ? doc.spoilerTitle : doc.title,
    ).toLowerCase();
    const subtitle = normalizeQuotes(
      !spoilerSafe && doc.spoilerSubtitle ? doc.spoilerSubtitle : doc.subtitle,
    ).toLowerCase();
    const keywords = normalizeQuotes(doc.keywords).toLowerCase();
    const spoilerKw =
      !spoilerSafe && doc.spoilerKeywords ? normalizeQuotes(doc.spoilerKeywords).toLowerCase() : '';
    const haystack = `${title} ${subtitle} ${keywords} ${spoilerKw}`;

    let matchedAll = true;
    let score = 0;

    for (const tok of tokens) {
      if (!haystack.includes(tok)) {
        matchedAll = false;
        break;
      }
      if (title === tok || title.startsWith(`${tok} `) || title.includes(` ${tok}`)) {
        score += 30;
      } else if (title.includes(tok)) {
        score += 20;
      } else if (subtitle.includes(tok)) {
        score += 10;
      } else if (spoilerKw.includes(tok)) {
        score += 8;
      } else {
        score += 4;
      }
    }

    if (!matchedAll) continue;
    if (title.includes(trimmed)) score += 40;
    scored.push({ doc: materializeDoc(doc, spoilerSafe), score });
  }

  scored.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  return scored.slice(0, limit).map((s) => s.doc);
}
