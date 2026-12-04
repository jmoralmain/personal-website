// Gallery page entry — wiring only, like main.js: load the photo index for
// every region, then hand it to the gallery view. No Three.js on this page.
// See docs/GALLERY_PLAN.md.

import { REGIONS }         from './content/manifest.js';
import { loadFolderTiles } from './content/r2loader.js';
import { renderGallery }   from './ui/gallery.js';

const folders = REGIONS
  .filter(r => r.folder)
  .map(r => ({ region: r.id, folder: r.folder }));

loadFolderTiles(folders)
  .then(photos => renderGallery(REGIONS, photos))
  .catch(err => {
    console.error('[gallery] failed to load photos:', err);
    renderGallery(REGIONS, []);
  });
