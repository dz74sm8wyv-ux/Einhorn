// Eigenes, original gestaltetes Kartendeck (SVG): 52 Einzelkarten, jede ein eigenes Bild.
// Vollflächige Traum-Illustration, große Eckzahl, bei Aktionskarten ein geschwungenes Aktionswort.
// Je niedriger der Wert, desto prächtiger; die 0 ist die Legendäre.

export const CARD_INFO = [
  { name: 'Regenbogen-Einhorn' }, { name: 'Mondfee' }, { name: 'Babydrache' }, { name: 'Wolkenschloss' },
  { name: 'Himmelswal' }, { name: 'Traumfalter' }, { name: 'Pilzhäuschen' }, { name: 'Sternen-Eule' },
  { name: 'Kristallkugel' }, { name: 'Detektiv-Fuchs' }, { name: 'Waschbär-Spion' }, { name: 'Brief-Kolibris' },
  { name: 'Zauberhut-Hase' }, { name: 'Grummelwolke' },
];
export const ACTION = v => (v === 7 || v === 8) ? 'peek' : (v === 9 || v === 10) ? 'spy' : (v === 11 || v === 12) ? 'swap' : null;
const ACTION_LABEL = { peek: 'BLICK', spy: 'SPION', swap: 'TAUSCH' };


let uid = 0;
const U = () => 'k' + (uid++).toString(36);

const sparkle = (x, y, r, fill = '#fff', op = 1) =>
  `<path d="M${x} ${y - r} Q${x + r * .18} ${y - r * .18} ${x + r} ${y} Q${x + r * .18} ${y + r * .18} ${x} ${y + r} Q${x - r * .18} ${y + r * .18} ${x - r} ${y} Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z" fill="${fill}" opacity="${op}"/>`;
const heart = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C-6 -4 -14 2 -8 8 L0 15 L8 8 C14 2 6 -4 0 4Z" fill="${fill}"/>`;
const eyes = (x1, x2, y, r = 4, ink = '#4b3a78') => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x1 + r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/><circle cx="${x2 + r * .35}" cy="${y - r * .4}" r="${r * .38}" fill="#fff"/>`;
const cheeks = (x1, x2, y, c = '#ffb3cf') => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="3.5" fill="${c}" opacity=".8"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="3.5" fill="${c}" opacity=".8"/>`;
const smile = (x, y, w = 6, ink = '#4b3a78') => `<path d="M${x - w} ${y} Q${x} ${y + w * .9} ${x + w} ${y}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const rainbowArc = (cx, cy, r, w = 7, op = 1) => ['#ffb3c7', '#ffcfa8', '#fff0a8', '#c4f0b8', '#b3e4f7', '#c3c3ff'].map((c, i) =>
  `<path d="M${cx - r + i * w} ${cy} A${r - i * w} ${r - i * w} 0 0 1 ${cx + r - i * w} ${cy}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${op}"/>`).join('');

// ---------- Motive (zentriert um 100/150) ----------
function motif(v, ink, night) {
  const W = night ? '#fdf8ff' : '#ffffff';
  switch (v) {
    case 0: { // Regenbogen-Einhorn
      const m = U();
      return `<defs><linearGradient id="${m}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ecf"/><stop offset=".33" stop-color="#ffd38a"/><stop offset=".66" stop-color="#9fe3c9"/><stop offset="1" stop-color="#a7b8ff"/></linearGradient></defs>
      ${rainbowArc(100, 175, 78, 8, .9)}
      <path d="M70 210 C60 170 70 130 100 112 C112 104 128 104 136 112 L150 128 C156 136 152 146 144 146 L128 144 C124 160 126 190 132 210Z" fill="${W}"/>
      <path d="M118 108 L134 54 L128 110Z" fill="#ffd98a" stroke="#f0b04f" stroke-width="2"/>
      <path d="M124 70 L131 66 M122 82 L130 78 M120 94 L128 90" stroke="#f0b04f" stroke-width="2"/>
      <path d="M108 104 C84 104 64 130 60 160 C58 178 62 196 68 210 C76 190 76 168 88 150 C96 138 104 124 116 116Z" fill="url(#${m})"/>
      <circle cx="96" cy="118" r="10" fill="#ff9ecf"/><circle cx="84" cy="138" r="10" fill="#ffd38a"/><circle cx="76" cy="160" r="9" fill="#9fe3c9"/><circle cx="72" cy="182" r="8" fill="#a7b8ff"/>
      <path d="M126 102 L120 92 L132 96Z" fill="${W}"/>
      <path d="M130 124 q5 -5 10 0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="142" cy="136" rx="5" ry="3" fill="#ffb3cf"/>
      <circle cx="146" cy="132" r="1.6" fill="${ink}"/>
      ${sparkle(58, 96, 9, '#fff6c2')}${sparkle(150, 84, 7, '#fff')}${sparkle(160, 176, 6, '#fff6c2')}${sparkle(44, 140, 5, '#fff')}`;
    }
    case 1: // Mondfee: schlafender Mond mit Feenflügeln
      return `<path d="M128 98 A56 56 0 1 0 128 206 A44 44 0 1 1 128 98Z" fill="#fff1a8" stroke="#f3d36b" stroke-width="2"/>
      <path d="M88 150 q6 5 12 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="86" cy="162" rx="6" ry="3.5" fill="#ffb3cf"/>${smile(96, 172, 5, ink)}
      <path d="M78 104 q-4 -8 -12 -6 M66 98 q-2 -8 4 -12" stroke="#fff" stroke-width="2" fill="none"/>
      <ellipse cx="146" cy="128" rx="18" ry="10" fill="#d9ccff" opacity=".85" transform="rotate(-30 146 128)"/>
      <ellipse cx="148" cy="148" rx="14" ry="8" fill="#c7e6ff" opacity=".85" transform="rotate(20 148 148)"/>
      <path d="M64 92 q-10 6 -6 16" stroke="#ffd1e8" stroke-width="3" fill="none"/>
      <circle cx="62" cy="90" r="5" fill="#ffd1e8"/>
      ${sparkle(150, 96, 7, '#fff6c2')}${sparkle(160, 186, 5, '#fff')}${sparkle(52, 196, 6, '#fff6c2')}${sparkle(140, 210, 4, '#fff')}`;
    case 2: // Babydrache
      return `<path d="M64 150 L44 124 L70 132Z M136 150 L156 124 L130 132Z" fill="#b9f0d2" stroke="#7fd3ad" stroke-width="2"/>
      <path d="M58 160 C40 140 44 118 62 124 C66 136 70 146 76 152Z" fill="#ffd1e8"/><path d="M142 160 C160 140 156 118 138 124 C134 136 130 146 124 152Z" fill="#ffd1e8"/>
      <ellipse cx="100" cy="176" rx="40" ry="38" fill="#b9f0d2"/><ellipse cx="100" cy="186" rx="24" ry="22" fill="#fff4c9"/>
      <circle cx="100" cy="126" r="34" fill="#b9f0d2"/>
      <path d="M82 96 L86 80 L92 94Z M118 96 L114 80 L108 94Z" fill="#fff1a8"/>
      ${eyes(88, 112, 124, 5, ink)}${cheeks(80, 120, 136)}${smile(100, 138, 6, ink)}
      <circle cx="94" cy="134" r="1.5" fill="${ink}"/><circle cx="106" cy="134" r="1.5" fill="${ink}"/>
      <path d="M138 196 q22 4 18 -16 q-2 10 -12 8" fill="#b9f0d2"/>
      <path d="M100 158 q-6 8 0 14 q6 -6 0 -14" fill="#ff9ecf" opacity=".7"/>
      ${sparkle(56, 92, 6, '#fff')}${sparkle(150, 100, 5, '#fff6c2')}`;
    case 3: // Wolkenschloss
      return `<rect x="72" y="118" width="56" height="64" rx="4" fill="#fff"/><rect x="60" y="100" width="20" height="82" rx="3" fill="#ffe4f2"/><rect x="120" y="100" width="20" height="82" rx="3" fill="#ffe4f2"/>
      <path d="M58 102 L70 72 L82 102Z M118 102 L130 72 L142 102Z" fill="#c3b4ff"/><path d="M86 120 L100 86 L114 120Z" fill="#ffb3d9"/>
      <path d="M70 72 v-12 l12 5 l-12 5 M130 72 v-12 l12 5 l-12 5 M100 86 v-14 l14 6 l-14 6" stroke="#b07bff" stroke-width="2" fill="#ffd76a"/>
      <path d="M92 182 v-18 a8 8 0 0 1 16 0 v18Z" fill="#c3b4ff"/><circle cx="70" cy="122" r="4" fill="#b3e4f7"/><circle cx="130" cy="122" r="4" fill="#b3e4f7"/>
      <rect x="82" y="132" width="8" height="10" rx="4" fill="#b3e4f7"/><rect x="110" y="132" width="8" height="10" rx="4" fill="#b3e4f7"/>
      <g fill="#fff"><ellipse cx="100" cy="190" rx="62" ry="16"/><ellipse cx="60" cy="184" rx="24" ry="14"/><ellipse cx="140" cy="184" rx="26" ry="15"/><ellipse cx="100" cy="200" rx="48" ry="12"/></g>
      ${sparkle(48, 90, 6, '#fff6c2')}${sparkle(156, 112, 5, '#fff')}`;
    case 4: // Himmelswal
      return `<path d="M42 160 C42 124 80 110 112 118 C140 124 156 144 158 160 C176 150 178 134 172 124 C186 134 186 158 168 170 C150 196 110 204 80 196 C56 190 42 178 42 160Z" fill="#a9d8ff"/>
      <path d="M50 170 C70 192 120 196 150 178 C130 186 90 188 60 176Z" fill="#e6f4ff"/>
      ${eyes(70, 92, 152, 4, ink)}${cheeks(64, 100, 164)}${smile(82, 166, 5, ink)}
      <path d="M98 114 q-6 -18 0 -26 M98 112 q8 -16 18 -18 M98 112 q-14 -12 -24 -10" stroke="#b3e4f7" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${sparkle(98, 80, 6, '#fff6c2')}${sparkle(120, 88, 5, '#fff')}${sparkle(72, 96, 4, '#fff')}
      <circle cx="116" cy="146" r="4" fill="#fff" opacity=".6"/><circle cx="130" cy="156" r="3" fill="#fff" opacity=".6"/>`;
    case 5: // Traumfalter
      return `<path d="M100 150 C70 100 30 104 40 140 C46 160 70 160 100 152Z" fill="#ffc2dc"/><path d="M100 150 C130 100 170 104 160 140 C154 160 130 160 100 152Z" fill="#c9b8ff"/>
      <path d="M100 154 C76 170 52 196 72 206 C88 212 96 186 100 160Z" fill="#ffe0a8"/><path d="M100 154 C124 170 148 196 128 206 C112 212 104 186 100 160Z" fill="#b8f0dc"/>
      <circle cx="66" cy="132" r="9" fill="#fff" opacity=".7"/><circle cx="134" cy="132" r="9" fill="#fff" opacity=".7"/><circle cx="80" cy="188" r="6" fill="#fff" opacity=".7"/><circle cx="120" cy="188" r="6" fill="#fff" opacity=".7"/>
      <rect x="95" y="128" width="10" height="70" rx="5" fill="#8f7ad6"/><circle cx="100" cy="124" r="9" fill="#8f7ad6"/>
      <path d="M96 116 q-8 -14 -16 -14 M104 116 q8 -14 16 -14" stroke="#8f7ad6" stroke-width="2.4" fill="none"/><circle cx="80" cy="102" r="3.5" fill="#ff9ecf"/><circle cx="120" cy="102" r="3.5" fill="#ff9ecf"/>
      <circle cx="97" cy="123" r="1.6" fill="#fff"/><circle cx="103" cy="123" r="1.6" fill="#fff"/>
      ${sparkle(150, 96, 5, '#fff')}${sparkle(50, 196, 5, '#fff6c2')}`;
    case 6: // Pilzhäuschen
      return `<path d="M40 140 C40 96 160 96 160 140 C160 150 40 150 40 140Z" fill="#ff8fa3"/>
      <circle cx="70" cy="122" r="9" fill="#fff"/><circle cx="104" cy="112" r="11" fill="#fff"/><circle cx="136" cy="126" r="8" fill="#fff"/>
      <path d="M68 146 C66 172 66 196 70 206 L130 206 C134 196 134 172 132 146Z" fill="#fff4e0"/>
      <path d="M90 206 v-24 a10 10 0 0 1 20 0 v24Z" fill="#c9a27a"/><circle cx="106" cy="194" r="1.8" fill="#fff4e0"/>
      <circle cx="80" cy="168" r="8" fill="#b3e4f7" stroke="#c9a27a" stroke-width="2"/><circle cx="120" cy="168" r="8" fill="#b3e4f7" stroke="#c9a27a" stroke-width="2"/>
      <path d="M40 208 q30 -8 60 0 q30 8 60 0" stroke="#9fdcc8" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${heart(150, 180, .7, '#ff9ecf')}<circle cx="52" cy="196" r="4" fill="#fff0a8"/><circle cx="58" cy="200" r="3" fill="#ffb3c7"/>`;
    case 7: // Sternen-Eule (Blick)
      return `<ellipse cx="100" cy="164" rx="46" ry="52" fill="#c9b8ff"/><ellipse cx="100" cy="180" rx="28" ry="30" fill="#f0eaff"/>
      <path d="M58 128 L66 102 L82 120Z M142 128 L134 102 L118 120Z" fill="#c9b8ff"/>
      <circle cx="80" cy="140" r="18" fill="#fff"/><circle cx="120" cy="140" r="18" fill="#fff"/>
      <circle cx="80" cy="140" r="10" fill="${ink}"/><circle cx="120" cy="140" r="10" fill="${ink}"/><circle cx="84" cy="136" r="4" fill="#fff"/><circle cx="124" cy="136" r="4" fill="#fff"/>
      ${sparkle(80, 140, 3, '#fff6c2')}${sparkle(120, 140, 3, '#fff6c2')}
      <path d="M94 154 L100 164 L106 154Z" fill="#ffc46b"/>
      <path d="M88 184 q4 4 8 0 M104 184 q4 4 8 0 M96 196 q4 4 8 0" stroke="#c9b8ff" stroke-width="2" fill="none"/>
      <path d="M54 172 q-12 10 -6 28 M146 172 q12 10 6 28" stroke="#b3a3f0" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M60 100 l-4 -10 l10 4Z" fill="#fff6c2"/>${sparkle(150, 96, 6, '#fff6c2')}${sparkle(48, 90, 5, '#fff')}`;
    case 8: // Kristallkugel (Blick)
      return `<path d="M70 198 L130 198 L122 214 L78 214Z" fill="#c9a6ff"/><rect x="74" y="190" width="52" height="10" rx="5" fill="#b38bff"/>
      <circle cx="100" cy="142" r="50" fill="#e8f4ff" stroke="#fff" stroke-width="3"/>
      <circle cx="100" cy="142" r="50" fill="#b8d8ff" opacity=".35"/>
      <path d="M72 142 Q100 116 128 142 Q100 168 72 142Z" fill="#fff" stroke="#8fb8ff" stroke-width="2.5"/>
      <circle cx="100" cy="142" r="11" fill="#8f7ad6"/><circle cx="100" cy="142" r="5" fill="${ink}"/><circle cx="104" cy="138" r="3" fill="#fff"/>
      <path d="M68 116 Q78 100 96 96" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
      ${sparkle(126, 112, 5, '#fff6c2')}${sparkle(80, 168, 4, '#fff')}${sparkle(152, 96, 6, '#fff')}${sparkle(46, 172, 5, '#fff6c2')}`;
    case 9: // Detektiv-Fuchs (Spion)
      return `<path d="M58 112 L70 74 L92 106Z M142 112 L130 74 L108 106Z" fill="#ffa65c"/><path d="M66 106 L72 86 L84 104Z M134 106 L128 86 L116 104Z" fill="#fff0e0"/>
      <path d="M56 116 C56 96 144 96 144 116 C150 150 124 182 100 186 C76 182 50 150 56 116Z" fill="#ffb877"/>
      <path d="M70 150 C80 170 92 180 100 182 C108 180 120 170 130 150 C120 158 110 160 100 160 C90 160 80 158 70 150Z" fill="#fff4e8"/>
      ${eyes(84, 116, 132, 4.5, ink)}${cheeks(76, 124, 146)}<ellipse cx="100" cy="152" rx="6" ry="4.5" fill="${ink}"/>
      <circle cx="140" cy="178" r="20" fill="#e6f6ff" stroke="#8b6bd6" stroke-width="6" opacity=".95"/><path d="M154 192 L172 212" stroke="#8b6bd6" stroke-width="8" stroke-linecap="round"/>
      <path d="M130 170 Q136 164 144 166" stroke="#fff" stroke-width="3" fill="none"/>
      ${sparkle(50, 186, 5, '#fff6c2')}`;
    case 10: // Waschbär-Spion
      return `<circle cx="64" cy="106" r="14" fill="#a9a6c4"/><circle cx="136" cy="106" r="14" fill="#a9a6c4"/><circle cx="64" cy="106" r="7" fill="#e7e3f5"/><circle cx="136" cy="106" r="7" fill="#e7e3f5"/>
      <ellipse cx="100" cy="146" rx="50" ry="44" fill="#c3c0da"/>
      <path d="M54 140 C70 124 90 132 100 140 C110 132 130 124 146 140 C140 156 124 158 100 150 C76 158 60 156 54 140Z" fill="#5d5880"/>
      ${eyes(82, 118, 142, 4.5, '#fff')}<circle cx="82" cy="142" r="2.2" fill="${ink}"/><circle cx="118" cy="142" r="2.2" fill="${ink}"/>
      <ellipse cx="100" cy="168" rx="20" ry="14" fill="#f1eff9"/><ellipse cx="100" cy="162" rx="6" ry="4" fill="${ink}"/>${smile(100, 172, 5, ink)}
      <path d="M58 104 Q100 70 142 104 Z" fill="#8b86b8"/><rect x="50" y="100" width="100" height="10" rx="5" fill="#6f6a9c"/><rect x="90" y="96" width="20" height="8" rx="3" fill="#ffd76a"/>
      ${sparkle(150, 190, 5, '#fff')}${sparkle(48, 186, 4, '#fff6c2')}`;
    case 11: // Brief-Kolibris (Tausch)
      return `<g transform="translate(70 124) rotate(-12)"><ellipse cx="0" cy="0" rx="22" ry="14" fill="#8fe3c9"/><path d="M-4 -6 C-16 -34 10 -32 6 -8Z" fill="#c4f0b8"/><circle cx="14" cy="-4" r="3" fill="${ink}"/><path d="M20 -2 L42 -6 L20 2Z" fill="#ffb36b"/><path d="M-20 2 L-34 12 L-22 -2Z" fill="#3fc8a8"/></g>
      <g transform="translate(132 182) rotate(168)"><ellipse cx="0" cy="0" rx="22" ry="14" fill="#ffb3d9"/><path d="M-4 -6 C-16 -34 10 -32 6 -8Z" fill="#ffd1e8"/><circle cx="14" cy="-4" r="3" fill="${ink}"/><path d="M20 -2 L42 -6 L20 2Z" fill="#ffb36b"/><path d="M-20 2 L-34 12 L-22 -2Z" fill="#ff8fc7"/></g>
      <rect x="108" y="96" width="34" height="24" rx="3" fill="#fff" stroke="#c07bff" stroke-width="2"/><path d="M108 98 L125 110 L142 98" stroke="#c07bff" stroke-width="2" fill="none"/>
      <rect x="56" y="186" width="34" height="24" rx="3" fill="#fff" stroke="#3fc8a8" stroke-width="2"/><path d="M56 188 L73 200 L90 188" stroke="#3fc8a8" stroke-width="2" fill="none"/>
      ${heart(73, 192, .5, '#ff9ecf')}
      <path d="M60 160 C60 120 100 100 130 112" stroke="#3fc8a8" stroke-width="4" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="M142 140 C142 180 102 200 72 188" stroke="#ff8fc7" stroke-width="4" fill="none" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    case 12: // Zauberhut-Hase (Tausch)
      return `<path d="M86 112 C78 70 90 60 96 64 C102 70 100 96 98 116Z" fill="#fff" stroke="#f0d6ff" stroke-width="2"/><path d="M114 112 C122 70 110 60 104 64 C98 70 100 96 102 116Z" fill="#fff" stroke="#f0d6ff" stroke-width="2"/>
      <path d="M90 110 C86 84 92 74 95 76 C98 82 97 100 96 112Z M110 110 C114 84 108 74 105 76 C102 82 103 100 104 112Z" fill="#ffc2dc"/>
      <circle cx="100" cy="132" r="26" fill="#fff"/>${eyes(90, 110, 130, 3.8, ink)}${cheeks(84, 116, 140)}<path d="M97 138 L100 141 L103 138Z" fill="#ff8fa3"/>
      <ellipse cx="100" cy="160" rx="54" ry="10" fill="#6b4fa8"/>
      <path d="M62 160 L70 210 Q100 220 130 210 L138 160Z" fill="#8b6bd6"/><rect x="66" y="168" width="68" height="12" fill="#ff9ecf"/>
      <ellipse cx="100" cy="160" rx="38" ry="6" fill="#4b3a78"/>
      <path d="M40 120 A40 40 0 0 1 64 92" stroke="#c07bff" stroke-width="4" fill="none"/><path d="M60 86 L68 92 L58 98Z" fill="#c07bff"/>
      <path d="M160 190 A40 40 0 0 1 136 218" stroke="#ff8fc7" stroke-width="4" fill="none"/><path d="M140 224 L132 218 L142 212Z" fill="#ff8fc7"/>
      ${sparkle(150, 110, 6, '#fff6c2')}${sparkle(50, 190, 5, '#fff')}`;
    case 13: // Grummelwolke
      return `<g fill="#c9cfe0"><ellipse cx="100" cy="140" rx="56" ry="30"/><circle cx="76" cy="124" r="24"/><circle cx="110" cy="112" r="30"/><circle cx="138" cy="132" r="20"/></g>
      <path d="M84 132 l10 4 M116 136 l10 -4" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="90" cy="142" r="3.5" fill="${ink}"/><circle cx="120" cy="142" r="3.5" fill="${ink}"/>
      <path d="M96 158 Q105 151 114 158" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M108 172 L96 196 L108 196 L98 220 L122 188 L110 188 L118 172Z" fill="#ffe066" stroke="#f0b84f" stroke-width="2"/>
      <path d="M70 178 l-4 12 M84 182 l-4 12 M136 178 l-4 12 M150 172 l-4 12" stroke="#a7c8ff" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="78" cy="150" rx="6" ry="3" fill="#ffb3cf" opacity=".5"/>`;
  }
  return '';
}

// Aktionssymbole
function actionIcon(a, x, y, c) {
  if (a === 'peek') return `<g transform="translate(${x} ${y})"><path d="M-11 0 Q0 -9 11 0 Q0 9 -11 0Z" fill="#fff" stroke="${c}" stroke-width="2"/><circle r="3.6" fill="${c}"/></g>`;
  if (a === 'spy') return `<g transform="translate(${x} ${y})"><circle cx="-2" cy="-2" r="6.5" fill="#fff" stroke="${c}" stroke-width="2.6"/><path d="M3 3 L9 9" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></g>`;
  if (a === 'swap') return `<g transform="translate(${x} ${y})" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M-9 -3 H8 M4 -7 L8 -3 L4 1"/><path d="M9 4 H-8 M-4 0 L-8 4 L-4 8"/></g>`;
  return '';
}
// ---------- Szenen ----------
// Anzahl Exemplare je Wert (wie im Deck)
export const COPIES = v => (v === 0 || v === 13) ? 2 : 4;
const SCENES = ['Morgenrot', 'Regenbogentag', 'Sternennacht', 'Wolkenmeer'];

function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// Bergkette als Pfad mit Schneekappen
function range(r, y0, amp, n, fill, snow, op = 1) {
  const pts = []; let x = -20;
  const step = 240 / n;
  pts.push([x, y0]);
  for (let i = 0; i <= n; i++) {
    x = -20 + i * step + (r() - .5) * step * .4;
    const peak = i % 2 === 1;
    pts.push([x, y0 - (peak ? amp * (.55 + r() * .45) : amp * (.1 + r() * .25))]);
  }
  pts.push([220, y0]);
  let d = `M-20 300 L${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')} L220 300Z`;
  let caps = '';
  if (snow) for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i], [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1];
    if (py > ay || py > by) continue;
    const t = .32;
    const lx = px + (ax - px) * t, ly = py + (ay - py) * t, rx = px + (bx - px) * t, ry = py + (by - py) * t;
    caps += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} L${lx.toFixed(1)} ${ly.toFixed(1)} L${(lx + (px - lx) * .3).toFixed(1)} ${(ly - 3).toFixed(1)} L${((lx + rx) / 2).toFixed(1)} ${(Math.max(ly, ry) - 2).toFixed(1)} L${(rx - (rx - px) * .3).toFixed(1)} ${(ry - 3).toFixed(1)} L${rx.toFixed(1)} ${ry.toFixed(1)}Z" fill="${snow}"/>`;
  }
  return `<g opacity="${op}"><path d="${d}" fill="${fill}"/>${caps}</g>`;
}
const cloud = (x, y, s, fill = '#fff', op = .9) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" opacity="${op}"><ellipse cx="0" cy="0" rx="26" ry="9"/><circle cx="-10" cy="-6" r="9"/><circle cx="6" cy="-9" r="12"/><circle cx="18" cy="-3" r="8"/></g>`;

function scene(v, k, id, r) {
  const gloom = v === 13;
  const s = gloom ? (k === 0 ? 4 : 5) : k;
  const G = (n, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  let defs = '', body = '';
  const sunX = 40 + r() * 120;
  if (s === 0) { // Morgenrot
    defs = G('s', [[0, '#a99cf0'], [.45, '#f7b8d6'], [.75, '#ffd7c0'], [1, '#fff0d8']]) + `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff6e0"/><stop offset=".3" stop-color="#ffe2c4" stop-opacity=".8"/><stop offset="1" stop-color="#ffd0d8" stop-opacity="0"/></radialGradient>`
      + G('m1', [[0, '#c7b6ee'], [1, '#e8c6e6']]) + G('m2', [[0, '#9e8bd9'], [1, '#c9a8dc']]) + G('h', [[0, '#bfe9cf'], [1, '#8fd3b0']]);
    body = `<rect width="200" height="290" fill="url(#${id}s)"/><circle cx="${sunX}" cy="150" r="90" fill="url(#${id}g)"/><circle cx="${sunX}" cy="150" r="18" fill="#fffaf0" opacity=".9"/>
      ${cloud(30 + r() * 40, 60 + r() * 30, .9, '#fff', .75)}${cloud(130 + r() * 40, 45 + r() * 30, 1.1, '#ffeef6', .8)}
      ${range(r, 190, 70, 7, `url(#${id}m1)`, '#fff7fb', .85)}${range(r, 215, 55, 6, `url(#${id}m2)`, '#fdf1ff')}
      <rect y="200" width="200" height="30" fill="#fff0f6" opacity=".45"/>
      <path d="M-10 250 Q50 222 110 240 T210 232 V300 H-10Z" fill="url(#${id}h)"/>`;
  } else if (s === 1) { // Regenbogentag
    defs = G('s', [[0, '#8ccaf5'], [.6, '#c6e6ff'], [1, '#f4f9ff']]) + G('m1', [[0, '#a9bff0'], [1, '#d3defa']]) + G('m2', [[0, '#7fa4e0'], [1, '#b6c9f2']]) + G('h', [[0, '#c9f2b8'], [1, '#86d39a']]);
    body = `<rect width="200" height="290" fill="url(#${id}s)"/>${rainbowArc(60 + r() * 80, 230, 120 + r() * 30, 9, .55)}
      ${cloud(40 + r() * 30, 70 + r() * 30, 1.2)}${cloud(150 + r() * 30, 90 + r() * 30, .9)}${cloud(90 + r() * 30, 40 + r() * 20, .7, '#fff', .8)}
      ${range(r, 200, 80, 7, `url(#${id}m1)`, '#ffffff', .9)}${range(r, 225, 50, 5, `url(#${id}m2)`, '#f6faff')}
      <path d="M-10 245 Q60 215 120 238 T210 228 V300 H-10Z" fill="url(#${id}h)"/>
      ${[0, 1, 2, 3, 4, 5].map(() => `<circle cx="${(r() * 200).toFixed(0)}" cy="${(255 + r() * 25).toFixed(0)}" r="2.6" fill="${['#ffb3cf', '#fff0a0', '#ffffff', '#d0b8ff'][Math.floor(r() * 4)]}"/>`).join('')}`;
  } else if (s === 2) { // Sternennacht mit Polarlicht
    defs = G('s', [[0, '#1f1a4d'], [.5, '#3d2f7a'], [1, '#7a5fb0']]) + G('a', [[0, '#7affd8', 0], [.5, '#8affd0', .7], [1, '#c58aff', 0]], 1, 0) + G('m1', [[0, '#4a3f8c'], [1, '#6d58a8']]) + G('m2', [[0, '#2e2766'], [1, '#4b3f88']]);
    const stars = Array.from({ length: 34 }, () => `<circle cx="${(r() * 200).toFixed(0)}" cy="${(r() * 170).toFixed(0)}" r="${(.5 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`).join('');
    body = `<rect width="200" height="290" fill="url(#${id}s)"/>${stars}
      <path d="M-10 ${70 + r() * 30} C50 ${30 + r() * 30} 120 ${110 + r() * 30} 210 ${50 + r() * 30}" stroke="url(#${id}a)" stroke-width="26" fill="none" opacity=".6"/>
      <path d="M-10 ${100 + r() * 20} C60 ${70 + r() * 30} 130 ${130 + r() * 20} 210 ${80 + r() * 30}" stroke="url(#${id}a)" stroke-width="14" fill="none" opacity=".45"/>
      ${(() => { const mx = (160 - r() * 120).toFixed(0); return `<circle cx="${mx}" cy="52" r="26" fill="#fff6d0" opacity=".15"/><circle cx="${mx}" cy="52" r="15" fill="#fff6d0"/>`; })()}
      ${range(r, 210, 80, 7, `url(#${id}m1)`, '#e9e4ff', .95)}${range(r, 235, 55, 6, `url(#${id}m2)`, '#cfc6ff')}
      <path d="M-10 255 Q60 238 120 250 T210 244 V300 H-10Z" fill="#2a2360"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(() => `<circle cx="${(r() * 200).toFixed(0)}" cy="${(150 + r() * 120).toFixed(0)}" r="1.8" fill="#fff7a8" opacity=".9"/>`).join('')}`;
  } else if (s === 3) { // Wolkenmeer im Abendgold
    defs = G('s', [[0, '#8a7fd6'], [.4, '#f0a8c8'], [.7, '#ffc89a'], [1, '#ffe6b8']]) + G('m1', [[0, '#7f6fc0'], [1, '#b395d0']]) + `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff2c4"/><stop offset="1" stop-color="#ffc89a" stop-opacity="0"/></radialGradient>`;
    body = `<rect width="200" height="290" fill="url(#${id}s)"/><circle cx="${sunX}" cy="180" r="80" fill="url(#${id}g)"/><circle cx="${sunX}" cy="180" r="22" fill="#fff4d6"/>
      ${range(r, 200, 100, 5, `url(#${id}m1)`, '#fff0e6')}
      <g>${Array.from({ length: 9 }, (_, i) => cloud(-10 + i * 26 + r() * 10, 200 + r() * 14, 1.1 + r() * .4, i % 2 ? '#fff6f0' : '#ffe9ef', .95)).join('')}</g>
      <rect y="214" width="200" height="80" fill="#fff3f3"/>
      ${Array.from({ length: 8 }, (_, i) => cloud(-10 + i * 30 + r() * 10, 228 + r() * 30, .9 + r() * .5, '#ffffff', .9)).join('')}`;
  } else if (s === 4) { // Gewitter (13)
    defs = G('s', [[0, '#4a4f6e'], [.6, '#7d8099'], [1, '#a9a7b8']]) + G('m1', [[0, '#5a5c78'], [1, '#7c7c94']]);
    body = `<rect width="200" height="290" fill="url(#${id}s)"/>${cloud(40, 50, 1.6, '#6c6f8c', .9)}${cloud(150, 70, 1.4, '#5d6080', .9)}
      ${range(r, 220, 70, 6, `url(#${id}m1)`, '#c9cbe0')}
      ${Array.from({ length: 26 }, () => { const x = r() * 220, y = r() * 280; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l-6 14" stroke="#b9c8ff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>`; }).join('')}
      <path d="M-10 255 Q60 240 120 252 T210 246 V300 H-10Z" fill="#4b4d66"/>`;
  } else { // Nebelmoor (13)
    defs = G('s', [[0, '#6e6a8a'], [.6, '#a19cb3'], [1, '#c9c4d2']]) + G('m1', [[0, '#5f5b7a'], [1, '#8e89a4']]);
    body = `<rect width="200" height="290" fill="url(#${id}s)"/><circle cx="${sunX}" cy="70" r="16" fill="#e7e4f0" opacity=".6"/>
      ${range(r, 210, 90, 6, `url(#${id}m1)`, '#dad7e6', .9)}
      <rect y="170" width="200" height="40" fill="#e6e3ee" opacity=".35"/><rect y="215" width="200" height="30" fill="#e6e3ee" opacity=".4"/>
      <path d="M-10 250 Q60 236 120 248 T210 240 V300 H-10Z" fill="#59566f"/>
      <path d="M30 252 v-30 M30 232 l-8 -8 M30 238 l9 -9 M170 250 v-26 M170 232 l-7 -7 M170 236 l8 -8" stroke="#3c3a50" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  }
  return { defs, body, night: s === 2 || s >= 4 };
}

// kleine Begleiter je Exemplar (machen jede Karte einzigartig)
function companions(k, r, night) {
  const out = [];
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const x = 100 + side * (58 + r() * 26), y = 70 + r() * 150;
    if (k === 0) out.push(`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 40 - 20).toFixed(0)})"><ellipse cx="-4" cy="0" rx="4.5" ry="6" fill="#ffb3d9"/><ellipse cx="4" cy="0" rx="4.5" ry="6" fill="#c9b8ff"/><rect x="-.8" y="-5" width="1.6" height="10" fill="#6b4fa8"/></g>`);
    else if (k === 1) out.push(heart(x, y, .45 + r() * .3, ['#ff9ecf', '#ffb3c7', '#d6a8ff'][i % 3]));
    else if (k === 2) out.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="5" fill="#fff7a8" opacity=".25"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2" fill="#fffbd0"/>`);
    else out.push(`<path transform="translate(${x.toFixed(0)} ${y.toFixed(0)})" d="M-7 0 Q-3.5 -4 0 0 Q3.5 -4 7 0" stroke="${night ? '#fff' : '#6b5aa8'}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  }
  for (let i = 0; i < 3; i++) out.push(sparkle(20 + r() * 160, 30 + r() * 220, 2.5 + r() * 3, '#fff', .9));
  return out.join('');
}

const FONT = `ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', Nunito, system-ui, sans-serif`;
const ACTION_WORD = { peek: 'Peek!', spy: 'Spy!', swap: 'Swap!' };

// v = Wert, k = Exemplar (0..COPIES(v)-1)
export function cardSVG(v, k = 0, { w } = {}) {
  if (typeof k === 'string') k = 'ABCD'.indexOf(k);
  k = Math.max(0, Math.min(COPIES(v) - 1, k | 0));
  const id = U();
  const r = rng(v * 7919 + k * 104729 + 17);
  const a = ACTION(v);
  const sc = scene(v, k, id, r);
  const legend = v === 0, gloom = v === 13;
  const ink = '#3b2c6b';
  const frame = legend
    ? `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".25" stop-color="#f2b955"/><stop offset=".5" stop-color="#fff6d6"/><stop offset=".75" stop-color="#d9973a"/><stop offset="1" stop-color="#fff1a8"/></linearGradient>`
    : `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="${gloom ? '#d6d6e2' : '#f6eefc'}"/></linearGradient>`;
  const holo = legend ? `<linearGradient id="${id}holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ecf"/><stop offset=".2" stop-color="#ffd38a"/><stop offset=".4" stop-color="#fff6a8" stop-opacity="0"/><stop offset=".6" stop-color="#9fe3c9"/><stop offset=".8" stop-color="#a7b8ff" stop-opacity="0"/><stop offset="1" stop-color="#e3c2ff"/></linearGradient>` : '';
  const flip = k % 2 === 1;
  const mScale = 1.08;
  const motifG = `<g transform="translate(${flip ? 200 : 0} 8) scale(${flip ? -1 : 1} 1) translate(100 150) scale(${mScale}) translate(-100 -150)">${motif(v, '#4b3a78', sc.night)}</g>`;
  const glow = `<ellipse cx="100" cy="164" rx="70" ry="64" fill="#fff" opacity="${sc.night ? .14 : .28}"/>`;
  const rays = legend ? `<g opacity=".5">${Array.from({ length: 14 }, (_, i) => { const d = i * Math.PI / 7; return `<path d="M100 160 L${(100 + 160 * Math.cos(d - .06)).toFixed(0)} ${(160 + 160 * Math.sin(d - .06)).toFixed(0)} L${(100 + 160 * Math.cos(d + .06)).toFixed(0)} ${(160 + 160 * Math.sin(d + .06)).toFixed(0)}Z" fill="#fff6c2" opacity=".35"/>`; }).join('')}</g>` : '';
  const num = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><text x="0" y="0" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${v >= 10 ? 38 : 46}" letter-spacing="${v >= 10 ? -1 : 0}"
      fill="${legend ? `url(#${id}f)` : '#fff'}" stroke="${legend ? '#7a4a0c' : gloom ? '#3a3c55' : ink}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${v}</text>${v === 6 || v === 9 ? `<rect x="-11" y="5" width="22" height="5" rx="2.5" fill="#fff" stroke="${ink}" stroke-width="2"/>` : ''}</g>`;
  let banner;
  if (a) {
    const pc = { peek: ['#8f7ad6', '#fff6c2'], spy: ['#e07a4f', '#fff0e0'], swap: ['#2fb89a', '#e6fff6'] }[a];
    banner = `<defs><path id="${id}arc" d="M22 262 Q100 232 178 262"/></defs>
      <text font-family="${FONT}" font-weight="900" font-size="31" font-style="italic" letter-spacing="1" fill="${pc[1]}" stroke="${pc[0]}" stroke-width="6" paint-order="stroke" stroke-linejoin="round" text-anchor="middle"><textPath href="#${id}arc" startOffset="50%">${ACTION_WORD[a]}</textPath></text>
      ${actionIcon(a, 100, 274, pc[0])}`;
  } else {
    banner = `<g transform="translate(84 266)"><rect x="-64" y="-11" width="128" height="22" rx="11" fill="${sc.night ? 'rgba(20,14,50,.45)' : 'rgba(255,255,255,.75)'}"/>
      <text y="4.5" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="12" fill="${sc.night ? '#fff' : ink}">${CARD_INFO[v].name}</text></g>`;
  }
  const grain = `<filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${v * 4 + k}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .07 0"/></filter>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 290"${w ? ` width="${w}"` : ''} class="cardart">
    <defs>${frame}${holo}${sc.defs}${grain}<clipPath id="${id}c"><rect x="8" y="8" width="184" height="274" rx="14"/></clipPath></defs>
    <rect width="200" height="290" rx="20" fill="url(#${id}f)"/>
    <g clip-path="url(#${id}c)">${sc.body}${rays}${glow}${companions(k, r, sc.night)}${motifG}
      ${legend ? `<rect width="200" height="290" fill="url(#${id}holo)" opacity=".28"/>` : ''}
      <rect width="200" height="290" filter="url(#${id}n)"/>
      <rect x="8" y="8" width="184" height="274" rx="14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>
    ${legend ? `<rect x="3.5" y="3.5" width="193" height="283" rx="17" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><path d="M88 22 L93 12 L100 20 L107 12 L112 22Z" fill="#ffd76a" stroke="#c98a2a" stroke-width="1.2" transform="translate(68 0)"/>` : ''}
    ${num(34, 52, 0)}${a ? '' : num(170, 246, 180)}
    ${banner}
  </svg>`;
}
export const SCENE_NAMES = SCENES;

// ---------- Rückseiten (punktsymmetrisch, damit sie gedreht gleich aussehen) ----------
export const BACK_NAMES = ['Sternenportal', 'Opal-Glas', 'Mondgebirge'];
export function cardBackSVG(style = 0, { w } = {}) {
  const id = U();
  const r = rng(4242 + style);
  const sym = g => `<g>${g}</g><g transform="rotate(180 100 145)">${g}</g>`;
  let defs = '', body = '';
  if (style === 0) { // Sternenportal
    defs = `<radialGradient id="${id}s" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#6b4fc8"/><stop offset=".55" stop-color="#2f2470"/><stop offset="1" stop-color="#171235"/></radialGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ecf"/><stop offset=".25" stop-color="#ffd38a"/><stop offset=".5" stop-color="#9fe3c9"/><stop offset=".75" stop-color="#8fb8ff"/><stop offset="1" stop-color="#d6a8ff"/></linearGradient>
      <radialGradient id="${id}g"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>`;
    const stars = Array.from({ length: 30 }, () => `<circle cx="${(10 + r() * 180).toFixed(0)}" cy="${(10 + r() * 135).toFixed(0)}" r="${(.5 + r() * 1.2).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`).join('');
    const rays = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `<path d="M100 145 L${(100 + 140 * Math.cos(a - .04)).toFixed(0)} ${(145 + 140 * Math.sin(a - .04)).toFixed(0)} L${(100 + 140 * Math.cos(a + .04)).toFixed(0)} ${(145 + 140 * Math.sin(a + .04)).toFixed(0)}Z" fill="#c9b8ff" opacity="${i % 2 ? .08 : .14}"/>`; }).join('');
    body = `<rect width="200" height="290" fill="url(#${id}s)"/>${rays}${sym(stars)}
      <circle cx="100" cy="145" r="62" fill="none" stroke="url(#${id}r)" stroke-width="5"/>
      <circle cx="100" cy="145" r="52" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 5"/>
      <circle cx="100" cy="145" r="46" fill="url(#${id}g)" opacity=".35"/>
      ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return sparkle(100 + 62 * Math.cos(a), 145 + 62 * Math.sin(a), i % 2 ? 4 : 7, '#fff6c2'); }).join('')}
      <path d="M100 112 L108 137 L134 145 L108 153 L100 178 L92 153 L66 145 L92 137Z" fill="#fff6d6" stroke="#ffd38a" stroke-width="1.5"/>
      <circle cx="100" cy="145" r="7" fill="url(#${id}r)"/>`;
  } else if (style === 1) { // Opal-Glas: schillernde Facetten
    defs = `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1ec"/><stop offset=".3" stop-color="#d8ccff"/><stop offset=".6" stop-color="#bfefff"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>
      <linearGradient id="${id}h" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#6b4fa8" stop-opacity="0"/><stop offset="1" stop-color="#6b4fa8" stop-opacity=".25"/></linearGradient>`;
    let tri = '';
    const cols = ['#ff9ecf', '#b9a3ff', '#8fd3ff', '#8fe3c0', '#ffd98a', '#e3a8ff', '#ffb38f'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
      const X = x * 36 - 8, Y = y * 38 - 6, o = (y % 2) * 18;
      const c1 = cols[Math.floor(r() * 7)], c2 = cols[Math.floor(r() * 7)];
      tri += `<path d="M${X + o} ${Y} L${X + o + 36} ${Y} L${X + o + 18} ${Y + 38}Z" fill="${c1}" opacity="${(.55 + r() * .45).toFixed(2)}"/><path d="M${X + o + 18} ${Y + 38} L${X + o + 36} ${Y} L${X + o + 54} ${Y + 38}Z" fill="${c2}" opacity="${(.55 + r() * .45).toFixed(2)}"/>`;
    }
    body = `<rect width="200" height="290" fill="url(#${id}s)"/>${sym(`<g clip-path="url(#${id}half)">${tri}</g>`)}
      <rect width="200" height="290" fill="url(#${id}h)"/>
      <g transform="translate(100 145)"><circle r="58" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="2.5"/><path d="M0 -50 L36 0 L0 50 L-36 0Z" fill="#fff" fill-opacity=".75" stroke="#fff" stroke-width="3"/>
      <path d="M0 -50 L12 0 L0 50 L-12 0Z M-36 0 L36 0" stroke="#c9a8ff" stroke-width="1.5" fill="none"/>
      ${sparkle(0, 0, 10, '#fff')}</g>
      ${sparkle(40, 50, 5, '#fff')}${sparkle(160, 240, 5, '#fff')}${sparkle(160, 50, 3, '#fff')}${sparkle(40, 240, 3, '#fff')}`;
    defs += `<clipPath id="${id}half"><rect width="200" height="145"/></clipPath>`;
  } else { // Mondgebirge: gespiegelte Berglandschaft
    defs = `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2160"/><stop offset=".5" stop-color="#8a6fd0"/><stop offset="1" stop-color="#2a2160"/></linearGradient>
      <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4aa8"/><stop offset="1" stop-color="#c9a8e8"/></linearGradient>
      <radialGradient id="${id}g"><stop offset="0" stop-color="#fff2c4"/><stop offset=".4" stop-color="#ffc8e0" stop-opacity=".6"/><stop offset="1" stop-color="#ffc8e0" stop-opacity="0"/></radialGradient>`;
    const stars = Array.from({ length: 22 }, () => `<circle cx="${(10 + r() * 180).toFixed(0)}" cy="${(12 + r() * 70).toFixed(0)}" r="${(.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`).join('');
    const half = `${stars}${range(rng(77), 145, 62, 7, `url(#${id}m)`, '#fff4fb')}${range(rng(91), 145, 36, 6, '#4a3c90', '#e6dcff')}`;
    defs += `<clipPath id="${id}top"><rect width="200" height="145"/></clipPath>`;
    body = `<rect width="200" height="290" fill="url(#${id}s)"/><circle cx="100" cy="145" r="80" fill="url(#${id}g)"/>${sym(`<g clip-path="url(#${id}top)">${half}</g>`)}
      <rect y="142" width="200" height="6" fill="#ffe9f4" opacity=".7"/>
      <circle cx="100" cy="145" r="24" fill="#fff6dc" stroke="#ffd38a" stroke-width="2"/>
      <circle cx="108" cy="139" r="20" fill="#e6d8ff" opacity=".0"/>
      ${rainbowArc(100, 145, 44, 4, .9)}<g transform="rotate(180 100 145)">${rainbowArc(100, 145, 44, 4, .9)}</g>
      ${sparkle(100, 145, 9, '#fff')}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 290"${w ? ` width="${w}"` : ''} class="cardart back">
    <defs>${defs}<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset=".5" stop-color="#f3e6ff"/><stop offset="1" stop-color="#fff6e0"/></linearGradient><clipPath id="${id}c"><rect x="8" y="8" width="184" height="274" rx="14"/></clipPath></defs>
    <rect width="200" height="290" rx="20" fill="url(#${id}f)"/>
    <g clip-path="url(#${id}c)">${body}<rect x="14" y="14" width="172" height="262" rx="10" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/></g>
  </svg>`;
}
