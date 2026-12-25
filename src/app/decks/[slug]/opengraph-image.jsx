import { ImageResponse } from 'next/og';
import { getAllDecks, getDeckBySlug } from '@/lib/markdown';
import { OG_CONTENT_TYPE, OG_SIZE, loadDisplayFont, loadOgImageSrc, toJpegResponse } from '@/lib/og';
import { SITE_NAME } from '@/lib/site';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
// Static on purpose: a per-deck alt needs generateImageMetadata, which moves the URL to /opengraph-image/<id>.
export const alt = `${SITE_NAME} decklist`;

export async function generateStaticParams() {
  return getAllDecks().map((d) => ({ slug: d.slug }));
}

function CoverImage({ src }) {
  return (
    <img
      src={src}
      alt=""
      width={OG_SIZE.width}
      height={OG_SIZE.height}
      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
    />
  );
}

function TitleFallback({ title }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 96px',
        fontFamily: 'Space Grotesk',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 96, lineHeight: 1.05, letterSpacing: -2, color: '#ffffff' }}>{title}</div>
      <div style={{ fontSize: 40, marginTop: 32, color: '#7dd3fc' }}>{SITE_NAME}</div>
    </div>
  );
}

export default async function DeckOpengraphImage({ params }) {
  const { slug } = await params;
  const fm = getDeckBySlug(slug)?.frontmatter ?? {};
  const src = await loadOgImageSrc(fm.image);

  const image = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0d0d1a',
        }}
      >
        {src ? <CoverImage src={src} /> : <TitleFallback title={fm.title ?? SITE_NAME} />}
      </div>
    ),
    {
      ...size,
      fonts: src ? undefined : [{ name: 'Space Grotesk', data: await loadDisplayFont(), weight: 700, style: 'normal' }],
    },
  );
  return toJpegResponse(image);
}
