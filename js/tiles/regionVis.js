// Region territories — weighted Voronoi, evaluated per pixel on the GPU.
//
// Borders are driven by spatially-coherent noise (bilinear-interpolated over a
// coarse lat/lon grid) so the boundary wobbles in large smooth protrusions
// rather than per-pixel flicker. Independent per-pixel hash noise creates a
// dithered fuzzy zone that looks like a gradient at viewing distance —
// coherent noise shifts the boundary cleanly as a whole.
//
// Computed in a fragment shader rather than baked into a canvas texture: a
// 1024×512 bake was magnified ~4× on a retina globe, so every border read as
// a soft, stair-stepped smear (worse on descend). Per-pixel evaluation keeps
// borders razor-crisp at any zoom, costs nothing at load, and is anti-aliased
// to exactly one screen pixel with fwidth().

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

export function buildRegionVisuals(regionMap, regionCounts = {}) {
  const regions = Object.values(regionMap);
  if (regions.length === 0) return [];

  const RAD        = Math.PI / 180;
  const totalCount = Object.values(regionCounts).reduce((a, b) => a + b, 0);

  const centers = regions.map(r => {
    // Photo share relative to an equal split: 1 = average, 0 = no photos.
    const share = totalCount > 0
      ? ((regionCounts[r.id] || 0) / totalCount) * regions.length
      : 1;
    return {
      sinLat: Math.sin(r.center.lat * RAD),
      cosLat: Math.cos(r.center.lat * RAD),
      lonR:   r.center.lon * RAD,
      w:      1 / (WEIGHT_FLOOR + (1 - WEIGHT_FLOOR) * share),
    };
  });

  const mat = new THREE.ShaderMaterial({
    defines: {
      N_REGIONS:      regions.length,
      BOUNDARY_NOISE: BOUNDARY_NOISE.toFixed(4),   // GLSL needs a float literal
    },
    uniforms: {
      uGeo:     { value: centers.map(c => new THREE.Vector4(c.sinLat, c.cosLat, c.lonR, c.w)) },
      uColor:   { value: regions.map(r => new THREE.Color(r.color)) },  // linear, color-managed
      uOpacity: { value: TINT_OPACITY },
    },
    vertexShader:   VERT,
    fragmentShader: FRAG,
    transparent:    true,
    depthWrite:     false,
    side:           THREE.FrontSide,
    toneMapped:     false,  // flat tint: show the exact hue, not an ACES-flattened one
  });

  // Hug the terrain: the solid globe is SPHERE_R·0.97 (see core/sphere.js), so
  // the tint sits just above THAT surface. At SPHERE_R + elevation the shell
  // floated ~0.07 above the terrain and became the visible silhouette — the
  // "dark globe" limb was pastel instead of dark.
  // 64×64 segments — MUST match the terrain sphere's tessellation. A coarser
  // shell sags further below the true sphere between vertices than the finer
  // terrain does, dipping under it mid-segment and rendering as dark latitude
  // bands across the globe.
  const geo = new THREE.SphereGeometry(SPHERE_R * 0.97 + CELL_ELEVATION, 64, 64);
  return [new THREE.Mesh(geo, mat)];
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// lat/lon come from the sphere's equirectangular UVs (u → lon −180..180,
// v → lat −90..90), so territories land exactly where the region anchors are.
const FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform vec4  uGeo[N_REGIONS];     // sinLat, cosLat, lonRad, weight
  uniform vec3  uColor[N_REGIONS];
  uniform float uOpacity;

  const float RAD = 0.017453292519943295;

  // Hashed on integer cell indices, never on coordinates: with the large
  // multiplier, float32 rounding of a shared grid corner computed from two
  // neighbouring cells would hash differently on each side and tear the
  // border into straight meridian seams.
  float hash(float i, float j, float seed) {
    return fract(sin(i * 12.9898 + j * 78.233 + seed * 39.346) * 43758.5453) * 2.0 - 1.0;
  }

  // Bilinear interpolation over a coarse grid so neighbouring pixels get
  // similar values — the boundary moves as a whole instead of dithering.
  // Longitude cells divide 360° evenly and wrap, so there is no seam at ±180°.
  float bilinear(float lat, float lon, float seed, float scale) {
    float nLon = floor(360.0 / scale + 0.5);
    vec2  p    = vec2((lat + 90.0) / scale, (lon + 180.0) / (360.0 / nLon));
    vec2  c    = floor(p);
    vec2  f    = smoothstep(0.0, 1.0, p - c);
    float j0   = mod(c.y,       nLon);
    float j1   = mod(c.y + 1.0, nLon);
    return mix(
      mix(hash(c.x, j0, seed), hash(c.x + 1.0, j0, seed), f.x),
      mix(hash(c.x, j1, seed), hash(c.x + 1.0, j1, seed), f.x),
      f.y);
  }

  // Two octaves — 14° for large protrusions, 5° for medium detail.
  float smoothNoise(float lat, float lon, float idx) {
    return bilinear(lat, lon, idx, 14.0) * 0.65 + bilinear(lat, lon, idx + 53.0, 5.0) * 0.35;
  }

  void main() {
    float lon  = vUv.x * 360.0 - 180.0;
    float lat  = vUv.y * 180.0 - 90.0;
    float sinL = sin(lat * RAD);
    float cosL = cos(lat * RAD);
    float lonR = lon * RAD;

    float bestD = 1e9, secondD = 1e9;
    vec3  bestC = uColor[0], secondC = uColor[0];
    for (int i = 0; i < N_REGIONS; i++) {
      vec4  g    = uGeo[i];
      float dist = acos(clamp(sinL * g.x + cosL * g.y * cos(lonR - g.z), -1.0, 1.0)) / RAD;
      // Noise is damped by cos(lat): the lat/lon noise grid degenerates at
      // the poles (longitude columns converge), which otherwise renders as a
      // starburst of per-column winner flicker right at the pole.
      float nd   = (dist + smoothNoise(lat, lon, float(i)) * dist * BOUNDARY_NOISE * cosL) * g.w;
      if (nd < bestD)        { secondD = bestD; secondC = bestC; bestD = nd; bestC = uColor[i]; }
      else if (nd < secondD) { secondD = nd; secondC = uColor[i]; }
    }

    // One-screen-pixel anti-aliased seam: 50/50 mix exactly at the border,
    // pure region color a single pixel away.
    float gap = secondD - bestD;
    float t   = 0.5 * (1.0 - smoothstep(0.0, fwidth(gap) * 1.5 + 1e-6, gap));

    gl_FragColor = vec4(mix(bestC, secondC, t), uOpacity);
    #include <colorspace_fragment>
  }
`;
