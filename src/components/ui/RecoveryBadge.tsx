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
    label: 'Permanent Missable',
    shortLabel: 'Missable',
    hint: 'Locked out forever after its one-time dungeon, timer, boss phase, or major story cutoff closes.',
    className: 'recovery-missable',
  },
  'wob-cutoff': {
    label: 'Act I Cutoff',
    shortLabel: 'Act I Cutoff',
    hint: 'Complete before the mid-game point of no return closes first-half overworld and dungeon access.',
    className: 'recovery-cutoff',
  },
  revisitable: {
    label: 'Revisitable',
    shortLabel: 'Revisitable',
    hint: 'Accessible later in the run right up to the final tower ascent.',
    className: 'recovery-revisitable',
  },
  'gba-advance-only': {
    label: 'GBA Advance Only',
    shortLabel: 'GBA Only',
    hint: 'Exclusive to Final Fantasy VI Advance (GBA / discontinued 2014 Mobile-Steam) and omitted from Pixel Remaster.',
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
