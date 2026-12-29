/* Makes the PNG icons and the share picture from icon.svg and share-card.html. Run only when one of them changes:
   node tools/pictures.js   (needs Playwright, see tests/run.sh) */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(process.env.NODE_MODULES || path.join(process.env.HOME, 'WhiteLabelApp/app/node_modules'), 'playwright'));
const root = path.join(__dirname, '..'), svg = fs.readFileSync(path.join(root, 'assets/icons/icon.svg'), 'utf8');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ colorScheme: 'light' });
  const icon = async (name, size, square, pad = 0) => {
    await p.setViewportSize({ width: size, height: size });
    const s = square ? svg.replace('rx="108"', 'rx="0"') : svg;
    await p.setContent(`<style>body{margin:0;background:${square ? '#2347c5' : 'transparent'};display:grid;place-items:center;height:100vh}svg{width:${100 - pad}%;display:block}</style>${s}`);
    await p.screenshot({ path: path.join(root, 'assets/icons', name), omitBackground: !square });
  };
  await icon('icon-192.png', 192); await icon('icon-512.png', 512);
  await icon('icon-180.png', 180, true); await icon('icon-maskable-512.png', 512, true, 22);
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.goto('file://' + path.join(__dirname, 'share-card.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(root, 'assets/share.png') });
  await b.close();
})();
