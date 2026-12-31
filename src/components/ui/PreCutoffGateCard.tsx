import { AlertTriangle, CheckCircle2, ChevronDown, ShieldAlert } from 'lucide-react';
import { evaluateGate, getProgressLabel } from '../../data/progressIds';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { PlaystyleMode, PreCutoffGate } from '../../types/guide';
import { CheckBoxRow } from './CheckBoxRow';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';

interface PreCutoffGateCardProps {
  gate: PreCutoffGate;
  playstyle: PlaystyleMode;
  checked: Record<string, boolean>;
  spoilerSafe?: boolean;
  onToggleChecked: (id: string) => void;
}

export function PreCutoffGateCard({
  gate,
  playstyle,
  checked,
  spoilerSafe = true,
  onToggleChecked,
}: PreCutoffGateCardProps) {
  const { remainingIds, completedIds, isSafe } = evaluateGate(gate, playstyle, checked);
  const totalScoped = remainingIds.length + completedIds.length;
  const safeToAdvance = isSafe && remainingIds.length === 0;

  const shellClass = safeToAdvance
    ? 'ff6-gate-safe'
    : gate.isPermanentPonr
      ? 'ff6-gate-ponr'
      : 'ff6-gate-pending';

  const accessibleGateTitle = resolveSpoilerText(
    gate.title,
    gate.spoilerTitle,
    spoilerSafe,
    false,
  );

  return (
    <section
      aria-label={`Before you advance gate: ${accessibleGateTitle}`}
      className={`rounded-lg p-3.5 transition-colors ${shellClass}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {safeToAdvance ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white dark:bg-emerald-500 dark:text-slate-950">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Safe to Advance · 0 Remaining</span>
              </span>
            ) : gate.isPermanentPonr ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-800 px-2.5 py-0.5 text-xs font-bold text-white dark:bg-rose-400 dark:text-slate-950">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Point of No Return · {remainingIds.length} Remaining</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-800 px-2.5 py-0.5 text-xs font-bold text-white dark:bg-amber-300 dark:text-slate-950">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Before You Advance · {remainingIds.length} Remaining</span>
              </span>
            )}
            <RecoveryBadge status={gate.recovery} compact />
          </div>
          <h4 className="font-display text-sm font-bold text-ink">
            <SpoilerText
              safeText={gate.title}
              spoilerText={gate.spoilerTitle}
              spoilerSafe={spoilerSafe}
            />
          </h4>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <SpoilerText
              safeText={gate.warning}
              spoilerText={gate.spoilerWarning}
              spoilerSafe={spoilerSafe}
            />
          </p>
        </div>

        <div className="font-mono text-xs font-bold text-ink-secondary dark:text-amber-200">
          {completedIds.length} / {totalScoped} cleared
        </div>
      </div>

      {remainingIds.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {remainingIds.map((checkId) => (
            <CheckBoxRow
              key={checkId}
              id={`gate-${gate.id}-${checkId}`}
              checked={false}
              onToggle={() => onToggleChecked(checkId)}
              label={getProgressLabel(checkId, spoilerSafe)}
              compact
            />
          ))}
        </div>
      )}

      {completedIds.length > 0 && (
        <details className="ff6-details mt-3">
          <summary>
            <span>Completed Gate Checks ({completedIds.length}) — click to review or undo</span>
            <ChevronDown className="ff6-details-chevron h-4 w-4 shrink-0" aria-hidden="true" />
          </summary>
          <div className="space-y-1.5 p-2.5">
            {completedIds.map((checkId) => (
              <CheckBoxRow
                key={checkId}
                id={`gate-done-${gate.id}-${checkId}`}
                checked={true}
                onToggle={() => onToggleChecked(checkId)}
                label={getProgressLabel(checkId, spoilerSafe)}
                compact
              />
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
