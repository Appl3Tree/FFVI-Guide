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
    <article className="ff6-boss-card space-y-3 rounded-lg p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b ff6-divider pb-3">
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

      <dl className="grid gap-3 text-xs sm:grid-cols-3">
        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Flame className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Weaknesses</span>
          </dt>
          <dd className="font-medium text-ink">{boss.weaknesses}</dd>
        </div>

        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Elemental Resistances</span>
          </dt>
          <dd className="font-medium text-ink">{boss.elementalResistances}</dd>
        </div>

        <div className="space-y-0.5 py-0.5">
          <dt className="flex items-center gap-1 font-semibold uppercase tracking-wide text-ink-muted">
            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Status Vulnerabilities</span>
          </dt>
          <dd className="font-medium text-ink">{boss.statusVulnerabilities}</dd>
        </div>
      </dl>

      <div className="space-y-2 text-xs">
        <p className="flex items-start gap-1.5 leading-relaxed text-ink-secondary">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
          <span><strong className="text-ink">Steals, drops &amp; phases:</strong> {boss.stealDropWarning}</span>
        </p>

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
