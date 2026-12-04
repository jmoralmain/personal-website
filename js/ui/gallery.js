// Gallery view — every photo, grouped by region in REGIONS order, as a plain
// scrolling page (gallery.html). Reads the same entries the globe does, so a
// photo uploaded to R2 shows up here with no extra authoring.
//
// Layout is pure CSS (justified rows: each photo's flex-grow is its aspect
// ratio — see the Gallery block in css/style.css). This module only builds
// the DOM and handles per-photo load/retry/failure. Photos only, by design
// (docs/GALLERY_PLAN.md D3) — there is no per-type branching here.

import { openLightbox } from './lightbox.js';

const navEl    = document.getElementById('gallery-nav');
const mainEl   = document.getElementById('gallery');
const statusEl = document.getElementById('gallery-status');

// Native lazy-loading can request a screenful of photos at once from the
// rate-limited r2.dev endpoint; a throttled photo gets a couple of spaced-out
// retries before it is shown as unavailable.
const RETRY_LIMIT   = 2;
const RETRY_BASE_MS = 1200;   // 1.2s, then 2.4s

export function renderGallery(regions, photos) {
  let shown = 0;

  regions.forEach(region => {
    const regionPhotos = photos.filter(p => p.region === region.id);
    if (regionPhotos.length === 0) return;   // empty region: no section, no link
    shown += regionPhotos.length;
    navEl.append(navLink(region));
    mainEl.append(buildSection(region, regionPhotos));
  });

  if (shown === 0) {
    console.error('[gallery] no photos loaded');
    statusEl.textContent = 'Photos couldn\'t load. ';
    const back = el('a', '', 'Try the globe →');
    back.href = 'index.html';
    statusEl.append(back);
    return;
  }
  statusEl.remove();

  // A #region deep link arrives before its section exists — scroll now.
  // An unknown hash finds nothing and the page stays at the top.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

function navLink(region) {
  const a = el('a', 'region-jump', region.label);
  a.href = `#${region.id}`;
  a.style.setProperty('--swatch', `var(--region-${region.id})`);
  return a;
}

function buildSection(region, regionPhotos) {
  const section = el('section', 'gallery-section');
  section.id = region.id;
  section.style.setProperty('--swatch', `var(--region-${region.id})`);

  const grid = el('div', 'gallery-grid');
  regionPhotos.forEach(photo => grid.append(photoCell(photo)));

  section.append(
    el('h2', 'gallery-title', region.label),
    el('p', 'gallery-blurb', region.body ?? ''),
    grid,
  );
  return section;
}

function photoCell(photo) {
  const cell = el('button', 'gallery-photo');
  cell.type = 'button';

  const hasSize = Number.isInteger(photo.w) && Number.isInteger(photo.h);
  if (hasSize) cell.style.setProperty('--ar', photo.w / photo.h);
  // Blur-up: the tiny preview from the index paints instantly behind the photo.
  if (photo.preview) cell.style.backgroundImage = `url("${photo.preview}")`;

  const img = el('img');
  img.alt      = photo.title ?? '';
  img.loading  = 'lazy';
  img.decoding = 'async';
  if (hasSize) { img.width = photo.w; img.height = photo.h; }

  img.addEventListener('load', () => {
    // Older index entries have no w/h: learn the shape from the photo itself.
    if (!hasSize) cell.style.setProperty('--ar', img.naturalWidth / img.naturalHeight);
    cell.classList.add('loaded');
  });

  let attempt = 0;
  img.addEventListener('error', () => {
    if (attempt < RETRY_LIMIT) {
      setTimeout(() => { img.src = photo.src; }, RETRY_BASE_MS * 2 ** attempt++);
      return;
    }
    console.warn(`[gallery warn] photo failed: ${photo.src}`);
    cell.classList.add('failed');
    cell.style.backgroundImage = '';
    cell.disabled = true;
    cell.append(el('span', 'gallery-unavailable', 'image unavailable'));
  });

  cell.addEventListener('click', () => openLightbox(photo));
  img.src = photo.src;
  cell.append(img);
  return cell;
}

function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
