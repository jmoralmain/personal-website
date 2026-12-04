# Design System

The visual language of the portfolio. Where `VISION.md` says *what it should
feel like*, this says *exactly which colors, type, spacing, and motion deliver
that feeling*. These are the tokens code references — no hard-coded hex, no
one-off font sizes.

> **The mood in one line:** a dark globe floating in a white studio. The earth
> sphere is the one solid object in a soft, near-white cyclorama — brightest
> just behind it, fading to a faintly warm floor it hovers above. You wander the
> surface to find photos; labels are small and mono but calm — never tactical;
> one electric-lime marker is the only loud thing on screen. (Style reference:
> INVERSA, relaxed.)

---

## 1. Design principles

1. **The content is the color.** The UI is warm-cream-on-near-black, plus one
   lime accent. All other color comes from the photos and the naturalistic
   terrain — chrome never competes with content.
2. **A surface, not a prop.** This is the *earth as a dark object*, seen from
   low altitude. You traverse it; you don't orbit a decoration. Around the
   globe is a white studio room — a layered CSS background (a soft radial
   light-bloom behind the sphere over a gentle vertical cove that fades from
   faintly cool overhead to a warm floor) that shows through the transparent
   WebGL canvas. It reads as airy and dimensional, never a flat fill and never
   a hard horizon. UI panels stay near-opaque loam so chrome never bleeds.
3. **Flat, shadowless, instrument-panel.** No box-shadows, no blur, no
   gradients in chrome. Depth comes from color contrast and typographic scale.
   Hairline `1px` borders in iron-filings grey; radius is 3.6px on controls
   and zero on cards/images.
4. **One survey marker.** Lime (`#ebfc72`) is the only chromatic accent —
   active states, tags, the coordinate dot. Region hues exist but are muted
   naturalistic earth tones that never out-shout the lime.
5. **Mono is the interface voice — but relaxed.** Every UI label, tag, and
   button is JetBrains Mono in sentence case: quiet and instrument-like
   without reading as a mission briefing. Inter carries the editorial voice
   (hero, headings, body) at generous sizes with tight `-0.03em` tracking.

---

## 2. Color

### 2.1 Foundation (field-terminal) palette

The instrument panel. These are the CSS tokens (`css/style.css` `:root`) and
their WebGL twins (`js/core/theme.js`) — **one palette, two consumers**.

| Token                    | Hex        | Role                                          |
| ------------------------ | ---------- | --------------------------------------------- |
| `--color-obsidian-loam`  | `#13140e`  | Dark surfaces (panels, ink) — near-black, olive cast |
| `--color-bone-vellum`    | `#f4f3e8`  | Primary text/strokes — paper, not LCD white   |
| `--color-iron-filings`   | `#404040`  | Hairline borders, dividers                    |
| `--color-drift-ash`      | `#84837b`  | Muted secondary text, metadata                |
| `--color-lime-surveyor`  | `#ebfc72`  | THE accent — survey marker, active states     |
| `--color-marsh-olive`    | `#bacd31`  | Deeper lime stop (fades, WebGL fill light)    |

Semantic aliases map onto these (`--bg`, `--text`, `--text-dim`, `--line`,
`--accent`, `--accent-2`, `--panel-bg`) — components reference the semantic
names. `--text` (bone vellum) stays light because it is only ever used on the
**dark** surfaces (panels, tooltip, lightbox); the dark cards survive on top of
the white room.

### 2.1a White studio room

The environment the globe floats in. Not a flat fill — a soft photographic
cyclorama assembled from these tokens (`css/style.css` `:root`), composited as a
radial light-bloom over a vertical cove on `body`:

| Token          | Hex / value               | Role                                          |
| -------------- | ------------------------- | --------------------------------------------- |
| `--room-light` | `#f6f6f3`                 | Luminous near-white core, right behind globe  |
| `--room-top`   | `#e8eaec`                 | Faintly cool upper air — gives the cove depth |
| `--room-floor` | `#e4e0d8`                 | Soft warm floor the globe hovers above        |
| `--room-bloom` | `rgba(255,255,255,0.9)`   | Radial light halo bloom behind the sphere     |
| `--room-line`  | `rgba(34,35,27,0.16)`     | Hairline border for controls sitting on white |
| `--ink`        | `#23241c`                 | Text on the white room (HUD, controls)        |
| `--ink-dim`    | `#585a4e`                 | Muted text on the white room                  |

The floating HUD (wordmark, hero, coords) and the floating controls (region
chips, orbit button) sit **directly** on the room, so they use `--ink` /
`--ink-dim`, never `--text`. Modal chrome (panels, tooltip, lightbox) stays dark
and keeps `--text`. The about overlay is the exception: it is a full page, not
a sheet, so like the gallery it sits in the room — `--room-light` at 90%
(`--about-bg`, so the globe stays faintly present; the globe's text HUD is
hidden while it is open so the two layers of type never collide), `--ink` type, `--room-line`
hairlines, lime only on the location dot. Its tagline, bio and camera row are
personal words, not UI labels, so they are Inter with editorial tracking;
mono is kept for the location and the link button. Keep the
room warm/organic — never clinical `#ffffff`.

### 2.2 Terrain palette (WebGL only)

The globe surface — naturalistic moss-and-earth tones, lit by a low warm sun.
Lives in `THEME.terrain` in `js/core/theme.js` (no CSS twin; the DOM never
shows terrain).

| Key     | Hex        | Role                       |
| ------- | ---------- | -------------------------- |
| `low`   | `#2a3120`  | Shadowed valleys           |
| `base`  | `#3a4529`  | Moss ground                |
| `mid`   | `#55663b`  | Vegetated mid-tones        |
| `high`  | `#79904f`  | Lit ridgelines             |

The tones are kept dark on purpose: against the white studio the globe reads as
one solid dark object floating in the room. The terrain is bare — photos and
trails are the only marks on the ground. The room around it comes from CSS (the
layered `body` background), not Three.js geometry.

### 2.3 Region accents

Each region owns one **muted, naturalistic** hue — earth, vegetation, water.
They mark tile borders and the swatch inside each region-jump button. They are
deliberately quiet so the lime survey marker stays the loudest note. These
match `THEME.regions` in `theme.js` and the manifest `color` field.

| Region           | Token                  | Hex        | Character        |
| ---------------- | ---------------------- | ---------- | ---------------- |
| Climbing         | `--region-climbing`    | `#d98e62`  | Canyon clay      |
| Landscape        | `--region-landscape`   | `#a8bf7a`  | Sage green       |
| Music            | `--region-music`       | `#c98a93`  | Dust rose        |
| Portrait         | `--region-portrait`    | `#e6d8ab`  | Bone gold        |
| Professional     | `--region-professional`| `#7fa9b8`  | Slate water      |

> Wayfinding comes from **position** (where the region sits on the surface),
> **label**, and the **coordinates readout** — never hue alone.

### 2.4 Semantic / state colors

| Token         | Hex        | Role                                  |
| ------------- | ---------- | ------------------------------------- |
| `--warn`      | `#ffb84d`  | Missing-asset placeholder border, soft warnings |
| `--error`     | `#ff5d5d`  | Hard manifest errors (dev-facing)     |

### 2.5 Color usage rules

- **Lime is alone by design.** Any element that needs to be *noticed* —
  active region button, intro tag, coordinate dot, hover emphasis — uses
  `--accent`. Never introduce a second loud accent.
- Region hues are decoration and identification, never UI emphasis and never
  body text (they fail contrast on the dark canvas).
- Text is always `--text` / `--text-dim` / `--text-faint`. No gradient fills
  on type — the old gradient wordmark is gone.
- Do not use `#000000` anywhere; the olive undertone of the loam is what makes
  the dark feel organic rather than digital.

---

## 3. Typography

### 3.1 Type families

| Role              | Family                                              | Token         |
| ----------------- | --------------------------------------------------- | ------------- |
| Editorial (hero, headings, body) | `Inter`, then `system-ui` (substitute for NB International Pro) | `--font-sans` |
| Telemetry (labels, tags, buttons, coords, captions) | `JetBrains Mono`, then `ui-monospace` | `--font-mono` |

Two families, two jobs. No third font. Loaded from Google Fonts with
`display=swap` (Inter 400/500/600, JetBrains Mono 300/400/700).

### 3.2 Type scale

| Token        | Size                              | Use                          |
| ------------ | --------------------------------- | ---------------------------- |
| `--fs-hero`  | `clamp(2.6rem, 7vw, 4.5rem)`      | Hero name (intro), lh 0.9    |
| `--fs-h2`    | `1.8rem` (~29px)                  | Panel titles, lh 1.06        |
| `--fs-body`  | `1rem`                            | Panel body, lh 1.62          |
| `--fs-label` | `0.8125rem` (13px)                | All mono labels/tags/buttons |

### 3.3 Type rules

- **Weights:** Inter stays at 400 even at hero size — the *tight line-height
  (0.9) and tracking* create the mass, not stroke weight. 500 only for the
  small wordmark.
- **Tracking:** `-0.03em` on all Inter text (`--track-display`, set on `body`);
  mono is always `letter-spacing: normal` — reset it on every mono element.
- **Everything is sentence case** — mono labels included. No uppercase
  shouting, no index numbers; the calm comes from the type, not from
  formatting. All text is left-aligned; never center body text.

---

## 4. Depth, light & material

The 3D scene *is* the design — these rules keep it coherent with the 2-D UI.

### 4.1 Lighting

- **Ambient:** vellum-tinted (`THEME.vellum`) at `0.85`, alongside the IBL
  studio environment map (sceneSetup `_buildStudioEnvMap`). It was briefly
  0.6 when the env map landed, but the muted region tints over the dark
  terrain read muddy at that level — the globe must feel lit, not dim.
- **Key:** one soft warm-white studio key (`THEME.key`, `#fff4e8`) from the
  upper right at intensity `6` — gentle form on the dark globe, no hot spot.
- **Fill:** a neutral cool-white room bounce (`THEME.fill`, `#eef0f3`) from the
  far side at intensity `5`, so the dark globe never crushes to a black void.
  The old sky-blue fill is gone with the blue sky.

### 4.2 Material language

| Element        | Material intent                                                  |
| -------------- | ---------------------------------------------------------------- |
| Sphere body    | Smooth matte moss (`THEME.terrain.base`, `roughness 0.95`, `metalness 0`) — earth at night, not a balloon; bare, no grain texture, no grid overlay |
| White studio   | Layered CSS background on `body` (radial light-bloom behind the globe over a vertical cove: cool overhead → near-white core → warm floor) — visible through the transparent canvas; no Three.js geometry |
| Tiles          | Flat, full-brightness thumbnails with **rounded corners and a feathered edge** — the last ~4px of alpha fade out so photos sit softly on the terrain instead of cutting hard rectangles (`tiles/tileShape.js`: radius ≈4.7% of tile width, shared by thumbs, placeholders, and the border). Behind each photo, a thin region-accent **rounded ring** (one shared white ring texture, tinted per region) tucks under the feathered edge — same hover/opacity behaviour as before |
| Region cells   | Voronoi cells tiling the whole globe, **multiplicatively weighted by photo count** (`regionVis.js WEIGHT_FLOOR`) so territory size visibly tracks content: a photo-heavy region claims ground well past the midpoint toward its neighbors, while a photo-less region collapses to a small cap around its own center. Drawn as a translucent TINT shell hugging the terrain surface, each cell in its region's accent at 75% opacity (`regionVis.js TINT_OPACITY`), sRGB-tagged and not tone-mapped so each region reads as a crisp, clean hue while the dark moss still deepens it; irregular, interlocking borders. Territories are computed per screen pixel in a fragment shader (not baked into a texture — a 1024×512 bake was magnified ~4× on retina and read as soft, stair-stepped smears), so borders stay razor-crisp at any zoom with a one-pixel anti-aliased seam. (Before the sRGB fix every hue was gamma-lifted to pastel and 62% read as khaki murk; 90% is poster-loud and competes with the lime accent — 75% is crisp without shouting.) |
| Cell boundaries| A single white LineSegments at ~18% opacity tracing all region borders — shows the territory shapes without overpowering the terrain |
| Route network  | One connected **Survey Line** — a quiet topographic hiking trail, not a highway: a faded warm-sand ribbon (`THEME.trail` `#8a7d63`) drawn as **dashes** (cut by an alpha texture with `alphaTest`, never blending, so it stays opaque and never flickers), re-projected onto the sphere so it conforms to the surface, laid just above the territory caps and under the photos. Hierarchy reads by **line weight + dash rhythm, never colour**: the **spine** is the heavier "index contour" (wider, long dashes) looping the whole globe through every region center; **branches** are finer "intermediate" trails (narrow, dotted) leaving the spine at the region center and switchbacking through the region's photos, which sit on a serpentine grid contained within the region's `spread` radius — a region's photos never wander into a neighbor's territory, and consecutive trail stops are always grid neighbors so the road never crosses itself. Dashes stay evenly spaced along the curve's true arc length regardless of bend; the spine's dash period snaps so a whole number of cycles closes the loop seam cleanly. Frustum culling off, so it never pops as the globe rotates. Low-contrast and slim so it suggests a path without overpowering the photos or the lime accent. Core THREE only |
| Trail blazes   | Small upright markers standing on the Survey Line (Appalachian-Trail "white blaze" vocabulary), in `THEME.vellum`. A slim tick at every Nth photo along a branch, and a taller **trailhead** blaze at each region center where branches meet the spine. The single blaze nearest the photo the user is leaning into flips to `THEME.lime` — the "you are here" survey marker — then back on leave; lime never paints the resting trail. Instant colour swap (no tween → reduced-motion-safe), one `InstancedMesh` per kind (one draw call), built once at load (`tiles/blaze.js`) |
| Panels         | Solid near-opaque loam (`--panel-bg`), 1px iron-filings border, **no blur, no shadow** |

### 4.3 Flatness rules

- **No box-shadows anywhere.** Depth = contrast (lime on loam) + scale.
- **No backdrop blur.** Panels are near-opaque surfaces, like sheets laid on
  the terminal.
- Radius: `3.6px` (`--r-sm`) on buttons/tags/tooltips/inputs; `0`
  (`--r-md`) on panels, cards, and images. Never rounder.
- Images bleed clean: no border, no radius, no overlay (lightbox).
- **Exception — photo tiles on the globe** carry a soft rounded corner and
  feathered edge (§4.2 Tiles). They are objects in the 3D world, not UI
  chrome; the flatness rules above govern the 2D interface only.
- **Exception — the canvas itself on first load.** `canvas#globe` is a DOM
  element, not a material, so its arrival (§6 Globe entrance) is a plain CSS
  opacity/scale transition, not a Three.js behavior — flipped by
  `js/ui/entrance.js` once the scene has actually rendered a frame.

---

## 5. Spacing & layout

- **Spacing scale** (INVERSA): 5, 7, 14, 18, 21, 29, 59, 86 px
  (`--sp-1 … --sp-10`).
- **HUD layout:** wordmark top-left, with quiet mono `about` and `gallery`
  links under it (`--sp-1` between links, a further `--sp-1` under the name;
  `gallery` opens `/gallery/`); a location label top-right (mono, lime
  dot) that quietly names the region in view and fades over open ground;
  editorial hero bottom-left; region-jump bar bottom-right (bottom-docked
  scroll row on mobile). The HUD floats directly on the scene — no nav
  background, no border.
- **Gallery page** (`gallery/index.html`, URL `/gallery/`; `docs/GALLERY_PLAN.md`): no fluff — a
  normal scrolling document on the flat `--room-light` (no bloom; there is no
  globe to sit behind). One centered column, one photo per screen (as large
  as fits, max `90vh`, never cropped, zero radius, no border). The only other
  things on the page are a mono `← globe` link and a small centered mono
  region label with extra air above each region's photos (the first sits
  just under `← globe`). Landscape comes first.
- **Z-index ladder (single source of truth):**

  | Layer        | z-index | Contents                          |
  | ------------ | ------- | --------------------------------- |
  | Canvas       | 0       | The WebGL terrain sphere          |
  | Intro        | 10      | Hero name + traverse hint         |
  | HUD          | 15      | Top bar, region jump bar          |
  | Tooltip      | 20      | Hover label                       |
  | Panel        | 30      | Detail panel                      |
  | Modal        | 40      | Lightbox                          |

- Panels anchor right on desktop and become a bottom sheet on mobile (square
  corners — the sheet is an instrument tray, not a card).

---

## 6. Motion

Motion sells the *traverse* — and it must respect `prefers-reduced-motion`
(kills inertia, auto-spin, and turns fly-to/descend into instant cuts).

| Interaction        | Duration | Easing                          | Notes                                  |
| ------------------ | -------- | ------------------------------- | -------------------------------------- |
| Sphere drag        | realtime | direct + inertia (`0.92` decay) | The hero interaction                   |
| Drag speed         | —        | scales with altitude            | `k(altitude)`: 35% of orbit speed at the surface |
| Idle auto-rotate   | constant | linear, very slow (`~0.0008`)   | Orbit view only; off at the surface    |
| Fly-to-region + descend | 800ms | `cubic-bezier(.22,1,.36,1)`  | Region jump: rotate there *and* drop to surface |
| Return to orbit    | 800ms    | same                            | Ascend in place                        |
| Tile hover         | 200ms    | `ease-out`                      | Scale 1.08×, border up                 |
| Panel open/close   | 350ms    | `cubic-bezier(.22,1,.36,1)`     | Slide + fade                           |
| Tooltip            | 200ms    | `ease`                          | Fade only                              |
| Intro fade-out     | 800ms    | `ease`                          | On first drag or region jump           |
| Globe entrance      | 700ms   | `ease-out`                     | Canvas opacity 0→1 + scale 0.97→1 on first rendered frame (`js/ui/entrance.js`) |
| Status line fade    | 500ms   | `ease`                         | "surveying regions…" fades once tiles land |

A user drag mid-flight always wins: the rotation animation is cancelled the
moment the sphere is grabbed (altitude continues — descending while dragging
is fine). See `docs/SURFACE_VIEW_PLAN.md` for the altitude model.

---

## 7. Iconography & badges

- The region-jump buttons carry a small **round** 8px swatch in the region
  hue — a quiet color cue, never a glow. The buttons themselves form one
  unified instrument strip: a single hairline container with internal 1px
  dividers and the standard 3.6px control radius — never a row of separate
  floating pills.
- Content-type badges on tiles (Phase 3): mono glyphs on a loam pill with a
  hairline border — `pdf` document glyph, `substack` ✍︎, `link` ↗.
- Keep icons line-weight, single-color, small. No filled/colored icons
  competing with the photos.
- **Site icon** (browser tab, bookmarks, home screen): `JM` in a
  Times-style serif (Liberation Serif Regular, kerned so the letters touch and
  merge, outlined to paths so it looks
  the same everywhere) in obsidian loam on plain white — a deliberate
  exception to the warm near-white room, so it reads like a printed
  monogram. `favicon.svg` is the source; `favicon.png` (32px, for browsers
  without SVG icons) and `apple-touch-icon.png` (180px, full-bleed square
  with more padding — iOS rounds the corners) are renders of it. Icon files
  can't read CSS variables, so the hex values are written out there.

---

## 8. Accessibility (visual)

- **Contrast:** body text (`--text` on `--panel-bg`) meets WCAG AA. Lime on
  loam is ~15:1; ash (`--text-faint`) is reserved for non-essential metadata.
- **Color independence:** regions are distinguished by accent *and* position
  *and* label — never color alone.
- **Focus states:** keyboard focus gets a visible 2px `--accent` outline
  (`:focus-visible`), never removed.
- **Reduced motion:** honored everywhere (see §6).
- **Hit targets:** region-jump buttons and badges ≥ 44px effective tap area on
  touch (padding + gap).

---

## 9. Implementation note

These tokens belong in `:root` in `css/style.css` and (for the 3D side) in
`core/theme.js`, which exports the same hex values for Three.js materials and
lights — **one palette, two consumers**, never duplicated by hand. When a
color changes, it changes in both files in the same commit, and nowhere else.
Region hues additionally live in the manifest `color` field (content is data);
the three must stay in sync.
