/**
 * Lightweight cold-load search metadata for the FFVI Advance Bonus Postgame Guide.
 * Intentionally has ZERO imports from `gbaBonus.ts` so the Command Palette
 * never pulls the full bonus dataset into the initial bundle.
 *
 * Strictly spoiler-safe when `spoilerSafe === true` across all 23 protected terms
 * (both word-boundary and multi-token substring checks).
 */

export type GbaBonusMetaSubTab =
  | 'bonus-espers'
  | 'dragons-den'
  | 'den-bosses'
  | 'soul-shrine';

export interface GbaBonusSearchSummary {
  id: string;
  subTab: GbaBonusMetaSubTab;
  anchorId: string;
  title: string;
  spoilerTitle?: string;
  subtitle: string;
  spoilerSubtitle?: string;
  keywords: string;
  spoilerKeywords?: string;
  badge: string;
}

export const GBA_BONUS_SEARCH_SUMMARIES: readonly GbaBonusSearchSummary[] = [
  // 4 Sub-Tab Overviews
  {
    id: 'gba-tab-bonus-espers',
    subTab: 'bonus-espers',
    anchorId: 'bonus-espers-overview',
    title: '4 Advance Bonus Espers — Leviathan, Gilgamesh, Cactuar & Diabolos',
    subtitle:
      'Advance & 2014/2015 ports only (31 Espers total · not in Pixel Remaster) · Quests, spells, bonuses & edition comparison',
    keywords:
      'gba advance bonus espers 31 espers leviathan gilgamesh cactuar diabolos edition comparison pixel remaster evade bug cyan bushido',
    spoilerKeywords: 'World of Ruin Kaiser Dragon',
    badge: 'Advance',
  },
  {
    id: 'gba-tab-dragons-den',
    subTab: 'dragons-den',
    anchorId: 'dragons-den-unlock',
    title: 'Dragons’ Den — Unlock, 15 Sub-Areas, 3-Party Route & Exclusive Gear (Advance)',
    subtitle:
      'Unlocks via Stone Tablet after 8 original Dragons (no Clear Save needed!) · North of Coliseum · 0 Magic AP · 15 exclusive items',
    keywords:
      'gba advance dragons den stone tablet unlock no clear save single tree island north of coliseum 15 sub areas earth labyrinth shrine of serenity burning labyrinth dragon temple flame labyrinth grand cavern shrine of repose cloister of trials inner eye labyrinth holy palace treasure room thek ingo fdra gons tombstone puzzle 3 party switch last party rule',
    spoilerKeywords:
      "World of Ruin Kaiser's Breath Kaiser's Lair Kaiser Dragon Omega Weapon",
    badge: 'Advance',
  },
  {
    id: 'gba-tab-den-bosses',
    subTab: 'den-bosses',
    anchorId: 'den-bosses-overview',
    title: 'Dragons’ Den Bosses — 8 Upgraded Dragons & 2 Sanctum Superbosses (Advance)',
    subtitle:
      'All 8 Level 97 Dragons plus Bestiary #383 (5-life Barrier Change) & #384 (3-life rematch superboss)',
    keywords:
      'gba advance dragons den bosses 8 upgraded dragons redux level 97 ice storm earth blue red skull holy gold sanctum ultimate dragon rematch superboss 383 384 barrier change',
    spoilerKeywords:
      "Kaiser Dragon Omega Weapon Kaiser's Lair World of Ruin",
    badge: 'Superbosses',
  },
  {
    id: 'gba-tab-soul-shrine',
    subTab: 'soul-shrine',
    anchorId: 'soul-shrine-overview',
    title: 'Soul Shrine — 128-Battle Gauntlet, 10 Waves & 4 Glutturns (Advance)',
    subtitle:
      'Island west of Mobliz · Clear Data + Dragons’ Den · 9 ghost-room breaks · Battle #128 rematch · Trophy: Master’s Crown',
    keywords:
      'gba advance soul shrine 128 battles 10 waves 9 breaks west of mobliz clear data ghost room exp magic ap bestiary veldt glutturns masters crown',
    spoilerKeywords:
      "Kaiser Dragon Deathgaze Kefka's Tower Warring Triad World of Ruin",
    badge: 'Soul Shrine',
  },

  // All 4 Advance Bonus Espers
  {
    id: 'gba-esper-leviathan',
    subTab: 'bonus-espers',
    anchorId: 'esper-leviathan',
    title: 'Leviathan (Advance Bonus Esper · 70 MP · Flood ×2)',
    subtitle:
      'South Figaro <-> Nikeah ferry ambush · 32,000 HP · Stamina +2 · Tidal Wave · Mog Water Harmony second chance',
    keywords:
      'leviathan bonus esper lord of the sea south figaro nikeah ferry 32000 hp flood stamina +2 70 mp tidal wave tsunami el nino water harmony mog',
    spoilerKeywords: "World of Ruin Paladin's Shield",
    badge: 'Bonus Esper',
  },
  {
    id: 'gba-esper-gilgamesh',
    subTab: 'bonus-espers',
    anchorId: 'esper-gilgamesh',
    title: 'Gilgamesh (Advance Bonus Esper · 80 MP · Valor ×5, Quick ×1)',
    subtitle:
      'Jidoor Auction Excalipoor (500,000 Gil) -> Coliseum Onion Dasher -> 4-party ambush · 38,000 HP · Strength +2',
    keywords:
      'gilgamesh bonus esper sword collector jidoor auction house excalipoor 500000 gil coliseum onion dasher merit award 38000 hp genji glove shield helm armor valor quick strength +2 80 mp enkidu masamune excalibur invisible vanish',
    spoilerKeywords: 'World of Ruin Lightbringer',
    badge: 'Bonus Esper',
  },
  {
    id: 'gba-esper-cactuar',
    subTab: 'bonus-espers',
    anchorId: 'esper-cactuar',
    title: 'Cactuar (Advance Bonus Esper · 50 MP · Teleport / Vanish / Hastega)',
    subtitle:
      '10 Cactuars south of Maranda -> SW tile Gigantuar (30,000 HP · 200 EVA) · Speed +2 · Bring Reraise!',
    keywords:
      'cactuar gigantuar bonus esper maranda desert 10 cactuars southwest corner 30000 hp 200 evasion 1000 needles 10000 needles teleport vanish hastega speed +2 50 mp reraise',
    spoilerKeywords: 'World of Ruin',
    badge: 'Bonus Esper',
  },
  {
    id: 'gba-esper-diabolos',
    subTab: 'bonus-espers',
    anchorId: 'esper-diabolos',
    title: 'Diabolos (Advance Bonus Esper · 80 MP · Graviga ×5, Gravija ×3)',
    subtitle:
      'Chamber north of Inner Dragon Sanctum · HP +100% level-up bonus · Dark Messenger (15/16 current HP)',
    spoilerSubtitle:
      'Chamber north of Kaiser’s Lair after Kaiser Dragon · HP +100% level-up bonus · Dark Messenger (15/16 current HP)',
    keywords:
      'diabolos bonus esper 31st esper inner dragon sanctum graviga gravija hp +100% 80 mp dark messenger gravity 15/16 93.75%',
    spoilerKeywords: "Kaiser Dragon Kaiser's Lair",
    badge: 'Bonus Esper',
  },

  // Exclusive Gear Highlights (All 15 Advance-Exclusive Items Indexed!)
  {
    id: 'gba-gear-swords',
    subTab: 'dragons-den',
    anchorId: 'gear-apocalypse',
    title: 'Apocalypse & Save the Queen (Advance Exclusive Swords)',
    subtitle:
      'Apocalypse (Terra · 250 ATK · MP auto-crit · Red Dragon) & Save the Queen (Celes · 240 ATK · +40% EVA/M.EVA · Blue Dragon)',
    keywords:
      'apocalypse save the queen terra celes advance exclusive swords 250 atk 240 atk red dragon blue dragon coliseum swap',
    badge: 'Advance Gear',
  },
  {
    id: 'gba-gear-weapons-pack',
    subTab: 'dragons-den',
    anchorId: 'gear-zwill-crossblade',
    title: 'Dragons’ Den Exclusive Weapons (Zwill Crossblade, Oborozuki, Zanmato & More)',
    subtitle:
      'Zwill Crossblade, Oborozuki (+50% EVA), Zanmato, Longinus, Gungnir, Godhand, Scorpion Tail, Final Trump, Stardust Rod, Angel Brush',
    keywords:
      'zwill crossblade oborozuki zanmato longinus gungnir godhand scorpion tail final trump stardust rod angel brush locke shadow cyan edgar mog sabin setzer strago relm hidden mime ally treasure room plague neslug flan princess advance exclusive weapons',
    spoilerKeywords: 'Gogo',
    badge: 'Advance Gear',
  },
  {
    id: 'gba-gear-dueling-mask-bone-wrist',
    subTab: 'dragons-den',
    anchorId: 'gear-dueling-mask',
    title: 'Dueling Mask & Bone Wrist (Advance Exclusive Hat & Relic)',
    subtitle:
      'Dueling Mask (Gau · +25% HP · halves all 8 elements) & Bone Wrist (Hidden Yeti Ally · +50% HP/STR · unblockable attacks)',
    spoilerSubtitle:
      'Dueling Mask (Gau · +25% HP · halves all 8 elements) & Bone Wrist (Umaro · +50% HP/STR · unblockable attacks)',
    keywords:
      'dueling mask bone wrist gau hidden yeti ally dragon temple treasure room hat relic halves 8 elements +50% hp strength unblockable advance exclusive',
    spoilerKeywords: 'Umaro',
    badge: 'Advance Gear',
  },
  {
    id: 'gba-gear-excalipoor',
    subTab: 'dragons-den',
    anchorId: 'gear-excalipoor',
    title: 'Excalipoor (Advance Exclusive Sword · 1 ATK)',
    subtitle:
      'Buy for 500,000 Gil at Jidoor Auction House -> Wager at Dragon’s Neck Coliseum to trigger Gilgamesh',
    keywords:
      'excalipoor 1 atk jidoor auction house 500000 gil coliseum onion dasher merit award gilgamesh unlock sword',
    badge: 'Advance Gear',
  },

  // All 8 Upgraded Dragons (Lv. 97)
  {
    id: 'gba-redux-ice-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-ice-dragon',
    title: 'Ice Dragon ×4 (Upgraded Lv. 97 · 32,000 HP each)',
    subtitle:
      'Earth Labyrinth · 4 mirror copies · Weak: Fire · Finish all 4 together · Drops Final Trump (Setzer)',
    keywords:
      'ice dragon x4 upgraded redux earth labyrinth 32000 hp fire mirror clones freezing dust absolute zero northern cross final trump setzer',
    spoilerKeywords: "Paladin's Shield",
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-storm-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-storm-dragon',
    title: 'Storm Dragon (Upgraded Lv. 97 · 62,000 HP)',
    subtitle:
      'Burning Labyrinth · 200 EVA · Weak: Lightning · Use unblockable attacks · Drops Longinus (Edgar)',
    keywords:
      'storm dragon upgraded redux burning labyrinth 62000 hp 200 evasion lightning wind icarus wing unblockable longinus edgar',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-earth-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-earth-dragon',
    title: 'Earth Dragon (Upgraded Lv. 97 · 58,000 HP)',
    subtitle:
      'Earth Labyrinth · Angel Wings Float lock + Invisible in Phase 2 · Drops Godhand (Sabin)',
    keywords:
      'earth dragon upgraded redux earth labyrinth 58000 hp water wind 50 gs quake angel wings invisible vanish savage godhand sabin',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-blue-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-blue-dragon',
    title: 'Blue Dragon (Upgraded Lv. 97 · 57,000 HP)',
    subtitle:
      'Dragon Temple · Ribbon + Haste Rippler trick · Weak: Lightning · Drops Save the Queen (Celes)',
    keywords:
      'blue dragon upgraded redux dragon temple 57000 hp lightning water ribbon haste rippler slow blind poison save the queen celes',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-red-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-red-dragon',
    title: 'Red Dragon (Upgraded Lv. 97 · 59,000 HP · 100s Timer)',
    subtitle:
      'Flame Labyrinth · Invincible for 100 seconds -> Ultima + Flare finisher · Drops Apocalypse (Terra)',
    keywords:
      'red dragon upgraded redux flame labyrinth 59000 hp invincible 100 second timer fire absorb reraise runic ultima flare apocalypse terra',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-skull-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-skull-dragon',
    title: 'Skull Dragon (Upgraded Lv. 97 · 14,000 MP Kill)',
    subtitle:
      'Grand Cavern · Auto-revives on 0 HP · Drain 14,000 MP with Rasp / Osmose · Drops Scorpion Tail',
    spoilerSubtitle:
      'Grand Cavern · Auto-revives on 0 HP · Drain 14,000 MP with Rasp / Osmose · Drops Scorpion Tail (Gogo)',
    keywords:
      'skull dragon upgraded redux grand cavern 61000 hp 14000 mp kill rasp osmose fear lv 5 death disaster ribbon safety bit scorpion tail hidden mime ally',
    spoilerKeywords: 'Gogo',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-holy-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-holy-dragon',
    title: 'Holy Dragon (Upgraded Lv. 97 · 55,000 HP)',
    subtitle:
      'Holy Palace · Cast Reflect to bounce Curaga counters · Quick skips Heartless Angel · Drops Zanmato (Cyan)',
    keywords:
      'holy dragon upgraded redux holy palace 55000 hp 45000 hp 22000 mp reflect curaga counter heartless angel quick force field zanmato cyan',
    spoilerKeywords: 'Gogo',
    badge: 'Den Dragon',
  },
  {
    id: 'gba-redux-gold-dragon',
    subTab: 'den-bosses',
    anchorId: 'redux-gold-dragon',
    title: 'Gold Dragon (Upgraded Lv. 97 · 60,000 HP)',
    subtitle:
      'Dragon Temple · Permanent Runic · Hit with Flood, Meteor, Blitz, Throw, Lore & Summons · Drops Zwill Crossblade (Locke)',
    keywords:
      'gold dragon upgraded redux dragon temple 60000 hp permanent runic water lightning flood meteor quake meltdown blitz throw lore zwill crossblade locke',
    badge: 'Den Dragon',
  },

  // Both Sanctum Superbosses
  {
    id: 'gba-boss-sanctum-dragon',
    subTab: 'den-bosses',
    anchorId: 'boss-sanctum-dragon',
    title: '#383 Sanctum Ultimate Dragon (327,500 Effective HP)',
    spoilerTitle: '#383 Kaiser Dragon (Kaiser’s Lair · 327,500 Effective HP)',
    subtitle:
      '5 lives × 65,500 HP · 9 Barrier Change states · Life 5 Heartless Angel + 100% parting Ultima · Unlocks Diabolos',
    keywords:
      '383 sanctum ultimate dragon inner dragon sanctum 5 lives 65500 327500 hp 9 barrier change heartless angel mind blast last breath revenge blast parting ultima diabolos celestriad steal',
    spoilerKeywords: "Kaiser Dragon Kaiser's Lair Kaiser's Breath",
    badge: 'Superboss',
  },
  {
    id: 'gba-boss-sanctum-rematch',
    subTab: 'den-bosses',
    anchorId: 'boss-sanctum-rematch',
    title: '#384 Sanctum Rematch Superboss (195,000 Effective HP)',
    spoilerTitle: '#384 Omega Weapon (Kaiser’s Lair · 195,000 Effective HP)',
    subtitle:
      '2nd trip to Inner Dragon Sanctum · 3 lives × 65,000 HP · 20s Grand Delta / Mind Blast / Forsaken · Drops Murakumo',
    spoilerSubtitle:
      '2nd trip to Kaiser’s Lair · 3 lives × 65,000 HP · 20s Grand Delta / Mind Blast / Forsaken · Drops Murakumo',
    keywords:
      '384 sanctum rematch superboss inner dragon sanctum 2nd trip 3 lives 65000 195000 hp grand delta mind blast forsaken vengeance heartless angel double act murakumo drop megalixir steal',
    spoilerKeywords: "Omega Weapon Omega Drive Kaiser's Lair",
    badge: 'Superboss',
  },

  // Soul Shrine Glutturns & Master's Crown
  {
    id: 'gba-soul-shrine-glutturns',
    subTab: 'soul-shrine',
    anchorId: 'glutturn-green',
    title: 'All 4 Soul Shrine Glutturns (Green, Blue, Yellow & Red / Pink)',
    subtitle:
      'Give Ether / Hi-Ether / X-Ether / Elixir or steal Force Shield, Celestriad, Master’s Scroll & Soul of Thamasa',
    keywords:
      'glutturn green blue yellow red pink soul shrine ether hi-ether x-ether elixir force shield celestriad masters scroll soul of thamasa steal punish entice ultima',
    badge: 'Glutturns',
  },
  {
    id: 'gba-soul-shrine-waves',
    subTab: 'soul-shrine',
    anchorId: 'soul-shrine-waves',
    title: 'Soul Shrine 10-Wave Map (Battles #1–#128) & Master’s Crown',
    subtitle:
      'All 10 waves from early enemies & 8 Dragons to Wave 10’s 8 upgraded Dragons + Battle #128 rematch · Reward: Master’s Crown',
    spoilerSubtitle:
      'All 10 waves from early enemies, Deathgaze & Warring Triad to Wave 10’s 8 upgraded Dragons + Battle #128 Kaiser Dragon · Reward: Master’s Crown',
    keywords:
      'soul shrine 10 waves 128 battles wave 7 eight dragons wave 8 late bosses wave 9 guardians wave 10 upgraded dragons battle 128 masters crown trophy key item',
    spoilerKeywords:
      "Deathgaze Kefka's Tower Warring Triad Kefka Kaiser Dragon World of Ruin",
    badge: 'Trophy',
  },
];
