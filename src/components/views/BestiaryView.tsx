import { memo, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Flame,
  Info,
  Search,
  ShieldAlert,
  Square,
  Swords,
} from 'lucide-react';
import {
  BESTIARY,
  MISSABLE_BESTIARY_COUNT,
  NON_VELDT_KILL_ON_SIGHT,
} from '../../data/bestiary';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { BestiaryEntry } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');
const BESTIARY_PAGE_SIZE = 60;

interface BestiaryCardProps {
  entry: BestiaryEntry;
  isChecked: boolean;
  isFocused: boolean;
  spoilerSafe: boolean;
  onToggle: (id: string) => void;
}

const BestiaryCard = memo(function BestiaryCard({
  entry,
  isChecked,
  isFocused,
  spoilerSafe,
  onToggle,
}: BestiaryCardProps) {
  const steals = entry.drops.filter((d) => d.kind === 'steal');
  const drops = entry.drops.filter((d) => d.kind === 'drop');
  const eraLabel =
    entry.era === 1
      ? spoilerSafe
        ? 'Act I'
        : 'World of Balance'
      : entry.era === 2
        ? spoilerSafe
          ? 'Act II'
          : 'World of Ruin'
        : spoilerSafe
          ? 'Final'
          : 'Tower';

  return (
    <article
      id={entry.id}
      data-bestiary-no={entry.no}
      className={`ff6-window flex flex-col gap-2.5 p-3.5 scroll-mt-36 sm:scroll-mt-24 ${
        isFocused ? 'ff6-target-highlight' : ''
      }`}
    >
      <CheckBoxRow
        id={`chk-${entry.id}`}
        checked={isChecked}
        onToggle={() => onToggle(entry.id)}
        monoTag={`#${entry.no}`}
        label={
          <SpoilerText
            safeText={entry.name}
            spoilerText={entry.spoilerName}
            spoilerSafe={spoilerSafe}
          />
        }
        badge={
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
              {eraLabel}
            </span>
            {entry.isMissable && (
              <span className="ff6-pill recovery-missable">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span>Missable</span>
              </span>
            )}
            {entry.isNonVeldtKillOnSight && (
              <span className="ff6-pill recovery-cutoff">
                <Flame className="h-3 w-3" aria-hidden="true" />
                <span>Non-Veldt</span>
              </span>
            )}
            {entry.isBoss && (
              <span className="ff6-pill era-tower">
                <Swords className="h-3 w-3" aria-hidden="true" />
                <span>Boss</span>
              </span>
            )}
            {entry.loreNote && (
              <span className="ff6-pill magic-grey">
                <span>Lore: {entry.loreNote}</span>
              </span>
            )}
          </span>
        }
      />

      {/* Missable Cutoff Warning */}
      {entry.isMissable && entry.missableCutoff && (
        <p className="rounded border border-rose-700/45 bg-rose-700/10 px-2.5 py-1 text-xs font-semibold text-rose-950 dark:border-rose-400/45 dark:bg-rose-500/20 dark:text-rose-100">
          Cutoff: {entry.missableCutoff}
        </p>
      )}

      {/* 4-Column Stat Strip */}
      <dl className="grid grid-cols-4 gap-1 text-center font-mono text-xs">
        <div className="ff6-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">Lv</dt>
          <dd className="font-bold text-ink">{entry.level}</dd>
        </div>
        <div className="ff6-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">HP</dt>
          <dd className="font-bold text-ink">{entry.hp}</dd>
        </div>
        <div className="ff6-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">Gil</dt>
          <dd className="font-bold text-brass">{US_NUMBER.format(entry.gil)}</dd>
        </div>
        <div className="ff6-panel-muted p-1.5">
          <dt className="text-[10px] uppercase text-ink-muted">EXP</dt>
          <dd className="font-bold text-ink">{US_NUMBER.format(entry.exp)}</dd>
        </div>
      </dl>

      {/* Weaknesses / Elemental Resists / Status Vulnerabilities */}
      <div className="space-y-1 px-0.5 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-orange-800 dark:text-orange-300">Weaknesses:</strong>{' '}
          {entry.weaknesses}
        </p>
        <p className="text-ink-secondary">
          <strong className="text-ink">Elemental Resistances:</strong>{' '}
          {entry.elementalResistances}
        </p>
        <p className="text-ink-secondary">
          <strong className="text-amber-800 dark:text-amber-300">Status Vulns:</strong>{' '}
          {entry.statusVulnerabilities}
        </p>
      </div>

      {/* Structured Drops & Steals (spoilerItem-aware) */}
      <div className="space-y-1 px-0.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <strong className="text-ink">Drops:</strong>
          {drops.length > 0 ? (
            drops.map((d) => (
              <span
                key={`${entry.id}-drop-${d.item}`}
                className="ff6-pill magic-grey font-mono text-[11px]"
              >
                {resolveSpoilerText(d.item, d.spoilerItem, spoilerSafe, false)}
              </span>
            ))
          ) : (
            <span className="text-ink-muted">None</span>
          )}
        </div>

        {steals.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <strong className="text-ink">Steal:</strong>
            {steals.map((s) => (
              <span
                key={`${entry.id}-steal-${s.item}`}
                className="rounded border border-amber-700/45 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink dark:border-amber-300/45 dark:bg-amber-400/15 dark:text-amber-100"
              >
                {resolveSpoilerText(s.item, s.spoilerItem, spoilerSafe, false)}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto space-y-1 border-t ff6-divider pt-2 text-xs">
        <p className="text-ink-secondary">
          <strong className="text-ink">Locations:</strong> {entry.locations}
        </p>
        <p className="text-ink-muted">{entry.notes}</p>
      </div>
    </article>
  );
});

interface BestiaryViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onSetManyChecked: (ids: readonly string[], value: boolean) => void;
}

export function BestiaryView({
  checked,
  spoilerSafe,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onSetManyChecked,
}: BestiaryViewProps) {
  const [query, setQuery] = useState('');
  const [eraFilter, setEraFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [tagFilter, setTagFilter] = useState<
    'all' | 'missable' | 'non-veldt' | 'bosses' | 'lore' | 'drops' | 'remaining' | 'done'
  >('all');
  const [focusedEntryId, setFocusedEntryId] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(BESTIARY_PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (!highlightId) return;
    if (highlightId === 'missable-bestiary') {
      setEraFilter('all');
      setTagFilter('missable');
      setQuery('');
      setVisibleLimit(BESTIARY_PAGE_SIZE);
      setFocusedEntryId(null);
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }
    if (highlightId === 'non-veldt-bestiary') {
      setEraFilter('all');
      setTagFilter('non-veldt');
      setQuery('');
      setVisibleLimit(BESTIARY_PAGE_SIZE);
      setFocusedEntryId('non-veldt-banner');
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
      return;
    }

    const normalized = highlightId.replace(/^#/, '').padStart(3, '0');
    const matched = BESTIARY.find(
      (entry) =>
        entry.id === highlightId || entry.no === highlightId || entry.no === normalized,
    );
    if (!matched) return;
    const eraEntries = BESTIARY.filter((e) => e.era === matched.era);
    const idxInEra = eraEntries.findIndex((e) => e.id === matched.id);
    setFocusedEntryId(matched.id);
    setEraFilter(matched.era);
    setTagFilter('all');
    setQuery('');
    setVisibleLimit(Math.max(BESTIARY_PAGE_SIZE, idxInEra + 12));
    const timerId = window.setTimeout(() => {
      document.getElementById(matched.id)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 45);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const stats = useMemo(() => {
    const done = BESTIARY.filter((m) => Boolean(checked[m.id])).length;
    const bosses = BESTIARY.filter((m) => m.isBoss);
    const bossesDone = bosses.filter((m) => Boolean(checked[m.id])).length;
    const missables = BESTIARY.filter((m) => m.isMissable);
    const remainingMissables = missables.filter((m) => !checked[m.id]);
    const loreTeachers = BESTIARY.filter((m) => Boolean(m.loreNote));
    return {
      done,
      total: BESTIARY.length,
      percent: Math.round((done / Math.max(BESTIARY.length, 1)) * 100),
      bossesDone,
      bossesTotal: bosses.length,
      missables,
      remainingMissables,
      loreTotal: loreTeachers.length,
    };
  }, [checked]);

  const haystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of BESTIARY) {
      const searchableName = spoilerSafe
        ? entry.name
        : `${entry.name} ${entry.spoilerName ?? ''}`;
      const dropsText = entry.drops
        .map((d) =>
          spoilerSafe
            ? `${d.kind} ${d.item}`
            : `${d.kind} ${d.item} ${d.spoilerItem ?? ''}`,
        )
        .join(' ');
      map.set(
        entry.id,
        `${entry.no} ${searchableName} ${entry.locations} ${entry.weaknesses} ${entry.elementalResistances} ${entry.statusVulnerabilities} ${entry.loreNote ?? ''} ${dropsText} ${entry.missableCutoff ?? ''} ${entry.notes}`.toLowerCase(),
      );
    }
    return map;
  }, [spoilerSafe]);

  const baseFiltered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase().replace(/^#/, '');
    return BESTIARY.filter((entry) => {
      if (eraFilter !== 'all' && entry.era !== eraFilter) return false;
      if (tagFilter === 'missable' && !entry.isMissable) return false;
      if (tagFilter === 'non-veldt' && !entry.isNonVeldtKillOnSight) return false;
      if (tagFilter === 'bosses' && !entry.isBoss) return false;
      if (tagFilter === 'lore' && !entry.loreNote) return false;
      if (tagFilter === 'drops' && entry.drops.length === 0) return false;
      if (!q) return true;
      return haystacks.get(entry.id)?.includes(q) ?? false;
    });
  }, [deferredQuery, eraFilter, tagFilter, haystacks]);

  const filtered = useMemo(() => {
    if (tagFilter === 'remaining') {
      return baseFiltered.filter((entry) => !checked[entry.id]);
    }
    if (tagFilter === 'done') {
      return baseFiltered.filter((entry) => Boolean(checked[entry.id]));
    }
    return baseFiltered;
  }, [baseFiltered, tagFilter, checked]);

  const visibleIds = useMemo(() => filtered.map((e) => e.id), [filtered]);
  const renderedEntries = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit],
  );

  return (
    <div className="space-y-6">
      {/* Header & Progress */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header px-3.5 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                Bestiary Tracker ({BESTIARY.length} Pixel Remaster Entries)
              </h1>
              <p className="mt-1 text-xs text-rose-100 sm:text-sm">
                Complete #001 Guard through{' '}
                {spoilerSafe ? '#346 Final Sovereign' : '#346 Kefka'} — 262 regular +{' '}
                {stats.bossesTotal} bosses · {MISSABLE_BESTIARY_COUNT} one-run missables.
              </p>
            </div>
            <div className="rounded bg-black/30 px-3 py-1.5 text-right font-mono text-xs text-rose-100">
              <div className="text-sm font-bold text-white">
                {stats.done} / {stats.total} ({stats.percent}%)
              </div>
              <div>
                Missables {stats.missables.length - stats.remainingMissables.length}/
                {stats.missables.length} · Bosses {stats.bossesDone}/{stats.bossesTotal}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <progress
            className="ff6-progress"
            value={stats.done}
            max={Math.max(stats.total, 1)}
            aria-label="Bestiary completion"
          />

          {/* PR Shared Bestiary, #238 Coliseum Siegfried & #195 Zone Eater Rules */}
          <div className="ff6-panel-muted flex items-start gap-2.5 p-3 text-xs">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-brass"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">Bestiary Rules in Pixel Remaster:</strong>{' '}
              Bestiary progress is shared <strong className="text-ink">across save files</strong>{' '}
              (346 entries; GBA&apos;s Soul Shrine is absent). Watch these traps:{' '}
              <button
                type="button"
                onClick={() => {
                  setEraFilter('all');
                  setTagFilter('all');
                  setVisibleLimit(BESTIARY_PAGE_SIZE);
                  setQuery('238');
                }}
                className="font-mono font-bold text-brass underline underline-offset-2"
              >
                #238 Coliseum Siegfried
              </button>{' '}
              (wager a <strong className="text-ink">Megalixir</strong> and{' '}
              <strong className="text-ink">win the fight</strong> to log him),{' '}
              <button
                type="button"
                onClick={() => {
                  setEraFilter('all');
                  setTagFilter('all');
                  setVisibleLimit(BESTIARY_PAGE_SIZE);
                  setQuery('195');
                }}
                className="font-mono font-bold text-brass underline underline-offset-2"
              >
                #195 Zone Eater
              </button>{' '}
              (<strong className="text-ink">defeat one first</strong> for the Bestiary, then let a
              second swallow your party),{' '}
              <span className="font-mono font-bold text-ink">#292 Bit</span> (destroy Laser Gun and Missile Bay
              before Air Force), and don’t flee from{' '}
              <span className="font-mono font-bold text-ink">#316 Samurai Soul</span>!
            </p>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong className="text-ink">Pixel Remaster loot:</strong> Drops and successful Steal
            rolls pick the common slot 87.5% of the time or the rare slot 12.5% of the time. An
            empty slot gives no item. A thief’s level compared with the enemy’s affects the chance
            to steal, and Thief&apos;s Bracer doubles that chance without changing the item split.
          </p>

          {/* 4 Non-Veldt Kill-on-Sight Banner */}
          <section
            id="non-veldt-banner"
            aria-label="Four missable enemies you cannot fight on the Veldt"
            className={`ff6-gate-cutoff space-y-2.5 rounded-lg p-3.5 text-xs scroll-mt-36 sm:scroll-mt-24 ${
              focusedEntryId === 'non-veldt-banner' ? 'ff6-target-highlight' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-display text-sm font-bold text-ink">
                <ShieldAlert
                  className="h-4 w-4 shrink-0 text-rose-700 dark:text-rose-300"
                  aria-hidden="true"
                />
                <span>
                  4 Missable Enemies That Never Appear on the Veldt
                </span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEraFilter('all');
                  setTagFilter('non-veldt');
                  setQuery('');
                  setVisibleLimit(BESTIARY_PAGE_SIZE);
                }}
                className="ff6-btn px-2.5 py-1 text-xs"
              >
                Filter These 4
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {NON_VELDT_KILL_ON_SIGHT.map((item) => (
                <div key={item.no} className="ff6-panel flex flex-col gap-1 p-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-xs font-bold text-ink">{item.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEraFilter('all');
                        setTagFilter('all');
                        setVisibleLimit(BESTIARY_PAGE_SIZE);
                        setQuery(item.no);
                      }}
                      className="rounded border border-rose-800/45 bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink hover:bg-rose-500/25 dark:border-amber-300/45"
                    >
                      #{item.no}
                    </button>
                  </div>
                  <p className="font-semibold text-brass">{item.window}</p>
                  <p className="leading-relaxed text-ink-muted">
                    {spoilerSafe
                      ? item.note.replace(/waiting for Shadow at 0:05/gi, 'the escape timer ends')
                      : item.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Unlogged Missables Watch */}
          {stats.remainingMissables.length > 0 && (
            <div className="ff6-gate-pending rounded-md p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-bold text-ink">
                  <AlertTriangle
                    className="h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300"
                    aria-hidden="true"
                  />
                  <span>
                    Missable Enemies Still Needed ({stats.remainingMissables.length}/
                    {stats.missables.length})
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTagFilter('missable');
                    setVisibleLimit(BESTIARY_PAGE_SIZE);
                  }}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  Filter Missables
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stats.remainingMissables.slice(0, 18).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setFocusedEntryId(m.id);
                      setEraFilter('all');
                      setTagFilter('all');
                      setVisibleLimit(BESTIARY_PAGE_SIZE);
                      setQuery(m.no);
                    }}
                    className="min-h-6 rounded border border-amber-700/50 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-ink hover:bg-amber-500/25 dark:border-amber-300/50 dark:text-amber-100"
                  >
                    #{m.no} {resolveSpoilerText(m.name, m.spoilerName, spoilerSafe, false)}
                  </button>
                ))}
                {stats.remainingMissables.length > 18 && (
                  <span className="self-center font-mono text-[11px] text-ink-muted">
                    +{stats.remainingMissables.length - 18} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Search & Filters */}
          <div className="space-y-2.5 border-t ff6-divider pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px] flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleLimit(BESTIARY_PAGE_SIZE);
                  }}
                  placeholder="Search #048, Siegfried, Naude, Intangir, Zone Eater, Ribbon, Celestriad, Force Field..."
                  className="ff6-input pl-9"
                  aria-label="Search 346 Bestiary entries"
                />
              </div>

              <div className="flex flex-wrap gap-1" role="group" aria-label="Filter Bestiary by era">
                {(
                  [
                    ['all', 'All Eras'],
                    [1, spoilerSafe ? 'Act I' : 'World of Balance'],
                    [2, spoilerSafe ? 'Act II' : 'World of Ruin'],
                    [3, spoilerSafe ? 'Final Tower' : "Kefka's Tower"],
                  ] as const
                ).map(([era, lbl]) => (
                  <button
                    key={String(era)}
                    type="button"
                    aria-pressed={eraFilter === era}
                    onClick={() => {
                      setEraFilter(era);
                      setVisibleLimit(BESTIARY_PAGE_SIZE);
                    }}
                    className={`ff6-btn px-2.5 py-1.5 text-xs ${eraFilter === era ? 'ff6-btn-velvet' : ''}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter Bestiary by tag">
                {(
                  [
                    ['all', `All (${BESTIARY.length})`],
                    ['missable', `Missables (${stats.missables.length})`],
                    ['non-veldt', `Non-Veldt (${NON_VELDT_KILL_ON_SIGHT.length})`],
                    ['bosses', `Bosses (${stats.bossesTotal})`],
                    ['lore', `Lore (${stats.loreTotal})`],
                    ['drops', 'Has Drops/Steals'],
                    ['remaining', 'Unlogged'],
                    ['done', 'Logged'],
                  ] as const
                ).map(([tag, lbl]) => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={tagFilter === tag}
                    onClick={() => {
                      setTagFilter(tag);
                      setVisibleLimit(BESTIARY_PAGE_SIZE);
                    }}
                    className={`ff6-btn px-2.5 py-1 text-xs ${
                      tagFilter === tag
                        ? tag === 'missable' || tag === 'non-veldt'
                          ? 'ff6-btn-danger'
                          : 'ff6-btn-primary'
                        : ''
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={visibleIds.length === 0}
                  onClick={() => onSetManyChecked(visibleIds, true)}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  <CheckSquare className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                  <span>Mark Filtered ({visibleIds.length})</span>
                </button>
                <button
                  type="button"
                  disabled={visibleIds.length === 0}
                  onClick={() => onSetManyChecked(visibleIds, false)}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  <Square className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <span>Clear Filtered</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bounded 60/page Monster Grid */}
      {filtered.length === 0 ? (
        <div className="ff6-window p-8 text-center">
          <BookOpen className="mx-auto h-7 w-7 text-ink-muted" aria-hidden="true" />
          <p className="mt-2 font-display text-base font-bold text-ink">
            No Bestiary entries match your filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink-muted">
            <span>
              Showing {renderedEntries.length} of {filtered.length} matching entries
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {renderedEntries.map((entry) => (
              <BestiaryCard
                key={entry.id}
                entry={entry}
                isChecked={Boolean(checked[entry.id])}
                isFocused={focusedEntryId === entry.id}
                spoilerSafe={spoilerSafe}
                onToggle={onToggleChecked}
              />
            ))}
          </div>

          {renderedEntries.length < filtered.length && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + BESTIARY_PAGE_SIZE)}
                className="ff6-btn ff6-btn-primary text-xs"
              >
                Load Next {Math.min(BESTIARY_PAGE_SIZE, filtered.length - renderedEntries.length)}{' '}
                Entries
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filtered.length)}
                className="ff6-btn text-xs"
              >
                Show All {filtered.length} Matching
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
