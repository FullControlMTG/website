import fs from 'fs';
import path from 'path';

// Server-only. No Next imports so `node --test` can load it.

export const CONTENT_DIR = path.join(process.cwd(), 'content');

// Engine type key -> folder name under CONTENT_DIR.
export const CONTENT_TYPES = { decks: 'decks', blog: 'blog', content: 'videos' };

export const IMAGE_EXTS = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};

const LOCAL_IMG_PREFIX = './img/';
const ASSET_URL_RE = /^\/data\/([^/]+)\/([^/]+)\/img\/([^/]+)$/;

function folderOf(type) {
  return CONTENT_TYPES[type] ?? type;
}

function isImageFile(file) {
  return Object.hasOwn(IMAGE_EXTS, path.extname(file).toLowerCase());
}

export function itemDir(type, slug) {
  return path.join(CONTENT_DIR, folderOf(type), slug);
}

export function assetUrl(type, slug, file) {
  return `/data/${folderOf(type)}/${slug}/img/${file}`;
}

export function assetFileFromUrl(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(ASSET_URL_RE);
  if (!match) return null;
  const [, folder, slug, file] = match;
  if ([folder, slug, file].some((s) => s === '.' || s === '..')) return null;
  if (!isImageFile(file)) return null;
  const filePath = path.resolve(CONTENT_DIR, folder, slug, 'img', file);
  if (!filePath.startsWith(CONTENT_DIR + path.sep)) return null;
  return filePath;
}

export function resolveLocalImage(type, slug, ref) {
  if (typeof ref !== 'string' || !ref.startsWith(LOCAL_IMG_PREFIX)) return ref;
  const file = ref.slice(LOCAL_IMG_PREFIX.length);
  const filePath = path.join(itemDir(type, slug), 'img', file);
  if (!file.includes('/') && isImageFile(file) && fs.existsSync(filePath)) {
    return assetUrl(type, slug, file);
  }
  console.warn(`[content] missing image: ${folderOf(type)}/${slug}/img/${file}`);
  return undefined;
}
