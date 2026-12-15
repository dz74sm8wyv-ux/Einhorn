// Ruhige Hintergrund-Szenen: Ab und zu galoppiert ein Einhorn über die Wiese, eines bleibt zum Grasen stehen,
// oder zwei Einhörner treffen sich zum Kuss. Langsam und dezent, hinter dem Spieltisch.
// Die Einhörner sind gelenkig gebaut (Schulter/Hüfte und Knie/Sprunggelenk), damit Schritt und Galopp natürlich wirken.

// ---------- Einhorn (Seitenansicht, Blick nach rechts, Boden bei y = 96) ----------
const DEFS = `<defs>
<linearGradient id="uMane" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3d9"/><stop offset=".3" stop-color="#ffd3a8"/><stop offset=".55" stop-color="#bfeccf"/><stop offset=".8" stop-color="#b8c8ff"/><stop offset="1" stop-color="#e0b8ff"/></linearGradient>
<linearGradient id="uBody" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="96"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbf6ff"/><stop offset="1" stop-color="#eadcf8"/></linearGradient>
<linearGradient id="uFar" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="96"><stop offset="0" stop-color="#f1e9fb"/><stop offset="1" stop-color="#dccbf2"/></linearGradient>
<linearGradient id="uHorn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#fff4cf"/></linearGradient>
</defs>`;
// Bein: Oberteil dreht um Schulter/Hüfte, Unterteil um Knie/Sprunggelenk (runde Gelenke, schlanke Röhren, Fesselgelenk, Huf)
const lower = (x, fill) => `<path d="M${x - 4.6} 48 L${x + 4.6} 48 L${x + 3.6} 79 Q${x + 4.4} 85 ${x + 6} 88 L${x - 6} 88 Q${x - 4.2} 85 ${x - 3.6} 79 Z" fill="${fill}"/>
  <ellipse cx="${x + .5}" cy="82" rx="5.4" ry="4.4" fill="${fill}"/><path d="M${x - 6.5} 87.5 L${x + 6.5} 87.5 Q${x + 8.5} 92 ${x + 8.5} 96 L${x - 7} 96 Q${x - 7.5} 92 ${x - 6.5} 87.5 Z" fill="#cfb0ec"/>
  <path d="M${x - 6} 88 Q${x + 1} 86 ${x + 7} 88" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/>`;
const frontLeg = (cls, dx, fill) => `<g class="up ${cls}" style="transform-origin:${44 + dx}px 4px"><path d="M${32 + dx} -6 C${29 + dx} 16 ${36 + dx} 36 ${38 + dx} 50 Q${43 + dx} 56 ${48 + dx} 50 C${50 + dx} 34 ${57 + dx} 16 ${57 + dx} -6 Z" fill="${fill}"/>
  <g class="lo" style="transform-origin:${43 + dx}px 50px"><circle cx="${43 + dx}" cy="50" r="5.6" fill="${fill}"/>${lower(43 + dx, fill)}</g></g>`;
const backLeg = (cls, dx, fill) => `<g class="up ${cls}" style="transform-origin:${-46 + dx}px 0px"><path d="M${-70 + dx} -10 C${-74 + dx} 18 ${-60 + dx} 38 ${-48 + dx} 47 Q${-42 + dx} 51 ${-37 + dx} 45 C${-34 + dx} 30 ${-28 + dx} 10 ${-24 + dx} -8 Z" fill="${fill}"/>
  <g class="lo" style="transform-origin:${-43 + dx}px 46px"><circle cx="${-43 + dx}" cy="46" r="5.8" fill="${fill}"/>${lower(-43 + dx, fill)}</g></g>`;
const HEAD = `<g class="nk" style="transform-origin:50px -14px">
  <path d="M24 -30 C30 -64 50 -90 76 -106 L100 -96 C94 -74 90 -46 80 -14 C76 0 66 8 56 10 Z" fill="url(#uBody)"/>
  <g class="hd" style="transform-origin:84px -96px">
    <path d="M72 -102 C80 -117 100 -117 108 -105 L131 -79 C135 -71 129 -64 120 -66 L100 -74 C88 -80 76 -88 72 -102Z" fill="#fff"/>
    <ellipse cx="123" cy="-72" rx="10" ry="7.5" fill="#ffe3ef"/><circle cx="127" cy="-75" r="1.6" fill="#c99ab8"/>
    <path d="M110 -66 C114 -64 118 -64 121 -66" stroke="#d9b3cc" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="96" cy="-97" rx="4.6" ry="3.8" fill="#4a3b6b"/><circle cx="97.4" cy="-98.4" r="1.4" fill="#fff"/>
    <path d="M91 -100 L88 -103 M93 -101.5 L91 -105 M96 -101.8 L95.5 -105.5" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/>
    <ellipse cx="104" cy="-86" rx="6" ry="3.5" fill="#ffd6e8" opacity=".8"/>
    <path d="M79 -108 L79 -130 L92 -110Z" fill="#fff"/><path d="M81 -111 L81 -124 L88 -111Z" fill="#ffd6e8"/>
    <path d="M86 -112 L101 -164 L96 -110Z" fill="url(#uHorn)" stroke="#f0c070" stroke-width="1"/>
    <path d="M89 -120 L97 -124 M91 -132 L99 -136 M94 -144 L100 -147" stroke="#e9b660" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M84 -113 C93 -110 98 -100 95 -91 C91 -98 86 -103 78 -105Z" fill="url(#uMane)"/>
  </g>
  <path d="M80 -112 C62 -112 54 -90 48 -68 C42 -46 38 -30 30 -12 C44 -20 50 -34 56 -48 C52 -30 47 -16 44 -2 C58 -22 64 -44 70 -64 C74 -80 82 -96 92 -106 Z" fill="url(#uMane)"/>
</g>`;
const TAIL = `<g class="tl" style="transform-origin:-64px -14px"><path d="M-62 -18 C-90 -22 -106 0 -108 24 C-110 50 -98 72 -82 84 C-92 62 -94 42 -88 24 C-86 42 -80 58 -68 68 C-76 46 -76 22 -60 -2 Z" fill="url(#uMane)"/></g>`;
const BODY = `<path d="M-66 -8 C-70 -30 -46 -40 -10 -38 C20 -40 46 -36 60 -22 C70 -10 68 10 56 22 C40 32 -30 34 -54 24 C-66 18 -64 4 -66 -8Z" fill="url(#uBody)"/>
  <path d="M-40 -30 C-10 -36 24 -36 44 -28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9" fill="none"/>
  <path d="M-58 -4 C-50 -26 -26 -24 -24 4" stroke="#d9c6f0" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>
  <path d="M34 -24 C46 -12 50 6 44 18" stroke="#d9c6f0" stroke-width="2" opacity=".55" fill="none" stroke-linecap="round"/>
  <path d="M-40 26 C-10 32 24 30 44 22" stroke="#d6c2ee" stroke-width="4" opacity=".5" fill="none" stroke-linecap="round"/>`;
const RIG = backLeg('b2', 8, 'url(#uFar)') + frontLeg('f2', -8, 'url(#uFar)') + TAIL + BODY + backLeg('b1', 0, 'url(#uBody)') + frontLeg('f1', 0, 'url(#uBody)') + HEAD;
const VB = 'viewBox="-140 -175 300 275"';
// Standbild für die grasenden Einhörner in der Landschaft
export const UNI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="275" ${VB}>${DEFS}<g>${RIG}</g></svg>`;
const rigSVG = (flip, gait) => `<svg class="uni ${gait}${flip ? ' flip' : ''}" ${VB} overflow="visible">${DEFS}<g class="bd">${RIG}</g></svg>`;
const ASPECT = 300 / 275;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function initAmbient() {
  const amb = document.getElementById('amb');
  if (!amb || reduced.matches) return;
  window.einhornSzene = n => ({ hopper, kiss, grazer })[n]?.(amb); // zum Ausprobieren in der Konsole
  const scenes = [hopper, kiss, grazer];
  let k = Math.random() * scenes.length | 0;
  const next = () => setTimeout(() => { if (!document.hidden) scenes[k++ % scenes.length](amb); next(); }, 26000 + Math.random() * 22000);
  setTimeout(() => { scenes[k++ % scenes.length](amb); next(); }, 9000);
}

function walker(amb, top, sz, flip, gait) {
  const w = document.createElement('div'); w.className = 'walker'; w.style.top = top; w.style.setProperty('--sz', sz + 'px');
  w.innerHTML = rigSVG(flip, gait); amb.appendChild(w);
  return w;
}
// Bewegung immer in Blickrichtung: von x0 nach x1 (Pixel), danach ist die Position x1
const move = (w, x0, x1, ms, easing = 'linear') => new Promise(res => {
  const a = w.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: ms, easing, fill: 'forwards' });
  a.onfinish = res;
});
const wait = ms => new Promise(r => setTimeout(r, ms));
const setGait = (w, g) => { const s = w.querySelector('.uni'); s.classList.remove('walk', 'gallop', 'stand', 'graze'); s.classList.add(g); };
// umdrehen: kurzes Abbremsen, dann dreht sich das Einhorn sichtbar in die andere Richtung
async function turn(w) { setGait(w, 'stand'); await wait(400); w.querySelector('.uni').classList.toggle('flip'); await wait(700); }

// Ein Einhorn galoppiert fröhlich über die ganze Wiese – immer vorwärts
async function hopper(amb) {
  const ltr = Math.random() < .5, sz = 60 + Math.random() * 18, W = sz * ASPECT;
  const w = walker(amb, (57 + Math.random() * 6) + 'vh', sz, !ltr, 'gallop');
  await move(w, ltr ? -W - 20 : innerWidth + 20, ltr ? innerWidth + 20 : -W - 20, 12000 + Math.random() * 4000);
  w.remove();
}

// Ein Einhorn schlendert herein, bleibt zum Grasen stehen, dreht sich vielleicht um und geht in Blickrichtung weiter
async function grazer(amb) {
  const ltr = Math.random() < .5, sz = 64, W = sz * ASPECT, stop = innerWidth * (.2 + Math.random() * .5);
  const w = walker(amb, (58 + Math.random() * 5) + 'vh', sz, !ltr, 'walk');
  const start = ltr ? -W - 20 : innerWidth + 20;
  await move(w, start, stop, Math.abs(stop - start) / 38 * 1000, 'ease-out');
  setGait(w, 'graze'); await wait(6000);
  let dir = ltr;
  if (Math.random() < .5) { await turn(w); dir = !dir; }
  setGait(w, 'walk');
  const end = dir ? innerWidth + 20 : -W - 20;
  await move(w, stop, end, Math.abs(end - stop) / 38 * 1000, 'ease-in');
  w.remove();
}

// Zwei Einhörner laufen aufeinander zu, geben sich einen Kuss (großes pinkes Herz),
// drehen sich danach um und gehen vorwärts wieder ihrer Wege
async function kiss(amb) {
  const top = (58 + Math.random() * 3) + 'vh', sz = 66, W = sz * ASPECT;
  const cx = Math.max(W + 10, innerWidth * .27);
  // Köpfe treffen sich: rechter Rand des linken bzw. linker Rand des rechten Einhorns liegt in der Mitte
  const L = walker(amb, top, sz, false, 'walk'), R = walker(amb, top, sz, true, 'walk');
  const lx = cx - .91 * W, rx = cx - .09 * W;
  const inMs = 9000;
  await Promise.all([move(L, -W - 20, lx, inMs, 'ease-out'), move(R, innerWidth + 20, rx, inMs, 'ease-out')]);
  for (const u of [L, R]) { setGait(u, 'stand'); u.classList.add('kissing'); }
  const h = document.createElement('div'); h.className = 'bigheart'; h.style.left = cx + 'px'; h.style.top = `calc(${top} - 30px)`;
  h.innerHTML = '<span>💗</span><i>💕</i><i>💖</i><i>💞</i>';
  amb.appendChild(h); setTimeout(() => h.remove(), 7000);
  await wait(5200);
  for (const u of [L, R]) u.classList.remove('kissing');
  await Promise.all([turn(L), turn(R)]);
  setGait(L, 'walk'); setGait(R, 'walk');
  await Promise.all([move(L, lx, -W - 20, inMs, 'ease-in'), move(R, rx, innerWidth + 20, inMs, 'ease-in')]);
  L.remove(); R.remove();
}
