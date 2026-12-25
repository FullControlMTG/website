import { ImageResponse } from 'next/og';
import { OG_CONTENT_TYPE, OG_SIZE, loadDisplayFont, toJpegResponse } from '@/lib/og';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export const alt = `${SITE_NAME}: ${SITE_DESCRIPTION}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function OpengraphImage() {
  const image = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '0 96px',
          background: 'linear-gradient(135deg, #0d0d1a 0%, #1a1a2e 55%, #0f3460 100%)',
          fontFamily: 'Space Grotesk',
          color: '#ffffff',
        }}
      >
        <div style={{ width: 120, height: 10, borderRadius: 5, background: '#7dd3fc', marginBottom: 48 }} />
        <div style={{ fontSize: 112, letterSpacing: -3, lineHeight: 1 }}>{SITE_NAME}</div>
        <div style={{ display: 'flex', fontSize: 52, marginTop: 28 }}>
          <span style={{ color: '#7dd3fc' }}>Full Control</span>
          <span>, all the time.</span>
        </div>
        <div style={{ fontSize: 30, marginTop: 40, color: '#94a3b8' }}>{SITE_DESCRIPTION}</div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Space Grotesk', data: await loadDisplayFont(), weight: 700, style: 'normal' }],
    },
  );
  return toJpegResponse(image);
}
