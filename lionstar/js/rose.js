// Rosé: zuschaltbarer Look (Pink, Roségold, schillernde Kanten) für hell und dunkel.
// Rein optisch und nur auf diesem Gerät. Farben stehen in css/rose.css, hier Schalter, Karten, Wappen und Landschaft.
import { setSkin } from './cards.js?v=38';
import { setLandLook } from './landscape.js?v=38';

export const ROSE_NAME = 'Rosé'; // Name im Spiel, in allen Sprachen gleich
export const isRose = () => localStorage.getItem('ls-rose') === '1';

// Wappen: Magenta-Medaillon, roségoldener Ring, pinke Mähne
const CREST = {
  '#3b3a8c': '#c2417f', '#17153f': '#5c1145', '#fff0b8': '#ffe6e0', '#e2ad3f': '#f0a0a8', '#9c6a1c': '#a8506e',
  '#7a3c14': '#7d1f5c', '#3f1d0c': '#4a0f3a', '#c46a22': '#e0559a', '#8a4316': '#a32c72', '#f0a54a': '#ffb0cf', '#c47728': '#ea76ac', '#ffe7a3': '#ffe3ee',
};
// Vorderseiten: Gravur hell (A) wird Blütenpapier mit Beerentinte, Gravur Nacht (B) wird Pflaume mit Roségold.
// Die Farben der Aktionen (Check, Sneak, Switch) bleiben, weil sie eine Bedeutung haben.
const FACE = {
  '#8a6520': '#a8476c', '#f6d77a': '#ffc4c9', '#b8862b': '#c9627f', '#fff1b8': '#ffe9e4', '#9b7224': '#a64a6b',
  '#1b2350': '#6b1744', '#fbf6ea': '#fff4f6', '#c9a85a': '#d98aa5', '#fffaf0': '#fffafb', '#efe3c8': '#f8d5e0', '#f3e4bd': '#ffd3df',
  '#e9d08a': '#ffd0dc', '#0f1538': '#3a0d33', '#d9b864': '#f09ab8', '#141a46': '#4a1242', '#2a3170': '#7a2360', '#0b1030': '#260823',
};
const recolor = map => { const re = new RegExp(Object.keys(map).join('|'), 'g'); return svg => svg.replace(re, c => map[c]); };
const crest = recolor(CREST), face = recolor(FACE);

// Rückseiten: schillernde Folie, Beere und Flieder, wechseln wie sonst jede Nacht. Werden als Bild zwischengespeichert.
const BACKS = [
  { bg: ['#ff9ec9', '#ffc7b8', '#d9b3ff', '#a9d4ff'], line: '#ffffff', op: .55 },
  { bg: ['#7a1650', '#b8296f', '#8a1f6e', '#4a1050'], line: '#ffc4d6', op: .4 },
  { bg: ['#cfa8ff', '#ff9fd0', '#ffb7c5', '#c7b6ff'], line: '#ffffff', op: .55 },
];
function back(style, crestSvg) {
  const b = BACKS[style % BACKS.length], petals = (n, rx, ry, d, w) => Array.from({ length: n }, (_, i) => `<ellipse cx="100" cy="${150 - d}" rx="${rx}" ry="${ry}" transform="rotate(${(i * 360 / n).toFixed(1)} 100 150)" stroke-width="${w}"/>`).join('');
  const corner = `<path d="M20 52V28Q20 20 28 20H52M27 40Q27 27 40 27"/><path d="M33 26l2.2 4.8 4.8 2.2-4.8 2.2L33 40l-2.2-4.8L26 33l4.8-2.2Z" fill="${b.line}" stroke="none"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8476c"/><stop offset=".25" stop-color="#ffc4c9"/><stop offset=".5" stop-color="#c9627f"/><stop offset=".75" stop-color="#ffe9e4"/><stop offset="1" stop-color="#a64a6b"/></linearGradient>
    <linearGradient id="b" x1="0" y1="0" x2="1" y2="1">${b.bg.map((c, i) => `<stop offset="${(i / 3).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>
    <clipPath id="c"><rect x="5" y="5" width="190" height="290" rx="12"/></clipPath></defs>
    <rect width="200" height="300" rx="16" fill="url(#g)"/><rect x="5" y="5" width="190" height="290" rx="12" fill="url(#b)"/>
    <g clip-path="url(#c)" fill="none" stroke="${b.line}" opacity="${b.op}">${petals(24, 22, 62, 66, .7)}${petals(16, 13, 34, 44, .6)}${petals(36, 30, 100, 108, .35)}</g>
    <rect x="12" y="12" width="176" height="276" rx="9" fill="none" stroke="url(#g)" stroke-width="1.6"/>
    <g fill="none" stroke="${b.line}" stroke-width="1.1">${[0, 1, 2, 3].map(k => `<g transform="${['', 'translate(200 0) scale(-1 1)', 'translate(0 300) scale(1 -1)', 'translate(200 300) scale(-1 -1)'][k]}">${corner}</g>`).join('')}</g>
    <circle cx="100" cy="150" r="47" fill="url(#g)"/><g transform="translate(55 105) scale(.45)">${crestSvg.replace(/<svg[^>]*>/, '').replace('</svg>', '')}</g></svg>`;
}

// faces: nur bei „Karten: passend zum Design“. Wer ein bestimmtes Deck gewählt hat, behält es.
export function applyRose({ faces, dark }) {
  const on = isRose(), h = document.documentElement;
  h.classList.toggle('rose', on);
  setLandLook(on);
  setSkin(on ? { crest, back, face: faces ? face : null, mane: ['#e8559a', '#ff9cc6'] } : null);
  if (on) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#2a0a2c' : '#f7a9cc');
}
export function toggleRose() {
  localStorage.setItem('ls-rose', isRose() ? '0' : '1');
  // Umschalt-Moment: ein schillernder Lichtstreifen zieht einmal über den Bildschirm
  const w = document.createElement('div'); w.className = 'rosewave'; w.setAttribute('aria-hidden', 'true');
  document.body.append(w); setTimeout(() => w.remove(), 900);
}
// Funkeln auf der Startseite. Gehört zur Startseite und verschwindet mit ihr: Am Spieltisch läuft nichts zusätzlich.
export const roseSparkles = () => !isRose() ? '' : `<div class="rosefx" aria-hidden="true">${
  [[8, 14, 0], [88, 11, 1.4], [18, 31, 2.6], [80, 27, .7], [5, 55, 3.3], [94, 49, 2], [12, 84, 1], [90, 80, 2.9]].map(([x, y, d]) => `<i style="left:${x}%;top:${y}%;animation-delay:-${d}s"></i>`).join('')}</div>`;
