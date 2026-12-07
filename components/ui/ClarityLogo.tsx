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
    variant === 'light' ? 'rgba(217, 119, 6, 0.16)' : 'rgba(217, 119, 6, 0.26)';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.max(7, Math.round(size * 0.3)),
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
        <path
          d="M26.5 11.2C24.4 8.3 21 6.5 17.2 6.5C10.9 6.5 5.8 11.6 5.8 18C5.8 24.4 10.9 29.5 17.2 29.5C21 29.5 24.4 27.7 26.5 24.8"
          stroke={ink}
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        <path
          d="M18.2 12.2L24 18L18.2 23.8L12.4 18L18.2 12.2Z"
          fill={accentSoft}
          stroke={accent}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="18.2" cy="18" r="2.1" fill={accent} />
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
