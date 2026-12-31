import { BookOpen, Flame, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import type { BossQuickCard } from '../../types/guide';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';

interface BossQuickCardPanelProps {
  boss: BossQuickCard;
  spoilerSafe: boolean;
  onJumpToBestiary?: (bestiaryNo: string) => void;
}

export function BossQuickCardPanel({
  boss,
  spoilerSafe,
  onJumpToBestiary,
}: BossQuickCardPanelProps) {
  return (
    <article className="ff6-boss-card rounded-lg p-3.5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-rose-950/25 pb-2.5 dark:border-amber-300/25">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded bg-rose-950 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-200 dark:bg-amber-300/25 dark:text-amber-100">
              <Swords className="h-3 w-3" aria-hidden="true" />
              <span>BOSS #{boss.bestiaryNo}</span>
            </span>
            <h4 className="font-display text-base font-bold text-ink">
              <SpoilerText
                safeText={boss.name}
                spoilerText={boss.spoilerName}
                spoilerSafe={spoilerSafe}
              />
            </h4>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-rose-950 dark:text-amber-200">
              HP {boss.hp}
            </span>
            <RecoveryBadge status={boss.recovery} compact />
          </div>
        </div>

        {onJumpToBestiary && (
          <button
            type="button"
            onClick={() => onJumpToBestiary(boss.bestiaryNo)}
            className="ff6-btn px-2.5 py-1 text-xs"
            title={`Inspect Bestiary entry #${boss.bestiaryNo}`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Entry #{boss.bestiaryNo}</span>
          </button>
        )}
      </div>

      <dl className="mt-2.5 grid gap-3 border-b border-rose-950/15 pb-2.5 text-xs dark:border-amber-300/15 sm:grid-cols-3">
        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Flame className="h-3.5 w-3.5 text-orange-700 dark:text-orange-300" aria-hidden="true" />
            <span>Weaknesses</span>
          </dt>
          <dd className="font-medium text-ink">{boss.weaknesses}</dd>
        </div>

        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Shield className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
            <span>Elem. Resists</span>
          </dt>
          <dd className="font-medium text-ink">{boss.elementalResistances}</dd>
        </div>

        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Zap className="h-3.5 w-3.5 text-amber-800 dark:text-amber-300" aria-hidden="true" />
            <span>Status Vulns</span>
          </dt>
          <dd className="font-medium text-ink">{boss.statusVulnerabilities}</dd>
        </div>
      </dl>

      <div className="mt-2.5 space-y-2 text-xs">
        <div className="rounded-md border-l-2 border-rose-700 bg-rose-800/10 px-2.5 py-1.5 dark:border-rose-400 dark:bg-rose-500/15">
          <p className="flex items-center gap-1.5 font-bold text-rose-950 dark:text-rose-100">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Steal / Drop / Phase Watch: {boss.stealDropWarning}</span>
          </p>
        </div>

        <p className="leading-relaxed text-ink-secondary">
          <strong className="text-ink">Recommended Party:</strong> {boss.recommendedParty}
        </p>
        <p className="leading-relaxed text-ink-secondary">
          <strong className="text-ink">Tactics:</strong> {boss.tactics}
        </p>
      </div>
    </article>
  );
}
