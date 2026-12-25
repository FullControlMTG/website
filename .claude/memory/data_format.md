---
name: Data folder format and frontmatter schemas
description: How content is structured in src/data/, slug derivation, local asset resolution, and all frontmatter field definitions
type: project
---

Each content item lives in its own folder: `src/data/{type}/{slug}/index.md`.

**Slug = folder name.** The filename is always `index.md`. `markdown.js` reads the directory listing and uses the directory name as the slug.

## Local image assets
Set any image field to `./assets/filename.jpg` in frontmatter. `markdown.js` resolves these to `/data/{type}/{slug}/assets/filename.jpg` — a public URL. The actual file must be placed at `public/data/{type}/{slug}/assets/filename.jpg` so Next.js serves it. External URLs (Scryfall, YouTube) pass through unchanged. Fields checked: `image`, `coverImage`, `thumbnail`.

## deck.txt — optional local decklist

Each deck folder can contain `src/data/decks/{slug}/deck.txt`. The page uses this when:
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

## Deck frontmatter — `src/data/decks/{slug}/index.md`
```yaml
title: "string"           # required
description: "string"     # required — used on cards and detail page
category: "Commander"     # required — format label
tags:                     # required — include color tags (White/Blue/Black/Red/Green); the gallery filter uses them
  - tag
colors: [U, R]            # expected on every deck (tests enforce it) — color identity, uppercase W U B R G in WUBRG order; [] = colorless
commander: "Name"         # optional — EDH only
moxfieldUrl: "https://moxfield.com/decks/aBcDeF"  # optional — ID is derived from this
image: "./assets/cover.jpg"  # optional — or Scryfall URL
publishedOn: "2025-01-15" # required — ISO date, used for sort order
updatedAt: "2025-03-01"   # optional
published: false          # optional — omit or set true to publish; false hides from all listings
featured: true            # optional — appears in hero carousel and homepage
```
### `colors` field
- Structured color identity read by features (share embeds, theme color) via `src/lib/colors.js`: `normalizeColors(raw)` returns a WUBRG-ordered uppercase array, or `null` when the field is absent or not a list; `deckThemeColor(colors)` returns the embed/theme hex.
- Absent field = unknown (treated as "no color info"). `[]` = explicitly colorless.
- Maintained by hand. Do not derive it from the decklist.
- **Authoring rule:** `colors` and the color tags in `tags` must always agree (`W`↔`White`, `U`↔`Blue`, `B`↔`Black`, `R`↔`Red`, `G`↔`Green`). Change both together. Color tags stay in `tags` because the gallery tag filter uses them. `src/lib/colors.test.mjs` fails if they drift.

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

## Blog post frontmatter — `src/data/blog/{slug}/index.md`
```yaml
title: "string"           # required
description: "string"     # required
author: "string"          # optional
publishedOn: "2025-03-01" # required
updatedAt: "2025-03-10"   # optional
published: false          # optional — omit or true to publish; false hides from all listings
tags:                     # required
  - strategy
coverImage: "./assets/cover.jpg"  # optional — or external URL
featured: true            # optional
```
Markdown body renders as the full post content.

## Content (YouTube) frontmatter — `src/data/content/{slug}/index.md`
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
