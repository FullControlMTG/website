import fs from 'fs';
import path from 'path';
import { CONTENT_TYPES, IMAGE_EXTS, assetFileFromUrl, itemDir } from '@/lib/contentPaths';
import { getAllContent, getAllDecks, getAllPosts } from '@/lib/markdown';

// Serves content/<folder>/<slug>/img/<file> at /data/<folder>/<slug>/img/<file>.
export const dynamic = 'force-static';
export const dynamicParams = false;

const PUBLISHED = { decks: getAllDecks, blog: getAllPosts, content: getAllContent };

function listImages(type, slug) {
  const dir = path.join(itemDir(type, slug), 'img');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && Object.hasOwn(IMAGE_EXTS, path.extname(e.name).toLowerCase()))
    .map((e) => e.name);
}

export function generateStaticParams() {
  return Object.entries(PUBLISHED).flatMap(([type, getAll]) =>
    getAll().flatMap(({ slug }) =>
      listImages(type, slug).map((file) => ({ type: CONTENT_TYPES[type], slug, file })),
    ),
  );
}

function isPublishedImage({ type, slug, file }) {
  return generateStaticParams().some((p) => p.type === type && p.slug === slug && p.file === file);
}

export async function GET(_request, { params }) {
  const p = await params;
  const filePath = isPublishedImage(p) && assetFileFromUrl(`/data/${p.type}/${p.slug}/img/${p.file}`);
  if (!filePath) return new Response('Not Found', { status: 404 });
  const data = await fs.promises.readFile(filePath);
  return new Response(data, {
    headers: {
      'Content-Type': IMAGE_EXTS[path.extname(filePath).toLowerCase()],
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
