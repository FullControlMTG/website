---
name: Data folder format and frontmatter schemas
description: How content is structured in content/, slug derivation, local image resolution and serving, and all frontmatter field definitions
type: project
---

All content lives in the top-level `content/` folder, one folder per item:

```
content/
  decks/<slug>/index.md      required
  decks/<slug>/deck.txt      optional
  decks/<slug>/img/<file>    optional
  blog/<slug>/index.md
  blog/<slug>/img/<file>     optional
  videos/<slug>/index.md
  videos/<slug>/img/<file>   optional (allowed, none today)
```

**Slug = folder name.** The filename is always `index.md`. `markdown.js` reads the directory listing and uses the directory name as the slug. Paths are built by `src/lib/contentPaths.js` (`CONTENT_DIR`, `itemDir(type, slug)`).

**Video folder name:** the video type's folder is `content/videos/`, but the engine type key, the `/content` route, the page names, `getAllContent()` / `getContentBySlug()` / `getFeaturedContent()` and the `video` recent-item type all keep the `content` name. `CONTENT_TYPES` maps engine type key → folder: `{ decks: 'decks', blog: 'blog', content: 'videos' }`.

## Local images
Put image files in the item's `img/` folder and reference them as `./img/<file>`:
- **Frontmatter:** `image`, `coverImage` and `thumbnail` accept `./img/<file>`.
- **Markdown body:** `![alt](./img/<file>)` resolves the same way.

Both go through `resolveLocalImage(type, slug, ref)` and become the public URL `/data/<folder>/<slug>/img/<file>` (e.g. `/data/decks/izzet-delver/img/decklist.png`). External `http(s)://` URLs (Scryfall, YouTube) and other absolute URLs pass through unchanged.

Allowed extensions (`IMAGE_EXTS`): `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.avif`.

**Serving:** Next serves the files straight from `content/` through the route handler `src/app/data/[type]/[slug]/img/[file]/route.js` (statically generated for published items only, long-lived immutable cache headers, 404 for anything else). There is no copy/sync step and nothing is generated into `public/`.

**Missing images:** if a `./img/<file>` ref points at a file that doesn't exist (or has an unsupported extension), the build logs `[content] missing image: <folder>/<slug>/img/<file>` and:
- a frontmatter field is **dropped**, so the UI renders its usual no-image fallback (never a broken `<img>`);
- a body image's markdown is removed.

## deck.txt — optional local decklist

Each deck folder can contain `content/decks/{slug}/deck.txt`. The page uses this when:
- Moxfield is unreachable / returns an error, OR
- `moxfieldUrl` is absent

**Purposes:**
1. Moxfield fallback — deck renders locally instead of showing a dead link
2. Custom card ordering — cards display in file order; no automatic grouping

**Parsed by** `src/lib/parseDeckTxt.js`. Supported formats:
- MTGA export: `4 Card Name (SET) 123` — captures set + collector number for direct Scryfall lookup
- Simple / MTGO: `4 Card Name`

Section headers recognised (case-insensitive): `Deck` → mainboard, `Commander`, `Sideboard`, `Companion` → sideboard, `About` / `Maybeboard` → ignored.

Inline `*CMDR*` marker also moves a card to the commanders pile.

After parsing, `src/lib/scryfall.js` enriches each card with `imageUrl` from `.cache/scryfall-cards.json` (pre-warmed at build time by `scripts/warm-cache.js`). MTGA cards also carry `set`/`collectorNumber` fields used to build the Scryfall card page link.

## Deck frontmatter — `content/decks/{slug}/index.md`
```yaml
title: "string"           # required
description: "string"     # required — used on cards and detail page
category: "Commander"     # required — format label
tags:                     # required — include color tags (White/Blue/Black/Red/Green); the gallery filter uses them
  - tag
colors: [U, R]            # optional — hand-maintained color identity, uppercase W U B R G in WUBRG order; [] = colorless
commander: "Name"         # optional — EDH only
moxfieldUrl: "https://moxfield.com/decks/aBcDeF"  # optional — ID is derived from this
image: "./img/cover.jpg"  # optional — or Scryfall URL
publishedOn: "2025-01-15" # required — ISO date, used for sort order
updatedAt: "2025-03-01"   # optional
published: false          # optional — omit or set true to publish; false hides from all listings
featured: true            # optional — appears in hero carousel and homepage
```
### `colors` field
- Hand-maintained color identity. Not read by any code and not validated; if it is wrong, it is wrong.
- Color tags in `tags` drive the gallery filter independently.

The markdown body uses a standard section template:

```markdown
## Overview
(deck summary)

## Win Conditions
(how the deck wins)

## Pilot Notes
### Note 1
(tips, each note is an H3 subsection)

## Cards to Watch
(standout cards, free-form)

## Updates
### {Month Day, Year} | {Title}
(changelog entries, newest first, each update is an H3 with date and title)
```

## Blog post frontmatter — `content/blog/{slug}/index.md`
```yaml
title: "string"           # required
description: "string"     # required
author: "string"          # optional
publishedOn: "2025-03-01" # required
updatedAt: "2025-03-10"   # optional
published: false          # optional — omit or true to publish; false hides from all listings
tags:                     # required
  - strategy
coverImage: "./img/cover.jpg"  # optional — or external URL
featured: true            # optional
```
Markdown body renders as the full post content.

## Content (YouTube) frontmatter — `content/videos/{slug}/index.md`
```yaml
title: "string"           # required
description: "string"     # required
youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"  # required — ID and thumbnail are derived from this in markdown.js
relatedDeckSlug: "deck-slug"     # optional — links to /decks/{slug}
tags:                     # required
  - deck-tech
publishedOn: "2025-02-10" # required
published: false          # optional — omit or true to publish; false hides from all listings
featured: true            # optional
```
`markdown.js` extracts `youtubeId` from the `?v=` query param and synthesizes `thumbnail` as `https://img.youtube.com/vi/{id}/maxresdefault.jpg` — no need to specify either in the file.

## `featured` field
Items with `featured: true` appear in:
- Hero carousel (decks and content)
- Homepage bento hub / featured sections
- "From the Blog" editorial strip (blog posts)
