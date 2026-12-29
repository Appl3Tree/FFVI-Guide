import { AlertTriangle, ArrowRight, ChevronDown, ShoppingBag } from 'lucide-react';
import { TOWN_SHOPS } from '../../data/espersMagicShops';
import type { InlineShopBuy, InlineShopStop } from '../../types/guide';

interface InlineShopPanelProps {
  shops: readonly InlineShopStop[];
  onJumpToTown?: (shopId: string) => void;
}

const PRIORITY_STYLES: Record<InlineShopBuy['priority'], { label: string; className: string }> = {
  essential: {
    label: 'Essential',
    className:
      'border-rose-800 bg-rose-700/15 text-rose-950 dark:border-rose-300/70 dark:bg-rose-400/20 dark:text-rose-100',
  },
  recommended: {
    label: 'Recommended',
    className:
      'border-amber-800 bg-amber-600/15 text-amber-950 dark:border-amber-300/70 dark:bg-amber-400/20 dark:text-amber-100',
  },
  optional: {
    label: 'Optional',
    className:
      'border-slate-500/60 bg-slate-500/10 text-ink-secondary dark:text-sky-200',
  },
};

export function InlineShopPanel({ shops, onJumpToTown }: InlineShopPanelProps) {
  if (shops.length === 0) return null;

  return (
    <details className="ff6-details">
      <summary>
        <span className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-brass" aria-hidden="true" />
          <span>
            Town &amp; Merchant Recommendations ({shops.map((s) => s.town).join(' · ')})
          </span>
        </span>
        <ChevronDown className="ff6-details-chevron h-4 w-4 shrink-0" aria-hidden="true" />
      </summary>
      <div className="space-y-3 p-3">
        {shops.map((shop) => {
          const validTargetId =
            shop.targetShopId && TOWN_SHOPS.some((t) => t.id === shop.targetShopId)
              ? shop.targetShopId
              : null;

          return (
            <div key={`${shop.town}-${shop.shopKinds}`} className="ff6-panel space-y-2.5 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-ink">{shop.town}</h4>
                  <p className="text-xs text-ink-muted">{shop.shopKinds}</p>
                </div>

                {onJumpToTown && validTargetId && (
                  <button
                    type="button"
                    onClick={() => onJumpToTown(validTargetId)}
                    className="ff6-btn px-2.5 py-1 text-xs"
                  >
                    <span>Full Shop Stock</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {shop.cutoffWarning && (
                <div className="flex items-start gap-2 rounded-md border border-rose-700/50 bg-rose-700/10 px-2.5 py-1.5 text-xs font-medium text-rose-950 dark:border-rose-400/50 dark:bg-rose-500/20 dark:text-rose-100">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{shop.cutoffWarning}</span>
                </div>
              )}

              <ul className="space-y-1.5">
                {shop.recommendedBuys.map((buy) => {
                  const style = PRIORITY_STYLES[buy.priority];
                  return (
                    <li
                      key={`${shop.town}-${buy.name}`}
                      className="flex flex-wrap items-start justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-panel-muted)] px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-ink">{buy.name}</span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.className}`}
                          >
                            {style.label}
                          </span>
                        </div>
                        <p className="text-ink-secondary">{buy.note}</p>
                      </div>
                      <span className="shrink-0 font-mono font-bold text-brass">
                        {buy.cost}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {shop.tip && (
                <p className="text-xs leading-relaxed text-ink-muted">
                  <strong className="text-ink">Tip:</strong> {shop.tip}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}
