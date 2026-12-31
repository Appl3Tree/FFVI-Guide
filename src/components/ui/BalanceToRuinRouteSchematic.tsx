import { useId } from 'react';
import {
  TOTAL_CHESTS,
  TOTAL_HIDDEN_ITEMS,
  TOTAL_MISSABLE_CHESTS,
  TOTAL_MISSABLE_HIDDEN,
} from '../../data/walkthrough';
import type { EraTag, WalkthroughStep } from '../../types/guide';

interface BalanceToRuinRouteSchematicProps {
  steps: readonly WalkthroughStep[];
  checked: Record<string, boolean>;
  activeStepId?: string;
  spoilerSafe: boolean;
  onSelectStep: (stepId: string) => void;
}

const NODE_W = 166;
const NODE_H = 74;
const COL_XS = [28, 217, 406, 595, 784] as const;
const ROW_YS = [90, 192, 294, 396, 498] as const;

function eraOrbClass(tag: EraTag): string {
  switch (tag) {
    case 'wob-late':
      return 'svg-era-wob-late';
    case 'wor':
      return 'svg-era-wor';
    case 'kefka-tower':
      return 'svg-era-tower';
    default:
      return 'svg-era-wob-early';
  }
}

function eraShortLabel(tag: EraTag, spoilerSafe: boolean): string {
  switch (tag) {
    case 'wob-late':
      return spoilerSafe ? 'Act I Late' : 'WOB Late';
    case 'wor':
      return spoilerSafe ? 'Act II' : 'World of Ruin';
    case 'kefka-tower':
      return spoilerSafe ? 'Final Tower' : "Kefka's Tower";
    default:
      return spoilerSafe ? 'Act I Early' : 'WOB Early';
  }
}

const EXPLICIT_SHORT_LABELS: Readonly<
  Record<string, { readonly safe: string; readonly spoiler: string }>
> = {
  'step-01-narshe-prologue': { safe: 'Narshe Prologue', spoiler: 'Narshe Prologue' },
  'step-02-figaro-south-figaro': { safe: 'Figaro & S. Cave', spoiler: 'Figaro & S. Cave' },
  'step-03-returners-lethe': { safe: 'Returners & Lethe', spoiler: 'Returners & Lethe' },
  'step-04-terra-locke-scenarios': { safe: 'Terra & Locke', spoiler: 'Terra & Locke' },
  'step-05-sabin-camp-train-trench': { safe: 'Train & Trench', spoiler: 'Train & Trench' },
  'step-06-battle-for-narshe': { safe: 'Narshe Defense', spoiler: 'Narshe Defense' },
  'step-07-kohlingen-zozo-opera': { safe: 'Zozo & Opera', spoiler: 'Zozo & Opera' },
  'step-08-vector-magitek-factory': { safe: 'Magitek Factory', spoiler: 'Magitek Factory' },
  'step-09-narshe-mog-auction': { safe: 'Save Mog & Jidoor', spoiler: 'Save Mog & Jidoor' },
  'step-10-cave-to-sealed-gate': { safe: 'Sealed Gate Cave', spoiler: 'Sealed Gate Cave' },
  'step-11-imperial-banquet': { safe: 'Imperial Banquet', spoiler: 'Imperial Banquet' },
  'step-12-thamasa-burning-esper-cave': { safe: 'Thamasa & Caves', spoiler: 'Thamasa & Caves' },
  'step-13-wob-final-sweep': { safe: 'Act I Final Sweep', spoiler: 'WOB Final Sweep' },
  'step-14-air-force-floating-continent': {
    safe: 'Floating Continent',
    spoiler: 'Floating Continent',
  },
  'step-15-solitary-island': { safe: 'Solitary Island', spoiler: 'Solitary Island' },
  'step-16-albrook-tzen-crumbling-house': { safe: 'Tzen & Nikeah', spoiler: 'Tzen & Nikeah' },
  'step-17-figaro-darills-tomb': { safe: 'Figaro & Darill', spoiler: 'Figaro & Darill' },
  'step-18-mobliz-narshe-yeti': { safe: 'Mobliz & Yeti Cave', spoiler: 'Mobliz & Yeti Cave' },
  'step-19-mt-zozo-owzer-veldt-cave': { safe: 'Mt. Zozo & Owzer', spoiler: 'Mt. Zozo & Owzer' },
  'step-20-phoenix-cave-narshe-locks': { safe: 'Phoenix Cave', spoiler: 'Phoenix Cave' },
  'step-21-cyan-dreamscape': { safe: 'Cyan Dreamscape', spoiler: 'Cyan Dreamscape' },
  'step-22-ancient-castle-zone-eater': { safe: 'Ancient Castle', spoiler: 'Ancient Castle' },
  'step-23-cultists-dragons-coliseum': {
    safe: 'Cultists & Dragons',
    spoiler: 'Cultists & Dragons',
  },
  'step-24-final-tower': { safe: 'Final Tower Split', spoiler: "Kefka's Tower" },
};

function shortNodeLabel(step: WalkthroughStep, spoilerSafe: boolean): string {
  const explicit = EXPLICIT_SHORT_LABELS[step.id];
  if (explicit) {
    return spoilerSafe ? explicit.safe : explicit.spoiler;
  }
  const raw = spoilerSafe ? step.title : (step.spoilerTitle ?? step.title);
  const cleaned = raw
    .replace(/\s*\[.*?\]\s*/g, ' ')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/^(?:Act|World)\s*\d+\s*[:·—–-]\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= 18) return cleaned;
  const words = cleaned.split(' ');
  let acc = '';
  for (const word of words) {
    const candidate = acc ? `${acc} ${word}` : word;
    if (candidate.length > 18) break;
    acc = candidate;
  }
  return acc || cleaned.slice(0, 18);
}

export function BalanceToRuinRouteSchematic({
  steps,
  checked,
  activeStepId,
  spoilerSafe,
  onSelectStep,
}: BalanceToRuinRouteSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const arrowId = `${uid}-ff6-route-arrow`;
  const ordered = [...steps].sort((a, b) => a.order - b.order).slice(0, 24);

  const positions = ordered.map((step, idx) => {
    const row = Math.floor(idx / 5);
    const colInRow = idx % 5;
    const col = row % 2 === 1 ? 4 - colInRow : colInRow;
    const x = COL_XS[col] ?? 28;
    const y = ROW_YS[row] ?? 90;
    return { step, idx, row, col, x, y };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 980 656"
        className="h-auto w-full min-w-[900px] select-none"
        role="group"
        aria-label="Interactive Final Fantasy VI route with 24 stops and one-time cutoffs"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 8 8"
            refX="6"
            refY="4"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 7 4 L 0 7 z" className="svg-title" />
          </marker>
        </defs>

        <rect x="6" y="6" width="968" height="644" rx="12" className="svg-bg-plate" />

        {/* Header */}
        <text x="28" y="38" fontSize="15" className="svg-title">
          {spoilerSafe
            ? 'Act I to Final Tower — Route & Cutoffs'
            : "World of Balance to Kefka's Tower — Route & Cutoffs"}
        </text>
        <text x="28" y="58" fontSize="13" className="svg-subtitle">
          24 stops · {TOTAL_CHESTS} chests ({TOTAL_MISSABLE_CHESTS} missable) ·{' '}
          {TOTAL_HIDDEN_ITEMS} hidden items ({TOTAL_MISSABLE_HIDDEN} missable) · Select a stop to
          open it
        </text>
        <line
          x1="28"
          y1="72"
          x2="952"
          y2="72"
          strokeWidth="1"
          className="svg-accent-stroke"
          opacity="0.7"
        />

        {/* Serpentine Route Connectors */}
        {positions.slice(0, -1).map((curr, idx) => {
          const next = positions[idx + 1];
          if (!next) return null;

          if (curr.row === next.row) {
            const goingRight = next.x > curr.x;
            const x1 = goingRight ? curr.x + NODE_W : curr.x;
            const x2 = goingRight ? next.x : next.x + NODE_W;
            const y = curr.y + NODE_H / 2;
            return (
              <line
                key={`edge-${curr.step.id}-${next.step.id}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                strokeWidth="2.1"
                markerEnd={`url(#${arrowId})`}
                className="svg-route-line"
              />
            );
          }

          const cx = curr.x + NODE_W / 2;
          return (
            <line
              key={`edge-${curr.step.id}-${next.step.id}`}
              x1={cx}
              y1={curr.y + NODE_H}
              x2={cx}
              y2={next.y}
              strokeWidth="2.3"
              strokeDasharray="5 3"
              markerEnd={`url(#${arrowId})`}
              className="svg-route-branch"
            />
          );
        })}

        {/* 24 Stop Nodes */}
        {positions.map(({ step, x, y }) => {
          const isDone = Boolean(checked[step.checkId]);
          const isActive = activeStepId === step.id;
          const hasCutoff = step.gate?.isPermanentPonr || step.isOneTimeDungeon;

          const boxClass = isActive
            ? 'svg-node-box svg-node-active'
            : isDone
              ? 'svg-node-box svg-node-done'
              : hasCutoff
                ? 'svg-node-box svg-node-ponr'
                : 'svg-node-box';

          const orderTag = `#${String(step.order).padStart(2, '0')}`;
          const displayTitle = spoilerSafe ? step.title : (step.spoilerTitle ?? step.title);
          const missableCount = step.missableChestCount + step.missableHiddenCount;
          const missableDetails = missableCount
            ? ` · ${step.missableChestCount} missable chests, ${step.missableHiddenCount} missable hidden items`
            : '';
          const footerLeft = missableCount ? `${missableCount} missable` : eraShortLabel(step.eraTag, spoilerSafe);
          const footerRight = isDone ? 'Cleared' : `${step.cumulativeChests}/${TOTAL_CHESTS}`;

          return (
            <g
              key={step.id}
              role="button"
              tabIndex={0}
              aria-label={`Jump to step ${step.order}: ${displayTitle}${hasCutoff ? ' (One-Time Cutoff)' : ''} (${step.cumulativeChests} of ${TOTAL_CHESTS} chests${missableDetails})`}
              className="svg-node-btn"
              onClick={() => onSelectStep(step.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStep(step.id);
                }
              }}
            >
              <title>
                {`Step ${step.order}: ${displayTitle} (${step.location}) — ${step.cumulativeChests}/${TOTAL_CHESTS} chests, ${step.cumulativeHiddenItems}/${TOTAL_HIDDEN_ITEMS} hidden${missableDetails}${hasCutoff ? ' · One-Time Cutoff' : ''}`}
              </title>

              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="7"
                strokeWidth={isActive ? '2.4' : '1'}
                className={boxClass}
              />

              {/* Top Row */}
              <circle cx={x + 13} cy={y + 15} r="4.5" className={eraOrbClass(step.eraTag)} />
              <text x={x + 23} y={y + 19} fontSize="12" className="svg-mono">
                {orderTag}
              </text>

              {hasCutoff && (
                <g aria-hidden="true">
                  <rect
                    x={x + NODE_W - 64}
                    y={y + 7}
                    width="56"
                    height="18"
                    rx="4"
                    className="svg-ponr-badge"
                  />
                  <text
                    x={x + NODE_W - 36}
                    y={y + 20}
                    fontSize="12"
                    textAnchor="middle"
                    className="svg-ponr-text"
                  >
                    Cutoff
                  </text>
                </g>
              )}

              <text x={x + 10} y={y + 43} fontSize="13" className="svg-label">
                {shortNodeLabel(step, spoilerSafe)}
              </text>

              <text x={x + 10} y={y + 62} fontSize="12" className="svg-subtitle">
                {footerLeft}
              </text>
              <text
                x={x + NODE_W - 10}
                y={y + 62}
                fontSize="12"
                textAnchor="end"
                className="svg-mono"
              >
                {footerRight}
              </text>
            </g>
          );
        })}

        {/* Key Cutoffs */}
        <g aria-hidden="true">
          <rect x="784" y="498" width={NODE_W} height={NODE_H} rx="7" className="svg-tier-band" />
          <text x="796" y="516" fontSize="12" className="svg-mono">
            Key Cutoffs
          </text>
          <text x="796" y="532" fontSize="12" className="svg-subtitle">
            #05 Train · #08 Factory
          </text>
          <text x="796" y="546" fontSize="12" className="svg-subtitle">
            {spoilerSafe ? '#14 Sky Cutoff (Wait!)' : '#14 Wait for Shadow!'}
          </text>
          <text x="796" y="560" fontSize="12" className="svg-subtitle">
            #16 Tzen · #21 Dreamscape
          </text>
        </g>

        {/* Bottom Era & State Legend */}
        <g aria-hidden="true">
          <line
            x1="28"
            y1="590"
            x2="952"
            y2="590"
            strokeWidth="1"
            className="svg-accent-stroke"
            opacity="0.7"
          />
          <circle cx="38" cy="614" r="5" className="svg-era-wob-early" />
          <text x="49" y="618" fontSize="12" className="svg-subtitle">
            {spoilerSafe ? 'Act I Early' : 'WOB Early'}
          </text>

          <circle cx="144" cy="614" r="5" className="svg-era-wob-late" />
          <text x="155" y="618" fontSize="12" className="svg-subtitle">
            {spoilerSafe ? 'Act I Late' : 'WOB Late'}
          </text>

          <circle cx="246" cy="614" r="5" className="svg-era-wor" />
          <text x="257" y="618" fontSize="12" className="svg-subtitle">
            {spoilerSafe ? 'Act II Overworld' : 'World of Ruin'}
          </text>

          <circle cx="380" cy="614" r="5" className="svg-era-tower" />
          <text x="391" y="618" fontSize="12" className="svg-subtitle">
            {spoilerSafe ? 'Final Tower' : "Kefka's Tower"}
          </text>

          <rect x="494" y="605" width="56" height="18" rx="4" className="svg-ponr-badge" />
          <text x="522" y="618" fontSize="12" textAnchor="middle" className="svg-ponr-text">
            Cutoff
          </text>
          <text x="558" y="618" fontSize="12" className="svg-subtitle">
            One-Time Cutoff
          </text>

          <rect x="668" y="606" width="16" height="15" rx="3" strokeWidth="1.5" className="svg-node-box svg-node-done" />
          <text x="691" y="618" fontSize="12" className="svg-subtitle">
            Cleared
          </text>

          <rect x="754" y="606" width="16" height="15" rx="3" strokeWidth="2" className="svg-node-box svg-node-active" />
          <text x="777" y="618" fontSize="12" className="svg-subtitle">
            Current Stop
          </text>
        </g>
      </svg>
    </div>
  );
}
