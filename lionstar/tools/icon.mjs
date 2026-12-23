// Erzeugt aus den Blender-Bildern in tools/icon3d/ alle Icons, Startbilder und das Google-Icon.
// Aufruf aus lionstar/: node tools/icon.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const STORE = '/mnt/project-files/lionstar-start/store-bilder/google', SPLASH = '#1d1648';
const src = n => 'data:image/png;base64,' + fs.readFileSync(`tools/icon3d/${n}.png`).toString('base64');
const ICON = src('icon'), FRONT = src('vorne'), GROUND = src('grund');
const img = (s, css = '') => `<img src="${s}" style="position:absolute;inset:0;margin:auto;width:100%;height:100%;${css}">`;

const b = await chromium.launch(), p = await b.newPage();
async function png(file, size, html, bg = 'transparent') {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0;height:100vh;position:relative;overflow:hidden;background:${bg}">${html}`);
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await p.screenshot({ path: file, omitBackground: bg === 'transparent' });
}
const round = 'border-radius:22.4%;';
await png('icons/icon-64.png', 64, img(ICON, round));
await png('icons/icon-180.png', 180, img(ICON), '#000');           // iOS rundet selbst
await png('icons/icon-192.png', 192, img(ICON, round));
await png('icons/icon-512.png', 512, img(ICON, round));
await png('icons/icon-512-maskable.png', 512, img(GROUND) + img(FRONT, 'transform:scale(.86);'), '#000'); // Karten in der sicheren Zone
await png('app/assets/icon-only.png', 1024, img(ICON), '#000');
await png('app/assets/icon-foreground.png', 1024, img(FRONT));
await png('app/assets/icon-background.png', 1024, img(GROUND), '#000');
for (const f of ['splash', 'splash-dark']) await png(`app/assets/${f}.png`, 2732, img(ICON, round + 'width:700px;height:700px;'), SPLASH);
if (fs.existsSync(STORE)) await png(`${STORE}/icon-512.png`, 512, img(ICON), '#000'); // Google rundet selbst
await b.close();
console.log('Icons erzeugt.');
