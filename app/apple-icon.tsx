import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

const DM_SERIF_C_PATH =
  'M19.48 31.8 Q15.63 31.8 12.52 30.23 Q9.4 28.67 7.58 25.58 Q5.76 22.48 5.76 18.0 Q5.76 14.59 6.87 12.01 Q7.98 9.43 9.9 7.69 Q11.82 5.94 14.34 5.07 Q16.86 4.2 19.68 4.2 Q21.94 4.2 23.84 4.71 Q25.74 5.23 27.41 6.14 L27.57 11.02 L27.17 11.02 L25.19 7.85 Q24.79 7.09 24.31 6.48 Q23.84 5.87 23.12 5.55 Q22.53 5.27 21.95 5.13 Q21.38 4.99 20.51 4.99 Q18.21 4.99 16.32 6.22 Q14.44 7.45 13.31 10.29 Q12.18 13.12 12.18 18.04 Q12.18 22.92 13.25 25.76 Q14.32 28.59 16.16 29.8 Q18.01 31.01 20.31 31.01 Q21.58 31.01 22.34 30.83 Q23.09 30.65 23.84 30.29 Q24.59 29.98 24.99 29.37 Q25.39 28.75 25.7 28.03 L27.45 24.15 L27.84 24.15 L27.72 29.82 Q26.06 30.69 24.0 31.25 Q21.94 31.8 20.71 31.8 Z';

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
        }}
      >
        <svg viewBox="0 0 36 36" width="136" height="136" fill="none">
          <path d={DM_SERIF_C_PATH} fill="#FFFFFF" />
          <path
            d="M21.66 12.07L27.59 18.0L21.66 23.93L15.73 18.0Z"
            fill="rgba(217, 119, 6, 0.28)"
            stroke="#D97706"
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
          <circle cx="21.66" cy="18.0" r="1.5" fill="#D97706" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
