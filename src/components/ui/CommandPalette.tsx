import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useModalDialog } from '../../hooks/useModalDialog';
import { searchGuide } from '../../lib/search';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { SearchDocument } from '../../types/guide';

interface CommandPaletteProps {
  open: boolean;
  spoilerSafe: boolean;
  onClose: () => void;
  onSelect: (item: SearchDocument) => void;
}

const KIND_LABELS: Record<SearchDocument['kind'], string> = {
  walkthrough: 'Walkthrough',
  bestiary: 'Bestiary',
  item: 'Item',
  esper: 'Esper',
  spell: 'Magic',
  shop: 'Shop',
  chest: 'Chests',
  character: 'Hero',
  ability: 'Ability',
  coliseum: 'Coliseum',
  achievement: 'Trophy',
};

export function CommandPalette({
  open,
  spoilerSafe,
  onClose,
  onSelect,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const listboxId = useId();

  const results = useMemo(
    () => searchGuide(deferredQuery, spoilerSafe, 24),
    [deferredQuery, spoilerSafe],
  );

  const safeIndex = results.length === 0 ? -1 : Math.min(selectedIndex, results.length - 1);
  const activeOptionId = safeIndex >= 0 ? `${listboxId}-opt-${safeIndex}` : undefined;

  useModalDialog({
    open,
    containerRef: dialogRef,
    onClose,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [deferredQuery]);

  useEffect(() => {
    if (!open || safeIndex < 0) return;
    optionRefs.current[safeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, safeIndex, results.length]);

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
      );
    } else if (e.key === 'Enter' && safeIndex >= 0 && results[safeIndex]) {
      e.preventDefault();
      onSelect(results[safeIndex]);
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div
      className="ff6-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global guide search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="ff6-window flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden"
      >
        <div className="ff6-window-header flex items-center gap-2.5 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-amber-200" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeOptionId}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search 24 stops, 14 heroes, 27 Espers, 54 spells, 346 monsters, 214 chests, Blitz, Lore, or Coliseum..."
            className="w-full rounded bg-transparent px-1.5 py-0.5 text-sm text-white placeholder:text-rose-200/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="Search Final Fantasy VI guide"
          />
          <button
            type="button"
            onClick={onClose}
            className="ff6-rail-btn px-2 py-1"
            aria-label="Close search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b ff6-divider px-4 py-2 text-xs text-ink-muted">
          <span>
            {deferredQuery.trim()
              ? `${results.length} matching entries`
              : 'Quick jumps across Walkthrough, 14 Heroes & Sub-Abilities, 27 Espers & Shops, Bestiary, Chests & Coliseum, and Trophies'}
          </span>
          <span className="hidden font-mono sm:inline">↑↓ Navigate · Enter Jump · Esc Close</span>
        </div>

        <div className="overflow-y-auto p-2">
          {results.length === 0 && (
            <p role="status" className="px-4 py-10 text-center text-sm text-ink-muted">
              No guide entries matched &ldquo;{deferredQuery}&rdquo;. Try a monster like{' '}
              <span className="font-mono">#048</span>, an Esper like{' '}
              <span className="font-mono">Ifrit</span>, or a cutoff like{' '}
              <span className="font-mono">Magitek Factory</span>.
            </p>
          )}
          <ul
            id={listboxId}
            className={results.length === 0 ? 'hidden' : 'space-y-1'}
            role="listbox"
            aria-label="Search results"
          >
            {results.map((item, idx) => {
              const active = idx === safeIndex;
              const displayTitle = resolveSpoilerText(
                item.title,
                item.spoilerTitle,
                spoilerSafe,
                false,
              );
              return (
                <li
                  key={`${item.kind}-${item.id}`}
                  id={`${listboxId}-opt-${idx}`}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-rose-900 bg-amber-500/15 dark:border-amber-300 dark:bg-amber-400/20'
                      : 'border-transparent hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-rose-950/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-ink-secondary dark:bg-amber-300/20 dark:text-amber-200">
                        {KIND_LABELS[item.kind]}
                      </span>
                      <span className="truncate text-sm font-semibold text-ink">
                        {displayTitle}
                      </span>
                      {item.badge && (
                        <span className="rounded bg-amber-300 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">{item.subtitle}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
