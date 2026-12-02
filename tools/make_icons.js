/* Draws the app icons from the site's favicon (the lime "$" on the money-green square in website/index.html), with the same
   Chromium that renders the site, and writes them to website/icons/:

     icon-192.png, icon-512.png    the favicon as it is, rounded square with transparent corners ("any" in the manifest)
     icon-maskable-512.png         the same on a full square: Android cuts its own shape out of it ("maskable")
     apple-touch-icon.png          180 px, full square: iOS rounds it itself

     node tools/make_icons.js

   The same four files are written to app/icons/ for the app, so the two can be told apart later by changing one of them.
   Needs Playwright with Chromium (npm i playwright). Run it when the favicon changes, and commit the PNGs. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUTS = [path.join(ROOT, 'website', 'icons'), path.join(ROOT, 'app', 'icons')];

// the favicon is a data: URI on the page's <link rel="icon">; take the green and the glyph from it
const html = fs.readFileSync(path.join(ROOT, 'website', 'index.html'), 'utf8');
const m = /<link rel="icon" href="data:image\/svg\+xml,([^"]+)"/.exec(html);
if (!m) { console.error('No <link rel="icon" href="data:image/svg+xml,..."> in website/index.html'); process.exit(1); }
const svg = decodeURIComponent(m[1]);
const green = (/<rect[^>]*fill='(#[0-9a-fA-F]{3,8})'/.exec(svg) || [])[1];
const glyph = (/(<path[\s\S]*?\/>)/.exec(svg) || [])[1];
if (!green || !glyph) { console.error('The favicon is not a rect and a path any more: update tools/make_icons.js.'); process.exit(1); }

// size px; rounded: the favicon's own corners (8 of 32); otherwise a full square
const draw = (size, rounded) => `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block}</style>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><rect width="32" height="32" rx="${rounded ? 8 : 0}" fill="${green}"/>${glyph}</svg>`;

const ICONS = [
  ['icon-192.png', 192, true],
  ['icon-512.png', 512, true],
  ['icon-maskable-512.png', 512, false],
  ['apple-touch-icon.png', 180, false],
];

(async () => {
  OUTS.forEach((d) => fs.mkdirSync(d, { recursive: true }));
  const browser = await chromium.launch();
  for (const [file, size, rounded] of ICONS) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(draw(size, rounded));
    const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
    OUTS.forEach((d) => fs.writeFileSync(path.join(d, file), png));
    await page.close();
    console.log('wrote website/icons/' + file + ' and app/icons/' + file);
  }
  await browser.close();
})();
