# Gallery Page: Plan

> Status: **draft spec, not built.** The open decisions in §9 need Jeffrey's
> call before any code. Not yet on `FEATURE_MAP.md`; where it slots in is
> decision D1.

## The goal (in Jeffrey's words)

> "A gallery page where you can just scroll and see the photos in a more
> traditional format."

The globe is the main experience: you explore it, find things, and lean in.
The gallery is the opposite mode. It is a plain, quiet page that shows every
photo at once, in order, by scrolling. It's for the visitor who wants to *see
the work* rather than *explore a place*. It's also the page you'd send someone
who just wants to see the portraits.

## Why this doesn't violate "explore, don't scroll"

The rule is that **the sphere is the UX**. The gallery is a secondary page you
reach on purpose. It does not replace the globe. Three things keep it from
diluting the globe:

1. **The globe stays the landing page.** `index.html` is unchanged as the entry
   point. The gallery is linked from the top bar, quietly, next to `about`.
2. **The globe stays free of gallery code.** The gallery is a separate HTML page
   with its own entry script and no Three.js. Nothing in `core/`,
   `interaction/` or `tiles/` changes. "Keep navigation sacred" holds by
   construction.
3. **The gallery fills gaps we already owe.** `FEATURE_MAP.md`'s cross-cutting
   requirements ask for a *keyboard navigation path* and say *all content
   reachable on a 375px viewport*. Phase 4 asks for *low-power fallbacks*. One
   static scrolling page meets all three. It also gives the `WebGL context lost`
   row in `CLEAN_CODE.md` a better fallback than a static image: link here.

## Scope

**In (v1):**
- A new page, `gallery.html`, that lists every photo from every region.
- Sections by region, in `REGIONS` order, each headed by label + `body`.
- A sticky region filter/jump row (mono, sentence case; lime = active).
- A justified-row photo grid: rows of mixed widths with no cropping.
- Click a photo to open the existing lightbox (`ui/lightbox.js`), reused as-is.
- Blur-up loading from the `preview` data URI already in every index entry.
- Deep link to a region: `gallery.html#climbing`.
- Links both ways: globe top bar → `gallery`; gallery header → `← globe`.

**Out (v1). Parked, not rejected:**
- Prev/next arrows and swipe inside the lightbox (good v1.1; see D5).
- Non-image types (PDF, Substack) in the gallery (they come with Phase 3; see D3).
- Search, sort controls, infinite scroll, per-photo pages, EXIF display.
- Sharing per-photo deep links (`?tile=`). That's already Phase 6.

## Content: zero new authoring

The gallery must not create a second place to publish. It reads the **same
data** as the globe:

- `REGIONS` from `js/content/manifest.js` → section order, labels, blurbs.
- `loadFolderTiles()` from `js/content/r2loader.js` → photo entries (`src`,
  `title`, `caption`, `preview`, `region`), exactly as the globe gets them.
- `TILES` (pinned tiles), merged in by `region`, same as `loadTiles.js` does.

Uploading a photo to R2 makes it appear on the globe *and* in the gallery after
the next index refresh. Nothing else changes.

**One proposed data addition (D2):** `scripts/refresh_r2_index.py` already
downloads every image once to build its preview. At that point it can also
record the pixel size: `"w": 4032, "h": 3024`. This is versioned and preserved
the same way as `preview_v`. The gallery needs aspect ratios *before* images
load. Without them, the justified layout can't reserve space, and the page
jumps as photos arrive. `r2loader.js` passes `w`/`h` through when present.

## Layout

**Justified rows, pure CSS.** Each photo is a flex item whose grow factor is
its aspect ratio:

```css
.gallery-row   { display: flex; flex-wrap: wrap; gap: var(--sp-2); }
.gallery-photo { flex: var(--ar) 1 calc(var(--ar) * var(--row-h));
                 aspect-ratio: var(--ar); }
```

`--ar` is set inline per photo from `w / h`. Rows fill the width, heights stay
roughly even (`--row-h` ≈ 260px desktop, 160px at ≤600px), and nothing is
cropped. Photographers care about crops, and the globe already forces 4:3. No
layout JS and no resize listener. When `w`/`h` are missing (older index or
failed probe), fall back to `--ar: 4/3` with `object-fit: cover`. The photo
still shows, just cropped.

Alternatives considered:
- **Uniform square grid**: simplest, but crops every portrait/landscape. Wrong
  for a photography portfolio.
- **CSS-column masonry**: no aspect data needed, but reading order runs *down*
  columns, so sequences (a trip, a shoot) scramble. Native CSS masonry isn't
  shippable across browsers yet (see `ENVIRONMENT.md` targets).

**Page structure:**

```
header   Jeffrey Morales            ← globe   about
nav      all · climbing · landscape · music · portrait      (sticky)
section  Climbing
         Adventures on rock — routes, trips, and the stories behind them.
         [ photo ][   photo   ][ photo ]
         [    photo    ][ photo ][ photo ]
section  Landscape
         …
```

No captions in the grid. The photos carry the page, and many entries have only
a filename-derived title. Title + caption appear in the lightbox, as on the
globe. That also follows the "content reveals progressively" principle.

## Design

All from `DESIGN.md`. No new tokens expected.

- **Room:** the warm near-white studio background, flat here (no globe bloom
  to sit behind). Dark ink (`#13140e` via token) type. Never `#fff` or `#000`.
- **Type:** section headings in Inter 400, `-0.03em`. Region blurbs in Inter
  body. Filter row, header links and counts in JetBrains Mono, sentence case.
- **Photos:** square corners, no border, no shadow. The feathered-edge exception
  (§4.2) is for objects *on the globe* only, so it doesn't apply here.
- **Region color:** a small dot or hairline next to each section heading, only.
  Lime marks the active filter chip, nothing else.
- **Motion:** a 350ms opacity fade from blur-up to photo, matching the globe
  tile's swap. `prefers-reduced-motion` → instant swap, `scroll-behavior: auto`
  for jump links.
- **Z-index:** sticky filter row at HUD (15), lightbox stays Modal (40).

## Loading & performance

This is the riskiest part of the spec.

- **The full-size originals are the only images.** R2 holds only phone and camera
  originals, often several MB each. A scrolling grid of ~44 originals is
  heavy, and it will get worse as content grows. Today's mitigations:
  - Only load what's near the viewport (`IntersectionObserver`, ~1 screen
    `rootMargin`).
  - Load through `core/imageLoader.js`, not raw `<img loading="lazy">`, so the
    gallery gets the same 4-wide concurrency pool + retry/backoff that protects
    the rate-limited `pub-*.r2.dev` endpoint. A fast scroll would otherwise
    burst and get throttled, the exact failure that module was built for.
  - Paint the `preview` data URI as the placeholder immediately (it's already
    in the index, costing zero requests).
- **The real fix is thumbnails (D4).** The refresh script could also write a
  ~1200px-long-edge JPEG to `R2/<Folder>/_thumbs/` and record `thumb` in the
  index. The grid would use thumbs and the lightbox would use originals. This
  is the Phase 5 "responsive thumbnails" item pulled forward. The globe would
  benefit too, since its 512px tile textures currently decode full originals.

## Module placement

Respects `ARCHITECTURE.md §5`. No new dependency directions:

```
gallery.html
js/gallery.js         → thin entry (like main.js): load → render → wire. ≤ 50 lines
js/ui/gallery.js      → builds sections, rows, filter row; IntersectionObserver
  ├─ content/manifest.js, content/r2loader.js   (data)
  ├─ core/imageLoader.js                        (foundational leaf)
  └─ ui/lightbox.js                             (reused unchanged)
css/style.css         → a `/* Gallery */` block, tokens only
```

`ui/gallery.js` importing `content/` directly adds a new edge
(`ui → content`). Today `ui` reaches content only through `tiles/`.
`content/` depends on nothing, so no cycle is possible, but the map in §5 must
gain this line in the same commit. The alternative, routing through
`tiles/loadTiles.js`, would pull Three.js into a page that has no WebGL. That's
worse.

**The registry rule:** v1 renders only what `loadFolderTiles` returns, which
is all `type: 'image'`. There must be no `if (type === 'image')` in
`ui/gallery.js`. When Phase 3 adds PDF/Substack, D3 decides how they appear.

`lightbox.js` binds to DOM ids at import, so `gallery.html` includes the same
`#lightbox` markup. That's acceptable duplication of five lines of HTML, not
logic.

## Degradation contract

These rows get added to `CLEAN_CODE.md` when this is built:

| Failure | What the user sees | Console |
| --- | --- | --- |
| Photo still loading | Blur-up `preview` at full cell size (quiet sand swatch if none) | — |
| Photo load error (retries exhausted) | Cell keeps its size, flat gray, "image unavailable" in mono; still not clickable | `[gallery warn] photo failed: <src>` |
| Entry missing `w`/`h` | 4:3 cell, photo `object-fit: cover` | — (expected for older indexes) |
| Region index 404 / bad JSON | That section omitted; others render | existing `[r2loader]` warning |
| Region has 0 photos (Professional today) | Section and its filter chip hidden | — |
| Every region fails | "Photos couldn't load. Try the globe →" message | `[gallery error] no photos loaded` |
| Unknown `#hash` | Page opens at top, "all" active | — |

## Verification

- `verify/checks/`: a gallery check that `ui/gallery.js` doesn't import from
  `core/sceneSetup`, `tiles/` or `three`, and `js/gallery.js` ≤ 50 lines.
- `verify/browser/smoke.mjs`: load `gallery.html` headless with R2 stubbed.
  Assert one section per non-empty region and photo count = index entries.
  Assert clicking a photo opens `#lightbox`. Assert no page errors at 375px
  and 1280px widths.
- Manual: Lighthouse on `gallery.html` (LCP and CLS ≈ 0 are the point of
  `w`/`h`), plus keyboard-only: tab to a photo, Enter opens, Esc closes and
  focus returns to the photo.

## Accessibility

- Each photo is a `<button>` wrapping an `<img alt="{title}">`. That makes it
  focusable and Enter/Space opens it.
- Filter row is a `<nav>` of anchor links to section ids. They work with JS off
  for jumping, though photos still need JS to load.
- The lightbox returns focus to the opening photo on close. This is a small
  addition to `lightbox.js`, and the globe benefits too.

## 9. Open decisions (for Jeffrey)

- **D1: Roadmap slot.** This isn't on the feature map. Options: (a) slot it now
  as a side task before Phase 2 finishes (it touches none of Phase 2's files);
  (b) make it a Phase 4 item (it covers that phase's mobile / low-power /
  accessibility exit criteria); (c) park it in Phase 6. *Recommend (a) or
  (b).* It's small and independent, and it raises the floor on mobile now.
- **D2: Add `w`/`h` to the index via the refresh script?** *Recommend yes.*
  Without it the layout either jumps or crops.
- **D3: Non-photo content later.** When PDFs and essays exist, do they appear
  in the gallery (as cover cards, via a DOM `renderCard` on each registry
  handler)? Or is the gallery photos-only, with essays getting their own
  "writing" list? *Recommend photos-only.* A gallery is for looking. This changes
  how "gallery" should be named in the UI.
- **D4: Generate thumbnails now or later?** *Recommend now, if R2 write access
  from the Action is fine.* Otherwise ship v1 with lazy originals and revisit.
- **D5: Lightbox prev/next in v1?** Arrow keys + swipe through the current
  region (or the whole gallery) is what "traditional gallery" usually implies.
  *Recommend v1.1*, right after, to keep v1 small.
- **D6: Order within a region.** Today it's index order (filename, roughly).
  Options: filename / upload date / EXIF date-taken (the script can read it) /
  a hand-set `order` field. *Recommend EXIF date-taken, newest first.* It's
  automatic, so authoring stays data-entry.
- **D7: One page with sections, or one page per region?** *Recommend one page
  with sections + hash links.* It's simplest, and with ~44 photos it's not long.

## Self-critique: the three weakest points

1. **Image weight.** Without D4, this page downloads every original as you
   scroll. Lazy loading only spreads the cost out. This is the main risk to
   "feels good", and the strongest argument for doing thumbnails now.
2. **Two surfaces to keep in sync.** Every future content type now has two
   presentations to consider. Mitigation: the gallery reads only shared data,
   and D3 limits it to photos on purpose.
3. **It could become the default.** If the gallery is too easy to reach,
   visitors may skip the globe. Mitigation: it's a quiet mono link in the top
   bar, not an entry choice on the intro screen. Revisit with analytics (Phase 6).
