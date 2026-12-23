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
    const len = Math.hypot(dx, dy) || 1, h = width * 1.55 * Math.sqrt(t) * Math.pow(u, 1.2);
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
const HEAD = 'M0 -232 L88 -212 Q118 -256 160 -262 Q202 -254 206 -210 Q208 -160 194 -120 Q216 -40 208 24 Q200 96 172 152 Q146 214 104 256 Q56 296 0 304';
// c: Haut, Nasenrücken, Wangenschatten, Schnauze, Auge, Stern
const half = (k, c) => `<g transform="scale(${k} 1)">
<path d="${HEAD}Z" fill="${c.skin}"/>
<path d="M194 -120 Q216 -40 208 24 Q200 96 172 152 Q146 214 104 256 L98 178 Q130 118 126 60 Q170 -10 186 -96Z" fill="${c.shade}"/>
<path d="M0 -40 L34 -34 Q42 30 80 92 L0 92Z" fill="${c.bridge}"/>
<path d="M0 100 L78 90 Q114 118 112 160 Q106 180 88 190 Q50 202 0 202Z" fill="${c.muzzle}"/>
<path d="M124 -196 Q142 -224 160 -228 Q178 -220 178 -198 Q176 -172 168 -150 Q150 -180 124 -196Z" fill="${DARK}"/>
<path d="M26 -14 Q40 -52 84 -72 Q150 -104 210 -140 Q206 -80 184 -46 Q152 -2 98 4 Q58 6 26 -14Z" fill="${DARK}"/>
<path d="M66 -24 Q104 -58 180 -84 Q164 -34 114 -18 Q88 -12 66 -24Z" fill="${c.eye}"/>
<path d="M0 82 L64 82 Q82 86 72 104 Q52 138 9 154 L9 176 Q56 180 98 176 Q74 204 0 204Z" fill="${DARK}"/>
<path d="M0 -226 Q12 -152 74 -140 Q12 -128 0 -54Z" fill="${c.star}"/></g>`;
const side = (k, front, back) => `<g clip-path="url(#${k > 0 ? 'r' : 'l'})">${mane(k, front, back)}</g>`;
const line = (d, w) => [1, -1].map(k => `<path d="${d}" transform="scale(${k} 1)" fill="none" stroke="${DARK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
const DEFS = grad('o', '#ffe45c', '#ff7a2b') + grad('m', '#ff8a2b', PINK) + grad('n', '#4a259c', '#2a1263') + grad('n2', '#6236c4', '#3a1a80')
  + '<clipPath id="r"><path d="M0 -900H900V900H0Z"/></clipPath><clipPath id="l"><path d="M.6 -900H-900V900H.6Z"/></clipPath><clipPath id="round"><rect width="1024" height="1024" rx="224"/></clipPath>';
const LION = side(-1, 'url(#n2)', 'url(#n)') + side(1, 'url(#o)', 'url(#m)') + line(HEAD, 38)
  + half(-1, { skin: '#4d28a6', shade: '#371983', bridge: '#6a3fd0', muzzle: '#6236c4', eye: PINK, star: PINK })
  + half(1, { skin: '#ffb531', shade: '#ff8526', bridge: '#ffdc5e', muzzle: '#fff0c2', eye: '#fff', star: '#fff' });

// x, y, z: Lage und Größe des Löwen; bg: Grund; round: runde Ecken; pad: Rand um das ganze Icon (Startbild)
function svg({ x = 512, y = 512, z = 1.2, bg = DARK, round = false, lion = true } = {}) {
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
