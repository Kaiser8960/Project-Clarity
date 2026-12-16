'use client';

interface ClarityLogoProps {
  /** 'light' = dark ink for white backgrounds; 'dark' = white ink for dark sidebar/navbar */
  variant?: 'light' | 'dark';
  /** Show the serif "Clarity" wordmark beside the mark */
  showWordmark?: boolean;
  /** Icon size in pixels */
  size?: number;
  /** Wordmark font size in pixels */
  wordmarkSize?: number;
}

export default function ClarityLogo({
  variant = 'light',
  showWordmark = true,
  size = 28,
  wordmarkSize = 22,
}: ClarityLogoProps) {
  const ink = variant === 'light' ? '#141414' : '#FFFFFF';
  const accent = '#D97706';
  const accentSoft =
    variant === 'light' ? 'rgba(217, 119, 6, 0.16)' : 'rgba(217, 119, 6, 0.28)';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.max(7, Math.round(size * 0.28)),
        userSelect: 'none',
      }}
    >
      <svg
        viewBox="0 0 36 36"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <text
          x="16.5"
          y="29.5"
          textAnchor="middle"
          fill={ink}
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '33px',
            fontWeight: 400,
          }}
        >
          C
        </text>
        <path
          d="M21.2 13.0L26.2 18.0L21.2 23.0L16.2 18.0L21.2 13.0Z"
          fill={accentSoft}
          stroke={accent}
          strokeWidth="1.25"
          strokeLinejoin="miter"
        />
        <circle cx="21.2" cy="18.0" r="1.45" fill={accent} />
      </svg>

      {showWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: `${wordmarkSize}px`,
            fontWeight: 700,
            letterSpacing: '-0.4px',
            lineHeight: 1,
            color: ink,
          }}
        >
          Clarity
        </span>
      )}
    </span>
  );
}
