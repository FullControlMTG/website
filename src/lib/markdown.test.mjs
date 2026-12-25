import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { compareRecentItems, getRecentItems } from './markdown.js';

const item = (type, slug, publishedOn) => ({ type, slug, publishedOn });

test('compareRecentItems sorts newest first, then deck > video > blog, then slug', () => {
  const items = [
    item('blog', 'a', '2026-03-29'),
    item('deck', 'b', '2026-03-29'),
    item('video', 'a', '2026-03-29'),
    item('deck', 'a', '2026-03-29'),
    item('blog', 'z', '2026-04-01'),
    item('deck', 'old', '2024-01-01'),
  ];
  const order = items.sort(compareRecentItems).map((i) => `${i.type}:${i.slug}`);
  assert.deepEqual(order, ['blog:z', 'deck:a', 'deck:b', 'video:a', 'blog:a', 'deck:old']);
});

test('getRecentItems respects limit and default of 15', () => {
  assert.equal(getRecentItems(3).length, 3);
  assert.ok(getRecentItems().length <= 15);
});

test('getRecentItems returns contract-shaped items in sorted order', () => {
  const items = getRecentItems(100);
  assert.deepEqual(items, [...items].sort(compareRecentItems));
  const expected = {
    deck: { cta: 'View Decklist', href: (i) => `/decks/${i.slug}` },
    video: { cta: 'Watch Now', tag: 'Video', href: /^https:\/\// },
    blog: { cta: 'Read Post', tag: 'Blog', href: (i) => `/blog/${i.slug}` },
  };
  for (const i of items) {
    const e = expected[i.type];
    assert.ok(e, `unknown type ${i.type}`);
    assert.equal(i.cta, e.cta);
    if (e.href instanceof RegExp) assert.match(i.href, e.href);
    else assert.equal(i.href, e.href(i));
    if (e.tag) assert.equal(i.tag, e.tag);
    assert.ok(i.title && i.tag && i.publishedOn, `${i.type}:${i.slug} missing fields`);
  }
  assert.equal(new Set(items.map((i) => i.type)).size, 3, 'mixes all three types');
});

test('getRecentItems excludes published: false items', () => {
  const dataDir = path.join(process.cwd(), 'src/data');
  const typeMap = { decks: 'deck', content: 'video', blog: 'blog' };
  const unpublished = Object.entries(typeMap).flatMap(([dir, type]) =>
    fs.readdirSync(path.join(dataDir, dir)).filter((slug) => {
      const raw = fs.readFileSync(path.join(dataDir, dir, slug, 'index.md'), 'utf-8');
      return yaml.load(raw.split(/^---$/m)[1])?.published === false;
    }).map((slug) => `${type}:${slug}`),
  );
  assert.ok(unpublished.length > 0, 'fixture data has no published: false items to check');
  const keys = new Set(getRecentItems(1000).map((i) => `${i.type}:${i.slug}`));
  for (const key of unpublished) assert.ok(!keys.has(key), `${key} should be excluded`);
});
