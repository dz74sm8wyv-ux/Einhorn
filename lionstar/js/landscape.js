// Endlose, ruhige Reise durch Traumlandschaften (Canvas, Parallaxe).
// Die Kacheln (Berge, Hügel, Wiese) entstehen im Hintergrund-Thread (landworker.js) –
// hier wird nur noch mit voller Bildrate und Subpixel-Genauigkeit verschoben, daher ruckelt nichts.
// Dazu kommen Wolken, ab und zu ein Regenbogen, Sonnenstrahlen und glitzernde Seen.
import { lionStill } from './ambient.js?v=47';
import { initSavanne } from './savanne.js?v=47';
import { genChunk, setUnicorn, setRose, CW, pal, mix, rgb, hash } from './landgen.js?v=47';

const LAYERS = [
  // ext: die Ebene wird nach unten verlängert (gleiche Form, nur mehr Fuß), damit nie eine Lücke zur nächsten Ebene entsteht
  { id: 'far', f: .11, y0: .22, y1: .62, ext: .14 },
  { id: 'mtn', f: .27, y0: .3, y1: .66, ext: .14 },
  { id: 'hill', f: .42, y0: .44, y1: .74, ext: .12 },
  { id: 'meadow', f: 1, y0: .58, y1: 1.0 },
];
let curZoom = 1.035, TR = 1, MAXC = 40, inGame = false;
const SPEED = 17; // CSS-Pixel pro Sekunde auf der Wiesen-Ebene – gemächlich
let cv, ctx, W = 0, H = 0, D = 1, cams = 0, lastT = 0, worker = null, gen = 0;
const cache = new Map(), pending = new Set();
let clouds = [], bowSprite = null, raySprite = null, fadeIn = 0;
// Himmel (Verlauf, Strahlen, Sonnenglühen) wird nur alle ~1,2 s neu gemalt: spart pro Bild den teuersten Teil
let skyC = null, skyAt = -1e9, skyKey = '';

// Safari (und andere) können im Hintergrund-Thread scheitern, ohne einen Fehler zu melden. Dann fehlte der ganze Boden.
// Deshalb: Fehler oder 3 s ohne Antwort -> Hintergrund-Thread aufgeben und die Kacheln im Hauptthread erzeugen.
const lionImgs = {};
// Look „Rosé“: andere Farbwelt, gleicher Rechenaufwand. Beim Umschalten entstehen die Kacheln neu und blenden sanft ein
let rose = false;
export function setLandLook(on) {
  on = !!on; if (on === rose) return;
  rose = on; setRose(on); skyKey = '';
  for (const v of cache.values()) v.img.close?.();
  cache.clear(); pending.clear(); gen++; fadeIn = 0;
  window.lsLandKick?.();
}
let lastReply = 0, waitSince = 0;
function dropWorker() {
  if (!worker) return;
  try { worker.terminate(); } catch {}
  worker = null; pending.clear();
  for (const k in lionImgs) setUnicorn(lionImgs[k], k);
  window.lsLandKick?.();
}
export function initLandscape(canvas) {
  initSavanne(); // läuft sie, ruht diese Landschaft und dient nur als Rückfall
  cv = canvas; ctx = cv.getContext('2d', { alpha: false });
  cams = (Date.now() / 1000 % 100000) * 2; // jeder startet an einer anderen Stelle der Reise
  try {
    if (typeof OffscreenCanvas === 'undefined' || !new OffscreenCanvas(1, 1).getContext('2d')) throw 0;
    worker = new Worker(new URL('./landworker.js?v=47', import.meta.url), { type: 'module' });
    worker.onmessage = e => { const { key, bmp, meta, err } = e.data; lastReply = performance.now(); if (err) return dropWorker(); pending.delete(key); if (key.endsWith('#' + gen)) cache.set(key, { img: bmp, meta }); else bmp.close?.(); window.lsLandKick?.(); };
    worker.onerror = dropWorker; worker.onmessageerror = dropWorker;
  } catch { worker = null; }
  // Einhorn-Bild für die grasenden Einhörner auf der Wiese
  // Löwen verschiedener Arten als Standbilder für die Wiese und den Löwenfelsen
  for (const kind of ['gold', 'lioness', 'white', 'rose', 'dusk', 'star', 'cub']) {
    const img = new Image();
    img.onload = async () => { lionImgs[kind] = img; if (worker) { try { const b = await createImageBitmap(img, { resizeWidth: 392, resizeHeight: 360 }); worker.postMessage({ uni: b, kind }, [b]); } catch {} } else setUnicorn(img, kind); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lionStill(kind));
  }
  makeSprites();
  const resize = () => {
    W = innerWidth; H = Math.max(innerHeight, cv.parentElement?.clientHeight || 0); D = inGame ? 1 : Math.min(devicePixelRatio || 1, 2);
    TR = Math.min(D, W > 900 ? 1.5 : 2); // Kacheln in Geräteauflösung: gestochen scharf
    MAXC = 4 * (Math.ceil(W / CW) + 4) + 4;
    cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    for (const v of cache.values()) v.img.close?.();
    cache.clear(); pending.clear(); gen++;
  };
  addEventListener('resize', resize); resize();
  // Boden-Koordinaten der Wiese: damit stehende Figuren mit der Wiese mitwandern statt darüber zu gleiten
  window.einhornBoden = {
    toScreen: gx => (gx - cams) * curZoom - (curZoom - 1) * W / 2,
    toGround: sx => (sx + (curZoom - 1) * W / 2) / curZoom + cams,
    scale: () => curZoom,
  };
  window.einhornCam = () => cams;
  window.einhornReise = x => { cams = x; }; // zum Ausprobieren: an eine Stelle der Reise springen
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // flüssig mit 60 Bildern/s (auch auf 120-Hz-Bildschirmen gleichmäßig); bei verstecktem Tab oder „Akku sparen“ steht die Schleife ganz
  // Im laufenden Spiel liegt der Tisch über der Landschaft: dann reichen 30 Bilder/s und einfache Auflösung.
  // Das spart auf dem iPhone den größten Teil der Rechenzeit (Messung 23.12.: Hauptursache für Ruckeln im Spiel).
  let running = false, lastDraw = -1e9, dirty = true;
  const still = () => document.documentElement.classList.contains('eco') || document.documentElement.classList.contains('calm');
  const loop = t => {
    if (document.hidden || document.documentElement.classList.contains('world') || document.documentElement.classList.contains('savanne')) { running = false; lastT = 0; return; } // Thema B/C (world.js) oder neue Savanne (savanne.js): diese Landschaft ruht
    const g = !!document.querySelector('#app .table');
    if (g !== inGame) { inGame = g; const d = inGame ? 1 : Math.min(devicePixelRatio || 1, 2); if (d !== D) { D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); } } // Kacheln bleiben, nur die Ausgabe wird gröber
    const FRAME = inGame ? 1000 / 30 : 1000 / 60;
    if (t - lastDraw >= FRAME - 2) {
      const dt = lastT ? Math.min(.1, (t - lastT) / 1000) : 0; lastT = t; lastDraw = t;
      if (!still()) cams += dt * SPEED;
      draw(t); dirty = false;
    }
    // stehende Landschaft: nur weiterzeichnen, bis alle Kacheln fertig sind
    if (still() && !dirty && pending.size === 0) { running = false; lastT = 0; return; }
    requestAnimationFrame(loop);
  };
  const kick = () => { dirty = true; if (!running && !document.hidden) { running = true; requestAnimationFrame(loop); } };
  window.lsLandKick = kick;
  document.addEventListener('visibilitychange', kick);
  addEventListener('resize', kick);
  new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  kick();
}

// ---------- Kacheln ----------
function want(L, c, hh, ex = 0) {
  const key = `${L.id}${c}:${hh}+${ex}#${gen}`;
  const v = cache.get(key);
  if (v) { v.used = performance.now(); return v; }
  if (pending.has(key)) return null;
  if (worker) {
    const now = performance.now();
    if (!pending.size) waitSince = now;
    else if (now - waitSince > 3000 && now - lastReply > 3000) { dropWorker(); return null; }
    pending.add(key); worker.postMessage({ key, id: L.id, c, hh, ex, f: L.f, R: TR, rose }); return null;
  }
  // Notlösung ohne Hintergrund-Thread: im Leerlauf erzeugen
  pending.add(key);
  const run = () => { const cnv = document.createElement('canvas'); cnv.width = Math.round(CW * TR); cnv.height = Math.round((hh + ex) * TR); const meta = genChunk(cnv.getContext('2d'), L.id, c, hh, L.f, TR, ex); pending.delete(key); cache.set(key, { img: cnv, meta }); window.lsLandKick?.(); };
  (window.requestIdleCallback || (f => setTimeout(f, 16)))(run);
  return null;
}

// ---------- Sprites: Wolken, Regenbogen, Sonnenstrahlen (einmal vorbereitet) ----------
function sprite(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
function makeSprites() {
  for (let k = 0; k < 6; k++) {
    clouds.push(sprite(320, 150, g => {
      const puffs = 9 + k * 2;
      for (let i = 0; i < puffs; i++) {
        const x = 50 + (i / puffs) * 220 + (hash(k * 50 + i) - .5) * 30, y = 95 - Math.sin(i / puffs * Math.PI) * (30 + hash(k * 70 + i) * 25), r = 26 + hash(k * 90 + i) * 26;
        const rg = g.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.6, 'rgba(255,255,255,.75)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      // zart lila Unterseite
      g.globalCompositeOperation = 'source-atop';
      const sh = g.createLinearGradient(0, 60, 0, 140); sh.addColorStop(0, 'rgba(215,200,245,0)'); sh.addColorStop(1, 'rgba(205,185,240,.55)');
      g.fillStyle = sh; g.fillRect(0, 0, 320, 150);
    }));
  }
  bowSprite = sprite(640, 340, g => {
    const cols = ['#ff7a9a', '#ffab6b', '#ffe26b', '#8fe08f', '#6fc8ff', '#8f8fff', '#c28bff'];
    const cx = 320, cy = 330;
    cols.forEach((c, i) => {
      const r = 300 - i * 14;
      g.strokeStyle = c; g.globalAlpha = .18; g.lineWidth = 22; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
      g.globalAlpha = .5; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
    });
    // Enden sanft auslaufen lassen
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in';
    const fade = g.createLinearGradient(0, 0, 0, 340); fade.addColorStop(0, '#000'); fade.addColorStop(.7, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fade; g.fillRect(0, 0, 640, 340);
  });
  raySprite = sprite(600, 600, g => {
    g.translate(300, 300);
    for (let i = 0; i < 14; i++) {
      g.rotate(Math.PI * 2 / 14);
      const rg = g.createLinearGradient(0, 0, 300, 0); rg.addColorStop(0, 'rgba(255,250,225,.55)'); rg.addColorStop(1, 'rgba(255,250,225,0)');
      g.fillStyle = rg; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, -14 - (i % 3) * 6); g.lineTo(300, 14 + (i % 3) * 6); g.fill();
    }
  });
}

// ---------- Ein Bild ----------
function draw(t) {
  const zoom = 1.035 + .025 * Math.sin(t / 52000); // kaum merkliches Hinein- und Hinauszoomen
  curZoom = zoom;
  ctx.setTransform(D * zoom, 0, 0, D * zoom, -(zoom - 1) * W * D / 2, -(zoom - 1) * H * D * .55);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
  drawSky(t);
  // Kacheln: erst wenn alle sichtbaren fertig sind, blendet die Landschaft sanft ein
  let ready = true;
  for (const L of LAYERS) {
    const hh = Math.ceil((L.y1 - L.y0) * H), ex = Math.ceil((L.ext || 0) * H), y = L.y0 * H, off = cams * L.f;
    const c0 = Math.floor((off - 20) / CW), c1 = Math.floor((off + W + 20) / CW);
    for (let c = c0 - 1; c <= c1 + 2; c++) { const v = want(L, c, hh, ex); if (c >= c0 && c <= c1 && !v) ready = false; }
    if (L.id === 'far') drawBow(t); // Regenbogen im Himmel, hinter den Bergen
    if (!ready && fadeIn < 1) continue;
    for (let c = c0; c <= c1; c++) {
      const v = cache.get(`${L.id}${c}:${hh}+${ex}#${gen}`); if (!v) continue;
      const x = c * CW - off;
      ctx.globalAlpha = fadeIn; ctx.drawImage(v.img, x, y, CW + .6, hh + ex); ctx.globalAlpha = 1;
      if (L.id === 'meadow') for (const l of v.meta.lakes) glints(x + l.x, y + l.y, l.w, l.h, t);
    }
  }
  if (ready) fadeIn = Math.min(1, fadeIn + .02);
  // alte Kacheln aufräumen
  if (cache.size > MAXC + 6) [...cache.entries()].sort((a, b) => (a[1].used || 0) - (b[1].used || 0)).slice(0, cache.size - MAXC).forEach(([k, v]) => { v.img.close?.(); cache.delete(k); });
}

function paintSky(g, t) {
  const wx = cams + W / 2;
  const top = pal(wx, 'skyT'), bot = pal(wx, 'skyB');
  const lg = g.createLinearGradient(0, 0, 0, H * .7);
  lg.addColorStop(0, rgb(top)); lg.addColorStop(.75, rgb(mix(top, bot, .8))); lg.addColorStop(1, rgb(bot));
  g.fillStyle = lg; g.fillRect(-40, -40, W + 80, H + 80);
  const sx = W * .64, sy = H * .36;
  g.save(); g.translate(sx, sy); g.rotate(t / 90000); g.globalAlpha = .28;
  const rs = Math.max(W, H) * .9; g.drawImage(raySprite, -rs / 2, -rs / 2, rs, rs); g.restore();
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .45);
  sg.addColorStop(0, 'rgba(255,253,240,1)'); sg.addColorStop(.06, 'rgba(255,248,215,.9)'); sg.addColorStop(.2, 'rgba(255,236,205,.4)'); sg.addColorStop(1, 'rgba(255,220,230,0)');
  g.fillStyle = sg; g.fillRect(-40, -40, W + 80, H + 80);
}
function drawSky(t) {
  // Himmel in halber Auflösung vorrendern (weiche Verläufe brauchen keine volle Schärfe)
  const S = .5, key = W + 'x' + H;
  if (!skyC || skyKey !== key || t - skyAt > 800 || t < skyAt) {
    if (!skyC || skyKey !== key) { skyC = document.createElement('canvas'); skyC.width = Math.ceil((W + 80) * S); skyC.height = Math.ceil((H + 80) * S); skyKey = key; }
    const g = skyC.getContext('2d'); g.setTransform(S, 0, 0, S, 40 * S, 40 * S); paintSky(g, t); skyAt = t;
  }
  ctx.drawImage(skyC, -40, -40, W + 80, H + 80);
  // Wolken in zwei Tiefen, die auch selbst gemächlich treiben
  for (const [f, s, seed] of [[.05, .7, 3], [.11, 1, 9]]) {
    const SEG = 700, off = cams * f + t / 1000 * 3 * s;
    const k0 = Math.floor((off - 400) / SEG), k1 = Math.floor((off + W + 100) / SEG);
    for (let k = k0; k <= k1; k++) {
      const fleet = hash(Math.floor(k / 6) * 31 + seed) < .45; // mal ziehen ganze Wolkenzüge vorbei, mal ist der Himmel klar
      const n = fleet ? 2 : (hash(k * 17 + seed) < .5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const h1 = hash(k * 97 + i * 13 + seed), h2 = hash(k * 53 + i * 7 + seed + 1);
        const w = (150 + h1 * 170) * s * Math.min(1.4, W / 500 + .5), x = k * SEG + h2 * SEG - off, y = H * (.04 + h1 * .22) * (s < 1 ? .9 : 1);
        ctx.globalAlpha = (s < 1 ? .55 : .85);
        ctx.drawImage(clouds[(k + i) % clouds.length], x, y, w, w * .47);
      }
    }
  }
  ctx.globalAlpha = 1;
}

// Regenbogen: hin und wieder spannt sich einer über die fernen Berge
function drawBow(t) {
  const f = .05, SEG = rose ? 1300 : 2600, off = cams * f;
  const k0 = Math.floor((off - W) / SEG), k1 = Math.floor((off + W * 2) / SEG);
  for (let k = k0; k <= k1; k++) {
    if (hash(k * 41 + 2) > (rose ? .8 : .42)) continue; // im Look „Rosé“ fast immer einer am Himmel
    const w = Math.min(W * 1.3, 900), x = k * SEG + hash(k * 43) * SEG * .5 - off, y = H * .56 - w * .53;
    const a = .55 + .25 * Math.sin(t / 7000 + k); // atmet ganz leicht
    ctx.globalAlpha = a; ctx.drawImage(bowSprite, x, y, w, w * .53); ctx.globalAlpha = 1;
  }
}

// Sonnenglitzern auf dem See
function glints(cx, cy, w, h, t) {
  for (let i = 0; i < 14; i++) {
    const a = Math.pow(Math.max(0, Math.sin(t / 900 * (.6 + hash(i * 7) * .8) + i * 2.1)), 6);
    if (a < .05) continue;
    const gx = cx + (hash(i * 11 + 3) - .4) * w * .7, gy = cy + (hash(i * 13 + 5) - .5) * h * .6, s = 2 + a * 4;
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(gx, gy, s * .45, 0, 7); ctx.fill();
    ctx.fillRect(gx - s * 1.6, gy - .4, s * 3.2, .8); ctx.fillRect(gx - .4, gy - s, .8, s * 2);
  }
  ctx.globalAlpha = 1;
}
