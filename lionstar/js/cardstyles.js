// Lionstar – Kartenstile (Auswahl 16.12.2026): A Gravur & Gold hell, B Gravur & Gold Nacht, C Savannen-Gemälde,
// Rückseiten R1 Banknote, R2 Art déco, R3 Sternbild-Gravur, R4 Elfenbein. Alles als SVG, 200×300.
// Gruppen: .sc Hintergrund, .mo Motiv, .lb Band/Aktionswort, .cn Eckzahlen (der Überschneidungstest nutzt sie).
const f1 = n => n.toFixed(1);
let U = 0; const id = p => 'q' + p.toLowerCase() + (U++).toString(36); // IDs beginnen mit q, damit cardMarkup sie je Einfügung umbenennt
function rng(s) { s = s >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const star = (x, y, r, pts = 5, inner = .42, rot = -Math.PI / 2) => { let d = ''; for (let i = 0; i < pts * 2; i++) { const a = rot + i * Math.PI / pts, rr = i % 2 ? r * inner : r; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ' ' + f1(y + Math.sin(a) * rr); } return d + 'Z'; };
const twinkle = (x, y, s) => `M${f1(x)} ${f1(y - s)}Q${f1(x + s * .14)} ${f1(y - s * .14)} ${f1(x + s)} ${f1(y)}Q${f1(x + s * .14)} ${f1(y + s * .14)} ${f1(x)} ${f1(y + s)}Q${f1(x - s * .14)} ${f1(y + s * .14)} ${f1(x - s)} ${f1(y)}Q${f1(x - s * .14)} ${f1(y - s * .14)} ${f1(x)} ${f1(y - s)}Z`;
// Guilloche (Banknoten-Rosette): Hypotrochoide
function guilloche(cx, cy, R, r, d, turns, stroke, w = .4, op = 1, rot = 0, N = 560) {
  let s = '';
  for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2 * turns + rot; const x = cx + (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t), y = cy + (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t); s += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }
  return `<path d="${s}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}"/>`;
}
function lionFront() {
  const R = (a, r1, r2, w, curl) => { // eine geschwungene Mähnenlocke
    const ca = Math.cos(a), sa = Math.sin(a), bx = 100 + ca * r1 * .9, by = 104 + sa * r1, tx = 100 + ca * r2 * .9, ty = 104 + sa * r2;
    const nx = -sa, ny = ca, cu = curl;
    return `M${f1(bx + nx * w)} ${f1(by + ny * w)}C${f1(bx + nx * w * 1.6 + ca * 10)} ${f1(by + ny * w * 1.6 + sa * 10)} ${f1(tx + nx * (w * .9 + cu) - ca * 8)} ${f1(ty + ny * (w * .9 + cu) - sa * 8)} ${f1(tx + nx * cu)} ${f1(ty + ny * cu)}C${f1(tx - nx * w * .4 + nx * cu - ca * 10)} ${f1(ty - ny * w * .4 + ny * cu - sa * 10)} ${f1(bx - nx * w * 1.2 + ca * 8)} ${f1(by - ny * w * 1.2 + sa * 8)} ${f1(bx - nx * w)} ${f1(by - ny * w)}Z`;
  };
  const layer = (n, r1, rTop, rBot, w, off) => { let d = ''; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + off) * 2 * Math.PI / n; const k = (1 + Math.sin(a)) / 2; const r2 = rTop + (rBot - rTop) * k * k; const side = Math.cos(a) >= 0 ? 1 : -1; d += R(a, r1, r2, w, 5 * side); } return d; };
  const outer = layer(22, 40, 76, 98, 9, 0), inner = layer(18, 34, 62, 80, 8, .5);
  const half = (pts) => pts;
  const face = 'M100 52C116 52 128 60 132 74C135 86 138 96 134 112C131 126 120 142 100 148C80 142 69 126 66 112C62 96 65 86 68 74C72 60 84 52 100 52Z';
  const ears = 'M124 62C126 50 138 48 140 58C141 66 134 72 128 72ZM76 62C74 50 62 48 60 58C59 66 66 72 72 72Z';
  const earIn = 'M128 63C130 56 136 56 136 61C136 65 132 68 129 68ZM72 63C70 56 64 56 64 61C64 65 68 68 71 68Z';
  const eyes = 'M108 92Q117 84 126 91Q117 96 108 92ZM92 92Q83 84 74 91Q83 96 92 92Z';
  const pupils = 'M115 91.5a3 3 0 1 0 .1 0ZM85 91.5a3 3 0 1 0 .1 0Z';
  const brows = 'M104 84Q116 76 130 84M96 84Q84 76 70 84M92 70Q100 66 108 70';
  const bridge = 'M95 96Q96 106 92 114M105 96Q104 106 108 114';
  const nose = 'M89 114Q100 110 111 114Q110 122 100 127Q90 122 89 114Z';
  const muzzle = 'M100 127V132M100 132C96 138 86 140 80 134C76 128 82 122 88 121M100 132C104 138 114 140 120 134C124 128 118 122 112 121';
  const chin = 'M90 138Q100 146 110 138';
  const dots = [[86, 128], [82, 131], [90, 131], [114, 128], [118, 131], [110, 131]].map(([x, y]) => `M${x} ${y}a1 1 0 1 0 .1 0Z`).join('');
  const whisk = 'M80 130L58 126M80 133L56 134M81 136L60 142M120 130L142 126M120 133L144 134M119 136L140 142';
  const cheek = 'M70 104Q74 116 80 122M130 104Q126 116 120 122M76 80Q72 92 72 100M124 80Q128 92 128 100';
  return { outer, inner, face, ears, earIn, eyes, pupils, brows, bridge, nose, muzzle, chin, dots, whisk, cheek };
}
const LF = lionFront();
function lionF(cx, cy, sc, o) { const { ink, m1, m2, face = 'none', eye = '#e8b84a', w = 1 } = o; return `<g transform="translate(${f1(cx - 100 * sc)} ${f1(cy - 100 * sc)}) scale(${sc})" stroke-linejoin="round"><path d="${LF.outer}" fill="${m1}" stroke="${ink}" stroke-width="${f1(w)}"/><path d="${LF.inner}" fill="${m2}" stroke="${ink}" stroke-width="${f1(w)}"/><path d="${LF.ears}" fill="${face}" stroke="${ink}" stroke-width="${f1(1.3 * w)}"/><path d="${LF.earIn}" fill="${m1}"/><path d="${LF.face}" fill="${face}" stroke="${ink}" stroke-width="${f1(1.5 * w)}"/><path d="${LF.eyes}" fill="${eye}" stroke="${ink}" stroke-width="${f1(1.1 * w)}"/><path d="${LF.pupils}" fill="${ink}"/><path d="${LF.nose}" fill="${ink}"/><path d="${LF.brows} ${LF.bridge} ${LF.muzzle} ${LF.chin} ${LF.cheek}" fill="none" stroke="${ink}" stroke-width="${f1(1.1 * w)}" stroke-linecap="round"/><path d="${LF.dots}" fill="${ink}"/><path d="${LF.whisk}" stroke="${ink}" stroke-width="${f1(.5 * w)}"/></g>`; }

const GOLD = ['#8a6520', '#f6d77a', '#b8862b', '#fff1b8', '#9b7224'];
const goldGrad = g => `<linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1">${GOLD.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const ACT = { 5: 'check', 6: 'check', 8: 'sneak', 9: 'sneak', 10: 'switch', 11: 'switch' };
// Farbcode der Aktionen, überall gleich (auch im Spiel-Menü): Check blau, Sneak gelb, Switch orange
export const ACOL = { check: '#7cc8ff', sneak: '#ffd25a', switch: '#ff9a5a' };
const NAME = { 0: 'LIONSTAR', 1: 'LUCKY STAR', 2: 'LION CUB', 3: 'FIREFLIES', 4: 'RING PLANET', 7: 'CAMPFIRE', 12: 'GRUMBLE' };
const MNAME = { wunschruf: 'WISHCALL', brueller: 'ROAR', finsternis: 'ECLIPSE', komet: 'COMET', pranke: 'PAW' };
const SERIF = 'Cinzel, Georgia, serif';

// ---------- Piktogramme der Aktionen: sofort verständlich, was passiert ----------
// card(x,y,w,rot) = kleine Karte; Check = eigene Karte + Auge, Sneak = Auge schaut zur fremden Karte, Switch = zwei Karten tauschen
function picto(kind, cx, cy, s, ink, accent, paper) {
  const card = (x, y, r, fill = paper, inner = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-11" y="-16" width="22" height="32" rx="3.5" fill="${fill}" stroke="${ink}" stroke-width="1.4"/><rect x="-7.5" y="-12.5" width="15" height="25" rx="2" fill="none" stroke="${accent}" stroke-width=".9"/>${inner}</g>`;
  const eye = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 0Q0 -10 12 0Q0 10 -12 0Z" fill="${paper}" stroke="${ink}" stroke-width="1.5"/><circle r="4.6" fill="${accent}" stroke="${ink}" stroke-width="1"/><circle r="2" fill="${ink}"/><circle cx="1.4" cy="-1.4" r=".9" fill="#fff"/></g>`;
  const arrow = (d, end) => `<path d="${d}" fill="none" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/><path d="${end}" fill="${accent}"/>`;
  let g = '';
  if (kind === 'check') g = card(0, 6, -6) + eye(0, -16, 1.05) + `<path d="M-3 -6 L0 -1 L3 -6" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>`;
  if (kind === 'sneak') g = eye(-16, -2, 1) + `<path d="M-3 -2 H8" stroke="${accent}" stroke-width="1.8" stroke-dasharray="2 2.4"/>` + card(18, 2, 8, paper, `<text y="6" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="15" fill="${ink}">?</text>`);
  if (kind === 'switch') g = card(-14, 4, -10) + card(14, 4, 10) + arrow('M-12 -18 Q0 -28 12 -18', 'M14 -14 L15 -23 L7 -20Z') + arrow('M12 26 Q0 36 -12 26', 'M-14 22 L-15 31 L-7 28Z');
  return `<g transform="translate(${cx} ${cy}) scale(${s})">${g}</g>`;
}

// Klarere Aktionssymbole (Stil G): Check = Auge auf der eigenen Karte, Sneak = Seitenblick zur fremden Karte, Switch = Tauschkreis
function picto2(kind, cx, cy, s, ink, accent, paper) {
  const card = (x, y, r, inner = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-12" y="-17" width="24" height="34" rx="4" fill="${paper}" stroke="${ink}" stroke-width="1.6"/>${inner}</g>`;
  const eye = (k = 1, lid = false) => `<g transform="scale(${k})"><path d="M-12 0Q0 -10 12 0Q0 10 -12 0Z" fill="${paper}" stroke="${ink}" stroke-width="1.6"/><circle r="4.6" fill="${accent}" stroke="${ink}" stroke-width="1"/><circle r="2" fill="${ink}"/>${lid ? `<path d="M-12.5 -1Q0 -8 12.5 -1" fill="${ink}" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>` : ''}</g>`;
  let g = '';
  if (kind === 'check') g = card(0, 0, 0, eye(.92));
  if (kind === 'sneak') g = `<g transform="translate(-15 -9)">${eye(.95, true)}</g><path d="M-5 -4.5 L2 -.5" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2.5 2.5"/><path d="M7 3.5 L.1 3.5 L3.6 -2.5Z" fill="${accent}"/>` + card(14, 8, 10, `<text y="6" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="16" fill="${ink}">?</text>`);
  if (kind === 'switch') g = card(-10, 0, -8) + card(10, 0, 8) + `<path d="M-20 -21 A24 24 0 0 1 20 -21" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/><path d="M25 -15 L22 -27 L13 -20Z" fill="${accent}"/><path d="M20 21 A24 24 0 0 1 -20 21" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/><path d="M-25 15 L-22 27 L-13 20Z" fill="${accent}"/>`;
  return `<g transform="translate(${cx} ${cy}) scale(${s})">${g}</g>`;
}

// ---------- Stil A und B: Gravur & Gold ----------
function motifA(v, ink, accent, hatch) {
  const L = (sc, x = 100, y = 140) => lionF(x, y, sc, { ink, m1: `url(#${hatch})`, m2: accent === 'night' ? '#2a3170' : '#f3e4bd', face: accent === 'night' ? '#0f1538' : '#fbf6ea', w: 1 / sc * .8 });
  switch (v) {
    case 0: return `${L(.74, 100, 146)}<path d="${star(100, 74, 9)}" fill="url(#GG)" stroke="${ink}" stroke-width=".8"/>`;
    case 1: return `<g stroke="url(#GG)" stroke-width=".8">${Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `<line x1="${f1(100 + Math.cos(a) * 40)}" y1="${f1(140 + Math.sin(a) * 40)}" x2="${f1(100 + Math.cos(a) * (i % 2 ? 62 : 74))}" y2="${f1(140 + Math.sin(a) * (i % 2 ? 62 : 74))}"/>`; }).join('')}</g><path d="${star(100, 140, 38, 8, .45)}" fill="url(#GG)" stroke="${ink}" stroke-width="1"/><path d="${star(100, 140, 22, 8, .45, -Math.PI / 2 + Math.PI / 8)}" fill="url(#${hatch})" stroke="${ink}" stroke-width=".6"/>`;
    case 2: return `${L(.44, 100, 138)}<path d="M56 196 Q100 186 144 196" fill="none" stroke="${ink}" stroke-width="1"/>${[[62, 96], [140, 100], [146, 170], [54, 168]].map(([x, y]) => `<path d="${twinkle(x, y, 4)}" fill="url(#GG)"/>`).join('')}`;
    case 3: return `${[[70, 110], [128, 102], [104, 160], [146, 150], [62, 168]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${12 - i}" fill="url(#GG)" opacity=".35"/><circle cx="${x}" cy="${y}" r="3" fill="url(#GG)" stroke="${ink}" stroke-width=".5"/>`).join('')}<path d="M40 210 ${Array.from({ length: 24 }, (_, i) => `Q${44 + i * 5} ${180 + (i % 3) * 6} ${46 + i * 5} 210`).join(' ')}" fill="none" stroke="${ink}" stroke-width=".8"/>`;
    case 4: return `<ellipse cx="100" cy="140" rx="70" ry="16" fill="none" stroke="url(#GG)" stroke-width="3" transform="rotate(-16 100 140)"/><circle cx="100" cy="140" r="36" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.4"/><path d="M66 132 Q100 122 134 132 M65 146 Q100 138 135 146" fill="none" stroke="${ink}" stroke-width=".8"/><path d="M30 159 A70 16 -16 0 0 170 121" transform="rotate(0)" fill="none" stroke="url(#GG)" stroke-width="3"/>`;
    case 5: case 6: return `<circle cx="100" cy="132" r="44" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.2"/><circle cx="120" cy="120" r="40" fill="${accent === 'night' ? '#0f1538' : '#fbf6ea'}"/><path d="M58 132 Q100 100 142 132 Q100 164 58 132Z" fill="none" stroke="url(#GG)" stroke-width="2"/><circle cx="100" cy="132" r="11" fill="${ink}"/><circle cx="104" cy="128" r="3" fill="#fff"/>`;
    case 7: return `<path d="M100 92 C122 122 124 146 112 164 C108 172 92 172 88 164 C76 146 80 122 100 92Z" fill="url(#GG)" stroke="${ink}" stroke-width="1"/><path d="M100 124 C110 140 110 154 104 162 C100 166 96 164 95 160 C90 148 92 138 100 124Z" fill="url(#${hatch})"/><path d="M56 190 L144 168 M56 168 L144 190" stroke="${ink}" stroke-width="9" stroke-linecap="round"/><path d="M56 190 L144 168 M56 168 L144 190" stroke="url(#${hatch})" stroke-width="5" stroke-linecap="round"/>`;
    case 8: case 9: return `<g transform="rotate(-24 100 140)"><rect x="52" y="124" width="98" height="26" rx="5" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.2"/><rect x="146" y="118" width="16" height="38" rx="4" fill="url(#GG)" stroke="${ink}"/><rect x="40" y="129" width="14" height="16" rx="3" fill="url(#GG)" stroke="${ink}"/><path d="M80 124 v26 M110 124 v26" stroke="url(#GG)" stroke-width="2"/></g><path d="M98 158 L80 204 M102 158 L120 204 M100 158 V206" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/><path d="${star(150, 80, 7)}" fill="url(#GG)"/>`;
    case 10: case 11: { const paw = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-16 10C-18 0 -8 -4 0 -4C8 -4 18 0 16 10C14 18 6 16 0 18C-6 16 -14 18 -16 10Z" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.1"/>${[[-17, -11, -25], [-6, -20, -8], [6, -20, 8], [17, -11, 25]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="6.8" transform="rotate(${r} ${a} ${b})" fill="url(#GG)" stroke="${ink}" stroke-width=".9"/>`).join('')}</g>`;
      return `${paw(72, 118, 1.1, -20)}${paw(128, 168, 1.1, 160)}<path d="M66 160 A44 44 0 0 1 96 98" fill="none" stroke="url(#GG)" stroke-width="2.4" marker-end="url(#AR)"/><path d="M134 120 A44 44 0 0 1 104 182" fill="none" stroke="url(#GG)" stroke-width="2.4" marker-end="url(#AR)"/>`; }
    case 12: { // Grumble: Gewitterwolke in Kupferstich, Regen, goldener Blitz
      const puffs = [[64, 132, 22], [86, 116, 26], [114, 110, 28], [138, 124, 22], [150, 140, 16], [52, 146, 15], [100, 140, 30]];
      return `<g>${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.2"/>`).join('')}${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.4}" fill="url(#${hatch})"/>`).join('')}<path d="M40 158 H162" stroke="${ink}" stroke-width="1.2"/><path d="M70 104 Q86 92 104 98 M108 92 Q126 86 140 100" fill="none" stroke="url(#GG)" stroke-width="1.2" stroke-linecap="round"/></g>${[[58, 166], [74, 172], [128, 170], [144, 164], [66, 190], [136, 188], [150, 180], [52, 182]].map(([x, y]) => `<path d="M${x} ${y} l-5 11" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`).join('')}<path d="M104 146 L90 178 H102 L94 206 L122 168 H109 L117 146Z" fill="url(#GG)" stroke="${ink}" stroke-width="1"/>`; }
  }
  return '';
}// Zauberkarten (Advanced) als Gravur
function magicA(key, ink, hatch, night) {
  const paper = night ? '#0f1538' : '#fbf6ea';
  switch (key) {
    case 'wunschruf': return `<path d="M40 196 Q90 170 132 112" fill="none" stroke="url(#GG)" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M52 200 Q96 174 132 112" fill="none" stroke="${ink}" stroke-width="1"/><path d="${star(136, 106, 22, 5, .44)}" fill="url(#GG)" stroke="${ink}" stroke-width="1.2"/>${[[70, 150], [96, 128], [60, 120], [150, 160]].map(([x, y]) => `<path d="${twinkle(x, y, 4)}" fill="url(#GG)"/>`).join('')}`;
    case 'brueller': return `${lionF(100, 140, .5, { ink, m1: `url(#${hatch})`, m2: night ? '#2a3170' : '#f3e4bd', face: paper, w: 1.6 })}<path d="M40 112 q-10 28 0 56 M30 102 q-14 38 0 76 M160 112 q10 28 0 56 M170 102 q14 38 0 76" fill="none" stroke="url(#GG)" stroke-width="2" stroke-linecap="round"/>`;
    case 'finsternis': return `${Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `<line x1="${f1(100 + Math.cos(a) * 44)}" y1="${f1(140 + Math.sin(a) * 44)}" x2="${f1(100 + Math.cos(a) * (i % 2 ? 56 : 66))}" y2="${f1(140 + Math.sin(a) * (i % 2 ? 56 : 66))}" stroke="url(#GG)" stroke-width="1.2"/>`; }).join('')}<circle cx="100" cy="140" r="40" fill="url(#GG)" stroke="${ink}" stroke-width="1"/><circle cx="108" cy="134" r="38" fill="url(#${hatch})" stroke="${ink}" stroke-width="1.2"/>`;
    case 'komet': return `<circle cx="100" cy="140" r="52" fill="none" stroke="url(#GG)" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M60 104 Q78 128 96 136" stroke="url(#GG)" stroke-width="7" stroke-linecap="round" opacity=".45"/><circle cx="102" cy="140" r="12" fill="url(#GG)" stroke="${ink}" stroke-width="1.2"/><path d="M150 140 l-6 -9 l10 1Z M50 140 l6 9 l-10 -1Z" fill="url(#GG)"/>`;
    case 'pranke': return `<g transform="translate(100 146) scale(2)"><path d="M-16 10C-18 0 -8 -4 0 -4C8 -4 18 0 16 10C14 18 6 16 0 18C-6 16 -14 18 -16 10Z" fill="url(#${hatch})" stroke="${ink}" stroke-width=".8"/>${[[-17, -11, -25], [-6, -20, -8], [6, -20, 8], [17, -11, 25]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="6.8" transform="rotate(${r} ${a} ${b})" fill="url(#${hatch})" stroke="${ink}" stroke-width=".8"/>`).join('')}</g>`;
  }
  return '';
}
// Variante k (0..3): jede Kopie einer Zahl sieht etwas anders aus (Rosette, Sternchen)
const VAR = [[96, 33, 52, 11], [94, 31, 47, 12], [97, 35, 56, 10], [92, 29, 45, 13]];
function frameAB(v, k, night, magicKey = null) {
  const ink = night ? '#e9d08a' : '#1b2350', bg = night ? '#0f1538' : '#fbf6ea', line = night ? '#d9b864' : '#c9a85a';
  const g = id('g'), h = id('h'), c = id('c'), gg = id('G'), ar = id('A');
  const kind = ACT[v], t = magicKey ? '' : String(v), r = rng(v * 131 + k * 17 + (night ? 7 : 0) + (magicKey ? magicKey.length * 999 : 0));
  const [R1, r1, d1, n1] = VAR[k % 4];
  const corner = rot => `<g transform="rotate(${rot} 100 150)">${magicKey ? `<path d="${star(34, 42, 11, 4, .32)}" fill="url(#${gg})" stroke="${ink}" stroke-width=".8"/>`
    : `<text x="22" y="50" font-family="${SERIF}" font-weight="700" font-size="${t.length > 1 ? 31 : 38}" fill="url(#${gg})" stroke="${ink}" stroke-width="1.2" paint-order="stroke">${t}</text>${v === 6 || v === 9 ? `<rect x="22" y="56" width="22" height="2.4" fill="url(#${gg})"/>` : ''}${kind ? `<circle cx="33" cy="${v === 6 || v === 9 ? 68 : 64}" r="3.2" fill="${ACOL[kind]}" stroke="${ink}" stroke-width=".7"/>` : `<path d="${star(33, v === 6 || v === 9 ? 68 : 64, 3.4)}" fill="url(#${gg})"/>`}`}</g>`;
  const word = magicKey ? MNAME[magicKey] : kind ? kind.toUpperCase() : NAME[v];
  const big = magicKey || kind;
  const label = big ? `<path d="M48 226 H152 L158 234 L152 242 H48 L42 234Z" fill="${night ? '#141a46' : '#fffaf0'}" stroke="url(#${gg})" stroke-width="1"/>${kind ? `<circle cx="54" cy="234" r="3" fill="${ACOL[kind]}"/><circle cx="146" cy="234" r="3" fill="${ACOL[kind]}"/>` : ''}<text x="100" y="239.5" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${word.length > 7 ? 11.5 : 14}" letter-spacing="2.5" fill="${ink}">${word}</text>`
    : `<path d="M56 228 H144 L149 234 L144 240 H56 L51 234Z" fill="${night ? '#141a46' : '#fffaf0'}" stroke="url(#${gg})" stroke-width=".8"/><text x="100" y="237.6" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="9.5" letter-spacing="2.2" fill="${ink}">${word}</text>`;
  // Aktions-Piktogramm oben in der Mitte: sagt in einem Blick, was die Karte tut
  const badge = kind ? `<g class="pg"><circle cx="100" cy="37" r="20" fill="${bg}" stroke="url(#${gg})" stroke-width="1.4"/><circle cx="100" cy="37" r="17.2" fill="none" stroke="${ACOL[kind]}" stroke-width="1.2"/>${picto(kind, 100, 38, .52, ink, ACOL[kind], bg)}</g>` : '';
  const sprinkle = Array.from({ length: 5 }, () => { const a = r() * Math.PI * 2, rr = 82 + r() * 6; return `<path d="${twinkle(100 + Math.cos(a) * rr * .95, 140 + Math.sin(a) * rr * 1.25, 1.6 + r() * 1.6)}" fill="url(#${gg})" opacity=".9"/>`; }).join('');
  const filigree = [0, 1, 2, 3].map(q => `<g transform="${['', 'translate(200 0) scale(-1 1)', 'translate(0 300) scale(1 -1)', 'translate(200 300) scale(-1 -1)'][q]}"><path d="M60 17 Q74 17 80 22 Q86 17 100 17" fill="none" stroke="url(#${gg})" stroke-width=".8"/><circle cx="80" cy="22" r="1.4" fill="url(#${gg})"/></g>`).join('');
  const inner = (magicKey ? magicA(magicKey, ink, h, night) : motifA(v, ink, night ? 'night' : 'day', h)).replace(/url\(#GG\)/g, `url(#${gg})`).replace(/url\(#AR\)/g, `url(#${ar})`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${goldGrad(gg)}
    <pattern id="${h}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3" height="3" fill="${bg}"/><line x1="0" y1="0" x2="0" y2="3" stroke="${night ? '#d9b864' : ink}" stroke-width="${night ? .7 : 1}"/></pattern>
    <marker id="${ar}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#b8862b"/></marker>
    <clipPath id="${c}"><rect x="8" y="8" width="184" height="284" rx="12"/></clipPath>
    <radialGradient id="${g}"><stop offset="0" stop-color="${night ? '#2a3170' : '#fffaf0'}"/><stop offset="1" stop-color="${night ? '#0b1030' : '#efe3c8'}"/></radialGradient></defs>
    <rect width="200" height="300" rx="16" fill="url(#${gg})"/>
    <rect x="4" y="4" width="192" height="292" rx="13" fill="url(#${g})"/>
    <g class="sc" clip-path="url(#${c})">${guilloche(100, 145, R1, r1, d1, n1, line, .35, .35, k * .21)}${guilloche(100, 145, 60, 21, 30, 7 + k % 2, line, .3, .25, k * .37)}${sprinkle}</g>
    <rect x="10" y="10" width="180" height="280" rx="10" fill="none" stroke="${night ? '#d9b864' : ink}" stroke-width=".8"/>
    <rect x="13.5" y="13.5" width="173" height="273" rx="8" fill="none" stroke="url(#${gg})" stroke-width="1.4"/>${filigree}
    <circle cx="100" cy="140" r="78" fill="${bg}" opacity=".93"/>
    <circle cx="100" cy="140" r="78" fill="none" stroke="url(#${gg})" stroke-width="1.6"/><circle cx="100" cy="140" r="74" fill="none" stroke="${night ? '#d9b864' : ink}" stroke-width=".5" stroke-dasharray="1.5 2.5"/>
    <g class="mo">${inner}</g>${badge}
    <g class="lb">${label}</g>
    <g class="cn">${corner(0)}${corner(180)}</g></svg>`;
}

// ---------- Stil C: Savannen-Gemälde (Abendlicht, Silhouetten, Tiefe) ----------
// Vier Himmelsstimmungen je Zahl (k), Aktionskarten mit großem, klarem Piktogramm im Medaillon
const SKY = [['#2b1a5a', '#c0607a', '#ffc27a'], ['#1d2260', '#7b5fb0', '#ffb3a0'], ['#33184a', '#d06a5a', '#ffd08a'], ['#182a5a', '#5f86b8', '#ffc9b0']];
function faceCsvg(v, k, magicKey = null) {
  const g = id('s'), sun = id('u'), c = id('c'), mist = id('m'), gg = id('G'), glow = id('w');
  const kind = magicKey ? null : ACT[v], t = magicKey ? '' : String(v), r = rng(v * 7 + 1 + k * 53 + (magicKey ? magicKey.length * 71 : 0));
  const sk = magicKey ? ['#120c36', '#4a2a7a', '#c86aa8'] : v === 12 ? ['#1e2236', '#41465e', '#7d7890'] : v === 0 ? ['#1a1446', '#6b3a8a', '#ff9e6b'] : kind ? ['#121845', '#33378a', '#d985a6'] : SKY[k % 4];
  const ridge = (base, amp, fill, op, n = 9) => { let d = `M0 ${base}`; for (let i = 0; i <= n; i++) d += ` Q${f1(i * 200 / n - 100 / n)} ${f1(base - amp * r())} ${f1(i * 200 / n)} ${f1(base - amp * .4 * r())}`; return `<path d="${d} L200 300 L0 300Z" fill="${fill}" opacity="${op}"/>`; };
  const acacia = (x, y, s) => `<g transform="translate(${f1(x)} ${y}) scale(${s})" fill="#140c26"><path d="M-1 0 Q-2 -18 0 -30 Q4 -36 14 -40 M0 -30 Q-6 -36 -16 -38" stroke="#140c26" stroke-width="2.4" fill="none"/><ellipse cx="0" cy="-40" rx="30" ry="5"/><ellipse cx="-12" cy="-44" rx="16" ry="4"/><ellipse cx="12" cy="-45" rx="14" ry="3.5"/></g>`;
  const skyLion = (x, y, sc, op = .9) => `<g opacity="${op}">${lionF(x, y, sc, { ink: '#ffe7a8', m1: 'rgba(255,214,140,.18)', m2: 'rgba(255,230,170,.10)', face: 'rgba(30,18,60,.35)', eye: '#ffe7a8', w: .9 / sc })}</g>`;
  // Aktionen: dunkles Medaillon mit Goldring und Farbcode, darin das Piktogramm groß
  const medal = kind => `<circle cx="100" cy="122" r="60" fill="url(#${glow})"/><circle cx="100" cy="122" r="48" fill="#140c26" opacity=".85"/><circle cx="100" cy="122" r="48" fill="none" stroke="url(#${gg})" stroke-width="2.2"/><circle cx="100" cy="122" r="43.5" fill="none" stroke="${ACOL[kind]}" stroke-width="1.5"/>${picto(kind, 100, 125, 1.45, '#140c26', ACOL[kind], '#fff3d6')}`;
  const storm = () => { const puffs = [[52, 104, 24], [80, 86, 30], [116, 80, 32], [146, 96, 26], [100, 106, 34], [160, 112, 18]];
    return `${puffs.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#2c2f48"/>`).join('')}${puffs.map(([x, y, rr]) => `<circle cx="${x - 3}" cy="${y - 5}" r="${rr * .8}" fill="#4a4e6e" opacity=".8"/>`).join('')}${puffs.map(([x, y, rr]) => `<path d="M${x - rr * .7} ${y - rr * .55} Q${x} ${y - rr * 1.05} ${x + rr * .7} ${y - rr * .55}" stroke="#a9acd0" stroke-width="1.4" fill="none" opacity=".7"/>`).join('')}
      ${Array.from({ length: 34 }, () => { const x = 30 + r() * 150, y = 130 + r() * 60; return `<path d="M${f1(x)} ${f1(y)} l-4 12" stroke="#c9d6ff" stroke-width=".8" opacity=".55"/>`; }).join('')}
      <path d="M108 112 L94 146 H106 L98 176 L126 134 H112 L120 112Z" fill="#fff3a0" opacity=".35" transform="translate(-2 -1) scale(1.02)"/><path d="M108 112 L94 146 H106 L98 176 L126 134 H112 L120 112Z" fill="#ffe27a" stroke="#fff8d0" stroke-width=".8"/>`; };
  const magicArt = {
    wunschruf: `<path d="M30 190 Q90 160 136 104" stroke="#fff3c4" stroke-width="8" stroke-linecap="round" fill="none" opacity=".25"/><path d="M42 194 Q94 164 136 104" stroke="#fff3c4" stroke-width="2" fill="none"/><path d="${star(138, 100, 20, 5, .44)}" fill="#fff3c4"/>`,
    brueller: `${skyLion(100, 124, .52, 1)}<path d="M36 100 q-10 26 0 52 M24 92 q-14 34 0 68 M164 100 q10 26 0 52 M176 92 q14 34 0 68" fill="none" stroke="#ffe7a8" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
    finsternis: `<circle cx="100" cy="116" r="46" fill="#ffe7a8" opacity=".25"/><circle cx="100" cy="116" r="36" fill="#ffe7a8"/><circle cx="108" cy="110" r="34" fill="#140c26"/>`,
    komet: `<circle cx="100" cy="118" r="48" fill="none" stroke="#fff3c4" stroke-width="2" stroke-dasharray="6 5"/><path d="M58 86 Q78 108 96 116" stroke="#fff3c4" stroke-width="8" stroke-linecap="round" opacity=".35"/><circle cx="100" cy="118" r="10" fill="#fff3c4"/>`,
    pranke: `<g transform="translate(100 124) scale(2)" fill="#ffe7a8"><path d="M-16 10C-18 0 -8 -4 0 -4C8 -4 18 0 16 10C14 18 6 16 0 18C-6 16 -14 18 -16 10Z"/>${[[-17, -11, -25], [-6, -20, -8], [6, -20, 8], [17, -11, 25]].map(([a, b, rr]) => `<ellipse cx="${a}" cy="${b}" rx="5" ry="6.8" transform="rotate(${rr} ${a} ${b})"/>`).join('')}</g>`,
  };
  const scene = magicKey ? magicArt[magicKey] : kind ? medal(kind) : {
    0: `${skyLion(100, 118, .62)}<path d="${star(100, 52, 7)}" fill="#fff3c4"/>`,
    1: `<circle cx="100" cy="110" r="50" fill="#fff3c4" opacity=".10"/><circle cx="100" cy="110" r="34" fill="#fff3c4" opacity=".12"/><path d="${star(100, 110, 26, 8, .4)}" fill="#fff3c4"/>`,
    2: `${skyLion(100, 120, .42)}<path d="${twinkle(146, 78, 4)}" fill="#fff3c4"/>`,
    3: Array.from({ length: 22 }, () => { const x = 20 + r() * 160, y = 140 + r() * 80; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + r() * 3)}" fill="#fff59a" opacity=".18"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1 + r() * 1.6)}" fill="#fff59a"/>`; }).join(''),
    4: `<circle cx="118" cy="96" r="24" fill="#e8c9ff"/><path d="M96 92 Q118 84 140 92" stroke="#c9a6f0" stroke-width="1.2" fill="none"/><ellipse cx="118" cy="96" rx="42" ry="8" fill="none" stroke="#fff0c8" stroke-width="2.2" transform="rotate(-14 118 96)"/>`,
    7: `<circle cx="100" cy="222" r="46" fill="#ffb36b" opacity=".22"/><path d="M100 184 C116 204 116 218 108 228 C104 233 96 233 92 228 C84 218 84 204 100 184Z" fill="#ffc35a"/><path d="M100 204 C107 214 107 222 103 228 C100 231 98 231 96 228 C93 222 93 214 100 204Z" fill="#fff2b0"/><path d="M74 240 L126 228 M74 228 L126 240" stroke="#3a2014" stroke-width="6" stroke-linecap="round"/>${Array.from({ length: 8 }, () => `<circle cx="${f1(88 + r() * 24)}" cy="${f1(150 + r() * 30)}" r="1" fill="#ffd08a"/>`).join('')}`,
    12: storm(),
  }[v] ?? '';
  const word = magicKey ? MNAME[magicKey] : kind ? kind.toUpperCase() : NAME[v];
  const label = (kind || magicKey)
    ? `<path d="M54 218 H146 L152 227 L146 236 H54 L48 227Z" fill="#140c26" opacity=".85"/><path d="M54 218 H146 L152 227 L146 236 H54 L48 227Z" fill="none" stroke="${kind ? ACOL[kind] : 'url(#' + gg + ')'}" stroke-width="1.3"/><text x="100" y="232.5" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${word.length > 7 ? 12 : 15}" letter-spacing="3" fill="${kind ? ACOL[kind] : '#ffe7a8'}">${word}</text>`
    : `<text x="100" y="262" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="9" letter-spacing="2.4" fill="#ffe7a8" stroke="#140c26" stroke-width="2.4" paint-order="stroke">${word}</text>`;
  const corner = rot => `<g transform="rotate(${rot} 100 150)">${magicKey ? `<path d="${star(32, 40, 11, 4, .32)}" fill="#fff3d6" stroke="#140c26" stroke-width="1.4" paint-order="stroke"/>` : `<text x="20" y="48" font-family="${SERIF}" font-weight="700" font-size="${t.length > 1 ? 31 : 38}" fill="#fff3d6" stroke="#140c26" stroke-width="3" paint-order="stroke">${t}</text>${v === 6 || v === 9 ? `<rect x="21" y="54" width="22" height="2.6" fill="#fff3d6"/>` : ''}${kind ? `<circle cx="31" cy="${v === 6 || v === 9 ? 66 : 62}" r="3.4" fill="${ACOL[kind]}" stroke="#140c26" stroke-width="1"/>` : ''}`}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset=".55" stop-color="${sk[1]}"/><stop offset="1" stop-color="${sk[2]}"/></linearGradient>
    <radialGradient id="${sun}" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#fff2c4" stop-opacity=".9"/><stop offset=".25" stop-color="#ffc27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffc27a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${glow}"><stop offset=".6" stop-color="${kind ? ACOL[kind] : '#fff'}" stop-opacity=".35"/><stop offset="1" stop-color="${kind ? ACOL[kind] : '#fff'}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${mist}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#ffd9e8" stop-opacity=".35"/></linearGradient>
    ${goldGrad(gg)}<clipPath id="${c}"><rect x="7" y="7" width="186" height="286" rx="12"/></clipPath></defs>
    <rect width="200" height="300" rx="16" fill="url(#${gg})"/>
    <g clip-path="url(#${c})"><g class="sc"><rect width="200" height="300" fill="url(#${g})"/>${v === 12 && !magicKey ? '' : `<rect y="40" width="200" height="220" fill="url(#${sun})"/>`}
    ${Array.from({ length: 46 }, () => { let x = r() * 200, y = r() * 120; if (x < 60 && y < 80) x += 70; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.3 + r() * r() * 1.2)}" fill="#fff" opacity="${f1(.3 + r() * .6)}"/>`; }).join('')}
    ${ridge(205, 40, '#6a3f86', .55)}<rect y="150" width="200" height="80" fill="url(#${mist})"/>${ridge(225, 26, '#3f2462', .85)}
    </g><g class="gr">${acacia(24 + r() * 30, 232, .8 + r() * .2)}${r() < .6 ? acacia(150 + r() * 26, 236, .5 + r() * .2) : ''}${ridge(246, 14, '#1c1036', 1, 14)}
    ${Array.from({ length: 70 }, () => { const x = r() * 200, hh = 6 + r() * 14; return `<path d="M${f1(x)} 300 q${f1(r() * 4 - 2)} ${f1(-hh * .6)} ${f1(r() * 6 - 3)} ${f1(-hh - 30)}" stroke="#1c1036" stroke-width="1" fill="none"/>`; }).join('')}</g>
    <g class="mo">${scene}</g></g>
    <rect x="10" y="10" width="180" height="280" rx="10" fill="none" stroke="url(#${gg})" stroke-width="1.2" opacity=".85"/><g class="lb">${label}</g><g class="cn">${corner(0)}${corner(180)}</g></svg>`;
}

// ---------- Rückseiten R1 bis R4 (punktsymmetrisch wie echte Spielkarten) ----------
export function backR(i, crestSvg) {
  const gg = id('G');
  const crest = (s = .5) => `<g transform="translate(${100 - 100 * s} ${150 - 100 * s}) scale(${s})">${crestSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '')}</g>`;
  const frame = (bg, inner, col) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${goldGrad(gg)}</defs><rect width="200" height="300" rx="16" fill="url(#${gg})"/><rect x="5" y="5" width="190" height="290" rx="12" fill="${bg}"/>${inner}
    <rect x="11" y="11" width="178" height="278" rx="9" fill="none" stroke="url(#${gg})" stroke-width="1.2"/><rect x="15" y="15" width="170" height="270" rx="7" fill="none" stroke="${col}" stroke-width=".5" stroke-dasharray="1 2"/>
    ${[0, 1, 2, 3].map(k => `<g transform="${['', 'translate(200 0) scale(-1 1)', 'translate(0 300) scale(1 -1)', 'translate(200 300) scale(-1 -1)'][k]}"><path d="M20 58 V20 H58 M26 44 V26 H44" fill="none" stroke="${col}" stroke-width="1"/><path d="${star(34, 34, 4)}" fill="${col}"/><circle cx="58" cy="20" r="1.4" fill="${col}"/><circle cx="20" cy="58" r="1.4" fill="${col}"/></g>`).join('')}</svg>`;
  if (i === 0) return frame('#141a46', `${guilloche(100, 150, 90, 31, 48, 12, '#d9b864', .35, .55)}${guilloche(100, 150, 90, 31, 48, 12, '#8fb6ff', .25, .3, .13)}${guilloche(100, 150, 50, 17, 26, 8, '#d9b864', .3, .5)}<circle cx="100" cy="150" r="40" fill="#141a46" stroke="url(#${gg})" stroke-width="1.2"/>${crest(.42)}`, '#d9b864');
  if (i === 1) return frame('#0d0b1c', `${Array.from({ length: 48 }, (_, j) => { const a = j * Math.PI / 24; return `<line x1="100" y1="150" x2="${f1(100 + Math.cos(a) * 160)}" y2="${f1(150 + Math.sin(a) * 160)}" stroke="#d9b864" stroke-width="${j % 2 ? .35 : .8}" opacity=".55"/>`; }).join('')}
    ${[0, 1, 2].map(s => `<rect x="${40 - s * 8}" y="${70 - s * 12}" width="${120 + s * 16}" height="${160 + s * 24}" fill="none" stroke="url(#${gg})" stroke-width="${s ? .5 : 1.5}" opacity="${1 - s * .25}"/>`).join('')}<rect x="40" y="70" width="120" height="160" fill="#0d0b1c"/><rect x="40" y="70" width="120" height="160" fill="none" stroke="url(#${gg})" stroke-width="1.5"/><rect x="46" y="76" width="108" height="148" fill="none" stroke="url(#${gg})" stroke-width=".6"/>
    <path d="M100 82 L148 150 L100 218 L52 150Z" fill="none" stroke="url(#${gg})" stroke-width="1"/><path d="M100 92 L140 150 L100 208 L60 150Z" fill="none" stroke="#d9b864" stroke-width=".4"/>${[[100, 82], [148, 150], [100, 218], [52, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="url(#${gg})"/>`).join('')}${crest(.34)}`, '#d9b864');
  if (i === 2) {
    const P = [[62, 108], [78, 96], [96, 100], [104, 118], [92, 134], [120, 150], [150, 160], [146, 188], [112, 184]], L = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [5, 8], [8, 7]];
    const r = rng(77), dust = Array.from({ length: 60 }, () => `<circle cx="${f1(12 + r() * 176)}" cy="${f1(12 + r() * 276)}" r="${f1(.3 + r() * r())}" fill="#fff6d0" opacity="${f1(.3 + r() * .5)}"/>`).join('');
    const leo = `${L.map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="url(#${gg})" stroke-width="1.2"/>`).join('')}${P.map(([x, y], j) => `<path d="${twinkle(x, y, j === 5 ? 6 : 3.5)}" fill="#fff6d0"/>`).join('')}`;
    return frame('#0f1538', `${dust}${Array.from({ length: 9 }, (_, j) => `<circle cx="100" cy="150" r="${16 + j * 14}" fill="none" stroke="#d9b864" stroke-width=".3" opacity=".35"/>`).join('')}${Array.from({ length: 12 }, (_, j) => { const a = j * Math.PI / 6; return `<line x1="100" y1="150" x2="${f1(100 + Math.cos(a) * 140)}" y2="${f1(150 + Math.sin(a) * 140)}" stroke="#d9b864" stroke-width=".3" opacity=".35"/>`; }).join('')}${leo}`, '#d9b864');
  }
  return frame('#f8f1e0', `<rect x="22" y="22" width="156" height="256" rx="6" fill="none" stroke="#c9a85a" stroke-width=".5"/><rect x="26" y="26" width="148" height="248" rx="5" fill="none" stroke="#c9a85a" stroke-width=".3" stroke-dasharray="2 2"/>${guilloche(100, 150, 70, 23, 30, 23, '#c9a85a', .35, .7)}${guilloche(100, 150, 44, 13, 16, 13, '#1b2350', .25, .4)}<circle cx="100" cy="150" r="36" fill="#f8f1e0" stroke="#b8862b" stroke-width="1"/>${crest(.4)}`, '#b8862b');
}

// ---------- Auswahl ----------
export const STYLES = ['A', 'B', 'C'];
export function faceStyled(style, v, k = 0) { return style === 'C' ? faceCsvg(v, k) : frameAB(v, k, style === 'B'); }
export function magicStyled(style, key) { return style === 'C' ? faceCsvg(0, 0, key) : frameAB(0, 0, style === 'B', key); }

// ======================= Runde 3 (17.12.2026): ruhigere, edlere Entwürfe =======================
// Leitidee: große, klare Zahl als Held der Karte, viel Ruhe, ein einziges feines Motiv.
//   D Elfenbein & Gold (hell)   E Nachtfolie (Sternbild mit so vielen Sternen wie der Wert)
//   F Art déco (Strahlenfächer)  G Abendhimmel (sanfter Farbverlauf, Horizont-Silhouette)
// Rückseiten: R5 Monogramm, R6 Sternenkompass, R7 Seidenstreifen
const defsFor = (bg, ink, night) => { const gg = id('G'), h = id('h'), ar = id('A');
  return { gg, h, ar, defs: `${goldGrad(gg)}<pattern id="${h}" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3" height="3" fill="${bg}"/><line x1="0" y1="0" x2="0" y2="3" stroke="${night ? '#d9b864' : ink}" stroke-width="${night ? .7 : 1}"/></pattern><marker id="${ar}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#b8862b"/></marker>` }; };
// kleines Motiv: das bekannte Gravur-Motiv, verkleinert über der Zahl
const miniMotif = (v, magicKey, ink, night, d, cx, cy, s) => { const inner = (magicKey ? magicA(magicKey, ink, d.h, night) : motifA(v, ink, night ? 'night' : 'day', d.h)).replace(/url\(#GG\)/g, `url(#${d.gg})`).replace(/url\(#AR\)/g, `url(#${d.ar})`);
  return `<g transform="translate(${f1(cx - 100 * s)} ${f1(cy - 140 * s)}) scale(${s})">${inner}</g>`; };
const bigNum = (t, x, y, size, fill, ink, sw = 1.4) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${size}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" paint-order="stroke">${t}</text>`;
const cornersN = (t, fill, ink, x = 24, y = 46, size = 26, under = false, dot = '') => [0, 180].map(r => `<g transform="rotate(${r} 100 150)"><text x="${x}" y="${y}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${t.length > 1 ? size * .82 : size}" fill="${fill}" stroke="${ink}" stroke-width=".6" paint-order="stroke">${t}</text>${under ? `<rect x="${x - 8}" y="${y + 4}" width="16" height="1.8" fill="${fill}"/>` : ''}${dot ? `<circle cx="${x}" cy="${y + (under ? 13 : 10)}" r="2.6" fill="${dot}"/>` : ''}</g>`).join('');
const wordOf = (v, magicKey) => magicKey ? MNAME[magicKey] : ACT[v] ? ACT[v].toUpperCase() : NAME[v];

function faceD(v, k, magicKey = null, night = false) {
  const bg = night ? '#10163c' : '#fbf6ea', ink = night ? '#e9d08a' : '#1b2350', d = defsFor(bg, ink, night), kind = ACT[v];
  const t = magicKey ? '' : String(v), u = v === 6 || v === 9, acc = kind ? ACOL[kind] : null;
  const pg = kind ? `<g class="pg"><circle cx="100" cy="84" r="26" fill="${bg}" stroke="${acc}" stroke-width="1.6"/>${picto(kind, 100, 86, .72, ink, acc, bg)}</g>` : '';
  const motif = kind ? '' : magicKey ? miniMotif(0, magicKey, ink, night, d, 100, 140, .78) : miniMotif(v, null, ink, night, d, 100, 88, .4);
  const num = magicKey ? '' : bigNum(t, 100, 205, t.length > 1 ? 92 : 108, `url(#${d.gg})`, ink, 1.2) + (u ? `<rect x="80" y="214" width="40" height="3" rx="1.5" fill="url(#${d.gg})"/>` : '');
  const r = rng(v * 7 + k * 13 + 1), dust = Array.from({ length: 4 }, () => `<path d="${twinkle(30 + r() * 140, 70 + r() * 150, 1.4 + r() * 1.4)}" fill="url(#${d.gg})" opacity=".8"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${d.defs}</defs>
    <rect width="200" height="300" rx="16" fill="url(#${d.gg})"/><rect x="4" y="4" width="192" height="292" rx="13" fill="${bg}"/>
    <g class="sc">${dust}<rect x="12" y="12" width="176" height="276" rx="9" fill="none" stroke="url(#${d.gg})" stroke-width="1"/>${acc ? `<rect x="16" y="16" width="168" height="268" rx="7" fill="none" stroke="${acc}" stroke-width="1.6"/>` : `<rect x="16" y="16" width="168" height="268" rx="7" fill="none" stroke="${ink}" stroke-width=".35"/>`}</g>
    <g class="mo">${motif}${num}</g>${pg}
    <g class="lb"><text x="100" y="${magicKey ? 236 : 250}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${kind || magicKey ? 12 : 9}" letter-spacing="3" fill="${!night && kind === 'sneak' ? '#a87800' : acc || ink}">${wordOf(v, magicKey)}</text></g>
    <g class="cn">${magicKey ? [0, 180].map(rr => `<g transform="rotate(${rr} 100 150)"><path d="${star(30, 36, 8, 4, .32)}" fill="url(#${d.gg})"/></g>`).join('') : cornersN(t, `url(#${d.gg})`, ink, 30, 44, 22, u, acc)}</g></svg>`;
}

// E Nachtfolie: der Wert als Sternbild (v Sterne), dazu die große Folienzahl
function faceE(v, k, magicKey = null) {
  const bg = '#0b1030', ink = '#0b1030', d = defsFor('#141a46', '#e9d08a', true), kind = ACT[v], acc = kind ? ACOL[kind] : null;
  const t = magicKey ? '' : String(v), u = v === 6 || v === 9;
  const r = rng(v * 101 + k * 29 + 3);
  let cons = '';
  if (!magicKey && v > 0) { // Sternbild: v Sterne auf einem sanften Bogen über der Zahl, verbunden
    const pts = Array.from({ length: v }, (_, i) => { const a = Math.PI * (1.08 + .84 * (v === 1 ? .5 : i / (v - 1))); const rr = 58 + (r() - .5) * 16; return [100 + Math.cos(a) * rr * 1.05, 128 + Math.sin(a) * rr * .9 + (r() - .5) * 8]; });
    cons = `${pts.slice(1).map((p, i) => `<line x1="${f1(pts[i][0])}" y1="${f1(pts[i][1])}" x2="${f1(p[0])}" y2="${f1(p[1])}" stroke="#d9b864" stroke-width=".6" opacity=".7"/>`).join('')}${pts.map(([x, y], i) => `<path d="${twinkle(x, y, i === (v >> 1) ? 5 : 3.4)}" fill="#fff6d0"/>`).join('')}`;
  }
  if (!magicKey && v === 0) cons = `<circle cx="100" cy="92" r="24" fill="none" stroke="url(#${d.gg})" stroke-width="1.2"/>${lionF(100, 92, .2, { ink: '#e9d08a', m1: `url(#${d.h})`, m2: '#2a3170', face: '#0f1538', w: 4 })}`;
  const sky = Array.from({ length: 26 }, () => `<circle cx="${f1(14 + r() * 172)}" cy="${f1(14 + r() * 272)}" r="${f1(.3 + r() * .7)}" fill="#fff" opacity="${f1(.2 + r() * .45)}"/>`).join('');
  const pg = kind ? `<g class="pg"><circle cx="100" cy="242" r="22" fill="#141a46" stroke="${acc}" stroke-width="1.6"/>${picto(kind, 100, 243, .6, '#e9d08a', acc, '#141a46')}</g>` : '';
  const halo = acc ? `<circle cx="100" cy="165" r="58" fill="none" stroke="${acc}" stroke-width="1" opacity=".55"/><circle cx="100" cy="165" r="64" fill="none" stroke="${acc}" stroke-width=".4" opacity=".4" stroke-dasharray="2 3"/>` : '';
  const g = id('r');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${d.defs}<radialGradient id="${g}" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#232b6e"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>
    <rect width="200" height="300" rx="16" fill="url(#${d.gg})"/><rect x="3.5" y="3.5" width="193" height="293" rx="13" fill="url(#${g})"/>
    <g class="sc">${sky}<rect x="11" y="11" width="178" height="278" rx="10" fill="none" stroke="url(#${d.gg})" stroke-width=".8" opacity=".9"/>${halo}</g>
    <g class="mo">${magicKey ? miniMotif(0, magicKey, '#e9d08a', true, d, 100, 140, .8) : cons + bigNum(t, 100, 200, t.length > 1 ? 88 : 104, `url(#${d.gg})`, '#0b1030', 1) + (u ? `<rect x="82" y="208" width="36" height="3" rx="1.5" fill="url(#${d.gg})"/>` : '')}</g>${pg}
    <g class="lb">${kind ? '' : `<text x="100" y="${magicKey ? 238 : 252}" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${magicKey ? 12 : 9}" letter-spacing="3" fill="#e9d08a">${wordOf(v, magicKey)}</text>`}</g>
    <g class="cn">${magicKey ? [0, 180].map(rr => `<g transform="rotate(${rr} 100 150)"><path d="${star(30, 36, 8, 4, .32)}" fill="url(#${d.gg})"/></g>`).join('') : cornersN(t, `url(#${d.gg})`, '#0b1030', 28, 42, 22, u, acc)}</g></svg>`;
}

// F Art déco: Strahlenfächer hinter einem Zahl-Medaillon, Stufenecken, Champagner auf Mitternacht
function faceF(v, k, magicKey = null) {
  const bg = '#111427', d = defsFor('#151a33', '#e8d3a0', true), kind = ACT[v], acc = kind ? ACOL[kind] : '#e8d3a0';
  const t = magicKey ? '' : String(v), u = v === 6 || v === 9, n = 15 + (k % 2) * 4;
  const fan = Array.from({ length: n }, (_, i) => { const a = Math.PI * (1 + i / (n - 1)); return `<line x1="100" y1="232" x2="${f1(100 + Math.cos(a) * 170)}" y2="${f1(232 + Math.sin(a) * 170)}" stroke="url(#${d.gg})" stroke-width="${i % 2 ? .5 : 1.1}" opacity="${i % 2 ? .45 : .8}"/>`; }).join('');
  const arcs = [52, 60, 66].map((r, i) => `<path d="M${100 - r} 232 A${r} ${r} 0 0 1 ${100 + r} 232" fill="none" stroke="url(#${d.gg})" stroke-width="${i === 1 ? 1.4 : .6}"/>`).join('');
  const steps = [0, 1, 2, 3].map(q => `<g transform="${['', 'translate(200 0) scale(-1 1)', 'translate(0 300) scale(1 -1)', 'translate(200 300) scale(-1 -1)'][q]}"><path d="M14 44 V14 H44 M20 34 V20 H34 M26 28 V26 H28" fill="none" stroke="url(#${d.gg})" stroke-width="1.1"/></g>`).join('');
  const pg = kind ? `<g class="pg"><path d="M100 54 L124 78 L100 102 L76 78Z" fill="#151a33" stroke="${acc}" stroke-width="1.6"/>${picto(kind, 100, 79, .55, '#e8d3a0', acc, '#151a33')}</g>` : '';
  const top = kind ? '' : magicKey ? miniMotif(0, magicKey, '#e8d3a0', true, d, 100, 120, .62) : miniMotif(v, null, '#e8d3a0', true, d, 100, 84, .34);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${d.defs}</defs>
    <rect width="200" height="300" rx="16" fill="url(#${d.gg})"/><rect x="4" y="4" width="192" height="292" rx="13" fill="${bg}"/>
    <g class="sc"><clipPath id="${d.gg}c"><rect x="10" y="10" width="180" height="280" rx="9"/></clipPath><g clip-path="url(#${d.gg}c)">${fan}</g>${arcs}<rect x="10" y="10" width="180" height="280" rx="9" fill="none" stroke="url(#${d.gg})" stroke-width="1"/>${steps}</g>
    <g class="mo">${top}${magicKey ? '' : `<circle cx="100" cy="176" r="46" fill="${bg}" stroke="${acc}" stroke-width="1.6"/><circle cx="100" cy="176" r="41" fill="none" stroke="url(#${d.gg})" stroke-width=".6"/>${bigNum(t, 100, t.length > 1 ? 198 : 203, t.length > 1 ? 56 : 72, `url(#${d.gg})`, bg, 1)}${u ? `<rect x="88" y="208" width="24" height="2.4" fill="url(#${d.gg})"/>` : ''}`}</g>${pg}
    <g class="lb"><rect x="54" y="244" width="92" height="18" fill="${bg}"/><text x="100" y="257" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${kind || magicKey ? 11 : 8.5}" letter-spacing="3" fill="${acc}">${wordOf(v, magicKey)}</text></g>
    <g class="cn">${magicKey ? '' : cornersN(t, `url(#${d.gg})`, bg, 34, 52, 18, u, kind ? acc : '')}</g></svg>`;
}

// G Abendhimmel: weicher Verlauf je nach Wert (niedrig = goldener Morgen, hoch = tiefe Nacht), kleine Silhouette
const SKYG = [['#fff1d2', '#ffc98f', '#f29a7a'], ['#ffd9b0', '#f0a07f', '#b0679a'], ['#e7a6a8', '#9a6fae', '#4a3f86'], ['#7c6bb4', '#3c3b84', '#1a1d4e']];
function faceG(v, k, magicKey = null) {
  const kind = ACT[v], acc = kind ? ACOL[kind] : null, t = magicKey ? '' : String(v), u = v === 6 || v === 9;
  const sk = SKYG[magicKey ? 3 : Math.min(3, Math.floor(v / 3.25))], dark = magicKey || v >= 7, ink = dark ? '#fff6e0' : '#3a2350';
  const d = defsFor('#2a2050', '#fff6e0', true), g = id('s'), r = rng(v * 17 + k * 5 + 11);
  const stars = dark ? Array.from({ length: 18 }, () => `<circle cx="${f1(16 + r() * 168)}" cy="${f1(16 + r() * 140)}" r="${f1(.4 + r() * .8)}" fill="#fff" opacity="${f1(.35 + r() * .5)}"/>`).join('') : '';
  const mx = kind ? 156 : 140 - k * 8, my = kind ? 52 : 70;
  const sun = dark ? `<circle cx="${mx}" cy="${my}" r="11" fill="#fff6e0" opacity=".9"/><circle cx="${mx + 5}" cy="${my - 4}" r="10" fill="${sk[2]}"/>` : `<circle cx="100" cy="220" r="40" fill="#fff6e0" opacity=".55"/><circle cx="100" cy="220" r="26" fill="#fff6e0" opacity=".8"/>`;
  const hills = `<path d="M8 236 Q50 214 92 230 T200 224 V292 H8Z" fill="#2a1f48" opacity=".55"/><path d="M8 252 Q60 236 110 250 T200 246 V292 H8Z" fill="#1d1638"/>`;
  const acacia = (x, s) => `<g transform="translate(${x} 246) scale(${s})" fill="#1d1638"><path d="M-1 0 L1 0 L2 -20 L-2 -20Z"/><path d="M-22 -20 Q0 -32 22 -20 Q0 -24 -22 -20Z"/></g>`;
  const pg = kind ? `<g class="pg"><circle cx="100" cy="88" r="27" fill="#fff8ee" stroke="${acc}" stroke-width="2"/>${picto2(kind, 100, 88, .8, '#3a2350', acc, '#fff8ee')}</g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${d.defs}<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[2]}"/><stop offset=".6" stop-color="${sk[1]}"/><stop offset="1" stop-color="${sk[0]}"/></linearGradient></defs>
    <rect width="200" height="300" rx="16" fill="url(#${d.gg})"/><rect x="4" y="4" width="192" height="292" rx="13" fill="url(#${g})"/>
    <g class="sc">${stars}${sun}<rect x="11" y="11" width="178" height="278" rx="10" fill="none" stroke="#fff6e0" stroke-width=".7" opacity=".7"/></g>
    <g class="gr">${hills}${acacia(40 + k * 6, .8)}${acacia(160 - k * 5, .6)}</g>
    <g class="mo">${magicKey ? miniMotif(0, magicKey, '#fff6e0', true, d, 100, 136, .74) : bigNum(t, 100, 192, t.length > 1 ? 92 : 112, '#fff8ee', dark ? '#1d1638' : '#7a3f5a', 1.6) + (u ? `<rect x="80" y="200" width="40" height="3" rx="1.5" fill="#fff8ee"/>` : '')}</g>${pg}
    <g class="lb"><text x="100" y="275" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${kind || magicKey ? 11.5 : 9}" letter-spacing="3" fill="${acc || '#fff6e0'}">${wordOf(v, magicKey)}</text></g>
    <g class="cn">${magicKey ? '' : cornersN(t, '#fff8ee', dark ? '#1d1638' : '#7a3f5a', 28, 44, 22, u, acc)}</g></svg>`;
}

// Neue Rückseiten R5 bis R7
export function backNew(i, crestSvg, label = 'LIONSTAR') {
  const gg = id('G'), crest = (s, cx = 100, cy = 150) => `<g transform="translate(${cx - 100 * s} ${cy - 100 * s}) scale(${s})">${crestSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '')}</g>`;
  const wrap = (bg, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>${goldGrad(gg)}</defs><rect width="200" height="300" rx="16" fill="url(#${gg})"/><rect x="4" y="4" width="192" height="292" rx="13" fill="${bg}"/>${inner}</svg>`;
  if (i === 0) return wrap('#10163c', `<rect x="12" y="12" width="176" height="276" rx="9" fill="none" stroke="url(#${gg})" stroke-width="1"/><rect x="17" y="17" width="166" height="266" rx="7" fill="none" stroke="#d9b864" stroke-width=".35"/>
    <circle cx="100" cy="150" r="46" fill="none" stroke="url(#${gg})" stroke-width="1.2"/><circle cx="100" cy="150" r="52" fill="none" stroke="#d9b864" stroke-width=".4" stroke-dasharray="1 3"/>${crest(.36)}
    <text x="100" y="236" text-anchor="middle" font-family="${SERIF}" font-weight="700" font-size="${label.length > 4 ? 13 : 22}" letter-spacing="${label.length > 4 ? 6 : 8}" fill="url(#${gg})">${label}</text><path d="${star(100, 66, 6, 4, .3)}" fill="url(#${gg})"/>`);
  if (i === 1) { const rays = Array.from({ length: 32 }, (_, j) => { const a = j * Math.PI / 16, L = j % 8 === 0 ? 74 : j % 4 === 0 ? 56 : j % 2 ? 40 : 46; return `<path d="M${f1(100 + Math.cos(a - .05) * 20)} ${f1(150 + Math.sin(a - .05) * 20)} L${f1(100 + Math.cos(a) * L)} ${f1(150 + Math.sin(a) * L)} L${f1(100 + Math.cos(a + .05) * 20)} ${f1(150 + Math.sin(a + .05) * 20)}Z" fill="${j % 8 === 0 ? `url(#${gg})` : '#d9b864'}" opacity="${j % 8 === 0 ? 1 : .55}"/>`; }).join('');
    return wrap('#0e1a33', `<rect x="12" y="12" width="176" height="276" rx="9" fill="none" stroke="url(#${gg})" stroke-width="1"/>${[86, 92].map(r => `<circle cx="100" cy="150" r="${r}" fill="none" stroke="#d9b864" stroke-width=".4" opacity=".6"/>`).join('')}${rays}<circle cx="100" cy="150" r="20" fill="#0e1a33" stroke="url(#${gg})" stroke-width="1"/>${crest(.17)}`); }
  const stripes = Array.from({ length: 40 }, (_, j) => `<line x1="${-100 + j * 10}" y1="0" x2="${j * 10 + 100}" y2="300" stroke="#c9a85a" stroke-width=".5" opacity=".45"/>`).join('');
  return wrap('#f7efdc', `<clipPath id="${gg}k"><rect x="4" y="4" width="192" height="292" rx="13"/></clipPath><g clip-path="url(#${gg}k)">${stripes}</g><rect x="12" y="12" width="176" height="276" rx="9" fill="none" stroke="url(#${gg})" stroke-width="1.2"/><circle cx="100" cy="150" r="40" fill="#f7efdc" stroke="url(#${gg})" stroke-width="1.4"/>${crest(.34)}`);
}
export const STYLES3 = { D: (v, k, m) => faceD(v, k, m, false), DN: (v, k, m) => faceD(v, k, m, true), E: faceE, F: faceF, G: faceG };
