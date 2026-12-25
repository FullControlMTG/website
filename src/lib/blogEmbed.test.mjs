import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatShortDate, toIsoDate, postByline, titleFontSize, breakLigatures } from './blogEmbed.js';

test('formatShortDate formats in UTC so the day never shifts', () => {
  assert.equal(formatShortDate('2025-03-10'), 'Mar 10, 2025');
  assert.equal(formatShortDate(new Date('2025-03-23T00:00:00Z')), 'Mar 23, 2025');
});

test('formatShortDate returns null for missing or invalid dates', () => {
  assert.equal(formatShortDate(undefined), null);
  assert.equal(formatShortDate(''), null);
  assert.equal(formatShortDate('not a date'), null);
});

test('toIsoDate returns ISO strings and undefined for bad input', () => {
  assert.equal(toIsoDate('2025-03-10'), '2025-03-10T00:00:00.000Z');
  assert.equal(toIsoDate(undefined), undefined);
  assert.equal(toIsoDate('nope'), undefined);
});

test('postByline joins author and date, skipping missing parts', () => {
  assert.equal(postByline({ author: 'FullControlMTG', publishedOn: '2025-03-10' }), 'FullControlMTG · Mar 10, 2025');
  assert.equal(postByline({ author: 'FullControlMTG' }), 'FullControlMTG');
  assert.equal(postByline({ publishedOn: '2025-03-10' }), 'Mar 10, 2025');
  assert.equal(postByline({}), '');
  assert.equal(postByline(), '');
});

test('titleFontSize shrinks as titles get longer', () => {
  const short = titleFontSize('Short');
  const medium = titleFontSize('A History of Timeless Belcher and Some More');
  const long = titleFontSize('Understanding Your Lines: Combo Timing, Protection, and Finding Your Route to Victory');
  assert.ok(short > medium && medium > long);
  assert.equal(titleFontSize(), short);
});

test('breakLigatures splits Space Grotesk ligature pairs with a zero-width non-joiner', () => {
  assert.equal(breakLigatures('Letter'), 'Let‌ter');
  assert.equal(breakLigatures('office flip'), 'of‌f‌ice f‌lip');
  assert.equal(breakLigatures('Vintage Cube'), 'Vintage Cube');
});
