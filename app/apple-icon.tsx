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
          color: '#FFFFFF',
          fontSize: '108px',
          fontFamily: 'Georgia, serif',
          fontWeight: 700,
        }}
      >
        C
      </div>
    ),
    { ...size }
  );
}
