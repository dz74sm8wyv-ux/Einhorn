// Lionstar – eigenes Kartendeck (SVG): Werte 0 … 12, Rückseite mit Sternbild Löwe, Zauberkarten für Advanced.
// Sprachneutral: auf den Karten stehen nur Zahl, Motiv und ein englisches Wort. Die 0 (Lionstar) ist die beste Karte.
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

// Niedlicher Löwenkopf, frontal. mood: happy | sleep | wink | roar ; s = Skalierung
export function lionHead(cx, cy, s = 1, mood = 'happy', mane = ['#ff9a3c', '#ffb85c']) {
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
    case 'fire': return `<circle cx="100" cy="170" r="70" fill="#ffb36b" opacity=".18"/>
      <path d="M100 116 Q126 150 116 178 Q112 196 100 198 Q86 196 82 180 Q74 154 100 116Z" fill="#ff8a5c"/><path d="M100 146 Q114 166 108 184 Q104 192 100 192 Q94 192 92 184 Q88 168 100 146Z" fill="#ffe27a"/>
      <path d="M58 204 L142 186 M58 186 L142 204" stroke="#8a5a4a" stroke-width="11" stroke-linecap="round"/>${twinkle(60, 100, 5, '#ffe9a6')}${twinkle(146, 120, 4)}${star(132, 82, 4, '#ffe9a6')}`;
    case 'grass': return `${lionHead(100, 150, .9, 'happy', ['#e98a3c', '#ffc35c'])}
      <path d="M20 236 Q30 170 40 236 Q48 160 58 236 Q66 176 76 236 Q86 150 96 236 Q104 172 114 236 Q124 156 134 236 Q142 178 152 236 Q162 160 172 236 Q180 182 190 236 V300 H10Z" fill="#5b8a6a"/>
      <path d="M10 250 Q26 160 34 250 Q46 178 60 250 Q74 164 88 250 Q100 186 112 250 Q126 166 140 250 Q152 184 166 250 Q178 170 192 250 V300 H10Z" fill="#3f6e57"/>${twinkle(46, 88, 6)}${twinkle(160, 90, 5, '#ffe9a6')}`;
    case 'leap': return `${shoot(170, 96, 90, 200, 6, '#ffcf9a')}${shoot(168, 140, 70, 195, 4, '#ffcf9a')}<g transform="rotate(-14 96 140)">${lionHead(96, 140, 1, 'roar', ['#ff7a3c', '#ffc05c'])}</g>
      ${paw(52, 206, .8, '#ffcf9a')}${paw(140, 210, .8, '#ffcf9a')}${twinkle(40, 80, 6)}`;
    case 'lionstar': return `${shoot(150, 70, 120, 28, 10)}${shoot(60, 205, 50, 28, 5)}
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
    case 'moon': return `<circle cx="100" cy="135" r="60" fill="#cfe9ff" opacity=".18"/>${crescent(100, 135, 50, '#dff1ff')}<path d="M70 180 L40 250 L160 250 L130 180Z" fill="#dff1ff" opacity=".18"/>${eyes(78, 78, 140, 4)}`;
    case 'lantern': return `<path d="M100 80 v18" stroke="#ffe9c6" stroke-width="4"/><circle cx="100" cy="78" r="7" fill="none" stroke="#ffe9c6" stroke-width="4"/>
      <circle cx="100" cy="150" r="58" fill="#fff0b0" opacity=".25"/><path d="M72 100 H128 L136 112 V188 L128 198 H72 L64 188 V112Z" fill="#ffe9c6" opacity=".35" stroke="#fff4dc" stroke-width="5"/>${star(100, 150, 24, '#fff2a6')}`;
    case 'owl': return `<ellipse cx="100" cy="160" rx="44" ry="52" fill="#a98ae0"/><ellipse cx="100" cy="172" rx="28" ry="32" fill="#e8dcff"/>
      <path d="M62 118 L70 96 L84 112Z M138 118 L130 96 L116 112Z" fill="#a98ae0"/><circle cx="84" cy="140" r="15" fill="#fff"/><circle cx="116" cy="140" r="15" fill="#fff"/>${eyes(84, 116, 141, 7)}<path d="M96 152 L100 160 L104 152Z" fill="#ffb347"/>
      <path d="M50 214 H150" stroke="#8a6a5a" stroke-width="7" stroke-linecap="round"/>`;
    case 'wish': return `<path d="M64 214 L128 110" stroke="#fff4dc" stroke-width="9" stroke-linecap="round"/>${star(132, 104, 26, '#ffe27a')}
      ${twinkle(70, 110, 9, '#fff')}${twinkle(158, 160, 7, '#ffe9a6')}${twinkle(150, 70, 5)}${twinkle(90, 76, 6, '#ffe9a6')}`;
    case 'comet': return `${shoot(140, 120, 120, 35, 22, '#ffd1ea')}<circle cx="140" cy="120" r="18" fill="#fff6dc"/>${eyes(134, 146, 118, 3)}${star(56, 196, 4)}${star(150, 210, 5)}`;
    case 'scope': return `<g transform="rotate(-28 100 160)"><rect x="56" y="140" width="92" height="28" rx="12" fill="#b6a2ff"/><rect x="140" y="134" width="18" height="40" rx="7" fill="#8f7ce0"/><rect x="44" y="146" width="16" height="16" rx="5" fill="#8f7ce0"/></g>
      <path d="M96 172 L76 230 M104 172 L124 230 M100 172 V232" stroke="#6d5aa8" stroke-width="6" stroke-linecap="round"/>${star(160, 80, 10, '#ffe27a')}${twinkle(60, 90, 5)}`;
    case 'paw': return `${paw(100, 150, 2.3, '#ffcf9a')}${paw(100, 150, 2.3, 'none')}${shoot(160, 90, 60, 210, 5, '#ffcf9a')}${twinkle(50, 96, 6)}${twinkle(158, 212, 6, '#ffe9a6')}`;
    case 'storm': return `${cloud(100, 140, 1.5, '#9c8fc4')}<path d="M98 158 L84 190 H100 L90 222 L120 178 H104 L114 158Z" fill="#ffe27a"/>
      ${eyes(84, 116, 128, 4)}<path d="M76 118 l14 4 M124 118 l-14 4" stroke="#3d2a5c" stroke-width="3" stroke-linecap="round"/><path d="M92 144 Q100 138 108 144" stroke="#3d2a5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }
  return '';
}

function frame(bg, inner, { gold = false, holo = false } = {}) {
  const g = U(), f = U(), h = U();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".6" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></linearGradient>
  <linearGradient id="${f}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".3" stop-color="#ff9ecf"/><stop offset=".55" stop-color="#a7b8ff"/><stop offset=".8" stop-color="#9fe3c9"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
  <clipPath id="${h}"><rect x="6" y="6" width="188" height="288" rx="16"/></clipPath></defs>
  <rect width="200" height="300" rx="20" fill="${gold || holo ? `url(#${f})` : '#fffaf2'}"/>
  <rect x="6" y="6" width="188" height="288" rx="16" fill="url(#${g})"/>
  <g clip-path="url(#${h})">${inner}</g>
  </svg>`;
}
const skyDots = seed => { let s = seed * 9301 + 49297, o = ''; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 26; i++) o += `<circle cx="${(r() * 190 + 5).toFixed(0)}" cy="${(r() * 200 + 10).toFixed(0)}" r="${(r() * 1.4 + .4).toFixed(1)}" fill="#fff" opacity="${(r() * .6 + .3).toFixed(2)}"/>`; return o; };
const corner = (v, col = '#fff') => { const t = v < 0 ? '−' + (-v) : String(v); const fs = t.length > 1 ? 40 : 46;
  return `<text x="16" y="50" font-family="Fredoka" font-weight="700" font-size="${fs}" fill="${col}" stroke="#2b1f5c" stroke-width="5" paint-order="stroke" letter-spacing="-1">${t}</text>`; };

// Symbol oben rechts auf Aktionskarten, damit man die Aktion ohne Englisch versteht: Auge = ansehen, Auge mit Pfeil = beim anderen ansehen, Pfeile = tauschen
const EYE = '<path d="M-11 0 Q0 -9.5 11 0 Q0 9.5 -11 0Z" fill="#fff"/><circle r="4.4" fill="#1d1648"/><circle cx="1.4" cy="-1.4" r="1.4" fill="#fff"/>';
function actIcon(ic, col) {
  const inner = ic === 'eye' ? EYE
    : ic === 'sneak' ? `<g transform="translate(-3 0) scale(.85)">${EYE}</g><path d="M8 -6 L14 0 L8 6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    : '<path d="M-9 -3 A9 9 0 0 1 8 -5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M4 -9 L9 -4.5 L3 -1.5" fill="#fff"/><path d="M9 3 A9 9 0 0 1 -8 5" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-4 9 L-9 4.5 L-3 1.5" fill="#fff"/>';
  return `<g transform="translate(170 32)"><circle r="17" fill="${col}" stroke="#1d1648" stroke-width="3"/><g transform="scale(1.05)" stroke-width="0">${inner}</g></g>`;
}
export function face(v) {
  const i = INFO[v] || INFO[12], bg = BG[i.t];
  const hill = `<path d="M0 250 Q60 228 110 244 T200 236 V300 H0Z" fill="#2b1f5c" opacity=".35"/>`;
  let label = `<text x="100" y="270" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="13" fill="#fff" opacity=".92">${i.n}</text>`;
  if (i.t === 'act') {
    const k = U();
    label = `<defs><path id="${k}" d="M30 258 Q100 228 170 258"/></defs>
      <text font-family="Fredoka" font-weight="700" font-size="${i.a.length > 7 ? 18 : 24}" fill="${i.c}" stroke="#1d1648" stroke-width="5" paint-order="stroke" letter-spacing="1"><textPath href="#${k}" startOffset="50%" text-anchor="middle">${i.a}!</textPath></text>
` + actIcon(i.ic, i.c);
  }
  const glow = v === 0 ? `<circle cx="100" cy="150" r="90" fill="#ff9ecf" opacity=".18"/>` : '';
  return frame(bg, skyDots(v + 7) + glow + motif(i.mk) + hill + label + corner(v, i.t === 'act' ? i.c : v < 1 ? '#ffe27a' : '#fff'), { gold: v === 0 });
}

export function magic(key) {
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
    `<defs><path id="${k}" d="M28 246 Q100 216 172 246"/></defs><text font-family="Fredoka" font-weight="700" font-size="22" fill="#fff" stroke="#1d1648" stroke-width="5" paint-order="stroke"><textPath href="#${k}" startOffset="50%" text-anchor="middle">${i.n}</textPath></text>
    <text x="20" y="40" font-family="Fredoka" font-weight="700" font-size="22" fill="#ffe27a">✦</text>`, { holo: true });
}

export function back() {
  const g = U();
  // Sternbild Löwe (vereinfacht)
  const P = [[58, 92], [72, 78], [92, 80], [100, 98], [86, 112], [96, 150], [138, 166], [150, 206], [118, 210], [96, 150]];
  const lines = P.map((p, i) => i ? `L${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><radialGradient id="${g}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#4a3aa8"/><stop offset="1" stop-color="#17123f"/></radialGradient></defs>
  <rect width="200" height="300" rx="20" fill="#fffaf2"/><rect x="6" y="6" width="188" height="288" rx="16" fill="url(#${g})"/>
  <rect x="14" y="14" width="172" height="272" rx="12" fill="none" stroke="#ffe27a" stroke-width="1.5" opacity=".55"/>
  ${skyDots(3)}<circle cx="100" cy="150" r="78" fill="none" stroke="#ffe27a" stroke-width="1.2" opacity=".4"/>
  <path d="${lines}" stroke="#ffe9a6" stroke-width="1.8" fill="none" opacity=".75"/>${P.map(([x, y]) => star(x, y, 5.5, '#fff6c8')).join('')}
  ${shoot(170, 40, 50, 35, 4)}</svg>`;
}

// Karte als Inline-SVG (damit die Schrift der Seite greift). Jede Einfügung bekommt eigene IDs.
const cache = new Map();
let inst = 0;
export function cardMarkup(c) {
  const key = !c || (c.v === undefined && !c.m) ? 'b' : c.m ? 'm' + c.m : 'v' + c.v;
  let t = cache.get(key);
  if (!t) { t = key === 'b' ? back() : c.m ? magic(c.m) : face(c.v); cache.set(key, t); }
  const n = (inst++).toString(36);
  return t.replace('<svg ', '<svg class="art" aria-hidden="true" ').replace(/(id="|url\(#|href="#)(q[0-9a-z]+)/g, (m, a, id) => a + id + '_' + n);
}
export const cardName = c => c?.m ? MAGIC[c.m]?.n : INFO[c?.v]?.n;
