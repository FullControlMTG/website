import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { OG_CONTENT_TYPE, OG_SIZE, encodeJpeg, toJpegResponse } from './og.js';

const { width, height } = OG_SIZE;

// Random noise compresses like a photo-heavy cover, unlike a flat test image.
function noisyRgbaPng() {
  const raw = Buffer.alloc(width * height * 4);
  let seed = 1;
  for (let i = 0; i < raw.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    raw[i] = seed >>> 24;
  }
  return sharp(raw, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

test('OG images are served as JPEG', () => {
  assert.equal(OG_CONTENT_TYPE, 'image/jpeg');
});

test('encodeJpeg keeps the 1200x630 size, drops alpha and shrinks the payload', async () => {
  const png = await noisyRgbaPng();
  const jpeg = await encodeJpeg(png);
  const meta = await sharp(jpeg).metadata();
  assert.equal(meta.format, 'jpeg');
  assert.equal(meta.width, width);
  assert.equal(meta.height, height);
  assert.equal(meta.hasAlpha, false);
  assert.ok(jpeg.length < png.length, `jpeg ${jpeg.length}B should be smaller than png ${png.length}B`);
});

test('toJpegResponse re-encodes an image response body as JPEG and keeps its other headers', async () => {
  const png = await noisyRgbaPng();
  const cacheControl = 'public, immutable, no-transform, max-age=31536000';
  const res = await toJpegResponse(
    new Response(png, { headers: { 'Content-Type': 'image/png', 'Cache-Control': cacheControl } }),
  );
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.equal(res.headers.get('cache-control'), cacheControl);
  const meta = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
  assert.equal(meta.format, 'jpeg');
  assert.equal(meta.width, width);
});
