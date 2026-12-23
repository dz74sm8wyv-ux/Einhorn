// App-Icon „Licht und Schatten“: zeichnet den Löwen einmal und erzeugt daraus alle Icons, Startbilder und das Google-Icon.
// Aufruf aus lionstar/: node tools/icon.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const STORE = '/mnt/project-files/lionstar-start/store-bilder/google';
const DARK = '#0d0620', PINK = '#ff2e7e', SPLASH = '#1d1648', PI = Math.PI;
const n = v => v.toFixed(1);
const poly = (pts, fill) => `<path d="M${pts.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}Z" fill="${fill}"/>`;
const grad = (id, a, b, dir = 'x2="0" y2="1"') => `<linearGradient id="${id}" x1="0" y1="0" ${dir}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

// Mähnensträhne: spitz zulaufende Form entlang einer Kurve a → c → b
function strand(a, c, b, width, fill) {
  const left = [], right = [], N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
    const dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
    const len = Math.hypot(dx, dy) || 1, h = width * Math.pow(Math.max(0, Math.sin(PI * Math.pow(t, .62))), .8) / 2;
    left.push([x - dy / len * h, y + dx / len * h]); right.unshift([x + dy / len * h, y - dx / len * h]);
  }
  return poly([...left, ...right], fill);
}
function mane(k, front, back) {
  let s = '';
  for (const outer of [1, 0]) for (let i = 0; i < 8; i++) {
    const a = -PI / 2 + (i + outer / 2) * PI / 7.8, b = a + .2, R = outer ? 500 : 432;
    s += strand([k * 120 * Math.cos(a), 120 * Math.sin(a)], [k * R * .72 * Math.cos(a - .16), R * .72 * Math.sin(a - .16)], [k * R * Math.cos(b), R * Math.sin(b)], outer ? 120 : 128, outer ? back : front);
  }
  return s;
}
const HEAD = 'M0 -236 L88 -218 L150 -262 L206 -226 L196 -120 L212 20 L176 150 L104 254 L0 296';
const half = (k, front, back, skin, eye) => `<g clip-path="url(#${k > 0 ? 'r' : 'l'})">${mane(k, front, back)}</g><g transform="scale(${k} 1)">
<path d="${HEAD}" fill="${skin}" stroke="${DARK}" stroke-width="22" stroke-linejoin="round"/><path d="${HEAD}Z" fill="${skin}"/>
<path d="M34 -28 L70 -70 L196 -112 L176 -58 L128 -14 L58 -6Z M0 96 L74 96 L48 146 L12 166 L12 200 L92 184 L72 214 L0 224Z M150 -224 L180 -206 L172 -150 L128 -192Z" fill="${DARK}"/>
<path d="M74 -30 L112 -56 L168 -72 L150 -44 L118 -24Z" fill="${eye}"/></g>`;
const DEFS = grad('o', '#ffe04a', '#ff6a2b') + grad('m', '#ff8a2b', PINK) + grad('n', '#2b1257', '#1c0c3d') + grad('n2', '#3a1a70', '#25104f')
  + '<clipPath id="r"><path d="M0 -900H900V900H0Z"/></clipPath><clipPath id="l"><path d="M1 -900H-900V900H1Z"/></clipPath><clipPath id="round"><rect width="1024" height="1024" rx="224"/></clipPath>';
const LION = half(-1, 'url(#n2)', 'url(#n)', '#2f1560', PINK) + half(1, 'url(#o)', 'url(#m)', 'url(#o)', '#fff')
  + `<path d="M-14 -470H0V460H-14Z" fill="${DARK}"/>`
  + poly([[0, -216], [20, -160], [76, -140], [20, -120], [0, -64]], DARK) + poly([[-14, -200], [-24, -160], [-84, -140], [-24, -120], [-14, -80]], PINK);

// x, y, z: Lage und Größe des Löwen; bg: Grund; round: runde Ecken; pad: Rand um das ganze Icon (Startbild)
function svg({ x = 470, y = 520, z = 1.12, bg = DARK, round = false, lion = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs>${DEFS}</defs><g${round ? ' clip-path="url(#round)"' : ''}>${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}${lion ? `<g transform="translate(${x} ${y}) scale(${z})">${LION}</g>` : ''}</g></svg>`;
}
const FULL = svg(), ROUND = svg({ round: true });
const SAFE = svg({ x: 512, y: 512, z: .8 }); // Android schneidet rund aus: ganzer Löwe in der sicheren Zone
const url = s => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');

const b = await chromium.launch(), p = await b.newPage();
async function png(file, size, src, { inner = size, bg = 'transparent' } = {}) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${bg}"><img src="${url(src)}" width="${inner}" height="${inner}" style="display:block">`);
  await p.evaluate(() => document.images[0].decode());
  await p.screenshot({ path: file, omitBackground: bg === 'transparent' });
}
fs.writeFileSync('icons/icon.svg', ROUND);
await png('icons/icon-180.png', 180, FULL, { bg: DARK });   // iOS rundet selbst
await png('icons/icon-192.png', 192, ROUND);
await png('icons/icon-512.png', 512, ROUND);
await png('icons/icon-512-maskable.png', 512, SAFE, { bg: DARK });
await png('app/assets/icon-only.png', 1024, FULL, { bg: DARK });
await png('app/assets/icon-foreground.png', 1024, svg({ x: 512, y: 512, z: .92, bg: null }));
await png('app/assets/icon-background.png', 1024, svg({ lion: false }), { bg: DARK });
for (const f of ['splash', 'splash-dark']) await png(`app/assets/${f}.png`, 2732, ROUND, { inner: 700, bg: SPLASH });
if (fs.existsSync(STORE)) await png(`${STORE}/icon-512.png`, 512, FULL, { bg: DARK }); // Google rundet selbst
await b.close();
console.log('Icons erzeugt.');
