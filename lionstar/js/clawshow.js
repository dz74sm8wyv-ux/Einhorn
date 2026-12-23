// Krallen-Wertung am Ende einer Nacht (Fassung 2, 23.12.2026, nach Florestans Rückmeldung).
// Das ganze Spiel ist eine bemalte Leinwand. Unten links beult sie sich aus, EINE Kralle sticht von hinten durch und
// schneidet das Rechteck der Tischmitte in einem Zug rundherum aus (hoch, oben rüber, rechts runter, unten zurück).
// Das Stück fällt nach hinten weg, dahinter liegt ein helles Feld. Dann fliegen die Karten Spieler für Spieler sichtbar
// von ihrem Platz dorthin (der Platz leuchtet kurz, die Karte verschwindet dort), drehen sich im Flug um, die Summe zählt mit.
// Am Ende Häkchen oder +7 und der neue Stand.
//
// Technik (flüssig auch auf dem iPhone): Schnitt, Kralle und Fasern malt ein kleines Canvas (Bühne plus Rand), das Feld
// bekommt EINMAL ein clip-path-Polygon entlang der gezackten Schnittlinie. Keine Filter-Animation auf großen Flächen.
// Antippen überspringt. Gibt ein Promise zurück, das am Ende erfüllt wird.
import { cardMarkup } from './cards.js?v=37';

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
  const cw = Math.max(26, Math.min(110, W / n * .55, (H - 84) / (1.5 + (maxK - 1) * .2)));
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
  const at = p => { const q = clamp(p) * NS, k = Math.min(NS - 1, Math.floor(q)), f = q - k; return [lerp(S[k][0], S[k + 1][0], f), lerp(S[k][1], S[k + 1][1], f), k]; };
  // ---- DOM: Feld (geclippt) + Canvas für Stoff, Krallen und Fasern ----
  const Lc = Math.max(56, Math.min(120, H * .34)); // Krallenlänge
  const M = Math.round(Lc + 24); // Rand des Canvas um die Bühne (Lappen, Krallen, Fasern)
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
  const st = { p: 0, bulge: 0, claw: 0, clawOut: 0, f: 0 };
  const parts = [];
  const hid = [];
  const end = () => {
    if (root.classList.contains('out')) return; root.classList.add('out'); cancelAnimationFrame(raf);
    hid.forEach(e => { e.style.visibility = ''; }); document.querySelectorAll('.cgive').forEach(e => e.classList.remove('cgive'));
    setTimeout(() => { root.remove(); done(); }, 420);
  };
  root.addEventListener('pointerdown', () => { skipped = true; stopHap?.(); end(); });
    field.style.opacity = 0; field.style.clipPath = field.style.webkitClipPath = 'polygon(' + S.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',') + ')';

  // ---- Zeichnen ----
  function tip() { return at(st.p); }
  function dirAt(k) { const a = S[Math.max(0, k - 2)], b = S[Math.min(NS, k + 3)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
  function draw() {
    g.clearRect(-M, -M, W + 2 * M, H + 2 * M);
    const [tx, ty, tk] = tip();
    // 1) Pranke drückt von hinten: helle Kuppe um die Kralle, die mitwandert
    if (st.bulge > .01 && st.f < 1) {
      const a = st.bulge * (1 - st.f), r = 46 + 14 * a;
      const h = g.createRadialGradient(tx - 6, ty - 8, 2, tx, ty, r);
      h.addColorStop(0, `rgba(255,252,240,${.75 * a})`); h.addColorStop(.55, `rgba(255,238,205,${.25 * a})`); h.addColorStop(1, 'rgba(60,30,10,0)');
      g.fillStyle = h; g.beginPath(); g.arc(tx, ty, r, 0, 7); g.fill();
      const sh = g.createRadialGradient(tx + 8, ty + 12, 2, tx + 6, ty + 10, r * .8);
      sh.addColorStop(0, `rgba(40,20,0,${.28 * a})`); sh.addColorStop(1, 'rgba(40,20,0,0)');
      g.fillStyle = sh; g.beginPath(); g.arc(tx + 6, ty + 10, r * .8, 0, 7); g.fill();
    }
    // 2) Der Schnitt bis zur Kralle: Schatten innen, dunkler Spalt, helle Bruchkante außen, kleine Fasern
    if (st.p > 0) {
      const upto = Math.min(NS, tk + 1), path = (ox, oy) => { g.beginPath(); for (let k = 0; k <= upto; k++) { const x = S[k][0] + N[k][0] * ox, y = S[k][1] + N[k][1] * oy; k ? g.lineTo(x, y) : g.moveTo(x, y); } if (st.p < 1) g.lineTo(tx, ty); else g.closePath(); };
      const open = st.f;                              // nach dem Schnitt: Kante wird zur Lochkante mit Tiefe
      g.lineJoin = g.lineCap = 'round';
      g.strokeStyle = `rgba(40,22,8,${.22 + .18 * open})`; g.lineWidth = 6 + 8 * open; path(-3 - 4 * open, -3 - 4 * open); g.stroke();
      g.strokeStyle = '#2a1608'; g.lineWidth = 2.6 + 1.2 * open; path(0, 0); g.stroke();
      g.strokeStyle = 'rgba(255,246,226,.85)'; g.lineWidth = 1.1; path(1.8, 1.8); g.stroke();
      if (open > .02) { // aufgebogene Leinen-Ränder rund um das Loch
        g.save(); g.globalAlpha = Math.min(1, open * 1.4); g.strokeStyle = linen; g.lineWidth = 2 + 5 * open; path(4 + 3 * open, 4 + 3 * open); g.stroke();
        g.strokeStyle = 'rgba(110,80,40,.5)'; g.lineWidth = .8; path(7 + 6 * open, 7 + 6 * open); g.stroke(); g.restore();
      }
      g.strokeStyle = 'rgba(230,214,184,.9)'; g.lineWidth = .7; // Fasern quer zur Kante
      for (let k = 2; k < upto; k += 3) { const [x, y] = S[k], l = 2 + ((k * 13) % 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + N[k][0] * l + (k % 3 - 1), y + N[k][1] * l + (k % 2)); g.stroke(); }
    }
    // 3) Fasern, die herumfliegen
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k]; p.t += 1; p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .97; p.a = 1 - p.t / p.life;
      if (p.a <= 0) { parts.splice(k, 1); continue; }
      g.strokeStyle = p.dark ? `rgba(90,64,34,${p.a})` : `rgba(240,228,204,${p.a})`; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + Math.cos(p.r) * p.len, p.y + Math.sin(p.r) * p.len); g.stroke(); p.r += p.spin;
    }
    // 4) Die Kralle: steckt in der Leinwand, Körper zeigt schräg nach hinten-außen (sie wird gezogen)
    if (st.claw > .01 && st.clawOut < .99) {
      const [dx, dy] = dirAt(tk), nk = N[Math.min(NS, tk)];
      const bx = -dx * .55 + nk[0] * .85, by = -dy * .55 + nk[1] * .85;
      clawPath(tx, ty, st.claw * (1 - st.clawOut), Math.atan2(bx, -by));
    }
  }
  function clawPath(x, y, s, rot) {
    // Kralle: gebogener Dorn aus Horn, dunkel an der Wurzel, elfenbeinfarben an der Spitze, mit Glanzkante
    const L = Lc * s, Wd = Lc * .3 * s;
    g.save(); g.translate(x, y); g.rotate(rot);
    const gr = g.createLinearGradient(0, -L, 0, 0);
    gr.addColorStop(0, '#2b1a0c'); gr.addColorStop(.45, '#7b5a36'); gr.addColorStop(.85, '#e9dcc0'); gr.addColorStop(1, '#fffaf0');
    g.fillStyle = 'rgba(30,15,0,.25)'; g.beginPath(); g.ellipse(6, -L * .45 + 8, Wd * .6, L * .5, 0, 0, 7); g.fill(); // Schatten auf der Leinwand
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
      const tick = now => { if (skipped) return res(); const t = clamp((now - t0) / dur); fn(t); draw(); if (t < 1) raf = requestAnimationFrame(tick); else res(); };
      raf = requestAnimationFrame(tick);
    });
  }
  let stopHap = null;
  const table = document.querySelector('.table');

  (async () => {
    // 1. Spannung: unten links beult sich die Leinwand aus
    sfx('stretch'); haptic('tap');
    await tween(420 * sp, t => { st.bulge = easeOut(t); }); if (skipped) return;
    // 2. Durchstich unten links
    sfx('pierce'); haptic('heavy');
    table?.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(2px,3px)' }, { transform: 'translate(-2px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 220, easing: 'ease-out' });
    fibers(S[0][0], S[0][1], 12);
    await tween(260 * sp, t => { st.claw = backOut(t); }); if (skipped) return;
    // 3. Die Kralle schneidet einmal rundherum; an jeder Ecke ein kurzer Ruck, Riss-Ton je Seite
    const cut = 1900 * sp, sideF = sideStart.map(k => k / NS);
    stopHap = haptic.seq ? haptic.seq(Array.from({ length: Math.floor(cut / 80) }, (_, k) => [sideF.some(f => Math.abs(k * 80 / cut - f) < .02) ? 'place' : 'tap', k * 80])) : null;
    let lastK = 0, side = -1;
    await tween(cut, t => {
      // gleichmäßig, aber in den Ecken kurz langsamer (die Kralle setzt neu an)
      const q = t * 4, sd = Math.min(3, Math.floor(q)), f = q - sd, ef = f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
      const p0 = sideF[sd], p1 = sd < 3 ? sideF[sd + 1] : 1;
      st.p = lerp(p0, p1, lerp(f, ef, .35));
      if (sd !== side) { side = sd; sfx('tear'); }
      const [x, y, k] = tip(); if (k - lastK >= 3) { lastK = k; fibers(x, y, 2, .6); }
    }); if (skipped) return;
    st.p = 1; stopHap?.(); stopHap = null;
    // Kralle zieht sich zurück
    await tween(200 * sp, t => { st.clawOut = t; st.bulge = 1 - t; }); if (skipped) return;
    // 4. Das ausgeschnittene Stück fällt nach hinten weg, dahinter das helle Feld
    sfx('open'); haptic('heavy');
    table?.animate?.([{ transform: 'translate(0,0)' }, { transform: 'translate(0,3px)' }, { transform: 'translate(0,0)' }], { duration: 200, easing: 'ease-out' });
    field.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 480 * sp, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    field.style.opacity = '';
    await tween(480 * sp, t => { st.f = easeOut(t); }); if (skipped) return;
    st.f = 1; await tween(260 * sp, () => {}); parts.length = 0; draw(); if (skipped) return;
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
