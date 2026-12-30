// Regenerates the social preview images from the current home page hero.
// Run after changing the hero headline, with the local server on port 4000:
//   NODE_PATH=<folder with playwright and sharp>/node_modules node _dev/share.cjs
const { chromium } = require('playwright'); const sharp = require('sharp'); const path = require('path');
const out = path.join(__dirname, '..', 'assets');
const css = `
  .nav, .site-header__actions, .hero .btn-row, .hero .facts, main > *:not(.hero):not(.mosaic-band), .site-footer { display: none !important; }
  html, body { height: 630px; overflow: hidden; }
  .wrap { max-width: none !important; padding-inline: 64px !important; }
  .site-header { position: static !important; background: none !important; border: 0 !important; }
  .site-header .wrap { padding-top: 40px !important; height: auto !important; }
  .site-header a { transform: scale(1.35); transform-origin: left center; }
  .hero { padding: 34px 0 0 !important; }
  .hero__title { font-size: 74px !important; max-width: none !important; line-height: 1 !important; }
  .hero__lead, .hero .lead { font-size: 25px !important; max-width: 900px !important; }
  .mosaic-band { position: absolute; left: 0; right: 0; bottom: 0; padding: 0 !important; margin: 0 !important; }
  .mosaic-band .wrap { padding: 0 !important; }
  .mosaic { border-radius: 0 !important; height: 134px; grid-auto-rows: 134px; overflow: hidden; }
  .m, .m::before { animation: none !important; } .m { opacity: 1 !important; transform: none !important; }`;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [lang, url] of [['uk', '/'], ['en', '/en/']]) {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    await p.goto('http://localhost:4000' + url, { waitUntil: 'load' });
    await p.addStyleTag({ content: css }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
    const png = await p.screenshot();
    await sharp(png).resize(1200, 630).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(out, `share-${lang}.jpg`));
  }
  await b.close();
})();
