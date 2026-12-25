import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'path';
import {
  CONTENT_DIR, CONTENT_TYPES, IMAGE_EXTS, assetFileFromUrl, assetUrl, itemDir, resolveLocalImage,
} from './contentPaths.js';

function captureWarnings(fn) {
  const warnings = [];
  const original = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  try {
    return { result: fn(), warnings };
  } finally {
    console.warn = original;
  }
}

test('CONTENT_TYPES maps engine types to folders', () => {
  assert.deepEqual(CONTENT_TYPES, { decks: 'decks', blog: 'blog', content: 'videos' });
  assert.equal(IMAGE_EXTS['.png'], 'image/png');
});

test('itemDir and assetUrl use the folder name, not the engine type', () => {
  assert.equal(itemDir('content', 'x'), path.join(CONTENT_DIR, 'videos', 'x'));
  assert.equal(assetUrl('content', 'x', 'a.png'), '/data/videos/x/img/a.png');
  assert.equal(assetUrl('decks', 'izzet-delver', 'decklist.png'), '/data/decks/izzet-delver/img/decklist.png');
});

test('resolveLocalImage returns external URLs unchanged', () => {
  const url = 'https://cards.scryfall.io/art_crop/front/a.jpg';
  assert.equal(resolveLocalImage('decks', 'izzet-delver', url), url);
});

test('resolveLocalImage maps an existing ./img/ file to its asset URL', () => {
  assert.equal(
    resolveLocalImage('decks', 'izzet-delver', './img/decklist.png'),
    '/data/decks/izzet-delver/img/decklist.png',
  );
});

test('resolveLocalImage returns undefined and warns once for a missing file', () => {
  const { result, warnings } = captureWarnings(() => resolveLocalImage('decks', 'izzet-delver', './img/nope.png'));
  assert.equal(result, undefined);
  assert.deepEqual(warnings, ['[content] missing image: decks/izzet-delver/img/nope.png']);
});

test('resolveLocalImage rejects disallowed extensions even if the file exists', () => {
  // deck.txt exists one level up; ../ and non-image extensions must not resolve.
  const { result, warnings } = captureWarnings(() => resolveLocalImage('decks', 'izzet-delver', './img/../deck.txt'));
  assert.equal(result, undefined);
  assert.equal(warnings.length, 1);
  assert.equal(captureWarnings(() => resolveLocalImage('decks', 'izzet-delver', './img/decklist.txt')).result, undefined);
});

test('resolveLocalImage passes other refs through for back-compat', () => {
  assert.equal(resolveLocalImage('decks', 'x', '/some/absolute.png'), '/some/absolute.png');
  assert.equal(resolveLocalImage('decks', 'x', undefined), undefined);
});

test('assetFileFromUrl maps a valid URL to the file under CONTENT_DIR', () => {
  assert.equal(
    assetFileFromUrl('/data/decks/izzet-delver/img/decklist.png'),
    path.join(CONTENT_DIR, 'decks', 'izzet-delver', 'img', 'decklist.png'),
  );
});

test('assetFileFromUrl returns null for malformed URLs and disallowed extensions', () => {
  for (const url of [
    undefined,
    '',
    '/data/decks/izzet-delver/assets/decklist.png',
    '/data/decks/izzet-delver/img/sub/decklist.png',
    'https://example.com/data/decks/x/img/a.png',
    '/data/decks/izzet-delver/img/decklist.txt',
  ]) {
    assert.equal(assetFileFromUrl(url), null, String(url));
  }
});

test('assetFileFromUrl returns null for .. traversal', () => {
  assert.equal(assetFileFromUrl('/data/../package/img/a.png'), null);
  assert.equal(assetFileFromUrl('/data/decks/../img/a.png'), null);
  assert.equal(assetFileFromUrl('/data/decks/x/img/..'), null);
});
