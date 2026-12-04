// Gallery view — every photo, one at a time in a single column, grouped by
// region with a small label between regions (gallery/index.html). Regions run
// in REGIONS order, except LEAD_REGION comes first.
// Reads the same entries the globe does, so a photo uploaded to R2 shows up
// here with no extra authoring. Photos only — no per-type branching here.

const mainEl   = document.getElementById('gallery');
const statusEl = document.getElementById('gallery-status');

// Native lazy-loading can request several photos at once from the
// rate-limited r2.dev endpoint; a throttled photo gets a couple of spaced-out
// retries before it is shown as unavailable.
const RETRY_LIMIT   = 2;
const RETRY_BASE_MS = 1200;   // 1.2s, then 2.4s

// The gallery opens on this region; the globe's own order is untouched.
const LEAD_REGION = 'landscape';

export function renderGallery(regions, photos) {
  let shown = 0;

  const ordered = [
    ...regions.filter(r => r.id === LEAD_REGION),
    ...regions.filter(r => r.id !== LEAD_REGION),
  ];

  ordered.forEach(region => {
    const regionPhotos = photos.filter(p => p.region === region.id);
    if (regionPhotos.length === 0) return;   // empty region: no section
    shown += regionPhotos.length;

    const section = el('section', 'gallery-section');
    section.append(el('h2', 'gallery-label', region.label));
    regionPhotos.forEach(photo => section.append(photoEl(photo)));
    mainEl.append(section);
  });

  if (shown === 0) {
    console.error('[gallery] no photos loaded');
    statusEl.textContent = 'Photos couldn\'t load.';
    return;
  }
  statusEl.remove();

  // The first photo is the page's largest paint: fetch it now, at high priority.
  const first = mainEl.querySelector('.gallery-photo');
  first.loading = 'eager';
  first.fetchPriority = 'high';
}

function photoEl(photo) {
  const img = el('img', 'gallery-photo');
  img.alt      = photo.title;
  img.loading  = 'lazy';
  img.decoding = 'async';
  // Displayed size from the index reserves the photo's space before it loads
  // (CSS sizes [width] photos from --ar), so the page doesn't jump and
  // lazy-loading only fetches photos near the screen.
  if (photo.w) {
    img.width  = photo.w;
    img.height = photo.h;
    img.style.setProperty('--ar', photo.w / photo.h);
  }

  let attempt = 0;
  img.addEventListener('error', () => {
    if (attempt < RETRY_LIMIT) {
      setTimeout(() => { img.src = photo.src; }, RETRY_BASE_MS * 2 ** attempt++);
      return;
    }
    console.warn(`[gallery warn] photo failed: ${photo.src}`);
    img.replaceWith(el('p', 'gallery-unavailable', 'image unavailable'));
  });

  img.src = photo.src;
  return img;
}

function el(tag, className, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
