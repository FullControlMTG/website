import { ImageResponse } from 'next/og';
import { getAllPosts, getPostBySlug } from '@/lib/markdown';
import { OG_CONTENT_TYPE, OG_SIZE, loadDisplayFont, loadOgImageSrc, toJpegResponse } from '@/lib/og';
import { SITE_NAME } from '@/lib/site';
import { breakLigatures, postByline, titleFontSize } from '@/lib/blogEmbed';

export const alt = `${SITE_NAME} blog post`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

const fill = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' };

export default async function BlogOpengraphImage({ params }) {
  const { slug } = await params;
  const fm = getPostBySlug(slug)?.frontmatter ?? {};
  const title = fm.title ?? SITE_NAME;
  const byline = postByline(fm);
  const cover = await loadOgImageSrc(fm.coverImage);

  const image = new ImageResponse(
    (
      <div
        style={{
          ...size,
          display: 'flex',
          position: 'relative',
          background: 'linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)',
          fontFamily: 'Space Grotesk',
          color: '#ffffff',
        }}
      >
        {cover && (
          <img src={cover} alt="" width={size.width} height={size.height} style={{ ...fill, objectFit: 'cover' }} />
        )}
        {cover && (
          <div
            style={{
              ...fill,
              background: 'linear-gradient(to top, rgba(13, 13, 26, 0.9) 0%, rgba(13, 13, 26, 0.4) 100%)',
            }}
          />
        )}
        <div
          style={{
            ...fill,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '56px 72px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 8, height: 40, borderRadius: 4, background: '#e94560', marginRight: 18 }} />
            <div style={{ fontSize: 34, letterSpacing: -0.5 }}>{SITE_NAME}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'block',
                fontSize: titleFontSize(title),
                lineHeight: 1.1,
                letterSpacing: -1.5,
                lineClamp: 3,
              }}
            >
              {breakLigatures(title)}
            </div>
            {byline && <div style={{ fontSize: 32, marginTop: 24, color: '#7dd3fc' }}>{breakLigatures(byline)}</div>}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: 'Space Grotesk', data: await loadDisplayFont(), weight: 700, style: 'normal' }],
    },
  );
  return toJpegResponse(image);
}
