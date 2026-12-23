// Lionstar – eigenes Kartendeck (SVG): Werte 0 … 12, Rückseite mit Sternbild Löwe, Zauberkarten für Advanced.
// Sprachneutral: auf den Karten stehen nur Zahl, Motiv und ein englisches Wort. Die 0 (Lionstar) ist die beste Karte.
import { faceStyled, magicStyled, backR, STYLES, STYLES3, backNew } from './cardstyles.js?v=38';
let uid = 0; const U = () => 'q' + (uid++).toString(36);

export const INFO = {
  0: { n: 'Lionstar', t: 'leg', mk: 'lionstar' },
  1: { n: 'Lucky Star', t: 'night', mk: 'lucky' }, 2: { n: 'Lion Cub', t: 'dusk', mk: 'cub' },
  3: { n: 'Fireflies', t: 'dusk', mk: 'fireflies' }, 4: { n: 'Ring Planet', t: 'dusk', mk: 'ring' },
  5: { n: 'Check', t: 'act', a: 'CHECK', c: '#8fd0ff', mk: 'moon', ic: 'eye' }, 6: { n: 'Check', t: 'act', a: 'CHECK', c: '#8fd0ff', mk: 'owl', ic: 'eye' },
  7: { n: 'Campfire', t: 'peach', mk: 'fire' },
  8: { n: 'Sneak', t: 'act', a: 'SNEAK', c: '#ffd86b', mk: 'scope', ic: 'sneak' }, 9: { n: 'Sneak', t: 'act', a: 'SNEAK', c: '#ffd86b', mk: 'grass', ic: 'sneak' },
  10: { n: 'Switch', t: 'act', a: 'SWITCH', c: '#ffab6b', mk: 'paw', ic: 'swap' }, 11: { n: 'Switch', t: 'act', a: 'SWITCH', c: '#ffab6b', mk: 'leap', ic: 'swap' },
  12: { n: 'Grumble', t: 'amber', mk: 'storm' },
};
export const MAGIC = {
  wunschruf: { n: 'Wishcall' },
  brueller: { n: 'Roar' },
  finsternis: { n: 'Eclipse' },
  komet: { n: 'Comet' },
  pranke: { n: 'Paw' },
};

const BG = {
  leg: ['#1a1040', '#3b1f78', '#7a3fa8'], night: ['#141a4a', '#2c2f7c', '#5b4aa8'],
  dusk: ['#3a2f86', '#8a6cd0', '#f0a8d0'], peach: ['#5d4aa0', '#e79bc0', '#ffd2a8'],
  amber: ['#6b4a8f', '#f19a86', '#ffd28c'], act: ['#24215e', '#47409a', '#7a6ad0'],
};

const star = (x, y, r, fill = '#fff', op = 1, rot = 0) => {
  let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2 + rot, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }
  return `<path d="${d}Z" fill="${fill}" opacity="${op}" stroke-linejoin="round"/>`;
};
const twinkle = (x, y, r, fill = '#fff', op = 1) =>
  `<path d="M${x} ${y - r} Q${x + r * .16} ${y - r * .16} ${x + r} ${y} Q${x + r * .16} ${y + r * .16} ${x} ${y + r} Q${x - r * .16} ${y + r * .16} ${x - r} ${y} Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z" fill="${fill}" opacity="${op}"/>`;
const eyes = (x1, x2, y, r = 4.5, ink = '#3d2a5c') => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x1 + r * .35}" cy="${y - r * .4}" r="${r * .4}" fill="#fff"/><circle cx="${x2 + r * .35}" cy="${y - r * .4}" r="${r * .4}" fill="#fff"/>`;
const sleepy = (x1, x2, y, ink = '#3d2a5c') => `<path d="M${x1 - 6} ${y} Q${x1} ${y + 5} ${x1 + 6} ${y}M${x2 - 6} ${y} Q${x2} ${y + 5} ${x2 + 6} ${y}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="6.5" ry="3.8" fill="#ff9fbf" opacity=".75"/><ellipse cx="${x2}" cy="${y}" rx="6.5" ry="3.8" fill="#ff9fbf" opacity=".75"/>`;

// Look (js/rose.js): färbt Vorderseiten, Wappen und Mähnen um und bringt eigene Rückseiten mit: { crest(svg), back(style, crestSvg), face(svg) | null, mane: [Farbe, Farbe] }
let skin = null;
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

const crescent = (cx, cy, r, fill, face = false) => {
  const k = U();
  return `<defs><mask id="${k}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/><circle cx="${cx + r * .45}" cy="${cy - r * .25}" r="${r * .85}" fill="#000"/></mask></defs>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" mask="url(#${k})"/>${face ? sleepy(cx - r * .62, cx - r * .62, cy + r * .1) : ''}`;
};
const cloud = (x, y, s, fill = '#fff', op = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="M-40 10 Q-44 -8 -26 -10 Q-22 -28 -2 -24 Q10 -38 26 -24 Q44 -24 42 -6 Q54 4 40 14 Z" fill="${fill}"/></g>`;
const shoot = (x, y, len, ang, w = 8, col = '#ffe9a6') => {
  const k = U(), a = ang * Math.PI / 180, x2 = x - Math.cos(a) * len, y2 = y - Math.sin(a) * len;
  return `<defs><linearGradient id="${k}" x1="${x2}" y1="${y2}" x2="${x}" y2="${y}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".7" stop-color="#ffc6e8" stop-opacity=".7"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
  <path d="M${x2} ${y2} L${x} ${y}" stroke="url(#${k})" stroke-width="${w}" stroke-linecap="round"/>${star(x, y, w * 1.3, '#fff6c8')}`;
};
const paw = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><ellipse cy="8" rx="15" ry="12"/><ellipse cx="-15" cy="-9" rx="6" ry="7.5"/><ellipse cx="-5" cy="-17" rx="6" ry="7.5"/><ellipse cx="6" cy="-17" rx="6" ry="7.5"/><ellipse cx="16" cy="-9" rx="6" ry="7.5"/></g>`;

function motif(k) {
  switch (k) {
    case 'fire': return `
      <path d="M100 116 Q126 150 116 178 Q112 196 100 198 Q86 196 82 180 Q74 154 100 116Z" fill="#ff8a5c"/><path d="M100 146 Q114 166 108 184 Q104 192 100 192 Q94 192 92 184 Q88 168 100 146Z" fill="#ffe27a"/>
      <path d="M58 204 L142 186 M58 186 L142 204" stroke="#8a5a4a" stroke-width="11" stroke-linecap="round"/>${twinkle(60, 100, 5, '#ffe9a6')}${twinkle(146, 120, 4)}${star(132, 82, 4, '#ffe9a6')}`;
    case 'grass': return `${lionHead(100, 150, .9, 'happy', ['#e98a3c', '#ffc35c'])}
      <g opacity=".45"><path d="M20 236 Q30 170 40 236 Q48 160 58 236 Q66 176 76 236 Q86 150 96 236 Q104 172 114 236 Q124 156 134 236 Q142 178 152 236 Q162 160 172 236 Q180 182 190 236 V300 H10Z" fill="#5b8a6a"/>
      <path d="M10 250 Q26 160 34 250 Q46 178 60 250 Q74 164 88 250 Q100 186 112 250 Q126 166 140 250 Q152 184 166 250 Q178 170 192 250 V300 H10Z" fill="#3f6e57"/></g>${twinkle(46, 88, 6)}${twinkle(160, 90, 5, '#ffe9a6')}`;
    case 'leap': return `${shoot(170, 96, 90, 200, 6, '#ffcf9a')}${shoot(168, 140, 70, 195, 4, '#ffcf9a')}<g transform="rotate(-14 96 140)">${lionHead(96, 140, 1, 'roar', ['#ff7a3c', '#ffc05c'])}</g>
      ${paw(44, 190, .6, '#ffcf9a')}${paw(156, 190, .6, '#ffcf9a')}${twinkle(40, 80, 6)}`;
    case 'lionstar': return `${shoot(150, 70, 86, 28, 10)}${shoot(60, 205, 50, 28, 5)}
      ${[0, 1, 2, 3, 4].map(i => star(66 + i * 17, 88 - Math.sin(i / 4 * Math.PI) * 14, 7.5, '#ffe27a')).join('')}
      ${lionHead(100, 160, 1.12, 'wink', ['#ff7aa8', '#ffd36b'])}
      ${twinkle(40, 120, 7, '#fff', .9)}${twinkle(165, 205, 6, '#ffe9a6')}`;
    case 'lucky': return `${star(100, 150, 62, '#ffe27a')}${star(100, 150, 48, '#fff2a6')}${eyes(88, 112, 146, 4.5)}${cheeks(80, 120, 158)}
      <path d="M93 160 Q100 167 107 160" stroke="#3d2a5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>${twinkle(48, 90, 8)}${twinkle(160, 210, 7, '#ffe9a6')}`;
    case 'sleepy': return `${crescent(108, 156, 62, '#ffe9a6')}${lionHead(82, 160, .62, 'sleep')}
      <text x="128" y="104" font-family="Fredoka" font-weight="700" font-size="16" fill="#fff" opacity=".85">z</text><text x="140" y="90" font-family="Fredoka" font-weight="700" font-size="12" fill="#fff" opacity=".7">z</text>${twinkle(46, 98, 6)}${twinkle(158, 214, 5)}`;
    case 'cub': return `${lionHead(100, 150, .95, 'happy', ['#ffb347', '#ffd27a'])}<path d="M100 92 q-4 -10 4 -14" stroke="#ffb347" stroke-width="5" fill="none" stroke-linecap="round"/>${twinkle(44, 92, 6)}${twinkle(158, 92, 5)}`;
    case 'fireflies': return [[70, 120], [130, 110], [104, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="26" fill="#fff6a0" opacity=".22"/><ellipse cx="${x - 7}" cy="${y - 9}" rx="8" ry="5" fill="#e8f3ff" opacity=".9" transform="rotate(-30 ${x - 7} ${y - 9})"/><ellipse cx="${x + 7}" cy="${y - 9}" rx="8" ry="5" fill="#e8f3ff" opacity=".9" transform="rotate(30 ${x + 7} ${y - 9})"/><circle cx="${x}" cy="${y}" r="9" fill="#fff28a"/><circle cx="${x - 3}" cy="${y - 1}" r="1.6" fill="#3d2a5c"/><circle cx="${x + 3}" cy="${y - 1}" r="1.6" fill="#3d2a5c"/>`).join('');
    case 'north': return `<circle cx="100" cy="140" r="54" fill="#fff" opacity=".12"/>${twinkle(100, 140, 46, '#fffbe6')}${twinkle(100, 140, 22, '#fff')}${star(52, 210, 5)}${star(150, 200, 4)}${star(60, 90, 4)}`;
    case 'ring': return `<g transform="rotate(-14 100 150)"><path d="M26 150 A74 18 0 0 1 174 150" stroke="#ffd1ea" stroke-width="7" fill="none" opacity=".8"/></g>
      <circle cx="100" cy="150" r="40" fill="#b9a8ff"/><path d="M64 138 Q100 128 136 138" stroke="#d7ccff" stroke-width="7" fill="none"/>${eyes(88, 112, 152, 4)}${cheeks(80, 120, 163)}
      <g transform="rotate(-14 100 150)"><path d="M26 150 A74 18 0 0 0 174 150" stroke="#ffd1ea" stroke-width="7" fill="none"/></g>`;
    case 'moon': return `<circle cx="100" cy="135" r="60" fill="#cfe9ff" opacity=".18"/>${crescent(100, 135, 50, '#dff1ff')}<path d="M70 180 L54 208 L146 208 L130 180Z" fill="#dff1ff" opacity=".14"/>${eyes(78, 78, 140, 4)}`;
    case 'lantern': return `<path d="M100 80 v18" stroke="#ffe9c6" stroke-width="4"/><circle cx="100" cy="78" r="7" fill="none" stroke="#ffe9c6" stroke-width="4"/>
      <circle cx="100" cy="150" r="58" fill="#fff0b0" opacity=".25"/><path d="M72 100 H128 L136 112 V188 L128 198 H72 L64 188 V112Z" fill="#ffe9c6" opacity=".35" stroke="#fff4dc" stroke-width="5"/>${star(100, 150, 24, '#fff2a6')}`;
    case 'owl': return `<g transform="translate(0 -16)"><ellipse cx="100" cy="160" rx="44" ry="52" fill="#a98ae0"/><ellipse cx="100" cy="172" rx="28" ry="32" fill="#e8dcff"/>
      <path d="M62 118 L70 96 L84 112Z M138 118 L130 96 L116 112Z" fill="#a98ae0"/><circle cx="84" cy="140" r="15" fill="#fff"/><circle cx="116" cy="140" r="15" fill="#fff"/>${eyes(84, 116, 141, 7)}<path d="M96 152 L100 160 L104 152Z" fill="#ffb347"/>
      <path d="M54 214 H146" stroke="#8a6a5a" stroke-width="7" stroke-linecap="round"/></g>`;
    case 'wish': return `<path d="M64 214 L128 110" stroke="#fff4dc" stroke-width="9" stroke-linecap="round"/>${star(132, 104, 26, '#ffe27a')}
      ${twinkle(70, 110, 9, '#fff')}${twinkle(158, 160, 7, '#ffe9a6')}${twinkle(150, 70, 5)}${twinkle(90, 76, 6, '#ffe9a6')}`;
    case 'comet': return `${shoot(140, 120, 120, 35, 22, '#ffd1ea')}<circle cx="140" cy="120" r="18" fill="#fff6dc"/>${eyes(134, 146, 118, 3)}${star(56, 196, 4)}${star(150, 210, 5)}`;
    case 'scope': return `<g transform="rotate(-28 100 160)"><rect x="56" y="140" width="92" height="28" rx="12" fill="#b6a2ff"/><rect x="140" y="134" width="18" height="40" rx="7" fill="#8f7ce0"/><rect x="44" y="146" width="16" height="16" rx="5" fill="#8f7ce0"/></g>
      <path d="M96 172 L80 204 M104 172 L120 204 M100 172 V206" stroke="#6d5aa8" stroke-width="6" stroke-linecap="round"/>${star(160, 80, 10, '#ffe27a')}${twinkle(60, 90, 5)}`;
    case 'paw': return `${paw(100, 150, 2.3, '#ffcf9a')}${paw(100, 150, 2.3, 'none')}${shoot(160, 90, 60, 210, 5, '#ffcf9a')}${twinkle(50, 96, 6)}${twinkle(160, 120, 6, '#ffe9a6')}`;
    case 'storm': return `${cloud(100, 140, 1.5, '#9c8fc4')}<path d="M98 158 L84 190 H100 L90 222 L120 178 H104 L114 158Z" fill="#ffe27a"/>
      ${eyes(84, 116, 128, 4)}<path d="M76 118 l14 4 M124 118 l-14 4" stroke="#3d2a5c" stroke-width="3" stroke-linecap="round"/><path d="M92 144 Q100 138 108 144" stroke="#3d2a5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  return '';
}

function frame(bg, inner, { gold = false, holo = false, silver = false, edge = null } = {}) {
  const g = U(), f = U(), h = U(), sv = U();
  const rim = gold || holo ? `url(#${f})` : silver ? `url(#${sv})` : edge || '#fffaf2';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".6" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></linearGradient>
  <linearGradient id="${f}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".3" stop-color="#ff9ecf"/><stop offset=".55" stop-color="#a7b8ff"/><stop offset=".8" stop-color="#9fe3c9"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
  <linearGradient id="${sv}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c9cfe0"/><stop offset=".5" stop-color="#f4f6ff"/><stop offset=".75" stop-color="#aab2c8"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
  <clipPath id="${h}"><rect x="6" y="6" width="188" height="288" rx="16"/></clipPath><linearGradient id="${h}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <rect width="200" height="300" rx="20" fill="${rim}"/>
  <rect x="6" y="6" width="188" height="288" rx="16" fill="url(#${g})"/>
  <g clip-path="url(#${h})">${inner}<rect x="6" y="6" width="188" height="120" fill="url(#${h}l)"/></g>
  <rect x="11" y="11" width="178" height="278" rx="12" fill="none" stroke="${gold ? '#ffe9a6' : '#ffffff'}" stroke-width=".9" opacity=".42"/>
  ${gold ? `<rect x="3" y="3" width="194" height="294" rx="18" fill="none" stroke="#fff6c8" stroke-width="1" opacity=".8"/>` : ''}
  </svg>`;
}
// ---------- Vollbild-Szenen: jede Zahl gibt es in 4 Landschaften (k = Kopie 0..3) ----------
const SCENES = [
  { name: 'Sternennacht', sky: ['#141a4a', '#3a2f86', '#7a5ac0'], far: '#5a4aa8', near: '#2a2266', glow: '#b9a3ff' },
  { name: 'Abendrot', sky: ['#4a2f8a', '#d47ab0', '#ffc89a'], far: '#a0609a', near: '#5a3a6a', glow: '#ffd27a' },
  { name: 'Mondsee', sky: ['#10245a', '#2f5aa8', '#7ab0e0'], far: '#3a5a9a', near: '#1a2f66', glow: '#cfe9ff' },
  { name: 'Rosa Morgen', sky: ['#6a5ac8', '#e8a0d0', '#ffe0c8'], far: '#b48ad8', near: '#8a6ab8', glow: '#fff0c8' },
];
function sceneArt(k, seed) {
  const S = SCENES[k], r = brng2(seed * 31 + k * 7 + 3);
  const ridge = (base, amp, n, fill, op = 1) => { let d = `M0 ${base}`; for (let x = 0; x <= 200; x += 200 / n) d += ` L${x.toFixed(0)} ${(base - amp * (.3 + .7 * r())).toFixed(1)}`; return `<path d="${d} L200 300 L0 300Z" fill="${fill}" opacity="${op}"/>`; };
  let o = '';
  if (k === 0) o += Array.from({ length: 34 }, () => `<circle cx="${(r() * 190 + 5).toFixed(0)}" cy="${(r() * 200 + 8).toFixed(0)}" r="${(r() * r() * 1.6 + .35).toFixed(2)}" fill="#fff" opacity="${(r() * .6 + .35).toFixed(2)}"/>`).join('')
    + ridge(236, 34, 7, S.far, .9) + ridge(258, 16, 9, S.near) + Array.from({ length: 10 }, () => `<circle cx="${(r() * 190 + 5).toFixed(0)}" cy="${(262 + r() * 30).toFixed(0)}" r="1.6" fill="${['#ffe7a0', '#ff9ecf', '#9fe3ff'][r() * 3 | 0]}" opacity=".9"/>`).join('');
  if (k === 1) { o += `<circle cx="${(60 + r() * 80).toFixed(0)}" cy="226" r="40" fill="#ffe0a0" opacity=".55"/>` + ridge(240, 26, 6, S.far, .85);
    o += `<path d="M0 258 Q60 248 120 256 T200 252 V300 H0Z" fill="${S.near}"/>`;
    const ax = (r(), 26); // Baum immer links unten, weg von der Eckzahl o += `<path d="M${ax} 262 l2 -26 M${ax + 1} 246 l14 -10" stroke="#3a2450" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="${ax + 6}" cy="234" rx="22" ry="5" fill="#3a2450"/><ellipse cx="${ax + 10}" cy="230" rx="14" ry="4" fill="#3a2450"/>`;
    o += Array.from({ length: 16 }, () => { const x = r() * 200; return `<path d="M${x.toFixed(0)} 300 q2 -14 ${(r() * 6 - 3).toFixed(1)} -${(14 + r() * 14).toFixed(0)}" stroke="#ffc07a" stroke-width="1.2" fill="none" opacity=".55"/>`; }).join(''); }
  if (k === 2) { o += Array.from({ length: 20 }, () => `<circle cx="${(r() * 190 + 5).toFixed(0)}" cy="${(r() * 150 + 8).toFixed(0)}" r="${(r() * 1.2 + .3).toFixed(2)}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`).join('');
    o += ridge(232, 30, 6, S.far, .9) + `<rect y="246" width="200" height="54" fill="#1a3a78"/><rect y="246" width="200" height="3" fill="#cfe9ff" opacity=".35"/>`;
    o += Array.from({ length: 7 }, (_, i) => `<rect x="${(70 + r() * 50).toFixed(0)}" y="${252 + i * 6}" width="${(30 - i * 3).toFixed(0)}" height="1.6" rx=".8" fill="#e6f4ff" opacity="${(.55 - i * .06).toFixed(2)}"/>`).join('');
    o += `<path d="M8 300 q2 -20 0 -34 M14 300 q3 -16 6 -28 M190 300 q-2 -18 -4 -30" stroke="#0f1f4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
  if (k === 3) { o += cloud(40 + r() * 30, 84 + r() * 30, .45, '#fff', .55) + cloud(150 + r() * 20, 50 + r() * 30, .35, '#fff', .45);
    o += ridge(228, 44, 5, S.far, .9);
    o += `<path d="M0 254 Q50 240 100 250 T200 246 V300 H0Z" fill="#9fd8b0"/><path d="M0 270 Q60 260 120 268 T200 264 V300 H0Z" fill="#86c99a"/>`;
    o += Array.from({ length: 22 }, () => `<circle cx="${(r() * 196 + 2).toFixed(0)}" cy="${(258 + r() * 38).toFixed(0)}" r="${(1 + r() * 1.4).toFixed(1)}" fill="${['#ff9ecf', '#fff', '#ffe27a', '#c9a7ff'][r() * 4 | 0]}"/>`).join(''); }
  // Eckfelder der Zahlen (oben links, unten rechts) von kleinen Punkten und Halmen freihalten
  const busy = (x, y) => (x < 72 && y < 66) || (x > 128 && y > 234);
  o = o.replace(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"[^>]*\/>/g, (m, x, y, rr) => +rr < 3 && busy(+x, +y) ? '' : m)
    .replace(/<path d="M([\d.]+) 300 q[^"]*"[^>]*\/>/g, (m, x) => +x > 124 ? '' : m);
  return o;
}
function brng2(s) { s = s >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
// Zahl oben links und gespiegelt unten rechts (wie bei echten Spielkarten)
const corners = (v, col) => { const c = corner(v, col); return c + `<g transform="rotate(180 100 150)">${c}</g>`; };
const skyDots = seed => { let s = seed * 9301 + 49297, o = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 26; i++) o += `<circle cx="${(r() * 190 + 5).toFixed(0)}" cy="${(r() * 200 + 10).toFixed(0)}" r="${(r() * 1.4 + .4).toFixed(1)}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`; return o; };
const corner = (v, col = '#fff') => { const t = v < 0 ? '−' + (-v) : String(v); const fs = t.length > 1 ? 40 : 46;
  const ul = v === 6 || v === 9 ? `<rect x="17" y="56" width="25" height="4.5" rx="2.2" fill="${col}" stroke="#2b1f5c" stroke-width="2.5" paint-order="stroke"/>` : ''; // 6 und 9 unterscheidbar
  return `<text x="16" y="50" font-family="Fredoka" font-weight="700" font-size="${fs}" fill="${col}" stroke="#2b1f5c" stroke-width="5" paint-order="stroke" letter-spacing="-1">${t}</text>${ul}`; };

// Symbol oben rechts auf Aktionskarten, damit man die Aktion ohne Englisch versteht: Auge = ansehen, Auge mit Pfeil = beim anderen ansehen, Pfeile = tauschen
const EYE = '<path d="M-11 0 Q0 -9.5 11 0 Q0 9.5 -11 0Z" fill="#fff"/><circle r="4.4" fill="#1d1648"/><circle cx="1.4" cy="-1.4" r="1.4" fill="#fff"/>';
function actIcon(ic, col) {
  const inner = ic === 'eye' ? EYE
    : ic === 'sneak' ? `<g transform="translate(-3 0) scale(.85)">${EYE}</g><path d="M8 -6 L14 0 L8 6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : '<path d="M-9 -3 A9 9 0 0 1 8 -5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M4 -9 L9 -4.5 L3 -1.5" fill="#fff"/><path d="M9 3 A9 9 0 0 1 -8 5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-4 9 L-9 4.5 L-3 1.5" fill="#fff"/>';
  return `<g transform="translate(170 32)"><circle r="17" fill="${col}" stroke="#1d1648" stroke-width="3"/><g transform="scale(1.05)" stroke-width="0">${inner}</g></g>`;
}
// Kartenstil (Auswahl 16.12.2026): A Gravur hell, B Gravur Nacht, C Savanne; Rückseiten R1–R4 wechseln jede Nacht
let cardStyle = 'A';
export function setCardStyle(st) { if (STYLES.includes(st) && st !== cardStyle) { cardStyle = st; cache.clear(); } }
export const getCardStyle = () => cardStyle;
export function setSkin(s) { if (s?.face !== skin?.face || !s !== !skin) { skin = s; cache.clear(); } }
// Lionstar Plus: exklusive Decks (Seide, Nachtfolie, Art déco, Abendhimmel) und Signatur-Rückseite mit eigenen Initialen
let plusDeck = null, signBack = '';
export function setPlusDeck(d, sign = '') { d = STYLES3[d] ? d : null; sign = String(sign || '').toUpperCase().replace(/[^A-ZÄÖÜ]/g, '').slice(0, 3); if (d !== plusDeck || sign !== signBack) { plusDeck = d; signBack = sign; cache.clear(); } }
export function face(v, k = 0) {
  if (plusDeck) return STYLES3[plusDeck](v, k);
  if (STYLES.includes(cardStyle)) return faceStyled(cardStyle, v, k);
  return faceClassic(v, k);
}
function faceClassic(v, k = 0) {
  const i = INFO[v] || INFO[12], S = SCENES[k % 4];
  const isAct = i.t === 'act';
  let label;
  if (isAct) {
    const q = U();
    label = `<defs><path id="${q}" d="M34 240 Q100 212 166 240"/></defs>
      <text font-family="Fredoka" font-weight="700" font-size="${i.a.length > 7 ? 18 : 24}" fill="${i.c}" stroke="#1d1648" stroke-width="5" paint-order="stroke" letter-spacing="1"><textPath href="#${q}" startOffset="50%" text-anchor="middle">${i.a}!</textPath></text>`; // kein Symbol in der Ecke: nur die Zahlen oben links und unten rechts
  } else {
    // Name auf einem kleinen Band
    label = `<path d="M54 226 h92 l-6 8 l6 8 h-92 l6 -8Z" fill="#fff" opacity=".88"/><text x="100" y="238" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="12" fill="#3d2a5c">${i.n}</text>`;
  }
  // weiches Leuchten hinter dem Motiv, damit es sich von der Landschaft abhebt
  const q2 = U();
  const halo = `<defs><radialGradient id="${q2}"><stop offset="0" stop-color="${v === 0 ? '#ffd6f0' : S.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${S.glow}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="148" r="${v === 0 ? 96 : 84}" fill="url(#${q2})"/>`;
  const numCol = isAct ? i.c : v === 0 ? '#ffe27a' : v <= 2 ? '#eef1ff' : '#fff';
  return frame(S.sky, `<g class="sc">${sceneArt(k % 4, v + 1)}</g>` + halo + `<g class="mo">${motif(i.mk)}</g><g class="lb">${label}</g><g class="cn">${corners(v, numCol)}</g>`,
    { gold: v === 0, silver: v === 1 || v === 2, edge: isAct ? i.c : null });
}

export function magic(key) {
  if (plusDeck) return STYLES3[plusDeck](0, 0, key);
  if (STYLES.includes(cardStyle)) return magicStyled(cardStyle, key);
  const i = MAGIC[key];
  const m = {
    wunschruf: `${shoot(150, 110, 110, 30, 12)}<text x="96" y="186" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#fff" opacity=".9">?</text>`,
    brueller: `${lionHead(100, 140, 1, 'roar', ['#ff7a3c', '#ffc05c'])}<path d="M28 120 q-10 20 0 40 M16 110 q-14 30 0 60 M172 120 q10 20 0 40 M184 110 q14 30 0 60" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`,
    finsternis: `<circle cx="100" cy="140" r="56" fill="#ffe27a" opacity=".9"/><circle cx="114" cy="132" r="54" fill="#1d1648"/><circle cx="100" cy="140" r="60" fill="none" stroke="#ffb3e0" stroke-width="2" opacity=".6"/>`,
    komet: `<g fill="none" stroke="#ffe9a6" stroke-width="7" stroke-linecap="round"><path d="M60 110 A50 50 0 0 1 150 120"/><path d="M140 175 A50 50 0 0 1 50 165"/></g><path d="M150 120 l-16 -2 l12 -12Z M50 165 l16 2 l-12 12Z" fill="#ffe9a6"/>${star(100, 142, 18, '#fff')}`,
    pranke: `${paw(100, 146, 2.2, '#ffb36b')}${twinkle(56, 96, 7)}${twinkle(150, 200, 6, '#ffe9a6')}`,
  }[key];
  const k = U();
  return frame(['#1d1648', '#3a2a7a', '#b05aa8'], skyDots(key.length) + m +
    `<defs><path id="${k}" d="M28 246 Q100 216 172 246"/></defs><text font-family="Fredoka" font-weight="700" font-size="22" fill="#fff" stroke="#1d1648" stroke-width="5" paint-order="stroke"><textPath href="#${k}" startOffset="50%" text-anchor="middle">${i.n}</textPath></text>`, { holo: true });
}

// ---------- Rückseiten: hell = Opal (königlich) / Sternschnuppen-Regen, dunkel = Sternbild Löwe / Polarlicht ----------
// Punktsymmetrisch wie echte Spielkarten, Perlmuttrahmen mit Goldkante, detailreiche Medaillons ohne Gesicht.
function brng(s) { return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const twinkle4 = (x, y, s, c, o = 1) => `<path d="M${x} ${y - s} Q${x + s * .16} ${y - s * .16} ${x + s} ${y} Q${x + s * .16} ${y + s * .16} ${x} ${y + s} Q${x - s * .16} ${y + s * .16} ${x - s} ${y} Q${x - s * .16} ${y - s * .16} ${x} ${y - s}Z" fill="${c}" opacity="${o}"/>`;
const rot180 = g => `${g}<g transform="rotate(180 100 150)">${g}</g>`;
const starfield = (r, n, y0, y1, col = '#fff') => Array.from({ length: n }, () => `<circle cx="${(8 + r() * 184).toFixed(1)}" cy="${(y0 + r() * (y1 - y0)).toFixed(1)}" r="${(.35 + r() * r() * 1.5).toFixed(2)}" fill="${col}" opacity="${(.35 + r() * .65).toFixed(2)}"/>`).join('');
// Goldene Eck-Ornamente (Ranke mit Punkt) für alle vier Ecken
const cornerOrn = (col) => { const one = `<path d="M18 40 Q18 18 40 18 M24 46 Q24 24 46 24" stroke="${col}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M40 18 q6 -3 9 2 q-5 3 -9 -2Z M18 40 q-3 6 2 9 q3 -5 -2 -9Z" fill="${col}"/><circle cx="26" cy="26" r="2.2" fill="${col}"/>`;
  return one + `<g transform="translate(200 0) scale(-1 1)">${one}</g><g transform="translate(0 300) scale(1 -1)">${one}</g><g transform="translate(200 300) scale(-1 -1)">${one}</g>`; };
const LEO_P = [[46, 118], [62, 96], [82, 102], [92, 80], [80, 58], [62, 54], [100, 126], [140, 118], [160, 140], [150, 96]];
const LEO_L = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [7, 9], [9, 3]];
function backFrame(g, inner, gold = '#e8c46a') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="${g}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset=".45" stop-color="#f3e6ff"/><stop offset=".7" stop-color="#e6f6ff"/><stop offset="1" stop-color="#fff3dc"/></linearGradient>
  <clipPath id="${g}c"><rect x="7" y="7" width="186" height="286" rx="14"/></clipPath></defs>
  <rect width="200" height="300" rx="20" fill="url(#${g}f)"/><g clip-path="url(#${g}c)">${inner}</g>
  <rect x="7" y="7" width="186" height="286" rx="14" fill="none" stroke="${gold}" stroke-width="1.6"/>
  <rect x="12.5" y="12.5" width="175" height="275" rx="10" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>${cornerOrn(gold)}</svg>`;
}
export const BACKS = ['opal', 'rain', 'leo', 'aurora'];
export function back(style = 0) {
  if (skin && !signBack) return skin.back(style, lionCrest('bc' + style));
  if (signBack) return backNew(0, lionCrest('bs' + style), signBack);
  // R1–R4 und (Runde 3) R5 Monogramm, R6 Sternenkompass, R7 Seidenstreifen: wechseln jede Nacht
  const k = style % 7;
  return k < 4 ? backR(k, lionCrest('bc' + style)) : backNew(k - 4, lionCrest('bc' + style));
}
export function backClassic(style = 0) {
  const g = U(), r = brng(17 + style * 101);
  if (style === 0) { // Opal, königlich: schillernde Facetten, goldenes Krönchen-Medaillon
    const cols = ['#ffb3d9', '#c9b6ff', '#a8e0ff', '#a8f0d4', '#ffe3a0', '#f0c2ff', '#ffc8a8'];
    let tri = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const X = x * 26 - 20, Y = y * 30 + 4, o = (y % 2) * 13, c1 = cols[r() * 7 | 0], c2 = cols[r() * 7 | 0];
      tri += `<path d="M${X + o} ${Y} L${X + o + 26} ${Y} L${X + o + 13} ${Y + 30}Z" fill="${c1}" opacity="${(.5 + r() * .5).toFixed(2)}"/><path d="M${X + o + 13} ${Y + 30} L${X + o + 26} ${Y} L${X + o + 39} ${Y + 30}Z" fill="${c2}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; }
    const spark = Array.from({ length: 7 }, () => twinkle4(20 + r() * 160, 18 + r() * 120, 2 + r() * 3.5, '#fff', .9)).join('');
    const jewels = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(100 + 50 * Math.cos(a)).toFixed(1)}" cy="${(150 + 50 * Math.sin(a)).toFixed(1)}" r="${i % 3 ? 2.2 : 3.4}" fill="${i % 3 ? '#fff' : ['#ff9ecf', '#9fd2ff', '#b9a3ff', '#8fe3c0'][i / 3]}" stroke="#d9a74a" stroke-width=".8"/>`; }).join('');
    return backFrame(g, `<defs><linearGradient id="${g}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0f0"/><stop offset=".5" stop-color="#d9ecff"/><stop offset="1" stop-color="#fff2c8"/></linearGradient>
      <linearGradient id="${g}h" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8a6fd0" stop-opacity=".2"/></linearGradient>
      <linearGradient id="${g}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e0a94a"/><stop offset="1" stop-color="#fff1b8"/></linearGradient>
      <radialGradient id="${g}m" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f6eeff"/><stop offset="1" stop-color="#e2d4ff"/></radialGradient><clipPath id="${g}t"><rect width="200" height="150"/></clipPath></defs>
      <rect width="200" height="300" fill="url(#${g}s)"/>${rot180(`<g clip-path="url(#${g}t)">${tri}</g>${spark}`)}<rect width="200" height="300" fill="url(#${g}h)"/>
      <path d="M100 74 L170 150 L100 226 L30 150Z" fill="none" stroke="url(#${g}g)" stroke-width="2.2"/><path d="M100 84 L160 150 L100 216 L40 150Z" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 3"/>
      <circle cx="100" cy="150" r="56" fill="url(#${g}m)" stroke="url(#${g}g)" stroke-width="4"/>${jewels}
      <circle cx="100" cy="150" r="40" fill="none" stroke="#c9b6ff" stroke-width="1" stroke-dasharray="1 3"/>
      <path d="M100 118 L107 140 L130 150 L107 160 L100 182 L93 160 L70 150 L93 140Z" fill="url(#${g}g)" stroke="#b98a2e" stroke-width=".8"/>
      <path d="M100 128 L104 146 L120 150 L104 154 L100 172 L96 154 L80 150 L96 146Z" fill="#fffaf0"/>
      <path d="M80 102 L84 86 L92 96 L100 80 L108 96 L116 86 L120 102Z" fill="url(#${g}g)" stroke="#b98a2e" stroke-width=".8"/><circle cx="100" cy="80" r="2.6" fill="#ff9ecf"/><circle cx="84" cy="86" r="2" fill="#9fd2ff"/><circle cx="116" cy="86" r="2" fill="#9fd2ff"/>
      <g transform="rotate(180 100 150)"><path d="M80 102 L84 86 L92 96 L100 80 L108 96 L116 86 L120 102Z" fill="url(#${g}g)" stroke="#b98a2e" stroke-width=".8"/><circle cx="100" cy="80" r="2.6" fill="#ff9ecf"/></g>
      ${twinkle4(100, 150, 6, '#fff')}`);
  }
  if (style === 1) { // Sternschnuppen-Regen: Lavendel-Rosa, viele Schnuppen mit Schweif, großer Stern im Goldring
    let sh = '';
    for (let i = 0; i < 15; i++) { const x = 30 + r() * 170, y = 10 + r() * 125, L = 22 + r() * 34, w = 1.2 + r() * 1.8;
      sh += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(-L).toFixed(1)} ${(-L * .55).toFixed(1)}" stroke="url(#${g}t)" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>${twinkle4(x, y, 2.2 + w * 1.3, '#fff')}`; }
    const ring = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return twinkle4(100 + 58 * Math.cos(a), 150 + 58 * Math.sin(a), i % 2 ? 2.4 : 4, i % 2 ? '#fff' : '#ffe7a0'); }).join('');
    return backFrame(g, `<defs><linearGradient id="${g}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9b8ff"/><stop offset=".5" stop-color="#f3c8ef"/><stop offset="1" stop-color="#ffd8c4"/></linearGradient>
      <linearGradient id="${g}t" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffe7f6" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="${g}g"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="#ffe0f2" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${g}o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e0a94a"/><stop offset="1" stop-color="#fff1b8"/></linearGradient></defs>
      <rect width="200" height="300" fill="url(#${g}s)"/>${rot180(sh + starfield(r, 30, 14, 146))}<circle cx="100" cy="150" r="76" fill="url(#${g}g)"/>
      ${['#ff9ab0', '#ffc28a', '#ffe98a', '#a8e6a0', '#9fd2ff', '#b7a3ff'].map((c, i) => `<circle cx="100" cy="150" r="${50 - i * 2.2}" fill="none" stroke="${c}" stroke-width="2.2" opacity=".85"/>`).join('')}
      <circle cx="100" cy="150" r="58" fill="none" stroke="url(#${g}o)" stroke-width="2.5"/>${ring}
      <circle cx="100" cy="150" r="36" fill="#fffaf4" opacity=".9"/>
      <path d="M100 106 L109 141 L144 150 L109 159 L100 194 L91 159 L56 150 L91 141Z" fill="url(#${g}o)"/><path d="M100 120 L105 145 L130 150 L105 155 L100 180 L95 155 L70 150 L95 145Z" fill="#fff"/>${twinkle4(100, 150, 5, '#ffe7a0')}`);
  }
  if (style === 2) { // Sternbild Löwe: Nachthimmel, Milchstraße, goldener Tierkreisring, leuchtende Sterne
    const ticks = Array.from({ length: 72 }, (_, i) => { const a = i * Math.PI / 36, l = i % 6 ? 3 : 7; return `<line x1="${(100 + 84 * Math.cos(a)).toFixed(1)}" y1="${(150 + 84 * Math.sin(a)).toFixed(1)}" x2="${(100 + (84 - l) * Math.cos(a)).toFixed(1)}" y2="${(150 + (84 - l) * Math.sin(a)).toFixed(1)}"/>`; }).join('');
    const P = LEO_P.map(([x, y]) => [x, y + 42]);
    return backFrame(g, `<defs><radialGradient id="${g}s" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#3f2f9a"/><stop offset=".6" stop-color="#211a66"/><stop offset="1" stop-color="#120e3c"/></radialGradient>
      <linearGradient id="${g}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a3ff" stop-opacity="0"/><stop offset=".5" stop-color="#e6d8ff" stop-opacity=".16"/><stop offset="1" stop-color="#ffb3d9" stop-opacity="0"/></linearGradient>
      <radialGradient id="${g}st"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff2c4"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient></defs>
      <rect width="200" height="300" fill="url(#${g}s)"/><path d="M-20 260 Q60 170 120 120 T230 20 L230 60 Q150 120 110 170 T-20 300Z" fill="url(#${g}w)"/>
      ${starfield(r, 120, 10, 290)}${starfield(r, 18, 10, 290, '#ffe7a0')}
      <g stroke="#e8c46a" stroke-width=".8" opacity=".75">${ticks}</g><circle cx="100" cy="150" r="84" fill="none" stroke="#e8c46a" stroke-width="1.2" opacity=".8"/><circle cx="100" cy="150" r="78" fill="none" stroke="#e8c46a" stroke-width=".6" stroke-dasharray="1 3" opacity=".7"/>
      <g stroke="#ffe7a0" stroke-width="1.3" opacity=".85" stroke-linecap="round">${LEO_L.map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')}</g>
      ${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 2 ? 9 : i === 8 ? 7 : 5}" fill="url(#${g}st)"/>${twinkle4(x, y, i === 2 ? 6 : 3.6, '#fff')}`).join('')}
      ${twinkle4(30, 40, 4, '#ffe7a0')}${twinkle4(170, 262, 4, '#ffe7a0')}${twinkle4(168, 44, 2.6, '#fff')}${twinkle4(32, 258, 2.6, '#fff')}`, '#e8c46a');
  }
  // style 3: Polarlicht über gespiegelten Bergen, Sterne, Lichtvorhänge in Mint, Rosa und Violett
  const curtain = (x0, col, h, o) => { let d = ''; for (let i = 0; i < 14; i++) { const x = x0 + i * 6 + Math.sin(i * .9 + x0) * 6, y = 22 + Math.sin(i * .6 + x0 * .1) * 12; d += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="5" height="${(h * (.6 + r() * .4)).toFixed(1)}" rx="2.5" fill="url(#${col})" opacity="${(o * (.5 + r() * .5)).toFixed(2)}"/>`; } return d; };
  const mt = (base, h, n, fill, snow) => { const pts = []; let d = `M-6 ${base}`; for (let i = 0; i <= n; i++) { const x = -6 + i * 212 / n, y = base - h * (.35 + .65 * r()); pts.push([x, y]); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; } return `<path d="${d} L206 ${base}Z" fill="${fill}" stroke="${snow}" stroke-width=".9" stroke-linejoin="round"/>`; };
  return backFrame(g, `<defs><linearGradient id="${g}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141046"/><stop offset=".5" stop-color="#2f2a86"/><stop offset="1" stop-color="#141046"/></linearGradient>
    <linearGradient id="${g}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ff0c4" stop-opacity="0"/><stop offset=".3" stop-color="#8ff0c4"/><stop offset="1" stop-color="#8ff0c4" stop-opacity="0"/></linearGradient>
    <linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ecf" stop-opacity="0"/><stop offset=".4" stop-color="#ff9ecf"/><stop offset="1" stop-color="#ff9ecf" stop-opacity="0"/></linearGradient>
    <linearGradient id="${g}c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a3ff" stop-opacity="0"/><stop offset=".4" stop-color="#c9b6ff"/><stop offset="1" stop-color="#b9a3ff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${g}m"><stop offset="0" stop-color="#fffbe8"/><stop offset=".6" stop-color="#fff0c4"/><stop offset="1" stop-color="#e8c46a"/></radialGradient><clipPath id="${g}t"><rect width="200" height="150"/></clipPath></defs>
    <rect width="200" height="300" fill="url(#${g}s)"/>
    ${rot180(`<g clip-path="url(#${g}t)">${starfield(r, 45, 10, 140)}${curtain(-10, `${g}a`, 90, .55)}${curtain(70, `${g}b`, 70, .4)}${curtain(120, `${g}c2`, 85, .45)}${mt(150, 44, 9, '#4a3fa0', '#c9b6ff')}${mt(150, 24, 7, '#2a2472', '#8ff0c4')}</g>`)}
    <rect y="148" width="200" height="4" fill="#8ff0c4" opacity=".55"/>
    <circle cx="100" cy="150" r="30" fill="#1d1858" stroke="#8ff0c4" stroke-width="2"/><circle cx="100" cy="150" r="22" fill="url(#${g}m)"/><circle cx="108" cy="144" r="17" fill="#1d1858" opacity=".0"/>
    <circle cx="100" cy="150" r="36" fill="none" stroke="#ff9ecf" stroke-width=".8" stroke-dasharray="2 4"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return twinkle4(100 + 44 * Math.cos(a), 150 + 44 * Math.sin(a), i % 2 ? 2.4 : 4, i % 2 ? '#fff' : '#8ff0c4'); }).join('')}`, '#9fe8d0');
}

// Karte als Inline-SVG (damit die Schrift der Seite greift). Jede Einfügung bekommt eigene IDs.
const cache = new Map();
let inst = 0, backStyle = 0;
// Rückseite: hell 0/1, dunkel 2/3, wechselt jede Runde
export function setBackStyle(i) { backStyle = i; }
export function cardMarkup(c) {
  const key = !c || (c.v === undefined && !c.m) ? 'b' + backStyle : (c.m ? 'm' + c.m : 'v' + c.v + '_' + ((c.k ?? 0) % 4)) + (plusDeck || cardStyle);
  let t = cache.get(key);
  // Rückseiten (ohne Schrift, ~250 Elemente) als zwischengespeichertes Bild: deutlich weniger DOM und flüssigere Flüge
  if (key[0] === 'b') {
    if (!t) { t = `<img class="art" alt="" aria-hidden="true" draggable="false" decoding="async" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(back(backStyle))}">`; cache.set(key, t); }
    return t;
  }
  if (!t) { t = key[0] === 'b' ? back(backStyle) : c.m ? magic(c.m) : face(c.v, (c.k ?? 0) % 4); if (skin?.face) t = skin.face(t); cache.set(key, t); }
  const n = (inst++).toString(36);
  return t.replace('<svg ', '<svg class="art" aria-hidden="true" ').replace(/(id="|url\(#|href="#)(q[0-9a-z]+)/g, (m, a, id) => a + id + '_' + n);
}
export const cardName = c => c?.m ? MAGIC[c.m]?.n : INFO[c?.v]?.n;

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
