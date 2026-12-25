import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MTG_COLORS, COLOR_NAMES, normalizeColors, deckThemeColor } from './colors.js';
import { getAllDecks } from './markdown.js';

test('normalizeColors returns null for unknown input', () => {
  assert.equal(normalizeColors(undefined), null);
  assert.equal(normalizeColors(null), null);
  assert.equal(normalizeColors('UR'), null);
  assert.equal(normalizeColors({ U: true }), null);
});

test('normalizeColors keeps explicit colorless', () => {
  assert.deepEqual(normalizeColors([]), []);
});

test('normalizeColors uppercases, dedupes, orders WUBRG and drops invalid entries', () => {
  assert.deepEqual(normalizeColors(['u', 'r']), ['U', 'R']);
  assert.deepEqual(normalizeColors(['G', 'g', 'G']), ['G']);
  assert.deepEqual(normalizeColors(['G', 'R', 'B', 'U', 'W']), MTG_COLORS);
  assert.deepEqual(normalizeColors(['X', 'Blue', 1, null, 'C', 'b']), ['B']);
});

test('deckThemeColor maps colors to the contract palette', () => {
  assert.equal(deckThemeColor(null), '#7dd3fc');
  assert.equal(deckThemeColor([]), '#9ca3af');
  assert.equal(deckThemeColor(['W']), '#f5efd6');
  assert.equal(deckThemeColor(['U']), '#2f7fd1');
  assert.equal(deckThemeColor(['B']), '#8b7a99');
  assert.equal(deckThemeColor(['R']), '#e0442e');
  assert.equal(deckThemeColor(['G']), '#2e9e57');
  assert.equal(deckThemeColor(['U', 'R']), '#d4af37');
  assert.equal(deckThemeColor(MTG_COLORS), '#d4af37');
});

test('every deck has colors in WUBRG order matching its color tags', () => {
  const decks = getAllDecks();
  assert.ok(decks.length > 0);
  for (const { slug, frontmatter: fm } of decks) {
    const colors = normalizeColors(fm.colors);
    assert.ok(colors, `${slug} is missing a colors list`);
    assert.deepEqual(fm.colors, colors, `${slug} colors must be uppercase WUBRG order without duplicates`);
    const tagged = MTG_COLORS.filter((c) => fm.tags.includes(COLOR_NAMES[c]));
    assert.deepEqual(colors, tagged, `${slug} colors do not match its color tags`);
  }
});
