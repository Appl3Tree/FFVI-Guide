import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { Compass, Crown, Trophy } from 'lucide-react';
import { PLAYSTYLE_META, getPlaystyleSummary } from '../../data/progressIds';
import type { PlaystyleMode } from '../../types/guide';

interface PlaystyleSelectProps {
  value: PlaystyleMode;
  onChange: (mode: PlaystyleMode) => void;
  checked?: Record<string, boolean>;
  variant?: 'compact' | 'cards';
  idPrefix?: string;
}

const MODES: readonly PlaystyleMode[] = ['story', 'platinum', '100%'];

function ModeIcon({ mode, className }: { mode: PlaystyleMode; className?: string }) {
  if (mode === 'story') return <Compass className={className} aria-hidden="true" />;
  if (mode === 'platinum') return <Trophy className={className} aria-hidden="true" />;
  return <Crown className={className} aria-hidden="true" />;
}

export function PlaystyleSelect({
  value,
  onChange,
  checked,
  variant = 'compact',
  idPrefix = 'playstyle',
}: PlaystyleSelectProps) {
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleRadioKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % MODES.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + MODES.length) % MODES.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = MODES.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextMode = MODES[nextIdx];
    if (nextMode) {
      onChange(nextMode);
      radioRefs.current[nextIdx]?.focus();
    }
  }

  if (variant === 'compact') {
    return (
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`${idPrefix}-select`}
          className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
        >
          Playstyle Goal
        </label>
        <select
          id={`${idPrefix}-select`}
          value={value}
          onChange={(e) => onChange(e.target.value as PlaystyleMode)}
          className="ff6-select w-full max-w-full"
          aria-label="Select completion playstyle mode"
        >
          {MODES.map((mode) => (
            <option key={mode} value={mode}>
              {PLAYSTYLE_META[mode].label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Completion Playstyle Mode"
      className="grid gap-3 md:grid-cols-3"
    >
      {MODES.map((mode, idx) => {
        const meta = PLAYSTYLE_META[mode];
        const selected = value === mode;
        const summary = checked ? getPlaystyleSummary(mode, checked) : null;

        return (
          <button
            key={mode}
            ref={(el) => {
              radioRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(mode)}
            onKeyDown={(e) => handleRadioKeyDown(e, idx)}
            className={`flex flex-col gap-2 rounded-lg border-2 p-3.5 text-left transition-colors ${
              selected
                ? 'border-rose-950 bg-amber-500/15 dark:border-amber-300 dark:bg-amber-400/15'
                : 'ff6-panel hover:border-rose-900 dark:hover:border-amber-300/75'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
                <ModeIcon mode={mode} className="h-4 w-4 text-brass" />
                <span>{meta.shortLabel}</span>
              </span>
              {selected && (
                <span className="rounded-full bg-rose-950 px-2 py-0.5 text-[11px] font-bold text-amber-200 dark:bg-amber-300 dark:text-slate-950">
                  Active
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">{meta.description}</p>
            {summary && (
              <div className="mt-auto space-y-1 pt-1">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-ink-muted">
                    {summary.done} / {summary.total}
                  </span>
                  <span className="font-bold text-ink">{summary.percent}%</span>
                </div>
                <progress
                  className="ff6-progress ff6-progress-sm ff6-progress-opera"
                  value={summary.done}
                  max={Math.max(summary.total, 1)}
                  aria-label={`${meta.shortLabel} progress`}
                />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
