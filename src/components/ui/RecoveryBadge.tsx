import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

interface RecoveryBadgeProps {
  status: RecoveryStatus;
  compact?: boolean;
}

const RECOVERY_CONFIG: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; hint: string; className: string }
> = {
  'permanent-missable': {
    label: 'Missable',
    shortLabel: 'Missable',
    hint: 'You will only have one chance to get this.',
    className: 'recovery-missable',
  },
  'wob-cutoff': {
    label: 'Act I Cutoff',
    shortLabel: 'Act I Cutoff',
    hint: 'Get this before the end of Act I.',
    className: 'recovery-cutoff',
  },
  revisitable: {
    label: 'Revisitable',
    shortLabel: 'Revisitable',
    hint: 'You can come back for this later.',
    className: 'recovery-revisitable',
  },
  'gba-advance-only': {
    label: 'GBA Advance Only',
    shortLabel: 'GBA Only',
    hint: 'Available in Final Fantasy VI Advance and the older mobile and Steam release, not Pixel Remaster.',
    className: 'recovery-gba',
  },
};

export function RecoveryBadge({ status, compact = false }: RecoveryBadgeProps) {
  const cfg = RECOVERY_CONFIG[status];
  return (
    <span className={`ff6-pill ${cfg.className}`} title={cfg.hint}>
      {status === 'permanent-missable' && (
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'wob-cutoff' && (
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'revisitable' && (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {status === 'gba-advance-only' && (
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{compact ? cfg.shortLabel : cfg.label}</span>
    </span>
  );
}
