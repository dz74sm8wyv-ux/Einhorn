// Eigenes, original gestaltetes Kartendeck (SVG). 14 Werte × 3 Stile.
// Stil A „Aquarell-Traum“, B „Liquid Glass“, C „Sternennacht“.
// Je niedriger der Wert, desto prächtiger der Rahmen; die 0 ist die Legendäre.

export const CARD_INFO = [
  { name: 'Regenbogen-Einhorn' }, { name: 'Mondfee' }, { name: 'Babydrache' }, { name: 'Wolkenschloss' },
  { name: 'Himmelswal' }, { name: 'Traumfalter' }, { name: 'Pilzhäuschen' }, { name: 'Sternen-Eule' },
  { name: 'Kristallkugel' }, { name: 'Detektiv-Fuchs' }, { name: 'Waschbär-Spion' }, { name: 'Brief-Kolibris' },
  { name: 'Zauberhut-Hase' }, { name: 'Grummelwolke' },
];
export const ACTION = v => (v === 7 || v === 8) ? 'peek' : (v === 9 || v === 10) ? 'spy' : (v === 11 || v === 12) ? 'swap' : null;
const ACTION_LABEL = { peek: 'BLICK', spy: 'SPION', swap: 'TAUSCH' };

// Farbwelt je Wert (Pastell): Hauptfarbe, Zweitfarbe, Akzent
const PAL = [
  ['#ffd6f0', '#c9b8ff', '#ffd76a'], ['#d9d4ff', '#b3e4ff', '#fff2a8'], ['#c9f2d9', '#ffd1e8', '#ff9ecf'],
  ['#ffe0f0', '#cfe8ff', '#b79bff'], ['#cfeaff', '#d9d0ff', '#7fc8ff'], ['#ffe6cc', '#ffc9e3', '#ff9a8a'],
  ['#ffd9d9', '#d8f5c8', '#ff7a8a'], ['#e6dcff', '#ffe9c4', '#a38bff'], ['#dff1ff', '#efd9ff', '#8fb8ff'],
  ['#ffe2cc', '#e2f5d6', '#ff9f5a'], ['#e3e1f0', '#d6eefc', '#8b86b8'], ['#d2f6e9', '#ffe0ef', '#3fc8a8'],
  ['#f4dcff', '#ffe4e4', '#c07bff'], ['#dfe3ee', '#cfd6e6', '#8a94b8'],
];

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

// Rahmen nach Seltenheit
function rarity(v) { return v === 0 ? 'legend' : v <= 3 ? 'epic' : v <= 6 ? 'rare' : v <= 12 ? 'common' : 'gloom'; }

export function cardSVG(v, style = 'A', { w } = {}) {
  const id = U();
  const [c1, c2, c3] = PAL[v];
  const r = rarity(v);
  const a = ACTION(v);
  const night = style === 'C';
  const ink = '#4b3a78';
  const frameGrad = r === 'legend' ? `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".25" stop-color="#ffc96b"/><stop offset=".5" stop-color="#fff6d6"/><stop offset=".75" stop-color="#e9a94a"/><stop offset="1" stop-color="#fff1a8"/></linearGradient>`
    : r === 'epic' ? `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1ec"/><stop offset=".33" stop-color="#d8ccff"/><stop offset=".66" stop-color="#bfefff"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>`
    : r === 'rare' ? `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${c2}"/></linearGradient>`
    : r === 'gloom' ? `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e7f0"/><stop offset="1" stop-color="#b9c0d4"/></linearGradient>`
    : `<linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;

  // Hintergrund je Stil
  let bg = '', fg = '';
  if (style === 'A') { // Aquarell-Traum: weicher Himmel, Hügel, Wölkchen
    bg = `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".7" stop-color="${c2}"/><stop offset="1" stop-color="#fff7ee"/></linearGradient>`;
    fg = `<rect x="10" y="10" width="180" height="270" rx="16" fill="url(#${id}b)"/>
      <circle cx="44" cy="70" r="40" fill="#fff" opacity=".35"/><circle cx="160" cy="210" r="48" fill="#fff" opacity=".25"/>
      <g fill="#fff" opacity=".8"><ellipse cx="150" cy="70" rx="22" ry="8"/><ellipse cx="160" cy="64" rx="12" ry="8"/><ellipse cx="46" cy="232" rx="18" ry="6"/></g>
      <path d="M10 236 Q60 214 110 232 T190 226 V270 a10 10 0 0 1 -10 10 H20 a10 10 0 0 1 -10 -10Z" fill="#c9f2d9" opacity=".8"/>`;
  } else if (style === 'B') { // Liquid Glass: Glasmedaillon, Schillern, Glanzkante
    bg = `<radialGradient id="${id}b" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6f0" stop-opacity=".6"/><stop offset=".5" stop-color="#d6fff4" stop-opacity=".2"/><stop offset="1" stop-color="#d6e0ff" stop-opacity=".6"/></linearGradient>`;
    fg = `<rect x="10" y="10" width="180" height="270" rx="16" fill="url(#${id}b)"/>
      <rect x="10" y="10" width="180" height="270" rx="16" fill="url(#${id}h)"/>
      <circle cx="100" cy="150" r="78" fill="#fff" opacity=".32" stroke="#fff" stroke-width="3"/>
      <path d="M40 104 A70 70 0 0 1 120 76" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".55"/>
      <circle cx="40" cy="240" r="10" fill="#fff" opacity=".35"/><circle cx="160" cy="60" r="7" fill="#fff" opacity=".4"/><circle cx="168" cy="250" r="5" fill="#fff" opacity=".45"/>`;
  } else { // Sternennacht
    bg = `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f6e"/><stop offset=".6" stop-color="#6b4fa8"/><stop offset="1" stop-color="${c3}"/></linearGradient>
      <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c1}" stop-opacity=".9"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient>`;
    const stars = Array.from({ length: 22 }, (_, i) => { const x = 18 + ((i * 53) % 166), y = 20 + ((i * 97) % 250); return `<circle cx="${x}" cy="${y}" r="${(i % 3) * .6 + .8}" fill="#fff" opacity="${.5 + (i % 2) * .4}"/>`; }).join('');
    fg = `<rect x="10" y="10" width="180" height="270" rx="16" fill="url(#${id}b)"/>${stars}
      <circle cx="100" cy="150" r="80" fill="url(#${id}g)"/>
      <path d="M120 40 L144 30 L164 44 M24 214 L40 200 L58 210" stroke="#fff" stroke-width="1" opacity=".6" fill="none"/>`;
  }

  // Seltenheits-Extras
  let extra = '';
  if (r === 'legend') {
    extra = `<g opacity=".9">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(d => `<path d="M100 150 L${100 + 120 * Math.cos(d * Math.PI / 180)} ${150 + 120 * Math.sin(d * Math.PI / 180)}" stroke="#fff6c2" stroke-width="5" opacity=".25"/>`).join('')}</g>`
      + `<path d="M84 28 L90 16 L100 26 L110 16 L116 28Z" fill="#ffd76a" stroke="#e9a94a" stroke-width="1.5"/><circle cx="100" cy="20" r="2.5" fill="#ff9ecf"/>`
      + `<rect x="10" y="10" width="180" height="270" fill="url(#${id}holo)" opacity=".35"/>`
      + [[24, 60, 5], [176, 62, 6], [26, 120, 4], [178, 200, 5], [150, 236, 4], [40, 226, 5], [168, 140, 3], [62, 40, 3]].map(([x, y, rr]) => sparkle(x, y, rr, '#fff6c2')).join('');
  } else if (r === 'epic') {
    extra = `${sparkle(30, 110, 4, '#fff')}${sparkle(172, 120, 4, '#fff')}${sparkle(30, 200, 3, '#fff')}`;
  }

  const numFill = night ? '#fff' : ink;
  const numBadge = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <circle r="19" fill="${r === 'legend' ? `url(#${id}f)` : night ? 'rgba(255,255,255,.18)' : '#fff'}" stroke="${r === 'legend' ? '#e9a94a' : c3}" stroke-width="2.5"/>
    <text y="7.5" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', Nunito, system-ui, sans-serif" font-weight="900" font-size="${v >= 10 ? 19 : 22}" fill="${r === 'legend' ? '#8a5a12' : numFill}">${v}</text></g>`;
  const label = a
    ? `<g transform="translate(100 258)"><rect x="-46" y="-13" width="92" height="26" rx="13" fill="${night ? 'rgba(255,255,255,.2)' : '#fff'}" stroke="${c3}" stroke-width="2"/>${actionIcon(a, -30, 0, night ? '#fff' : c3)}<text x="10" y="5" text-anchor="middle" font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing=".6" fill="${night ? '#fff' : ink}">${ACTION_LABEL[a]}</text></g>`
    : `<text x="100" y="263" text-anchor="middle" font-family="ui-rounded, Nunito, system-ui, sans-serif" font-weight="800" font-size="11" fill="${night ? '#f3ecff' : ink}" opacity=".85">${CARD_INFO[v].name}</text>`;
  const big = `<text x="100" y="${a ? 236 : 240}" text-anchor="middle" font-family="ui-rounded, 'SF Pro Rounded', Nunito, system-ui, sans-serif" font-weight="900" font-size="34"
    fill="${night ? '#fff' : '#fff'}" stroke="${night ? c3 : ink}" stroke-width="${night ? 1.5 : 2}" paint-order="stroke" opacity=".95">${v}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 290"${w ? ` width="${w}"` : ''} class="cardart">
    <defs>${frameGrad}${bg}${r === 'legend' ? `<linearGradient id="${id}holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ecf"/><stop offset=".2" stop-color="#ffd38a"/><stop offset=".4" stop-color="#fff6a8" stop-opacity="0"/><stop offset=".6" stop-color="#9fe3c9"/><stop offset=".8" stop-color="#a7b8ff" stop-opacity="0"/><stop offset="1" stop-color="#e3c2ff"/></linearGradient>` : ''}<clipPath id="${id}c"><rect x="10" y="10" width="180" height="270" rx="16"/></clipPath></defs>
    <rect x="0" y="0" width="200" height="290" rx="22" fill="url(#${id}f)"/>
    ${r === 'legend' ? `<rect x="4" y="4" width="192" height="282" rx="19" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>` : ''}
    <g clip-path="url(#${id}c)">${fg}${extra}<g>${motif(v, ink, night)}</g>${big}</g>
    ${numBadge(34, 36)}
    ${label}
  </svg>`;
}
