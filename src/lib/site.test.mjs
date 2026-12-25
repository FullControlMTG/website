import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SITE_URL, absoluteUrl } from './site.js';
import { loadOgImageSrc, loadDisplayFont } from './og.js';

test('SITE_URL has no trailing slash', () => {
  assert.equal(SITE_URL, 'https://fullcontrolmtg.com');
});

test('absoluteUrl prefixes site paths with SITE_URL', () => {
  assert.equal(absoluteUrl('/decks/x'), 'https://fullcontrolmtg.com/decks/x');
  assert.equal(absoluteUrl('/'), 'https://fullcontrolmtg.com/');
  assert.equal(absoluteUrl('blog/post'), 'https://fullcontrolmtg.com/blog/post');
});

test('absoluteUrl passes http(s) URLs through unchanged', () => {
  const https = 'https://cards.scryfall.io/art_crop/front/a.jpg';
  const http = 'http://example.com/x';
  assert.equal(absoluteUrl(https), https);
  assert.equal(absoluteUrl(http), http);
});

test('loadOgImageSrc returns a PNG data URL for a local public asset', async () => {
  const src = await loadOgImageSrc('/data/decks/izzet-delver/assets/decklist.png');
  assert.match(src, /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/);
});

test('loadOgImageSrc returns http(s) URLs unchanged', async () => {
  const url = 'https://cards.scryfall.io/art_crop/front/a.jpg';
  assert.equal(await loadOgImageSrc(url), url);
});

test('loadOgImageSrc returns null for missing, undefined or unsupported paths', async () => {
  assert.equal(await loadOgImageSrc('/data/decks/nope/assets/missing.png'), null);
  assert.equal(await loadOgImageSrc(undefined), null);
  assert.equal(await loadOgImageSrc('/data/decks/izzet-delver/assets/decklist.txt'), null);
  assert.equal(await loadOgImageSrc('/../package.json'), null);
});

test('loadDisplayFont returns the TTF as an ArrayBuffer', async () => {
  const font = await loadDisplayFont();
  assert.ok(font instanceof ArrayBuffer);
  assert.ok(font.byteLength > 0);
});
