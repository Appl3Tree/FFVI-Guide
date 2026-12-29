import { useId } from 'react';

interface MagitekOperaCrestProps {
  className?: string;
  decorative?: boolean;
}

export function MagitekOperaCrest({
  className = 'h-9 w-9 shrink-0',
  decorative = true,
}: MagitekOperaCrestProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const velvetDiskId = `${uid}-velvet-disk`;
  const brassGradId = `${uid}-brass-ring`;
  const esperLeftId = `${uid}-esper-left`;
  const esperRightId = `${uid}-esper-right`;
  const esperCoreId = `${uid}-esper-core`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={
        decorative
          ? undefined
          : 'Magitek brass gear ring framing an Esper Magicite crystal prism over Opera crimson velvet'
      }
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={velvetDiskId} cx="46%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#6b2146" />
          <stop offset="56%" stopColor="#3b1127" />
          <stop offset="100%" stopColor="#160814" />
        </radialGradient>
        <linearGradient id={brassGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="48%" stopColor="#e5a93c" />
          <stop offset="100%" stopColor="#8c5808" />
        </linearGradient>
        <linearGradient id={esperLeftId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id={esperRightId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={esperCoreId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>

      {/* Outer Opera Velvet Seal */}
      <circle
        cx="32"
        cy="32"
        r="28.5"
        fill={`url(#${velvetDiskId})`}
        stroke={`url(#${brassGradId})`}
        strokeWidth="2.4"
      />

      {/* 8-Tooth Magitek Brass Gear Ring */}
      <g fill={`url(#${brassGradId})`} stroke="#260d1b" strokeWidth="0.6">
        <rect x="29.5" y="4.5" width="5" height="5" rx="0.8" />
        <rect x="29.5" y="54.5" width="5" height="5" rx="0.8" />
        <rect x="4.5" y="29.5" width="5" height="5" rx="0.8" />
        <rect x="54.5" y="29.5" width="5" height="5" rx="0.8" />
        <rect x="29.5" y="4.5" width="5" height="5" rx="0.8" transform="rotate(45 32 32)" />
        <rect x="29.5" y="54.5" width="5" height="5" rx="0.8" transform="rotate(45 32 32)" />
        <rect x="4.5" y="29.5" width="5" height="5" rx="0.8" transform="rotate(45 32 32)" />
        <rect x="54.5" y="29.5" width="5" height="5" rx="0.8" transform="rotate(45 32 32)" />
      </g>

      {/* Inner Brass Compass Ring & Rivets */}
      <circle
        cx="32"
        cy="32"
        r="21.2"
        fill="none"
        stroke={`url(#${brassGradId})`}
        strokeWidth="2"
      />
      <circle
        cx="32"
        cy="32"
        r="17.2"
        fill="none"
        stroke="#7dd3fc"
        strokeWidth="0.8"
        strokeOpacity="0.55"
        strokeDasharray="2.8 2.2"
      />

      {/* Esper Magicite Crystal Prism */}
      <polygon
        points="32,12 20.5,32 32,32"
        fill={`url(#${esperLeftId})`}
        stroke="#f0f9ff"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <polygon
        points="32,12 43.5,32 32,32"
        fill={`url(#${esperRightId})`}
        stroke="#f0f9ff"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <polygon
        points="20.5,32 32,52 32,32"
        fill={`url(#${esperRightId})`}
        stroke="#e0f2fe"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <polygon
        points="43.5,32 32,52 32,32"
        fill="#0369a1"
        stroke="#e0f2fe"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <polygon
        points="32,20 26,32 32,44 38,32"
        fill={`url(#${esperCoreId})`}
        fillOpacity="0.45"
      />

      {/* Brass Center Rivet Spark */}
      <circle cx="32" cy="32" r="2.2" fill={`url(#${brassGradId})`} />
    </svg>
  );
}
