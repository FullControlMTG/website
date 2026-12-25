import fs from 'fs/promises';
import path from 'path';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const FONT_PATH = path.join(process.cwd(), 'src/assets/fonts/SpaceGrotesk-Bold.ttf');
const MIME_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

export async function loadOgImageSrc(imagePath) {
  if (typeof imagePath !== 'string') return null;
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const filePath = path.join(PUBLIC_DIR, imagePath);
  const mime = MIME_TYPES[path.extname(filePath).toLowerCase()];
  if (!mime || !filePath.startsWith(PUBLIC_DIR + path.sep)) return null;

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
