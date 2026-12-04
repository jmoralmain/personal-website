# Gallery Page: Plan

> Status: **v1 built.** The page is `gallery.html`, the entry is `js/gallery.js`,
> the view is `js/ui/gallery.js`, and the styles are in the `Gallery` block of
> `css/style.css`. The index generator (`scripts/refresh_r2_index.py`) now
> records `w`/`h`. The spec was reviewed by three subagents (design, structure,
> product/perf) before building. §"Review changes" lists what they changed.
> Decisions D1–D7 were made at build time (below).

## The goal (in Jeffrey's words)

> "A gallery page where you can just scroll and see the photos in a more
> traditional format."

The globe is the main experience: you explore it, find things, and lean in.
The gallery is the opposite mode. It is a plain, quiet page that shows every
photo at once, in order, by scrolling. It's for the visitor who wants to *see
the work* rather than *explore a place*.

## Why this doesn't violate "explore, don't scroll"

1. **The globe stays the landing page.** The gallery is a quiet mono `gallery`
   link under `about` in the globe's top bar.
2. **The globe stays free of gallery code.** It's a separate HTML page with no
   Three.js. The only shared files touched are `ui/lightbox.js` (focus return
   on close, which helps the globe too), `content/r2loader.js` (passes `w`/`h`
   through, which the globe ignores), and one link in `index.html`.
   Dragging can't get worse.
3. **It fills gaps we already owe.** The cross-cutting requirements ask for a
   keyboard path and all content reachable at 375px. Phase 4 asks for a
   low-power fallback. This page meets all three.

## What v1 does

- One page, one section per region in `REGIONS` order (label, colored dot,
  `body` blurb). Regions with 0 photos are hidden (Professional today).
- A sticky region jump strip that reuses the globe's `.region-jump` style.
  `gallery.html#climbing` deep-links to a section.
- Justified rows with no cropping. Click or Enter opens the shared lightbox.
  Esc closes it and returns focus to the photo.
- Blur-up from the index's `preview` data URI, then a 350ms fade to the photo.
  The swap is instant with reduced motion.
- Photos only (D3). No captions in the grid. Title and caption show in the
  lightbox, as on the globe.

## Content: zero new authoring

The gallery reads only shared data: `REGIONS` and `loadFolderTiles()`, the
same calls the globe makes. Uploading a photo to R2 shows it in both places
after the next index refresh. Pinned `TILES` (empty today, and positional by
nature) are not shown in v1.

The index gained `w`/`h`, the **displayed** pixel size. The refresh script swaps
them for EXIF orientations 5–8, because phone portraits are stored sideways. It
reads only the header, with no full decode. Existing entries are backfilled on
the next run without rebuilding their previews. The image is downloaded once,
only if a field is missing.

## Layout

Each photo is a flex item with grow and basis proportional to its aspect ratio
(`--ar = w / h`). The leftover width on a line is shared so that every photo on
that line ends up the same height. There is no layout JS:

```css
.gallery-grid  { display: flex; flex-wrap: wrap; align-items: flex-start; }
.gallery-grid::after { content: ''; flex: 999999 1 0; }  /* soaks up last-line slack */
.gallery-photo { flex: var(--ar) 1 calc(var(--ar) * var(--row-h)); aspect-ratio: var(--ar); }
```

`--row-h` is 260px on desktop and 120px at ≤600px, which puts two photos per
row on a phone. If an entry has no `w`/`h`, the cell starts at 4:3 and takes
the real shape when the photo loads.

## Loading

The page uses native `<img loading="lazy" decoding="async">` with
`width`/`height` attributes. A failed photo gets 2 spaced retries (1.2s, then
2.4s) to ride out `r2.dev` throttling. Then it shows the "unavailable" state.
The globe's `core/imageLoader.js` pool was considered and rejected (see review
changes).

## Module placement

```
gallery.html   → own entry; same #lightbox markup as index.html (lightbox.js binds ids at import)
js/gallery.js  → wiring only: REGIONS → loadFolderTiles → renderGallery
js/ui/gallery.js → DOM build + per-photo load/retry/failure; imports ui/lightbox.js
```

`ui → content` was already an existing edge (`ui/about.js`, `ui/coords.js`).
`ARCHITECTURE.md §5` now documents it, along with the second entry point.
`content/` imports nothing, so no cycle is possible. `ui/gallery.js` has no
per-type branching.

## Degradation contract

The rows are in `CLEAN_CODE.md`, under "Gallery …". The closed lightbox is
`visibility: hidden` after its fade, so its × button leaves the tab order. The cases are: loading,
failed after retries, no `w`/`h`, empty region, no photos at all, and unknown
hash.

## Verification

`verify/browser/smoke.mjs` drives `gallery.html`. It checks for one section and
one link per non-empty region, and that the photo count equals the number of
index entries (both derived from `r2-indexes/`). It also checks that the page
scrolls and that no photo is taller than 1.6× the row height (the last-row
spacer). Enter opens the lightbox, and Esc closes it with focus returned. At
375px there must be no horizontal overflow. The screenshots are
`/tmp/shot-gallery.png` and `/tmp/shot-gallery-mobile.png`.

## Decisions (made at build time)

- **D1: Roadmap slot.** This is a Phase 4 item, built now as a side task. It
  touches no Phase 2 files.
- **D2: `w`/`h` in the index.** Yes, with EXIF orientation handled.
- **D3: Photos only.** Future PDFs and essays won't appear here. If they need a
  list view, that's a separate "writing" page.
- **D4: Thumbnails.** Later. The Action's R2 token scope for writes is unknown
  and can't be seen from the repo. Doing this needs: a write-scoped token, a
  `_thumbs/` prefix (already skipped by the `Delimiter="/"` listing), `thumb`
  preserved across refreshes, a `ContentType` on upload, and pruning thumbs of
  deleted originals. Until then, the cheapest big win is the custom domain
  already documented in `CONTENT_GUIDE.md`, which removes the `r2.dev` rate
  limit.
- **D5: Lightbox prev/next.** Deferred to v1.1 (unchecked on `FEATURE_MAP.md`).
- **D6: Order.** Index order (filename) for now. When it's wanted: the script
  stores a `taken` field (EXIF DateTimeOriginal, falling back to filename), and
  **only the gallery sorts by it**. Re-sorting `index.json` itself would
  rearrange the globe, because `scatter.js` places photos in index order.
- **D7: One page with sections.** Yes, with hash links.

## Review changes (what the subagent review caught)

1. **The page couldn't scroll.** The globe locks `body` to one viewport
   (`overflow:hidden`, `100dvh`) and paints its bloom there.
   `body.gallery` / `html.gallery-page` undo that and use the flat
   `--room-light`.
2. **The last row stretched.** A lone final photo grew to full width. Fixed
   with the `::after` spacer and `align-items: flex-start`.
3. **EXIF orientation.** Pillow's `.size` is the stored size, not the displayed
   one, so the swap above is needed. The existing *preview* generator has the
   same issue: blur-ups of rotated photos are cropped sideways. That's
   pre-existing and not fixed here. Fixing it means applying the orientation in
   `make_preview` and bumping `PREVIEW_VERSION`.
4. **Backfill.** Tying `w`/`h` to the preview check would never fill existing
   entries, because all are at `preview_v` 2. The size now has its own "missing?"
   check.
5. **Loader.** `core/imageLoader.js` has no cancel, so a fast scroll would queue
   every multi-MB original you passed. It also returns a CORS-mode image that
   can double-download when copied into a plain `<img>`. Native lazy loading
   plus a small retry is simpler.
6. **Design tokens.** Text uses `--ink`/`--ink-dim` (not `#13140e`), hairlines
   use `--room-line`, and focus rings use `--ink`, because lime is invisible on
   the room. The active-chip lime question went away: hash links have no
   active state.
7. **The spec was wrong about the code.** `ui → content` already existed, and
   `loadTiles.js` concatenates pinned tiles rather than merging them by
   region.

## Known gaps / next

- **Image weight (biggest).** Every photo is a full original. See D4, and
  switch `R2_BASE` to a custom domain.
- **Region color drift (pre-existing).** `--region-*` and the manifest colors
  (`#e26b34`, …) are more saturated than the muted hues in `CLAUDE.md`'s region
  table (`#c48468`, …). The gallery uses `--region-*` like the globe's jump
  bar, so it matches the globe. The docs and tokens need reconciling
  separately.
- **Background scroll.** The page behind an open lightbox still scrolls on
  wheel. That's minor, and could be handled in v1.1 alongside prev/next.
