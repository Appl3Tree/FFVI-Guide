import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  Compass,
  Flame,
  Info,
  Layers,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  ALL_GBA_BONUS_CHECK_IDS,
  DRAGONS_DEN_OVERVIEW,
  DRAGONS_DEN_ROUTE_PHASES,
  DRAGONS_DEN_SUB_AREAS,
  GBA_BONUS_ESPERS,
  GBA_BONUS_MILESTONES,
  GBA_EDITION_COMPARISON,
  GBA_EXCLUSIVE_GEAR,
  SANCTUM_SUPERBOSSES,
  SOUL_SHRINE_GLUTTURNS,
  SOUL_SHRINE_OVERVIEW,
  SOUL_SHRINE_WAVES,
  UPGRADED_DRAGONS,
} from '../../data/gbaBonus';
import type { GbaBonusSubTab, GbaExclusiveGearCategory } from '../../data/gbaBonus';
import {
  clearGbaBonusChecked,
  getGbaBonusStorageKey,
  loadGbaBonusChecked,
  readGbaBonusStorageState,
  saveGbaBonusChecked,
} from '../../lib/gbaBonusStorage';
import { getScrollBehavior } from '../../lib/scroll';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

interface GbaBonusViewProps {
  spoilerSafe: boolean;
  sessionUid?: string | null;
  highlightId?: string | null;
  highlightNonce?: number;
}

const SUB_TAB_ORDER: readonly GbaBonusSubTab[] = [
  'bonus-espers',
  'dragons-den',
  'den-bosses',
  'soul-shrine',
];

const GEAR_CATEGORIES: readonly { id: 'all' | GbaExclusiveGearCategory; label: string }[] = [
  { id: 'all', label: 'All 15 Items' },
  { id: 'weapon', label: 'Weapons (13)' },
  { id: 'hat', label: 'Hat (1)' },
  { id: 'relic', label: 'Relic (1)' },
];

const TALL_SECTION_IDS = new Set<string>([
  'bonus-espers',
  'bonus-espers-overview',
  'dragons-den',
  'dragons-den-unlock',
  'den-bosses',
  'den-bosses-overview',
  'soul-shrine',
  'soul-shrine-overview',
  'soul-shrine-waves',
  'esper-leviathan',
  'esper-gilgamesh',
  'esper-cactuar',
  'esper-diabolos',
  'boss-sanctum-dragon',
  'boss-sanctum-rematch',
]);

function formatAffinityList(list: readonly string[]): string {
  return list.length > 0 ? list.join(', ') : 'None';
}

function formatBestiaryNo(no: string): string {
  return no.startsWith('#') ? no : `#${no}`;
}

function resolveSubTabForAnchor(anchorId: string): GbaBonusSubTab | null {
  if (
    anchorId === 'bonus-espers' ||
    anchorId === 'bonus-espers-overview' ||
    anchorId.startsWith('esper-') ||
    anchorId === 'gb6-check-leviathan' ||
    anchorId === 'gb6-check-gilgamesh' ||
    anchorId === 'gb6-check-cactuar' ||
    anchorId === 'gb6-check-diabolos'
  ) {
    return 'bonus-espers';
  }
  if (
    anchorId === 'dragons-den' ||
    anchorId === 'dragons-den-unlock' ||
    anchorId.startsWith('sub-') ||
    anchorId.startsWith('phase-') ||
    anchorId.startsWith('gear-') ||
    anchorId === 'gb6-check-den-unlock' ||
    anchorId === 'gb6-check-temple-treasure-room'
  ) {
    return 'dragons-den';
  }
  if (
    anchorId === 'den-bosses' ||
    anchorId === 'den-bosses-overview' ||
    anchorId.startsWith('redux-') ||
    anchorId.startsWith('boss-') ||
    anchorId === 'gb6-check-eight-redux-dragons' ||
    anchorId === 'gb6-check-sanctum-dragon' ||
    anchorId === 'gb6-check-sanctum-rematch'
  ) {
    return 'den-bosses';
  }
  if (
    anchorId === 'soul-shrine' ||
    anchorId.startsWith('soul-shrine-') ||
    anchorId.startsWith('glutturn-') ||
    anchorId.startsWith('wave-') ||
    anchorId === 'gb6-check-soul-shrine'
  ) {
    return 'soul-shrine';
  }
  return null;
}

export function GbaBonusView({
  spoilerSafe,
  sessionUid = null,
  highlightId,
  highlightNonce = 0,
}: GbaBonusViewProps) {
  const [subTab, setSubTab] = useState<GbaBonusSubTab>(
    () => (highlightId ? resolveSubTabForAnchor(highlightId) : null) ?? 'bonus-espers',
  );
  const [gearCategory, setGearCategory] = useState<'all' | GbaExclusiveGearCategory>('all');
  const [waveFilter, setWaveFilter] = useState<'all' | number>('all');
  const [confirmReset, setConfirmReset] = useState(false);

  const [bonusChecked, setBonusChecked] = useState<Record<string, boolean>>(() =>
    loadGbaBonusChecked(sessionUid),
  );
  const bonusCheckedRef = useRef<Record<string, boolean>>(bonusChecked);

  // Sync bonus checklist across account switches & sibling tabs
  useEffect(() => {
    const loaded = loadGbaBonusChecked(sessionUid);
    bonusCheckedRef.current = loaded;
    setBonusChecked(loaded);
    setConfirmReset(false);
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    const activeKey = getGbaBonusStorageKey(sessionUid);
    const onStorage = (event: StorageEvent) => {
      if (event.key === activeKey || event.key === null) {
        const synced = loadGbaBonusChecked(sessionUid);
        bonusCheckedRef.current = synced;
        setBonusChecked(synced);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [sessionUid]);

  const subTabRefs = useRef<Record<GbaBonusSubTab, HTMLButtonElement | null>>({
    'bonus-espers': null,
    'dragons-den': null,
    'den-bosses': null,
    'soul-shrine': null,
  });

  const handleSubTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, current: GbaBonusSubTab) => {
    const idx = SUB_TAB_ORDER.indexOf(current);
    if (idx < 0) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % SUB_TAB_ORDER.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + SUB_TAB_ORDER.length) % SUB_TAB_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = SUB_TAB_ORDER.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const nextTab = SUB_TAB_ORDER[nextIdx];
      setSubTab(nextTab);
      subTabRefs.current[nextTab]?.focus();
    }
  };

  useEffect(() => {
    if (!highlightId) return;
    const targetSubTab = resolveSubTabForAnchor(highlightId);
    if (targetSubTab) {
      setSubTab(targetSubTab);
    }
    if (highlightId.startsWith('gear-')) {
      setGearCategory('all');
    }
    if (highlightId.startsWith('soul-shrine-') || highlightId.startsWith('wave-')) {
      setWaveFilter('all');
    }
    const timerId = window.setTimeout(() => {
      const el = document.getElementById(highlightId);
      if (el) {
        el.scrollIntoView({
          behavior: getScrollBehavior(),
          block: TALL_SECTION_IDS.has(highlightId) ? 'start' : 'center',
        });
      }
    }, 60);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const toggleBonusMilestone = (id: string) => {
    setConfirmReset(false);
    const snapshot = readGbaBonusStorageState(sessionUid);
    const base = snapshot.readable ? snapshot.checked : bonusCheckedRef.current;
    const next: Record<string, boolean> = { ...base };
    if (next[id]) {
      delete next[id];
    } else {
      next[id] = true;
    }
    const saved = saveGbaBonusChecked(next, sessionUid);
    bonusCheckedRef.current = saved;
    setBonusChecked(saved);
  };

  const handleResetBonusTracker = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearGbaBonusChecked(sessionUid);
    bonusCheckedRef.current = {};
    setBonusChecked({});
    setConfirmReset(false);
  };

  const completedCount = useMemo(
    () => ALL_GBA_BONUS_CHECK_IDS.filter((id) => Boolean(bonusChecked[id])).length,
    [bonusChecked],
  );

  const milestonesByTab = useMemo(() => {
    const grouped: Record<GbaBonusSubTab, typeof GBA_BONUS_MILESTONES[number][]> = {
      'bonus-espers': [],
      'dragons-den': [],
      'den-bosses': [],
      'soul-shrine': [],
    };
    for (const m of GBA_BONUS_MILESTONES) {
      grouped[m.subTab].push(m);
    }
    return grouped;
  }, []);

  const filteredGear = useMemo(() => {
    if (gearCategory === 'all') return GBA_EXCLUSIVE_GEAR;
    return GBA_EXCLUSIVE_GEAR.filter((g) => g.category === gearCategory);
  }, [gearCategory]);

  const filteredWaves = useMemo(() => {
    if (waveFilter === 'all') return SOUL_SHRINE_WAVES;
    return SOUL_SHRINE_WAVES.filter((w) => w.waveNumber === waveFilter);
  }, [waveFilter]);

  const renderMilestoneChecklist = (tabId: GbaBonusSubTab, heading: string) => {
    const items = milestonesByTab[tabId];
    return (
      <section className="ff6-window overflow-hidden" aria-label={heading}>
        <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <h2 className="font-display text-sm font-bold text-white sm:text-base">{heading}</h2>
          <span className="font-mono text-xs text-amber-100">
            {items.filter((m) => Boolean(bonusChecked[m.id])).length}/{items.length} local checks
          </span>
        </div>
        <div className="space-y-2 p-3 sm:p-4">
          {items.map((m) => {
            const isChecked = Boolean(bonusChecked[m.id]);
            return (
              <div key={m.id} id={m.id} className="scroll-mt-24">
                <CheckBoxRow
                  id={`cb-${m.id}`}
                  checked={isChecked}
                  onToggle={() => toggleBonusMilestone(m.id)}
                  compact
                  className={highlightId === m.id ? 'ff6-target-highlight' : ''}
                  label={
                    <SpoilerText
                      safeText={m.title}
                      spoilerText={m.spoilerTitle}
                      spoilerSafe={spoilerSafe}
                    />
                  }
                  subtitle={
                    <SpoilerText
                      safeText={m.detail}
                      spoilerText={m.spoilerDetail}
                      spoilerSafe={spoilerSafe}
                    />
                  }
                />
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* Edition Isolation Banner & Header */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header flex flex-col gap-4 px-4 py-4 sm:px-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ff6-pill recovery-gba">GBA Advance Only</span>
              <span className="rounded border border-amber-300/40 bg-rose-950/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-100">
                NOT in Pixel Remaster · Optional Reference
              </span>
            </div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              GBA Advance Bonus Postgame Guide
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-amber-100/95 sm:text-sm">
              Complete bonus guide for <strong>Final Fantasy VI Advance (GBA)</strong> and the
              discontinued 2014/2015 Mobile &amp; Old Steam release: all{' '}
              <strong>4 extra Espers</strong> (Leviathan, Gilgamesh, Cactuar, Diabolos), the
              3-party <strong>Dragons&apos; Den</strong> (15 rooms, 15 exclusive items, 8 upgraded
              Dragons &amp; 2 bonus superbosses), and the 128-battle <strong>Soul Shrine</strong>.
              Playing Pixel Remaster? You can skip this page completely.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1 lg:items-end lg:text-right">
            <span className="font-mono text-xs font-bold text-amber-200">
              Local Bonus Tracker: {completedCount} / {ALL_GBA_BONUS_CHECK_IDS.length} Milestones
            </span>
            <span className="text-[11px] text-amber-100/85">
              Saved on this device only · Separate from your 610 Pixel Remaster save
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetBonusTracker}
                className="ff6-rail-btn mt-1 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{confirmReset ? 'Click again to clear' : 'Reset Bonus Tracker'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Plain-English Pixel Remaster Safety Callout */}
          <div className="ff6-panel flex items-start gap-2.5 p-3.5 text-xs">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
            <p className="leading-relaxed text-ink-secondary">
              <strong className="text-ink">Zero impact on Pixel Remaster 100%:</strong> Pixel
              Remaster follows the original 1994 SNES release (27 Espers, 346 Bestiary entries) and
              does <strong>not</strong> include the 4 extra Espers, Dragons&apos; Den, its 15
              exclusive items (14 ultimates + Excalipoor), or the Soul Shrine. Checking boxes here
              never changes your 610 Pixel
              Remaster checklist or cloud save.
            </p>
          </div>

          {/* 4-Row Edition Table */}
          <div className="overflow-x-auto rounded-lg border ff6-divider">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="ff6-panel-muted border-b ff6-divider text-[11px] font-semibold text-ink">
                  <th className="px-3 py-2.5">Edition</th>
                  <th className="px-3 py-2.5">Espers</th>
                  <th className="px-3 py-2.5">Dragons&apos; Den &amp; Soul Shrine</th>
                  <th className="px-3 py-2.5">Evade Bug Fixed</th>
                  <th className="px-3 py-2.5">Bushido Menu</th>
                  <th className="px-3 py-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y ff6-divider">
                {GBA_EDITION_COMPARISON.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-ink">{row.edition}</div>
                      <div className="font-mono text-[10px] text-ink-muted">
                        {row.releaseWindow}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-brass">{row.esperCount}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.hasDragonsDen && row.hasSoulShrine
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.hasDragonsDen && row.hasSoulShrine ? 'Included' : 'Not Included'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      <span
                        className={
                          row.evadeBugFixed
                            ? 'font-semibold text-emerald-700 dark:text-emerald-300'
                            : 'text-ink-muted'
                        }
                      >
                        {row.evadeBugFixed ? 'Yes' : 'No (SNES bug)'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-ink-secondary">
                      {row.cyanBushidoMenuSelect ? 'Menu Select' : 'Wait Bar'}
                    </td>
                    <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                      {row.summary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4 Calm WAI-ARIA Sub-Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 border-t ff6-divider pt-3"
            role="tablist"
            aria-label="GBA Advance bonus postgame guide sections"
          >
            <button
              ref={(el) => {
                subTabRefs.current['bonus-espers'] = el;
              }}
              id="ff6-gb-tab-bonus-espers"
              type="button"
              role="tab"
              aria-selected={subTab === 'bonus-espers'}
              aria-controls="bonus-espers"
              tabIndex={subTab === 'bonus-espers' ? 0 : -1}
              onClick={() => setSubTab('bonus-espers')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'bonus-espers')}
              className={`ff6-btn px-3 py-1.5 text-xs ${
                subTab === 'bonus-espers' ? 'ff6-btn-velvet' : ''
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>4 Bonus Espers (31 Total)</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current['dragons-den'] = el;
              }}
              id="ff6-gb-tab-dragons-den"
              type="button"
              role="tab"
              aria-selected={subTab === 'dragons-den'}
              aria-controls="dragons-den"
              tabIndex={subTab === 'dragons-den' ? 0 : -1}
              onClick={() => setSubTab('dragons-den')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'dragons-den')}
              className={`ff6-btn px-3 py-1.5 text-xs ${
                subTab === 'dragons-den' ? 'ff6-btn-velvet' : ''
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dragons&apos; Den (3-Party Route &amp; 15 Items)</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current['den-bosses'] = el;
              }}
              id="ff6-gb-tab-den-bosses"
              type="button"
              role="tab"
              aria-selected={subTab === 'den-bosses'}
              aria-controls="den-bosses"
              tabIndex={subTab === 'den-bosses' ? 0 : -1}
              onClick={() => setSubTab('den-bosses')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'den-bosses')}
              className={`ff6-btn px-3 py-1.5 text-xs ${
                subTab === 'den-bosses' ? 'ff6-btn-velvet' : ''
              }`}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>8 Upgraded Dragons &amp; 2 Superbosses</span>
            </button>

            <button
              ref={(el) => {
                subTabRefs.current['soul-shrine'] = el;
              }}
              id="ff6-gb-tab-soul-shrine"
              type="button"
              role="tab"
              aria-selected={subTab === 'soul-shrine'}
              aria-controls="soul-shrine"
              tabIndex={subTab === 'soul-shrine' ? 0 : -1}
              onClick={() => setSubTab('soul-shrine')}
              onKeyDown={(e) => handleSubTabKeyDown(e, 'soul-shrine')}
              className={`ff6-btn px-3 py-1.5 text-xs ${
                subTab === 'soul-shrine' ? 'ff6-btn-velvet' : ''
              }`}
            >
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Soul Shrine (128 Battles &amp; 4 Glutturns)</span>
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SUB-TAB 1: ALL 4 GBA ADVANCE BONUS ESPERS                             */}
      {/* ===================================================================== */}
      {subTab === 'bonus-espers' && (
        <div
          id="bonus-espers"
          role="tabpanel"
          aria-labelledby="ff6-gb-tab-bonus-espers"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist('bonus-espers', 'Bonus Esper Milestones (Local Only)')}

          <section
            id="bonus-espers-overview"
            className={`space-y-5 scroll-mt-24 ${
              highlightId === 'bonus-espers-overview' ? 'ff6-target-highlight rounded-lg' : ''
            }`}
            aria-label="All 4 GBA Advance Bonus Espers"
          >
            {GBA_BONUS_ESPERS.map((esper) => {
              const unlockSteps =
                !spoilerSafe && esper.spoilerUnlockSteps
                  ? esper.spoilerUnlockSteps
                  : esper.unlockSteps;
              return (
                <article
                  key={esper.id}
                  id={esper.id}
                  className={`ff6-window overflow-hidden scroll-mt-24 ${
                    highlightId === esper.id ? 'ff6-target-highlight' : ''
                  }`}
                >
                  <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Sparkles className="h-4 w-4 text-amber-200" aria-hidden="true" />
                      <h2 className="font-display text-base font-bold text-white">
                        {esper.name} — {esper.questName}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-amber-200">
                      Bonus: {esper.levelUpBonus} · {esper.mpCost} MP
                    </span>
                  </div>

                  <div className="space-y-3.5 p-4 text-xs sm:p-5">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="ff6-panel space-y-1.5 p-3.5">
                        <h3 className="font-display text-sm font-bold text-ink">
                          How to Unlock
                        </h3>
                        <p className="text-ink-secondary">
                          <strong className="text-ink">Location:</strong>{' '}
                          <SpoilerText
                            safeText={esper.unlockLocation}
                            spoilerText={esper.spoilerUnlockLocation}
                            spoilerSafe={spoilerSafe}
                          />
                        </p>
                        <ol className="list-decimal space-y-1 pl-4 text-ink-secondary">
                          {unlockSteps.map((st, idx) => (
                            <li key={`${esper.id}-u-${idx}`} className="leading-relaxed">
                              {st}
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="ff6-panel space-y-1.5 p-3.5">
                        <h3 className="font-display text-sm font-bold text-ink">
                          Magicite Spells &amp; Summon
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {esper.spells.map((sp) => (
                            <span key={sp.name} className="ff6-pill recovery-gba">
                              {sp.name} {sp.rate}
                            </span>
                          ))}
                        </div>
                        <p className="leading-relaxed text-ink-secondary">
                          <strong className="text-ink">Level-Up Bonus:</strong>{' '}
                          {esper.levelUpBonus}
                        </p>
                        <p className="leading-relaxed text-ink-secondary">
                          <strong className="text-ink">
                            Summon — {esper.summonName} ({esper.mpCost} MP):
                          </strong>{' '}
                          {esper.summonEffect}
                        </p>
                        {esper.extraTip && (
                          <p className="text-[11px] font-medium text-brass">
                            Tip:{' '}
                            <SpoilerText
                              safeText={esper.extraTip}
                              spoilerText={esper.spoilerExtraTip}
                              spoilerSafe={spoilerSafe}
                            />
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Boss Fight Summary */}
                    <div className="ff6-panel-muted space-y-1.5 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-semibold text-ink">
                          Guardian Boss:{' '}
                          <SpoilerText
                            safeText={esper.bossName}
                            spoilerText={esper.spoilerBossName}
                            spoilerSafe={spoilerSafe}
                          />
                        </h3>
                        <span className="font-mono text-[11px] font-semibold text-brass">
                          Lv. {esper.bossLevel} · {esper.bossHp} HP · {esper.bossMp} MP
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-ink-muted">
                        Weak: {formatAffinityList(esper.bossWeaknesses)} · Absorb:{' '}
                        {formatAffinityList(esper.bossAbsorbs)} · Immunities:{' '}
                        {formatAffinityList(esper.bossImmunities)}
                        {esper.bossStatsNote ? ` · ${esper.bossStatsNote}` : ''}
                      </p>
                      {(esper.bossSteal || esper.bossDrop) && (
                        <p className="font-mono text-[11px] text-ink-secondary">
                          {esper.bossSteal ? `Steal: ${esper.bossSteal}` : ''}
                          {esper.bossSteal && esper.bossDrop ? ' · ' : ''}
                          {esper.bossDrop ? `Drop: ${esper.bossDrop}` : ''}
                        </p>
                      )}
                      <p className="leading-relaxed text-ink-secondary">
                        <SpoilerText
                          safeText={esper.bossTactics}
                          spoilerText={esper.spoilerBossTactics}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: DRAGONS' DEN (3-PARTY ROUTE, 15 ROOMS & 15 EXCLUSIVE ITEMS)*/}
      {/* ===================================================================== */}
      {subTab === 'dragons-den' && (
        <div
          id="dragons-den"
          role="tabpanel"
          aria-labelledby="ff6-gb-tab-dragons-den"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist('dragons-den', "Dragons' Den Progress Milestones (Local Only)")}

          {/* Unlock & Dungeon Rules */}
          <section
            id="dragons-den-unlock"
            className={`ff6-window overflow-hidden scroll-mt-24 ${
              highlightId === 'dragons-den-unlock' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="Dragons Den unlock and rules"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Dragons&apos; Den — Unlock, Location &amp; Rules
                </h2>
              </div>
              <span className="ff6-pill recovery-gba">No Clear Save Needed</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff6-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Unlock &amp; Exact Island Location
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <SpoilerText
                      safeText={DRAGONS_DEN_OVERVIEW.unlockSummary}
                      spoilerText={DRAGONS_DEN_OVERVIEW.spoilerUnlockSummary}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Key Item:</strong> {DRAGONS_DEN_OVERVIEW.keyItem}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Location:</strong> {DRAGONS_DEN_OVERVIEW.location}
                  </p>
                </div>

                <div className="ff6-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    3-Party Rules &amp; Final Switch Warning
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Format:</strong> {DRAGONS_DEN_OVERVIEW.partyFormat}
                  </p>
                  <ul className="list-disc space-y-1 pl-4 text-ink-secondary">
                    {DRAGONS_DEN_OVERVIEW.rules.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <p className="font-semibold text-brass">
                    <SpoilerText
                      safeText={DRAGONS_DEN_OVERVIEW.finalSwitchRule}
                      spoilerText={DRAGONS_DEN_OVERVIEW.spoilerFinalSwitchRule}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 5-Phase 3-Party Switch Coordination Route */}
          <section className="ff6-window overflow-hidden" aria-label="3-party switch coordination walkthrough">
            <div className="ff6-window-header px-4 py-3.5 sm:px-5">
              <h2 className="font-display text-base font-bold text-white">
                Step-by-Step 3-Party Switch Route (5 Phases)
              </h2>
            </div>
            <div className="divide-y ff6-divider p-4 text-xs sm:p-5">
              {DRAGONS_DEN_ROUTE_PHASES.map((phase) => {
                const steps =
                  !spoilerSafe && phase.spoilerSteps ? phase.spoilerSteps : phase.steps;
                return (
                  <article
                    key={phase.id}
                    id={phase.id}
                    className={`space-y-2 py-4 first:pt-0 last:pb-0 scroll-mt-24 ${
                      highlightId === phase.id ? 'ff6-target-highlight rounded px-2' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ff6-pill recovery-gba">Phase {phase.phaseNumber}</span>
                        <h3 className="font-display text-sm font-bold text-ink">
                          <SpoilerText
                            safeText={phase.title}
                            spoilerText={phase.spoilerTitle}
                            spoilerSafe={spoilerSafe}
                          />
                        </h3>
                      </div>
                      {phase.dragonsCleared.length > 0 && (
                        <span className="font-mono text-[11px] text-brass">
                          Dragons: {phase.dragonsCleared.join(' · ')}
                        </span>
                      )}
                    </div>
                    <ol className="list-decimal space-y-1 pl-4 text-ink-secondary">
                      {steps.map((st, idx) => (
                        <li key={`${phase.id}-s-${idx}`} className="leading-relaxed">
                          {st}
                        </li>
                      ))}
                    </ol>
                    {phase.puzzleCallout && (
                      <div className="ff6-panel-muted p-2.5 leading-relaxed text-ink-secondary">
                        <strong className="text-ink">Key Puzzle:</strong>{' '}
                        <SpoilerText
                          safeText={phase.puzzleCallout}
                          spoilerText={phase.spoilerPuzzleCallout}
                          spoilerSafe={spoilerSafe}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* All 15 Named GBA Sub-Areas */}
          <section className="ff6-window overflow-hidden" aria-label="All 15 Dragons Den sub-areas">
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All {DRAGONS_DEN_SUB_AREAS.length} Named GBA Map Rooms
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-100">Chests, Hubs &amp; Bosses</span>
            </div>
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                <thead>
                  <tr className="ff6-panel-muted border-b ff6-divider text-[11px] font-semibold text-ink">
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Room</th>
                    <th className="px-3 py-2">Features &amp; Puzzles</th>
                    <th className="px-3 py-2">Key Loot / Bosses</th>
                  </tr>
                </thead>
                <tbody className="divide-y ff6-divider">
                  {DRAGONS_DEN_SUB_AREAS.map((area) => {
                    const bosses =
                      !spoilerSafe && area.spoilerBossesPresent
                        ? area.spoilerBossesPresent
                        : area.bossesPresent;
                    return (
                      <tr
                        key={area.id}
                        id={area.id}
                        className={`align-top scroll-mt-24 ${
                          highlightId === area.id ? 'ff6-target-highlight' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-mono font-bold text-brass">{area.order}</td>
                        <td className="px-3 py-2">
                          <div className="font-semibold text-ink">
                            <SpoilerText
                              safeText={area.name}
                              spoilerText={area.spoilerName}
                              spoilerSafe={spoilerSafe}
                            />
                          </div>
                          {area.isSafeHub && (
                            <span className="ff6-pill recovery-revisitable mt-1">Save Hub</span>
                          )}
                          {area.isOptional && (
                            <span className="ff6-pill recovery-gba mt-1">Optional</span>
                          )}
                        </td>
                        <td className="px-3 py-2 leading-relaxed text-ink-secondary">
                          <SpoilerText
                            safeText={area.notableFeatures}
                            spoilerText={area.spoilerNotableFeatures}
                            spoilerSafe={spoilerSafe}
                          />
                        </td>
                        <td className="px-3 py-2 space-y-1 text-ink-secondary">
                          {area.notableLoot.length > 0 && (
                            <div>
                              <strong className="text-ink">Loot:</strong>{' '}
                              {area.notableLoot.join(', ')}
                            </div>
                          )}
                          {bosses.length > 0 && (
                            <div className="text-brass">
                              <strong>Bosses:</strong> {bosses.join(', ')}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* All 15 Advance-Exclusive Gear Items */}
          <section className="ff6-window overflow-hidden" aria-label="15 Advance-exclusive ultimate items">
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All {GBA_EXCLUSIVE_GEAR.length} Advance-Exclusive Items (14 Ultimates +
                  Excalipoor)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="ff6-gb-gear-cat" className="text-xs font-semibold text-amber-100">
                  Filter:
                </label>
                <select
                  id="ff6-gb-gear-cat"
                  value={gearCategory}
                  onChange={(e) =>
                    setGearCategory(e.target.value as 'all' | GbaExclusiveGearCategory)
                  }
                  className="ff6-select py-1 text-xs"
                >
                  {GEAR_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                <thead>
                  <tr className="ff6-panel-muted border-b ff6-divider text-[11px] font-semibold text-ink">
                    <th className="px-3 py-2">Item &amp; Hero</th>
                    <th className="px-3 py-2">Stats</th>
                    <th className="px-3 py-2">Special Effects</th>
                    <th className="px-3 py-2">Source &amp; Coliseum Swap</th>
                  </tr>
                </thead>
                <tbody className="divide-y ff6-divider">
                  {filteredGear.map((item) => (
                    <tr
                      key={item.id}
                      id={item.id}
                      className={`align-top scroll-mt-24 ${
                        highlightId === item.id ? 'ff6-target-highlight' : ''
                      }`}
                    >
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-ink">{item.name}</div>
                        <div className="text-[11px] text-brass">
                          {item.itemType} ·{' '}
                          <SpoilerText
                            safeText={item.wearer}
                            spoilerText={item.spoilerWearer}
                            spoilerSafe={spoilerSafe}
                          />
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px]">
                        <div className="font-bold text-ink">{item.primaryStat}</div>
                        <div className="text-ink-muted">{item.statBonuses}</div>
                      </td>
                      <td className="px-3 py-2.5 leading-relaxed text-ink-secondary">
                        <p>{item.specialEffects}</p>
                        {item.caveat && (
                          <p className="mt-1 text-[11px] italic text-ink-muted">{item.caveat}</p>
                        )}
                      </td>
                      <td className="px-3 py-2.5 space-y-1 text-ink-secondary">
                        <div>
                          <strong className="text-ink">Source:</strong> {item.source}
                        </div>
                        <div className="text-[11px] text-ink-muted">
                          <strong>Coliseum:</strong> {item.coliseumSwap}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: ALL 8 UPGRADED DRAGONS & 2 SANCTUM SUPERBOSSES             */}
      {/* ===================================================================== */}
      {subTab === 'den-bosses' && (
        <div
          id="den-bosses"
          role="tabpanel"
          aria-labelledby="ff6-gb-tab-den-bosses"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist('den-bosses', "Dragons' Den Boss Milestones (Local Only)")}

          {/* All 8 Upgraded Dragons */}
          <section
            id="den-bosses-overview"
            className={`ff6-window overflow-hidden scroll-mt-24 ${
              highlightId === 'den-bosses-overview' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="All 8 Upgraded Dragons"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All 8 Upgraded Dragons (Lv. 97 · Unique GBA Gimmicks)
                </h2>
              </div>
              <span className="font-mono text-xs text-amber-100">
                0 Gil · 0 Magic AP · Guaranteed Ultimate Weapon
              </span>
            </div>

            <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
              {UPGRADED_DRAGONS.map((dragon) => (
                <article
                  key={dragon.id}
                  id={dragon.id}
                  className={`ff6-panel flex flex-col gap-2 p-3.5 text-xs scroll-mt-24 ${
                    highlightId === dragon.id ? 'ff6-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="ff6-pill recovery-gba">Dragon #{dragon.order}</span>
                      <h3 className="mt-1 font-display text-sm font-bold text-ink">
                        {dragon.name}
                      </h3>
                      <p className="text-[11px] text-ink-muted">{dragon.location}</p>
                    </div>
                    <div className="text-right font-mono text-[11px]">
                      <div className="font-bold text-brass">{dragon.hp} HP</div>
                      <div className="text-ink-muted">{dragon.mp} MP</div>
                    </div>
                  </div>

                  <p className="font-mono text-[11px] text-ink-muted">
                    Weak: {formatAffinityList(dragon.weaknesses)} · Absorb:{' '}
                    {formatAffinityList(dragon.absorbs)}
                    {dragon.mpKillable ? ' · Dies at 0 MP' : ''}
                  </p>

                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Gimmick:</strong> {dragon.gimmick}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">How to Win:</strong>{' '}
                    <SpoilerText
                      safeText={dragon.winningTactic}
                      spoilerText={dragon.spoilerWinningTactic}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>

                  <div className="ff6-panel-muted mt-auto rounded px-2.5 py-2">
                    <span className="font-semibold text-ink">
                      Reward: {dragon.guaranteedReward}
                    </span>{' '}
                    <span className="text-brass">
                      (
                      <SpoilerText
                        safeText={dragon.rewardWearer}
                        spoilerText={dragon.spoilerRewardWearer}
                        spoilerSafe={spoilerSafe}
                      />
                      )
                    </span>
                  </div>
                  {dragon.statCaveat && (
                    <p className="text-[11px] italic text-ink-muted">{dragon.statCaveat}</p>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 2 Sanctum Superbosses (#383 Kaiser Dragon & #384 Omega Weapon) */}
          <div className="space-y-5">
            {SANCTUM_SUPERBOSSES.map((boss) => (
              <section
                key={boss.id}
                id={boss.id}
                className={`ff6-window overflow-hidden scroll-mt-24 ${
                  highlightId === boss.id ? 'ff6-target-highlight' : ''
                }`}
                aria-label={`${boss.name} superboss guide`}
              >
                <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Swords className="h-4 w-4 text-amber-200" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-white">
                      {formatBestiaryNo(boss.bestiaryNo)}{' '}
                      <SpoilerText
                        safeText={boss.name}
                        spoilerText={boss.spoilerName}
                        spoilerSafe={spoilerSafe}
                      />
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-amber-200">
                    Lv. {boss.level} · {boss.lives} Lives ({boss.effectiveHp} Total HP)
                  </span>
                </div>

                <div className="space-y-4 p-4 text-xs sm:p-5">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="ff6-panel space-y-1 p-3">
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Location:</strong>{' '}
                        <SpoilerText
                          safeText={boss.location}
                          spoilerText={boss.spoilerLocation}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                      <p className="text-ink-secondary">
                        <strong className="text-ink">Unlock:</strong>{' '}
                        <SpoilerText
                          safeText={boss.unlockTrigger}
                          spoilerText={boss.spoilerUnlockTrigger}
                          spoilerSafe={spoilerSafe}
                        />
                      </p>
                    </div>
                    <div className="ff6-panel space-y-1 p-3 font-mono text-[11px]">
                      <div className="text-ink">
                        {boss.hpPerLife} HP × {boss.lives} · {boss.mp} MP
                        {boss.mpKillable ? ' (MP-Killable)' : ''}
                      </div>
                      <div className="text-ink-muted">{boss.statsLine}</div>
                      <div className="text-brass">
                        Steal: {boss.steal} · Drop: {boss.drop}
                      </div>
                      {boss.dropCaveat && (
                        <div className="font-sans text-[11px] italic text-ink-muted">
                          {boss.dropCaveat}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="ff6-panel-muted p-3 leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Opening &amp; Cycle:</strong>{' '}
                    {boss.openingAndCycle}
                  </p>

                  {/* 9 Barrier Change States (Kaiser Dragon) */}
                  {boss.barrierStates && boss.barrierStates.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="font-display text-sm font-bold text-ink">
                        All {boss.barrierStates.length} Barrier Change States (Lives 1–4)
                      </h3>
                      <div className="overflow-x-auto rounded-lg border ff6-divider">
                        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                          <thead>
                            <tr className="ff6-panel-muted border-b ff6-divider text-[11px] font-semibold text-ink">
                              <th className="px-3 py-2">Weakness</th>
                              <th className="px-3 py-2">Attacks</th>
                              <th className="px-3 py-2">Counter</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y ff6-divider">
                            {boss.barrierStates.map((st) => (
                              <tr key={st.weakness} className="align-top">
                                <td className="px-3 py-2 font-semibold text-brass">
                                  {st.weakness}
                                </td>
                                <td className="px-3 py-2 leading-relaxed text-ink-secondary">
                                  {st.attacks}
                                </td>
                                <td className="px-3 py-2 leading-relaxed text-ink-secondary">
                                  {st.counter}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Life / Phase Cards */}
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {boss.phases.map((ph) => (
                      <div key={ph.label} className="ff6-panel space-y-1 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-semibold text-ink">{ph.label}</h3>
                          <span className="font-mono text-[11px] text-brass">{ph.hp}</span>
                        </div>
                        {ph.signatureMove && (
                          <p className="text-[11px] font-semibold text-brass">
                            Signature: {ph.signatureMove}
                          </p>
                        )}
                        <p className="leading-relaxed text-ink-secondary">
                          <SpoilerText
                            safeText={ph.behavior}
                            spoilerText={ph.spoilerBehavior}
                            spoilerSafe={spoilerSafe}
                          />
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          <strong>Counter:</strong>{' '}
                          <SpoilerText
                            safeText={ph.counter}
                            spoilerText={ph.spoilerCounter}
                            spoilerSafe={spoilerSafe}
                          />
                        </p>
                        {ph.phaseEndCounter && (
                          <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
                            Phase End: {ph.phaseEndCounter}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {boss.deathCounter && (
                    <div className="ff6-cutoff-banner rounded p-3 leading-relaxed">
                      <strong>Death Counter Warning:</strong> {boss.deathCounter}
                    </div>
                  )}

                  <div className="ff6-panel-muted space-y-1.5 p-3.5">
                    <h3 className="font-display text-sm font-bold text-ink">
                      Reliable Winning Setup &amp; Rewards
                    </h3>
                    <ul className="list-disc space-y-1 pl-4 text-ink-secondary">
                      {boss.winningSetup.map((line) => (
                        <li key={line} className="leading-relaxed">
                          {line}
                        </li>
                      ))}
                    </ul>
                    <p className="pt-1 font-semibold text-ink">
                      Reward:{' '}
                      <SpoilerText
                        safeText={boss.rewardSummary}
                        spoilerText={boss.spoilerRewardSummary}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: SOUL SHRINE (128 BATTLES, 10 WAVES & 4 GLUTTURNS)          */}
      {/* ===================================================================== */}
      {subTab === 'soul-shrine' && (
        <div
          id="soul-shrine"
          role="tabpanel"
          aria-labelledby="ff6-gb-tab-soul-shrine"
          className="space-y-6 scroll-mt-24"
        >
          {renderMilestoneChecklist('soul-shrine', 'Soul Shrine Milestone (Local Only)')}

          {/* Overview & Master's Crown */}
          <section
            id="soul-shrine-overview"
            className={`ff6-window overflow-hidden scroll-mt-24 ${
              highlightId === 'soul-shrine-overview' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="Soul Shrine overview and rules"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  Soul Shrine — {SOUL_SHRINE_OVERVIEW.totalBattles}-Battle Gauntlet (
                  {SOUL_SHRINE_OVERVIEW.totalWaves} Waves)
                </h2>
              </div>
              <span className="ff6-pill recovery-gba">Island West of Mobliz</span>
            </div>

            <div className="space-y-4 p-4 text-xs sm:p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="ff6-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">Unlock &amp; Location</h3>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Location:</strong> {SOUL_SHRINE_OVERVIEW.location}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Unlock:</strong>{' '}
                    <SpoilerText
                      safeText={SOUL_SHRINE_OVERVIEW.unlockCondition}
                      spoilerText={SOUL_SHRINE_OVERVIEW.spoilerUnlockCondition}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                  <p className="text-[11px] italic text-ink-muted">
                    {SOUL_SHRINE_OVERVIEW.unlockSourceNote}
                  </p>
                </div>

                <div className="ff6-panel space-y-1.5 p-3.5">
                  <h3 className="font-display text-sm font-bold text-ink">
                    Completion Trophy: {SOUL_SHRINE_OVERVIEW.completionRewardName}
                  </h3>
                  <p className="leading-relaxed text-ink-secondary">
                    {SOUL_SHRINE_OVERVIEW.completionRewardDetail}
                  </p>
                  <p className="leading-relaxed text-ink-secondary">
                    <strong className="text-ink">Drops, Steals &amp; Bestiary:</strong>{' '}
                    {SOUL_SHRINE_OVERVIEW.rewardRules}
                  </p>
                </div>
              </div>

              <div className="ff6-panel-muted space-y-1 p-3.5">
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">
                    Break Room ({SOUL_SHRINE_OVERVIEW.interWaveBreaks} Inter-Wave Breaks):
                  </strong>{' '}
                  {SOUL_SHRINE_OVERVIEW.breakRoomRules}
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  <strong className="text-ink">Preparation:</strong>{' '}
                  {SOUL_SHRINE_OVERVIEW.preparationTip}
                </p>
              </div>
            </div>
          </section>

          {/* All 4 Glutturns */}
          <section className="ff6-window overflow-hidden" aria-label="All 4 Soul Shrine Glutturns">
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
              <h2 className="font-display text-base font-bold text-white">
                All 4 Glutturns (Rare Relic Steals · No Bestiary Entries)
              </h2>
              <span className="font-mono text-xs text-amber-100">
                Green · Blue · Yellow · Red (Pink)
              </span>
            </div>
            <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
              {SOUL_SHRINE_GLUTTURNS.map((gl) => (
                <article
                  key={gl.id}
                  id={gl.id}
                  className={`ff6-panel space-y-1.5 p-3.5 text-xs scroll-mt-24 ${
                    highlightId === gl.id ? 'ff6-target-highlight' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-ink">
                      {gl.color}
                      {gl.alternateColorName ? ` (${gl.alternateColorName})` : ''}
                    </h3>
                    <span className="ff6-pill recovery-gba">Steal: {gl.rareSteal}</span>
                  </div>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">Asks For:</strong> {gl.askedItem}
                  </p>
                  <p className="text-ink-secondary">
                    <strong className="text-ink">If Refused:</strong> {gl.refusalAttacks} ·{' '}
                    <strong className="text-ink">Farewell:</strong> {gl.farewellAttack}
                  </p>
                  <p className="leading-relaxed text-ink-muted">{gl.tactic}</p>
                </article>
              ))}
            </div>
          </section>

          {/* All 10 Uneven Waves (Battles 1-128) */}
          <section
            id="soul-shrine-waves"
            className={`ff6-window overflow-hidden scroll-mt-24 ${
              highlightId === 'soul-shrine-waves' ? 'ff6-target-highlight' : ''
            }`}
            aria-label="All 10 Soul Shrine waves"
          >
            <div className="ff6-window-header flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4 text-amber-200" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-white">
                  All 10 Soul Shrine Waves (Battles 1–128)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="ff6-gb-wave-filter" className="text-xs font-semibold text-amber-100">
                  Wave:
                </label>
                <select
                  id="ff6-gb-wave-filter"
                  value={waveFilter === 'all' ? 'all' : String(waveFilter)}
                  onChange={(e) =>
                    setWaveFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="ff6-select py-1 text-xs"
                >
                  <option value="all">All 10 Waves (128 Battles)</option>
                  {SOUL_SHRINE_WAVES.map((w) => (
                    <option key={w.id} value={String(w.waveNumber)}>
                      Wave {w.waveNumber} (Battles {w.startBattle}–{w.endBattle})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="divide-y ff6-divider p-4 text-xs sm:p-5">
              {filteredWaves.map((wave) => {
                const highlights =
                  !spoilerSafe && wave.spoilerHighlights ? wave.spoilerHighlights : wave.highlights;
                return (
                  <article
                    key={wave.id}
                    id={wave.id}
                    className={`space-y-2 py-3.5 first:pt-0 last:pb-0 scroll-mt-24 ${
                      highlightId === wave.id ? 'ff6-target-highlight rounded px-2' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ff6-pill recovery-gba">Wave {wave.waveNumber}</span>
                        <span className="font-display text-sm font-bold text-ink">
                          Battles {wave.startBattle}–{wave.endBattle} ({wave.battleCount} fights)
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {wave.breakAfter ? 'Ghost-Room Break After Wave' : 'Final Wave — Trophy'}
                      </span>
                    </div>
                    <p className="leading-relaxed text-ink-secondary">
                      <SpoilerText
                        safeText={wave.summary}
                        spoilerText={wave.spoilerSummary}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    <ul className="list-disc space-y-0.5 pl-4 text-ink-secondary">
                      {highlights.map((hl, idx) => (
                        <li key={`${wave.id}-h-${idx}`}>{hl}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
