import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  Coins,
  Crown,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Wand2,
} from 'lucide-react';
import { ESPERS, MAGIC_SPELLS, TOWN_SHOPS } from '../../data/espersMagicShops';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type {
  EsperEntry,
  GuidePlatform,
  MagicCategory,
  MagicSpell,
  TownShopEntry,
} from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { EsperMagiciteMatrixSchematic } from '../ui/EsperMagiciteMatrixSchematic';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

interface EspersMagicShopsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
}

type EspersTab = 'espers' | 'spells' | 'shops';

const ESPERS_TABS: readonly { id: EspersTab; label: string }[] = [
  { id: 'espers', label: `27 PR Espers` },
  { id: 'spells', label: `54 Spells` },
  { id: 'shops', label: `Town Shops` },
];

const MAGIC_CATEGORY_BADGE: Record<MagicCategory, { label: string; className: string }> = {
  white: { label: 'White', className: 'magic-white' },
  black: { label: 'Black', className: 'magic-black' },
  grey: { label: 'Grey', className: 'magic-grey' },
};

const STAT_GROUP_BADGE: Record<EsperEntry['statBonusGroup'], { label: string; className: string }> =
  {
    strength: { label: 'Strength / HP', className: 'stat-strength' },
    magic: { label: 'Magic / MP', className: 'stat-magic' },
    speed: { label: 'Speed', className: 'stat-speed' },
    utility: { label: 'Stamina / Utility', className: 'stat-utility' },
  };

function formatEraLabel(era: 'World of Balance' | 'World of Ruin', spoilerSafe: boolean): string {
  if (era === 'World of Balance') {
    return spoilerSafe ? 'Act I' : 'World of Balance';
  }
  return spoilerSafe ? 'Act II' : 'World of Ruin';
}

interface EsperCardProps {
  esper: EsperEntry;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
}

const EsperCard = memo(function EsperCard({
  esper,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
}: EsperCardProps) {
  const groupStyle = STAT_GROUP_BADGE[esper.statBonusGroup];
  return (
    <article
      id={esper.id}
      className={`ff6-window flex flex-col gap-2.5 p-4 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${esper.id}`}
        checked={isChecked}
        onToggle={() => onToggle(esper.checkId)}
        monoTag={esper.statBonusPr}
        label={
          <SpoilerText
            safeText={esper.name}
            spoilerText={esper.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`ff6-pill ${groupStyle.className}`}>{groupStyle.label}</span>
            <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
              {formatEraLabel(esper.era, spoilerSafe)}
            </span>
            <RecoveryBadge status={esper.recovery} compact />
          </span>
        }
        subtitle={
          <span>
            Summon: <strong className="text-ink">{esper.summonName}</strong> ({esper.summonMp} MP)
            — {esper.summonEffect}
          </span>
        }
      />

      {/* Spells Taught Chips */}
      <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs">
        <strong className="text-ink">Teaches:</strong>
        {esper.spellsTaught.map((st) => (
          <span
            key={`${esper.id}-${st.spell}`}
            className="rounded border border-sky-700/40 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink dark:border-sky-300/40 dark:text-sky-100"
          >
            {st.spell} <span className="text-brass">{st.rate}</span>
          </span>
        ))}
      </div>

      <div className="mt-auto space-y-1 border-t ff6-divider px-1 pt-2 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Acquisition:</strong>{' '}
          {spoilerSafe
            ? esper.acquisition
                .replace(/World of Ruin/gi, 'Act II')
                .replace(/Kefka's Tower/gi, 'Final Tower')
                .replace(/Deathgaze/gi, 'Roaming Sky Superboss')
            : esper.acquisition}
        </p>
        {esper.notes && (
          <p className="text-ink-muted">
            {spoilerSafe
              ? esper.notes
                  .replace(/Lightbringer/gi, 'Ultimate Holy Sword')
                  .replace(/Paladin's Shield/gi, 'Uncursed Shield')
                  .replace(/World of Ruin/gi, 'Act II')
              : esper.notes}
          </p>
        )}
      </div>
    </article>
  );
});

interface SpellCardProps {
  spell: MagicSpell;
  isChecked: boolean;
  isFocused: boolean;
  onToggle: (id: string) => void;
}

const SpellCard = memo(function SpellCard({
  spell,
  isChecked,
  isFocused,
  onToggle,
}: SpellCardProps) {
  const badge = MAGIC_CATEGORY_BADGE[spell.category];
  return (
    <article
      id={spell.id}
      className={`ff6-window flex flex-col gap-2 p-4 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${spell.id}`}
        checked={isChecked}
        onToggle={() => onToggle(spell.id)}
        monoTag={`${spell.mp} MP${spell.power && spell.power !== '—' ? ` · Pwr ${spell.power}` : ''}`}
        label={spell.name}
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className={`ff6-pill ${badge.className}`}>{badge.label}</span>
            {spell.naturalLearner && (
              <span className="ff6-pill magic-grey">
                Natural: {spell.naturalLearner}
              </span>
            )}
            {spell.recommended && (
              <span className="ff6-pill recovery-cutoff">
                <Star className="h-3 w-3" aria-hidden="true" />
                <span>Core Pick</span>
              </span>
            )}
          </span>
        }
      />

      <p className="px-1 text-xs leading-relaxed text-ink-secondary">{spell.effect}</p>
      <p className="mt-auto border-t ff6-divider px-1 pt-2 text-xs text-ink-secondary">
        <strong className="text-ink">Best Espers / Gear:</strong> {spell.bestEspers}
      </p>
    </article>
  );
});

export function EspersMagicShopsView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
}: EspersMagicShopsViewProps) {
  const [activeTab, setActiveTab] = useState<EspersTab>('espers');
  const [query, setQuery] = useState('');
  const [statGroupFilter, setStatGroupFilter] = useState<'all' | EsperEntry['statBonusGroup']>(
    'all',
  );
  const [esperEraFilter, setEsperEraFilter] = useState<'all' | EsperEntry['era']>('all');
  const [missableEspersOnly, setMissableEspersOnly] = useState(false);
  const [magicCategory, setMagicCategory] = useState<'all' | MagicCategory>('all');
  const [naturalOnly, setNaturalOnly] = useState(false);
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [shopEraFilter, setShopEraFilter] = useState<'all' | TownShopEntry['era']>('all');
  const [edgarOnly, setEdgarOnly] = useState(false);
  const [closingWobOnly, setClosingWobOnly] = useState(false);
  const [selectedTownId, setSelectedTownId] = useState<string>('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastConsumedNonceRef = useRef(-1);
  const jumpTimerRef = useRef<number | null>(null);
  const spoilerSafeRef = useRef(spoilerSafe);
  spoilerSafeRef.current = spoilerSafe;

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  function handleSelectTab(nextTab: EspersTab) {
    lastConsumedNonceRef.current = highlightNonce;
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    setActiveTab(nextTab);
    setQuery('');
    setStatGroupFilter('all');
    setEsperEraFilter('all');
    setMissableEspersOnly(false);
    setMagicCategory('all');
    setNaturalOnly(false);
    setRecommendedOnly(false);
    setRemainingOnly(false);
    setShopEraFilter('all');
    setEdgarOnly(false);
    setClosingWobOnly(false);
    setSelectedTownId('all');
    setFocusedId(null);
  }

  function handleSelectEsperFromSchematic(esperId: string) {
    lastConsumedNonceRef.current = highlightNonce;
    setActiveTab('espers');
    setQuery('');
    setStatGroupFilter('all');
    setEsperEraFilter('all');
    setMissableEspersOnly(false);
    setRemainingOnly(false);
    setFocusedId(esperId);
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
    }
    jumpTimerRef.current = window.setTimeout(() => {
      jumpTimerRef.current = null;
      document.getElementById(esperId)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 35);
  }

  useEffect(() => {
    if (!highlightId || highlightNonce === lastConsumedNonceRef.current) return;

    if (highlightId === 'missable-espers' || highlightId === 'espers-matrix') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('espers');
      setQuery('');
      setStatGroupFilter('all');
      setEsperEraFilter('all');
      setMissableEspersOnly(highlightId === 'missable-espers');
      setRemainingOnly(false);
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    if (highlightId === 'shops-directory') {
      lastConsumedNonceRef.current = highlightNonce;
      setActiveTab('shops');
      setQuery('');
      setShopEraFilter('all');
      setEdgarOnly(false);
      setClosingWobOnly(false);
      setSelectedTownId('all');
      setFocusedId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const lower = highlightId.toLowerCase();

    const matchedEsper = ESPERS.find(
      (e) =>
        e.id === highlightId ||
        e.checkId === highlightId ||
        e.name.toLowerCase() === lower ||
        (!spoilerSafeRef.current && e.spoilerName?.toLowerCase() === lower),
    );
    if (matchedEsper) {
      setActiveTab('espers');
      setQuery('');
      setStatGroupFilter('all');
      setEsperEraFilter('all');
      setMissableEspersOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedEsper.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedEsper.id)?.scrollIntoView({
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

    const matchedTown = TOWN_SHOPS.find(
      (t) =>
        t.id === highlightId ||
        t.town.toLowerCase() === lower ||
        (!spoilerSafeRef.current && t.spoilerTown?.toLowerCase() === lower),
    );
    if (matchedTown) {
      setActiveTab('shops');
      setQuery('');
      setShopEraFilter('all');
      setEdgarOnly(false);
      setClosingWobOnly(false);
      setSelectedTownId(matchedTown.id);
      setFocusedId(matchedTown.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedTown.id)?.scrollIntoView({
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

    const matchedSpell = MAGIC_SPELLS.find(
      (s) => s.id === highlightId || s.name.toLowerCase() === lower,
    );
    if (matchedSpell) {
      setActiveTab('spells');
      setQuery('');
      setMagicCategory('all');
      setNaturalOnly(false);
      setRecommendedOnly(false);
      setRemainingOnly(false);
      setFocusedId(matchedSpell.id);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(matchedSpell.id)?.scrollIntoView({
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

    lastConsumedNonceRef.current = highlightNonce;
  }, [highlightId, highlightNonce]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % ESPERS_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + ESPERS_TABS.length) % ESPERS_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = ESPERS_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = ESPERS_TABS[nextIdx];
    if (target) {
      handleSelectTab(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const counts = useMemo(() => {
    const espersDone = ESPERS.filter((e) => Boolean(checked[e.checkId])).length;
    const spellsDone = MAGIC_SPELLS.filter((s) => Boolean(checked[s.id])).length;
    const whiteTotal = MAGIC_SPELLS.filter((s) => s.category === 'white').length;
    const blackTotal = MAGIC_SPELLS.filter((s) => s.category === 'black').length;
    const greyTotal = MAGIC_SPELLS.filter((s) => s.category === 'grey').length;
    return { espersDone, spellsDone, whiteTotal, blackTotal, greyTotal };
  }, [checked]);

  const esperHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of ESPERS) {
      const searchableName = spoilerSafe ? e.name : `${e.name} ${e.spoilerName ?? ''}`;
      const spellsText = e.spellsTaught.map((s) => `${s.spell} ${s.rate}`).join(' ');
      map.set(
        e.id,
        `${searchableName} ${formatEraLabel(e.era, spoilerSafe)} ${e.statBonusPr} ${e.statBonusGroup} ${e.summonName} ${e.summonEffect} ${spellsText} ${e.acquisition} ${e.notes ?? ''}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const spellHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of MAGIC_SPELLS) {
      map.set(
        s.id,
        `${s.name} ${s.category} ${s.mp} mp ${s.naturalLearner ?? ''} ${s.bestEspers} ${s.effect}`.toLowerCase(),
      );
    }
    return map;
  }, []);

  const townHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const shop of TOWN_SHOPS) {
      const parts = [
        shop.town,
        !spoilerSafe && shop.spoilerTown ? shop.spoilerTown : '',
        formatEraLabel(shop.era, spoilerSafe),
        shop.edgarDiscount ? 'edgar 50% discount' : '',
        shop.closesAfterWob ? 'closes after act 1 wob missable' : '',
        shop.availabilityNote ?? '',
        ...shop.weapons.map((w) => `${w.name} ${w.note ?? ''}`),
        ...shop.armor.map((a) => `${a.name} ${a.note ?? ''}`),
        ...shop.relics.map((r) => `${r.name} ${r.note ?? ''}`),
        ...shop.items.map((it) => `${it.name} ${it.note ?? ''}`),
      ];
      map.set(shop.id, parts.join(' ').toLowerCase());
    }
    return map;
  }, [spoilerSafe]);

  const baseFilteredEspers = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return ESPERS.filter((e) => {
      if (statGroupFilter !== 'all' && e.statBonusGroup !== statGroupFilter) return false;
      if (esperEraFilter !== 'all' && e.era !== esperEraFilter) return false;
      if (
        missableEspersOnly &&
        e.recovery !== 'permanent-missable' &&
        e.name.toLowerCase() !== 'ragnarok' &&
        e.name.toLowerCase() !== 'odin' &&
        e.name.toLowerCase() !== 'raiden'
      ) {
        return false;
      }
      if (!q) return true;
      return esperHaystacks.get(e.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, statGroupFilter, esperEraFilter, missableEspersOnly, esperHaystacks]);

  const visibleEspers = useMemo(
    () =>
      remainingOnly
        ? baseFilteredEspers.filter((e) => !checked[e.checkId])
        : baseFilteredEspers,
    [baseFilteredEspers, remainingOnly, checked],
  );

  const baseFilteredSpells = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return MAGIC_SPELLS.filter((s) => {
      if (magicCategory !== 'all' && s.category !== magicCategory) return false;
      if (naturalOnly && !s.naturalLearner) return false;
      if (recommendedOnly && !s.recommended) return false;
      if (!q) return true;
      return spellHaystacks.get(s.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, magicCategory, naturalOnly, recommendedOnly, spellHaystacks]);

  const visibleSpells = useMemo(
    () => (remainingOnly ? baseFilteredSpells.filter((s) => !checked[s.id]) : baseFilteredSpells),
    [baseFilteredSpells, remainingOnly, checked],
  );

  const visibleTowns = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return TOWN_SHOPS.filter((shop) => {
      if (shopEraFilter !== 'all' && shop.era !== shopEraFilter) return false;
      if (edgarOnly && !shop.edgarDiscount) return false;
      if (closingWobOnly && !shop.closesAfterWob) return false;
      if (selectedTownId !== 'all' && shop.id !== selectedTownId) return false;
      if (!q) return true;
      return townHaystacks.get(shop.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, shopEraFilter, edgarOnly, closingWobOnly, selectedTownId, townHaystacks]);

  return (
    <div className="space-y-6">
      {/* Header & 3-Tab Roving Tablist */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                {ESPERS.length} Espers, {MAGIC_SPELLS.length} Spells &amp; {TOWN_SHOPS.length} Town
                Shops
              </h1>
              <p className="text-xs text-rose-100 sm:text-sm">
                PR v1.1.0+ rebalanced Esper level-up stat bonuses (Odin &amp; Raiden Speed +2,
                Alexander Strength +2), all {counts.whiteTotal} White / {counts.blackTotal} Black /{' '}
                {counts.greyTotal} Grey spells &amp; every PR vendor (with Edgar 50% discount!).
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-rose-100">
              <div className="text-sm font-bold text-white">
                Espers {counts.espersDone} / {ESPERS.length}
              </div>
              <div>
                Spells {counts.spellsDone} / {MAGIC_SPELLS.length}
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Espers, Magic Spells, and Town Shops"
            className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-amber-200/25 pt-3"
          >
            {ESPERS_TABS.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff6-espers-tab-${tab.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff6-espers-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`ff6-rail-btn text-xs ${selected ? 'ff6-rail-btn-active' : ''}`}
                >
                  {tab.id === 'espers' && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tab.id === 'spells' && <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  {tab.id === 'shops' && <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>
                    {tab.id === 'shops' ? `${TOWN_SHOPS.length} Town Shops` : tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Context Callout & Filter Strip */}
        <div className="space-y-4 p-4 sm:p-5">
          <div className="ff6-panel-muted p-3.5 text-xs leading-relaxed text-ink-secondary">
            {activeTab === 'espers' ? (
              <>
                <strong className="text-ink">PR v1.1.0+ Rebalance &amp; 25/27 Trophy Rule:</strong>{' '}
                Manually pick up <strong className="text-ink">Ifrit</strong> and{' '}
                <strong className="text-ink">Shiva</strong> in Magitek Factory! Both{' '}
                <strong className="text-ink">Odin</strong> and{' '}
                <strong className="text-ink">Raiden</strong> give{' '}
                <span className="font-mono font-bold text-esper">Speed +2</span>,{' '}
                <strong className="text-ink">Quetzalli</strong> gives{' '}
                <span className="font-mono font-bold text-esper">Speed +1</span>, and{' '}
                <strong className="text-ink">Alexander</strong> gives{' '}
                <span className="font-mono font-bold text-brass">Strength +2</span>.
                {platform === 'gba-advance'
                  ? ' (GBA Advance added 4 extra Espers — Leviathan, Gilgamesh, Gigantuar & Diabolos — omitted from PR.)'
                  : ''}
              </>
            ) : activeTab === 'spells' ? (
              <>
                <strong className="text-ink">Natural Learners:</strong> Only{' '}
                <strong className="text-ink">Terra</strong> (starts with Cure/Fire, 16 total) and{' '}
                <strong className="text-ink">Celes</strong> (17 total) learn spells naturally by
                leveling. All other heroes except the 2 secret late-game allies learn every spell
                via Espers or spell-teaching equipment.
              </>
            ) : (
              <>
                <strong className="text-ink">Edgar&apos;s 50% Royal Discount:</strong> Put{' '}
                <strong className="text-ink">Edgar in Slot 1 (visible party leader)</strong> for
                half-price shopping at <strong className="text-ink">Figaro Castle</strong> (after
                formation unlocks) and <strong className="text-ink">Act III South Figaro</strong>! Stock up on{' '}
                <strong className="text-ink">Breakable Flame/Ice/Thunder Rods</strong> in Act I
                Thamasa (3,000 Gil) before Thamasa restocks!
              </>
            )}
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
                placeholder={
                  activeTab === 'espers'
                    ? 'Search Ifrit, Shiva, Odin, Raiden, Alexander, Bahamut, Crusader, Speed +2, Ultima...'
                    : activeTab === 'spells'
                      ? 'Search Ultima, Quick, Hastega, Curaga, Reraise, Meltdown, Terra, Celes...'
                      : 'Search Figaro, South Figaro, Thamasa, Flame Rod, Hermes Sandals, Crystal Mail...'
                }
                className="ff6-input pl-9"
                aria-label="Filter Espers, spells, or town shops"
              />
            </div>

            {activeTab === 'espers' && (
              <>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Filter Espers by stat group">
                  {(
                    [
                      ['all', 'All Stats'],
                      ['strength', 'Str / HP'],
                      ['magic', 'Mag / MP'],
                      ['speed', 'Speed (+2)'],
                      ['utility', 'Utility'],
                    ] as const
                  ).map(([grp, lbl]) => (
                    <button
                      key={grp}
                      type="button"
                      aria-pressed={statGroupFilter === grp}
                      onClick={() => setStatGroupFilter(grp)}
                      className={`ff6-btn px-2.5 py-1.5 text-xs ${statGroupFilter === grp ? 'ff6-btn-velvet' : ''}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Filter Espers by era">
                  {(
                    [
                      ['all', 'All Eras'],
                      ['World of Balance', spoilerSafe ? 'Act I' : 'WOB'],
                      ['World of Ruin', spoilerSafe ? 'Act II' : 'WOR'],
                    ] as const
                  ).map(([era, lbl]) => (
                    <button
                      key={era}
                      type="button"
                      aria-pressed={esperEraFilter === era}
                      onClick={() => setEsperEraFilter(era)}
                      className={`ff6-btn px-2.5 py-1.5 text-xs ${esperEraFilter === era ? 'ff6-btn-esper' : ''}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-pressed={missableEspersOnly}
                  onClick={() => setMissableEspersOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${missableEspersOnly ? 'ff6-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Missable / Choice</span>
                </button>
                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff6-btn-primary' : ''}`}
                >
                  <span>Remaining</span>
                </button>
              </>
            )}

            {activeTab === 'spells' && (
              <>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Filter spells by category">
                  {(
                    [
                      ['all', `All (${MAGIC_SPELLS.length})`],
                      ['white', `White (${counts.whiteTotal})`],
                      ['black', `Black (${counts.blackTotal})`],
                      ['grey', `Grey (${counts.greyTotal})`],
                    ] as const
                  ).map(([cat, lbl]) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={magicCategory === cat}
                      onClick={() => setMagicCategory(cat)}
                      className={`ff6-btn px-2.5 py-1.5 text-xs ${magicCategory === cat ? 'ff6-btn-velvet' : ''}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-pressed={naturalOnly}
                  onClick={() => setNaturalOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${naturalOnly ? 'ff6-btn-velvet' : ''}`}
                >
                  <span>Natural (Terra/Celes)</span>
                </button>
                <button
                  type="button"
                  aria-pressed={recommendedOnly}
                  onClick={() => setRecommendedOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${recommendedOnly ? 'ff6-btn-primary' : ''}`}
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Core Picks</span>
                </button>
                <button
                  type="button"
                  aria-pressed={remainingOnly}
                  onClick={() => setRemainingOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${remainingOnly ? 'ff6-btn-primary' : ''}`}
                >
                  <span>Remaining</span>
                </button>
              </>
            )}

            {activeTab === 'shops' && (
              <>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Filter shops by era">
                  {(
                    [
                      ['all', 'All Eras'],
                      ['World of Balance', spoilerSafe ? 'Act I' : 'World of Balance'],
                      ['World of Ruin', spoilerSafe ? 'Act II' : 'World of Ruin'],
                    ] as const
                  ).map(([era, lbl]) => (
                    <button
                      key={era}
                      type="button"
                      aria-pressed={shopEraFilter === era}
                      onClick={() => {
                        setSelectedTownId('all');
                        setShopEraFilter(era);
                      }}
                      className={`ff6-btn px-2.5 py-1.5 text-xs ${shopEraFilter === era ? 'ff6-btn-velvet' : ''}`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-pressed={edgarOnly}
                  onClick={() => {
                    setSelectedTownId('all');
                    setEdgarOnly((prev) => !prev);
                  }}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${edgarOnly ? 'ff6-btn-primary' : ''}`}
                >
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edgar 50% Off</span>
                </button>
                <button
                  type="button"
                  aria-pressed={closingWobOnly}
                  onClick={() => {
                    setSelectedTownId('all');
                    setClosingWobOnly((prev) => !prev);
                  }}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${closingWobOnly ? 'ff6-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Closes After Act I</span>
                </button>
              </>
            )}
          </div>

          {/* All Towns + toggle-to-'all' pills */}
          {activeTab === 'shops' && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to town shop">
              <button
                type="button"
                aria-pressed={selectedTownId === 'all'}
                onClick={() => setSelectedTownId('all')}
                className={`ff6-btn px-2.5 py-1 text-xs ${selectedTownId === 'all' ? 'ff6-btn-primary' : ''}`}
              >
                All Towns
              </button>
              {TOWN_SHOPS.map((shop) => (
                <button
                  key={shop.id}
                  type="button"
                  aria-pressed={selectedTownId === shop.id}
                  onClick={() => {
                    setShopEraFilter('all');
                    setEdgarOnly(false);
                    setClosingWobOnly(false);
                    setSelectedTownId((prev) => (prev === shop.id ? 'all' : shop.id));
                  }}
                  className={`ff6-btn px-2.5 py-1 text-xs ${selectedTownId === shop.id ? 'ff6-btn-primary' : ''}`}
                >
                  <span>{resolveSpoilerText(shop.town, shop.spoilerTown, spoilerSafe, false)}</span>
                  {shop.edgarDiscount && (
                    <span className="rounded bg-sky-300 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                      -50%
                    </span>
                  )}
                  {shop.closesAfterWob && (
                    <span className="rounded bg-amber-300 px-1 py-0.5 font-mono text-[9px] font-bold text-slate-950">
                      CLOSES
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive 27-Esper Matrix Schematic */}
      {activeTab === 'espers' && (
        <section className="ff6-window p-4 sm:p-5" aria-label="27 Pixel Remaster Esper Matrix">
          <EsperMagiciteMatrixSchematic
            espers={ESPERS}
            checked={checked}
            spoilerSafe={spoilerSafe}
            selectedEsperId={focusedId}
            onSelectEsper={handleSelectEsperFromSchematic}
          />
        </section>
      )}

      {/* TAB 1: 27 ESPERS */}
      {activeTab === 'espers' && (
        <div
          id="ff6-espers-panel-espers"
          role="tabpanel"
          aria-labelledby="ff6-espers-tab-espers"
          className="grid gap-3 md:grid-cols-2"
        >
          {visibleEspers.length === 0 ? (
            <div className="ff6-window col-span-full p-8 text-center">
              <Sparkles className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No Espers match your filter.
              </p>
            </div>
          ) : (
            visibleEspers.map((esper) => (
              <EsperCard
                key={esper.id}
                esper={esper}
                isChecked={Boolean(checked[esper.checkId])}
                isFocused={focusedId === esper.id}
                spoilerSafe={spoilerSafe}
                onToggle={onToggleChecked}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 2: 54 SPELLS */}
      {activeTab === 'spells' && (
        <div
          id="ff6-espers-panel-spells"
          role="tabpanel"
          aria-labelledby="ff6-espers-tab-spells"
          className="grid gap-3 md:grid-cols-2"
        >
          {visibleSpells.length === 0 ? (
            <div className="ff6-window col-span-full p-8 text-center">
              <Wand2 className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No spells match your filter.
              </p>
            </div>
          ) : (
            visibleSpells.map((spell) => (
              <SpellCard
                key={spell.id}
                spell={spell}
                isChecked={Boolean(checked[spell.id])}
                isFocused={focusedId === spell.id}
                onToggle={onToggleChecked}
              />
            ))
          )}
        </div>
      )}

      {/* TAB 3: WOB & WOR TOWN SHOPS */}
      {activeTab === 'shops' && (
        <div
          id="ff6-espers-panel-shops"
          role="tabpanel"
          aria-labelledby="ff6-espers-tab-shops"
          className="space-y-4"
        >
          {visibleTowns.length === 0 ? (
            <div className="ff6-window p-8 text-center">
              <ShoppingBag className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
              <p className="mt-2 font-display text-base font-bold text-ink">
                No town shops match your filter.
              </p>
            </div>
          ) : (
            visibleTowns.map((shop) => {
              const groups = [
                { title: 'Weapons & Tools', entries: shop.weapons },
                { title: 'Armor & Shields', entries: shop.armor },
                { title: 'Relics', entries: shop.relics },
                { title: 'Items', entries: shop.items },
              ].filter((g) => g.entries.length > 0);

              return (
                <article
                  key={shop.id}
                  id={shop.id}
                  className={`ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24 ${
                    focusedId === shop.id ? 'ff6-target-highlight' : ''
                  }`}
                >
                  <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Coins className="h-4 w-4 text-amber-200" aria-hidden="true" />
                      <h2 className="font-display text-base font-bold text-white">
                        <SpoilerText
                          safeText={shop.town}
                          spoilerText={shop.spoilerTown}
                          spoilerSafe={spoilerSafe}
                        />
                      </h2>
                      <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] text-rose-100">
                        {formatEraLabel(shop.era, spoilerSafe)}
                      </span>
                      {shop.edgarDiscount && (
                        <span className="inline-flex items-center gap-1 rounded bg-sky-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          <Crown className="h-3 w-3" aria-hidden="true" />
                          <span>Edgar 50% Discount</span>
                        </span>
                      )}
                      {shop.closesAfterWob && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          <span>Closes After Act I</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 p-4 sm:p-5">
                    {shop.availabilityNote && (
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {spoilerSafe
                          ? shop.availabilityNote.replace(/World of Ruin/gi, 'Act II')
                          : shop.availabilityNote}
                      </p>
                    )}

                    <div className="grid gap-3 md:grid-cols-2">
                      {groups.map((grp) => (
                        <div key={`${shop.id}-${grp.title}`} className="ff6-panel p-3">
                          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-brass">
                            {grp.title}
                          </h3>
                          <ul className="mt-2 divide-y ff6-divider text-xs">
                            {grp.entries.map((entry) => (
                              <li
                                key={`${shop.id}-${grp.title}-${entry.name}`}
                                className="flex items-start justify-between gap-2 py-1.5"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-ink">{entry.name}</span>
                                  {entry.note && (
                                    <span className="block text-[11px] text-ink-muted">
                                      {entry.note}
                                    </span>
                                  )}
                                </div>
                                <div className="shrink-0 text-right font-mono">
                                  <span className="font-bold text-brass">
                                    {US_NUMBER.format(entry.cost)} G
                                  </span>
                                  {shop.edgarDiscount && (
                                    <span className="block text-[11px] text-ink-muted">
                                      {US_NUMBER.format(Math.floor(entry.cost / 2))} G w/ Edgar
                                    </span>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
