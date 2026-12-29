import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { SpoilerText } from './SpoilerText';

interface CheckBoxRowProps {
  id: string;
  checked: boolean;
  onToggle: () => void;
  label: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  monoTag?: string;
  compact?: boolean;
  className?: string;
}

export function CheckBoxRow({
  id,
  checked,
  onToggle,
  label,
  subtitle,
  badge,
  monoTag,
  compact = false,
  className = '',
}: CheckBoxRowProps) {
  const labelId = `${id}-label`;
  const isSpoilerLabel = isValidElement(label) && label.type === SpoilerText;
  const renderedLabel = isSpoilerLabel
    ? cloneElement(label as ReactElement<{ textId?: string }>, { textId: labelId })
    : label;

  return (
    <div
      onClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input, label, select, textarea, summary')) {
          return;
        }
        onToggle();
      }}
      className={`group flex cursor-pointer items-start gap-3 rounded-md border transition-colors ${
        compact ? 'px-2.5 py-2' : 'px-3 py-2.5'
      } ${
        checked
          ? 'border-emerald-600/55 bg-emerald-500/10 dark:border-emerald-400/50 dark:bg-emerald-500/15'
          : 'ff6-panel hover:border-rose-900/60 dark:hover:border-amber-300/70'
      } ${className}`}
    >
      <label
        htmlFor={id}
        className="relative mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-labelledby={labelId}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rose-950 peer-focus-visible:ring-offset-1 dark:peer-focus-visible:ring-amber-300 ${
            checked
              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
              : 'border-rose-950/65 bg-white dark:border-amber-300/75 dark:bg-slate-950'
          }`}
        >
          {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </span>
      </label>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {monoTag && (
            <span className="rounded bg-rose-950/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-ink-secondary dark:bg-amber-300/15 dark:text-amber-200">
              {monoTag}
            </span>
          )}
          <span
            id={isSpoilerLabel ? undefined : labelId}
            className={`text-sm font-semibold leading-snug ${
              checked
                ? 'text-ink-secondary line-through decoration-emerald-600/80 dark:text-emerald-200'
                : 'text-ink'
            }`}
          >
            {renderedLabel}
          </span>
          {badge}
        </div>
        {subtitle && (
          <div className="mt-0.5 text-xs leading-relaxed text-ink-secondary dark:text-rose-100/90">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
