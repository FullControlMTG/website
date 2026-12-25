import { ImageResponse } from 'next/og';
import { loadDisplayFont } from '@/lib/og';

export async function monogramResponse(size) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0d0d1a',
          borderRadius: size.width * 0.2,
          color: '#7dd3fc',
          fontFamily: 'Space Grotesk',
          fontSize: size.width * 0.55,
          letterSpacing: size.width * -0.03,
        }}
      >
        FC
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Space Grotesk', data: await loadDisplayFont(), weight: 700, style: 'normal' }],
    },
  );
}
