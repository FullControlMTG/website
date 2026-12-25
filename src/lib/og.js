import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { IMAGE_EXTS, assetFileFromUrl } from './contentPaths.js';

export const OG_SIZE = { width: 1200, height: 630 };
// JPEG, not Satori's PNG: a photo-like 1200x630 PNG is ~0.8-1.2 MB, which some crawlers drop
// (WhatsApp ignores images over ~300 KB). The same image as JPEG is a small fraction of that.
export const OG_CONTENT_TYPE = 'image/jpeg';
const JPEG_QUALITY = 80;
const JPEG_BACKGROUND = '#0d0d1a';

const FONT_PATH = path.join(process.cwd(), 'src/assets/fonts/SpaceGrotesk-Bold.ttf');
// Satori only decodes PNG and JPEG, so other local formats yield null.
const OG_MIME_TYPES = new Set(['image/png', 'image/jpeg']);

export async function loadOgImageSrc(imagePath) {
  if (typeof imagePath !== 'string') return null;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const filePath = assetFileFromUrl(imagePath);
  if (!filePath) return null;
  const mime = IMAGE_EXTS[path.extname(filePath).toLowerCase()];
  if (!OG_MIME_TYPES.has(mime)) return null;

  try {
    const data = await fs.readFile(filePath);
    return `data:${mime};base64,${data.toString('base64')}`;
  } catch {
    return null;
  }
}

export async function loadDisplayFont() {
  const data = await fs.readFile(FONT_PATH);
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
}

export function encodeJpeg(image) {
  return sharp(image).flatten({ background: JPEG_BACKGROUND }).jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
}

export async function toJpegResponse(imageResponse) {
  const jpeg = await encodeJpeg(Buffer.from(await imageResponse.arrayBuffer()));
  const headers = new Headers(imageResponse.headers);
  headers.set('Content-Type', OG_CONTENT_TYPE);
  return new Response(jpeg, { headers });
}
