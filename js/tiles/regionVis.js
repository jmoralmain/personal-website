// Region territories — weighted canvas-texture Voronoi.
//
// Borders are driven by spatially-coherent noise (bilinear-interpolated over a
// coarse lat/lon grid) so the boundary wobbles in large smooth protrusions
// rather than per-pixel flicker. Independent per-pixel hash noise creates a
// dithered fuzzy zone that looks like a gradient at viewing distance —
// coherent noise shifts the boundary cleanly as a whole.

import * as THREE from 'three';
import { SPHERE_R } from '../core/sphere.js';

// Just enough lift to clear the terrain without z-fighting. Keep this tiny:
// the shell's overhang past the terrain silhouette projects on screen as a
// light halo ring around the dark globe (0.008 ≈ 2px at orbit; 0.002 < 1px).
const CELL_ELEVATION = 0.002;

// The territory layer is a TINT over the dark terrain, not a paint job.
// docs/DESIGN.md: "Region hues are muted naturalistic earth tones that
// identify, never shout" — the globe must stay the one dark object in the
// white room. At 0.75 each region reads as a clean, crisp hue while the dark
// moss still deepens it. (Before the texture was tagged sRGB, colors were
// gamma-lifted to pastel and 0.62 read as khaki murk; 0.90 is poster-loud and
// competes with the lime accent.)
const TINT_OPACITY = 0.75;

// Fraction of distance displaced by noise. Higher = more dramatic protrusions.
// Coherent noise makes this safe to push high without dithering.
const BOUNDARY_NOISE = 0.70;

// Photo-count weighting — multiplicative: each region's distances are scaled
// by a weight derived from its photo share, so territory size tracks content
// STRONGLY. A region at the average share gets weight 1; a photo-less region's
// distances read ~2.2× longer, collapsing it to a small cap around its own
// center even when the space around it is empty; a photo-heavy region reaches
// well past the midpoint toward its neighbors. (An additive degree-bias was
// too weak: a region with zero photos still won its whole empty quadrant,
// because nothing else was near enough to claim it.)
const WEIGHT_FLOOR = 0.45;

const TEX_W = 1024;
const TEX_H = 512;

// Width of the cross-blend at a boundary, in degrees of arc. Wide enough to
// anti-alias the staircase the 1024×512 texture would otherwise show at the
// globe's on-screen size; narrow enough that borders still read as borders.
const BORDER_DEG = 1.2;

export function buildRegionVisuals(regionMap, regionCounts = {}) {
  const regions = Object.values(regionMap);
  if (regions.length === 0) return [];

  const RAD        = Math.PI / 180;
  const totalCount = Object.values(regionCounts).reduce((a, b) => a + b, 0);

  const centers = regions.map((r, i) => {
    // Photo share relative to an equal split: 1 = average, 0 = no photos.
    const share = totalCount > 0
      ? ((regionCounts[r.id] || 0) / totalCount) * regions.length
      : 1;
    return {
      sinLat: Math.sin(r.center.lat * RAD),
      cosLat: Math.cos(r.center.lat * RAD),
      lonR:   r.center.lon * RAD,
      rgb:    hexToRgb(r.color),
      idx:    i,
      w:      1 / (WEIGHT_FLOOR + (1 - WEIGHT_FLOOR) * share),
    };
  });

  const canvas = document.createElement('canvas');
  canvas.width  = TEX_W;
  canvas.height = TEX_H;
  const ctx  = canvas.getContext('2d');
  const img  = ctx.createImageData(TEX_W, TEX_H);
  const data = img.data;

  for (let y = 0; y < TEX_H; y++) {
    const lat  = 90 - (y / TEX_H) * 180;
    const latR = lat * RAD;
    const sinL = Math.sin(latR);
    const cosL = Math.cos(latR);

    for (let x = 0; x < TEX_W; x++) {
      const lon  = (x / TEX_W) * 360 - 180;
      const lonR = lon * RAD;

      let bestIdx = 0, secondIdx = 0, bestD = Infinity, secondD = Infinity;
      for (const c of centers) {
        const dot  = sinL * c.sinLat + cosL * c.cosLat * Math.cos(lonR - c.lonR);
        const dist = Math.acos(Math.max(-1, Math.min(1, dot))) / RAD;
        // Noise is damped by cos(lat): the lat/lon noise grid degenerates at
        // the poles (longitude columns converge), which otherwise renders as a
        // starburst of per-column winner flicker right at the pole.
        const nd   = (dist + smoothNoise(lat, lon, c.idx) * dist * BOUNDARY_NOISE * cosL) * c.w;
        if (nd < bestD) {
          secondD = bestD; secondIdx = bestIdx;
          bestD   = nd;    bestIdx   = c.idx;
        } else if (nd < secondD) {
          secondD = nd; secondIdx = c.idx;
        }
      }

      const borderT = Math.max(0, 1 - (secondD - bestD) / BORDER_DEG);
      const rgbA    = centers[bestIdx].rgb;
      const rgbB    = centers[secondIdx].rgb;
      const t       = borderT * 0.5;   // full 50/50 mix AT the seam → smooth AA'd edge

      const i4 = (y * TEX_W + x) * 4;
      data[i4]     = Math.round(rgbA.r * (1 - t) + rgbB.r * t);
      data[i4 + 1] = Math.round(rgbA.g * (1 - t) + rgbB.g * t);
      data[i4 + 2] = Math.round(rgbA.b * (1 - t) + rgbB.b * t);
      data[i4 + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  // sRGB like every other texture here — untagged, the region hues were
  // treated as linear and came out lifted and washed to pastel.
  texture.colorSpace = THREE.SRGBColorSpace;
  // Hug the terrain: the solid globe is SPHERE_R·0.97 (see core/sphere.js), so
  // the tint sits just above THAT surface. At SPHERE_R + elevation the shell
  // floated ~0.07 above the terrain and became the visible silhouette — the
  // "dark globe" limb was pastel instead of dark.
  // 64×64 segments — MUST match the terrain sphere's tessellation. A coarser
  // shell sags further below the true sphere between vertices than the finer
  // terrain does, dipping under it mid-segment and rendering as dark latitude
  // bands across the globe.
  const geo     = new THREE.SphereGeometry(SPHERE_R * 0.97 + CELL_ELEVATION, 64, 64);
  const mat     = new THREE.MeshBasicMaterial({
    map:         texture,
    transparent: true,
    opacity:     TINT_OPACITY,
    depthWrite:  false,
    side:        THREE.FrontSide,
    toneMapped:  false,  // flat tint: show the exact hue, not an ACES-flattened one
  });

  return [new THREE.Mesh(geo, mat)];
}

// Spatially-coherent noise: bilinear interpolation over a coarse grid so
// adjacent pixels get similar values. Two octaves — one at 14° scale for
// large protrusions, one at 5° for medium detail.
function smoothNoise(lat, lon, regionIdx) {
  const n1 = bilinear(lat, lon, regionIdx,      14);
  const n2 = bilinear(lat, lon, regionIdx + 53,  5);
  return n1 * 0.65 + n2 * 0.35;
}

function bilinear(lat, lon, seed, scale) {
  const lat0 = Math.floor(lat / scale) * scale;
  const lon0 = Math.floor(lon / scale) * scale;
  const tLat = smoothstep((lat - lat0) / scale);
  const tLon = smoothstep((lon - lon0) / scale);
  return lerp(
    lerp(hash(lat0,        lon0,        seed), hash(lat0 + scale, lon0,        seed), tLat),
    lerp(hash(lat0,        lon0 + scale, seed), hash(lat0 + scale, lon0 + scale, seed), tLat),
    tLon,
  );
}

function smoothstep(t) { return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

function hash(lat, lon, seed) {
  const s = Math.sin(lat * 12.9898 + lon * 78.233 + seed * 39.346) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}
