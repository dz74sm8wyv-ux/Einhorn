// Themen B („Obsidian“) und C („Neon-City“): zuschaltbare Welten hinter dem Spiel. Thema A ist die Landschaft (landscape.js) und bleibt unberührt.
// Aufbau: Die Räume sind in Blender gerendert und in Lichtebenen zerlegt (a Grundbild, l Leuchtlinien, r Ringlicht/Hologrammlicht, z Tiefe).
// Der Shader mischt sie neu, deshalb wandert echtes Licht durch ein stehendes Bild. Davor stehen echte 3D-Objekte in derselben Kamera:
// der Löwe (Relief-Modell), Lichtring, Feuer, Funken, Hologramme und Verkehr. Alles selbst geschrieben, kein Fremdcode.
import { SCENES } from './world-data.js?v=47';
import { VS_PLATE, FS_PLATE, VS_LION, FS_LION, VS_SPR, FS_SPR } from './world-shaders.js?v=47';

const V = '?v=47', DIR = new URL('../img/worlds/', import.meta.url).href;
export const WORLDS = [['a', 'Savanne'], ['b', 'Obsidian'], ['c', 'Neon-City']];
export const WORLD_DECK = { b: 'gold', c: 'neon' }; // passendes Deck, solange keins ausgesucht wurde
export const getWorld = () => { const w = localStorage.getItem('ls-world'); return w === 'b' || w === 'c' ? w : 'a'; };
export const isWorld = () => getWorld() !== 'a';
export const worldThumb = w => `img/worlds/pick-${w}${light && w !== 'a' ? 'd' : ''}.webp${V}`;

const root = document.documentElement;
let cv, gl, progs, buf, lionM, tex = {}, scene = null, want = '', plates = new Map(), raf = 0, last = 0, t0 = performance.now();
let W = 0, H = 0, D = 1, map = null, fade = 0, dead = false;
const tilt = { x: 0, y: 0, tx: 0, ty: 0 }, pulses = [], roar = { t: 99 };
const still = () => root.classList.contains('eco') || root.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => (performance.now() - t0) / 1000;

// ---------- Schalter ----------
let laneOff = false, laneWas;
let day = false, light = false; // heller Modus: Marmorsaal (B) und Stadt am Morgen (C)
export function applyWorld(wantLight = false) {
  light = wantLight;
  const w = getWorld(), on = w !== 'a';
  day = on && light; root.classList.toggle('day', day);
  root.classList.toggle('world', on); root.classList.toggle('wb', w === 'b'); root.classList.toggle('wc', w === 'c');
  if (on) {
    if (!laneOff) { laneOff = true; laneWas = window.__noLane; window.__noLane = 1; } // Tiere der Savanne laufen hier nicht durchs Bild
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', day ? (w === 'b' ? '#f4ecdc' : '#bcd4ff') : w === 'b' ? '#08060f' : '#0b0620');
    start();
  } else {
    if (laneOff) { laneOff = false; window.__noLane = laneWas; }
    stop();
  }
}
export function setWorld(w) {
  localStorage.setItem('ls-world', w);
  const f = document.createElement('div'); f.className = 'worldwipe w' + w; f.setAttribute('aria-hidden', 'true'); document.body.append(f); setTimeout(() => f.remove(), 1000);
}

// ---------- Reaktionen auf das Spiel ----------
// Lichtwelle über den Tisch, Ursprung ist ein Element oder ein Bildschirmpunkt
export function worldPulse(from, power = 1) {
  if (!gl || root.classList.contains('calm')) return;
  const r = from?.getBoundingClientRect?.(); const x = r ? r.left + r.width / 2 : from?.x ?? W / 2, y = r ? r.top + r.height / 2 : from?.y ?? H / 2;
  pulses.push({ x: x / W, y: y / H, t: now(), p: power }); if (pulses.length > 4) pulses.shift();
}
export function worldRoar() { window.lsSavRoar?.(); if (gl) { roar.t = now(); worldPulse(null, 1.6); } }
// aktuelles Bild für das herausgeschnittene Stück der Krallen-Wertung (die Zeichenfläche wird sonst nach jedem Bild geleert)
export function worldSnap() { const sav = window.lsSavSnap?.(); if (sav) return sav; if (!gl || !scene) return null; draw(now()); return cv; }

// ---------- Laden ----------
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = DIR + src + V; });
function texture(img, alpha) {
  const t = gl.createTexture(), f = alpha ? gl.RGBA : gl.RGB; gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, f, f, gl.UNSIGNED_BYTE, img);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  return t;
}
function program(vs, fs) {
  const P = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
  gl.linkProgram(P); const u = {}, a = {};
  for (let i = 0; i < gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(P, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(P, n); }
  for (let i = 0; i < gl.getProgramParameter(P, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(P, i).name; a[n] = gl.getAttribLocation(P, n); }
  return { P, u, a };
}
function setup() {
  gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'low-power' }); if (!gl) throw Error('kein WebGL');
    progs = { plate: program(VS_PLATE, FS_PLATE), lion: program(VS_LION, FS_LION), spr: program(VS_SPR, FS_SPR) };
  buf = { tri: gl.createBuffer(), spr: gl.createBuffer() };
  gl.bindBuffer(gl.ARRAY_BUFFER, buf.tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  load('holo.webp').then(i => { tex.holo = texture(i); }).catch(() => {});
  Promise.all([load('lion.webp'), load('lion-h.webp')]).then(([n, h]) => { tex.lion = texture(n, true); lionM = lionMesh(h); kick(); }).catch(() => {});
}
// Gitter aus dem Höhenbild: rund 11 000 Punkte, für jedes Handy eine Kleinigkeit
function lionMesh(img) {
  const w = img.width, h = img.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data;
  const v = new Float32Array(w * h * 5), ix = new Uint16Array((w - 1) * (h - 1) * 6), as = .777; let o = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5) / w, q = (y + .5) / h, k = (y * w + x) * 5; v[k] = (u - .5) * as; v[k + 1] = .5 - q; v[k + 2] = d[(y * w + x) * 4] / 255 * .26 - (u - .5) ** 2 * .34 - (q - .42) ** 2 * .16 - .10; v[k + 3] = u; v[k + 4] = q; }
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const a = y * w + x; ix[o++] = a; ix[o++] = a + w; ix[o++] = a + 1; ix[o++] = a + 1; ix[o++] = a + w; ix[o++] = a + w + 1; }
  const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  return { vb, ib, n: o };
}
function plate(name) {
  if (plates.has(name)) return plates.get(name);
  const p = { name, d: SCENES[name], ok: false, at: 0 }; plates.set(name, p);
  Promise.all(['a', 'l', 'r', 'z'].map(k => load(`${name}-${k}.webp`))).then(I => {
    if (!gl || dead) return; p.t = I.map(i => texture(i)); p.ok = true; kick();
    // höchstens zwei Räume im Grafikspeicher behalten
    for (const [k, q] of plates) if (plates.size > 2 && k !== name && k !== want && q.ok) { q.t.forEach(t => gl.deleteTexture(t)); plates.delete(k); }
  }).catch(() => { plates.delete(name); });
  return p;
}

// ---------- Ablauf ----------
function start() {
  if (dead) return;
  if (!cv) {
    cv = document.createElement('canvas'); cv.id = 'world'; document.getElementById('scene').append(cv);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; scene = null; plates.clear(); tex = {}; lionM = null; });
    cv.addEventListener('webglcontextrestored', () => { try { setup(); kick(); } catch { dead = true; } });
    try { setup(); } catch (e) { dead = true; cv.remove(); root.classList.add('worldflat'); return; } // ohne WebGL bleibt das stehende Bild aus css/world.css
    addEventListener('resize', () => { size(); kick(); });
    document.addEventListener('visibilitychange', kick);
    addEventListener('pointermove', e => { tilt.tx = (e.clientX / innerWidth - .5) * 2; tilt.ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    addEventListener('scroll', kick, { passive: true, capture: true });
    new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(kick).observe(document.getElementById('app'), { childList: true });
  }
  cv.hidden = false; size(); kick();
}
function stop() { if (cv) { cv.hidden = true; cancelAnimationFrame(raf); raf = 0; for (const p of plates.values()) if (p.ok && gl) p.t.forEach(t => gl.deleteTexture(t)); plates.clear(); scene = null; } }
function size() {
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, inGame() ? 1.25 : 2); const m = Math.sqrt(1.7e6 / (W * H * D * D)); if (m < 1) D *= m; D *= quality;
  cv.width = Math.round(W * D); cv.height = Math.round(H * D);
}
const inGame = () => !!document.querySelector('#app .table');
function kick() { if (!raf && cv && !cv.hidden && gl && isWorld() && !document.hidden) raf = requestAnimationFrame(loop); }
let wasGame = null;
// Selbstschutz: Schafft ein Gerät das Tempo nicht, sinkt die Auflösung der Welt in kleinen Schritten (höchstens drei)
let quality = 1, slow = 0, seen = 0, prevT = 0;
function pace(ts, goal) {
  const d = ts - prevT; prevT = ts; if (d > 250) { slow = seen = 0; return; } // Pause oder Fensterwechsel zählt nicht
  seen++; if (d > goal * 1.6) slow++;
  if (seen >= 90) { if (slow > 40 && quality > .55) { quality *= .8; size(); } slow = seen = 0; }
}
function loop(ts) {
  raf = 0; if (!gl || cv.hidden || document.hidden || !isWorld()) return;
  const g = inGame(); if (g !== wasGame) { wasGame = g; size(); }
  if (ts - last >= (g ? 1000 / 30 : 1000 / 60) - 2) {
    last = ts; if (!navigator.webdriver) pace(ts, g ? 1000 / 30 : 1000 / 60); const name = getWorld() + (day ? 'd' : '') + (g ? 'table' : 'home') + (W / H < .72 ? 'p' : 'w');
    if (name !== want) want = name;
    const p = plate(name); if (p.ok && scene !== p) { scene = p; fade = now(); cv.classList.add('on'); }
    if (scene) draw(still() ? 3 : now());
  }
  const busy = !scene || scene.name !== want || !lionM || now() - fade < 1;
  if (!still() || (busy && !dead)) raf = requestAnimationFrame(loop);
}

// Bildausschnitt: Ankerpunkt des Raums (Ring, Löwe, Tischmitte) liegt genau hinter dem passenden Element der Oberfläche
function anchor() {
  const el = scene.name.includes('table') ? document.querySelector('.table .piles') : document.querySelector('.home .hlogo');
  const r = el?.getBoundingClientRect();
  if (!r || !r.width) return scene.at0 || [W / 2, H * .3, 0];
  const sc = scene.name.includes('table') ? 0 : r.height; // Startseite: Größe des Löwen folgt dem Platz im Kopfbereich
  return scene.at0 = [r.left + r.width / 2, r.top + r.height / 2, sc];
}
function fit() {
  const [w, h] = scene.d.s, [ax, ay] = scene.d.a, A = h / w, [px, py0, sc] = anchor(), o = 1.03;
  const py = sc ? Math.max(py0, H * .1) : py0; // beim Scrollen läuft der Raum nicht aus dem Bild
  let S = Math.max(px / ax, (W - px) / (1 - ax), py / (ay * A), (H - py) / ((1 - ay) * A)) * o;
  const min = Math.max(W, H / A) * o, max = min * (sc ? 1.6 : 1.12); let x, y;
  if (sc && scene.name[0] === 'b') S = Math.max(S, Math.min(sc * .92, W * .80) * (26 - scene.d.eye[1]) / (scene.d.P[0] * .5 * 8.7)); // der Lichtring füllt den Kopfbereich
  if (S > max) S = max;
  x = Math.min(0, Math.max(W - S, px - ax * S)); y = Math.min(0, Math.max(H - S * A, py - ay * S * A));
  return { ox: -x / S, oy: -y / (S * A), sx: W / S, sy: H / (S * A), S, A, sc, ax: (x + ax * S), ay: (y + ay * S * A), px, py: py0 };
}

function draw(s) {
  const d = scene.d, home = scene.name.includes('home'), city = scene.name[0] === 'c'; map = fit();
  const k = still() ? 0 : 1; tilt.x += (tilt.tx * .7 + Math.sin(s * .5) * .5 - tilt.x) * .05 * k; tilt.y += (tilt.ty * .5 + Math.cos(s * .37) * .4 - tilt.y) * .05 * k;
  const rr = s - roar.t, burst = rr >= 0 && rr < 2.4 ? Math.exp(-rr * 1.7) * Math.min(1, rr * 14) : 0, fd = Math.min(1, (now() - fade) / .7);
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT);
  const common = P => {
    gl.useProgram(P.P); const u = P.u; const f = (n, ...v) => u[n] !== undefined && gl['uniform' + v.length + 'f'](u[n], ...v);
    f('uMap', map.ox, map.oy, map.sx, map.sy); f('uTilt', tilt.x, tilt.y); f('uT', s); f('uAsp', H / W); f('uPA', map.A); f('uCity', city ? 1 : 0); f('uHome', home ? 1 : 0); f('uDay', scene.name[1] === 'd' ? 1 : 0); f('uBurst', burst); f('uRoar', rr >= 0 ? rr : 99); f('uFade', still() ? 1 : fd); f('uPx', map.S * D);
    f('uRes', cv.width, cv.height); if (u.uP) gl.uniformMatrix4fv(u.uP, false, d.P); if (u.uI && d.I) gl.uniformMatrix3fv(u.uI, false, d.I); f('uAnchor', d.a[0], d.a[1]); f('uEye', ...d.eye);
    if (u.uPulse) { const a = new Float32Array(16); pulses.forEach((p, i) => { a.set([map.ox + p.x * map.sx, map.oy + p.y * map.sy, s - p.t, p.p], i * 4); }); for (let i = pulses.length; i < 4; i++) a[i * 4 + 2] = 99; gl.uniform4fv(u.uPulse, a); }
    return f;
  };
  // 1. Raum
  let P = progs.plate; common(P); scene.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); ['uA', 'uL', 'uR', 'uZ'].forEach((n, i) => gl.uniform1i(P.u[n], i));
  gl.bindBuffer(gl.ARRAY_BUFFER, buf.tri); attrs(P, [['p', 2, 0]], 8); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  // Mittelpunkt und Größe des Löwen in Weltkoordinaten: Größe folgt dem Kopfbereich
  const w0 = home ? lionSpot(d, city) : null;
  if (tex.holo) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex.holo); sprites(s, d, home, city, false, common, w0, burst); }
  // 2. Löwe
  if (home && lionM && tex.lion) {
    P = progs.lion; const f = common(P); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, tex.lion); gl.uniform1i(P.u.uN, 5);
    const yaw = Math.sin(s * .42) * .30 + tilt.x * .28, pit = Math.sin(s * .31 + 1) * .05 + tilt.y * .12 - burst * .16; f('uRot', yaw, pit); f('uC', w0.x, w0.y, w0.z, w0.h * (1 + burst * .10)); f('uIn', still() ? 9 : now() - fade);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); if (city) { gl.colorMask(false, false, false, false); mesh(P); gl.colorMask(true, true, true, true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    mesh(P); gl.disable(gl.DEPTH_TEST);
  }
  if (tex.holo) sprites(s, d, home, city, true, common, w0, burst);
}
function mesh(P) { gl.bindBuffer(gl.ARRAY_BUFFER, lionM.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lionM.ib); attrs(P, [['p', 3, 0], ['q', 2, 12]], 20); gl.drawElements(gl.TRIANGLES, lionM.n, gl.UNSIGNED_SHORT, 0); }
function attrs(P, L, st) { for (let i = 0; i < 5; i++) gl.disableVertexAttribArray(i); for (const [n, c, o] of L) { const a = P.a[n]; if (a === undefined) continue; gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, st, o); } }
function lionSpot(d, city) {
  const y = city ? 74 : 24.6, dist = y - d.eye[1], perU = d.P[0] * .5 * map.S / dist; // Pixel je Welteinheit in dieser Tiefe
  const h = city ? Math.max(120, map.sc) * 1.02 / perU : 8.5, z0 = city ? 41.5 : 8.6;
  // Abweichung, falls der Raum am Rand anstößt und der Anker nicht genau sitzt
  return { x: (map.px - map.ax) / perU, y, z: z0 - (map.py - map.ay) / perU, h, u: perU };
}

// ---------- Lichtobjekte: Feuer, Funken, Ring, Hologramme, Verkehr ----------
const Q = new Float32Array(420 * 60); let qn = 0;
// Ecken a,b,c,d in Weltkoordinaten; Art bestimmt die Zeichnung im Shader
function quad(a, b, c, e, col, kind, par = 0) {
  if (qn >= 420) return; let o = qn++ * 60;
  for (const [p, u, v] of [[a, 0, 1], [b, 1, 1], [c, 1, 0], [a, 0, 1], [c, 1, 0], [e, 0, 0]]) { Q[o++] = p[0]; Q[o++] = p[1]; Q[o++] = p[2]; Q[o++] = u; Q[o++] = v; Q[o++] = col[0]; Q[o++] = col[1]; Q[o++] = col[2]; Q[o++] = kind; Q[o++] = par; }
}
const face = (x, y, z, w, h, col, kind, par, yaw = 0) => { const c = Math.cos(yaw) * w / 2, n = Math.sin(yaw) * w / 2, k = h / 2; quad([x - c, y - n, z - k], [x + c, y + n, z - k], [x + c, y + n, z + k], [x - c, y - n, z + k], col, kind, par); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CY = [.18, .75, 1], MG = [1, .22, .66], VI = [.55, .35, 1], AU = [1, .62, .22];
function sprites(s, d, home, city, front, common, L, burst) {
  qn = 0;
  if (!city && home && !front) { face(0, 26, 8.6, 14.5, 14.5, AU, 1); }                     // Lichtring hinter dem Löwen
  if (!city && home && front) for (let i = 0; i < 26; i++) {                                         // Funken kreisen auf schrägen Bahnen
    const a = s * (.25 + rnd(i) * .3) * (i % 2 ? 1 : -1) + i * 2.4, r = L.h * (.62 + rnd(i + 9) * .22), ti = (i % 3 - 1) * .5; const x = Math.cos(a) * r, yy = Math.sin(a) * r;
    if (yy > r * .2 && Math.abs(x) < L.h * .4) continue; face(L.x + x, L.y + yy * .5, L.z + yy * ti * .7 - yy * .12, .34, .34, AU, 2, .5 + .5 * Math.sin(s * 3 + i * 5)); }
  if (!city && !front) for (let i = 0; i + 2 < d.F.length; i += 3) {                                  // Feuerschalen mit Glut
    const [x, y, z] = [d.F[i], d.F[i + 1], d.F[i + 2]], k = 1 + burst * .8; face(x, y, z + .85 * k, 1.7, 2.1 * k, AU, 3, i * 1.7); face(x, y - .1, z + .3, 4.6, 4.6, AU, 4, .30 + .06 * Math.sin(s * 9 + i) + burst * .4);
    for (let j = 0; j < 7; j++) { const f = (s * (.22 + rnd(i + j) * .16) + rnd(j * 3 + i)) % 1; face(x + Math.sin(s * 1.7 + j * 2 + i) * .35 * f + (rnd(j + i * 5) - .5) * .5, y, z + .4 + f * 4.2, .09, .09, AU, 2, (1 - f) * 1.4); } }
  if (city && !front) {
    for (let i = 0; i + 4 < d.F.length; i += 5) {                                                    // Hologramme auf den Dächern: drehen sich, Lichtkegel darunter
      const [x, y, z, k, h] = d.F.slice(i, i + 5), c = [CY, MG, VI][(i / 5) % 3], yaw = Math.sin(s * .5 + i) * .95, bob = Math.sin(s * .9 + i) * .18; face(x, y, z - h * .28, h * 1.05, h * .8, c, 6); face(x, y, z + bob, h, h, c, 5, k, yaw); }
    const N = home ? 44 : 26;                                                                          // Straßenverkehr
    for (let i = 0; i < N; i++) { const ln = i % 6, x = [-3.4, -2.3, -1.2, 1.2, 2.3, 3.4][ln], dir = x < 0 ? -1 : 1, sp = 9 + rnd(i) * 9; let y = (rnd(i + 5) * 240 + s * sp * dir) % 240; if (y < 0) y += 240; y -= 14; const len = 1.6 + y * .012, c = dir < 0 ? [1, .85, .95] : [1, .16, .34];
      quad([x - .3, y, .45], [x + .3, y, .45], [x + .3, y + len, .45], [x - .3, y + len, .45], c, 7, dir); }
    if (home) {
      for (let i = 0; i < 16; i++) { const r = i % 4, dir = r % 2 ? -1 : 1, y = [22, 40, 64, 96][r], z = [24.5, 27, 31, 38][r] + rnd(i) * 1.2, w = 26 + y * .5; let x = ((rnd(i + 3) + s * (.03 + rnd(i) * .02)) % 1) * 2 - 1; x *= w * dir; const l = 1.5 + y * .02, c = dir > 0 ? CY : MG; // Gleiter in der Luft
        quad([x - dir * l * 2.4, y, z - .12], [x, y, z - .12], [x, y, z + .12], [x - dir * l * 2.4, y, z + .12], c, 8, 0); face(x, y, z, .7, .7, [1, 1, 1], 2, .9); }
      const f = (s * .016) % 1; for (const q of [f, (f + .5) % 1]) face((q * 2 - 1) * 34, 88, 25.5 + Math.abs(Math.sin(s * 1.6)) * .25, 10, 10, q === f ? CY : MG, 5, 7);  // Hologramm-Löwen laufen über die Dächer
      face(L.x, L.y + .5, L.z - L.h * .62, L.h * .95, L.h * .75, VI, 6, 1);                                // Projektor-Kegel unter dem großen Löwen
      for (const [r, z, c, v] of [[.60, -.44, CY, .5], [.47, -.50, MG, -.8]]) { const R = L.h * r; quad([L.x - R, L.y - R, L.z + z * L.h], [L.x + R, L.y - R, L.z + z * L.h], [L.x + R, L.y + R, L.z + z * L.h], [L.x - R, L.y + R, L.z + z * L.h], c, 9, v); }
    }
  }
  if (!qn) return;
  const P = progs.spr; common(P); gl.uniform1i(P.u.uH, 4); gl.uniform1i(P.u.uZ, 3);  gl.blendFunc(gl.ONE, gl.ONE);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf.spr); gl.bufferData(gl.ARRAY_BUFFER, Q.subarray(0, qn * 60), gl.DYNAMIC_DRAW);
  attrs(P, [['p', 3, 0], ['q', 2, 12], ['c', 3, 20], ['k', 2, 32]], 40); gl.drawArrays(gl.TRIANGLES, 0, qn * 6);
}
if (window.TS_BROKERS || navigator.webdriver) window.__world = { step: s => { if (scene) draw(s); return cv; }, roar: worldRoar, roarAt: t => { roar.t = t; }, pulse: worldPulse, setClock: s => { t0 = performance.now() - s * 1000; }, ready: () => !!(scene && scene.name === want && lionM && tex.holo), get dead() { return dead; }, get cv() { return cv; }, hold: v => { if (v) { cancelAnimationFrame(raf); raf = 1; } else { raf = 0; kick(); } } };
