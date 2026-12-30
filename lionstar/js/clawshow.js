// Krallen-Wertung am Ende einer Nacht (Fassung 3, 23.12.2026, nach Florestans Rückmeldungen).
// Das ganze Spiel ist eine bemalte Leinwand. Unten links drückt eine Pranke von HINTEN dagegen, die Leinwand beult sich,
// dann stechen drei Krallenspitzen nach vorn durch und schlitzen die Leinwand einmal rundherum auf (hoch, oben rüber,
// rechts runter, unten zurück). Man sieht nur die Spitzen, die aus Einstichlöchern ragen, die Stoffbeule um sie herum,
// und durch die Schlitze ins Dunkle dahinter. Das Stück fällt nach hinten weg (kurz finster), dann hellt das Feld auf.
// Danach fliegen die Karten Spieler für Spieler sichtbar von ihrem Platz in die Wertung, die Summe zählt mit.
//
// Technik (flüssig auch auf dem iPhone): Schlitze, Krallen und Fasern malt ein kleines Canvas (Bühne plus Rand), das Feld
// bekommt EINMAL ein clip-path-Polygon entlang der Schnittlinie. Keine Filter-Animation auf großen Flächen.
// Antippen überspringt. Gibt ein Promise zurück, das am Ende erfüllt wird.
import { getWorld, worldSnap } from './world.js?v=42';
import { cardMarkup } from './cards.js?v=42';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const backOut = t => { const s = 1.6; t -= 1; return t * t * ((s + 1) * t + s) + 1; };
// fester Zufall je Show, damit Risse beim Neuzeichnen nicht flackern
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }


export function clawShow(v, { names = [], avatars = [], sfx = () => {}, haptic = () => {}, easy = false } = {}) {
  const rr = v.roundResult; if (!rr) return Promise.resolve();
  const big = !!v.gameResult;                     // Spielende: große Fassung, sonst kurz (≈ 4–6 s)
  const sp = big ? 1 : .72;                       // Tempo-Faktor
  const n = v.players.length, rows = rr.rows;
  const hands = v.players.map(p => (p.cards || []).map((c, k) => ({ c, k })).filter(x => x.c && (x.c.v !== undefined || x.c.m)));
  const maxK = Math.max(1, ...hands.map(h => h.length));
  const best = Math.min(...rows.map(r => r.sum));

  // ---- Bühne: Tischmitte, etwas größer, nie über den Bildschirm hinaus; im Querformat Mitspieler-Spalte frei lassen ----
  const c = document.querySelector('.table .center')?.getBoundingClientRect();
  let W = Math.min(innerWidth - 16, Math.max(300, (c?.width || 360) + 40)), H = Math.min(innerHeight * .62, Math.max(240, (c?.height || 260) + 30));
  const o = document.querySelector('.table .opps')?.getBoundingClientRect();
  const minL = o && c && o.right <= c.left + 4 ? o.right + 10 : 8;
  W = Math.min(W, innerWidth - minL - 8);
  const L = Math.round(Math.max(minL, Math.min(innerWidth - W - 8, (c ? c.left + c.width / 2 : innerWidth / 2) - W / 2)));
  const topMin = Math.max(8, (document.querySelector('.table .topbar')?.getBoundingClientRect().bottom || 0) + 6); // Kopfzeile frei lassen
  H = Math.min(H, innerHeight - topMin - 8);
  const T = Math.round(Math.max(topMin, Math.min(innerHeight - H - 8, (c ? c.top + c.height / 2 : innerHeight / 2) - H / 2)));
  W = Math.round(W); H = Math.round(H);
  const FLOOR = Math.round(H * .24);                // unten liegt nachher das herausgeschnittene Stück
  const cw = Math.max(26, Math.min(110, W / n * .55, (H - FLOOR - 92) / (1.5 + (maxK - 1) * .2)));
  const off = cw * 1.5 * .2;

  // ---- Schnittlinie: EINE Kralle fährt das Rechteck ab, Start unten links, hoch, oben rüber, rechts runter, unten zurück ----
  const R = rng((v.gid || 'x').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), v.round * 7919));
  const ins = 3;                                    // Schnitt knapp innerhalb der Bühne
  const corners = [[ins, H - ins], [ins, ins], [W - ins, ins], [W - ins, H - ins]];
  const S = [], N = [];                             // Punkte der Schnittlinie und ihre Normale (nach außen)
  const sideStart = [];
  for (let sd = 0; sd < 4; sd++) {
    const [x0, y0] = corners[sd], [x1, y1] = corners[(sd + 1) % 4];
    const len = Math.hypot(x1 - x0, y1 - y0), m = Math.max(8, Math.round(len / 6));
    const nx = (y1 - y0) / len * -1, ny = (x1 - x0) / len; // rechts von der Laufrichtung = außen (Uhrzeigersinn)
    sideStart.push(S.length);
    let w = 0;
    for (let k = 0; k < m; k++) {
      const f = k / m; w = w * .6 + (R() - .5) * 2.6;  // gezackt, aber zusammenhängend
      S.push([lerp(x0, x1, f) - nx * w, lerp(y0, y1, f) - ny * w]); N.push([-nx, -ny]);
    }
  }
  S.push(S[0].slice()); N.push(N[0]);
  const NS = S.length - 1;
  // geglättete Normalen (runde Ecken für die inneren Krallen) und drei Krallen-Bahnen: 0 = Lochkante, 1 und 2 weiter innen (fallen mit dem Stück weg)
  const NN = S.map((_, k) => { let x = 0, y = 0; for (let j = -4; j <= 4; j++) { const q = N[(k + j + NS) % NS]; x += q[0]; y += q[1]; } const l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  const GAP = Math.max(11, Math.min(22, H * .055)), OFF = [0, GAP, 2 * GAP];
  // jede Kralle zieht ihre eigene, leicht schwankende Bahn (keine Schienen), dazu je Stelle eine eigene Spaltbreite
  const JIT = OFF.map(() => { const a = R() * 6, b = R() * 6; return S.map((_, k) => 2.6 * Math.sin(k * .045 + a) + 1.2 * Math.sin(k * .13 + b)); });
  const WID = OFF.map(() => { const a = R() * 6; return S.map((_, k) => .65 + .35 * Math.sin(k * .09 + a) + R() * .25); });
  const lane = (j, k) => { const b = S[k], n = j ? NN[k] : N[k]; const o = -OFF[j] + (j ? JIT[j][k] : 0); return [b[0] + n[0] * o, b[1] + n[1] * o]; };
  const at = p => { const q = clamp(p) * NS, k = Math.min(NS - 1, Math.floor(q)), f = q - k; return [lerp(S[k][0], S[k + 1][0], f), lerp(S[k][1], S[k + 1][1], f), k]; };
  // ---- DOM: Feld (geclippt) + Canvas für Stoff, Krallen und Fasern ----
  const Lc = Math.max(56, Math.min(150, H * .4)); // Krallenlänge
  const M = Math.round(Lc + 24); // Rand des Canvas um die Bühne (Lappen, Krallen, Fasern)
  const root = document.createElement('div');
  root.className = 'claw' + (big ? ' big' : ''); root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="cwhite" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"><div class="crays"></div><div class="cshader"></div>${Array.from({ length: 14 }, (_, k) => `<i class="cdust" style="left:${(k * 37 + 11) % 100}%;--d:${(k * 0.53) % 7}s;--s:${5 + (k * 7) % 6}s"></i>`).join('')}</div><div class="ccols" style="--n:${n};left:${L + 10}px;top:${T + 12}px;width:${W - 20}px;height:${H - FLOOR - 16}px">${v.players.map((p, i) => `<div class="ccol" data-i="${i}"><div class="cname">${avatars[i] || '🦁'} ${esc(names[i] || p.name)}</div><div class="cstack" style="width:${cw}px;height:${cw * 1.5 + (maxK - 1) * off}px"></div><div class="csum">0</div><div class="cscore"></div></div>`).join('')}</div>
    <canvas class="ccan" style="left:${L - M}px;top:${T - M}px;width:${W + 2 * M}px;height:${H + 2 * M}px"></canvas>`;
  document.body.appendChild(root);
  const field = root.querySelector('.cwhite'), can = root.querySelector('.ccan');
  root.insertBefore(can, root.querySelector('.ccols')); // Reihenfolge: Feld, Stoff/Krallen, Karten obenauf
  const dpr = Math.min(2, devicePixelRatio || 1);
  can.width = Math.round((W + 2 * M) * dpr); can.height = Math.round((H + 2 * M) * dpr);
  const g = can.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, M * dpr, M * dpr);
  const linen = linenPattern(g);

  let skipped = false, done, raf = 0;
  const finished = new Promise(r => { done = r; });
  const st = { p: 0, bulge: 0, claw: 0, clawOut: 0, f: 0, v: 0 };
  const parts = [];
  const hid = [];
  const end = () => {
    if (root.classList.contains('out')) return; root.classList.add('out'); cancelAnimationFrame(raf);
    try { shader?.dispose(); } catch (e) {} shader = null;
    hid.forEach(e => { e.style.visibility = ''; }); document.querySelectorAll('.cgive').forEach(e => e.classList.remove('cgive'));
    setTimeout(() => { root.remove(); done(); }, 420);
  };
  root.addEventListener('pointerdown', () => { skipped = true; stopHap?.(); end(); });
    field.style.opacity = 0; field.style.clipPath = field.style.webkitClipPath = 'polygon(' + S.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',') + ')';

  // ---- Zeichnen ----
  // Licht kommt von oben links. Was sich zum Betrachter wölbt, ist oben links hell und unten rechts beschattet.
  const LAG = [0, .006, .012];                       // die mittlere Kralle führt leicht, die äußeren folgen
  function clawPos(j) { const q = clamp(st.p - LAG[j]) * NS, k = Math.min(NS - 1, Math.floor(q)), f = q - k; const a = lane(j, k), b = lane(j, k + 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), k]; }
  function dirAt(k) { const a = S[Math.max(0, k - 2)], b = S[Math.min(NS, k + 3)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
  function bump(x, y, r, a) { // Stoff wölbt sich nach vorn
    const h = g.createRadialGradient(x - r * .35, y - r * .4, 1, x, y, r);
    h.addColorStop(0, `rgba(255,253,245,${.8 * a})`); h.addColorStop(.5, `rgba(255,244,220,${.25 * a})`); h.addColorStop(1, 'rgba(255,244,220,0)');
    g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const s2 = g.createRadialGradient(x + r * .35, y + r * .45, 1, x + r * .25, y + r * .3, r * .85);
    s2.addColorStop(0, `rgba(45,25,8,${.42 * a})`); s2.addColorStop(1, 'rgba(45,25,8,0)');
    g.fillStyle = s2; g.beginPath(); g.arc(x + r * .25, y + r * .3, r * .85, 0, 7); g.fill();
  }
  function slit(j, upto, tipXY, open) {
    // Schlitz: dunkler Spalt (Blick nach hinten), dessen Breite hinter der Kralle zunimmt; Ränder wölben sich nach vorn und fransen aus
    const maxW = (j ? 3.2 : 4.4) + open * (j ? 1.5 : 0), L = [], Rr = [];
    for (let k = 0; k <= upto; k++) {
      const [x, y] = lane(j, k), n = NN[k], behind = (upto - k) / NS;
      const w = Math.min(maxW * WID[j][k], .6 + behind * 120) * Math.min(1, .3 + k / 12) * (j === 0 ? 1 : (k % 31 < 2 ? .3 : 1)); // vorn spitz, äußere reißen stellenweise nicht ganz
      L.push([x + n[0] * w / 2, y + n[1] * w / 2]); Rr.push([x - n[0] * w / 2, y - n[1] * w / 2]);
    }
    if (tipXY) { L.push(tipXY); Rr.push(tipXY); }
    if (L.length < 2) return;
    const poly = () => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); };
    const line = (A, dx, dy) => { g.beginPath(); A.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); };
    // Schattenwurf der aufgewölbten Ränder auf die Leinwand (unten rechts)
    g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = 'rgba(40,22,8,.2)'; g.lineWidth = 5; line(Rr, 2, 3); g.stroke(); line(L, 2, 3); g.stroke();
    // Blick nach hinten: tiefes Dunkel
    g.fillStyle = '#140904'; poly(); g.fill();
    // aufgewölbte Stoffränder: rohes Leinen, oben links Glanz
    g.strokeStyle = linen; g.lineWidth = 1.8; line(L, 0, 0); g.stroke(); line(Rr, 0, 0); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .7; line(L, -.6, -.8); g.stroke(); line(Rr, -.6, -.8); g.stroke();
    g.strokeStyle = 'rgba(70,45,20,.55)'; g.lineWidth = .8; line(L, .9, 1.1); g.stroke(); line(Rr, .9, 1.1); g.stroke();
    // Fransen: kurze Fäden ragen in den Spalt und nach außen
    g.strokeStyle = 'rgba(236,222,196,.95)'; g.lineWidth = .7;
    for (let k = 2 + j; k < Math.min(L.length - 1, upto); k += 3) {
      const n = NN[k], side = (k + j) % 2 ? 1 : -1, P = side > 0 ? L[k] : Rr[k], l = 2 + ((k * 7 + j * 5) % 5);
      g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(P[0] - n[0] * side * l * .8 + ((k % 3) - 1), P[1] - n[1] * side * l * .8 + ((k % 2) - .5)); g.stroke();
    }
  }
  function clawTip(x, y, s, d, n) {
    // Krallenspitze, die von HINTEN durch den Stoff nach vorn ragt: Einstichloch, Stoffzelt, gebogener Dorn, Glanz
    if (s < .02) return;
    bump(x, y, 22 * Math.min(1, s * 1.3), 1);
    // Einstich: der Stoff ist um die Kralle herum nach vorn gezogen und eingerissen
    g.fillStyle = 'rgba(20,10,3,.95)'; g.beginPath(); g.ellipse(x, y, 6.5 * s, 4 * s, Math.atan2(d[1], d[0]), 0, 7); g.fill();
    g.strokeStyle = linen; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, 7.2 * s, 4.8 * s, Math.atan2(d[1], d[0]), 0, 7); g.stroke();
    const Lt = Math.max(18, Lc * .3) * s, Wb = Math.max(10, Lc * .19) * s;
    // die Spitze zeigt schräg nach vorn-oben in Zugrichtung (Projektion auf die Leinwand: kurz, gekrümmt)
    const ang = Math.atan2(d[1] - .55, d[0] - .25) + Math.PI / 2;
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = 'rgba(25,12,0,.3)'; g.beginPath(); g.ellipse(4, -Lt * .35 + 5, Wb * .55, Lt * .45, .25, 0, 7); g.fill(); // Schatten
    const gr = g.createLinearGradient(0, 0, 0, -Lt);
    gr.addColorStop(0, '#2a170a'); gr.addColorStop(.3, '#6e4e2c'); gr.addColorStop(.75, '#e6d6b6'); gr.addColorStop(1, '#fffbf0');
    g.beginPath(); g.moveTo(-Wb / 2, 0); g.bezierCurveTo(-Wb * .5, -Lt * .45, -Wb * .1, -Lt * .8, Wb * .18, -Lt);
    g.bezierCurveTo(Wb * .2, -Lt * .65, Wb * .55, -Lt * .35, Wb / 2, 0); g.closePath();
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(25,12,0,.7)'; g.lineWidth = .9; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-Wb * .25, -Lt * .15); g.quadraticCurveTo(-Wb * .25, -Lt * .6, Wb * .08, -Lt * .9); g.stroke();
    g.restore();
    // Stoff legt sich als heller Kragen um den Einstich
    g.strokeStyle = 'rgba(255,248,232,.85)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 5.5 * s, Math.PI * .9, Math.PI * 1.7); g.stroke();
    g.strokeStyle = 'rgba(60,35,12,.5)'; g.beginPath(); g.arc(x, y, 5.5 * s, -.2, Math.PI * .7); g.stroke();
  }
  function draw() {
    g.clearRect(-M, -M, W + 2 * M, H + 2 * M);
    const P = [0, 1, 2].map(clawPos), [mx, my, mk] = P[0], d = dirAt(mk), n = NN[mk];
    // 1) Die Pranke hinter der Leinwand drückt sie großflächig nach vorn
    if (st.bulge > .01) {
      const a = st.bulge, cx0 = mx - n[0] * GAP - d[0] * 6, cy0 = my - n[1] * GAP - d[1] * 6;
      bump(cx0, cy0, 54 + 12 * a, a);
      if (st.claw < .3) P.forEach(([x, y]) => bump(x, y, 12 + 8 * a, a)); // drei spitze Buckel vor dem Durchstich
    }
    // 2) Schlitze (innen zuerst, Lochkante zuletzt)
    if (st.p > 0) for (let j = 2; j >= 0; j--) {
      const [x, y, k] = P[j];
      if (st.p - LAG[j] <= 0 || (j && st.f > .05)) continue; // innere Schlitze gehören zum Stück, das wegfällt
      slit(j, st.p >= 1 ? NS : k, st.p >= 1 ? null : [x, y], st.f);
    }
    // 3) Nach dem Rundum-Schnitt: Lochkante mit Tiefe (Schatten nach innen), Stoff wölbt sich rundum nach vorn
    if (st.f > 0) {
      const a = st.f; g.lineJoin = 'round';
      const ring = (o, ww, col) => { g.strokeStyle = col; g.lineWidth = ww; g.beginPath(); S.forEach((p0, k) => { const x = p0[0] - N[k][0] * o, y = p0[1] - N[k][1] * o; k ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke(); };
      ring(6, 12, `rgba(20,10,3,${.35 * a})`); ring(2.5, 5, `rgba(20,10,3,${.5 * a})`);
      ring(-2.5, 3.2, linen); ring(-3.4, 1, `rgba(255,255,255,${.7 * a})`); ring(-1.2, .8, 'rgba(70,45,20,.6)');
    }
    // 4) Fasern, die herumfliegen
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k]; p.t += 1; p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .97; p.a = 1 - p.t / p.life;
      if (p.a <= 0) { parts.splice(k, 1); continue; }
      g.strokeStyle = p.dark ? `rgba(90,64,34,${p.a})` : `rgba(240,228,204,${p.a})`; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(p.r) * p.len, p.y + Math.sin(p.r) * p.len); g.stroke(); p.r += p.spin;
    }
    // 5) Krallenspitzen ragen aus der Leinwand
    if (st.claw > .01 && st.clawOut < .99) P.forEach(([x, y, k], j) => clawTip(x, y, st.claw * (1 - st.clawOut) * (j ? .9 : 1), dirAt(k), NN[k]));
  }
  function fibers(x, y, count, spread = 1) {
    for (let k = 0; k < count; k++) parts.push({ x, y, vx: (Math.random() - .5) * 5 * spread, vy: -Math.random() * 4 - 1, r: Math.random() * 6.3, spin: (Math.random() - .5) * .3, len: 3 + Math.random() * 7, w: .7 + Math.random() * .8, t: 0, life: 18 + Math.random() * 16, dark: Math.random() < .3 });
  }
  // Ablauf über die Zeit: Werte st.* werden per requestAnimationFrame interpoliert
  function tween(dur, fn) {
    return new Promise(res => {
      const t0 = performance.now();
      const tick = () => { if (skipped) return res(); const t = clamp((performance.now() - t0) / dur); fn(t); draw(); if (t < 1) raf = requestAnimationFrame(tick); else res(); };
      raf = requestAnimationFrame(tick);
    });
  }
  // Das herausgeschnittene Stück als echtes Abbild: Landschaft (aus dem Hintergrund-Canvas) + Kopie des Tischs + die Schlitze darauf
  function makePiece() {
    try {
      const el = document.createElement('div'); el.className = 'cpiece';
      el.style.cssText = `left:${L}px;top:${T}px;width:${W}px;height:${H}px`;
      el.style.clipPath = el.style.webkitClipPath = field.style.clipPath;
      const bg = document.createElement('canvas'), land = worldSnap() || document.getElementById('land'); // Thema B/C: aktuelles Bild der eigenen Welt
      bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
      const bx = bg.getContext('2d');
      if (land && land.width) { const r = land.getBoundingClientRect(), sx = land.width / r.width, sy = land.height / r.height; bx.drawImage(land, (L - r.left) * sx, (T - r.top) * sy, W * sx, H * sy, 0, 0, bg.width, bg.height); }
      else { bx.fillStyle = '#d9cdf0'; bx.fillRect(0, 0, bg.width, bg.height); }
      el.appendChild(bg);
      const app = document.getElementById('app'), cl = app?.cloneNode(true);
      if (cl) {
                cl.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
        cl.querySelectorAll('[data-p],[data-drag],[data-drop],[data-own]').forEach(x => { x.removeAttribute('data-p'); x.removeAttribute('data-drag'); x.removeAttribute('data-drop'); x.removeAttribute('data-own'); });
        const wrap = document.createElement('div'); wrap.className = 'cpwrap'; wrap.id = 'app'; // Kopie ohne Einblend-Animationen (sonst blenden Felder neu ein)
        wrap.style.cssText = `position:absolute;left:${-L}px;top:${-T}px;width:${innerWidth}px;height:${innerHeight}px;pointer-events:none`;
        wrap.appendChild(cl); el.appendChild(wrap);
        // Scrollstand des Tischs übernehmen
        const tb = app.querySelector('.table'), tc = cl.querySelector('.table'); if (tb && tc) tc.scrollTop = tb.scrollTop;
        cl.replaceWith(...cl.childNodes);
      }
      const ov = document.createElement('canvas'); ov.width = bg.width; ov.height = bg.height;
      ov.getContext('2d').drawImage(can, M * dpr, M * dpr, W * dpr, H * dpr, 0, 0, ov.width, ov.height); // Schlitze auf dem Stück
      el.appendChild(ov);
      const sh = document.createElement('div'); sh.className = 'cpshade'; el.appendChild(sh);
      root.insertBefore(el, can);
      return el;
    } catch (e) { return null; }
  }
  // Vorhang: oben hängt der Stoff noch glatt und sackt nach, unten staut er sich zu einem Haufen in Falten.
  // Nur zwei Ebenen (hängender Teil + Haufen) und eine Leinwand für die Falten, damit es auf dem Handy flüssig bleibt.
  function curtain(piece) {
    try {
      const mk = (inner) => { const w = document.createElement('div'); w.className = 'cstrip'; w.style.cssText = `left:${L}px;top:${T}px;width:${W}px;height:${H}px`; inner.style.left = '0px'; inner.style.top = '0px'; inner.style.transform = 'none'; w.appendChild(inner); return w; };
      const twin = piece.cloneNode(true);
      { const a = piece.querySelectorAll('canvas'), b = twin.querySelectorAll('canvas'); b.forEach((c, i) => c.getContext('2d').drawImage(a[i], 0, 0)); }
      const hang = mk(piece), pile = mk(twin);
      const fc = document.createElement('canvas'); fc.className = 'cfoldc';
      fc.width = Math.round(W * dpr); fc.height = Math.round(H * dpr);
      fc.style.cssText = `left:${L}px;top:${T}px;width:${W}px;height:${H}px`;
      root.insertBefore(hang, can); root.insertBefore(pile, can); root.insertBefore(fc, can);
      const n = Math.max(6, Math.min(11, Math.round(H / 46)));          // so viele Falten hat der Haufen am Ende
      const seed = Array.from({ length: 24 }, (_, k) => Math.sin(k * 12.9898) * 43758.5453 % 1);
      return { hang, pile, inner: [piece, twin], fx: fc.getContext('2d'), n, seed, P: FLOOR / H };
    } catch (e) { return null; }
  }
  // g = wie viel Stoff schon unten angekommen ist (0..1), sq = Nachsacken am Ende, t = Zeit (für das Schwingen)
  function layCurtain(c, g, sq, t) {
    const { hang, pile, inner, fx, n, seed, P } = c;
    const cl = Math.max(.5, g * H), ph = Math.max(.5, cl * P * (1 - .08 * sq));  // angekommener Stoff und Höhe des Haufens
    const top = H - cl;                                // Unterkante des noch hängenden Stoffs (ungefaltet)
    // hängender Teil: rutscht nach unten, schwingt leicht hin und her wie Stoff
    const amp = 2.6 * Math.min(1, g * 6) * (1 - g);
    hang.style.height = Math.max(0, top + 1).toFixed(2) + 'px';
    hang.style.transform = `translateY(${(cl - ph).toFixed(2)}px) skewX(${(Math.sin(t * 10) * amp).toFixed(2)}deg)`;
    hang.style.transformOrigin = '50% 100%';
    // Haufen: der angekommene Stoff, zusammengeschoben auf die Höhe des Haufens
    pile.style.top = (T + top).toFixed(2) + 'px'; pile.style.height = cl.toFixed(2) + 'px';
    inner[1].style.top = (-top).toFixed(2) + 'px';
    pile.style.transformOrigin = '50% 100%';
    pile.style.transform = `scaleY(${(ph / cl).toFixed(4)})`;
    // Falten auf den Haufen malen: helle Kämme, dunkle Täler, die Kanten wellig wie Stoff
    const d = dpr; fx.setTransform(d, 0, 0, d, 0, 0); fx.clearRect(0, 0, W, H);
    const k = Math.max(1, g * n), bh = ph / k, y0 = H - ph, steps = 14;
    const wave = (i, x) => Math.sin(x / W * Math.PI * (1.4 + seed[i % 24] * 1.6) + seed[(i + 5) % 24] * 6) * bh * .22;
    for (let i = 0; i < Math.ceil(k); i++) {
      const ya = y0 + i * bh, yb = Math.min(H, ya + bh);
      fx.beginPath();
      for (let s = 0; s <= steps; s++) { const x = 4 + (W - 8) * s / steps; fx.lineTo(x, ya + (i ? wave(i, x) : wave(i, x) * .6)); }
      for (let s = steps; s >= 0; s--) { const x = 4 + (W - 8) * s / steps; fx.lineTo(x, yb + (i + 1 < k ? wave(i + 1, x) : 0)); }
      fx.closePath();
      const gr = fx.createLinearGradient(0, ya - bh * .2, 0, yb + bh * .2);
      gr.addColorStop(0, 'rgba(255,240,214,.55)'); gr.addColorStop(.16, 'rgba(255,240,214,.12)');
      gr.addColorStop(.5, 'rgba(10,6,18,.12)'); gr.addColorStop(.9, 'rgba(10,6,18,.7)'); gr.addColorStop(1, 'rgba(10,6,18,.8)');
      fx.fillStyle = gr; fx.fill();
    }
    // Schatten, wo der hängende Stoff in den Haufen übergeht
    if (top > 1) { const sg = fx.createLinearGradient(0, y0 - 10, 0, y0 + 4); sg.addColorStop(0, 'rgba(10,6,18,0)'); sg.addColorStop(1, 'rgba(10,6,18,.35)'); fx.fillStyle = sg; fx.fillRect(0, y0 - 10, W, 14); }
  }
  // Lichtstrahlen hinter der Wertung: Paper Shaders „God Rays“ (WebGL, Apache-2.0). Klappt das nicht, bleiben die CSS-Strahlen.
  let shader = null;
  async function mountShader() {
    if (document.documentElement.classList.contains('calm') || !window.WebGL2RenderingContext) return;
    try {
      const [{ ShaderMount }, { godRaysFragmentShader }, { getShaderColorFromString: col }, { getShaderNoiseTexture }, { defaultObjectSizing: sz, ShaderFitOptions }] = await Promise.all([
        import('./vendor/paper-shaders/shader-mount.js'), import('./vendor/paper-shaders/shaders/god-rays.js'), import('./vendor/paper-shaders/get-shader-color-from-string.js'),
        import('./vendor/paper-shaders/get-shader-noise-texture.js'), import('./vendor/paper-shaders/shader-sizing.js')]);
      const noise = getShaderNoiseTexture(); if (!noise.complete) await new Promise(r => { noise.onload = r; noise.onerror = r; setTimeout(r, 800); });
      if (skipped || root.classList.contains('out') || !noise.complete || !noise.naturalWidth) return;
      const rose = document.documentElement.classList.contains('rose');
      const wl = getWorld(), colors = wl === 'b' ? ['#ffb84a55', '#fff0c080', '#b8741c4a', '#ffdf9c60'] : wl === 'c' ? ['#ff2ea066', '#3fe3ff66', '#8a5bff55', '#ffd0f060'] : rose ? ['#ff9ec850', '#ffd6e680', '#d0569d44', '#ffe4de66'] : ['#ffcf6e40', '#fff0c070', '#c8902e38', '#ffe2a050'];
      const host = root.querySelector('.cshader');
      shader = new ShaderMount(host, godRaysFragmentShader, {
        u_colorBack: col('#00000000'), u_colorBloom: col(wl === 'c' ? '#b45bff' : rose ? '#ff7ab8' : '#ffb347'),
        u_colors: colors.map(col), u_colorsCount: colors.length,
        u_density: .3, u_spotty: .4, u_midSize: .18, u_midIntensity: .5, u_intensity: .6, u_bloom: .3,
        u_noiseTexture: noise,
        u_fit: ShaderFitOptions.cover, u_scale: 1, u_rotation: 0, u_offsetX: 0, u_offsetY: -.35, u_originX: .5, u_originY: .5, u_worldWidth: 0, u_worldHeight: 0,
      }, { premultipliedAlpha: true, alpha: true, powerPreference: 'low-power' }, .45, 0, 1, Math.min(W * H, 240000));
      field.classList.add('shd');
    } catch (e) { shader = null; }
  }
  let stopHap = null;
  const table = document.querySelector('.table');

  (async () => {
    // 1. Spannung: unten links drückt die Pranke von hinten, die Leinwand beult sich mit drei spitzen Buckeln aus
    sfx('stretch'); haptic('tap');
    await tween(420 * sp, t => { st.bulge = easeOut(t); }); if (skipped) return;
    // 2. Durchstich unten links
    sfx('pierce'); haptic('claw');
    table?.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(2px,3px)' }, { transform: 'translate(-2px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 220, easing: 'ease-out' });
    [0, 1, 2].forEach(j => { const [x, y] = lane(j, 0); fibers(x, y, 7); });
    await tween(220 * sp, t => { st.claw = backOut(t); }); if (skipped) return;
    // 3. Die drei Krallen schlitzen die Leinwand einmal rundherum auf; an jeder Ecke ein kurzer Ruck, Riss-Ton je Seite
    const cut = 1900 * sp, sideF = sideStart.map(k => k / NS);
    stopHap = haptic.seq ? haptic.seq(Array.from({ length: Math.floor(cut / 80) }, (_, k) => [sideF.some(f => Math.abs(k * 80 / cut - f) < .02) ? 'place' : 'tap', k * 80])) : null;
    let lastK = 0, side = -1;
    await tween(cut, t => {
      // gleichmäßig, aber in den Ecken kurz langsamer (die Kralle setzt neu an)
      const q = t * 4, sd = Math.min(3, Math.floor(q)), f = q - sd, ef = f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
      const p0 = sideF[sd], p1 = sd < 3 ? sideF[sd + 1] : 1;
      st.p = lerp(p0, p1, lerp(f, ef, .35));
      if (sd !== side) { side = sd; sfx('tear'); }
      const [x, y, k] = clawPos(0); if (k - lastK >= 3) { lastK = k; fibers(x, y, 1, .6); const [x2, y2] = clawPos(2); fibers(x2, y2, 1, .6); }
    }); if (skipped) return;
    st.p = 1; stopHap?.(); stopHap = null;
    // Krallen ziehen sich nach hinten zurück
    await tween(200 * sp, t => { st.clawOut = t; st.bulge = 1 - t; }); if (skipped) return;
    // 4. Das ausgeschnittene Stück fällt wie ein losgelassener Vorhang in sich zusammen: oben sackt es nach,
    //    unten legt sich der Stoff in weiche Falten und bleibt als Haufen am Boden des Felds liegen
    const piece = makePiece(); mountShader();
    st.f = .06; draw();                               // innere Schlitze sind jetzt Teil des Stücks
    field.style.opacity = '';
    const strips = piece ? curtain(piece) : null;
    if (strips) {
      sfx('stretch');
      const fall = 980 * sp;
      let lastFold = -1;
      await tween(fall, t => {
        const g = Math.pow(t, 1.7);                   // Schwerkraft (etwas gebremst: Stoff fällt gegen die Luft)
        layCurtain(strips, g, 0, t);
        st.f = Math.max(st.f, .06 + .94 * g);
        const k = Math.floor(g * strips.n); if (k > lastFold && k < strips.n) { lastFold = k; haptic('tap'); }
      }); if (skipped) return;
      sfx('open'); haptic('heavy');
      table?.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(0,3px)' }, { transform: 'translate(0,-1px)' }, { transform: 'translate(0,0)' }], { duration: 240, easing: 'ease-out' });
      for (let k = 0; k < 7; k++) fibers(W * (.1 + k * .13), H - 4, 3, 1.4); // Staub, wo der Stoff aufkommt
      // Der Haufen sackt noch etwas nach und kommt zur Ruhe
      await tween(420 * sp, t => { layCurtain(strips, 1, Math.sin(t * Math.PI) * (1 - t * .5), 1); }); if (skipped) return;
      layCurtain(strips, 1, 0, 1);
    } else {
      sfx('open'); haptic('heavy');
      await tween(400 * sp, t => { st.f = t; }); if (skipped) return;
    }
    st.f = 1; await tween(240 * sp, () => {}); parts.length = 0; draw(); if (skipped) return;
        root.classList.add('cols');
    // 5. Die Karten fliegen Spieler für Spieler sichtbar von ihrem Platz in die Wertung und drehen sich im Flug um
    const sums = Array(n).fill(0);
    const stackEls = [...root.querySelectorAll('.cstack')], sumEls = [...root.querySelectorAll('.csum')], colEls = [...root.querySelectorAll('.ccol')];
    const step = big ? Math.max(150, Math.min(260, 2600 / (maxK * n))) : Math.max(80, Math.min(150, 1150 / (maxK * n)));
    const dur = step * 2.6;
    for (let i = 0; i < n; i++) {
      if (skipped) return;
      const seat = document.querySelector(`[data-p="${i}"].opp, [data-p="${i}"].mine`);
      seat?.classList.add('cgive'); colEls[i].classList.add('cnow');
      const pr = new Set(rows[i].pairs || []);
      for (let k = 0; k < hands[i].length; k++) {
        if (skipped) return;
        const x = hands[i][k];
        const srcEl = document.querySelector(`.card[data-p="${i}"][data-c="${x.k}"]`), src = srcEl?.getBoundingClientRect();
        const stEl = stackEls[i], dst = stEl.getBoundingClientRect(), idx = stEl.childElementCount;
        const el = document.createElement('div'); el.className = 'cflip' + (pr.has(x.k) ? ' cpair' : '');
        el.innerHTML = `<div class="cin"><div class="card back cback" style="--card-w:100%">${cardMarkup(null)}</div><div class="card face cfront" style="--card-w:100%">${cardMarkup(x.c)}</div></div>`;
        const rot = ((i * 7 + k * 13) % 7) - 3;
        el.style.cssText = `width:${cw}px;height:${cw * 1.5}px;left:0;top:${idx * off}px`;
        stEl.appendChild(el);
        if (srcEl) { srcEl.style.visibility = 'hidden'; hid.push(srcEl); } // die Karte verlässt den Platz wirklich
        const fromX = src ? src.left + src.width / 2 - (dst.left + cw / 2) : 0, fromY = src ? src.top + src.height / 2 - (dst.top + idx * off + cw * .75) : -40, sc = src ? src.width / cw : .6;
        const lift = -Math.max(30, Math.abs(fromY) * .25);
        el.animate([
          { transform: `translate(${fromX}px,${fromY}px) scale(${sc}) rotate(0deg)`, opacity: src ? 1 : 0 },
          { transform: `translate(${fromX * .9}px,${fromY * .9 + lift * .4}px) scale(${sc * 1.12}) rotate(${-rot}deg)`, opacity: 1, offset: .12 },
          { transform: `translate(${fromX * .4}px,${fromY * .4 + lift}px) scale(${lerp(sc, 1, .6) * 1.1}) rotate(${rot * 2}deg)`, opacity: 1, offset: .55 },
          { transform: `translate(0,0) scale(1) rotate(${rot}deg)`, opacity: 1 },
        ], { duration: dur, easing: 'cubic-bezier(.35,.6,.3,1)', fill: 'both' });
        el.querySelector('.cin').animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: .3 }, { transform: 'rotateY(0deg)' }], { duration: dur, easing: 'ease-in-out', fill: 'both' });
        sfx('flip'); haptic('draw');
        setTimeout(() => { if (!skipped) haptic('place'); }, dur * .95);
        if (!pr.has(x.k) && Number.isFinite(x.c.v)) { const val = x.c.v, s = sumEls[i]; setTimeout(() => { sums[i] += val; s.textContent = sums[i]; s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); }, dur * .95); }
        await wait(step);
      }
      await wait(dur - step + 120);
      seat?.classList.remove('cgive'); colEls[i].classList.remove('cnow');
    }
    await wait(250); if (skipped) return;
    // 6. Abschluss: Summe, Brüll geglückt (✓) oder +7, neuer Stand
    const scEls = [...root.querySelectorAll('.cscore')];
    rows.forEach((r, i) => {
      sumEls[i].textContent = r.sum; if (r.sum === best) root.querySelector(`.ccol[data-i="${i}"]`).classList.add('cwin');
      const roar = rr.caller === i ? (r.winner ? '🦁 ✓ ' : '🦁 +7 ') : '';
      scEls[i].innerHTML = easy ? (r.winner ? '+1 🌠' : '') : `${roar}<b>${+r.score >= 0 ? "+" : "−"}${Math.abs(+r.score || 0)}</b> → ${+r.total || 0}`;
    });
    root.classList.add('scored'); sfx('tick');
    const callerRow = rr.caller != null ? rows[rr.caller] : null;
    if (callerRow) haptic(callerRow.winner ? 'success' : 'warning');
    await wait(big ? 2200 : 1900); if (skipped) return;
    end();
  })().catch(() => end());
  return finished;
}

// Leinen-Muster (Rückseite einer Malerleinwand), einmal klein gemalt und gekachelt
let LINEN = null;
function linenPattern(g) {
  if (!LINEN) {
    const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d');
    x.fillStyle = { a: '#e8dcc3', b: '#ffc65c', c: '#ff5ac0' }[getWorld()]; // Schnittkante: Leinen, glühendes Gold oder Neon
    x.fillRect(0, 0, 24, 24);
    const r = rng(42);
    for (let i = 0; i < 24; i += 2) { x.fillStyle = `rgba(150,120,70,${.1 + r() * .12})`; x.fillRect(0, i, 24, 1); x.fillStyle = `rgba(255,255,255,${.12 + r() * .1})`; x.fillRect(i, 0, 1, 24); }
    for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(120,90,50,${r() * .18})`; x.fillRect(r() * 24, r() * 24, 1 + r() * 2, 1); }
    LINEN = c;
  }
  return g.createPattern(LINEN, 'repeat');
}
