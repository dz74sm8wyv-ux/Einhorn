// Endlose, ruhige Reise durch Traumlandschaften (Canvas, Parallaxe).
// Berge, Hügel, Bäume, Seen und eine Blumenwiese werden aus Rauschfunktionen erzeugt –
// es wiederholt sich nichts. Landschafts-Stimmungen (Biome) gehen fließend ineinander über.
import { UNI_SVG } from './ambient.js?v=26';

// ---------- Rauschen ----------
const hash = n => { let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const smooth = t => t * t * (3 - 2 * t);
function noise(x, seed) { const i = Math.floor(x), f = x - i; return hash(i * 7 + seed * 1013) * (1 - smooth(f)) + hash((i + 1) * 7 + seed * 1013) * smooth(f); }
function fbm(x, seed, oct = 5) { let a = 0, amp = .5, fr = 1, norm = 0; for (let o = 0; o < oct; o++) { a += amp * noise(x * fr, seed + o * 31); norm += amp; amp *= .5; fr *= 2.03; } return a / norm; }
function ridged(x, seed, oct = 5) { let a = 0, amp = .55, fr = 1, norm = 0; for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(noise(x * fr, seed + o * 17) * 2 - 1); a += amp * n * n; norm += amp; amp *= .5; fr *= 2.1; } return a / norm; }
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---------- Farben & Biome ----------
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const BIOMES = [
  { name: 'Frühlingswiese', skyT: '#9fb8f0', skyB: '#ffe1ec', far: '#a9a6e0', mtn: '#8c86c9', snow: '#fff8ff', hill: '#8fd3a6', hill2: '#b5e7a8', grass: '#86cf8f', flowers: ['#ff8fc7', '#ffffff', '#9fd8ff', '#ffd1f0', '#c9a7ff', '#ffe98a'], trees: '#6fbf8a' },
  { name: 'Lavendeltal', skyT: '#b7a8f0', skyB: '#ffd9e6', far: '#b6a3df', mtn: '#9a85c8', snow: '#fff6ff', hill: '#a6c99a', hill2: '#c2a6e8', grass: '#97c98e', flowers: ['#b38bff', '#d6b8ff', '#ffffff', '#ff9fd6', '#8fc6ff', '#c9a7ff'], trees: '#7fb592' },
  { name: 'Kirschblütenhain', skyT: '#a9c4f5', skyB: '#fff0f3', far: '#b3b0e6', mtn: '#958fcf', snow: '#ffffff', hill: '#9edab0', hill2: '#c7ecb2', grass: '#8fd49a', flowers: ['#ffb3d1', '#ff7fb4', '#ffffff', '#ffd6e8', '#a8dcff', '#fff0a8'], trees: '#ffb8d6' },
  { name: 'Bergsee', skyT: '#8fb7ef', skyB: '#e8f4ff', far: '#9eb0dc', mtn: '#7d8fc4', snow: '#ffffff', hill: '#86cfa9', hill2: '#a9e3b8', grass: '#7fcb94', flowers: ['#8fd3ff', '#ffffff', '#ff9ccd', '#c3e8ff', '#ffe28a', '#b9a3ff'], trees: '#5fae86' },
  { name: 'Abendgold', skyT: '#c4a4e6', skyB: '#ffd9b8', far: '#c3a3d6', mtn: '#a587c0', snow: '#fff3ea', hill: '#b4d39a', hill2: '#cfe0a0', grass: '#a3cf8a', flowers: ['#ff9f8f', '#ffc38a', '#ffffff', '#ff8fc7', '#ffe08a', '#a8d0ff'], trees: '#8ab87e' },
].map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? hex(v) : Array.isArray(v) ? v.map(hex) : v])));
// Biom-Gewichtung entlang der Welt (sehr langsam wechselnd)
const BIOME_LEN = 2600; // Welt-Pixel (Wiesen-Ebene) je Stimmung
function biomeAt(wx) {
  const p = wx / BIOME_LEN, i = Math.floor(p), f = smooth(Math.min(1, Math.max(0, (p - i - .7) / .3)));
  const bi = k => (Math.floor(hash(k * 13 + 5) * (BIOMES.length - 1)) + k) % BIOMES.length; // nie zweimal dieselbe Stimmung hintereinander
  const a = bi(i), b = bi(i + 1);
  return { a: BIOMES[a], b: BIOMES[b], f, ai: a, bi: b };
}
const pal = (wx, key) => { const { a, b, f } = biomeAt(wx); return mix(a[key], b[key], f); };

// ---------- Ebenen ----------
// f = Parallaxe-Faktor, y0/y1 = vertikales Band (Anteil der Höhe)
const LAYERS = [
  { id: 'far', f: .07, y0: .12, y1: .62, draw: drawFar },
  { id: 'mtn', f: .18, y0: .2, y1: .66, draw: drawMtn },
  { id: 'hill', f: .42, y0: .44, y1: .74, draw: drawHill },
  { id: 'meadow', f: 1, y0: .58, y1: 1.0, draw: drawMeadow },
];
const CW = 512;
let cv, ctx, W = 0, H = 0, cams = 0, last = 0, cache = new Map(), uniImg = null, running = false;
const SPEED = 16; // CSS-Pixel pro Sekunde auf der Wiesen-Ebene – gemächlich

export function initLandscape(canvas) {
  cv = canvas; ctx = cv.getContext('2d');
  uniImg = new Image(); uniImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(UNI_SVG);
  cams = (Date.now() / 1000 % 100000) * 2; // jeder startet an einer anderen Stelle der Reise
  const resize = () => { W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); cache.clear(); frame(performance.now(), true); };
  addEventListener('resize', resize); resize();
  window.einhornReise = x => { cams = x; frame(performance.now(), true); }; // zum Ausprobieren: an eine Stelle der Reise springen
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  running = true;
  const loop = t => { if (!document.hidden) frame(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

function frame(t, force = false) {
  const dt = last ? Math.min(.1, (t - last) / 1000) : 0;
  if (!force && t - last < 33) return; // ~30 Bilder/s genügen
  last = t; cams += dt * SPEED;
  const zoom = 1.04 + .035 * Math.sin(t / 47000); // ganz langsames Hineinzoomen und wieder hinaus
  const d = cv.width / W;
  ctx.setTransform(d * zoom, 0, 0, d * zoom, -(zoom - 1) * W * d / 2, -(zoom - 1) * H * d * .55);
  drawSky(cams);
  for (const L of LAYERS) {
    const wx0 = cams * L.f - W * .1, h0 = Math.floor(L.y0 * H), hh = Math.ceil((L.y1 - L.y0) * H);
    const c0 = Math.floor(wx0 / CW), c1 = Math.floor((wx0 + W * 1.2) / CW);
    for (let c = c0; c <= c1; c++) ctx.drawImage(chunk(L, c, hh, h0), Math.round(c * CW - wx0 - W * .1), h0);
  }
  // alte Kacheln aufräumen
  if (cache.size > 40) for (const k of [...cache.keys()].slice(0, cache.size - 30)) cache.delete(k);
}

function chunk(L, c, hh, h0) {
  const key = L.id + c + ':' + hh;
  let cnv = cache.get(key);
  if (!cnv) {
    cnv = document.createElement('canvas'); cnv.width = CW; cnv.height = hh;
    const g = cnv.getContext('2d');
    L.draw(g, c, hh, h0, L.f);
    cache.set(key, cnv);
  }
  return cnv;
}

function drawSky(cs) {
  const wx = cs + W / 2;
  const top = pal(wx, 'skyT'), bot = pal(wx, 'skyB');
  const g = ctx.createLinearGradient(0, 0, 0, H * .7);
  g.addColorStop(0, rgb(top)); g.addColorStop(.75, rgb(mix(top, bot, .8))); g.addColorStop(1, rgb(bot));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  // weiche Sonne im Gegenlicht
  const sx = W * .62, sy = H * .4, sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .45);
  sg.addColorStop(0, 'rgba(255,252,235,.95)'); sg.addColorStop(.12, 'rgba(255,240,200,.55)'); sg.addColorStop(1, 'rgba(255,220,230,0)');
  ctx.fillStyle = sg; ctx.fillRect(-20, -20, W + 40, H + 40);
}

// Hilfsfunktion: Höhe (0..1 im Band) je Ebene
const hFar = wx => .25 + .6 * ridged(wx / 520, 11, 4);
const hMtn = wx => .12 + .7 * ridged(wx / 380, 23, 4) * (.55 + .45 * fbm(wx / 1600, 29, 2));
const hHill = wx => .5 + .35 * fbm(wx / 300, 41, 3);

// 2D-Rauschen für Felsstrukturen
function n2(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(x - ix), fy = smooth(y - iy);
  const h = (i, j) => hash(i * 374761 + j * 668265 + seed * 9176);
  return (h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) + (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy;
}
function rock(x, y, seed) { let a = 0, amp = .5, fr = 1; for (let o = 0; o < 3; o++) { a += amp * (1 - Math.abs(n2(x * fr, y * fr, seed + o) * 2 - 1)); amp *= .5; fr *= 2.2; } return a / .875; }

// Bergkette pixelweise: Grate werfen schräge Flanken, Licht von rechts, Schnee auf den Gipfeln, Dunst nach unten
function drawRange(g, c, hh, f, hfun, colKey, snowLine, haze, shade) {
  const sun = [255, 244, 230], shadow = [92, 80, 150];
  const hs = new Float32Array(CW + 160);
  for (let i = 0; i < CW + 160; i++) hs[i] = hfun(c * CW + i - 80);
  const img = g.createImageData(CW, hh), D = img.data;
  const pals = [];
  for (let x = 0; x < CW; x += 16) { const wx = (c * CW + x) / f; pals.push([pal(wx, colKey), pal(wx, 'skyB'), pal(wx, 'snow')]); }
  for (let x = 0; x < CW; x++) {
    const h = hs[x + 80], top = Math.floor((1 - h) * hh);
    const [base, sky, snowC] = pals[x >> 4];
    for (let y = Math.max(0, top); y < hh; y++) {
      const d = (y - top) / hh; // Tiefe unter dem Grat
      // Flanken verlaufen schräg: Neigung an einer nach unten versetzten Stelle des Grats
      const off = Math.min(78, d * hh * .9);
      const sl = (hs[x + 80 + Math.round(off * .5) + 3] - hs[x + 80 + Math.round(off * .5) - 3]) * 30
        + (rock((c * CW + x) / 26 + d * 3, d * hh / 18, 7) - .55) * 1.1;
      const lit = Math.max(-1, Math.min(1, sl));
      let col = lit > 0 ? mix(base, sun, lit * shade) : mix(base, shadow, -lit * shade * .65);
      const hz = Math.min(1, d * 1.6) * haze;
      col = mix(col, mix(sky, [255, 250, 252], .5), hz);
      // Schnee: nahe am Grat und nur bei hohen Gipfeln
      if (h > snowLine) { const sd = (h - snowLine) * 1.2; if (d < sd * (.6 + .4 * rock((c * CW + x) / 9, y / 9, 3))) col = mix(snowC, col, lit > 0 ? .05 : .35); }
      const k = (y * CW + x) * 4; D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; D[k + 3] = 255;
    }
    // weiche Kante am Grat
    if (top > 0 && top < hh) { const k = ((top - 1) * CW + x) * 4; const col = mix(base, sky, .5); D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; D[k + 3] = 110; }
  }
  g.putImageData(img, 0, 0);
}
function drawFar(g, c, hh, h0, f) {
  drawRange(g, c, hh, f, hFar, 'far', .66, .7, .3);
  // ab und zu ein zarter Regenbogen hinter den Bergen
  const r = rng(c * 977 + 3);
  if (r() < .12) {
    const cx = r() * CW, cy = hh * .95, R = hh * (.55 + r() * .2);
    ['#ff9ab0', '#ffc28a', '#ffe98a', '#a8e6a0', '#9fd2ff', '#b7a3ff'].forEach((col, i) => { g.strokeStyle = col; g.globalAlpha = .22; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, R - i * 7, Math.PI, 0); g.stroke(); });
    g.globalAlpha = 1;
  }
}
function drawMtn(g, c, hh, h0, f) { drawRange(g, c, hh, f, hMtn, 'mtn', .6, .55, .45); }

function drawHill(g, c, hh, h0, f) {
  const r = rng(c * 131 + 7);
  for (let x = 0; x < CW; x++) {
    const lx = c * CW + x, wx = lx / f, h = hHill(lx), top = (1 - h) * hh;
    const gr = g.createLinearGradient(0, top, 0, hh);
    gr.addColorStop(0, rgb(pal(wx, 'hill2'))); gr.addColorStop(1, rgb(mix(pal(wx, 'hill'), pal(wx, 'skyB'), .25)));
    g.fillStyle = gr; g.fillRect(x, top, 1.2, hh - top);
  }
  // Bergsee
  const { a, b, f: bf } = biomeAt((c * CW + CW / 2) / f);
  const lakeBiome = (bf < .5 ? a : b).name === 'Bergsee';
  if (lakeBiome || r() < .12) {
    const lx = r() * CW * .6 + CW * .2, ly = hh * .86, lw = CW * (.35 + r() * .25);
    const lg = g.createLinearGradient(0, ly - 10, 0, ly + 20);
    lg.addColorStop(0, 'rgba(225,245,255,.95)'); lg.addColorStop(1, 'rgba(140,190,240,.9)');
    g.fillStyle = lg; g.beginPath(); g.ellipse(lx, ly, lw / 2, hh * .06, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1;
    for (let i = 0; i < 7; i++) { const y = ly - hh * .03 + i * hh * .01; g.beginPath(); g.moveTo(lx - lw * .3 + r() * 20, y); g.lineTo(lx + lw * .2 + r() * 30, y); g.stroke(); }
  }
  // Bäume (rund oder Tannen) auf den Hügeln
  const n = 3 + (r() * 9 | 0);
  for (let i = 0; i < n; i++) {
    const x = r() * CW, lx = c * CW + x, wx = lx / f, top = (1 - hHill(lx)) * hh;
    const s = 6 + r() * 9, y = top + 2 + r() * hh * .18;
    const col = pal(wx, 'trees');
    if (r() < .5) { // Laubbaum
      g.fillStyle = '#9b7aa8'; g.fillRect(x - 1, y - s * .2, 2, s * .9);
      for (let k = 0; k < 4; k++) { g.fillStyle = rgb(mix(col, [255, 255, 255], k * .12)); g.beginPath(); g.arc(x + (k - 1.5) * s * .28, y - s * .5 - (k % 2) * s * .25, s * .55, 0, Math.PI * 2); g.fill(); }
    } else { // Tanne
      g.fillStyle = rgb(mix(col, [60, 110, 100], .35)); g.beginPath(); g.moveTo(x, y - s * 1.9); g.lineTo(x - s * .55, y); g.lineTo(x + s * .55, y); g.fill();
      g.fillStyle = rgb(mix(col, [255, 255, 255], .25)); g.beginPath(); g.moveTo(x, y - s * 1.9); g.lineTo(x + s * .1, y); g.lineTo(x + s * .55, y); g.fill();
    }
  }
  // selten: kleines Märchenschloss auf einer Kuppe
  if (r() < .08) {
    let bx = 0, bh = 1; for (let x = 20; x < CW - 20; x += 4) { const h = hHill(c * CW + x); if (h > hHill(c * CW + bx) || bx === 0) bx = x; }
    const y = (1 - hHill(c * CW + bx)) * hh + 3;
    const tw = (x, w, h, col) => { g.fillStyle = col; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = '#c792d9'; g.beginPath(); g.moveTo(x - w * .7, y - h); g.lineTo(x, y - h - w * 1.3); g.lineTo(x + w * .7, y - h); g.fill(); };
    tw(bx - 9, 6, 18, '#fbeef8'); tw(bx + 9, 6, 16, '#fbeef8'); tw(bx, 9, 24, '#fff6fb');
    g.fillStyle = '#f2c9e6'; g.fillRect(bx - 12, y - 10, 24, 10); bh;
  }
}

function drawMeadow(g, c, hh, h0, f) {
  const r = rng(c * 7919 + 11);
  const H0 = innerHeight;
  // sanft welliger Boden
  const groundTop = x => hh * (.12 + .06 * fbm((c * CW + x) / 380, 61, 3));
  for (let x = 0; x < CW; x++) {
    const wx = c * CW + x, top = groundTop(x);
    const gr = g.createLinearGradient(0, top, 0, hh);
    const gc = pal(wx, 'grass');
    gr.addColorStop(0, rgb(mix(gc, pal(wx, 'skyB'), .35))); gr.addColorStop(.35, rgb(gc)); gr.addColorStop(1, rgb(mix(gc, [70, 130, 100], .35)));
    g.fillStyle = gr; g.fillRect(x, top, 1.2, hh - top);
  }
  // Grashalme
  for (let i = 0; i < 900; i++) {
    const x = r() * CW, yy = groundTop(x) + Math.pow(r(), .7) * (hh - groundTop(x)), d = (yy - groundTop(x)) / hh;
    const len = 3 + d * 16, col = pal(c * CW + x, 'grass');
    g.strokeStyle = rgb(mix(col, r() < .5 ? [255, 255, 255] : [60, 120, 90], .25 + r() * .2), .7); g.lineWidth = .6 + d * 1.2;
    g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + (r() - .5) * 4, yy - len * .6, x + (r() - .5) * 6, yy - len); g.stroke();
  }
  // Blumenfelder: Flecken mit dichteren Blüten, nach vorn größer
  const patches = 4 + (r() * 4 | 0);
  for (let p = 0; p < patches; p++) {
    const px = r() * CW, pw = 40 + r() * 140, fl = pal(c * CW + px, 'flowers') || BIOMES[0].flowers;
    const cols = biomeAt(c * CW + px); const set = (cols.f < .5 ? cols.a : cols.b).flowers;
    const main = set[r() * set.length | 0];
    for (let i = 0; i < 260; i++) {
      const x = px + (r() - .5) * pw * 2, top = groundTop(Math.max(0, Math.min(CW - 1, x)));
      const yy = top + Math.pow(r(), .8) * (hh - top), d = (yy - top) / hh;
      const s = .8 + d * 4.2;
      const col = r() < .6 ? main : set[r() * set.length | 0];
      flower(g, x, yy, s, col, r);
    }
  }
  // verstreute Einzelblüten
  for (let i = 0; i < 260; i++) {
    const x = r() * CW, top = groundTop(x), yy = top + Math.pow(r(), .8) * (hh - top), d = (yy - top) / hh;
    const cols = biomeAt(c * CW + x); const set = (cols.f < .5 ? cols.a : cols.b).flowers;
    flower(g, x, yy, .7 + d * 3.6, set[r() * set.length | 0], r);
  }
  // Pilze
  if (r() < .35) for (let i = 0; i < 2 + (r() * 3 | 0); i++) {
    const x = r() * CW, yy = groundTop(x) + hh * (.25 + r() * .3), s = 4 + r() * 5;
    g.fillStyle = '#fff6ec'; g.fillRect(x - s * .25, yy - s * .9, s * .5, s * .9);
    g.fillStyle = r() < .5 ? '#ff8fb0' : '#ff9e7a'; g.beginPath(); g.ellipse(x, yy - s * .9, s * .8, s * .55, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * .3, yy - s * 1.1, s * .12, 0, 7); g.arc(x + s * .25, yy - s * 1.2, s * .1, 0, 7); g.fill();
  }
  // grasende Einhörner (selten)
  if (uniImg?.complete && r() < .3) {
    const x = 60 + r() * (CW - 120), yy = groundTop(x) + hh * (.14 + r() * .14), s = 40 + (yy / hh) * 36;
    g.fillStyle = 'rgba(60,90,80,.18)'; g.beginPath(); g.ellipse(x, yy, s * .55, s * .09, 0, 0, 7); g.fill();
    g.save(); g.translate(x, yy - s * .92); if (r() < .5) g.scale(-1, 1);
    g.drawImage(uniImg, -s * .56, 0, s * 1.125, s); g.restore();
  }
}
function flower(g, x, y, s, col, r) {
  if (s < 1.6) { g.fillStyle = rgb(col, .95); g.beginPath(); g.arc(x, y, s * .8, 0, 7); g.fill(); return; }
  g.strokeStyle = 'rgba(90,150,100,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y + s * 2.2); g.lineTo(x, y); g.stroke();
  g.fillStyle = rgb(col, .97);
  for (let k = 0; k < 5; k++) { const a = k * 1.2566 + r(); g.beginPath(); g.arc(x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .45, s * .5, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,240,170,.95)'; g.beginPath(); g.arc(x, y, s * .28, 0, 7); g.fill();
}
