import { useId } from 'react';
import { resolveSpoilerText } from '../../lib/spoiler';
import type { EsperEntry } from '../../types/guide';

interface EsperMagiciteMatrixSchematicProps {
  espers: readonly EsperEntry[];
  checked: Record<string, boolean>;
  spoilerSafe: boolean;
  selectedEsperId?: string | null;
  onSelectEsper: (esperId: string) => void;
}

const STAT_GROUPS: readonly {
  group: EsperEntry['statBonusGroup'];
  label: string;
  sublabel: string;
  orbClass: string;
}[] = [
  {
    group: 'strength',
    label: 'Strength & HP',
    sublabel: 'Physical / Tank',
    orbClass: 'svg-stat-strength',
  },
  {
    group: 'magic',
    label: 'Magic & MP',
    sublabel: 'Caster Growth',
    orbClass: 'svg-stat-magic',
  },
  {
    group: 'speed',
    label: 'Speed (+2)',
    sublabel: 'ATB Velocity',
    orbClass: 'svg-stat-speed',
  },
  {
    group: 'utility',
    label: 'Utility / Stam.',
    sublabel: 'Spells / Support',
    orbClass: 'svg-stat-utility',
  },
];

const MAX_PER_ROW = 5;
const CARD_AREA_X = 164;
const CARD_AREA_W = 792;
const CARD_GAP = 8;
const CARD_W = Math.floor((CARD_AREA_W - CARD_GAP * (MAX_PER_ROW - 1)) / MAX_PER_ROW); // 152px
const ROW_H = 68;
const ROW_GAP = 8;
const GROUP_GAP = 12;
const HEADER_BOTTOM = 82;
const FOOTER_H = 68;

function esperBadge(esper: EsperEntry): { text: string; isMissable: boolean } | null {
  const lower = esper.name.toLowerCase();
  if (lower === 'ragnarok') {
    return { text: 'CHCE', isMissable: false };
  }
  if (lower === 'odin' || lower === 'raiden') {
    return { text: 'CONV', isMissable: false };
  }
  if (esper.recovery === 'permanent-missable') {
    return { text: 'MISS', isMissable: true };
  }
  return null;
}

function compactStatBonus(bonus: string): string {
  const cleaned = bonus
    .replace(/\s*\(PR v1\.1\.0\+\)/gi, '')
    .replace(/^none$/i, 'No Lv Bonus')
    .replace(/^—$/i, 'No Lv Bonus')
    .trim();
  return cleaned || 'No Lv Bonus';
}

export function EsperMagiciteMatrixSchematic({
  espers,
  checked,
  spoilerSafe,
  selectedEsperId,
  onSelectEsper,
}: EsperMagiciteMatrixSchematicProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const magiciteGradId = `${uid}-magicite-grad`;

  const acquiredCount = espers.filter((e) => Boolean(checked[e.checkId])).length;
  const totalCount = Math.max(espers.length, 27);
  const progressRatio = Math.min(1, acquiredCount / totalCount);
  const meterTrackW = 896;
  const meterFillW = Math.round(meterTrackW * progressRatio);
  const thresholdTickX = 42 + Math.round(meterTrackW * (25 / totalCount));

  let cursorY = HEADER_BOTTOM;
  const laidOutGroups = STAT_GROUPS.map((meta) => {
    const groupEspers = espers.filter((e) => e.statBonusGroup === meta.group);
    const rows = Math.max(1, Math.ceil(groupEspers.length / MAX_PER_ROW));
    const bandH = rows * ROW_H + (rows - 1) * ROW_GAP;
    const y = cursorY;
    cursorY += bandH + GROUP_GAP;
    return {
      ...meta,
      espers: groupEspers,
      rows,
      bandH,
      y,
    };
  });

  const footerY = cursorY + 2;
  const totalHeight = footerY + FOOTER_H + 22;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 980 ${totalHeight}`}
        className="h-auto w-full min-w-[720px] select-none"
        role="group"
        aria-label={`Interactive 27 Pixel Remaster Espers and PR v1.1.0+ Level-Up Stat Bonus Matrix showing ${acquiredCount} of ${espers.length} acquired`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={magiciteGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e5a93c" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
        </defs>

        {/* Outer Magitek Brass & Esper Crystal Plate */}
        <rect
          x="6"
          y="6"
          width="968"
          height={totalHeight - 12}
          rx="12"
          strokeWidth="2.2"
          className="svg-bg-plate"
        />
        <rect
          x="12"
          y="12"
          width="956"
          height={totalHeight - 24}
          rx="9"
          strokeWidth="1.2"
          className="svg-bg-inner"
        />

        {/* Header */}
        <text x="28" y="38" fontSize="14" className="svg-title">
          27 PIXEL REMASTER ESPERS &amp; PR v1.1.0+ STAT BONUS MATRIX
        </text>
        <text x="952" y="38" fontSize="10.4" textAnchor="end" className="svg-esper-mono">
          25 / 27 FOR MAGICITE COMPLETIONIST
        </text>
        <text x="28" y="56" fontSize="10.6" className="svg-subtitle">
          Odin &amp; Raiden both grant Speed +2 · Alexander grants Strength +2 · Click any Esper to
          open its full dossier
        </text>
        <line
          x1="28"
          y1="68"
          x2="952"
          y2="68"
          stroke={`url(#${magiciteGradId})`}
          strokeWidth="2.2"
        />

        {/* 4 Stat-Bonus Groups */}
        {laidOutGroups.map((band) => {
          const bandDone = band.espers.filter((e) => Boolean(checked[e.checkId])).length;
          const showSpeedCompanion = band.group === 'speed' && band.espers.length <= 3;
          const companionX = CARD_AREA_X + band.espers.length * (CARD_W + CARD_GAP);
          const companionW = CARD_AREA_X + CARD_AREA_W - companionX;

          return (
            <g key={band.group}>
              {/* Left Group Label Plate (min 14px text margin) */}
              <rect
                x="24"
                y={band.y}
                width="132"
                height={band.bandH}
                rx="7"
                strokeWidth="1.2"
                className="svg-tier-band"
              />
              <circle cx="38" cy={band.y + 21} r="5" className={band.orbClass} />
              <text x="49" y={band.y + 25} fontSize="10.2" className="svg-label">
                {band.label}
              </text>
              <text x="38" y={band.y + 42} fontSize="9.0" className="svg-subtitle">
                {band.sublabel}
              </text>
              <text x="38" y={band.y + 58} fontSize="9.0" className="svg-mono">
                {bandDone} / {band.espers.length} owned
              </text>

              {/* Esper Cards */}
              {band.espers.map((esper, idx) => {
                const row = Math.floor(idx / MAX_PER_ROW);
                const col = idx % MAX_PER_ROW;
                const x = CARD_AREA_X + col * (CARD_W + CARD_GAP);
                const y = band.y + row * (ROW_H + ROW_GAP);
                const isDone = Boolean(checked[esper.checkId]);
                const isSelected = selectedEsperId === esper.id;
                const badge = esperBadge(esper);
                const displayName = resolveSpoilerText(
                  esper.name,
                  esper.spoilerName,
                  spoilerSafe,
                  false,
                );
                const eraTag =
                  esper.era === 'World of Balance'
                    ? spoilerSafe
                      ? 'Act I'
                      : 'WOB'
                    : spoilerSafe
                      ? 'Act II'
                      : 'WOR';

                const boxClass = isSelected
                  ? 'svg-node-box svg-node-active'
                  : isDone
                    ? 'svg-node-box svg-node-done'
                    : badge?.isMissable
                      ? 'svg-node-box svg-node-ponr'
                      : 'svg-node-box';

                return (
                  <g
                    key={esper.id}
                    role="button"
                    tabIndex={0}
                    className="svg-node-btn"
                    aria-label={`Inspect ${displayName} (${esper.statBonusPr}, ${eraTag}${isDone ? ', acquired' : ''})`}
                    onClick={() => onSelectEsper(esper.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectEsper(esper.id);
                      }
                    }}
                  >
                    <title>
                      {`${displayName} (${eraTag}) — Lv-Up: ${esper.statBonusPr} · Summon: ${esper.summonName} (${esper.summonMp} MP)`}
                    </title>

                    <rect
                      x={x}
                      y={y}
                      width={CARD_W}
                      height={ROW_H}
                      rx="7"
                      strokeWidth={isSelected ? '2.4' : badge?.isMissable ? '1.8' : '1.4'}
                      className={boxClass}
                    />

                    {/* Esper Name */}
                    <text x={x + 10} y={y + 21} fontSize="10.8" className="svg-label">
                      {displayName}
                    </text>

                    {/* Missable / Conversion / Choice Badge */}
                    {badge && (
                      <g aria-hidden="true">
                        <rect
                          x={x + CARD_W - 42}
                          y={y + 8}
                          width="34"
                          height="14"
                          rx="3.5"
                          className={badge.isMissable ? 'svg-ponr-badge' : 'svg-choice-badge'}
                        />
                        <text
                          x={x + CARD_W - 25}
                          y={y + 18}
                          fontSize="8.2"
                          textAnchor="middle"
                          className={badge.isMissable ? 'svg-ponr-text' : 'svg-choice-text'}
                        >
                          {badge.text}
                        </text>
                      </g>
                    )}

                    {/* PR v1.1.0+ Level-Up Stat Bonus */}
                    <text
                      x={x + 10}
                      y={y + 40}
                      fontSize="9.4"
                      className={band.group === 'speed' ? 'svg-esper-mono' : 'svg-mono'}
                    >
                      {compactStatBonus(esper.statBonusPr)}
                    </text>

                    {/* Footer: Era + MP / Owned */}
                    <text x={x + 10} y={y + 57} fontSize="8.6" className="svg-subtitle">
                      {eraTag}
                    </text>
                    <text
                      x={x + CARD_W - 10}
                      y={y + 57}
                      fontSize="8.6"
                      textAnchor="end"
                      className="svg-subtitle"
                    >
                      {isDone ? 'OWNED' : `${esper.summonMp} MP`}
                    </text>
                  </g>
                );
              })}

              {/* Speed Row Companion Plate (>=16px margin on every edge, zero overlap) */}
              {showSpeedCompanion && companionW >= 240 && (
                <g aria-hidden="true">
                  <rect
                    x={companionX}
                    y={band.y}
                    width={companionW}
                    height={ROW_H}
                    rx="7"
                    strokeWidth="1.2"
                    className="svg-tier-band"
                  />
                  <text x={companionX + 16} y={band.y + 20} fontSize="9.2" className="svg-esper-mono">
                    PR v1.1.0+ SPEED +2 REBALANCE
                  </text>
                  <text x={companionX + 16} y={band.y + 39} fontSize="10.2" className="svg-label">
                    Both Odin &amp; Raiden grant Speed +2
                  </text>
                  <text x={companionX + 16} y={band.y + 56} fontSize="8.8" className="svg-subtitle">
                    Convert Odin to Raiden for Quick x1
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Bottom Magicite Completionist Meter & Choice Note (>=16px inner padding) */}
        <g aria-hidden="true">
          <rect
            x="24"
            y={footerY}
            width="932"
            height={FOOTER_H}
            rx="7"
            strokeWidth="1.3"
            className="svg-tier-band"
          />
          <text x="42" y={footerY + 21} fontSize="9.4" className="svg-mono">
            MAGICITE COMPLETIONIST METER (25/27 REQUIRED · MAX HELD = 26)
          </text>
          <text x="938" y={footerY + 21} fontSize="10.2" textAnchor="end" className="svg-label">
            {acquiredCount} / {espers.length} Espers Acquired
          </text>

          <rect
            x="42"
            y={footerY + 30}
            width={meterTrackW}
            height="8.5"
            rx="4.25"
            className="svg-meter-track"
          />
          {meterFillW > 0 && (
            <rect
              x="42"
              y={footerY + 30}
              width={meterFillW}
              height="8.5"
              rx="4.25"
              className={acquiredCount >= 25 ? 'svg-meter-fill-done' : 'svg-meter-fill'}
            />
          )}
          <line
            x1={thresholdTickX}
            y1={footerY + 27}
            x2={thresholdTickX}
            y2={footerY + 42}
            stroke="#f43f5e"
            strokeWidth="2"
          />

          <text x="42" y={footerY + 57} fontSize="9.0" className="svg-subtitle">
            MISS = Pick up Ifrit &amp; Shiva manually in Magitek Factory · CONV = Odin becomes
            Raiden · CHCE = Ragnarok Sword or Esper both clear 25/27
          </text>
        </g>
      </svg>
    </div>
  );
}
