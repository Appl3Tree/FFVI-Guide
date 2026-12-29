import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Crown,
  Flame,
  Info,
  Package,
  Search,
  Shield,
  Sparkles,
  Swords,
  Utensils,
  Wand2,
} from 'lucide-react';
import { BESTIARY_SPOILER_NAMES, BESTIARY_SUMMARY_ROWS } from '../../data/bestiaryMeta';
import {
  BANQUET_SCORE_GUIDE,
  CHEST_LOCATIONS,
  CHEST_UPGRADE_TRAPS,
  CID_FISH_GUIDE,
  COLISEUM_TRADES,
  CURSED_SHIELD_GUIDE,
  LEGENDARY_DRAGONS,
} from '../../data/chestsDragonsColiseum';
import {
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  TOTAL_MISSABLE_HIDDEN,
} from '../../data/walkthrough';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type {
  ChestLocation,
  ColiseumTradeEntry,
  ItemCatalogCategory,
  ItemEncyclopediaEntry,
} from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

type CollectiblesTab = 'chests' | 'dragons' | 'coliseum' | 'items';

const ITEMS_PAGE_SIZE = 60;

interface ChestsDragonsColiseumViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToStep: (stepId: string) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

const COLLECTIBLES_TABS: readonly { id: CollectiblesTab; label: string }[] = [
  { id: 'chests', label: `${TOTAL_CHESTS} Chests & ${TOTAL_HIDDEN_ITEMS} Hidden` },
  { id: 'dragons', label: '8 Dragons & Sidequests' },
  { id: 'coliseum', label: "Dragon's Neck Coliseum" },
  { id: 'items', label: 'Items & Relics' },
];

const CATEGORY_LABELS: Record<ItemCatalogCategory, string> = {
  weapon: 'Weapons',
  armor: 'Armor',
  relic: 'Relics',
  consumable: 'Consumables',
  'key-item': 'Key Items',
};

const CATEGORY_PILL_CLASS: Record<ItemCatalogCategory, string> = {
  weapon: 'era-tower',
  armor: 'magic-black',
  relic: 'magic-grey',
  consumable: 'era-wob-early',
  'key-item': 'magic-white',
};

const PRIORITY_PILL_CLASS: Record<ColiseumTradeEntry['priority'], string> = {
  S: 'magic-white',
  A: 'era-wob-early',
  B: 'magic-grey',
};

const BESTIARY_META_BY_NO: Readonly<Record<string, { id: string; name: string }>> =
  Object.fromEntries(BESTIARY_SUMMARY_ROWS.map(([no, id, name]) => [no, { id, name }]));

function eraBadgeLabel(era: ChestLocation['era'], spoilerSafe: boolean): string {
  if (era === 'World of Balance') {
    return spoilerSafe ? 'Act I' : 'World of Balance';
  }
  return spoilerSafe ? 'Act II' : 'World of Ruin';
}

interface ChestLocationCardProps {
  loc: ChestLocation;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
  onJumpToStep: (stepId: string) => void;
}

const ChestLocationCard = memo(function ChestLocationCard({
  loc,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
  onJumpToStep,
}: ChestLocationCardProps) {
  const countTags: string[] = [];
  if (loc.chestCount > 0) countTags.push(`${loc.chestCount} Chests`);
  if (loc.hiddenItemCount > 0) countTags.push(`${loc.hiddenItemCount} Hidden`);

  return (
    <article
      id={loc.id}
      className={`ff6-window flex flex-col gap-2.5 p-4 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${loc.id}`}
        checked={isChecked}
        onToggle={() => onToggle(loc.id)}
        monoTag={countTags.join(' · ')}
        label={
          <SpoilerText
            safeText={loc.name}
            spoilerText={loc.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
              {eraBadgeLabel(loc.era, spoilerSafe)}
            </span>
            <RecoveryBadge status={loc.recovery} compact />
            {loc.missableChestCount > 0 && (
              <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {loc.missableChestCount}m ch
              </span>
            )}
            {loc.missableHiddenCount > 0 && (
              <span className="rounded bg-rose-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                {loc.missableHiddenCount}m hid
              </span>
            )}
          </span>
        }
      />

      <div className="space-y-1.5 px-1 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Notable Loot:</strong> {loc.notableLoot.join(', ')}
        </p>
        <p className="leading-relaxed text-ink-muted">{loc.notes}</p>
      </div>

      <div className="mt-auto border-t ff6-divider pt-2.5">
        <button
          type="button"
          onClick={() => onJumpToStep(loc.walkthroughStepId)}
          className="ff6-btn px-2.5 py-1 text-xs"
        >
          <span>Open Walkthrough Stop</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
});

interface EncyclopediaItemCardProps {
  item: ItemEncyclopediaEntry;
  isFocused: boolean;
  spoilerSafe: boolean;
  onJumpToBestiary: (no: string) => void;
}

const EncyclopediaItemCard = memo(function EncyclopediaItemCard({
  item,
  isFocused,
  spoilerSafe,
  onJumpToBestiary,
}: EncyclopediaItemCardProps) {
  return (
    <article
      id={item.id}
      className={`ff6-window flex flex-col gap-2.5 p-4 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="font-display text-base font-bold text-ink">
              <SpoilerText
                safeText={item.name}
                spoilerText={item.spoilerName}
                spoilerSafe={spoilerSafe}
              />
            </h2>
            <span className={`ff6-pill ${CATEGORY_PILL_CLASS[item.category]}`}>
              {item.subCategory}
            </span>
            {item.battleCastSpell && (
              <span className="ff6-pill magic-white">
                <Wand2 className="h-3 w-3" aria-hidden="true" />
                <span>Casts: {item.battleCastSpell}</span>
              </span>
            )}
            <RecoveryBadge status={item.recovery} compact />
          </div>
          <p className="font-mono text-xs font-semibold text-esper">{item.stats}</p>
        </div>
        <span className="shrink-0 rounded bg-rose-950/10 px-2 py-0.5 font-mono text-xs font-bold text-brass dark:bg-amber-300/15">
          {item.cost}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-ink-secondary">{item.effect}</p>

      <div className="mt-auto space-y-1.5 border-t ff6-divider pt-2.5 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Sources:</strong> {item.sources}
        </p>
        {item.droppedByNos.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <strong className="text-ink">Dropped / Stolen From:</strong>
            {item.droppedByNos.map((rawNo) => {
              const no = rawNo.replace(/^#/, '').padStart(3, '0');
              const meta = BESTIARY_META_BY_NO[no];
              const label = meta
                ? resolveSpoilerText(
                    meta.name,
                    BESTIARY_SPOILER_NAMES[meta.id],
                    spoilerSafe,
                    false,
                  )
                : `Monster #${no}`;
              return (
                <button
                  key={`${item.id}-drop-${no}`}
                  type="button"
                  onClick={() => onJumpToBestiary(no)}
                  className="inline-flex min-h-6 items-center gap-1 rounded border border-rose-800/45 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-sky-300/45 dark:text-sky-100"
                  title={`Inspect Bestiary entry #${no}`}
                >
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>
                    #{no} {label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
});

export function ChestsDragonsColiseumView({
  checked,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToStep,
  onJumpToBestiary,
}: ChestsDragonsColiseumViewProps) {
  const [activeTab, setActiveTab] = useState<CollectiblesTab>('chests');
  const [query, setQuery] = useState('');
  const [eraFilter, setEraFilter] = useState<'all' | ChestLocation['era']>('all');
  const [missableOnly, setMissableOnly] = useState(false);
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [coliseumPriority, setColiseumPriority] = useState<
    'all' | ColiseumTradeEntry['priority']
  >('all');
  const [itemCategory, setItemCategory] = useState<'all' | ItemCatalogCategory>('all');
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('all');
  const [battleUsableOnly, setBattleUsableOnly] = useState(false);
  const [dropsOnly, setDropsOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [itemsVisibleLimit, setItemsVisibleLimit] = useState(ITEMS_PAGE_SIZE);
  const [itemsCatalog, setItemsCatalog] = useState<readonly ItemEncyclopediaEntry[] | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const itemsRequestedRef = useRef(false);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const ensureItemsLoaded = useCallback(() => {
    if (itemsCatalog || itemsRequestedRef.current) return;
    itemsRequestedRef.current = true;
    setItemsLoading(true);
    void import('../../data/itemsEncyclopedia')
      .then((mod) => {
        setItemsCatalog(mod.ITEMS_ENCYCLOPEDIA);
      })
      .catch(() => {
        itemsRequestedRef.current = false;
      })
      .finally(() => {
        setItemsLoading(false);
      });
  }, [itemsCatalog]);

  const lastConsumedNonceRef = useRef(-1);
  const pendingItemHighlightRef = useRef<{ id: string; nonce: number } | null>(null);
  const jumpTimerRef = useRef<number | null>(null);

  function handleSelectTab(nextTab: CollectiblesTab) {
    lastConsumedNonceRef.current = highlightNonce;
    pendingItemHighlightRef.current = null;
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    setActiveTab(nextTab);
    setQuery('');
    setEraFilter('all');
    setMissableOnly(false);
    setHiddenOnly(false);
    setRemainingOnly(false);
    setColiseumPriority('all');
    setItemCategory('all');
    setSubCategoryFilter('all');
    setBattleUsableOnly(false);
    setDropsOnly(false);
    setItemsVisibleLimit(ITEMS_PAGE_SIZE);
    setFocusedId(null);
    if (nextTab === 'items') {
      ensureItemsLoaded();
    }
  }

  useEffect(() => {
    if (!highlightId || highlightNonce === lastConsumedNonceRef.current) return;
    pendingItemHighlightRef.current = null;

    if (highlightId === 'missable-chests' || highlightId === 'chests-tracker') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('chests');
      setQuery('');
      setEraFilter('all');
      setMissableOnly(highlightId === 'missable-chests');
      setHiddenOnly(false);
      setRemainingOnly(false);
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    if (highlightId === 'hidden-items' || highlightId === 'hidden-items-tracker') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('chests');
      setQuery('');
      setEraFilter('all');
      setMissableOnly(false);
      setHiddenOnly(true);
      setRemainingOnly(false);
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    if (highlightId === 'chest-upgrades') {
      setActiveTab('chests');
      setFocusedId('chest-upgrades');
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById('chest-upgrades')?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'start',
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    }

    if (
      highlightId === 'eight-dragons' ||
      highlightId === 'cursed-shield' ||
      highlightId === 'banquet-guide' ||
      highlightId === 'cid-fish'
    ) {
      setActiveTab('dragons');
      setFocusedId(highlightId);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(highlightId)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'start',
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    }

    const matchedDragon = LEGENDARY_DRAGONS.find(
      (d) => d.id === highlightId || d.checkId === highlightId,
    );
    if (matchedDragon) {
      setActiveTab('dragons');
      setFocusedId(matchedDragon.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedDragon.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'center',
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    }

    if (highlightId === 'coliseum-trades') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('coliseum');
      setQuery('');
      setColiseumPriority('all');
      setFocusedId('coliseum-trades');
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const matchedTrade = COLISEUM_TRADES.find((t) => t.id === highlightId);
    if (matchedTrade) {
      setActiveTab('coliseum');
      setQuery('');
      setColiseumPriority('all');
      setFocusedId(matchedTrade.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedTrade.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'center',
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    }

    const matchedChest = CHEST_LOCATIONS.find((loc) => loc.id === highlightId);
    if (matchedChest) {
      setActiveTab('chests');
      setQuery('');
      setEraFilter('all');
      setMissableOnly(false);
      setHiddenOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedChest.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedChest.id)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block: 'center',
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    }

    if (highlightId === 'battle-usable-weapons' || highlightId === 'breakable-rods') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('items');
      setQuery('');
      setItemCategory('all');
      setSubCategoryFilter('all');
      setBattleUsableOnly(true);
      setDropsOnly(false);
      setMissableOnly(false);
      setFocusedId(null);
      ensureItemsLoaded();
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    // Otherwise lazy-load Items Encyclopedia and focus matching item when loaded
    lastConsumedNonceRef.current = highlightNonce;
    pendingItemHighlightRef.current = { id: highlightId, nonce: highlightNonce };
    setActiveTab('items');
    ensureItemsLoaded();
  }, [highlightId, highlightNonce, ensureItemsLoaded]);

  useEffect(() => {
    const pending = pendingItemHighlightRef.current;
    if (!pending || !itemsCatalog) return;

    const lower = pending.id.toLowerCase();
    const matchedItem =
      itemsCatalog.find((item) => item.id === pending.id) ??
      itemsCatalog.find(
        (item) =>
          item.name.toLowerCase() === lower || item.spoilerName?.toLowerCase() === lower,
      );
    if (!matchedItem) {
      pendingItemHighlightRef.current = null;
      return;
    }

    const categoryItems = itemsCatalog.filter((item) => item.category === matchedItem.category);
    const matchedIdx = categoryItems.findIndex((item) => item.id === matchedItem.id);
    setActiveTab('items');
    setItemCategory(matchedItem.category);
    setSubCategoryFilter('all');
    setBattleUsableOnly(false);
    setDropsOnly(false);
    setMissableOnly(false);
    setQuery('');
    setItemsVisibleLimit(Math.max(ITEMS_PAGE_SIZE, matchedIdx + 12));
    setFocusedId(matchedItem.id);
    const timerId = window.setTimeout(() => {
      jumpTimerRef.current = null;
      pendingItemHighlightRef.current = null;
      document.getElementById(matchedItem.id)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 50);
    jumpTimerRef.current = timerId;
    return () => {
      window.clearTimeout(timerId);
      if (jumpTimerRef.current === timerId) {
        jumpTimerRef.current = null;
      }
    };
  }, [highlightNonce, itemsCatalog]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % COLLECTIBLES_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + COLLECTIBLES_TABS.length) % COLLECTIBLES_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = COLLECTIBLES_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = COLLECTIBLES_TABS[nextIdx];
    if (target) {
      handleSelectTab(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const totals = useMemo(() => {
    const totalChests = CHEST_LOCATIONS.reduce((sum, l) => sum + l.chestCount, 0);
    const doneChests = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.chestCount : 0),
      0,
    );
    const totalHidden = CHEST_LOCATIONS.reduce((sum, l) => sum + l.hiddenItemCount, 0);
    const doneHidden = CHEST_LOCATIONS.reduce(
      (sum, l) => sum + (checked[l.id] ? l.hiddenItemCount : 0),
      0,
    );
    const dragonsDone = LEGENDARY_DRAGONS.filter((d) => Boolean(checked[d.checkId])).length;
    return {
      totalChests,
      doneChests,
      totalHidden,
      doneHidden,
      dragonsDone,
    };
  }, [checked]);

  const locationHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const loc of CHEST_LOCATIONS) {
      const displayName = resolveSpoilerText(loc.name, loc.spoilerName, spoilerSafe, false);
      map.set(
        loc.id,
        `${displayName} ${eraBadgeLabel(loc.era, spoilerSafe)} ${loc.notes} ${loc.notableLoot.join(' ')}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const encyclopediaHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    if (!itemsCatalog) return map;
    for (const item of itemsCatalog) {
      const dropperText = item.droppedByNos
        .map((rawNo) => {
          const no = rawNo.replace(/^#/, '').padStart(3, '0');
          const meta = BESTIARY_META_BY_NO[no];
          if (!meta) return `#${no} ${no}`;
          const name = resolveSpoilerText(
            meta.name,
            BESTIARY_SPOILER_NAMES[meta.id],
            spoilerSafe,
            false,
          );
          return `#${no} ${no} ${name}`;
        })
        .join(' ');
      const searchableName = spoilerSafe ? item.name : `${item.name} ${item.spoilerName ?? ''}`;
      map.set(
        item.id,
        `${searchableName} ${item.category} ${item.subCategory} ${item.stats} ${item.cost} ${item.effect} ${item.sources} ${item.battleCastSpell ? `battle-usable breakable rod casts ${item.battleCastSpell}` : ''} ${dropperText}`.toLowerCase(),
      );
    }
    return map;
  }, [itemsCatalog, spoilerSafe]);

  const baseFilteredLocations = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return CHEST_LOCATIONS.filter((loc) => {
      if (eraFilter !== 'all' && loc.era !== eraFilter) return false;
      if (missableOnly && loc.missableChestCount === 0 && loc.missableHiddenCount === 0) {
        return false;
      }
      if (hiddenOnly && loc.hiddenItemCount === 0) return false;
      if (!q) return true;
      return locationHaystacks.get(loc.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, eraFilter, missableOnly, hiddenOnly, locationHaystacks]);

  const filteredLocations = useMemo(
    () =>
      remainingOnly
        ? baseFilteredLocations.filter((loc) => !checked[loc.id])
        : baseFilteredLocations,
    [baseFilteredLocations, remainingOnly, checked],
  );

  const visibleColiseumTrades = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return COLISEUM_TRADES.filter((trade) => {
      if (coliseumPriority !== 'all' && trade.priority !== coliseumPriority) return false;
      if (!q) return true;
      const displayOpponent = resolveSpoilerText(
        trade.opponent,
        trade.spoilerOpponent,
        spoilerSafe,
        false,
      );
      const displayPrize = resolveSpoilerText(
        trade.prize,
        trade.spoilerPrize,
        spoilerSafe,
        false,
      );
      const displayChain = resolveSpoilerText(
        trade.chainNote,
        trade.spoilerChainNote,
        spoilerSafe,
        false,
      );
      return `${trade.wager} ${displayOpponent} ${displayPrize} ${displayChain}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredQuery, coliseumPriority, spoilerSafe]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ItemCatalogCategory, number> = {
      weapon: 0,
      armor: 0,
      relic: 0,
      consumable: 0,
      'key-item': 0,
    };
    if (!itemsCatalog) return counts;
    for (const item of itemsCatalog) {
      counts[item.category] += 1;
    }
    return counts;
  }, [itemsCatalog]);

  const activeCategoryItems = useMemo(() => {
    if (!itemsCatalog) return [];
    return itemCategory === 'all'
      ? itemsCatalog
      : itemsCatalog.filter((item) => item.category === itemCategory);
  }, [itemsCatalog, itemCategory]);

  const subCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of activeCategoryItems) {
      counts.set(item.subCategory, (counts.get(item.subCategory) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [activeCategoryItems]);

  const battleUsableCount = useMemo(
    () => activeCategoryItems.filter((item) => Boolean(item.battleCastSpell)).length,
    [activeCategoryItems],
  );

  const filteredEncyclopediaItems = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return activeCategoryItems.filter((item) => {
      if (subCategoryFilter !== 'all' && item.subCategory !== subCategoryFilter) return false;
      if (battleUsableOnly && !item.battleCastSpell) return false;
      if (dropsOnly && item.droppedByNos.length === 0) return false;
      if (
        missableOnly &&
        item.recovery !== 'permanent-missable' &&
        item.recovery !== 'wob-cutoff'
      ) {
        return false;
      }
      if (!q) return true;
      return encyclopediaHaystacks.get(item.id)?.includes(q) ?? false;
    });
  }, [
    activeCategoryItems,
    deferredQuery,
    subCategoryFilter,
    battleUsableOnly,
    dropsOnly,
    missableOnly,
    encyclopediaHaystacks,
  ]);

  return (
    <div className="space-y-6">
      {/* Header & 4-Tab Roving Tablist */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                {TOTAL_CHESTS} Chests, {TOTAL_HIDDEN_ITEMS} Hidden, 8 Dragons &amp; Coliseum
              </h1>
              <p className="text-xs text-rose-100 sm:text-sm">
                Complete PR treasure ledger ({TOTAL_MISSABLE_CHESTS} missable chests ·{' '}
                {TOTAL_MISSABLE_HIDDEN} missable hidden), Act I Upgrade Traps, 8 Legendary Dragons (
                &rarr; Crusader), Coliseum chains &amp; lazy-loaded Items &amp; Relics catalog.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-rose-100">
              <div className="text-sm font-bold text-white">
                {totals.doneChests}/{totals.totalChests} Chests · {totals.doneHidden}/
                {totals.totalHidden} Hidden
              </div>
              <div>
                Dragons {totals.dragonsDone}/{LEGENDARY_DRAGONS.length} · Coliseum{' '}
                {COLISEUM_TRADES.length} Trades
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Chests, Dragons, Coliseum, and Items Encyclopedia"
            className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-amber-200/25 pt-3"
          >
            {COLLECTIBLES_TABS.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff6-chests-tab-${tab.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff6-chests-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`ff6-rail-btn text-xs ${selected ? 'ff6-rail-btn-active' : ''}`}
                >
                  {tab.id === 'chests' && <Package className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tab.id === 'dragons' && <Flame className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tab.id === 'coliseum' && <Swords className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tab.id === 'items' && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab-Specific Progress & Filter Bar */}
        <div className="space-y-4 p-4 sm:p-5">
          {activeTab === 'chests' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="ff6-panel-muted space-y-1 p-3 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-semibold text-ink">Treasure Chests</span>
                    <span className="font-bold text-ink">
                      {totals.doneChests} / {totals.totalChests}
                    </span>
                  </div>
                  <progress
                    className="ff6-progress ff6-progress-brass"
                    value={totals.doneChests}
                    max={Math.max(totals.totalChests, 1)}
                    aria-label="Treasure chests collected"
                  />
                </div>
                <div className="ff6-panel-muted space-y-1 p-3 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-semibold text-ink">Hidden Items</span>
                    <span className="font-bold text-ink">
                      {totals.doneHidden} / {totals.totalHidden}
                    </span>
                  </div>
                  <progress
                    className="ff6-progress ff6-progress-esper"
                    value={totals.doneHidden}
                    max={Math.max(totals.totalHidden, 1)}
                    aria-label="Hidden items collected"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Narshe, Magitek Factory, Sealed Gate, Ribbon, Ultima Weapon, Hidden..."
                    className="ff6-input pl-9"
                    aria-label="Search chest and hidden item locations"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter chests by era">
                  {(
                    [
                      ['all', 'All Eras'],
                      ['World of Balance', spoilerSafe ? 'Act I' : 'World of Balance'],
                      ['World of Ruin', spoilerSafe ? 'Act II' : 'World of Ruin'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      aria-pressed={eraFilter === val}
                      onClick={() => setEraFilter(val)}
                      className={`ff6-btn px-2.5 py-1.5 text-xs ${eraFilter === val ? 'ff6-btn-velvet' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={missableOnly}
                    onClick={() => setMissableOnly((prev) => !prev)}
                    className={`ff6-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff6-btn-danger' : ''}`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Missable</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={hiddenOnly}
                    onClick={() => setHiddenOnly((prev) => !prev)}
                    className={`ff6-btn px-2.5 py-1.5 text-xs ${hiddenOnly ? 'ff6-btn-esper' : ''}`}
                  >
                    <span>Has Hidden</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={remainingOnly}
                    onClick={() => setRemainingOnly((prev) => !prev)}
                    className={`ff6-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff6-btn-primary' : ''}`}
                  >
                    <span>Remaining</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === 'coliseum' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search wager, opponent, Miracle Shoes, Growth Egg, Genji, Snow Scarf, Megalixir..."
                  className="ff6-input pl-9"
                  aria-label="Search Coliseum trades"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter Coliseum priority">
                {(['all', 'S', 'A', 'B'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    aria-pressed={coliseumPriority === tier}
                    onClick={() => setColiseumPriority(tier)}
                    className={`ff6-btn px-2.5 py-1.5 text-xs ${coliseumPriority === tier ? 'ff6-btn-velvet' : ''}`}
                  >
                    {tier === 'all' ? 'All Tiers' : `Tier ${tier}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'items' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search Ultima Weapon, Valiant Knife, Master's Scroll, Celestriad, Flame Rod, Ribbon..."
                    className="ff6-input pl-9"
                    aria-label="Search Items and Relics Encyclopedia"
                  />
                </div>

                <button
                  type="button"
                  aria-pressed={battleUsableOnly}
                  onClick={() => setBattleUsableOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${battleUsableOnly ? 'ff6-btn-primary' : ''}`}
                >
                  <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Battle-Usable / Rods ({battleUsableCount})</span>
                </button>
                <button
                  type="button"
                  aria-pressed={dropsOnly}
                  onClick={() => setDropsOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${dropsOnly ? 'ff6-btn-esper' : ''}`}
                >
                  <span>Enemy Drops/Steals</span>
                </button>
                <button
                  type="button"
                  aria-pressed={missableOnly}
                  onClick={() => setMissableOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${missableOnly ? 'ff6-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Missable</span>
                </button>
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter items by category">
                <button
                  type="button"
                  aria-pressed={itemCategory === 'all'}
                  onClick={() => {
                    setItemCategory('all');
                    setSubCategoryFilter('all');
                    setItemsVisibleLimit(ITEMS_PAGE_SIZE);
                  }}
                  className={`ff6-btn px-2.5 py-1 text-xs ${itemCategory === 'all' ? 'ff6-btn-velvet' : ''}`}
                >
                  All ({itemsCatalog?.length ?? 0})
                </button>
                {(Object.keys(CATEGORY_LABELS) as ItemCatalogCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={itemCategory === cat}
                    onClick={() => {
                      setItemCategory(cat);
                      setSubCategoryFilter('all');
                      setItemsVisibleLimit(ITEMS_PAGE_SIZE);
                    }}
                    className={`ff6-btn px-2.5 py-1 text-xs ${itemCategory === cat ? 'ff6-btn-velvet' : ''}`}
                  >
                    {CATEGORY_LABELS[cat]} ({categoryCounts[cat]})
                  </button>
                ))}
              </div>

              {/* Sub-Category Pills */}
              {subCategories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter items by subtype">
                  <button
                    type="button"
                    aria-pressed={subCategoryFilter === 'all'}
                    onClick={() => setSubCategoryFilter('all')}
                    className={`ff6-btn px-2 py-0.5 text-[11px] ${subCategoryFilter === 'all' ? 'ff6-btn-primary' : ''}`}
                  >
                    All Subtypes
                  </button>
                  {subCategories.map((sub) => (
                    <button
                      key={sub.name}
                      type="button"
                      aria-pressed={subCategoryFilter === sub.name}
                      onClick={() =>
                        setSubCategoryFilter((prev) => (prev === sub.name ? 'all' : sub.name))
                      }
                      className={`ff6-btn px-2 py-0.5 text-[11px] ${subCategoryFilter === sub.name ? 'ff6-btn-primary' : ''}`}
                    >
                      {sub.name} ({sub.count})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* TAB 1: 214 CHESTS, 50 HIDDEN & WOB UPGRADE TRAPS */}
      {activeTab === 'chests' && (
        <div
          id="ff6-chests-panel-chests"
          role="tabpanel"
          aria-labelledby="ff6-chests-tab-chests"
          className="space-y-5"
        >
          {/* WOB -> WOR Upgrading Containers Table */}
          <section
            id="chest-upgrades"
            className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
              focusedId === 'chest-upgrades' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="Upgrading Chests and Barrels Guide"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Upgrading Containers Guide (Leave Unopened for Better Loot!)
                </h2>
              </div>
              <span className="rounded bg-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                SAFE FOR 214/214 &amp; 50/50
              </span>
            </div>

            <div className="space-y-3 p-4 text-xs sm:p-5">
              <div className="ff6-esper-banner rounded-md p-3 leading-relaxed">
                <strong className="text-ink">PR Counter Confirmation:</strong> Leaving the
                upgrading chests in <strong className="text-ink">Narshe Mines</strong> (for an
                extra <strong className="text-ink">Ribbon</strong>!),{' '}
                <strong className="text-ink">South Figaro Cave</strong> (for{' '}
                <strong className="text-ink">Hero&apos;s Ring</strong>), or the{' '}
                <strong className="text-ink">7 South Figaro outdoor barrels</strong> unopened in
                Act I does <strong className="text-ink">NOT</strong> hurt{' '}
                <span className="font-mono">Legendary Treasure Hunter (214/214)</span> or{' '}
                <span className="font-mono">Item Detector (50/50)</span> — PR tracks the container
                ID when you open it later!{' '}
                <strong className="text-ink">Figaro Castle has NO upgrading chests</strong> (4 in
                Act I + 5 in the later Basement = 9/9 — open all 4 immediately!).
              </div>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Upgrading chests and hidden barrels table"
              >
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="py-2 pr-3">Location</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Initial Loot</th>
                      <th className="py-2 pr-3">Locke Scenario</th>
                      <th className="py-2 pr-3">Upgraded Loot</th>
                      <th className="py-2">PR Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {CHEST_UPGRADE_TRAPS.map((trap) => (
                      <tr key={`${trap.location}-${trap.wobInitial}-${trap.worUpgraded}`}>
                        <td className="py-2 pr-3 font-semibold text-ink">{trap.location}</td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-[11px] text-ink-muted">
                          {trap.containerType}
                        </td>
                        <td className="py-2 pr-3 text-ink-secondary">{trap.wobInitial}</td>
                        <td className="py-2 pr-3 text-ink-muted">{trap.wobLocke ?? '—'}</td>
                        <td className="py-2 pr-3 font-semibold text-esper">{trap.worUpgraded}</td>
                        <td className="py-2 text-ink-secondary">{trap.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Filtered Chest Location Cards */}
          {filteredLocations.length === 0 ? (
            <div className="ff6-window p-8 text-center">
              <Package className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No treasure locations match the active filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredLocations.map((loc) => (
                <ChestLocationCard
                  key={loc.id}
                  loc={loc}
                  isChecked={Boolean(checked[loc.id])}
                  isFocused={focusedId === loc.id}
                  spoilerSafe={spoilerSafe}
                  onToggle={onToggleChecked}
                  onJumpToStep={onJumpToStep}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 8 LEGENDARY DRAGONS + CURSED SHIELD + BANQUET + CID */}
      {activeTab === 'dragons' && (
        <div
          id="ff6-chests-panel-dragons"
          role="tabpanel"
          aria-labelledby="ff6-chests-tab-dragons"
          className="space-y-6"
        >
          {/* Eight Legendary Dragons */}
          <section
            id="eight-dragons"
            className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
              focusedId === 'eight-dragons' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="Eight Legendary Dragons tracker"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  The Eight Legendary Dragons (&rarr; Crusader Esper)
                </h2>
              </div>
              <span className="font-mono text-xs font-bold text-amber-200">
                {totals.dragonsDone} / {LEGENDARY_DRAGONS.length} Defeated
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              <progress
                className="ff6-progress ff6-progress-brass"
                value={totals.dragonsDone}
                max={Math.max(LEGENDARY_DRAGONS.length, 1)}
                aria-label="Eight Legendary Dragons defeated"
              />
              <p className="text-xs leading-relaxed text-ink-secondary">
                Defeating all 8 dragons (6 across the overworld + 2 inside the Final Tower)
                automatically awards the <strong className="text-ink">Crusader</strong> Magicite
                (MP +50%, teaches <span className="font-mono">Meteor ×10</span> &amp;{' '}
                <span className="font-mono">Meltdown ×1</span>).
              </p>

              <div className="grid gap-3 md:grid-cols-2">
                {LEGENDARY_DRAGONS.map((dragon) => (
                  <article
                    key={dragon.id}
                    id={dragon.id}
                    className={`ff6-panel flex flex-col gap-2 p-3.5 text-xs scroll-mt-36 sm:scroll-mt-24 ${
                      focusedId === dragon.id ? 'ff6-target-highlight' : ''
                    }`}
                  >
                    <CheckBoxRow
                      id={`chk-${dragon.id}`}
                      checked={Boolean(checked[dragon.checkId])}
                      onToggle={() => onToggleChecked(dragon.checkId)}
                      compact
                      monoTag={`#${dragon.order} · HP ${dragon.hp}`}
                      label={dragon.name}
                      badge={
                        <span className="ff6-pill era-wob-late">{dragon.element}</span>
                      }
                    />
                    <div className="space-y-1 px-1">
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Location:</strong>{' '}
                        <SpoilerText
                          safeText={dragon.location}
                          spoilerText={dragon.spoilerLocation}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                      <p className="text-ink-secondary">
                        <strong className="text-orange-800 dark:text-orange-300">Weakness:</strong>{' '}
                        {dragon.weakness} ·{' '}
                        <strong className="text-esper">Reward:</strong> {dragon.reward}
                      </p>
                      <p className="leading-relaxed text-ink-muted">{dragon.tactics}</p>
                    </div>
                    <div className="mt-auto border-t ff6-divider pt-2">
                      <button
                        type="button"
                        onClick={() => onJumpToBestiary(dragon.bestiaryNo)}
                        className="ff6-btn px-2.5 py-1 text-xs"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bestiary #{dragon.bestiaryNo}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Cursed Shield 256-Battle Uncursing Guide */}
          <section
            id="cursed-shield"
            className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
              focusedId === 'cursed-shield' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="Cursed Shield 256-Battle Uncursing Guide"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-sky-300" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Cursed Shield Uncursing Guide ({CURSED_SHIELD_GUIDE.battlesRequired} Battles)
                </h2>
              </div>
              <span className="rounded bg-sky-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                PR: ALL ALLIES CAN UNCURSE
              </span>
            </div>
            <div className="grid gap-3 p-4 text-xs md:grid-cols-2 sm:p-5">
              <div className="ff6-panel space-y-2 p-3.5">
                <p className="text-ink-secondary">
                  <strong className="text-ink">Location:</strong> {CURSED_SHIELD_GUIDE.location}
                </p>
                <p className="text-ink-secondary">
                  <strong className="text-ink">Uncursed Reward:</strong>{' '}
                  <SpoilerText
                    safeText={CURSED_SHIELD_GUIDE.rewardName}
                    spoilerText={CURSED_SHIELD_GUIDE.spoilerRewardName}
                    spoilerSafe={spoilerSafe}
                  />
                </p>
                <p className="font-mono text-[11px] font-semibold text-esper">
                  {CURSED_SHIELD_GUIDE.rewardStats}
                </p>
                <p className="text-ink-secondary">
                  <strong className="text-ink">Best Farm Spot:</strong>{' '}
                  {CURSED_SHIELD_GUIDE.bestFarmSpot}
                </p>
                <p className="text-ink-secondary">
                  <strong className="text-ink">Recommended Setup:</strong>{' '}
                  {CURSED_SHIELD_GUIDE.recommendedSetup}
                </p>
              </div>
              <div className="ff6-panel space-y-2 p-3.5">
                <p className="text-rose-900 dark:text-rose-200">
                  <strong>Excluded Battles (Do NOT Count):</strong>{' '}
                  {CURSED_SHIELD_GUIDE.excludedBattles}
                </p>
                <p className="font-display text-xs font-bold uppercase text-brass">
                  Pixel Remaster QoL Rules
                </p>
                <ul className="list-disc space-y-1 pl-4 text-ink-secondary">
                  {CURSED_SHIELD_GUIDE.prFixes.map((fix, i) => (
                    <li key={`shield-fix-${i}`}>
                      {spoilerSafe ? fix.replace(/\bGogo\b/g, 'Secret Mimic Hero') : fix}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Imperial Banquet 93-Point Guide & Cid Fish Survival Guide */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section
              id="banquet-guide"
              className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
                focusedId === 'banquet-guide' ? 'ff6-target-highlight' : ''
              }`}
              aria-label="Imperial Banquet 93-Point Guide"
            >
              <div className="ff6-window-header flex items-center justify-between gap-2 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-amber-200" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    Imperial Banquet ({BANQUET_SCORE_GUIDE.maxPoints} Pts Max)
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-amber-200">
                  {BANQUET_SCORE_GUIDE.soldiersMaxPoints} Soldiers +{' '}
                  {BANQUET_SCORE_GUIDE.banquetMaxPoints} Dinner
                </span>
              </div>
              <div className="space-y-3 p-4 text-xs">
                <p className="leading-relaxed text-ink-secondary">{BANQUET_SCORE_GUIDE.summary}</p>
                <div
                  className="overflow-x-auto"
                  tabIndex={0}
                  role="region"
                  aria-label="Imperial Banquet score reward thresholds"
                >
                  <table className="w-full min-w-[320px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase text-brass">
                        <th className="py-1.5 pr-2">Score</th>
                        <th className="py-1.5 pr-2">Reward</th>
                        <th className="py-1.5">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff6-divider">
                      {BANQUET_SCORE_GUIDE.thresholds.map((t) => (
                        <tr key={`banquet-${t.minScore}`}>
                          <td className="whitespace-nowrap py-1.5 pr-2 font-mono font-bold text-esper">
                            {t.minScore}+ pts
                          </td>
                          <td className="py-1.5 pr-2 font-semibold text-ink">{t.reward}</td>
                          <td className="py-1.5 text-ink-secondary">{t.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="list-disc space-y-1 pl-4 text-ink-muted">
                  {BANQUET_SCORE_GUIDE.tips.map((tip, i) => (
                    <li key={`banquet-tip-${i}`}>{tip}</li>
                  ))}
                </ul>
              </div>
            </section>

            <section
              id="cid-fish"
              className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
                focusedId === 'cid-fish' ? 'ff6-target-highlight' : ''
              }`}
              aria-label="Solitary Island Cid Fish Survival Guide"
            >
              <div className="ff6-window-header flex items-center justify-between gap-2 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Utensils className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold text-white">
                    Solitary Island — Cid&apos;s Recovery Guide
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-amber-200">
                  Start {CID_FISH_GUIDE.startHp} · Live ≥{CID_FISH_GUIDE.liveThreshold} · Fail ≤
                  {CID_FISH_GUIDE.dieThreshold}
                </span>
              </div>
              <div className="space-y-3 p-4 text-xs">
                <p className="leading-relaxed text-ink-secondary">
                  {spoilerSafe
                    ? CID_FISH_GUIDE.summary
                        .replace(/World of Ruin/gi, 'Act II')
                        .replace(/cliff(?:side)?\s+scene/gi, 'alternate dramatic scene')
                    : CID_FISH_GUIDE.summary}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {CID_FISH_GUIDE.fishTypes.map((fish) => (
                    <div key={fish.label} className="ff6-panel p-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <strong className="text-ink">{fish.label}</strong>
                        <span className="font-mono font-bold text-brass">{fish.hpDelta}</span>
                      </div>
                      <p className="mt-0.5 text-ink-muted">{fish.description}</p>
                    </div>
                  ))}
                </div>
                <p className="rounded border border-sky-700/40 bg-sky-500/10 px-2.5 py-2 text-ink-secondary">
                  <strong className="text-ink">PR Note:</strong> {CID_FISH_GUIDE.prNote}
                </p>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 3: DRAGON'S NECK COLISEUM */}
      {activeTab === 'coliseum' && (
        <div
          id="ff6-chests-panel-coliseum"
          role="tabpanel"
          aria-labelledby="ff6-chests-tab-coliseum"
          className="space-y-4"
        >
          <div
            id="coliseum-trades"
            className="ff6-esper-banner space-y-1.5 rounded-lg p-3.5 text-xs scroll-mt-36 sm:scroll-mt-24"
          >
            <p className="font-bold text-ink">
              Coliseum Rules &amp; Bestiary #238 Warning (Bet a Megalixir!)
            </p>
            <p className="leading-relaxed text-ink-secondary">
              Any unlisted wager summons <strong className="text-ink">Typhon</strong> for an{' '}
              <span className="font-mono">Elixir</span> (Typhon&apos;s <em>Snort</em> returns your
              wager). To register <strong className="text-ink">#238 Siegfried (Coliseum)</strong> in
              the Bestiary, wager a <strong className="text-ink">Megalixir</strong> and{' '}
              <strong className="text-ink">defeat him</strong>! Remember: Coliseum battles do{' '}
              <em>not</em> count toward uncursing the Cursed Shield.
            </p>
          </div>

          {visibleColiseumTrades.length === 0 ? (
            <div className="ff6-window p-8 text-center">
              <Swords className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No Coliseum trades match your filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {visibleColiseumTrades.map((trade) => (
                <article
                  key={trade.id}
                  id={trade.id}
                  className={`ff6-window flex flex-col gap-2 p-4 text-xs scroll-mt-36 sm:scroll-mt-24 ${
                    focusedId === trade.id ? 'ff6-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-display text-sm font-bold text-ink">
                      <span>{trade.wager}</span>
                      <span className="text-brass" aria-hidden="true">
                        &rarr;
                      </span>
                      <span className="text-esper">
                        <SpoilerText
                          safeText={trade.prize}
                          spoilerText={trade.spoilerPrize}
                          spoilerSafe={spoilerSafe}
                        />
                      </span>
                    </div>
                    <span className={`ff6-pill ${PRIORITY_PILL_CLASS[trade.priority]}`}>
                      Tier {trade.priority}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-ink-secondary">
                    Opponent:{' '}
                    <strong className="text-ink">
                      <SpoilerText
                        safeText={trade.opponent}
                        spoilerText={trade.spoilerOpponent}
                        spoilerSafe={spoilerSafe}
                      />
                    </strong>
                  </p>
                  <p className="leading-relaxed text-ink-muted">
                    <SpoilerText
                      safeText={trade.chainNote}
                      spoilerText={trade.spoilerChainNote}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: LAZY-LOADED ITEMS & RELICS ENCYCLOPEDIA (BOUNDED 60/PAGE) */}
      {activeTab === 'items' && (
        <div
          id="ff6-chests-panel-items"
          role="tabpanel"
          aria-labelledby="ff6-chests-tab-items"
          className="space-y-4"
        >
          {itemsLoading && !itemsCatalog ? (
            <div className="ff6-window p-8 text-center font-mono text-xs text-ink-muted">
              Loading Pixel Remaster Items, Weapons, Armor &amp; Relics Encyclopedia…
            </div>
          ) : filteredEncyclopediaItems.length === 0 ? (
            <div className="ff6-window p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No items or relics match your current filter.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink-muted">
                <span>
                  Showing {Math.min(itemsVisibleLimit, filteredEncyclopediaItems.length)} of{' '}
                  {filteredEncyclopediaItems.length} matching items &amp; relics
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {filteredEncyclopediaItems.slice(0, itemsVisibleLimit).map((item) => (
                  <EncyclopediaItemCard
                    key={item.id}
                    item={item}
                    isFocused={focusedId === item.id}
                    spoilerSafe={spoilerSafe}
                    onJumpToBestiary={onJumpToBestiary}
                  />
                ))}
              </div>
              {itemsVisibleLimit < filteredEncyclopediaItems.length && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setItemsVisibleLimit((prev) => prev + ITEMS_PAGE_SIZE)}
                    className="ff6-btn ff6-btn-primary text-xs"
                  >
                    Show{' '}
                    {Math.min(
                      ITEMS_PAGE_SIZE,
                      filteredEncyclopediaItems.length - itemsVisibleLimit,
                    )}{' '}
                    More
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemsVisibleLimit(filteredEncyclopediaItems.length)}
                    className="ff6-btn text-xs"
                  >
                    Show All ({filteredEncyclopediaItems.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
