export type ActiveView =
  | 'operahub'
  | 'walkthrough'
  | 'chests'
  | 'party'
  | 'espers'
  | 'bestiary'
  | 'achievements'
  | 'gba-bonus';

export type PlaystyleMode = 'story' | 'platinum' | '100%';
export type GuideTheme = 'dark' | 'light';
export type GuidePlatform = 'pixel-remaster' | 'gba-advance';

export type RecoveryStatus =
  | 'permanent-missable'
  | 'wob-cutoff'
  | 'revisitable'
  | 'gba-advance-only';

export type EraTag = 'wob-early' | 'wob-late' | 'wor' | 'kefka-tower';

export interface GuidePreferences {
  theme: GuideTheme;
  spoilerSafe: boolean;
  platform: GuidePlatform;
}

export interface PersistedGuideState {
  schemaVersion: 2;
  guideSlug: 'ff6';
  checked: Record<string, boolean>;
  preferences: GuidePreferences;
  notes: string;
  updatedAt: number;
}

export interface CompanionState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: number;
}

export type SyncStatus =
  | 'local-only'
  | 'signed-out'
  | 'syncing'
  | 'synced'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: PersistedGuideState;
  cloudState: PersistedGuideState;
  onlyLocalIds: string[];
  onlyCloudIds: string[];
}

export interface BossQuickCard {
  id: string;
  bestiaryNo: string;
  name: string;
  spoilerName?: string;
  hp: string;
  weaknesses: string;
  elementalResistances: string;
  statusVulnerabilities: string;
  recommendedParty: string;
  stealDropWarning: string;
  tactics: string;
  recovery: RecoveryStatus;
}

export interface InlineShopBuy {
  name: string;
  cost: string;
  note: string;
  priority: 'essential' | 'recommended' | 'optional';
}

export interface InlineShopStop {
  town: string;
  targetShopId?: string;
  shopKinds: string;
  cutoffWarning?: string;
  recommendedBuys: readonly InlineShopBuy[];
  tip?: string;
}

export interface RoutePickupCheck {
  id: string;
  label: string;
  spoilerLabel?: string;
  location: string;
  category:
    | 'chest-sweep'
    | 'hidden-item'
    | 'esper'
    | 'missable-bestiary'
    | 'character'
    | 'dragon'
    | 'tool-lore-dance'
    | 'wayfarer';
  recovery: RecoveryStatus;
  note?: string;
  spoilerNote?: string;
}

export interface PreCutoffGate {
  id: string;
  title: string;
  spoilerTitle?: string;
  warning: string;
  spoilerWarning?: string;
  recovery: RecoveryStatus;
  isPermanentPonr: boolean;
  requiredCheckIds: readonly string[];
}

export interface WalkthroughStep {
  id: string;
  order: number;
  act: 1 | 2 | 3 | 4;
  actTitle: string;
  spoilerActTitle?: string;
  eraTag: EraTag;
  title: string;
  spoilerTitle?: string;
  location: string;
  recommendedLevel: string;
  chestDelta: number;
  cumulativeChests: number;
  hiddenItemDelta: number;
  cumulativeHiddenItems: number;
  missableChestCount: number;
  missableHiddenCount: number;
  isOneTimeDungeon?: boolean;
  summary: string;
  directions: readonly string[];
  inlineShops?: readonly InlineShopStop[];
  bossCards?: readonly BossQuickCard[];
  linkedBestiaryNos?: readonly string[];
  linkedEsperIds?: readonly string[];
  linkedChestLocationIds?: readonly string[];
  linkedCharacterIds?: readonly string[];
  linkedAchievementIds?: readonly string[];
  pickupChecks: readonly RoutePickupCheck[];
  gate?: PreCutoffGate;
  editionNote?: string;
  checkId: string;
}

export interface BestiaryDrop {
  item: string;
  spoilerItem?: string;
  kind: 'drop' | 'steal';
}

export interface BestiaryEntry {
  no: string;
  id: string;
  name: string;
  spoilerName?: string;
  level: number;
  hp: string;
  exp: number;
  gil: number;
  locations: string;
  weaknesses: string;
  elementalResistances: string;
  statusVulnerabilities: string;
  loreNote?: string;
  drops: readonly BestiaryDrop[];
  notes: string;
  isBoss?: boolean;
  isMissable?: boolean;
  isNonVeldtKillOnSight?: boolean;
  missableCutoff?: string;
  era: 1 | 2 | 3;
}

export type ItemCatalogCategory = 'weapon' | 'armor' | 'relic' | 'consumable' | 'key-item';

export interface ItemEncyclopediaEntry {
  id: string;
  name: string;
  spoilerName?: string;
  category: ItemCatalogCategory;
  subCategory: string;
  stats: string;
  cost: string;
  battleCastSpell?: string;
  effect: string;
  sources: string;
  droppedByNos: readonly string[];
  recovery: RecoveryStatus;
}

export type MagicCategory = 'black' | 'white' | 'grey';

export interface MagicSpell {
  id: string;
  category: MagicCategory;
  mp: number;
  name: string;
  power: string;
  naturalLearner?: string;
  bestEspers: string;
  effect: string;
  recommended: boolean;
}

export interface EsperEntry {
  id: string;
  name: string;
  spoilerName?: string;
  era: 'World of Balance' | 'World of Ruin';
  statBonusPr: string;
  statBonusGroup: 'strength' | 'magic' | 'speed' | 'utility';
  summonName: string;
  summonMp: number;
  summonEffect: string;
  spellsTaught: readonly { spell: string; rate: string }[];
  acquisition: string;
  recovery: RecoveryStatus;
  notes?: string;
  checkId: string;
}

export interface TownShopEntry {
  id: string;
  town: string;
  spoilerTown?: string;
  era: 'World of Balance' | 'World of Ruin';
  edgarDiscount?: boolean;
  closesAfterWob?: boolean;
  availabilityNote?: string;
  weapons: readonly { name: string; cost: number; note?: string }[];
  armor: readonly { name: string; cost: number; note?: string }[];
  relics: readonly { name: string; cost: number; note?: string }[];
  items: readonly { name: string; cost: number; note?: string }[];
}

export interface ChestLocation {
  id: string;
  name: string;
  spoilerName?: string;
  era: 'World of Balance' | 'World of Ruin';
  chestCount: number;
  hiddenItemCount: number;
  missableChestCount: number;
  missableHiddenCount: number;
  notableLoot: readonly string[];
  walkthroughStepId: string;
  notes: string;
  recovery: RecoveryStatus;
}

export interface ChestUpgradeTrap {
  location: string;
  containerType: 'Chest' | 'Hidden Barrel/Crate';
  wobInitial: string;
  wobLocke?: string;
  worUpgraded: string;
  recommendation: string;
}

export interface LegendaryDragonEntry {
  id: string;
  order: number;
  name: string;
  bestiaryNo: string;
  element: string;
  weakness: string;
  hp: string;
  location: string;
  spoilerLocation?: string;
  reward: string;
  tactics: string;
  checkId: string;
}

export interface ColiseumTradeEntry {
  id: string;
  wager: string;
  spoilerWager?: string;
  opponent: string;
  spoilerOpponent?: string;
  prize: string;
  spoilerPrize?: string;
  chainNote: string;
  spoilerChainNote?: string;
  priority: 'S' | 'A' | 'B';
}

export interface PartyCharacterEntry {
  id: string;
  name: string;
  spoilerName?: string;
  uniqueCommand: string;
  baseStats: string;
  wobRecruit: string;
  worRecruit: string;
  spoilerWorRecruit?: string;
  commandMechanics: string;
  prFixNote: string;
  recovery: RecoveryStatus;
  checkId: string;
}

export interface BlitzEntry {
  id: string;
  name: string;
  learnLevel: string;
  input: string;
  scaling: 'Physical' | 'Magic' | 'Support';
  effect: string;
}

export interface BushidoEntry {
  id: string;
  level: number;
  name: string;
  learnLevel: string;
  chargeTime: string;
  effect: string;
}

export interface ToolEntry {
  id: string;
  name: string;
  source: string;
  cost: string;
  effect: string;
}

export interface LoreEntry {
  id: string;
  name: string;
  mp: number;
  source: string;
  fallbackSource?: string;
  effect: string;
  recovery: RecoveryStatus;
}

export interface DanceEntry {
  id: string;
  name: string;
  terrain: string;
  subDances: string;
  recovery: RecoveryStatus;
  note: string;
}

export interface SlotOutcomeEntry {
  reels: string;
  name: string;
  autoOdds: string;
  effect: string;
  countsForTrophy?: boolean;
}

export interface TopRageEntry {
  monster: string;
  bestiaryNo?: string;
  ability: string;
  whyMeta: string;
}

export interface RageEncyclopediaEntry {
  id: string;
  no: number;
  monster: string;
  bestiaryNo?: string;
  isNonBestiary?: boolean;
  isStarting?: boolean;
  isMetaTop20?: boolean;
  isBossRage?: boolean;
  teachesLore?: boolean;
  specialAbility: string;
  veldtNote: string;
  primaryArea: string;
  isMissable: boolean;
  missableCutoff?: string;
}

export interface AchievementEntry {
  id: string;
  name: string;
  spoilerName?: string;
  description: string;
  spoilerDescription?: string;
  category: 'story' | 'espers' | 'abilities' | 'exploration' | 'bestiary' | 'combat' | 'platinum';
  psGrade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  xboxGamerscore: number | null;
  missable: boolean;
  secret?: boolean;
  howToUnlock: string;
  spoilerHowToUnlock?: string;
  linkedView: ActiveView;
  linkedAnchor?: string;
  checkId: string;
}

export interface EditionDeltaEntry {
  id: string;
  topic: string;
  pixelRemaster: string;
  gbaAdvance: string;
  spoilerGbaAdvance?: string;
}

export interface SearchDocument {
  id: string;
  kind:
    | 'walkthrough'
    | 'bestiary'
    | 'item'
    | 'esper'
    | 'spell'
    | 'shop'
    | 'chest'
    | 'character'
    | 'ability'
    | 'coliseum'
    | 'achievement'
    | 'gba-bonus';
  title: string;
  spoilerTitle?: string;
  subtitle: string;
  spoilerSubtitle?: string;
  keywords: string;
  spoilerKeywords?: string;
  view: ActiveView;
  anchorId?: string;
  badge?: string;
}
