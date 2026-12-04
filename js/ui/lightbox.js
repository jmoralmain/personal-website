// Full-screen photo view. Clicking an image tile opens the photo at full size
// over the globe; click anywhere, the × button, or Esc to close.

const lightbox = document.getElementById('lightbox');
const imgEl    = document.getElementById('lightbox-img');
const captionEl = document.getElementById('lightbox-caption');
const closeBtn = document.getElementById('lightbox-close');

let srcDropTimer = null;
let opener = null;   // element focused when the lightbox opened; refocused on close

export function openLightbox({ src, title, caption }) {
  document.getElementById('about')?.classList.remove('open');
  opener = document.activeElement;
  clearTimeout(srcDropTimer);
  // Clear any previous photo before assigning: reopening within the 500ms
  // src-drop window must not show the OLD photo while the new one downloads.
  if (imgEl.src !== src) imgEl.removeAttribute('src');
  imgEl.src = src;
  imgEl.alt = title ?? '';

  const titleHtml   = title   ? `<strong>${escapeHtml(title)}</strong>` : '';
  const captionHtml = caption ? escapeHtml(caption) : '';
  captionEl.innerHTML = titleHtml + captionHtml;

  lightbox.classList.remove('hidden');
}

export function closeLightbox() {
  lightbox.classList.add('hidden');
  // Keyboard users land back on the photo they opened (gallery page); on the
  // globe the opener is the body/canvas and this is a harmless no-op.
  opener?.focus?.({ preventScroll: true });
  opener = null;
  // Drop the src so a large image isn't held in memory while closed — but only
  // after the 0.45s fade-out finishes, so the photo doesn't blank mid-fade.
  clearTimeout(srcDropTimer);
  srcDropTimer = setTimeout(() => imgEl.removeAttribute('src'), 500);
}

// Backdrop click closes; clicking the image itself does not (so users can
// inspect it). The × button and Escape always close.
lightbox.addEventListener('click', (e) => {
  if (e.target === imgEl) return;
  closeLightbox();
});
closeBtn.addEventListener('click', closeLightbox);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) closeLightbox();
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
