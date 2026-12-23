// Rosé: zuschaltbarer Look (Pink, Roségold, schillernde Kanten) für hell und dunkel.
// Rein optisch und nur auf diesem Gerät. Farben stehen in css/rose.css, hier Schalter, Wappen und Landschaft.
import { setSkin } from './cards.js?v=38';
import { setLandLook } from './landscape.js?v=38';
import { isWorld } from './world.js?v=38';

export const ROSE_DECK = 'crystal'; // passt zum Look, solange kein Deck ausgesucht wurde
// Name im Spiel: „Girly-Modus“ (übersetzt über T('Girly-Modus') in app.js)
export const isRose = () => localStorage.getItem('ls-rose') === '1' && !isWorld(); // gehört zu Thema A

// Wappen: Magenta-Medaillon, roségoldener Ring, pinke Mähne
const CREST = {
  '#3b3a8c': '#c2417f', '#17153f': '#5c1145', '#fff0b8': '#ffe6e0', '#e2ad3f': '#f0a0a8', '#9c6a1c': '#a8506e',
  '#7a3c14': '#7d1f5c', '#3f1d0c': '#4a0f3a', '#c46a22': '#e0559a', '#8a4316': '#a32c72', '#f0a54a': '#ffb0cf', '#c47728': '#ea76ac', '#ffe7a3': '#ffe3ee',
};
const recolor = map => { const re = new RegExp(Object.keys(map).join('|'), 'g'); return svg => svg.replace(re, c => map[c]); };
const crest = recolor(CREST);

export function applyRose({ dark }) {
  const on = isRose(), h = document.documentElement;
  h.classList.toggle('rose', on);
  setLandLook(on);
  setSkin(on ? { crest, mane: ['#e8559a', '#ff9cc6'] } : null);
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
