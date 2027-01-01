import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Award, Dices, Layers, Sparkles, Trophy } from 'lucide-react';
import { ACHIEVEMENTS, EDITION_DELTAS } from '../../data/achievementsAndEditions';
import { getScrollBehavior } from '../../lib/scroll';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { AchievementEntry, ActiveView, GuidePlatform } from '../../types/guide';
import { CheckBoxRow } from '../ui/CheckBoxRow';
import { SpoilerText } from '../ui/SpoilerText';

const US_NUMBER = new Intl.NumberFormat('en-US');

interface AchievementsViewProps {
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  platform: GuidePlatform;
  highlightId?: string | null;
  highlightNonce?: number;
  onToggleChecked: (id: string, value?: boolean) => void;
  onChangePlatform: (platform: GuidePlatform) => void;
  onNavigate: (view: ActiveView, targetId?: string) => void;
}

type StorefrontMode = 'ps-steam' | 'xbox';

const GRADE_STYLES: Record<AchievementEntry['psGrade'], string> = {
  Platinum: 'magic-black',
  Gold: 'magic-white',
  Silver: 'magic-grey',
  Bronze: 'stat-strength',
};

const CATEGORY_LABELS: Record<AchievementEntry['category'], string> = {
  story: 'Story',
  espers: 'Espers',
  abilities: 'Abilities',
  exploration: 'Exploration',
  bestiary: 'Bestiary',
  combat: 'Combat',
  platinum: 'Platinum',
};

const VIEW_LABELS: Record<ActiveView, string> = {
  operahub: 'Magitek Opera Hub',
  walkthrough: 'Walkthrough',
  chests: 'Chests & Side Quests',
  party: '14 Heroes & Skills',
  espers: '27 Espers & Shops',
  bestiary: 'Bestiary',
  achievements: 'Trophies',
  'gba-bonus': 'GBA Advance Bonus',
};

export function AchievementsView({
  checked,
  spoilerSafe,
  platform,
  highlightId,
  highlightNonce = 0,
  onToggleChecked,
  onChangePlatform,
  onNavigate,
}: AchievementsViewProps) {
  const [storefront, setStorefront] = useState<StorefrontMode>('ps-steam');
  const [category, setCategory] = useState<'all' | AchievementEntry['category']>('all');
  const [missableOnly, setMissableOnly] = useState(false);
  const [remainingOnly, setRemainingOnly] = useState(false);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightId) return;
    const targetAch = ACHIEVEMENTS.find(
      (a) => a.id === highlightId || a.checkId === highlightId,
    );
    if (targetAch && targetAch.xboxGamerscore === null) {
      setStorefront('ps-steam');
    }
    setCategory('all');
    setMissableOnly(false);
    setRemainingOnly(false);
    setFocusedId(targetAch?.id ?? highlightId);
    const timerId = window.setTimeout(() => {
      document.getElementById(targetAch?.id ?? highlightId)?.scrollIntoView({
        behavior: getScrollBehavior(),
        block: 'center',
      });
    }, 45);
    return () => window.clearTimeout(timerId);
  }, [highlightId, highlightNonce]);

  const scopedAchievements = useMemo(
    () =>
      storefront === 'xbox'
        ? ACHIEVEMENTS.filter((a) => a.xboxGamerscore !== null)
        : ACHIEVEMENTS,
    [storefront],
  );

  const summary = useMemo(() => {
    const done = scopedAchievements.filter((a) => Boolean(checked[a.checkId])).length;
    const total = scopedAchievements.length;
    const missableTotal = scopedAchievements.filter((a) => a.missable).length;
    const gamerscoreTotal = scopedAchievements.reduce(
      (sum, a) => sum + (a.xboxGamerscore ?? 0),
      0,
    );
    const gamerscoreDone = scopedAchievements.reduce(
      (sum, a) => sum + (checked[a.checkId] ? (a.xboxGamerscore ?? 0) : 0),
      0,
    );
    const byGrade = {
      Platinum: scopedAchievements.filter((a) => a.psGrade === 'Platinum').length,
      Gold: scopedAchievements.filter((a) => a.psGrade === 'Gold').length,
      Silver: scopedAchievements.filter((a) => a.psGrade === 'Silver').length,
      Bronze: scopedAchievements.filter((a) => a.psGrade === 'Bronze').length,
    };
    return {
      done,
      total,
      missableTotal,
      gamerscoreTotal,
      gamerscoreDone,
      percent: Math.round((done / Math.max(total, 1)) * 100),
      byGrade,
    };
  }, [scopedAchievements, checked]);

  const visibleAchievements = useMemo(() => {
    return scopedAchievements.filter((ach) => {
      if (category !== 'all' && ach.category !== category) return false;
      if (missableOnly && !ach.missable) return false;
      if (remainingOnly && checked[ach.checkId]) return false;
      return true;
    });
  }, [scopedAchievements, category, missableOnly, remainingOnly, checked]);

  return (
    <div className="space-y-6">
      {/* Header & Storefront Toggle */}
      <section className="ff6-window overflow-hidden">
        <div className="ff6-window-header flex flex-wrap items-center justify-between gap-3 px-3.5 py-4 sm:px-5">
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
              Achievements, Trophies &amp; Edition Differences
            </h1>
            <p className="text-xs text-rose-100 sm:text-sm">
              All 37 PS4 / Steam trophies (1 Platinum, 4 Gold, 14 Silver and 18 Bronze for 1,350 points) vs. 36 Xbox achievements
              (1,000G) plus Pixel Remaster vs. GBA Advance differences.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Achievement storefront"
          >
            <button
              type="button"
              aria-pressed={storefront === 'ps-steam'}
              onClick={() => setStorefront('ps-steam')}
              className={`ff6-rail-btn text-xs ${storefront === 'ps-steam' ? 'ff6-rail-btn-active' : ''}`}
            >
              PS4 / Steam (37)
            </button>
            <button
              type="button"
              aria-pressed={storefront === 'xbox'}
              onClick={() => setStorefront('xbox')}
              className={`ff6-rail-btn text-xs ${storefront === 'xbox' ? 'ff6-rail-btn-active' : ''}`}
            >
              Xbox (36 · 1,000G)
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink-secondary">
                <Trophy className="h-4 w-4 text-brass" aria-hidden="true" />
                <span>
                  {storefront === 'xbox'
                    ? `Xbox Achievements (${summary.gamerscoreDone}/${summary.gamerscoreTotal}G)`
                    : 'PlayStation / Steam Trophies (1,350 pts)'}
                </span>
              </span>
              <span className="font-mono font-bold text-ink">
                {summary.done} / {summary.total} ({summary.percent}%)
              </span>
            </div>
            <progress
              className="ff6-progress"
              value={summary.done}
              max={Math.max(summary.total, 1)}
              aria-label="Achievements unlocked"
            />
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-ink-muted">
              {storefront === 'ps-steam' ? (
                <>
                  <span>Platinum: {summary.byGrade.Platinum}</span>
                  <span>Gold: {summary.byGrade.Gold}</span>
                  <span>Silver: {summary.byGrade.Silver}</span>
                  <span>Bronze: {summary.byGrade.Bronze}</span>
                </>
              ) : (
                <span>
                  Total Gamerscore: {US_NUMBER.format(summary.gamerscoreTotal)}G (omits Master of
                  VI)
                </span>
              )}
              <span>· Missable / Route-Sensitive: {summary.missableTotal}</span>
              <span>
                · You can earn trophies with encounters off or with 4× EXP, Magic Points or Gil.
              </span>
            </div>
          </div>

          {/* Master Gambler 7-7-7 & Magicite Completionist 25/27 Callouts */}
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="ff6-gate-pending flex items-start gap-2.5 rounded-lg p-3 text-xs">
              <Dices
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-800 dark:text-amber-300"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-bold text-ink">Master Gambler (7-7-7 Joker&apos;s Death)</p>
                <p className="leading-relaxed text-ink-secondary">
                  Only <strong className="text-ink">7-7-7</strong> counts. Rolling{' '}
                  <span className="font-mono">7-7-BAR</span> knocks out your party instead. Pause to
                  time the reels on Chocobo (reels 1 and 2) and three quarters through Bahamut (reel 3).
                  With Auto-Battle, that’s about 0.195% (1 in 512) for 7-7-7 and 6.06% (about 1 in 16) for 7-7-BAR.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('party', 'sub-ability-slots-rages')}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  <span>See All Slot Results</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="ff6-esper-banner flex items-start gap-2.5 rounded-lg p-3 text-xs">
              <Sparkles
                className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-bold text-ink">
                  Magicite Completionist (Collect 25 of 27)
                </p>
                <p className="leading-relaxed text-ink-secondary">
                  Raiden replaces Odin, so you can hold at most 26 Espers. You can still reach 25 if you choose
                  the <strong className="text-ink">Ragnarok sword</strong> instead of the magicite.
                  Remember to pick up <strong className="text-ink">Ifrit and Shiva</strong> in the Magitek Factory.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('espers', 'missable-espers')}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  <span>See Esper Guide</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t ff6-divider pt-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter achievements by category"
            >
              {(
                [
                  'all',
                  'story',
                  'espers',
                  'abilities',
                  'exploration',
                  'bestiary',
                  'combat',
                  'platinum',
                ] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`ff6-btn px-2.5 py-1 text-xs ${category === cat ? 'ff6-btn-velvet' : ''}`}
                >
                  {cat === 'all' ? 'All Categories' : CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-pressed={missableOnly}
                onClick={() => setMissableOnly((prev) => !prev)}
                className={`ff6-btn px-2.5 py-1 text-xs ${missableOnly ? 'ff6-btn-danger' : ''}`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Missable Only</span>
              </button>
              <button
                type="button"
                aria-pressed={remainingOnly}
                onClick={() => setRemainingOnly((prev) => !prev)}
                className={`ff6-btn px-2.5 py-1 text-xs ${remainingOnly ? 'ff6-btn-primary' : ''}`}
              >
                <span>Remaining Only</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Achievement List */}
      <section className="grid gap-3 md:grid-cols-2" aria-label="Achievements list">
        {visibleAchievements.map((ach) => (
          <article
            key={ach.id}
            id={ach.id}
            className={`ff6-window flex flex-col gap-2.5 p-4 scroll-mt-36 sm:scroll-mt-24 ${
              focusedId === ach.id ? 'ff6-target-highlight' : ''
            }`}
          >
            <CheckBoxRow
              id={`chk-${ach.id}`}
              checked={Boolean(checked[ach.checkId])}
              onToggle={() => onToggleChecked(ach.checkId)}
              label={
                <SpoilerText
                  safeText={ach.name}
                  spoilerText={ach.spoilerName}
                  spoilerSafe={spoilerSafe}
                />
              }
              badge={
                <span className="inline-flex flex-wrap items-center gap-1.5">
                  <span className={`ff6-pill ${GRADE_STYLES[ach.psGrade]}`}>
                    <Award className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {storefront === 'xbox' && ach.xboxGamerscore !== null
                        ? `${ach.xboxGamerscore}G`
                        : ach.psGrade}
                    </span>
                  </span>
                  <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
                    {CATEGORY_LABELS[ach.category]}
                  </span>
                  {ach.missable && (
                    <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      Missable
                    </span>
                  )}
                  {ach.secret && (
                    <span className="ff6-pill magic-grey">
                      Secret
                    </span>
                  )}
                  {ach.xboxGamerscore === null && (
                    <span className="rounded border border-slate-500/45 px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                      PS / Steam Only
                    </span>
                  )}
                </span>
              }
              subtitle={
                <span className="mt-1 block space-y-1">
                  <span className="block text-ink-secondary">
                    <SpoilerText
                      safeText={ach.description}
                      spoilerText={ach.spoilerDescription}
                      spoilerSafe={spoilerSafe}
                    />
                  </span>
                  <span className="block text-ink-muted">
                    <SpoilerText
                      safeText={ach.howToUnlock}
                      spoilerText={ach.spoilerHowToUnlock}
                      spoilerSafe={spoilerSafe}
                    />
                  </span>
                </span>
              }
            />

            {ach.linkedView !== 'achievements' && (
              <div className="mt-auto px-1">
                <button
                  type="button"
                  onClick={() => onNavigate(ach.linkedView, ach.linkedAnchor)}
                  className="ff6-btn px-2.5 py-1 text-xs"
                >
                  <span>Open in {VIEW_LABELS[ach.linkedView]}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </article>
        ))}
      </section>

      {/* Edition Delta Reference: Pixel Remaster vs. GBA Advance */}
      <section className="ff6-window overflow-hidden" aria-label="Edition differences reference">
        <div className="ff6-window-header flex flex-wrap items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-amber-200" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-white">
              Pixel Remaster and Final Fantasy VI Advance
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Edition differences emphasis"
          >
            {(
              [
                ['pixel-remaster', 'Pixel Remaster'],
                ['gba-advance', 'GBA Advance'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={platform === key}
                onClick={() => onChangePlatform(key)}
                className={`ff6-rail-btn text-xs ${platform === key ? 'ff6-rail-btn-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 p-4 md:grid-cols-2 sm:p-5">
          {EDITION_DELTAS.map((delta) => (
            <article
              key={delta.id}
              id={delta.id}
              className={`ff6-panel space-y-2.5 p-3.5 text-xs scroll-mt-36 sm:scroll-mt-24 ${
                focusedId === delta.id ? 'ff6-target-highlight' : ''
              }`}
            >
              <h3 className="font-display text-sm font-bold text-ink">{delta.topic}</h3>
              <dl className="space-y-2">
                <div
                  className={`rounded p-2 ${
                    platform === 'pixel-remaster'
                      ? 'border border-rose-800/50 bg-amber-500/10 dark:border-amber-300/60'
                      : 'ff6-panel-muted'
                  }`}
                >
                  <dt className="font-mono text-[10px] font-bold uppercase text-brass">
                    Pixel Remaster (Steam / PS4 / Switch / Xbox / Mobile)
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    {delta.pixelRemaster}
                  </dd>
                </div>
                <div
                  className={`rounded p-2 ${
                    platform === 'gba-advance'
                      ? 'ff6-panel border-amber-800/45 dark:border-amber-300/45'
                      : 'ff6-panel-muted'
                  }`}
                >
                  <dt className="font-mono text-[11px] font-bold uppercase text-brass">
                    GBA Advance / Discontinued 2014 Mobile-Steam
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    {resolveSpoilerText(
                      delta.gbaAdvance,
                      delta.spoilerGbaAdvance,
                      spoilerSafe,
                      false,
                    )}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <div className="border-t ff6-divider px-4 py-3.5 sm:px-5">
          <div className="ff6-panel flex flex-wrap items-center justify-between gap-3 p-3.5">
            <div className="space-y-0.5">
              <p className="font-display text-sm font-bold text-ink">
                Playing GBA Advance or the discontinued 2014/2015 Mobile &amp; Old Steam port?
              </p>
              <p className="text-xs text-ink-secondary">
                Open the separate GBA Advance Bonus Guide for the 4 bonus Espers (Leviathan, Gilgamesh, Cactuar, Diabolos), the 3-party Dragons’ Den, all 8 upgraded Dragons &amp; 2 bonus superbosses, 15 exclusive items, and the 128-battle Soul Shrine — with zero impact on your 610 Pixel Remaster checklist.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gba-bonus')}
              className="ff6-btn ff6-btn-velvet text-xs"
            >
              <span>Open GBA Bonus Guide</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
