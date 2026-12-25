---
name: Design decisions and conventions
description: Visual design language, component conventions, and non-obvious implementation choices made during development
type: project
---

## Visual language
- **Aquatic theme** — dark navy backgrounds, sky-blue primary accent (`#7dd3fc`), red CTAs (`#e94560`), teal link color (`#4ecdc4`)
- **No gold/yellow** — was gold originally, replaced with blue to avoid competing with white text
- **Space Grotesk** for all headings (`font-display` Tailwind utility). Inter for body. No serif fonts.
- Hardcoded hex values used throughout components (not CSS variables) — the vars in `@theme` exist for documentation and potential utility-class use, but components reference hex directly
- **Link color (`#4ecdc4`)** — muted teal, distinct from the sky-blue header color. Used for prose links and `[[Card Name]]` references. CTAs/buttons keep the red accent (`#e94560`).

## Landing page layout
Uniform, stacked sections that reflow cleanly at any width (the old asymmetric bento grid with fixed row heights was dropped — it broke on mobile and odd aspect ratios):
1. **Hero carousel** — full-width, `min(75svh, 620px)` tall (min 440px). Text bottom-aligned on mobile, centred on `md+`. Swipe on touch, arrows on `md+`, pauses on hover, timer resets on any navigation. Only the active slide's background is rendered (deck images are ~3MB each). Slides come from `getRecentItems(15)`: the 15 newest published decks, videos and blog posts mixed by date, not just `featured` items.
2. **Intro + explore tiles** — tagline plus three equal tiles (Decklists / Videos / Blog) with live counts; blurbs hidden on mobile so tiles stay a compact 3-up row.
3. **Latest Decks / Latest Videos / From the Blog** — reuse `DeckCard` / `VideoCard` / `BlogCard`. `CardRow` (local to `page.jsx`) is a horizontal snap-scroll strip on mobile and a grid from `sm` up (decks 2→4 cols, videos/blog 3 cols).
4. **About / Support CTA band** — closing panel.

## Component conventions
- `DeckCard` / `BlogCard` / `VideoCard` — gallery card components, consistent hover lift + border glow
- `ShareButton` — the only client piece of share UI; server components (deck/blog pages, `VideoCard`) render it with an absolute `url` (`absoluteUrl()` for site pages; `fm.youtubeUrl` for videos, which have no page). Pass `label="Share"` for icon + text; omit it for icon-only. Never nest it inside a card's `<a>`.
- `HeroCarousel` — self-contained with auto-advance timeout (re-armed per slide); cleans up on unmount; handles internal (`next/link`) and external (`<a target="_blank">`) CTAs
- Gallery pages (Decks, Blog, Content) pass data from server page → client gallery component (`DeckGallery`, `BlogGallery`, `ContentGallery`) which handles search + tag filter state
- `DeckDetail` fetches Moxfield first; on failure falls back to `deck.txt`; gracefully degrades to a Moxfield link if neither is available
- `CardStack` — renders N cards stacked vertically with 85% overlap via `clip-path inset`. Clip values are runtime-computed (JS, not CSS) because they reference CSS custom properties set by `DeckSpread`. Each card is an `<a>` linking to Scryfall. Hover expands the card to full height.
- `DeckSpread` — `'use client'`; measures container width via `ResizeObserver`, derives column count (`min(4, floor(w / 120px))`), sets `--deck-card-w/h/strip-h` as inline CSS variables so columns always fill the box exactly. Cards are distributed sequentially across columns so same-name cards stay together.
- `DecklistViewer` — server component; no type grouping; expands each card entry into N individual copies; passes the flat list to `DeckSpread`. Commanders are rendered separately at full size above the spread.
- **Layout principle**: dimensions are derived from container width, not hardcoded breakpoints. `DeckSpread` is the canonical example — card width = `containerWidth / numCols`.

## Markdown data layer (src/lib/markdown.js)
- `fs.readdirSync` + `fs.readFileSync` — server-only, runs at request time (or build time for static pages); reads from `itemDir(...)` in `src/lib/contentPaths.js`
- Slug = folder name (parent of `index.md`)
- `IMAGE_FIELDS = ['image', 'coverImage', 'thumbnail']` — resolved from `./img/x` to `/data/{folder}/{slug}/img/x` via `resolveLocalImage`; a missing file deletes the field (plus a build warning) so consumers render their fallback. Body `](./img/x)` refs are rewritten the same way (removed if missing)
- Local image files live in `content/{folder}/{slug}/img/` and are served by `src/app/data/[type]/[slug]/img/[file]/route.js` — no copy into `public/`
- `src/lib/og.js#loadOgImageSrc` maps `/data/...` URLs back to files with `assetFileFromUrl`; it does not read `public/`
- No gray-matter — still uses js-yaml for consistency and simplicity
- `getRecentItems(limit)` — merges all three types into a normalized slide shape (`type, slug, title, description, image, tag, href, cta, publishedOn`), sorted by `publishedOn` desc; ties break deck → video → blog, then slug. Tests in `markdown.test.mjs` (`npm test`, node:test, no extra deps)

## Share embeds
- Canonical URL is the apex `https://fullcontrolmtg.com` (Traefik only routes the apex). `metadataBase` is set once in the root layout from `SITE_URL`.
- Embed images use the `opengraph-image.jsx` file convention and must be statically generated at build; pages never set `openGraph.images` by hand.
- Theme color goes through `viewport` / `generateViewport`, not `metadata`.
- Page titles keep the `"<Title> — FullControlMTG"` format (root template is `'%s'`); `og:title` on detail pages should be the bare title.
- A page-level `openGraph` replaces the root object (no deep merge), so repeat `siteName`/`type`/`locale` when overriding it. Same for `twitter` (repeat `card: 'summary_large_image'`, otherwise it falls back to `summary`).
- OG image `alt` is a static export. A per-page alt needs `generateImageMetadata`, which changes the image URL to `/opengraph-image/<id>`, so deck images use a generic alt.
- Deck embed: cover image with `object-fit: contain` on `#0d0d1a`, no overlay; Discord bar uses the site-wide `BRAND_THEME_COLOR` (no per-deck color rules).
- `next/og` (satori) needs a static TTF, not the variable Google font, hence the committed `src/assets/fonts/SpaceGrotesk-Bold.ttf`.

## Card reference system (`[[Card Name]]`)
- `src/lib/parseMarkdown.js` — marked configured with a custom inline extension; converts `[[Card Name]]` → `<span class="mtg-card-ref" data-card="Card Name">Card Name</span>`
- `src/components/ui/MarkdownContent.jsx` — `'use client'`; renders HTML via `dangerouslySetInnerHTML`; intercepts `mousemove` on `[data-card]` spans; shows Scryfall card image tooltip following the cursor with viewport clamping
- Uses `requestAnimationFrame` for smooth tooltip updates
- Both deck detail and blog post pages use `parseMarkdown` + `<MarkdownContent>` instead of raw `marked.parse` + `dangerouslySetInnerHTML`
- `.mtg-card-ref` in `globals.css` — teal color (`var(--color-link)`), `cursor: help`, no underline

## Comments policy
Only a few comments exist in the codebase, all explaining non-obvious constraints:
1. `lib/moxfield.js` — unofficial API, server-side only note
2. `lib/markdown.js` — why js-yaml instead of gray-matter
3. `app/contact/ContactForm.jsx` — form backend hookup needed
4. `lib/blogEmbed.js` — why `breakLigatures` exists (Satori ligature measuring bug)
JSX section labels and JSDoc blocks were deliberately removed.
