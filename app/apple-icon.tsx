import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#141414',
          borderRadius: '36px',
        }}
      >
        <svg viewBox="0 0 36 36" width="120" height="120" fill="none">
          <path
            d="M26.5 11.2C24.4 8.3 21 6.5 17.2 6.5C10.9 6.5 5.8 11.6 5.8 18C5.8 24.4 10.9 29.5 17.2 29.5C21 29.5 24.4 27.7 26.5 24.8"
            stroke="#FFFFFF"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
          <path
            d="M18.2 12.2L24 18L18.2 23.8L12.4 18L18.2 12.2Z"
            fill="rgba(217, 119, 6, 0.28)"
            stroke="#D97706"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="18.2" cy="18" r="2.1" fill="#D97706" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
