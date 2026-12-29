import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import { execFileSync } from 'child_process';
import path from 'path';
import yaml from 'js-yaml';
import { compareRecentItems, getAllDecks, getRecentItems } from './markdown.js';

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
  const dataDir = path.join(process.cwd(), 'content');
  const typeMap = { decks: 'deck', videos: 'video', blog: 'blog' };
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

// Loads markdown.js with cwd set to a temporary fixture so CONTENT_DIR points at it.
function loadFixtureDecks(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'content-fixture-'));
  try {
    for (const [rel, data] of Object.entries(files)) {
      const file = path.join(root, 'content', rel);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, data);
    }
    const moduleUrl = new URL('./markdown.js', import.meta.url).href;
    const script = `const m = await import(${JSON.stringify(moduleUrl)}); console.log(JSON.stringify(m.getAllDecks()));`;
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: root, encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return JSON.parse(out);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('missing local images are dropped from frontmatter and body; existing ones resolve', () => {
  const md = (image, body) => `---\ntitle: T\nimage: "${image}"\npublishedOn: "2026-01-01"\n---\n${body}\n`;
  const decks = loadFixtureDecks({
    'decks/ghost/index.md': md('./img/missing.png', 'Before ![gone](./img/missing.png) after'),
    'decks/real/index.md': md('./img/cover.png', '![cover](./img/cover.png "Cover")'),
    'decks/real/img/cover.png': 'png',
  });
  const ghost = decks.find((d) => d.slug === 'ghost');
  const real = decks.find((d) => d.slug === 'real');
  assert.ok(!('image' in ghost.frontmatter), 'missing image field is removed');
  assert.equal(ghost.body.trim(), 'Before  after');
  assert.equal(real.frontmatter.image, '/data/decks/real/img/cover.png');
  assert.equal(real.body.trim(), '![cover](/data/decks/real/img/cover.png "Cover")');
});

test('body image rewrite only touches the link target, not matching alt text', () => {
  const md = '---\ntitle: T\npublishedOn: "2026-01-01"\n---\n![see ./img/cover.png](./img/cover.png)\n';
  const [deck] = loadFixtureDecks({ 'decks/real/index.md': md, 'decks/real/img/cover.png': 'png' });
  assert.equal(deck.body.trim(), '![see ./img/cover.png](/data/decks/real/img/cover.png)');
});

test('published decks that ship img/decklist.png set it as their frontmatter image', () => {
  for (const { slug, frontmatter } of getAllDecks()) {
    const asset = path.join(process.cwd(), 'content', 'decks', slug, 'img', 'decklist.png');
    if (!fs.existsSync(asset)) continue;
    assert.equal(frontmatter.image, `/data/decks/${slug}/img/decklist.png`, `${slug} is missing image: "./img/decklist.png"`);
  }
});
