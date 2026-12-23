// Krallen-Wertung am Ende einer Nacht (Neufassung 23.12.2026).
// Idee (Florestan): Das ganze Spiel ist eine bemalte Leinwand. Von HINTEN drückt eine Löwenpranke gegen die Leinwand,
// vier Krallen stechen durch, reißen nach unten, und die Stoffstreifen klappen auf. Im aufgerissenen Feld – genau dort,
// wo die Tischmitte liegt – erscheint die Wertung: Die Karten aller Spieler fliegen abwechselnd hinein, drehen sich
// im Flug um, die Summen zählen mit, am Ende Häkchen oder +7 und der neue Stand.
//
// Technik (flüssig auch auf dem iPhone): Das Loch ist EIN Element mit clip-path: polygon(), dessen Punkte pro Bild neu
// gesetzt werden (gleiche Punktzahl, nur Zahlen ändern sich). Stofflappen, Fasern, Krallen und die Wölbung malt ein
// kleines Canvas, das nur so groß ist wie die Bühne plus Rand. Keine Filter, keine Weichzeichner, keine Schatten-Animation.
// Hände aller Spieler bleiben sichtbar. Antippen überspringt. Gibt ein Promise zurück, das am Ende erfüllt wird.
import { cardMarkup } from './cards.js?v=36';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const backOut = t => { const s = 1.6; t -= 1; return t * t * ((s + 1) * t + s) + 1; };
// fester Zufall je Show, damit Risse beim Neuzeichnen nicht flackern
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const K = 4;           // vier Krallen
const NE = 16;         // Punkte je Risskante
const NT = 5;          // Punkte je Oberkante eines Streifens
const NB = 5;          // Punkte je Unterkante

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
  const cw = Math.max(26, Math.min(110, W / n * .55, (H - 84) / (1.5 + (maxK - 1) * .2)));
  const off = cw * 1.5 * .2;

  // ---- Geometrie der Risse ----
  const R = rng((v.gid || 'x').split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), v.round * 7919));
  const slant = -W * .05;                         // die Pranke zieht leicht schräg nach unten links
  const xs = [.16, .385, .615, .84].map((f, i) => W * f + (R() - .5) * W * .03 + (i - 1.5) * 2);
  const cx = (i, y) => xs[i] + slant * (y / H) + Math.sin(y / H * 3.1 + i) * W * .006;
  // gezackte Kanten: je Kante eine feste Folge von Zacken
  const jag = () => { const a = []; for (let k = 0; k < NE; k++) a.push((R() - .5) * 2); return a; };
  const jl = Array.from({ length: K }, jag), jr = Array.from({ length: K }, jag);
  const jt = Array.from({ length: K }, () => Array.from({ length: NT }, () => R())), jb = Array.from({ length: K }, () => Array.from({ length: NB }, () => R()));
  const w0 = Array.from({ length: K }, () => Array.from({ length: NE }, () => 1.5 + R() * 3.5)); // Spaltbreite im Riss
  const outerJ = Math.min(10, W * .025);          // wie stark die äußere Rissgrenze ausfranst
  // Kante eines Streifens bei Tiefe d (0..1) und Öffnung e (0..1); side -1 = links, +1 = rechts
  function edge(i, side, d, e) {
    const pts = [];
    for (let k = 0; k < NE; k++) {
      const f = k / (NE - 1), y = f * d * H;
      const taper = Math.min(1, (1 - f) * 4 + .15) * Math.min(1, f * 6 + .3); // an Spitze und Oberkante schmaler
      const small = cx(i, y) + side * (w0[i][k] * taper + Math.abs((side < 0 ? jl : jr)[i][k]) * 2.2 * taper);
      let bound;
      if (side < 0) bound = i === 0 ? outerJ * (1 + (side < 0 ? jl : jr)[i][k] * .7) : (cx(i - 1, y) + cx(i, y)) / 2 - 1;
      else bound = i === K - 1 ? W - outerJ * (1 + jr[i][k] * .7) : (cx(i, y) + cx(i + 1, y)) / 2 + 1;
      // innere Kanten bleiben beim Öffnen gezackt, bis sie sich treffen; äußere fransen aus
      const x = lerp(small, bound, e) + (side < 0 ? jl : jr)[i][k] * 2.5 * (1 - e) * (1 - Math.abs(2 * e - 1)) ;
      pts.push([x, y]);
    }
    return pts;
  }
  // Ein Streifen als geschlossene Schleife: Oberkante → rechte Kante runter → Unterkante → linke Kante hoch
  function loop(i, d, e) {
    const le = edge(i, -1, d, e), re = edge(i, 1, d, e), pts = [];
    const tl = le[0], tr = re[0];
    for (let k = 0; k < NT; k++) { const f = k / (NT - 1); pts.push([lerp(tl[0], tr[0], f), (jt[i][k] * outerJ * 1.1 + (k % 2) * 2) * e]); }
    pts.push(...re);
    const bl = le[NE - 1], br = re[NE - 1], bottom = d * H;
    for (let k = 0; k < NB; k++) { const f = k / (NB - 1); const yb = d >= .999 ? H - jb[i][k] * outerJ * 1.1 * e : bottom + Math.sin(f * Math.PI) * 3; pts.push([lerp(br[0], bl[0], f), Math.max(bl[1], yb)]); }
    pts.push(...le.slice().reverse());
    return pts;
  }
  // Alle Streifen in EINEM Polygon: Verbindungen laufen hin und auf demselben Weg zurück, haben also keine Fläche
  function polygon(d, e) {
    const loops = Array.from({ length: K }, (_, i) => loop(i, d, e));
    const pts = [];
    loops.forEach(l => { pts.push(...l, l[0]); });
    for (let i = K - 2; i >= 0; i--) pts.push(loops[i][0]);
    return pts;
  }

  // ---- DOM: Feld (geclippt) + Canvas für Stoff, Krallen und Fasern ----
  const M = 70; // Rand des Canvas um die Bühne (Lappen, Krallen, Fasern)
  const root = document.createElement('div');
  root.className = 'claw' + (big ? ' big' : ''); root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="cwhite" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"></div><div class="ccols" style="--n:${n};left:${L + 10}px;top:${T + 14}px;width:${W - 20}px;height:${H - 24}px">${v.players.map((p, i) => `<div class="ccol" data-i="${i}"><div class="cname">${avatars[i] || '🦁'} ${esc(names[i] || p.name)}</div><div class="cstack" style="width:${cw}px;height:${cw * 1.5 + (maxK - 1) * off}px"></div><div class="csum">0</div><div class="cscore"></div></div>`).join('')}</div>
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
  const st = { d: 0, e: 0, bulge: 0, claw: 0, clawOut: 0, close: 0 };
  const parts = [];
  const end = () => {
    if (root.classList.contains('out')) return; root.classList.add('out'); cancelAnimationFrame(raf);
    setTimeout(() => { root.remove(); done(); }, 420);
  };
  root.addEventListener('pointerdown', () => { skipped = true; stopHap?.(); end(); });
  const clip = pts => { field.style.clipPath = field.style.webkitClipPath = 'polygon(' + pts.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',') + ')'; };
  clip(polygon(0, 0));

  // ---- Zeichnen ----
  function tips() { return xs.map((_, i) => { const y = st.d * H; return [cx(i, y), y]; }); }
  function draw() {
    g.clearRect(-M, -M, W + 2 * M, H + 2 * M);
    // 1) Wölbung: Pranke drückt von hinten (helle Kuppen, weiche Schatten darunter)
    if (st.bulge > .01 && st.e < .5) {
      const a = st.bulge * (1 - st.e * 2);
      const py = H * .05 + st.d * H * .9;
      const gr = g.createRadialGradient(W * .5, py - H * .1, 4, W * .5, py, W * .45);
      gr.addColorStop(0, `rgba(40,20,10,${.16 * a})`); gr.addColorStop(1, 'rgba(40,20,10,0)');
      g.fillStyle = gr; g.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      // Abdruck der Pranke: Ballen und vier Zehen drücken die Leinwand nach vorn
      const pcx = W * .5 + slant * .1, pcy = py - H * .12 - 10;
      const pd = g.createRadialGradient(pcx - 8, pcy - 10, 4, pcx, pcy, W * .2);
      pd.addColorStop(0, `rgba(255,248,230,${.5 * a})`); pd.addColorStop(.6, `rgba(255,240,215,${.16 * a})`); pd.addColorStop(1, 'rgba(255,240,215,0)');
      g.fillStyle = pd; g.beginPath(); g.ellipse(pcx, pcy, W * .2, H * .12, 0, 0, 7); g.fill();
      g.strokeStyle = `rgba(70,40,20,${.22 * a})`; g.lineWidth = 1;
      tips().forEach(([x, y], i) => { for (let k = -2; k <= 2; k++) { const ang = Math.PI / 2 + k * .32 + (i - 1.5) * .08, r0 = 14, r1 = 30 + 10 * a + Math.abs(k) * 3; g.beginPath(); g.moveTo(x + Math.cos(ang) * r0, y - 4 + Math.sin(ang) * r0 * .6); g.quadraticCurveTo(x + Math.cos(ang) * r1 * .6 + 3, y + Math.sin(ang) * r1 * .5, x + Math.cos(ang) * r1, y + Math.sin(ang) * r1 * .8); g.stroke(); } });
      tips().forEach(([x, y]) => {
        const r = 24 + 12 * a, h = g.createRadialGradient(x - 4, y - 6, 1, x, y, r);
        h.addColorStop(0, `rgba(255,252,240,${.85 * a})`); h.addColorStop(.5, `rgba(255,240,210,${.3 * a})`); h.addColorStop(1, 'rgba(60,30,10,0)');
        g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        const s = g.createRadialGradient(x + 5, y + 10, 2, x + 4, y + 8, r * .9);
        s.addColorStop(0, `rgba(40,20,0,${.34 * a})`); s.addColorStop(1, 'rgba(40,20,0,0)');
        g.fillStyle = s; g.beginPath(); g.arc(x + 4, y + 8, r * .9, 0, 7); g.fill();
      });
    }
    if (st.d > 0) {
      // 2) Schatten im Loch entlang der Kanten (das Feld liegt tiefer als die Leinwand)
      for (let i = 0; i < K; i++) for (const side of [-1, 1]) {
        if (st.e > .97 && !((i === 0 && side < 0) || (i === K - 1 && side > 0))) continue;
        const outerE = (i === 0 && side < 0) || (i === K - 1 && side > 0), sa = outerE ? .32 : .32 * (1 - st.e) * (1 - st.e);
        if (sa < .02) continue;
        const ed = edge(i, side, st.d, st.e), wsh = 8 + 6 * st.e;
        g.beginPath(); ed.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y));
        for (let k = ed.length - 1; k >= 0; k--) g.lineTo(ed[k][0] - side * wsh, ed[k][1]);
        const x0 = ed[0][0], gr = g.createLinearGradient(x0, 0, x0 - side * wsh, 0);
        gr.addColorStop(0, `rgba(50,30,10,${sa})`); gr.addColorStop(1, 'rgba(50,30,10,0)');
        g.fillStyle = gr; g.fill();
      }
      // 3) Stofflappen: Rückseite der Leinwand (rohes Leinen), rollt sich von der Kante nach außen
      for (let i = 0; i < K; i++) for (const side of [-1, 1]) {
        const outer = (i === 0 && side < 0) || (i === K - 1 && side > 0);
        const fw = outer ? lerp(3.5, 16, st.e) : lerp(4, 0, clamp(st.e * 1.3)) * clamp(st.d * 3);
        if (fw < .6) continue;
        flap(edge(i, side, st.d, st.e), side, fw, i * 7 + (side > 0 ? 3 : 0));
      }
      if (st.e > .05) { // Ober- und Unterkante des offenen Felds
        const top = [], bot = [];
        for (let i = 0; i < K; i++) { const l = loop(i, st.d, st.e); top.push(...l.slice(0, NT)); bot.push(...l.slice(NT + NE, NT + NE + NB).reverse()); }
        flapH(top, -1, lerp(0, 12, st.e)); flapH(bot, 1, lerp(0, 12, st.e));
      }
    }
    // 4) Fasern, die herumfliegen
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k]; p.t += 1; p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .97; p.a = 1 - p.t / p.life;
      if (p.a <= 0) { parts.splice(k, 1); continue; }
      g.strokeStyle = p.dark ? `rgba(90,64,34,${p.a})` : `rgba(240,228,204,${p.a})`; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(p.r) * p.len, p.y + Math.sin(p.r) * p.len); g.stroke(); p.r += p.spin;
    }
    // 5) Krallen
    if (st.claw > .01 && st.clawOut < .99) tips().forEach(([x, y], i) => clawPath(x, y, st.claw * (1 - st.clawOut), i));
  }
  function flap(ed, side, fw, seed) {
    // Lappenkante wellig, mit Schattenwurf und Faserresten
    const outer = ed.map(([x, y], k) => [x + side * fw * (.55 + .45 * Math.abs(Math.sin(k * 1.7 + seed))), y + fw * .15]);
    g.fillStyle = 'rgba(40,20,0,.18)'; g.beginPath(); ed.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y));
    for (let k = outer.length - 1; k >= 0; k--) g.lineTo(outer[k][0] + side * 3, outer[k][1] + 3); g.fill();
    g.beginPath(); ed.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y));
    for (let k = outer.length - 1; k >= 0; k--) g.lineTo(outer[k][0], outer[k][1]);
    g.closePath(); g.fillStyle = linen; g.fill();
    const x0 = ed[0][0], gr = g.createLinearGradient(x0, 0, x0 + side * fw, 0);
    gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(70,45,15,.35)');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(60,38,16,.7)'; g.lineWidth = 1.3; g.beginPath(); ed.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); // Bruchkante der Farbschicht
    g.strokeStyle = 'rgba(110,80,40,.55)'; g.lineWidth = .8; g.beginPath(); outer.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.strokeStyle = 'rgba(230,214,184,.9)'; g.lineWidth = .7;
    for (let k = 1; k < ed.length; k += 2) { const [x, y] = ed[k], l = 2 + ((k * 13 + seed) % 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x - side * l, y + (k % 3) - 1); g.stroke(); }
  }
  function flapH(ed, dir, fw) {
    if (fw < .6 || ed.length < 2) return;
    g.beginPath(); ed.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y));
    for (let k = ed.length - 1; k >= 0; k--) g.lineTo(ed[k][0], ed[k][1] + dir * fw * (.5 + .5 * Math.abs(Math.sin(k * 2.3))));
    g.closePath(); g.fillStyle = linen; g.fill();
    const y0 = ed[0][1], gr = g.createLinearGradient(0, y0, 0, y0 + dir * fw);
    gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(70,45,15,.35)'); g.fillStyle = gr; g.fill();
  }
  function clawPath(x, y, s, i) {
    // Kralle: gebogener Dorn aus Horn, dunkel an der Wurzel, elfenbeinfarben an der Spitze, mit Glanzkante
    const Lc = Math.max(48, Math.min(104, H * .3)), L = Lc * s, Wd = Lc * .3 * s, lean = -.3 + i * .05 - slant / H;
    g.save(); g.translate(x, y + 2); g.rotate(lean);
    const gr = g.createLinearGradient(0, -L, 0, 0);
    gr.addColorStop(0, '#2b1a0c'); gr.addColorStop(.45, '#7b5a36'); gr.addColorStop(.85, '#e9dcc0'); gr.addColorStop(1, '#fffaf0');
    g.fillStyle = 'rgba(30,15,0,.25)'; g.beginPath(); g.ellipse(4, -L * .45 + 6, Wd * .6, L * .5, 0, 0, 7); g.fill(); // Schatten auf der Leinwand
    g.beginPath(); g.moveTo(-Wd / 2, -L); g.bezierCurveTo(-Wd * .55, -L * .45, -Wd * .2, -L * .12, 0, 0);
    g.bezierCurveTo(Wd * .1, -L * .2, Wd * .55, -L * .5, Wd / 2, -L); g.closePath();
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(30,15,0,.75)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(-Wd * .22, -L * .85); g.quadraticCurveTo(-Wd * .2, -L * .3, -1, -3); g.stroke();
    g.restore();
  }
  function fibers(x, y, count, spread = 1) {
    for (let k = 0; k < count; k++) parts.push({ x, y, vx: (Math.random() - .5) * 5 * spread, vy: -Math.random() * 4 - 1, r: Math.random() * 6.3, spin: (Math.random() - .5) * .3, len: 3 + Math.random() * 7, w: .7 + Math.random() * .8, t: 0, life: 18 + Math.random() * 16, dark: Math.random() < .3 });
  }
  // Ablauf über die Zeit: Werte st.* werden per requestAnimationFrame interpoliert
  function tween(dur, fn) {
    return new Promise(res => {
      const t0 = performance.now();
      const tick = now => { if (skipped) return res(); const t = clamp((now - t0) / dur); fn(t); clip(polygon(st.d, st.e)); draw(); if (t < 1) raf = requestAnimationFrame(tick); else res(); };
      raf = requestAnimationFrame(tick);
    });
  }
  let stopHap = null;
  const table = document.querySelector('.table');

  (async () => {
    // 1. Spannung: Die Leinwand beult sich aus
    sfx('stretch'); haptic('tap');
    await tween(520 * sp, t => { st.bulge = easeOut(t); }); if (skipped) return;
    // 2. Durchstich
    sfx('pierce'); haptic('heavy');
    table?.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(2px,3px)' }, { transform: 'translate(-2px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 220, easing: 'ease-out' });
    tips().forEach(([x]) => fibers(x, 4, 9));
    await tween(240 * sp, t => { st.claw = backOut(t); st.d = .03 * t; }); if (skipped) return;
    // 3. Riss: Krallen ziehen nach unten, der Stoff reißt in gezackten Linien
    sfx('tear');
    stopHap = haptic.seq ? haptic.seq(Array.from({ length: 7 }, (_, k) => ['tap', k * 85 * sp])) : null;
    let lastY = 0;
    await tween(640 * sp, t => { st.d = lerp(.03, 1, easeInOut(t)); const y = st.d * H; if (y - lastY > 18) { lastY = y; tips().forEach(([x, yy]) => fibers(x, yy, 2, .6)); } }); if (skipped) return;
    // Krallen ziehen sich zurück
    await tween(200 * sp, t => { st.clawOut = t; st.bulge = 1 - t; }); if (skipped) return;
    // 4. Aufklappen: Stoffstreifen schlagen nach außen, dahinter das helle Feld
    sfx('open'); haptic('place');
    await tween(560 * sp, t => { st.e = backOut(t) > 1 ? 1 : backOut(t); }); if (skipped) return;
    st.e = 1; clip(polygon(1, 1));
    await tween(380 * sp, () => {}); parts.length = 0; draw(); if (skipped) return; // letzte Fasern fallen lassen, dann ruht das Bild
        root.classList.add('cols');
    // 5. Karten fliegen abwechselnd herein und drehen sich im Flug um
    const sums = Array(n).fill(0);
    const stackEls = [...root.querySelectorAll('.cstack')], sumEls = [...root.querySelectorAll('.csum')];
    const step = big ? Math.max(170, Math.min(330, 2900 / (maxK * n))) : Math.max(85, Math.min(180, 1250 / (maxK * n)));
    for (let k = 0; k < maxK; k++) for (let i = 0; i < n; i++) {
      if (skipped) return;
      const x = hands[i][k]; if (!x) continue;
      const pr = new Set(rows[i].pairs || []);
      const src = document.querySelector(`.card[data-p="${i}"][data-c="${x.k}"]`)?.getBoundingClientRect();
      const stEl = stackEls[i], dst = stEl.getBoundingClientRect(), idx = stEl.childElementCount;
      const el = document.createElement('div'); el.className = 'cflip' + (pr.has(x.k) ? ' cpair' : '');
      el.innerHTML = `<div class="cin"><div class="card back cback" style="--card-w:100%">${cardMarkup(null)}</div><div class="card face cfront" style="--card-w:100%">${cardMarkup(x.c)}</div></div>`;
      const rot = ((i * 7 + k * 13) % 7) - 3;
      el.style.cssText = `width:${cw}px;height:${cw * 1.5}px;left:0;top:${idx * off}px`;
      stEl.appendChild(el);
      const fromX = src ? src.left - dst.left : 0, fromY = src ? src.top - (dst.top + idx * off) : -40, sc = src ? src.width / cw : .6;
      el.animate([
        { transform: `translate(${fromX}px,${fromY}px) scale(${sc}) rotate(0deg)`, opacity: src ? 1 : 0 },
        { transform: `translate(${fromX * .35}px,${fromY * .35 - 26}px) scale(${lerp(sc, 1, .7) * 1.08}) rotate(${rot * 2}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(0,0) scale(1) rotate(${rot}deg)`, opacity: 1 },
      ], { duration: step * 2.1, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
      el.querySelector('.cin').animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: .25 }, { transform: 'rotateY(0deg)' }], { duration: step * 2.1, easing: 'ease-in-out', fill: 'both' });
      sfx('flip');
      await wait(step);
      setTimeout(() => { if (!skipped) haptic('tap'); }, step * 1.1);
      if (!pr.has(x.k) && Number.isFinite(x.c.v)) { sums[i] += x.c.v; const s = sumEls[i]; setTimeout(() => { s.textContent = sums[i]; s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); }, step * 1.1); }
    }
    await wait(step * 1.4 + 300); if (skipped) return;
    // 6. Abschluss: Summe, Brüll geglückt (✓) oder +7, neuer Stand
    const scEls = [...root.querySelectorAll('.cscore')];
    rows.forEach((r, i) => {
      sumEls[i].textContent = r.sum; if (r.sum === best) root.querySelector(`.ccol[data-i="${i}"]`).classList.add('cwin');
      const roar = rr.caller === i ? (r.winner ? '🦁 ✓ ' : '🦁 +7 ') : '';
      scEls[i].innerHTML = easy ? (r.winner ? '+1 🌠' : '') : `${roar}<b>${r.score >= 0 ? '+' : '−'}${Math.abs(r.score)}</b> → ${r.total}`;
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
    x.fillStyle = '#e8dcc3'; x.fillRect(0, 0, 24, 24);
    const r = rng(42);
    for (let i = 0; i < 24; i += 2) { x.fillStyle = `rgba(150,120,70,${.1 + r() * .12})`; x.fillRect(0, i, 24, 1); x.fillStyle = `rgba(255,255,255,${.12 + r() * .1})`; x.fillRect(i, 0, 1, 24); }
    for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(120,90,50,${r() * .18})`; x.fillRect(r() * 24, r() * 24, 1 + r() * 2, 1); }
    LINEN = c;
  }
  return g.createPattern(LINEN, 'repeat');
}
