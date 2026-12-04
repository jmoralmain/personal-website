# Gallery Page

> Status: **built**. The page is `gallery.html`, the entry is `js/gallery.js`,
> the view is `js/ui/gallery.js`, and the styles are in the `Gallery` block of
> `css/style.css`. The index generator (`scripts/refresh_r2_index.py`) records
> `w`/`h`.

## The goal (in Jeffrey's words)

> "A gallery page where you can just scroll and see the photos in a more
> traditional format."

> "One column, one photo at a time. No fluff. Just photos and slight section
> distinction."

## What it is

- One centered column of photos. Each photo is as large as fits, up to `90vh`,
  so you see one at a time as you scroll. Photos are never cropped.
- Regions appear in `REGIONS` order. Each starts with a small centered mono
  label (e.g. `Climbing`) with extra space above it. That label is the only
  section distinction. Regions with 0 photos are omitted.
- The only other thing on the page is a mono `← globe` link. There are no
  captions, blurbs, nav strip or lightbox, and the photos aren't clickable.
- `gallery.html#climbing` jumps to a region.
- The globe's top bar has a quiet `gallery` link under `about`.

## Why it doesn't touch the globe

It's a separate page with no Three.js. Outside the gallery files, the only
changes are one link in `index.html` and `content/r2loader.js`, which now
passes `w`/`h` through. The globe ignores them. Dragging can't get worse.

## Content: zero new authoring

The page reads only shared data: `REGIONS` and `loadFolderTiles()`, the same
calls the globe makes. Uploading a photo to R2 shows it in both places after
the next index refresh. Pinned `TILES` (empty today, and positional by nature)
are not shown.

The index gained `w`/`h`, the **displayed** pixel size. These become each
`<img>`'s `width`/`height`, so the page reserves the space and doesn't jump as
photos load. The refresh script swaps them for EXIF orientations 5–8, because
phone portraits are stored sideways. It reads only the image header, with no
full decode. Existing entries are backfilled on the next run without
rebuilding their previews.

## Loading

Photos use native `<img loading="lazy" decoding="async">`. A failed photo gets
2 spaced retries (1.2s, then 2.4s) to ride out `r2.dev` throttling, and is
then replaced by "image unavailable".

## Module placement

```
gallery.html     → own entry; no Three.js
js/gallery.js    → wiring only: REGIONS → loadFolderTiles → renderGallery
js/ui/gallery.js → builds the sections + photos; load retry / failure
```

`ui → content` is an existing edge (`ui/about.js`, `ui/coords.js`), documented
in `ARCHITECTURE.md §5`. `ui/gallery.js` has no per-type branching, because
the page shows photos only.

## Degradation contract

The rows are in `CLEAN_CODE.md`, under "Gallery …".

## Verification

`verify/browser/smoke.mjs` loads `gallery.html` and checks that:
- there is one labelled section per non-empty region;
- the photo count equals the number of index entries (both counts derived
  from `r2-indexes/`);
- the page scrolls;
- every photo fits the screen;
- there is no horizontal overflow at 375px.

The screenshots are `/tmp/shot-gallery.png` and `/tmp/shot-gallery-mobile.png`.

## History

A first version had justified multi-photo rows, a sticky region strip, region
blurbs, blur-up previews and a click-to-open lightbox. Jeffrey asked for it to
be much simpler, so all of that was removed. Ideas that are still open if they
ever matter:
- **Thumbnails:** the refresh script would write smaller copies to
  `<Folder>/_thumbs/`. This needs an R2 token that can write.
- **Date-taken order:** store `taken` in the index and sort only in the
  gallery. Re-sorting `index.json` would rearrange the globe.

## Known gaps

- **Image weight.** Every photo is a full-size original. The cheapest
  improvement is the custom R2 domain in `CONTENT_GUIDE.md`, which removes the
  `r2.dev` rate limit.
- **Sideways previews (pre-existing, globe only).** `make_preview` ignores
  EXIF orientation, so blur-ups of rotated photos are cropped sideways. The fix
  is to apply the orientation there and bump `PREVIEW_VERSION`.
