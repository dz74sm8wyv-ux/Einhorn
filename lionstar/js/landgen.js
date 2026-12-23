// Erzeugt die Landschafts-Kacheln (Berge, Hügel, Wiese). Läuft im Hintergrund-Thread (landworker.js),
// damit das Bild im Vordergrund nie ruckelt; Notfalls auch im Haupt-Thread.
// ---------- Rauschen ----------
export const hash = n => { let h = Math.imul(n | 0, 0x27d4eb2d) ^ 0x9e3779b9; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const smooth = t => t * t * (3 - 2 * t);
function noise(x, seed) { const i = Math.floor(x), f = x - i; return hash(i * 7 + seed * 1013) * (1 - smooth(f)) + hash((i + 1) * 7 + seed * 1013) * smooth(f); }
function fbm(x, seed, oct = 5) { let a = 0, amp = .5, fr = 1, norm = 0; for (let o = 0; o < oct; o++) { a += amp * noise(x * fr, seed + o * 31); norm += amp; amp *= .5; fr *= 2.03; } return a / norm; }
function ridged(x, seed, oct = 5) { let a = 0, amp = .55, fr = 1, norm = 0; for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(noise(x * fr, seed + o * 17) * 2 - 1); a += amp * n * n; norm += amp; amp *= .5; fr *= 2.1; } return a / norm; }
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// ---------- Farben & Biome ----------
export const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const toRGB = b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? hex(v) : Array.isArray(v) ? v.map(hex) : v]));
const STANDARD = [
  { name: 'Frühlingswiese', skyT: '#9fb8f0', skyB: '#ffe1ec', far: '#d6b6e8', mtn: '#b89ddb', snow: '#fff8ff', hill: '#8fd3a6', hill2: '#b5e7a8', grass: '#86cf8f', flowers: ['#ff8fc7', '#ffffff', '#9fd8ff', '#ffd1f0', '#c9a7ff', '#ffe98a'], trees: '#6fbf8a' },
  { name: 'Lavendeltal', skyT: '#b7a8f0', skyB: '#ffd9e6', far: '#d4b2ea', mtn: '#b599d8', snow: '#fff6ff', hill: '#a6c99a', hill2: '#c2a6e8', grass: '#97c98e', flowers: ['#b38bff', '#d6b8ff', '#ffffff', '#ff9fd6', '#8fc6ff', '#c9a7ff'], trees: '#7fb592' },
  { name: 'Kirschblütenhain', skyT: '#a9c4f5', skyB: '#fff0f3', far: '#ebbbdd', mtn: '#cba0d4', snow: '#ffffff', hill: '#9edab0', hill2: '#c7ecb2', grass: '#8fd49a', flowers: ['#ffb3d1', '#ff7fb4', '#ffffff', '#ffd6e8', '#a8dcff', '#fff0a8'], trees: '#ffb8d6' },
  { name: 'Bergsee', skyT: '#8fb7ef', skyB: '#e8f4ff', far: '#c4bbea', mtn: '#a7a2da', snow: '#ffffff', hill: '#86cfa9', hill2: '#a9e3b8', grass: '#7fcb94', flowers: ['#8fd3ff', '#ffffff', '#ff9ccd', '#c3e8ff', '#ffe28a', '#b9a3ff'], trees: '#5fae86' },
  { name: 'Goldene Savanne', skyT: '#b4a6f0', skyB: '#ffe2c4', far: '#f1bccd', mtn: '#d9a3c2', snow: '#fff6ec', hill: '#e2c983', hill2: '#ecd79c', grass: '#d6c47e', flowers: ['#ffb27a', '#ffd88a', '#ffffff', '#ff9fb8', '#f6c1ff', '#fff3b0'], trees: '#a9c27a' },
  { name: 'Sternendämmerung', skyT: '#8f86dc', skyB: '#ffcfe0', far: '#c9a6e6', mtn: '#a68ad4', snow: '#fff4ff', hill: '#a6c4a6', hill2: '#c4b4e6', grass: '#9cc29a', flowers: ['#fff3b0', '#ffffff', '#c9b6ff', '#ffb3d9', '#9fd8ff', '#ffe08a'], trees: '#7fa894' },
  { name: 'Abendgold', skyT: '#c4a4e6', skyB: '#ffd9b8', far: '#efb8d0', mtn: '#cc9cc6', snow: '#fff3ea', hill: '#b4d39a', hill2: '#cfe0a0', grass: '#a3cf8a', flowers: ['#ff9f8f', '#ffc38a', '#ffffff', '#ff8fc7', '#ffe08a', '#a8d0ff'], trees: '#8ab87e' },
].map(toRGB);
// Look „Rosé“: rosa Himmel, fliederfarbene Berge, Wiese in Altrosa
const ROSE = [
  { name: 'Rosé', skyT: '#f29ac6', skyB: '#ffe9dc', far: '#eeb0d2', mtn: '#cf86bb', snow: '#fff6fa', hill: '#e9a9c8', hill2: '#f6c6d6', grass: '#e3a0c2', flowers: ['#ff5fa2', '#ffffff', '#ffc2dc', '#ffd9a8', '#d9a7ff', '#ff8fbf'], trees: '#d96fa5' },
  { name: 'Flieder', skyT: '#b79af0', skyB: '#ffd3e6', far: '#d8b0ea', mtn: '#b088d6', snow: '#fff4ff', hill: '#cfa3dd', hill2: '#e3bdf0', grass: '#c79ad8', flowers: ['#b77bff', '#ffffff', '#ff9fd6', '#e4c8ff', '#a8c8ff', '#ffb8dc'], trees: '#a874cf' },
  { name: 'Bergsee', skyT: '#a9b4f7', skyB: '#ffdcec', far: '#d5b4ec', mtn: '#ae90d8', snow: '#ffffff', hill: '#d9a8d6', hill2: '#efc4e2', grass: '#d49cca', flowers: ['#ff86c0', '#ffffff', '#b9d2ff', '#ffc9e2', '#cda8ff', '#ffe3b8'], trees: '#b97cc4' },
  { name: 'Pfirsichabend', skyT: '#f58fb0', skyB: '#ffdcb0', far: '#f3a9b8', mtn: '#d37fa4', snow: '#fff3ec', hill: '#eeaeb4', hill2: '#f9c9bb', grass: '#e8a3b0', flowers: ['#ff7f9f', '#ffd9a0', '#ffffff', '#ff5f95', '#ffb59a', '#e6a4ff'], trees: '#d9708f' },
  { name: 'Kirschblüte', skyT: '#e8a4e0', skyB: '#fff0f4', far: '#eebfe0', mtn: '#cc97cf', snow: '#ffffff', hill: '#efb6d3', hill2: '#fbd3e2', grass: '#eaaccb', flowers: ['#ff79b4', '#ffffff', '#ffd6e8', '#ff9fcb', '#f2b8ff', '#fff0c4'], trees: '#ff9ac6' },
].map(toRGB);
let BIOMES = STANDARD, rose = false;
export function setRose(on) { rose = !!on; BIOMES = rose ? ROSE : STANDARD; }
// Schattentöne der Pflanzen: sonst grün, im Look „Rosé“ beerig
const leaf = c => rose ? [c[0] + 90, c[1] - 55, c[2] + 35] : c;
// Biom-Gewichtung entlang der Welt (sehr langsam wechselnd)
const BIOME_LEN = 2600; // Welt-Pixel (Wiesen-Ebene) je Stimmung
export function biomeAt(wx) {
  const p = wx / BIOME_LEN, i = Math.floor(p), f = smooth(Math.min(1, Math.max(0, (p - i - .7) / .3)));
  const bi = k => (((Math.floor(hash(k * 13 + 5) * (BIOMES.length - 1)) + k) % BIOMES.length) + BIOMES.length) % BIOMES.length; // nie zweimal dieselbe Stimmung hintereinander
  const a = bi(i), b = bi(i + 1);
  return { a: BIOMES[a], b: BIOMES[b], f, ai: a, bi: b };
}
export const pal = (wx, key) => { const { a, b, f } = biomeAt(wx); return mix(a[key], b[key], f); };


export const CW = 512;
// Löwen-Standbilder je Art (kommen nach und nach aus dem Haupt-Thread)
const lionImg = {};
export function setUnicorn(img, kind = 'gold') { lionImg[kind] = img; }
const pickLion = (r, kinds) => { const ok = kinds.filter(k => lionImg[k]); return ok.length ? lionImg[ok[r() * ok.length | 0]] : null; };
const DRAW = { far: drawFar, mtn: drawMtn, hill: drawHill, meadow: drawMeadow };
// Liefert die Kachel und Zusatzinfos (z. B. Seen für das Glitzern)
let RES = 1; // Auflösung der Kachel: Gerätepixel je CSS-Pixel (scharf auf Retina-Bildschirmen)
let EX = 0;
export function genChunk(g, id, c, hh, f, R = 1, ex = 0) { RES = R; EX = ex; g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingQuality = 'high'; const meta = { lakes: [] }; DRAW[id](g, c, hh, 0, f, meta); return meta; }
// Hilfsfunktion: Höhe (0..1 im Band) je Ebene
const hFar = wx => .22 + .62 * ridged(wx / 520, 11, 4);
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
  // verträumtes Alpenglühen: Licht pfirsich-rosa, Schatten lavendel, Dunst rosa
  const sun = [255, 218, 230], shadow = [150, 128, 200], glow = [255, 188, 220], mist = [255, 232, 244];
  const R = RES, PW = CW * R, PH = Math.round(hh * R), PT = Math.round((hh + EX) * R), PAD = 80 * R;
  const hs = new Float32Array(PW + 2 * PAD);
  for (let i = 0; i < hs.length; i++) hs[i] = hfun(c * CW + (i - PAD) / R);
  const img = g.createImageData(PW, PT), D = img.data;
  const pals = [];
  for (let x = 0; x < CW; x += 16) { const wx = (c * CW + x) / f; pals.push([pal(wx, colKey), pal(wx, 'skyB'), mix(pal(wx, 'snow'), [255, 222, 238], .3)]); }
  const s3 = Math.round(3 * R);
  for (let X = 0; X < PW; X++) {
    const x = X / R, h = hs[X + PAD], topF = (1 - h) * PH, top = Math.floor(topF);
    const [base, sky, snowC] = pals[x >> 4];
    for (let Y = Math.max(0, top); Y < PT; Y++) {
      const y = Y / R, d = Math.min(1.2, (Y - topF) / PH); // Tiefe unter dem Grat
      // Flanken verlaufen schräg: Neigung an einer nach unten versetzten Stelle des Grats, nur zarte Felsstruktur
      const off = Math.round(Math.min(78, d * hh * .9) * .5 * R);
      const sl = (hs[X + PAD + off + s3] - hs[X + PAD + off - s3]) * 26
        + (rock((c * CW + x) / 30 + d * 3, d * hh / 22, 7) - .55) * .45;
      const lit = Math.max(-1, Math.min(1, sl));
      let col = lit > 0 ? mix(base, sun, lit * shade) : mix(base, shadow, -lit * shade * .5);
      // rosa Leuchten an den Gipfeln
      const gl = Math.max(0, 1 - d * 4) * (.28 + .22 * Math.max(0, lit));
      col = mix(col, glow, gl);
      const hz = Math.min(1, d * 1.5) * haze;
      col = mix(col, mix(sky, mist, .6), hz);
      // Schnee: nahe am Grat und nur bei hohen Gipfeln, zart rosa angehaucht
      if (h > snowLine) { const sd = (h - snowLine) * 1.2; if (d < sd * (.65 + .35 * rock((c * CW + x) / 11, y / 11, 3))) col = mix(snowC, col, lit > 0 ? .08 : .3); }
      // Lichtsaum direkt am Grat
      const rimY = (Y - topF) / R; if (rimY < 3) col = mix(col, [255, 246, 250], (3 - rimY) * .16);
      // Kante weich ausblenden (Kantenglättung)
      const k = (Y * PW + X) * 4; D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; D[k + 3] = Y === top ? Math.round(255 * (1 - (topF - top))) : 255;
    }
    // weiche Kante am Grat
    if (top > 0 && top < PH) { const k = ((top - 1) * PW + X) * 4; const col = mix([255, 240, 248], sky, .4); D[k] = col[0]; D[k + 1] = col[1]; D[k + 2] = col[2]; D[k + 3] = 70; }
  }
  g.putImageData(img, 0, 0);
}
function drawFar(g, c, hh, h0, f) {
  drawRange(g, c, hh, f, hFar, 'far', .66, .62, .32);
  // ab und zu ein zarter Regenbogen hinter den Bergen
  const r = rng(c * 977 + 3);
  if (r() < .12) {
    const cx = r() * CW, cy = hh * .95, R = hh * (.55 + r() * .2);
    ['#ff9ab0', '#ffc28a', '#ffe98a', '#a8e6a0', '#9fd2ff', '#b7a3ff'].forEach((col, i) => { g.strokeStyle = col; g.globalAlpha = .22; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, R - i * 7, Math.PI, 0); g.stroke(); });
    g.globalAlpha = 1;
  }
}
function drawMtn(g, c, hh, h0, f) { drawRange(g, c, hh, f, hMtn, 'mtn', .6, .45, .42); }

function drawHill(g, c, hh, h0, f) {
  const r = rng(c * 131 + 7);
  for (let x = 0; x < CW; x++) {
    const lx = c * CW + x, wx = lx / f, h = hHill(lx), top = (1 - h) * hh;
    const gr = g.createLinearGradient(0, top, 0, hh);
    gr.addColorStop(0, rgb(pal(wx, 'hill2'))); gr.addColorStop(1, rgb(mix(pal(wx, 'hill'), pal(wx, 'skyB'), .25)));
    g.fillStyle = gr; g.fillRect(x, top, 1.2, hh - top);
    if (EX) { g.fillStyle = rgb(mix(pal(wx, 'hill'), pal(wx, 'skyB'), .25)); g.fillRect(x, hh - .5, 1.2, EX + .5); }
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
  // ab und zu ein angelegtes Blumenbeet: Herz (pink), Stern, Blüte, Regenbogen oder Lavendelreihen
  if (r() < .3) {
    const x0 = 70 + r() * (CW - 140), top = (1 - hHill(c * CW + x0)) * hh;
    const w = 52 + r() * 32, sy = .6, y0 = top + w * .3 + r() * Math.max(0, hh * .5 - top - w * .55); // knapp unter der Kuppe, damit die Wiese davor es nicht verdeckt
    flowerBed(g, r, x0, y0, w, sy, ['heart', 'star', 'bloom', 'rainbow', 'rows'][r() * 5 | 0]);
  }
  // Bäume (rund oder Tannen) auf den Hügeln
  const n = 3 + (r() * 9 | 0);
  for (let i = 0; i < n; i++) {
    const x = r() * CW, lx = c * CW + x, wx = lx / f, top = (1 - hHill(lx)) * hh;
    const s = 6 + r() * 9, y = top + 2 + r() * hh * .18;
    const col = pal(wx, 'trees');
    const tk = r();
    if (tk < .3) { // Schirmakazie (Savanne der Löwen): schlanker Stamm, flache, breite Krone
      g.strokeStyle = '#9b7aa8'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - s * .08, y - s * .9); g.moveTo(x - s * .04, y - s * .5); g.lineTo(x + s * .4, y - s * 1.05); g.stroke();
      for (let k = 0; k < 3; k++) { g.fillStyle = rgb(mix(col, [255, 255, 255], k * .14)); g.beginPath(); g.ellipse(x + s * .12 + (k - 1) * s * .1, y - s * 1.05 - k * s * .08, s * (1.05 - k * .2), s * (.26 - k * .04), 0, 0, 7); g.fill(); }
    } else if (tk < .65) { // Laubbaum
      g.fillStyle = '#9b7aa8'; g.fillRect(x - 1, y - s * .2, 2, s * .9);
      for (let k = 0; k < 4; k++) { g.fillStyle = rgb(mix(col, [255, 255, 255], k * .12)); g.beginPath(); g.arc(x + (k - 1.5) * s * .28, y - s * .5 - (k % 2) * s * .25, s * .55, 0, Math.PI * 2); g.fill(); }
    } else { // Tanne
      g.fillStyle = rgb(mix(col, leaf([60, 110, 100]), .35)); g.beginPath(); g.moveTo(x, y - s * 1.9); g.lineTo(x - s * .55, y); g.lineTo(x + s * .55, y); g.fill();
      g.fillStyle = rgb(mix(col, [255, 255, 255], .25)); g.beginPath(); g.moveTo(x, y - s * 1.9); g.lineTo(x + s * .1, y); g.lineTo(x + s * .55, y); g.fill();
    }
  }
  // selten: Löwenfelsen auf einer Kuppe – runde, warme Steine, oben sitzt ein kleiner Löwe und hält Ausschau
  if (r() < .1) {
    let bx = 0; for (let x = 24; x < CW - 24; x += 4) { const h = hHill(c * CW + x); if (bx === 0 || h > hHill(c * CW + bx)) bx = x; }
    const y = (1 - hHill(c * CW + bx)) * hh + 4, col = pal(bx / f + c * CW / f, 'far');
    const stone = (x, yy, rx, ry, k) => { g.fillStyle = rgb(mix(col, [255, 236, 214], k)); g.beginPath(); g.ellipse(x, yy, rx, ry, 0, Math.PI, 0); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - rx * .25, yy - ry * .55, rx * .45, ry * .18, 0, 0, 7); g.fill(); };
    stone(bx - 12, y, 15, 12, .35); stone(bx + 13, y, 13, 10, .45); stone(bx, y - 7, 14, 16, .55);
    const img = pickLion(r, ['gold', 'white', 'star', 'rose']);
    if (img) { const s = 20; g.save(); g.translate(bx, y - 23 - s * .985); if (r() < .5) g.scale(-1, 1); g.drawImage(img, -s * .545, 0, s * 1.09, s); g.restore(); }
  }
}

// Blumenbeet in einer Form; Blüten werden innerhalb der Form gestreut, am Rand heller
function flowerBed(g, r, x0, y0, w, sy, kind) {
  const P = new Path2D(), k = w / 34;
  const pt = (X, Y, i) => i ? P.lineTo(x0 + X, y0 + Y * sy) : P.moveTo(x0 + X, y0 + Y * sy);
  let inner, rim, base, color = null;
  if (kind === 'heart') {
    for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 2; pt(16 * Math.sin(t) ** 3 * k, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k, i); }
    inner = ['#ff8fc0', '#ffa6cf', '#ff78b2', '#ffc2de', '#ff9ec8']; rim = ['#ffffff', '#ffd1e6', '#ffe4f0']; base = 'rgba(255,170,210,.5)';
  } else if (kind === 'star') {
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = (i % 2 ? .2 : .5) * w; pt(Math.cos(a) * R, Math.sin(a) * R + w * .05, i); }
    inner = ['#ffe27a', '#ffd35c', '#fff0a8', '#ffc94d']; rim = ['#ffffff', '#fff6cc']; base = 'rgba(255,225,120,.45)';
  } else if (kind === 'bloom') {
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, R = w * (.3 + .17 * Math.abs(Math.cos(a * 3))); pt(Math.cos(a) * R, Math.sin(a) * R, i); }
    inner = ['#c9a7ff', '#b38bff', '#dcc6ff', '#a88cf0']; rim = ['#ffffff', '#efe4ff']; base = 'rgba(200,170,255,.45)';
  } else if (kind === 'rainbow') {
    // Halbkreis-Band, die Farbe hängt vom Abstand zur Mitte ab
    const R1 = w * .55, R0 = w * .22;
    for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; pt(Math.cos(a) * R1, Math.sin(a) * R1 + w * .25, i); }
    for (let i = 40; i >= 0; i--) { const a = Math.PI + i / 40 * Math.PI; P.lineTo(x0 + Math.cos(a) * R0, y0 + (Math.sin(a) * R0 + w * .25) * sy); }
    const bands = ['#ff8fb0', '#ffb27a', '#ffe27a', '#9fe0a0', '#8fc8ff', '#b79cff'];
    color = (X, Y) => { const d = Math.hypot(X - x0, (Y - y0) / sy - w * .25); return bands[Math.min(5, Math.max(0, Math.floor((R1 - d) / (R1 - R0) * 6)))]; };
    base = 'rgba(255,255,255,.25)';
  } else { // Lavendelreihen in einem abgerundeten Feld
    P.roundRect ? P.roundRect(x0 - w * .5, y0 - w * .22 * sy, w, w * .5 * sy, 8) : P.rect(x0 - w * .5, y0 - w * .22 * sy, w, w * .5 * sy);
    color = (X, Y) => (Math.floor(((X - x0) * .35 + (Y - y0) / sy) / 5) % 2 ? '#b38bff' : 'rgba(150,200,140,.0)');
    base = 'rgba(160,140,220,.25)';
  }
  P.closePath();
  g.save(); g.fillStyle = base; g.shadowColor = 'rgba(255,255,255,.7)'; g.shadowBlur = 4; g.fill(P); g.restore();
  const inside = (X, Y) => g.isPointInPath(P, X * RES, Y * RES);
  for (let i = 0; i < 950; i++) {
    const X = x0 + (r() * 2 - 1) * w * .55, Y = y0 + (r() * 1.1 - .55) * w * sy;
    if (!inside(X, Y)) continue;
    let col;
    if (color) { col = color(X, Y); if (col.endsWith(',.0)')) continue; }
    else { const e = 2.2, edge = !inside(X + e, Y) || !inside(X - e, Y) || !inside(X, Y + e) || !inside(X, Y - e); const set = edge ? rim : inner; col = set[r() * set.length | 0]; }
    const rad = .6 + r() * .7;
    g.fillStyle = col; g.beginPath(); g.arc(X, Y, rad, 0, 7); g.fill();
    if (r() < .22) { g.fillStyle = 'rgba(255,250,220,.95)'; g.beginPath(); g.arc(X, Y, rad * .35, 0, 7); g.fill(); }
  }
}

function drawMeadow(g, c, hh, h0, f, meta) {
  const r = rng(c * 7919 + 11);
  // sanft welliger Boden
  // sanft gewellte Kante mit weichem Übergang, damit die Wiese nicht wie abgeschnitten wirkt
  const groundTop = x => hh * (.11 + .09 * fbm((c * CW + x) / 300, 61, 3));
  for (let x = 0; x < CW; x++) {
    const wx = c * CW + x, top = groundTop(x), F = 14;
    const gr = g.createLinearGradient(0, top - F, 0, hh);
    const gc = pal(wx, 'grass'), tc = mix(gc, pal(wx, 'skyB'), .35), k = F / (hh - top + F);
    gr.addColorStop(0, rgb(tc, 0)); gr.addColorStop(k, rgb(tc)); gr.addColorStop(k + .3, rgb(gc)); gr.addColorStop(1, rgb(mix(gc, leaf([70, 130, 100]), .35)));
    g.fillStyle = gr; g.fillRect(x, top - F, 1.2, hh - top + F);
  }
  // Grashalme
  for (let i = 0; i < 900; i++) {
    const x = r() * CW, yy = groundTop(x) + Math.pow(r(), .7) * (hh - groundTop(x)), d = (yy - groundTop(x)) / hh;
    const len = 3 + d * 16, col = pal(c * CW + x, 'grass');
    g.strokeStyle = rgb(mix(col, r() < .5 ? [255, 255, 255] : leaf([60, 120, 90]), .25 + r() * .2), .7); g.lineWidth = .6 + d * 1.2;
    g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + (r() - .5) * 4, yy - len * .6, x + (r() - .5) * 6, yy - len); g.stroke();
  }
  // glitzernder See im Sonnenschein (am Bergsee fast immer, sonst ab und zu)
  const lakes = [];
  { const bm = biomeAt(c * CW + CW / 2), isLake = (bm.f < .5 ? bm.a : bm.b).name === 'Bergsee';
    if (r() < (isLake ? .75 : .22)) {
      const lw = 180 + r() * 150, lh = 20 + r() * 14, lx = lw / 2 + 24 + r() * (CW - lw - 48), ly = groundTop(lx) + hh * (.1 + r() * .12);
      const sky = pal(c * CW + lx, 'skyT'), skyB = pal(c * CW + lx, 'skyB'), grass = pal(c * CW + lx, 'grass');
      // natürliche Uferlinie aus verrauschter Ellipse
      const ph = r() * 100, shore = (sc = 1) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, k = 1 + .12 * (fbm(ph + i / 48 * 6, 77, 2) - .5) * 2; const x = lx + Math.cos(a) * lw / 2 * k * sc, y = ly + Math.sin(a) * lh / 2 * k * sc; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
      // feuchter, dunklerer Uferrand
      for (let i = 3; i >= 1; i--) { shore(1 + i * .05); g.fillStyle = rgb(mix(grass, leaf([60, 110, 90]), .25), .18); g.fill(); }
      g.save(); shore(); g.clip();
      const lg = g.createLinearGradient(0, ly - lh / 2, 0, ly + lh / 2);
      lg.addColorStop(0, rgb(mix(skyB, [255, 255, 255], .3))); lg.addColorStop(.45, rgb(mix(sky, [175, 220, 255], .45))); lg.addColorStop(1, rgb(mix(sky, [100, 150, 220], .5)));
      g.fillStyle = lg; g.fillRect(lx - lw, ly - lh, lw * 2, lh * 2);
      // gespiegeltes Ufergrün oben, Sonnenspiegelung, Wellenlinien
      const rg = g.createLinearGradient(0, ly - lh / 2, 0, ly - lh * .15); rg.addColorStop(0, rgb(mix(grass, skyB, .3), .55)); rg.addColorStop(1, rgb(grass, 0));
      g.fillStyle = rg; g.fillRect(lx - lw, ly - lh, lw * 2, lh);
      const sg = g.createRadialGradient(lx + lw * .1, ly, 0, lx + lw * .1, ly, lw * .3);
      sg.addColorStop(0, 'rgba(255,252,230,.8)'); sg.addColorStop(1, 'rgba(255,252,230,0)');
      g.fillStyle = sg; g.fillRect(lx - lw, ly - lh, lw * 2, lh * 2);
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .8;
      for (let i = 0; i < 8; i++) { const y = ly - lh * .2 + i * lh * .07, x0 = lx - lw * (.3 - r() * .1); g.beginPath(); g.moveTo(x0 + r() * 30, y); g.lineTo(x0 + lw * (.25 + r() * .3), y); g.stroke(); }
      g.restore();
      // Gräser und Blüten am vorderen Ufer
      for (let i = 0; i < 70; i++) {
        const a = Math.PI * (.05 + r() * .9), x = lx + Math.cos(a) * lw / 2 * (1 + r() * .06), y = ly + Math.sin(a) * lh / 2 * (1 + r() * .1);
        g.strokeStyle = rgb(mix(grass, leaf([50, 110, 80]), .3 + r() * .2), .85); g.lineWidth = .9; const len = 4 + r() * 6;
        g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x + (r() - .5) * 3, y - len * .5, x + (r() - .5) * 4, y - len); g.stroke();
      }
      lakes.push({ x: lx, y: ly, w: lw, h: lh }); meta.lakes.push({ x: lx, y: ly, w: lw, h: lh });
    } }
  const inLake = (x, y) => lakes.some(l => ((x - l.x) / (l.w / 2 + 6)) ** 2 + ((y - l.y) / (l.h / 2 + 4)) ** 2 < 1);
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
      if (!inLake(x, yy)) flower(g, x, yy, s, col, r);
    }
  }
  // verstreute Einzelblüten
  for (let i = 0; i < 260; i++) {
    const x = r() * CW, top = groundTop(x), yy = top + Math.pow(r(), .8) * (hh - top), d = (yy - top) / hh;
    const cols = biomeAt(c * CW + x); const set = (cols.f < .5 ? cols.a : cols.b).flowers;
    const col = set[r() * set.length | 0]; if (!inLake(x, yy)) flower(g, x, yy, .7 + d * 3.6, col, r);
  }
  // Pilze
  if (r() < .35) for (let i = 0; i < 2 + (r() * 3 | 0); i++) {
    const x = r() * CW, yy = groundTop(x) + hh * (.25 + r() * .3), s = 4 + r() * 5;
    g.fillStyle = '#fff6ec'; g.fillRect(x - s * .25, yy - s * .9, s * .5, s * .9);
    g.fillStyle = r() < .5 ? '#ff8fb0' : '#ff9e7a'; g.beginPath(); g.ellipse(x, yy - s * .9, s * .8, s * .55, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * .3, yy - s * 1.1, s * .12, 0, 7); g.arc(x + s * .25, yy - s * 1.2, s * .1, 0, 7); g.fill();
  }
  // Löwen auf der Wiese: einzeln oder als kleines Rudel mit Jungen (verschiedene Arten)
  if (r() < .34) {
    const x0 = 70 + r() * (CW - 140), yy = groundTop(x0) + hh * (.14 + r() * .14), s = 40 + (yy / hh) * 36, flip = r() < .5;
    const group = r() < .45 ? [[0, 1, ['gold', 'dusk', 'white', 'rose', 'star']], [s * .62, .9, ['lioness']], [s * 1.05, .5, ['cub']]] : [[0, 1, ['gold', 'lioness', 'white', 'rose', 'dusk', 'star']]];
    for (const [dx, k, kinds] of group) {
      const img = pickLion(r, kinds); if (!img) continue;
      const x = x0 + (flip ? dx : -dx), ss = s * k, y = yy + (k < 1 ? 3 : 0);
      g.fillStyle = 'rgba(60,90,80,.18)'; g.beginPath(); g.ellipse(x, y, ss * .55, ss * .09, 0, 0, 7); g.fill();
      g.save(); g.translate(x, y - ss * .985); if (flip) g.scale(-1, 1);
      g.drawImage(img, -ss * .545, 0, ss * 1.09, ss); g.restore();
    }
  }
}
function flower(g, x, y, s, col, r) {
  if (s < 1.6) { g.fillStyle = rgb(col, .95); g.beginPath(); g.arc(x, y, s * .8, 0, 7); g.fill(); return; }
  g.strokeStyle = 'rgba(90,150,100,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y + s * 2.2); g.lineTo(x, y); g.stroke();
  g.fillStyle = rgb(col, .97);
  for (let k = 0; k < 5; k++) { const a = k * 1.2566 + r(); g.beginPath(); g.arc(x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .45, s * .5, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,240,170,.95)'; g.beginPath(); g.arc(x, y, s * .28, 0, 7); g.fill();
}
