import type {
  BlitzEntry,
  BushidoEntry,
  DanceEntry,
  LoreEntry,
  PartyCharacterEntry,
  SlotOutcomeEntry,
  ToolEntry,
  TopRageEntry,
} from '../types/guide';

/**
 * Complete Final Fantasy VI Pixel Remaster Party Roster (14 Characters) & All 6 Sub-Ability Tables:
 * - 8 Sabin Blitzes (exact inputs + Physical vs Magic scaling)
 * - 8 Cyan Bushidos (PR selectable non-blocking charge menu)
 * - 8 Edgar Tools (Zozo 6:10:50 Chainsaw, Cultists' Tower Air Anchor)
 * - 24 Strago Lores (ONLY Force Field from #334 Fiend is permanently missable!)
 * - 8 Mog Dances (ONLY Water Harmony is WOB-only permanently missable in PR!)
 * - 8 Setzer Slot Outcomes (only 7-7-7 counts for Master Gambler)
 * - Top 20 Meta Gau Rages + 55-Pack Veldt Formation Guide
 */

export const VELDT_MECHANICS_NOTE =
  'Pixel Remaster has 252 Rages, including 114 missable ones. Master of the Wild takes 50. Gau uses the monster’s special move 75% of the time and Attack 25% of the time (50% each in older versions). The Veldt cycles through 55 active encounter groups (not the old 64-slot layout with empty groups) and only brings back formations you have met before. With three or fewer active party members (and Gau not the last standing ally), use Leap and win a later normal Veldt fight (never a back, side, or surrounded encounter) without hitting Gau as he returns — he learns from both the Leap battle and the return battle.';

export const PARTY_CHARACTERS: readonly PartyCharacterEntry[] = [
  {
    id: 'char-terra',
    name: 'Terra',
    uniqueCommand: 'Trance',
    baseStats: 'Lv3 · 63 HP / 27 MP · Str 31 · Sta 28 · Spd 33 · Mag 39',
    wobRecruit: 'Prologue (Narshe); leaves at Narshe Cliffs, rejoins after Zozo & Magitek Research Facility.',
    worRecruit: 'Mobliz — Drive off #296 Humbaba on Visit 1 for Fenrir, then revisit after obtaining the Falcon (SW house bookcase) to defeat Humbaba and recruit Terra.',
    spoilerWorRecruit: 'World of Ruin Mobliz — Visit 1 drives off Humbaba for Fenrir; revisit after claiming the Falcon to defeat Humbaba with Trance Terra and recruit her.',
    commandMechanics: 'Natural spell learner (16 spells up to Ultima at Lv 99). Trance doubles physical and magical damage and halves magic damage taken.',
    prFixNote: 'Unused Trance gauge carries over between battles instead of draining after a win.',
    recovery: 'revisitable',
    checkId: 'char-terra',
  },
  {
    id: 'char-locke',
    name: 'Locke',
    uniqueCommand: 'Steal / Mug',
    baseStats: 'Lv1 · 48 HP / 7 MP · Str 37 · Sta 31 · Spd 40 · Mag 28',
    wobRecruit: 'Narshe Mines (rescues Terra with the Moogles).',
    worRecruit: 'Phoenix Cave — Complete the two-party dungeon and reach Locke at the summit (unlocks Narshe’s two locked houses!).',
    commandMechanics: 'Steals enemy items (Thief’s Bracer doubles Steal rate; Brigand’s Glove upgrades Steal into Mug). Equips Valiant Knife (Defense-ignoring).',
    prFixNote: 'Mug always passes the Steal check whenever the physical hit connects, regardless of level difference.',
    recovery: 'revisitable',
    checkId: 'char-locke',
  },
  {
    id: 'char-cyan',
    name: 'Cyan',
    uniqueCommand: 'Bushido',
    baseStats: 'Lv1 · 53 HP / 5 MP · Str 40 · Sta 33 · Spd 28 · Mag 25',
    wobRecruit: "Sabin's Scenario — Doma Castle & Imperial Camp.",
    worRecruit: 'Mt. Zozo — Take Lola’s Letter from NE Maranda, attach it to her pigeon outside, then approach the pigeon in Zozo until it flies behind the Small Tower. Buy Rust-Rid for 1,000 Gil from the honest merchant and open the tower’s rusted door.',
    commandMechanics: '8 Katana techniques (Katana ATK stat does not affect Bushido damage; scales with Level + Strength/Magic). Clearing Cyan’s Dreamscape unlocks all 8 immediately.',
    prFixNote: 'Choose a Bushido from the menu. The rest of the party can take turns while Cyan charges. The old Psycho Cyan trick no longer works.',
    recovery: 'revisitable',
    checkId: 'char-cyan',
  },
  {
    id: 'char-shadow',
    name: 'Shadow',
    uniqueCommand: 'Throw',
    baseStats: 'Lv1 · 51 HP / 6 MP · Str 39 · Sta 30 · Spd 38 · Mag 33',
    wobRecruit: 'Temporary in Act I: South Figaro pub (3,000 Gil), Sabin’s Scenario, Thamasa, and Floating Continent.',
    worRecruit: 'Coliseum — ONLY if you waited at the Floating Continent exit until 0:05! Clear Cave on the Veldt, then bet Ichigeki at the Coliseum and defeat him.',
    spoilerWorRecruit: 'World of Ruin Coliseum — ONLY if you waited until 0:05 on Floating Continent (jumping early kills Shadow permanently, locking Seasoned Hero!). Bet Ichigeki from Cave on the Veldt.',
    commandMechanics: 'Throws Shurikens, Scrolls, and Weapons ignoring Defense. Interceptor blocks and counter-attacks incoming physical hits.',
    prFixNote: 'Thrown weapons can land critical hits in Pixel Remaster. One-time cutoff: Wait at the Floating Continent exit until 0:05!',
    recovery: 'permanent-missable',
    checkId: 'char-shadow',
  },
  {
    id: 'char-edgar',
    name: 'Edgar',
    uniqueCommand: 'Tools',
    baseStats: 'Lv1 · 49 HP / 6 MP · Str 39 · Sta 34 · Spd 30 · Mag 29',
    wobRecruit: 'Figaro Castle (Act I story).',
    worRecruit: 'Figaro Castle Basement (Required) — Follow “Gerad” from Nikeah via ferry to South Figaro, through South Figaro Cave into Figaro Castle.',
    commandMechanics: '8 infinite-use 0-MP machines (weapon ATK does not affect Tool power). Grants 50% Royal Discount at Figaro Castle and Act II South Figaro.',
    prFixNote: 'Debilitator only assigns elemental weaknesses that work on the target. Also, put Edgar in Slot 1 (visible party leader) for 50% off at Figaro Castle and Act II South Figaro.',
    recovery: 'revisitable',
    checkId: 'char-edgar',
  },
  {
    id: 'char-sabin',
    name: 'Sabin',
    uniqueCommand: 'Blitz',
    baseStats: 'Lv1 · 58 HP / 3 MP · Str 47 · Sta 39 · Spd 37 · Mag 28',
    wobRecruit: 'Mt. Kolts (defeat Vargas with Raging Fist).',
    worRecruit: 'Tzen — Enter the collapsing Crumbling House (6-minute timer; loot all 8 missable chests BEFORE rescuing the child!).',
    commandMechanics: '8 zero-MP directional martial arts (unblockable, ignores Back Row penalty; most endgame Blitzes including Phantom Rush scale off MAGIC!).',
    prFixNote: 'Shows learned Blitzes with on-screen prompts, lets you retry wrong inputs without losing a turn, and accepts straight arrows in place of diagonals.',
    recovery: 'revisitable',
    checkId: 'char-sabin',
  },
  {
    id: 'char-celes',
    name: 'Celes',
    uniqueCommand: 'Runic',
    baseStats: 'Lv1 · 44 HP / 15 MP · Str 34 · Sta 31 · Spd 34 · Mag 36',
    wobRecruit: "Locke's Scenario — South Figaro basement prison.",
    worRecruit: 'Solitary Island (Required — starting character of Act II).',
    commandMechanics: 'Natural spell learner (17 spells). Runic absorbs the next eligible spell cast by either side as MP (requires Runic-compatible blade; shuts down Kefka & Tunnel Armor!).',
    prFixNote: 'Runic works alongside physical Evasion, unlike in the original release. Try it with Enhancer (+7 Magic) or the Coliseum Ultimate Sword.',
    recovery: 'revisitable',
    checkId: 'char-celes',
  },
  {
    id: 'char-strago',
    name: 'Strago',
    uniqueCommand: 'Lore',
    baseStats: 'Lv1 · 35 HP / 13 MP · Str 28 · Sta 19 · Spd 25 · Mag 34',
    wobRecruit: 'Thamasa (Burning Home & Esper Cave).',
    worRecruit: 'Cultists’ Tower entrance — Bring Relm in the active party and speak to Strago outside the tower.',
    commandMechanics: '24 Blue Magic Lores (starts with Aqua Breath, Revenge Blast, Stone; trophy needs 20). Must witness ability while able to act and win the fight.',
    prFixNote: 'Force Field is the only permanently missable Lore. Send Strago through the Final Tower’s west door (normally Party 1) and wait for #334 Fiend to cast it. Dark Force can teach 20 of the other Lores.',
    recovery: 'revisitable',
    checkId: 'char-strago',
  },
  {
    id: 'char-relm',
    name: 'Relm',
    uniqueCommand: 'Sketch / Control',
    baseStats: 'Lv1 · 37 HP / 18 MP · Str 26 · Sta 22 · Spd 34 · Mag 44',
    wobRecruit: 'Thamasa (rescued from Burning Home; joins at Esper Cave).',
    worRecruit: 'Owzer’s Mansion, Jidoor — Defeat #306 Chadarnook (inspect the 3 haunted paintings FIRST for #156–#158!).',
    commandMechanics: 'Highest base Magic (44) in the cast. Sketch copies enemy moves; Fake Mustache turns Sketch into Control (crucial for teaching Strago Lores!).',
    prFixNote: 'The classic SNES Sketch crash is completely fixed, and Sketch costs 0 MP.',
    recovery: 'revisitable',
    checkId: 'char-relm',
  },
  {
    id: 'char-setzer',
    name: 'Setzer',
    uniqueCommand: 'Slot / Gil Toss',
    baseStats: 'Lv1 · 46 HP / 9 MP · Str 36 · Sta 32 · Spd 32 · Mag 29',
    wobRecruit: 'Opera House (Act I story — provides the Blackjack airship).',
    worRecruit: 'Kohlingen Pub (Required — opens Darill’s Tomb to claim the Falcon airship).',
    commandMechanics: '3-reel Slot gamble (Heiji’s Jitte changes Slot to Gil Toss). Late-game Fixed Dice + Master’s Scroll deals huge Defense-ignoring 4-hit damage.',
    prFixNote: 'Auto-Battle picks a result without spinning the reels: reported odds are 0.195% (1/512) for 7-7-7 and about 6.06% (about 31/512) for the party-wiping 7-7-BAR. For manual reels, use pause timing instead.',
    recovery: 'revisitable',
    checkId: 'char-setzer',
  },
  {
    id: 'char-mog',
    name: 'Mog',
    uniqueCommand: 'Dance',
    baseStats: 'Lv1 · 39 HP / 16 MP · Str 29 · Sta 26 · Spd 36 · Mag 35',
    wobRecruit: 'Narshe Cliffs (after Magitek Facility) — Chase Lone Wolf and SAVE MOG (NOT Lone Wolf!) so you can learn Act I-only Water Harmony.',
    worRecruit: 'Narshe Mines (Moogle Cave) — Talk to Mog and inspect the wall right behind him for Molulu’s Charm (0 encounters!).',
    commandMechanics: '8 terrain Dance suites (4 sub-skills each at 37.5% [6/16], 37.5% [6/16], 18.75% [3/16], and 6.25% [1/16] odds). Can reach 255 DEF with Snow Scarf + Imp/endgame shields.',
    prFixNote: 'Because the GBA sea-serpent battle was removed, Act I Serpent Trench or Lethe River is the only window to learn Water Harmony. Black Belt reportedly stops countering while Mog is dancing (guides disagree). Do not count on counters during Dance.',
    recovery: 'wob-cutoff',
    checkId: 'char-mog',
  },
  {
    id: 'char-gau',
    name: 'Gau',
    uniqueCommand: 'Rage & Leap',
    baseStats: 'Lv1 · 45 HP / 10 MP · Str 44 · Sta 36 · Spd 38 · Mag 34',
    wobRecruit: "Sabin's Scenario — Buy Dried Meat (150 Gil) in Mobliz and feed it to Gau after a Veldt battle.",
    worRecruit: 'Veldt — Fight on the Veldt with 3 or fewer party members until Gau jumps back in after a victory.',
    commandMechanics: '252 Rages (inherits monster elemental/status immunities + 0-MP abilities). Cannot equip weapons (Merit Award does not work on Gau in Pixel Remaster).',
    prFixNote: 'Rages trigger the monster’s special move 75% of the time (up from 50%). Merit Award no longer works on Gau in Pixel Remaster.',
    recovery: 'revisitable',
    checkId: 'char-gau',
  },
  {
    id: 'char-gogo',
    name: 'Secret Mimic Ally',
    spoilerName: 'Gogo',
    uniqueCommand: 'Mimic',
    baseStats: 'Lv1 · 36 HP / 12 MP · Str 25 · Sta 20 · Spd 30 · Mag 26',
    wobRecruit: 'Not available in Act I.',
    worRecruit: 'Zone Eater’s Belly (Triangle Island, NE map) — Kill 1 Zone Eater for #195 FIRST, then let a 2nd Inhale the whole party!',
    spoilerWorRecruit: 'World of Ruin Zone Eater’s Belly (Triangle Island) — Kill 1 Zone Eater (#195), then let a 2nd Inhale the party and reach Gogo.',
    commandMechanics: 'Repeats the last ally action for 0 MP (including Blitz, Tools, Dualcast, Bum/Phantom Rush!) and equips 3 custom commands in Status menu. Cannot equip Espers.',
    prFixNote: 'Guides disagree on whether this ally can uncurse the Cursed Shield in Pixel Remaster (not confirmed) — use another living party member so you do not risk wasting 256 wins. Quicksave is disabled inside Zone Eater’s Belly.',
    recovery: 'revisitable',
    checkId: 'char-gogo',
  },
  {
    id: 'char-umaro',
    name: 'Yeti Ally',
    spoilerName: 'Umaro',
    uniqueCommand: 'Berserk (Auto)',
    baseStats: 'Lv1 · 60 HP / 0 MP · Str 57 · Sta 46 · Spd 33 · Mag 37',
    wobRecruit: 'Not available in Act I.',
    worRecruit: 'Yeti’s Cave (Narshe Cliffs drop-down after #307 Valigarmanda) — Defeat #309 Yeti, then speak to it with Mog in the party.',
    spoilerWorRecruit: 'World of Ruin Yeti’s Cave (Narshe) — Defeat Valigarmanda & Yeti, then bring Mog to recruit Umaro.',
    commandMechanics: 'Uncontrollable high-STR berserker wearing unremovable Snow Scarf. Blizzard Orb adds AoE Storm; Berserker Ring adds ally-throw attacks. Cannot equip Espers.',
    prFixNote: 'Strong automatic attacker for easy leveling and Cultists’ Tower (still attacks and throws allies inside the Magic-only tower).',
    recovery: 'revisitable',
    checkId: 'char-umaro',
  },
];

export const CHARACTER_BY_ID: Readonly<Record<string, PartyCharacterEntry>> = Object.fromEntries(
  PARTY_CHARACTERS.map((c) => [c.id, c]),
);

// =====================================================================
// 8 SABIN BLITZES
// =====================================================================

export const BLITZES: readonly BlitzEntry[] = [
  { id: 'blitz-raging-fist', name: 'Raging Fist', learnLevel: 'Lv 1', input: '← → ←', scaling: 'Physical', effect: 'Power 110 single-target Defense-ignoring physical strike (required to finish Vargas on Mt. Kolts).' },
  { id: 'blitz-aura-cannon', name: 'Aura Cannon', learnLevel: 'Lv 6', input: '↓ ↙ ← (or ↓ ↓ ←)', scaling: 'Magic', effect: 'Power 68 Holy-elemental single-target magic blast (scales with Magic + Earrings!).' },
  { id: 'blitz-meteor-strike', name: 'Meteor Strike', learnLevel: 'Lv 10', input: 'R L ↓ ↑ (Touch: ↗ ↖ ↓ ↑)', scaling: 'Physical', effect: 'Power 180 Defense-ignoring Suplex (works on Phantom Train #271; fails on heavy/floating foes).' },
  { id: 'blitz-rising-phoenix', name: 'Rising Phoenix', learnLevel: 'Lv 15', input: '← ↙ ↓ ↘ → (or ← ← ↓ ↓ →)', scaling: 'Magic', effect: 'Power 42 Fire-elemental AoE to all enemies with NO multi-target split penalty.' },
  { id: 'blitz-chakra', name: 'Chakra', learnLevel: 'Lv 23', input: 'R L R L ↓ ↑ (Down then Up in Pixel Remaster)', scaling: 'Support', effect: 'Heals all allies except Sabin based on Sabin’s current HP; cures Poison, Darkness, Silence.' },
  { id: 'blitz-razor-gale', name: 'Razor Gale', learnLevel: 'Lv 30', input: '↑ ↗ → ↘ ↓ ↙ ← (or ↑ ↑ → → ↓ ↓ ←)', scaling: 'Magic', effect: 'Power 78 Wind-elemental AoE to all enemies with no split penalty.' },
  { id: 'blitz-soul-spiral', name: 'Soul Spiral', learnLevel: 'Lv 42', input: 'R L ↑ ↓ → ←', scaling: 'Support', effect: 'Sacrifices Sabin (KO + leaves battle) to fully heal HP & cure statuses (except KO) for all allies.' },
  { id: 'blitz-phantom-rush', name: 'Phantom Rush', learnLevel: 'Lv 70 (or Duncan’s Cabin Act II)', input: '← ↖ ↑ ↗ → ↘ ↓ ↙ ← (or ← ← ↑ ↑ → → ↓ ↓ ←)', scaling: 'Magic', effect: 'Power 128 non-elemental magic strike IGNORING Magic Defense (easy 9,999 damage; unlocks Master Monk!).' },
];

// =====================================================================
// 8 CYAN BUSHIDOS
// =====================================================================

export const BUSHIDOS: readonly BushidoEntry[] = [
  { id: 'bushido-fang', level: 1, name: 'Fang', learnLevel: 'Lv 1', chargeTime: 'Fast (3)', effect: 'Strength-based single-target strike IGNORING Defense; never misses.' },
  { id: 'bushido-sky', level: 2, name: 'Sky', learnLevel: 'Lv 6', chargeTime: 'Fast (5)', effect: 'Counter stance: retaliates against next physical attack with unblockable Magic-Defense-ignoring magic strike.' },
  { id: 'bushido-tiger', level: 3, name: 'Tiger', learnLevel: 'Lv 12', chargeTime: 'Medium (7)', effect: 'Removes 50% of one enemy’s current HP + inflicts Sap; never misses.' },
  { id: 'bushido-flurry', level: 4, name: 'Flurry', learnLevel: 'Lv 15', chargeTime: 'Medium (9)', effect: '4 physical hits on random enemies (back-row full power; best speed-to-damage Bushido in Pixel Remaster).' },
  { id: 'bushido-dragon', level: 5, name: 'Dragon', learnLevel: 'Lv 24', chargeTime: 'Medium (11)', effect: 'Magic-scaling single-target HP & MP drain; never misses.' },
  { id: 'bushido-eclipse', level: 6, name: 'Eclipse', learnLevel: 'Lv 34 (or Dreamscape)', chargeTime: 'Slow (13)', effect: 'Non-elemental magic AoE to all enemies + inflicts Stop.' },
  { id: 'bushido-tempest', level: 7, name: 'Tempest', learnLevel: 'Lv 44 (or Dreamscape)', chargeTime: 'Slow (15)', effect: '4 Defense-ignoring physical strikes on random enemies (back-row full power; up to 9,999×4!).' },
  { id: 'bushido-oblivion', level: 8, name: 'Oblivion', learnLevel: 'Lv 70 (or Dreamscape)', chargeTime: 'Slowest (17)', effect: 'Attempts Instant KO on all enemies. Clearing Cyan’s Dreamscape unlocks all 8 Bushidos immediately (Master Samurai!).' },
];

// =====================================================================
// 8 EDGAR TOOLS
// =====================================================================

export const TOOLS: readonly ToolEntry[] = [
  { id: 'tool-auto-crossbow', name: 'Auto Crossbow', source: 'Starts with Edgar; Figaro Castle Tool Shop', cost: '250 Gil', effect: 'Power 125 unblockable physical AoE to all enemies (0 MP, never consumed).' },
  { id: 'tool-noiseblaster', name: 'Noiseblaster', source: 'Figaro Castle & Act I South Figaro shops', cost: '500 Gil', effect: 'Inflicts Confuse on all vulnerable enemies (100% accuracy — works even on Red & Ice Dragons!).' },
  { id: 'tool-bioblaster', name: 'Bioblaster', source: 'Figaro Castle & Act I South Figaro shops; #078 Proto Armor drop', cost: '750 Gil', effect: 'Power 20 Poison-elemental magic AoE + inflicts Poison on all enemies.' },
  { id: 'tool-flash', name: 'Flash', source: 'Figaro Castle Tool Shop (Post-Narshe Defense / Act II)', cost: '1,000 Gil', effect: 'Power 42 non-elemental magic AoE + inflicts Darkness (Blind) on all enemies.' },
  { id: 'tool-drill', name: 'Drill', source: 'Figaro Castle Tool Shop (Post-Narshe Defense / Act II); Steal #255 Fortis', cost: '3,000 Gil', effect: 'Power 191 unblockable, Defense-ignoring single-target physical strike.' },
  { id: 'tool-chainsaw', name: 'Chainsaw', source: 'Zozo Clock Puzzle (set northern tower clock to 6:10:50!); Steal #252 Duel Armor', cost: 'Not sold', effect: 'Power 252 Defense-ignoring strike (75%) OR Instant Death (25% — can fail on KO-immune bosses).' },
  { id: 'tool-debilitator', name: 'Debilitator', source: 'Zozo chest; Act II Figaro Castle Tool Shop (50% off with Edgar in Slot 1)', cost: '5,000 Gil', effect: 'Assigns an elemental weakness that actually affects the target in Pixel Remaster.' },
  { id: 'tool-air-anchor', name: 'Air Anchor', source: 'Cultists’ Tower: examine the east wall of the first treasure room (Safety Bit), then go outside and downstairs to the new door. Also steal from #248 Gamma or bet Cursed Ring at the Coliseum.', cost: 'Not sold', effect: 'Power 128 physical hit + causes target to instantly self-destruct on its next action.' },
];

// =====================================================================
// 24 STRAGO LORES (Force Field = ONLY permanently missable Lore!)
// =====================================================================

export const LORES: readonly LoreEntry[] = [
  { id: 'lore-aqua-breath', name: 'Aqua Breath', mp: 22, source: 'Starts known with Strago', effect: 'Power 71 Water/Wind AoE magic damage to all enemies.', recovery: 'revisitable' },
  { id: 'lore-revenge-blast', name: 'Revenge Blast', mp: 31, source: 'Starts known with Strago', effect: 'Single-target damage equal to Strago’s (Max HP − Current HP).', recovery: 'revisitable' },
  { id: 'lore-stone', name: 'Stone', mp: 22, source: 'Starts known with Strago', effect: 'Power 40 magic damage + Confuse (8× if target Lv equals caster Lv).', recovery: 'revisitable' },
  { id: 'lore-doom', name: 'Doom', mp: 20, source: '#089 Zombie Dragon (Rage) or #295 Nelapa', fallbackSource: '#155 Death Warden, #240 Dark Force', effect: 'Inflicts Doom (10-second countdown KO).', recovery: 'revisitable' },
  { id: 'lore-roulette', name: 'Roulette', mp: 10, source: '#075 Onion Knight (Sketch) or #295 Nelapa', fallbackSource: '#259 Ahriman (Rage), #240 Dark Force', effect: 'Randomly Instant-KOs one ally or enemy on the field.', recovery: 'revisitable' },
  { id: 'lore-tsunami', name: 'Tsunami', mp: 30, source: '#220 Enuo (Ancient Castle Rage/Control) or #322 Blue Dragon', fallbackSource: '#240 Dark Force (Control/Sketch), #332 Ultima Buster', effect: 'Power 50 Water AoE to all enemies with NO multi-target split penalty.', recovery: 'revisitable' },
  { id: 'lore-aero', name: 'Aero', mp: 41, source: '#140 Marchosias (Act II Kohlingen Sketch/Control) or #178 Sprinter (Rage)', fallbackSource: '#325 Storm Dragon, #318 Sky Superboss, #240 Dark Force', effect: 'Power 125 Wind AoE (highest raw base power Lore!).', recovery: 'revisitable' },
  { id: 'lore-1000-needles', name: '1000 Needles', mp: 50, source: '#106 Brainpan (Floating Continent)', fallbackSource: '#176 Cactuar (Maranda Desert), #243 Mover, #240 Dark Force', effect: 'Fixed 1,000 damage to one enemy ignoring Defense.', recovery: 'revisitable' },
  { id: 'lore-mighty-guard', name: 'Mighty Guard', mp: 80, source: '#119 Land Ray (Act II Albrook/Solitary Island desert — Sketch/Control or Rage)', fallbackSource: '#243 Mover (Final Tower)', effect: 'Casts Protect and Shell on all allies simultaneously.', recovery: 'revisitable' },
  { id: 'lore-white-wind', name: 'White Wind', mp: 45, source: '#103 Venobennu (Act I Esper Cave)', fallbackSource: '#116 Peeper, #140 Marchosias, #240 Dark Force (Control)', effect: 'Heals all allies by caster’s current HP with no split penalty.', recovery: 'revisitable' },
  { id: 'lore-lv5-death', name: 'Lv. 5 Death', mp: 22, source: '#079 Trapper (Magitek Facility / Veldt) or #108 Apocrypha', fallbackSource: '#219 Devil, #252 Duel Armor, #240 Dark Force', effect: 'Instant Death on all enemies whose Level is a multiple of 5.', recovery: 'revisitable' },
  { id: 'lore-lv4-flare', name: 'Lv. 4 Flare', mp: 42, source: '#079 Trapper or #108 Apocrypha', fallbackSource: '#186 Magna Roader (Brown) Rage, #321 Red Dragon, #240 Dark Force', effect: 'Power 66 Magic-Defense-ignoring non-elemental hit on all enemies with Level divisible by 4.', recovery: 'revisitable' },
  { id: 'lore-lv3-confuse', name: 'Lv. 3 Confuse', mp: 28, source: '#079 Trapper or #108 Apocrypha', fallbackSource: '#138 Dante, #219 Devil, #240 Dark Force', effect: 'Inflicts Confuse on all enemies with Level divisible by 3.', recovery: 'revisitable' },
  { id: 'lore-reflect-q', name: 'Reflect ???', mp: 0, source: '#303 Dullahan (Darill’s Tomb) or #258 Daedalus', fallbackSource: '#240 Dark Force', effect: 'Inflicts Darkness, Silence, and Slow on all enemies currently under Reflect.', recovery: 'revisitable' },
  { id: 'lore-lv-q-holy', name: 'Lv. ? Holy', mp: 50, source: '#303 Dullahan or #211 Alluring Rider', fallbackSource: '#257 InnoSent, #240 Dark Force', effect: 'Power 120 Magic-Defense-ignoring Holy blast on enemies whose Level divides by the last digit of your Gil.', recovery: 'revisitable' },
  { id: 'lore-traveler', name: 'Traveler', mp: 1, source: '#097 Intangir (Sketch) or #177 Crawler (Sketch/Rage)', fallbackSource: '#189 Tonberry, #315 Master Tonberry, #240 Dark Force', effect: 'Fixed damage = Total Steps ÷ 32 (actual MP cost scales with playtime hours × 2).', recovery: 'revisitable' },
  { id: 'lore-force-field', name: 'Force Field', mp: 24, source: 'Only #334 Fiend, via the Final Tower’s west door (normally Party 1). Keep Strago able to act and wait for a cast below 32,640 HP before winning.', effect: 'Nullifies one randomly chosen element on both sides for the rest of the battle. The only permanently missable Lore.', recovery: 'permanent-missable' },
  { id: 'lore-dischord', name: 'Dischord', mp: 68, source: '#086 Chaser (Magitek Facility / Veldt)', fallbackSource: '#177 Crawler, #248 Gamma (Rage), #240 Dark Force', effect: 'Halves one enemy’s Level (cripples boss damage & unlocks Lv. 5 Death combos).', recovery: 'revisitable' },
  { id: 'lore-bad-breath', name: 'Bad Breath', mp: 32, source: '#144 Malboro (Darill’s Tomb)', fallbackSource: '#249 Great Malboro, #240 Dark Force', effect: 'Inflicts Poison, Darkness, Sleep, Confuse, Silence, and Imp on one enemy.', recovery: 'revisitable' },
  { id: 'lore-transfusion', name: 'Transfusion', mp: 1, source: '#097 Intangir (Rage)', fallbackSource: '#142 Mousse (Act II Kohlingen), #256 Junk (Final Tower)', effect: 'Fully heals one ally’s HP/MP and cures statuses; caster is KO’d and removed from battle.', recovery: 'revisitable' },
  { id: 'lore-rippler', name: 'Rippler', mp: 66, source: '#174 Leap Frog (Act I Narshe overworld)', fallbackSource: '#322 Blue Dragon, #240 Dark Force', effect: 'Swaps status effects between Strago and the target (Pixel Remaster fixed the old permanent status-theft bug).', recovery: 'revisitable' },
  { id: 'lore-quasar', name: 'Quasar', mp: 50, source: '#335 Goddess (Final Tower boss)', fallbackSource: '#240 Dark Force (Final Tower)', effect: 'Power 57 non-elemental AoE to all enemies ignoring Magic Defense.', recovery: 'revisitable' },
  { id: 'lore-grand-delta', name: 'Grand Delta', mp: 64, source: 'ONLY #319 Hidon (Ebot’s Rock — feed 22 Coral to chest)', fallbackSource: 'Respawns if you talk to Gungho in Thamasa — NOT missable!', effect: 'Power 84 non-elemental AoE ignoring Magic Defense (strongest Lore in the game!).', recovery: 'revisitable' },
  { id: 'lore-self-destruct', name: 'Self-Destruct', mp: 1, source: '#098 Balloon (Act I Burning Home) or #045 Bomb (Rage)', fallbackSource: '#256 Junk, #240 Dark Force', effect: 'Deals damage equal to caster’s current HP to one enemy; KOs caster.', recovery: 'revisitable' },
];

// =====================================================================
// 8 MOG DANCES (Water Harmony = WOB-ONLY PERMANENTLY MISSABLE!)
// =====================================================================

export const DANCES: readonly DanceEntry[] = [
  { id: 'dance-wind-rhapsody', name: 'Wind Rhapsody', terrain: 'Plains / Grasslands (starts known)', subDances: 'Wind Slash (37.5%, 6/16) · Sunbath (37.5%, 6/16) · Plasma (18.75%, 3/16) · Cockatrice (6.25%, 1/16)', recovery: 'revisitable', note: 'Starts known when Mog joins; solid early Wind AoE and party heal.' },
  { id: 'dance-forest-nocturne', name: 'Forest Nocturne', terrain: 'Forests (Phantom Forest / World Map forests)', subDances: 'Leaf Swirl (37.5%, 6/16) · Forest Healing (37.5%, 6/16) · Will o’ the Wisp (18.75%, 3/16) · Wombat (6.25%, 1/16)', recovery: 'revisitable', note: 'Great party status cure via Forest Healing.' },
  { id: 'dance-desert-lullaby', name: 'Desert Lullaby', terrain: 'Deserts (Figaro Desert / Maranda Desert)', subDances: 'Sandstorm (37.5%, 6/16) · Antlion (37.5%, 6/16) · Wind Slash (18.75%, 3/16) · Meerkat (6.25%, 1/16)', recovery: 'revisitable', note: 'Antlion instant-KOs vulnerable desert foes; Meerkat grants party Haste.' },
  { id: 'dance-love-serenade', name: 'Love Serenade', terrain: 'Towns & Interiors (Zozo, Owzer’s Mansion)', subDances: 'Will o’ the Wisp (37.5%, 6/16) · Apparition (37.5%, 6/16) · Snare (18.75%, 3/16) · Tapir (6.25%, 1/16)', recovery: 'revisitable', note: 'Tapir cures all party statuses and fully restores HP/MP for sleeping allies.' },
  { id: 'dance-earth-blues', name: 'Earth Blues', terrain: 'Mountains (Mt. Kolts, Mt. Zozo)', subDances: 'Rock Slide (37.5%, 6/16) · Sonic Boom (37.5%, 6/16) · Sunbath (18.75%, 3/16) · Boar Brigade (6.25%, 1/16)', recovery: 'revisitable', note: 'Sonic Boom strips 5/8 of enemy HP + Sap.' },
  { id: 'dance-water-harmony', name: 'Water Harmony', terrain: 'Rivers / Underwater (Act I Serpent Trench or Lethe River only)', subDances: 'El Niño (37.5%, 6/16) · Plasma (37.5%, 6/16) · Apparition (18.75%, 3/16) · Raccoon (6.25%, 1/16)', recovery: 'permanent-missable', note: 'Permanently missable in Pixel Remaster (the GBA sea-serpent rematch was removed). Save Mog in Act I Narshe and take him through Serpent Trench before the Floating Continent.' },
  { id: 'dance-twilight-requiem', name: 'Twilight Requiem', terrain: 'Caves & Dungeons (Narshe Mines, South Figaro Cave)', subDances: 'Cave-In (37.5%, 6/16) · Snare (37.5%, 6/16) · Will o’ the Wisp (18.75%, 3/16) · Poisonous Frog (6.25%, 1/16)', recovery: 'revisitable', note: 'Cave-In removes 75% HP + Sap; Snare offers strong instant KO.' },
  { id: 'dance-snowman-rondo', name: 'Snowman Rondo', terrain: 'Snowfields (Act II Narshe Cliffs only)', subDances: 'Snowball (37.5%, 6/16) · Avalanche (37.5%, 6/16) · Snare (18.75%, 3/16) · Arctic Hare (6.25%, 1/16)', recovery: 'revisitable', note: 'Learn Snowman Rondo (Snowman Jazz in the SNES version) on the Narshe cliffs in Act II.' },
];

// =====================================================================
// SETZER SLOTS — ALL 8 OUTCOMES & MASTER GAMBLER ODDS
// =====================================================================

export const SLOT_OUTCOMES: readonly SlotOutcomeEntry[] = [
  { reels: '7 – 7 – 7', name: "Joker's Death (Enemy)", autoOdds: '~0.195% (1/512; reported)', effect: 'Attempts Instant KO on all enemies. ONLY qualifying spin for the Master Gambler trophy! Use Pause-Buffer on Chocobo (Reels 1–2) and Bahamut (Reel 3).', countsForTrophy: true },
  { reels: '7 – 7 – BAR', name: "Joker's Death (Ally Wipe)", autoOdds: '~6.06% (about 31/512; reported)', effect: 'Instantly KOs your ENTIRE PARTY (Game Over). Does NOT unlock Master Gambler — quicksave before Auto-Battle grinding!' },
  { reels: 'BAR – BAR – BAR', name: 'Summon (Esper)', autoOdds: 'Random (~4% per Esper)', effect: 'Summons 1 of 25 random Espers (excludes Odin & Raiden; can summon Ragnarok even if you chose the Sword!).' },
  { reels: 'Airship – Airship – Airship', name: 'Dive Bomb', autoOdds: 'Common Triple', effect: 'Power 130 non-elemental magic AoE to all enemies (highest raw damage reel payout).' },
  { reels: 'Dragon – Dragon – Dragon', name: 'Mega Flare', autoOdds: 'Uncommon Triple', effect: 'Power 92 Bahamut non-elemental AoE ignoring Magic Defense.' },
  { reels: 'Diamond – Diamond – Diamond', name: 'Prismatic Flash', autoOdds: 'Common Triple', effect: 'Power 84 non-elemental magic AoE to all enemies; never misses.' },
  { reels: 'Chocobo – Chocobo – Chocobo', name: 'Chocobo Stampede', autoOdds: 'Common Triple', effect: 'Power 36 Defense-ignoring AoE with no split penalty (misses Floating enemies).' },
  { reels: 'Any Mismatch', name: 'Mysidian Rabbit', autoOdds: 'Default', effect: 'Small party HP heal + cures Darkness, Poison, and Sleep.' },
];

// =====================================================================
// TOP 20 META GAU RAGES (Verified PR Names & Exact Bestiary Nos)
// =====================================================================

export const TOP_RAGES: readonly TopRageEntry[] = [
  { monster: 'Stray Cat', bestiaryNo: '032', ability: 'Cat Scratch (4× Physical Attack)', whyMeta: 'Immediate Act I 4× Attack nuke (Veldt Tables 7–8); shreds early bosses for 0 MP.' },
  { monster: 'Rafflesia', bestiaryNo: '157', ability: 'Entice (Immunity-Bypassing Charm)', whyMeta: 'Forces one enemy to attack allies and heal your party; ignores status immunity (subject to hit rate/evasion), one target per caster, ends on KO. Missable in Owzer’s Mansion paintings.' },
  { monster: 'Magic Urn', bestiaryNo: '221', ability: 'Curaga + Absorbs All 8 Elements', whyMeta: 'Invincible elemental tank immune to nearly every status and Instant Death + free 0-MP Curaga (Table 45).' },
  { monster: 'Io', bestiaryNo: '215', ability: 'Flare Star (Lowest Target Lv × 80 Fire AoE)', whyMeta: 'Unblockable Fire AoE equal to lowest target level × 80 split across targets; melts high-level bosses (missable in Cyan’s Dreamscape; Table 18).' },
  { monster: 'Behemoth', bestiaryNo: '111', ability: 'Meteor (0 MP, Ignores Magic Defense)', whyMeta: 'Free endgame Meteor obtainable before Act II on the Floating Continent (Tables 23–24).' },
  { monster: 'Tyrannosaur', bestiaryNo: '172', ability: 'Meteor (0 MP, No Weaknesses)', whyMeta: 'Casts player-strength Meteor with no elemental weaknesses (Dinosaur Forest; Table 41).' },
  { monster: 'Aspiran', bestiaryNo: '051', ability: 'Gigavolt + Absorbs Water, Float', whyMeta: 'Thundaga-tier Lightning nuke available as early as Sabin’s Serpent Trench (Tables 9, 11).' },
  { monster: 'Intangir', bestiaryNo: '097', ability: 'Transfusion + Innate Vanish & Float', whyMeta: 'Act I Triangle Island missable — heavy tanking plus a full HP/MP sacrifice heal (teaches Transfusion Lore; Table 27).' },
  { monster: 'Veil Dancer', bestiaryNo: '065', ability: 'Blizzara (0 MP)', whyMeta: 'Earliest Blizzara spam in Act I (Zozo; Table 14) — melts mid-Act I dungeons.' },
  { monster: 'Mu', bestiaryNo: '016', ability: 'Snare (Unblockable Instant KO)', whyMeta: 'Early Act I reliable Instant Death on vulnerable foes (South Figaro area; Tables 3–4).' },
  { monster: 'Anguiform', bestiaryNo: '050', ability: 'Aqua Breath + Absorbs Water', whyMeta: 'Early Act I Water/Wind AoE powerhouse (Serpent Trench; Table 11).' },
  { monster: 'Litwor Chicken', bestiaryNo: '068', ability: 'Quake (0 MP Earth AoE)', whyMeta: 'Free Act I Quake attacks — pair with Float or Gaia Gear to protect or heal your party (Table 19).' },
  { monster: 'Cirpius', bestiaryNo: '020', ability: 'Hastega + Innate Float', whyMeta: 'Free 0-MP party Hastega available right when Gau joins on the Act I Veldt (Mt. Kolts; Table 4).' },
  { monster: 'Land Ray', bestiaryNo: '119', ability: 'Mighty Guard (Party Protect + Shell)', whyMeta: 'Free 0-MP Mighty Guard buff AND lets Strago learn Mighty Guard Lore on the Veldt (Table 25).' },
  { monster: 'Destroyer', bestiaryNo: '082', ability: 'Reraise + Absorbs Lightning', whyMeta: 'Free 0-MP Reraise before reaching Phoenix Cave (missable in Magitek Research Facility; Table 46).' },
  { monster: 'Yojimbo', bestiaryNo: '239', ability: 'Shock (Non-Elemental AoE)', whyMeta: 'Unleashes the high-power Shock non-elemental AoE for 0 MP (Final Tower; Table 53).' },
  { monster: 'Mover', bestiaryNo: '243', ability: 'Meltdown + Innate Float', whyMeta: 'Free 0-MP Meltdown AoE — pair with Flame Shields / Minerva Bustier to heal party while obliterating foes (Table 53).' },
  { monster: 'Fiend Dragon', bestiaryNo: '242', ability: 'Northern Cross (AoE Freeze)', whyMeta: 'Pixel Remaster fixed the old Northern Cross miss bug, letting it freeze whole enemy groups solid (Tables 29, 38).' },
  { monster: 'Baalzephon', bestiaryNo: '204', ability: 'Blizzaga + Absorbs 6 Elements', whyMeta: 'Absorbs everything except Fire/Holy + Innate Float + free Blizzaga (Tables 44–45).' },
  { monster: 'Outsider', bestiaryNo: '250', ability: 'Holy + Innate Haste', whyMeta: 'Free Hasted Holy spam (or swap for #253 Great Behemoth for endgame Meteor; Table 53).' },
];
