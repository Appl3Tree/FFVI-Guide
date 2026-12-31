import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Dices,
  Flame,
  Music,
  Search,
  Sparkles,
  Swords,
  Users,
  Wrench,
} from 'lucide-react';
import {
  BLITZES,
  BUSHIDOS,
  DANCES,
  LORES,
  PARTY_CHARACTERS,
  SLOT_OUTCOMES,
  TOOLS,
  TOP_RAGES,
} from '../../data/partyAndAbilities';
import { getScrollBehavior } from '../../lib/scroll';
import type {
  GuidePlatform,
  PartyCharacterEntry,
  RageEncyclopediaEntry,
} from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { SpoilerText } from '../ui/SpoilerText';

interface PartyAndAbilitiesViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onJumpToBestiary: (bestiaryNo: string) => void;
}

type SubAbilityTab =
  | 'sub-ability-blitz'
  | 'sub-ability-bushido'
  | 'sub-ability-tools'
  | 'sub-ability-lore'
  | 'sub-ability-dance'
  | 'sub-ability-slots-rages';

type RageFilterMode = 'meta' | 'all' | 'missable' | 'non-bestiary' | 'starting';

const RAGES_PAGE_SIZE = 60;
const TOTAL_PR_RAGES = 252;
const META_RAGE_WHY_BY_NAME: Readonly<Record<string, string>> = Object.fromEntries(
  TOP_RAGES.map((r) => [r.monster, r.whyMeta]),
);

const SUB_ABILITY_TABS: readonly { id: SubAbilityTab; label: string }[] = [
  { id: 'sub-ability-blitz', label: 'Sabin Blitzes' },
  { id: 'sub-ability-bushido', label: 'Cyan Bushidos' },
  { id: 'sub-ability-tools', label: 'Edgar Tools' },
  { id: 'sub-ability-lore', label: 'Strago Lores' },
  { id: 'sub-ability-dance', label: 'Mog Dances' },
  { id: 'sub-ability-slots-rages', label: 'Slots & 252 Rages' },
];

interface CharacterCardProps {
  hero: PartyCharacterEntry;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
}

const CharacterCard = memo(function CharacterCard({
  hero,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
}: CharacterCardProps) {
  return (
    <article
      id={hero.id}
      className={`ff6-window flex flex-col gap-3 p-4 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${hero.id}`}
        checked={isChecked}
        onToggle={() => onToggle(hero.checkId)}
        monoTag={hero.uniqueCommand}
        label={
          <SpoilerText
            safeText={hero.name}
            spoilerText={hero.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={<RecoveryBadge status={hero.recovery} compact />}
        subtitle={<span className="font-mono text-[11px] text-ink-muted">{hero.baseStats}</span>}
      />

      <div className="space-y-1.5 px-1 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">
            {spoilerSafe ? 'Act I Recruitment:' : 'World of Balance Recruitment:'}
          </strong>{' '}
          {hero.wobRecruit}
        </p>
        <p className="text-ink-secondary">
          <strong className="text-ink">
            {spoilerSafe ? 'Act II Recruitment:' : 'World of Ruin Recruitment:'}
          </strong>{' '}
          <SpoilerText
            safeText={hero.worRecruit}
            spoilerText={hero.spoilerWorRecruit}
            spoilerSafe={spoilerSafe}
          />
        </p>
        <p className="leading-relaxed text-ink-secondary">
          <strong className="text-ink">Command Mechanics:</strong> {hero.commandMechanics}
        </p>
        <p className="ff6-panel-muted px-2.5 py-1.5 text-ink-secondary">
          <strong className="text-ink-muted">Pixel Remaster Changes:</strong> {hero.prFixNote}
        </p>
      </div>
    </article>
  );
});

export function PartyAndAbilitiesView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onJumpToBestiary,
}: PartyAndAbilitiesViewProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [subTab, setSubTab] = useState<SubAbilityTab>('sub-ability-blitz');
  const [loreQuery, setLoreQuery] = useState('');
  const [loreMissableOnly, setLoreMissableOnly] = useState(false);
  const [rageQuery, setRageQuery] = useState('');
  const [rageFilter, setRageFilter] = useState<RageFilterMode>('meta');
  const [rageVisibleLimit, setRageVisibleLimit] = useState(RAGES_PAGE_SIZE);
  const [ragesCatalog, setRagesCatalog] = useState<readonly RageEncyclopediaEntry[] | null>(null);
  const [ragesLoading, setRagesLoading] = useState(false);
  const ragesRequestedRef = useRef(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const deferredHeroQuery = useDeferredValue(heroQuery);
  const deferredLoreQuery = useDeferredValue(loreQuery);
  const deferredRageQuery = useDeferredValue(rageQuery);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastConsumedNonceRef = useRef(-1);
  const jumpTimerRef = useRef<number | null>(null);

  const ensureRagesLoaded = useCallback(() => {
    if (ragesCatalog || ragesRequestedRef.current) return;
    ragesRequestedRef.current = true;
    setRagesLoading(true);
    void import('../../data/ragesEncyclopedia')
      .then((mod) => {
        setRagesCatalog(mod.RAGES_ENCYCLOPEDIA);
      })
      .catch(() => {
        ragesRequestedRef.current = false;
      })
      .finally(() => {
        setRagesLoading(false);
      });
  }, [ragesCatalog]);

  useEffect(() => {
    if (subTab === 'sub-ability-slots-rages') {
      ensureRagesLoaded();
    }
  }, [subTab, ensureRagesLoaded]);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
    };
  }, []);

  function handleSelectSubTab(nextTab: SubAbilityTab) {
    lastConsumedNonceRef.current = highlightNonce;
    if (jumpTimerRef.current !== null) {
      window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    setSubTab(nextTab);
    if (nextTab === 'sub-ability-slots-rages') {
      ensureRagesLoaded();
    }
  }

  useEffect(() => {
    if (!highlightId || highlightNonce === lastConsumedNonceRef.current) return;

    const scrollToElement = (elId: string, block: ScrollLogicalPosition = 'start') => {
      setFocusedId(elId);
      const timerId = window.setTimeout(() => {
        jumpTimerRef.current = null;
        lastConsumedNonceRef.current = highlightNonce;
        document.getElementById(elId)?.scrollIntoView({
          behavior: getScrollBehavior(),
          block,
        });
      }, 45);
      jumpTimerRef.current = timerId;
      return () => {
        window.clearTimeout(timerId);
        if (jumpTimerRef.current === timerId) {
          jumpTimerRef.current = null;
        }
      };
    };

    if (
      highlightId === 'sub-ability-blitz' ||
      BLITZES.some((b) => b.id === highlightId)
    ) {
      setSubTab('sub-ability-blitz');
      return scrollToElement(highlightId === 'sub-ability-blitz' ? 'sub-ability-reference' : highlightId);
    }
    if (
      highlightId === 'sub-ability-bushido' ||
      BUSHIDOS.some((b) => b.id === highlightId)
    ) {
      setSubTab('sub-ability-bushido');
      return scrollToElement(
        highlightId === 'sub-ability-bushido' ? 'sub-ability-reference' : highlightId,
      );
    }
    if (highlightId === 'sub-ability-tools' || TOOLS.some((t) => t.id === highlightId)) {
      setSubTab('sub-ability-tools');
      return scrollToElement(
        highlightId === 'sub-ability-tools' ? 'sub-ability-reference' : highlightId,
      );
    }
    if (highlightId === 'sub-ability-lore' || LORES.some((l) => l.id === highlightId)) {
      setSubTab('sub-ability-lore');
      setLoreQuery('');
      setLoreMissableOnly(false);
      return scrollToElement(
        highlightId === 'sub-ability-lore' ? 'sub-ability-reference' : highlightId,
      );
    }
    if (highlightId === 'sub-ability-dance' || DANCES.some((d) => d.id === highlightId)) {
      setSubTab('sub-ability-dance');
      return scrollToElement(
        highlightId === 'sub-ability-dance' ? 'sub-ability-reference' : highlightId,
      );
    }
    if (
      highlightId === 'sub-ability-slots-rages' ||
      highlightId === 'slots-guide' ||
      highlightId === 'top-rages'
    ) {
      setSubTab('sub-ability-slots-rages');
      setRageQuery('');
      setRageVisibleLimit(RAGES_PAGE_SIZE);
      ensureRagesLoaded();
      return scrollToElement('sub-ability-reference');
    }

    const lower = highlightId.toLowerCase();
    const matchedHero = PARTY_CHARACTERS.find(
      (c) =>
        c.id === highlightId ||
        c.checkId === highlightId ||
        c.name.toLowerCase() === lower ||
        (!spoilerSafe && c.spoilerName?.toLowerCase() === lower),
    );
    if (matchedHero) {
      setHeroQuery('');
      setRemainingOnly(false);
      return scrollToElement(matchedHero.id, 'center');
    }

    lastConsumedNonceRef.current = highlightNonce;
  }, [highlightId, highlightNonce, spoilerSafe, ensureRagesLoaded]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % SUB_ABILITY_TABS.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + SUB_ABILITY_TABS.length) % SUB_ABILITY_TABS.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = SUB_ABILITY_TABS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const target = SUB_ABILITY_TABS[nextIdx];
    if (target) {
      handleSelectSubTab(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const recruitedCount = useMemo(
    () => PARTY_CHARACTERS.filter((c) => Boolean(checked[c.checkId])).length,
    [checked],
  );
  const toolsDone = useMemo(
    () => TOOLS.filter((t) => Boolean(checked[t.id])).length,
    [checked],
  );
  const loresDone = useMemo(
    () => LORES.filter((l) => Boolean(checked[l.id])).length,
    [checked],
  );
  const dancesDone = useMemo(
    () => DANCES.filter((d) => Boolean(checked[d.id])).length,
    [checked],
  );

  const tabCounts: Record<SubAbilityTab, string> = {
    'sub-ability-blitz': `${BLITZES.length}`,
    'sub-ability-bushido': `${BUSHIDOS.length}`,
    'sub-ability-tools': `${toolsDone}/${TOOLS.length}`,
    'sub-ability-lore': `${loresDone}/${LORES.length}`,
    'sub-ability-dance': `${dancesDone}/${DANCES.length}`,
    'sub-ability-slots-rages': `${SLOT_OUTCOMES.length}+${TOTAL_PR_RAGES}`,
  };

  const heroHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of PARTY_CHARACTERS) {
      const searchableName = spoilerSafe ? c.name : `${c.name} ${c.spoilerName ?? ''}`;
      const searchableWor = spoilerSafe
        ? c.worRecruit
        : `${c.worRecruit} ${c.spoilerWorRecruit ?? ''}`;
      map.set(
        c.id,
        `${searchableName} ${c.uniqueCommand} ${c.wobRecruit} ${searchableWor} ${c.commandMechanics} ${c.prFixNote}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const baseFilteredHeroes = useMemo(() => {
    const q = deferredHeroQuery.trim().toLowerCase();
    return PARTY_CHARACTERS.filter((c) => {
      if (!q) return true;
      return heroHaystacks.get(c.id)?.includes(q) ?? false;
    });
  }, [deferredHeroQuery, heroHaystacks]);

  const visibleHeroes = useMemo(
    () =>
      remainingOnly
        ? baseFilteredHeroes.filter((c) => !checked[c.checkId])
        : baseFilteredHeroes,
    [baseFilteredHeroes, remainingOnly, checked],
  );

  const visibleLores = useMemo(() => {
    const q = deferredLoreQuery.trim().toLowerCase();
    return LORES.filter((lore) => {
      if (loreMissableOnly && lore.recovery !== 'permanent-missable') return false;
      if (!q) return true;
      return `${lore.name} ${lore.source} ${lore.fallbackSource ?? ''} ${lore.effect}`
        .toLowerCase()
        .includes(q);
    });
  }, [deferredLoreQuery, loreMissableOnly]);

  const rageCounts = useMemo(() => {
    if (!ragesCatalog) {
      return { all: TOTAL_PR_RAGES, meta: TOP_RAGES.length, missable: 114, nonBestiary: 4, starting: 9 };
    }
    return {
      all: ragesCatalog.length,
      meta: ragesCatalog.filter((r) => r.isMetaTop20).length,
      missable: ragesCatalog.filter((r) => r.isMissable).length,
      nonBestiary: ragesCatalog.filter((r) => r.isNonBestiary).length,
      starting: ragesCatalog.filter((r) => r.isStarting).length,
    };
  }, [ragesCatalog]);

  const filteredRages = useMemo(() => {
    if (!ragesCatalog) return [];
    const q = deferredRageQuery.trim().toLowerCase();
    return ragesCatalog.filter((r) => {
      if (rageFilter === 'meta' && !r.isMetaTop20) return false;
      if (rageFilter === 'missable' && !r.isMissable) return false;
      if (rageFilter === 'non-bestiary' && !r.isNonBestiary) return false;
      if (rageFilter === 'starting' && !r.isStarting) return false;
      if (!q) return true;
      const metaWhy = META_RAGE_WHY_BY_NAME[r.monster] ?? '';
      return `${String(r.no).padStart(3, '0')} ${r.monster} ${r.bestiaryNo ?? 'non-bestiary'} ${r.specialAbility} ${r.primaryArea} ${r.veldtNote} ${r.missableCutoff ?? ''} ${metaWhy}`
        .toLowerCase()
        .includes(q);
    });
  }, [ragesCatalog, rageFilter, deferredRageQuery]);

  const renderedRages = useMemo(
    () => filteredRages.slice(0, rageVisibleLimit),
    [filteredRages, rageVisibleLimit],
  );

  return (
    <div className="space-y-6">
      {/* Header & 14-Hero Progress */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                14 Playable Heroes &amp; Skills
              </h1>
              <p className="text-xs text-rose-100 sm:text-sm">
                Recruitment guide, base stats and Pixel Remaster changes for all 14 party
                members, plus 8 Blitzes, 8 Bushidos, 8 Tools, 24 Lores, 8 Dances, Setzer’s Slots and
                all 252 Pixel Remaster Gau Rages.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-rose-100">
              <div className="text-sm font-bold text-white">
                {recruitedCount} / {PARTY_CHARACTERS.length} Heroes Recruited
              </div>
              <div>
                {Math.round((recruitedCount / Math.max(PARTY_CHARACTERS.length, 1)) * 100)}% Roster
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <progress
            className="ff6-progress"
            value={recruitedCount}
            max={Math.max(PARTY_CHARACTERS.length, 1)}
            aria-label="Playable heroes recruited"
          />

          <div className="ff6-gate-cutoff flex items-start gap-2.5 rounded-lg p-3 text-xs">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">3 Important Hero &amp; Skill Missables in Pixel Remaster:</strong> (1){' '}
              <strong className="text-ink">
                {spoilerSafe
                  ? 'Wait until 0:05 at the Floating Continent timer'
                  : 'Wait for Shadow until 0:05 on the Floating Continent'}
              </strong>{' '}
              or lose a playable hero permanently; (2) Save{' '}
              <strong className="text-ink">Mog</strong> in Narshe and teach{' '}
              <strong className="text-ink">Water Harmony</strong> in Act I (Serpent Trench / Lethe
              River — the GBA sea-serpent battle does not exist in Pixel Remaster); (3) Put{' '}
              <strong className="text-ink">Strago</strong> in the Final Tower party taking the west
              door (normally Party 1) to learn{' '}
              <strong className="text-ink">Force Field</strong> from Fiend (#334).
              {platform === 'gba-advance'
                ? ' (GBA Advance adds 14 character-specific ultimate weapons inside Dragons Den.)'
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t ff6-divider pt-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Search Terra, Locke, Edgar, Sabin, Celes, Cyan, Mog, Strago, Setzer, Trance, Mug..."
                className="ff6-input pl-9"
                aria-label="Search 14 playable heroes"
              />
            </div>

            <button
              type="button"
              aria-pressed={remainingOnly}
              onClick={() => setRemainingOnly((prev) => !prev)}
              className={`ff6-btn px-3 py-1.5 text-xs ${remainingOnly ? 'ff6-btn-primary' : ''}`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Unrecruited Only</span>
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2" aria-label="Playable character details">
        {visibleHeroes.length === 0 ? (
          <div className="ff6-window col-span-full p-8 text-center">
            <Users className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
            <p className="mt-2 font-display text-base font-bold text-ink">
              No heroes match your filter.
            </p>
          </div>
        ) : (
          visibleHeroes.map((hero) => (
            <CharacterCard
              key={hero.id}
              hero={hero}
              isChecked={Boolean(checked[hero.checkId])}
              isFocused={focusedId === hero.id}
              spoilerSafe={spoilerSafe}
              onToggle={onToggleChecked}
            />
          ))
        )}
      </section>

      {/* 6-Tab Sub-Ability Reference (Wired 1:1 to search.ts anchorIds) */}
      <section
        id="sub-ability-reference"
        className="ff6-window overflow-hidden scroll-mt-36 sm:scroll-mt-24"
        aria-label="Character Sub-Ability Reference"
      >
        <div className="ff6-window-header px-3.5 py-4 sm:px-5">
          <h2 className="font-display text-lg font-bold text-white">
            Hero Skills &amp; Abilities
          </h2>
          <p className="mt-0.5 text-xs text-rose-100">
            Interactive trackers for all 8 Edgar Tools ({toolsDone}/{TOOLS.length}), 24 Strago Lores (
            {loresDone}/{LORES.length}) &amp; 8 Mog Dances ({dancesDone}/{DANCES.length}), plus
            Blitz inputs, Bushido charge times, Setzer’s Slots and all 252 Pixel Remaster Gau Rages.
          </p>

          <div
            role="tablist"
            aria-label="Sub-ability disciplines"
            className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-amber-200/25 pt-3"
          >
            {SUB_ABILITY_TABS.map((tab, idx) => {
              const selected = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`ff6-tab-${tab.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`ff6-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => handleSelectSubTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`ff6-rail-btn text-xs ${selected ? 'ff6-rail-btn-active' : ''}`}
                >
                  {tab.id === 'sub-ability-blitz' && (
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tab.id === 'sub-ability-bushido' && (
                    <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tab.id === 'sub-ability-tools' && (
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tab.id === 'sub-ability-lore' && (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tab.id === 'sub-ability-dance' && (
                    <Music className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tab.id === 'sub-ability-slots-rages' && (
                    <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {tab.label} ({tabCounts[tab.id]})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          {/* 1. Sabin Blitzes */}
          {subTab === 'sub-ability-blitz' && (
            <div
              id="ff6-panel-sub-ability-blitz"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-blitz"
              className="space-y-3"
            >
              <p className="ff6-panel-muted rounded-md p-3 text-xs leading-relaxed">
                <strong className="text-ink">Pixel Remaster Blitz Tips:</strong> Incorrect inputs reset cleanly
                before confirming (never wastes Sabin&apos;s turn!), cardinal directions substitute
                for diagonals (<span className="font-mono">↓ ↙ ←</span> ={' '}
                <span className="font-mono">↓ ↓ ←</span>), and weapon Attack does NOT affect Blitz
                damage (equip Earrings / Hero&apos;s Ring for Magic Blitzes like{' '}
                <strong className="text-ink">Phantom Rush</strong>!).
              </p>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Sabin 8 Blitzes table"
              >
                <table className="w-full min-w-[620px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="py-2 pr-3">Blitz</th>
                      <th className="py-2 pr-3">Learn Lv</th>
                      <th className="py-2 pr-3">Input</th>
                      <th className="py-2 pr-3">Scaling</th>
                      <th className="py-2">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {BLITZES.map((b) => (
                      <tr
                        key={b.id}
                        id={b.id}
                        className={`scroll-mt-36 sm:scroll-mt-24 ${
                          focusedId === b.id ? 'ff6-target-highlight' : ''
                        }`}
                      >
                        <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                          {b.name}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-ink-secondary">
                          {b.learnLevel}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-ink-muted">
                          {b.input}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3">
                          <span
                            className={`ff6-pill ${
                              b.scaling === 'Magic'
                                ? 'magic-black'
                                : b.scaling === 'Physical'
                                  ? 'stat-strength'
                                  : 'stat-utility'
                            }`}
                          >
                            {b.scaling}
                          </span>
                        </td>
                        <td className="py-2 text-ink-secondary">{b.effect}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2. Cyan Bushidos */}
          {subTab === 'sub-ability-bushido' && (
            <div
              id="ff6-panel-sub-ability-bushido"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-bushido"
              className="space-y-3"
            >
              <p className="ff6-panel-muted rounded-md p-3 text-xs leading-relaxed">
                <strong className="text-ink">Pixel Remaster Bushido Changes:</strong> Pick any Bushido directly
                from the menu — the rest of the party keeps taking turns while Cyan charges. Clearing{' '}
                <strong className="text-ink">Cyan&apos;s Dreamscape</strong> in Doma Castle unlocks
                all 8 Bushidos immediately regardless of level.
              </p>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Cyan 8 Bushidos table"
              >
                <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="py-2 pr-3">Tier</th>
                      <th className="py-2 pr-3">Bushido</th>
                      <th className="py-2 pr-3">Learn Lv</th>
                      <th className="py-2 pr-3">Charge Time</th>
                      <th className="py-2">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {BUSHIDOS.map((b) => (
                      <tr
                        key={b.id}
                        id={b.id}
                        className={`scroll-mt-36 sm:scroll-mt-24 ${
                          focusedId === b.id ? 'ff6-target-highlight' : ''
                        }`}
                      >
                        <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-brass">
                          Lv.{b.level}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                          {b.name}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-ink-secondary">
                          {b.learnLevel}
                        </td>
                        <td className="whitespace-nowrap py-2 pr-3 font-mono text-ink-muted">
                          {b.chargeTime}
                        </td>
                        <td className="py-2 text-ink-secondary">{b.effect}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Edgar Tools (8 Tracked Checkboxes) */}
          {subTab === 'sub-ability-tools' && (
            <div
              id="ff6-panel-sub-ability-tools"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-tools"
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink-secondary">
                  Edgar Tools Owned (Tracked for Platinum &amp; True 100%)
                </span>
                <span className="font-mono font-bold text-ink">
                  {toolsDone} / {TOOLS.length} owned
                </span>
              </div>
              <progress
                className="ff6-progress ff6-progress-brass"
                value={toolsDone}
                max={TOOLS.length}
                aria-label="Edgar Tools owned"
              />
              <p className="ff6-panel-muted rounded-md p-3 text-xs leading-relaxed">
                <strong className="text-ink">Master Mechanist (All 8 Tools):</strong> Remember{' '}
                <strong className="text-ink">Zozo Clock 6:10:50</strong> for{' '}
                <span className="font-mono">Chainsaw</span> and the hidden switch room in{' '}
                <strong className="text-ink">Cultists&apos; Tower</strong> for{' '}
                <span className="font-mono">Air Anchor</span>. Put Edgar in{' '}
                <strong className="text-ink">Slot 1 (visible party leader)</strong> for 50% off
                Figaro Castle Tool shops!
              </p>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Edgar 8 Tools tracker table"
              >
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="w-10 py-2 pr-2">Owned</th>
                      <th className="py-2 pr-3">Tool</th>
                      <th className="py-2 pr-3">Cost</th>
                      <th className="py-2 pr-3">Source</th>
                      <th className="py-2">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {TOOLS.map((t) => {
                      const isDone = Boolean(checked[t.id]);
                      const chkId = `chk-${t.id}`;
                      return (
                        <tr
                          key={t.id}
                          id={t.id}
                          className={`scroll-mt-36 sm:scroll-mt-24 transition-colors ${
                            isDone ? 'bg-emerald-500/10 dark:bg-emerald-500/15' : ''
                          } ${focusedId === t.id ? 'ff6-target-highlight' : ''}`}
                        >
                          <td className="py-2 pr-2 align-middle">
                            <label
                              htmlFor={chkId}
                              className="relative flex h-5 w-5 cursor-pointer items-center justify-center"
                            >
                              <input
                                id={chkId}
                                type="checkbox"
                                checked={isDone}
                                onChange={() => onToggleChecked(t.id)}
                                aria-label={`Mark ${t.name} Tool as owned`}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rose-950 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-amber-300 ${
                                  isDone
                                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                                    : 'border-rose-950/65 bg-white dark:border-amber-300/75 dark:bg-slate-950'
                                }`}
                              >
                                {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </span>
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-semibold">
                            <label
                              htmlFor={chkId}
                              className={`cursor-pointer ${
                                isDone
                                  ? 'text-ink-secondary line-through decoration-emerald-600/80 dark:text-emerald-200'
                                  : 'text-ink'
                              }`}
                            >
                              {t.name}
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-brass">
                            {t.cost}
                          </td>
                          <td className="py-2 pr-3 text-ink-secondary">{t.source}</td>
                          <td className="py-2 text-ink-secondary">{t.effect}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. Strago 24 Lores (24 Tracked Checkboxes) */}
          {subTab === 'sub-ability-lore' && (
            <div
              id="ff6-panel-sub-ability-lore"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-lore"
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink-secondary">
                  Strago Lores Learned (Force Field tracked in ALL modes; 24/24 in True 100%)
                </span>
                <span className="font-mono font-bold text-ink">
                  {loresDone} / {LORES.length} learned
                </span>
              </div>
              <progress
                className="ff6-progress"
                value={loresDone}
                max={LORES.length}
                aria-label="Strago Lores learned"
              />

              <div className="ff6-gate-cutoff flex items-start gap-2.5 rounded-md p-3 text-xs">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                  aria-hidden="true"
                />
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">ONLY 1 Permanently Missable Lore:</strong>{' '}
                  <strong className="text-ink">Force Field</strong> is exclusive to one-time boss{' '}
                  <strong className="text-ink">Fiend (#334)</strong> — send Strago through the west
                  door after the Final Tower weight puzzle (normally Party 1), then wait for Fiend to
                  cast it before winning. <strong className="text-ink">Dark Force</strong> teaches 20 of 24
                  Lores, and <strong className="text-ink">Hidon</strong> respawns via Gungho in
                  Thamasa for <strong className="text-ink">Grand Delta</strong>. Trophy{' '}
                  <span className="font-mono">Master Blue Mage</span> requires 20/24.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={loreQuery}
                    onChange={(e) => setLoreQuery(e.target.value)}
                    placeholder="Search Force Field, Mighty Guard, White Wind, Grand Delta, Dark Force..."
                    className="ff6-input pl-9"
                    aria-label="Filter 24 Strago Lores"
                  />
                </div>
                <button
                  type="button"
                  aria-pressed={loreMissableOnly}
                  onClick={() => setLoreMissableOnly((prev) => !prev)}
                  className={`ff6-btn px-2.5 py-1.5 text-xs ${loreMissableOnly ? 'ff6-btn-danger' : ''}`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Missable Only (1)</span>
                </button>
              </div>

              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Strago 24 Lores tracker table"
              >
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="w-10 py-2 pr-2">Done</th>
                      <th className="py-2 pr-3">Lore</th>
                      <th className="py-2 pr-3">MP</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Where to Learn (Primary / Backup)</th>
                      <th className="py-2">Effect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {visibleLores.map((lore) => {
                      const isDone = Boolean(checked[lore.id]);
                      const chkId = `chk-${lore.id}`;
                      return (
                        <tr
                          key={lore.id}
                          id={lore.id}
                          className={`scroll-mt-36 sm:scroll-mt-24 transition-colors ${
                            isDone ? 'bg-emerald-500/10 dark:bg-emerald-500/15' : ''
                          } ${focusedId === lore.id ? 'ff6-target-highlight' : ''}`}
                        >
                          <td className="py-2 pr-2 align-middle">
                            <label
                              htmlFor={chkId}
                              className="relative flex h-5 w-5 cursor-pointer items-center justify-center"
                            >
                              <input
                                id={chkId}
                                type="checkbox"
                                checked={isDone}
                                onChange={() => onToggleChecked(lore.id)}
                                aria-label={`Mark ${lore.name} Lore as learned`}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rose-950 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-amber-300 ${
                                  isDone
                                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                                    : 'border-rose-950/65 bg-white dark:border-amber-300/75 dark:bg-slate-950'
                                }`}
                              >
                                {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </span>
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-semibold">
                            <label
                              htmlFor={chkId}
                              className={`cursor-pointer ${
                                isDone
                                  ? 'text-ink-secondary line-through decoration-emerald-600/80 dark:text-emerald-200'
                                  : 'text-ink'
                              }`}
                            >
                              {lore.name}
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-ink-muted">
                            {lore.mp}
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3">
                            <RecoveryBadge status={lore.recovery} compact />
                          </td>
                          <td className="py-2 pr-3 text-ink-secondary">
                            <span className="block">{lore.source}</span>
                            {lore.fallbackSource && (
                              <span className="block text-ink-muted">
                                Backup: {lore.fallbackSource}
                              </span>
                            )}
                          </td>
                          <td className="py-2 text-ink-secondary">{lore.effect}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. Mog 8 Dances (8 Tracked Checkboxes) */}
          {subTab === 'sub-ability-dance' && (
            <div
              id="ff6-panel-sub-ability-dance"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-dance"
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink-secondary">
                  Mog Dances Learned (Water Harmony tracked in ALL modes; 8/8 in True 100%)
                </span>
                <span className="font-mono font-bold text-ink">
                  {dancesDone} / {DANCES.length} learned
                </span>
              </div>
              <progress
                className="ff6-progress"
                value={dancesDone}
                max={DANCES.length}
                aria-label="Mog Dances learned"
              />

              <div className="ff6-gate-cutoff flex items-start gap-2.5 rounded-md p-3 text-xs">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                  aria-hidden="true"
                />
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Water Harmony (Act I Only in Pixel Remaster):</strong>{' '}
                  Because GBA&apos;s <span className="font-mono">Leviathan</span> underwater battle
                  was removed from Pixel Remaster, you must save Mog in Act I Narshe and win a battle in{' '}
                  <strong className="text-ink">Serpent Trench</strong> or{' '}
                  <strong className="text-ink">Lethe River</strong> before boarding the Floating
                  Continent! Matching terrain odds: <span className="font-mono">37.5% (6/16) · 37.5% (6/16) · 18.75% (3/16) · 6.25% (1/16)</span>.
                </p>
              </div>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Mog 8 Dances tracker table"
              >
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                      <th className="w-10 py-2 pr-2">Done</th>
                      <th className="py-2 pr-3">Dance</th>
                      <th className="py-2 pr-3">Terrain</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">4 Sub-Dances (6/6/3/1)</th>
                      <th className="py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y ff6-divider">
                    {DANCES.map((d) => {
                      const isDone = Boolean(checked[d.id]);
                      const chkId = `chk-${d.id}`;
                      return (
                        <tr
                          key={d.id}
                          id={d.id}
                          className={`scroll-mt-36 sm:scroll-mt-24 transition-colors ${
                            isDone ? 'bg-emerald-500/10 dark:bg-emerald-500/15' : ''
                          } ${focusedId === d.id ? 'ff6-target-highlight' : ''}`}
                        >
                          <td className="py-2 pr-2 align-middle">
                            <label
                              htmlFor={chkId}
                              className="relative flex h-5 w-5 cursor-pointer items-center justify-center"
                            >
                              <input
                                id={chkId}
                                type="checkbox"
                                checked={isDone}
                                onChange={() => onToggleChecked(d.id)}
                                aria-label={`Mark ${d.name} Dance as learned`}
                                className="peer sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rose-950 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-amber-300 ${
                                  isDone
                                    ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                                    : 'border-rose-950/65 bg-white dark:border-amber-300/75 dark:bg-slate-950'
                                }`}
                              >
                                {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </span>
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-semibold">
                            <label
                              htmlFor={chkId}
                              className={`cursor-pointer ${
                                isDone
                                  ? 'text-ink-secondary line-through decoration-emerald-600/80 dark:text-emerald-200'
                                  : 'text-ink'
                              }`}
                            >
                              {d.name}
                            </label>
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono text-ink-muted">
                            {d.terrain}
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3">
                            <RecoveryBadge status={d.recovery} compact />
                          </td>
                          <td className="py-2 pr-3 text-ink-secondary">{d.subDances}</td>
                          <td className="py-2 text-ink-muted">{d.note}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. Setzer Slots & Complete 252 Pixel Remaster Gau Rages */}
          {subTab === 'sub-ability-slots-rages' && (
            <div
              id="ff6-panel-sub-ability-slots-rages"
              role="tabpanel"
              aria-labelledby="ff6-tab-sub-ability-slots-rages"
              className="space-y-6"
            >
              {/* Setzer Slots */}
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-ink">
                  Setzer&apos;s Slots — All 8 Reel Payouts &amp; Master Gambler (7-7-7) Guide
                </h3>
                <p className="ff6-panel-muted rounded-md p-3 text-xs leading-relaxed">
                  <strong className="text-ink">Master Gambler Strategy:</strong> Manual{' '}
                  <strong className="text-ink">Pause-Buffer</strong>: Pause when{' '}
                  <span className="font-mono">Chocobo</span> hits the payline on Reels 1 &amp; 2
                  then unpause + confirm; on Reel 3 pause ~¾ through{' '}
                  <span className="font-mono">Bahamut</span> (Airship &rarr; Bahamut &rarr; 7). Or
                  use <strong className="text-ink">Auto-Battle</strong>, which picks a result
                  without spinning the reels. The reported odds are ~0.195% (1/512) for enemy{' '}
                  <span className="font-mono">7-7-7</span> and ~6.06% (about 31/512) for the party
                  wipe <span className="font-mono">7-7-BAR</span>. Quicksave between attempts.
                </p>

                <div
                  className="overflow-x-auto"
                  tabIndex={0}
                  role="region"
                  aria-label="Setzer Slots 8 outcomes table"
                >
                  <table className="w-full min-w-[580px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                        <th className="py-2 pr-3">Reels</th>
                        <th className="py-2 pr-3">Outcome</th>
                        <th className="py-2 pr-3">Auto-Battle Odds</th>
                        <th className="py-2">Effect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y ff6-divider">
                      {SLOT_OUTCOMES.map((slot) => (
                        <tr key={`${slot.reels}-${slot.name}`}>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-brass">
                            {slot.reels}
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                            <span>{slot.name}</span>
                            {slot.countsForTrophy && (
                              <span className="ml-2 rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                                TROPHY
                              </span>
                            )}
                          </td>
                          <td className="whitespace-nowrap py-2 pr-3 font-mono text-ink-muted">
                            {slot.autoOdds}
                          </td>
                          <td className="py-2 text-ink-secondary">{slot.effect}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Gau Rage Catalog */}
              <div className="space-y-3 border-t ff6-divider pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">
                    Complete {TOTAL_PR_RAGES} Pixel Remaster Gau Rages &amp; 55-Pack Veldt Catalog
                  </h3>
                  <span className="font-mono text-xs text-ink-muted">
                    75% Special / 25% Attack in Pixel Remaster · 252 Total (50 for Master of the Wild)
                  </span>
                </div>

                <div className="grid gap-2.5 lg:grid-cols-2">
                  <p className="ff6-panel-muted rounded-md p-3 text-xs leading-relaxed text-ink-secondary">
                    <strong className="text-ink">75% Special Move Rate &amp; Veldt Cycling:</strong>{' '}
                    Gau casts the monster&apos;s special 75% of the time for 0 MP (up from 50/50 in
                    SNES/GBA) and inherits its elemental/status/race traits. The Veldt cycles
                    sequentially across <strong className="text-ink">55 formation tables</strong>{' '}
                    (+1 per fight) showing ONLY formations you have already met;{' '}
                    <span className="font-mono">Leap</span> (&le;3 allies, non-ambush) learns both
                    Leap and Return formations. (4 unobtainable blank slots: Siegfried, Typhon,
                    Death Warden &amp; Tonberries.)
                  </p>
                  <div className="ff6-gate-cutoff flex items-start gap-2 rounded-md p-3 text-xs">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed text-ink-secondary">
                      <strong className="text-ink">4 Non-Bestiary Rage Traps (No Bestiary #!):</strong>{' '}
                      <strong className="text-ink">Doberman</strong> (Imperial Camp NE tent — choose{' '}
                      <em>Kick</em> on the chest, one-time!) and{' '}
                      <strong className="text-ink">Darkside, Specter &amp; Eukaryote</strong>{' '}
                      (Narshe Mines — step <em>off</em> the glowing light path in Terra&apos;s
                      Scenario before Act I ends).
                    </p>
                  </div>
                </div>

                {/* Search + 5 Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={rageQuery}
                      onChange={(e) => {
                        setRageQuery(e.target.value);
                        setRageVisibleLimit(RAGES_PAGE_SIZE);
                      }}
                      placeholder="Search any of 252 Rages: Stray Cat, Rafflesia, Doberman, Meteor, T53, #215..."
                      className="ff6-input pl-9"
                      aria-label="Filter 252 Pixel Remaster Gau Rages"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter Gau Rages">
                    {(
                      [
                        { id: 'meta', label: `Top 20 Picks (${rageCounts.meta})` },
                        { id: 'all', label: `All (${rageCounts.all})` },
                        { id: 'missable', label: `Missable (${rageCounts.missable})` },
                        { id: 'non-bestiary', label: `Non-Bestiary (${rageCounts.nonBestiary})` },
                        { id: 'starting', label: `Starting (${rageCounts.starting})` },
                      ] as const
                    ).map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        aria-pressed={rageFilter === pill.id}
                        onClick={() => {
                          setRageFilter(pill.id);
                          setRageVisibleLimit(RAGES_PAGE_SIZE);
                        }}
                        className={`ff6-btn px-2.5 py-1 text-xs ${
                          rageFilter === pill.id
                            ? pill.id === 'missable' || pill.id === 'non-bestiary'
                              ? 'ff6-btn-danger'
                              : 'ff6-btn-primary'
                            : ''
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>

                {ragesLoading && !ragesCatalog ? (
                  <div className="ff6-panel p-6 text-center font-mono text-xs text-ink-muted">
                    Loading complete 252 Pixel Remaster Gau Rage catalog…
                  </div>
                ) : filteredRages.length === 0 ? (
                  <div className="ff6-panel p-6 text-center text-xs text-ink-muted">
                    No Rages match your current filter. Try switching to <strong>All (252)</strong>.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink-muted">
                      <span>
                        Showing {renderedRages.length} of {filteredRages.length} matching Rages
                        (in-game menu order #001–#252)
                      </span>
                    </div>

                    <div
                      className="overflow-x-auto"
                      tabIndex={0}
                      role="region"
                      aria-label="Pixel Remaster 252 Gau Rages table"
                    >
                      <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b-2 ff6-divider font-display text-[11px] uppercase tracking-wider text-brass">
                            <th className="py-2 pr-2">#</th>
                            <th className="py-2 pr-3">Monster Rage</th>
                            <th className="py-2 pr-3">0-MP Special (75%)</th>
                            <th className="py-2 pr-3">Primary Area &amp; Veldt Tables</th>
                            <th className="py-2 pr-3">Cutoff &amp; Notes</th>
                            <th className="py-2">Bestiary</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y ff6-divider">
                          {renderedRages.map((rage) => {
                            const metaWhy = META_RAGE_WHY_BY_NAME[rage.monster];
                            return (
                              <tr key={rage.id} id={rage.id}>
                                <td className="whitespace-nowrap py-2 pr-2 font-mono text-[11px] text-ink-muted">
                                  {String(rage.no).padStart(3, '0')}
                                </td>
                                <td className="whitespace-nowrap py-2 pr-3 font-semibold text-ink">
                                  <span className="inline-flex flex-wrap items-center gap-1.5">
                                    <span>{rage.monster}</span>
                                    {rage.isMetaTop20 && (
                                      <span className="ff6-pill recovery-cutoff">Top 20</span>
                                    )}
                                    {rage.isStarting && (
                                      <span className="ff6-pill recovery-revisitable">Start</span>
                                    )}
                                    {rage.isNonBestiary && (
                                      <span className="ff6-pill recovery-missable">Non-Bestiary</span>
                                    )}
                                    {rage.isBossRage && (
                                      <span className="ff6-pill stat-strength">Boss</span>
                                    )}
                                  </span>
                                </td>
                                <td className="whitespace-nowrap py-2 pr-3 font-mono font-bold text-ink-muted">
                                  <span>{rage.specialAbility}</span>
                                  {rage.teachesLore && (
                                    <span className="ml-1.5 ff6-pill magic-grey">Lore</span>
                                  )}
                                </td>
                                <td className="py-2 pr-3 text-ink-secondary">
                                  <span className="block">{rage.primaryArea}</span>
                                  <span className="block font-mono text-[11px] text-ink-muted">
                                    {rage.veldtNote}
                                  </span>
                                </td>
                                <td className="py-2 pr-3 text-ink-secondary">
                                  {rage.isMissable && rage.missableCutoff && (
                                    <span className="block font-semibold text-rose-800 dark:text-rose-300">
                                      Cutoff: {rage.missableCutoff}
                                    </span>
                                  )}
                                  {metaWhy ? (
                                    <span className="block text-ink-muted">{metaWhy}</span>
                                  ) : !rage.isMissable ? (
                                    <span className="text-ink-muted">No cutoff</span>
                                  ) : null}
                                </td>
                                <td className="whitespace-nowrap py-2">
                                  {rage.bestiaryNo ? (
                                    <button
                                      type="button"
                                      onClick={() => onJumpToBestiary(rage.bestiaryNo!)}
                                      className="inline-flex min-h-6 items-center gap-1 rounded border border-rose-800/45 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/45"
                                    >
                                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                                      <span>#{rage.bestiaryNo}</span>
                                    </button>
                                  ) : (
                                    <span className="font-mono text-[11px] text-rose-800 dark:text-rose-300">
                                      None
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {renderedRages.length < filteredRages.length && (
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setRageVisibleLimit((prev) => prev + RAGES_PAGE_SIZE)}
                          className="ff6-btn ff6-btn-primary text-xs"
                        >
                          Show{' '}
                          {Math.min(RAGES_PAGE_SIZE, filteredRages.length - renderedRages.length)}{' '}
                          More
                        </button>
                        <button
                          type="button"
                          onClick={() => setRageVisibleLimit(filteredRages.length)}
                          className="ff6-btn text-xs"
                        >
                          Show All ({filteredRages.length})
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
