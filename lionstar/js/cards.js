// Lionstar – Kartenbilder: fünf in Blender gerenderte Decks (img/decks/<deck>/<karte>.webp), dazu Löwenkopf und Wappen als SVG.
// Sprachneutral: auf den Karten stehen nur Zahl, Motiv und ein englisches Wort. Die 0 (Lionstar) ist die beste Karte.
// Quellen und Bauanleitung der Bilder: tools/decks3d/
let uid = 0; const U = () => 'q' + (uid++).toString(36);

export const MAGIC = {
  wunschruf: { n: 'Wishcall' },
  brueller: { n: 'Roar' },
  finsternis: { n: 'Eclipse' },
  komet: { n: 'Comet' },
  pranke: { n: 'Paw' },
};

// ---------- Decks ----------
export const DECKS = [['gold', 'Schwarzgold'], ['crystal', 'Sternenkristall'], ['marble', 'Marmor und Smaragd'], ['neon', 'Neon-Nacht'], ['savanna', 'Savanne']];
export const DECK_DEFAULT = 'gold';
export const isDeck = d => DECKS.some(x => x[0] === d);
const ROOT = new URL('../img/', import.meta.url).href;
const FACES = ['back', 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, ...Object.keys(MAGIC)];
export const cardKey = c => !c || (c.v === undefined && !c.m) ? 'back' : c.m || c.v;
export const deckImg = (key, d = deck) => `${ROOT}decks/${d}/${key}.webp`;
export const holoImg = (key, d = deck) => `${ROOT}holo/${d}/${key}.webp`;
let deck = null, kept = [];
export const getDeck = () => deck || DECK_DEFAULT;
// Alle Bilder des gewählten Decks laden und festhalten: Neu gezeichnete Karten stehen dann ohne Aufblitzen sofort da
export function setDeck(d) {
  d = isDeck(d) ? d : DECK_DEFAULT; if (d === deck) return;
  deck = d; if (typeof document !== 'undefined' && document.documentElement?.dataset) document.documentElement.dataset.deck = d; if (typeof Image === 'undefined') return;
  kept = FACES.map(k => { const i = new Image(); i.decoding = 'async'; i.src = deckImg(k); i.decode?.().catch(() => {}); return i; });
}
// Große Zahl für den Modus „Ich habe meine Brille nicht dabei“ (nur dann sichtbar, css/style.css): Wert, darunter das Aktionswort in seiner Farbe
const ACT = { 5: 'check', 6: 'check', 8: 'sneak', 9: 'sneak', 10: 'switch', 11: 'switch' };
const bigNumber = c => cardKey(c) === 'back' ? '' : c.m ? `<b class="bn bm" aria-hidden="true"><small>${MAGIC[c.m]?.n}</small></b>`
  : `<b class="bn ${ACT[c.v] ? 'b-' + ACT[c.v] : ''} ${c.v > 9 ? 'b2' : ''} ${c.v === 6 || c.v === 9 ? 'bu' : ''}" aria-hidden="true"><i>${c.v}</i>${ACT[c.v] ? `<small>${ACT[c.v]}</small>` : ''}</b>`;
export const cardMarkup = c => `<img class="art" alt="" aria-hidden="true" draggable="false" decoding="sync" src="${deckImg(cardKey(c), getDeck())}">${bigNumber(c)}`;
export const cardName = c => MAGIC[c?.m]?.n;

// ---------- Löwenkopf und Wappen ----------
// Look (js/rose.js) färbt Wappen und Mähne um: { crest(svg), mane: [Farbe, Farbe] }
let skin = null;
export function setSkin(s) { skin = s; }
const eyes = (x1, x2, y, r = 4.5, ink = '#3d2a5c') => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x1 + r * .35}" cy="${y - r * .4}" r="${r * .4}" fill="#fff"/><circle cx="${x2 + r * .35}" cy="${y - r * .4}" r="${r * .4}" fill="#fff"/>`;
const sleepy = (x1, x2, y, ink = '#3d2a5c') => `<path d="M${x1 - 6} ${y} Q${x1} ${y + 5} ${x1 + 6} ${y}M${x2 - 6} ${y} Q${x2} ${y + 5} ${x2 + 6} ${y}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="6.5" ry="3.8" fill="#ff9fbf" opacity=".75"/><ellipse cx="${x2}" cy="${y}" rx="6.5" ry="3.8" fill="#ff9fbf" opacity=".75"/>`;
// Niedlicher Löwenkopf, frontal. mood: happy | sleep | wink | roar ; s = Skalierung
export function lionHead(cx, cy, s = 1, mood = 'happy', mane = skin?.mane || ['#ff9a3c', '#ffb85c']) {
  const g = U(), m = U();
  let petals = '';
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; petals += `<ellipse cx="${(Math.cos(a) * 40).toFixed(1)}" cy="${(Math.sin(a) * 40).toFixed(1)}" rx="17" ry="13" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 40).toFixed(1)})" fill="url(#${m})"/>`; }
  let face;
  if (mood === 'sleep') face = sleepy(-12, 12, -2) + `<path d="M-3 13 Q0 16 3 13" stroke="#3d2a5c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'wink') face = `<circle cx="-12" cy="-3" r="4.8" fill="#3d2a5c"/><circle cx="-10.4" cy="-5" r="1.9" fill="#fff"/><path d="M6 -2 Q12 -7 18 -2" stroke="#3d2a5c" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-6 14 Q0 20 6 14" stroke="#3d2a5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  else if (mood === 'roar') face = eyes(-12, 12, -6, 4.2) + `<path d="M-10 11 Q0 6 10 11 Q8 27 0 27 Q-8 27 -10 11Z" fill="#7a2d4a"/><path d="M-5 22 Q0 19 5 22 Q3 26 0 26 Q-3 26 -5 22Z" fill="#ff8fa8"/><path d="M-8 11 l3 4 l3 -4 M2 11 l3 4 l3 -4" fill="#fff"/>`;
  else face = eyes(-12, 12, -3) + `<path d="M-6 14 Q0 20 6 14" stroke="#3d2a5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${cx} ${cy}) scale(${s})">
    <defs><radialGradient id="${m}" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="${mane[1]}"/><stop offset="1" stop-color="${mane[0]}"/></radialGradient>
    <radialGradient id="${g}" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#fff4dc"/><stop offset="1" stop-color="#ffd59a"/></radialGradient></defs>
    ${petals}<circle r="42" fill="url(#${m})"/>
    <circle cx="-25" cy="-26" r="9" fill="#ffd59a"/><circle cx="25" cy="-26" r="9" fill="#ffd59a"/><circle cx="-25" cy="-26" r="4.5" fill="#ffad9a"/><circle cx="25" cy="-26" r="4.5" fill="#ffad9a"/>
    <ellipse cy="2" rx="31" ry="29" fill="url(#${g})"/>
    <ellipse cy="12" rx="13" ry="9" fill="#fff8ec"/>
    <path d="M-5 6 Q0 3 5 6 Q3 10 0 10.5 Q-3 10 -5 6Z" fill="#c8647a"/>
    ${cheeks(-20, 20, 9)}${face}
  </g>`;
}

// ---------- Wappen-Löwe (Logo): detaillierter, halb-realistischer Löwenkopf auf nachtblauem Medaillon ----------
export function lionCrest(id = 'lc') {
  const P = (a, r) => [100 + Math.cos(a) * r, 104 + Math.sin(a) * r];
  // Mähne aus vielen geschwungenen Strähnen: hinten dunkler und länger, vorne heller und kürzer
  const strands = (n, r0, r1, w, fill, seed, curl) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i + .5) / n * Math.PI * 2, h = Math.sin(i * 12.9898 + seed) * 43758.5453 % 1, k = Math.abs(h);
      const len = r1 * (.86 + k * .2), ww = w * (.8 + k * .4), c = a + curl * (k > .5 ? 1 : -1);
      const [x0, y0] = P(a - ww / r0, r0), [x1, y1] = P(a + ww / r0, r0), [xt, yt] = P(c, len), [xc0, yc0] = P(a - ww * .7 / r0, (r0 + len) / 2), [xc1, yc1] = P(a + ww * .9 / r0, (r0 + len) / 2);
      s += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} Q${xc0.toFixed(1)} ${yc0.toFixed(1)} ${xt.toFixed(1)} ${yt.toFixed(1)} Q${xc1.toFixed(1)} ${yc1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${fill}"/>`;
    }
    return s;
  };
  const stars = [[34, 46, 2.2], [164, 40, 2.6], [176, 92, 1.6], [24, 120, 1.8], [158, 160, 2], [42, 168, 1.4], [100, 22, 1.8]].map(([x, y, r]) => `<path d="M${x} ${y - r * 2.4} L${x + r * .6} ${y - r * .6} L${x + r * 2.4} ${y} L${x + r * .6} ${y + r * .6} L${x} ${y + r * 2.4} L${x - r * .6} ${y + r * .6} L${x - r * 2.4} ${y} L${x - r * .6} ${y - r * .6}Z" fill="#ffe7a3" opacity=".9"/>`).join('');
  const svg = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
    <radialGradient id="${id}bg" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#3b3a8c"/><stop offset="1" stop-color="#17153f"/></radialGradient>
    <linearGradient id="${id}ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e2ad3f"/><stop offset="1" stop-color="#9c6a1c"/></linearGradient>
    <radialGradient id="${id}m1" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#7a3c14"/><stop offset="1" stop-color="#3f1d0c"/></radialGradient>
    <radialGradient id="${id}m2" cx=".5" cy=".45" r=".5"><stop offset=".4" stop-color="#c46a22"/><stop offset="1" stop-color="#8a4316"/></radialGradient>
    <radialGradient id="${id}m3" cx=".5" cy=".4" r=".5"><stop offset=".3" stop-color="#f0a54a"/><stop offset="1" stop-color="#c47728"/></radialGradient>
    <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6cf92"/><stop offset=".6" stop-color="#e3a862"/><stop offset="1" stop-color="#c98a48"/></linearGradient>
    <radialGradient id="${id}sh" cx=".5" cy=".45" r=".55"><stop offset=".6" stop-color="#7a3c14" stop-opacity="0"/><stop offset="1" stop-color="#7a3c14" stop-opacity=".45"/></radialGradient>
    <radialGradient id="${id}eye" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#ffe08a"/><stop offset=".6" stop-color="#e3a12c"/><stop offset="1" stop-color="#8f5410"/></radialGradient>
  </defs>
  <circle cx="100" cy="100" r="96" fill="url(#${id}ring)"/><circle cx="100" cy="100" r="90" fill="url(#${id}bg)"/>
  <circle cx="100" cy="100" r="86" fill="none" stroke="#e2ad3f" stroke-width=".8" opacity=".6"/>${stars}
  <clipPath id="${id}clip"><circle cx="100" cy="100" r="89"/></clipPath>
  <g clip-path="url(#${id}clip)">${strands(34, 42, 76, 12, `url(#${id}m1)`, 1, .28)}${strands(30, 40, 66, 11, `url(#${id}m2)`, 2, .3)}${strands(26, 38, 56, 10, `url(#${id}m3)`, 3, .34)}</g>
  <ellipse cx="73" cy="70" rx="11" ry="12" fill="#d79a55"/><ellipse cx="73" cy="71" rx="6" ry="7" fill="#9c5a36"/>
  <ellipse cx="127" cy="70" rx="11" ry="12" fill="#d79a55"/><ellipse cx="127" cy="71" rx="6" ry="7" fill="#9c5a36"/>
  <path d="M100 66 C128 66 141 84 141 104 C141 124 132 138 120 148 C113 156 107 160 100 160 C93 160 87 156 80 148 C68 138 59 124 59 104 C59 84 72 66 100 66Z" fill="url(#${id}f)"/>
  <path d="M100 66 C128 66 141 84 141 104 C141 124 132 138 120 148 C113 156 107 160 100 160 C93 160 87 156 80 148 C68 138 59 124 59 104 C59 84 72 66 100 66Z" fill="url(#${id}sh)"/>
  <path d="M100 70 C108 70 112 78 110 92 L106 118 H94 L90 92 C88 78 92 70 100 70Z" fill="#f8dcae" opacity=".75"/>
  <path d="M74 92 Q84 84 94 92" stroke="#8a5225" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M106 92 Q116 84 126 92" stroke="#8a5225" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>
  <g class="eyes"><path d="M75 100 Q84 93 94 100 Q84 106 75 100Z" fill="url(#${id}eye)" stroke="#2a170a" stroke-width="2"/><path d="M106 100 Q116 93 125 100 Q116 106 106 100Z" fill="url(#${id}eye)" stroke="#2a170a" stroke-width="2"/>
  <g class="pu"><ellipse cx="85" cy="100" rx="2.6" ry="3.4" fill="#1a0e06"/><circle cx="86.6" cy="98.4" r="1.2" fill="#fff"/><ellipse cx="115" cy="100" rx="2.6" ry="3.4" fill="#1a0e06"/><circle cx="116.6" cy="98.4" r="1.2" fill="#fff"/></g></g>
  <g class="shut" opacity="0"><path d="M75 100 Q84 105 94 100 M106 100 Q116 105 125 100" stroke="#2a170a" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
  <path d="M93 103 Q92 112 95 120 M107 103 Q108 112 105 120" stroke="#9c6230" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>
  <ellipse cx="88" cy="136" rx="14" ry="10" fill="#fbe8c8"/><ellipse cx="112" cy="136" rx="14" ry="10" fill="#fbe8c8"/>
  <g fill="#9c6a40" opacity=".55"><circle cx="85" cy="134" r="1"/><circle cx="89" cy="138" r="1"/><circle cx="84" cy="139" r="1"/><circle cx="115" cy="134" r="1"/><circle cx="111" cy="138" r="1"/><circle cx="116" cy="139" r="1"/></g>
  <path d="M78 134 L58 128 M78 138 L56 139 M122 134 L142 128 M122 138 L144 139" stroke="#fff6e4" stroke-width=".8" opacity=".7"/>
  <path d="M88 120 C93 116 107 116 112 120 C110 128 105 131 100 132 C95 131 90 128 88 120Z" fill="#7d3f33"/><path d="M95 121 Q100 119 105 121" stroke="#c88576" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M100 132 V138 M100 138 Q94 144 88 141 M100 138 Q106 144 112 141" stroke="#4a2414" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="149" rx="10" ry="6" fill="#f2d6ac"/>
  <g class="mo" opacity="0"><path d="M86 140 Q100 136 114 140 Q112 158 100 160 Q88 158 86 140Z" fill="#5a1f1a"/><path d="M90 147 Q100 152 110 147 Q106 156 100 157 Q94 156 90 147Z" fill="#c2585a"/><path d="M89 141 L91 146 L93 141 M107 141 L109 146 L111 141" fill="#fff6e4"/></g>
  <g class="zzz" opacity="0" font-family="sans-serif" font-weight="700" fill="#ffe7a3"><text x="146" y="62" font-size="16">z</text><text x="158" y="46" font-size="12">z</text><text x="167" y="33" font-size="9">z</text></g>
</svg>`;
  return skin ? skin.crest(svg) : svg;
}
