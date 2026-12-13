// The landing's still of the chrome mark at the widths its srcset offers (src/pages/index.astro), made from the 2x still
// public/img/tower-m-chrome.webp (568 px wide). Run it again whenever that still is rendered again: node scripts/still-sizes.mjs
// 284 px is the mark's widest size in CSS pixels, for 1x screens; 380 px fits phones near 2x; 2x and 3x screens get the original.
import sharp from 'sharp';

for (const w of [284, 380]) {
  await sharp('public/img/tower-m-chrome.webp')
    .resize({ width: w, kernel: 'lanczos3' })
    .webp({ quality: 80, alphaQuality: 100, effort: 6 })
    .toFile(`public/img/tower-m-chrome-${w}.webp`);
}
