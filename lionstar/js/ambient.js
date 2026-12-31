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
const lower = (x, fill, hoof = '#cfb0ec') => `<path d="M${x - 4.6} 48 L${x + 4.6} 48 L${x + 3.6} 79 Q${x + 4.4} 85 ${x + 6} 88 L${x - 6} 88 Q${x - 4.2} 85 ${x - 3.6} 79 Z" fill="${fill}"/>
  <ellipse cx="${x + .5}" cy="82" rx="5.4" ry="4.4" fill="${fill}"/><path d="M${x - 6.5} 87.5 L${x + 6.5} 87.5 Q${x + 8.5} 92 ${x + 8.5} 96 L${x - 7} 96 Q${x - 7.5} 92 ${x - 6.5} 87.5 Z" fill="${hoof}"/>
  <path d="M${x - 6} 88 Q${x + 1} 86 ${x + 7} 88" stroke="#fff" stroke-width="1.6" opacity=".7" fill="none"/>`;
const frontLeg = (cls, dx, fill, hoof) => `<g class="up ${cls}" style="transform-origin:${44 + dx}px 4px"><path d="M${32 + dx} -6 C${29 + dx} 16 ${36 + dx} 36 ${38 + dx} 50 Q${43 + dx} 56 ${48 + dx} 50 C${50 + dx} 34 ${57 + dx} 16 ${57 + dx} -6 Z" fill="${fill}"/>
  <g class="lo" style="transform-origin:${43 + dx}px 50px"><circle cx="${43 + dx}" cy="50" r="5.6" fill="${fill}"/>${lower(43 + dx, fill, hoof)}</g></g>`;
const backLeg = (cls, dx, fill, hoof) => `<g class="up ${cls}" style="transform-origin:${-46 + dx}px 0px"><path d="M${-70 + dx} -10 C${-74 + dx} 18 ${-60 + dx} 38 ${-48 + dx} 47 Q${-42 + dx} 51 ${-37 + dx} 45 C${-34 + dx} 30 ${-28 + dx} 10 ${-24 + dx} -8 Z" fill="${fill}"/>
  <g class="lo" style="transform-origin:${-43 + dx}px 46px"><circle cx="${-43 + dx}" cy="46" r="5.8" fill="${fill}"/>${lower(-43 + dx, fill, hoof)}</g></g>`;
const HEAD = `<g class="nk" style="transform-origin:50px -14px">
  <path d="M24 -30 C30 -64 50 -90 76 -106 L100 -96 C94 -74 90 -46 80 -14 C76 0 66 8 56 10 Z" fill="url(#uBody)"/>
  <g class="hd" style="transform-origin:84px -96px">
    <path d="M72 -102 C80 -117 100 -117 108 -105 L131 -79 C135 -71 129 -64 120 -66 L100 -74 C88 -80 76 -88 72 -102Z" fill="#fff"/>
    <ellipse cx="123" cy="-72" rx="10" ry="7.5" fill="#ffe3ef"/><circle cx="127" cy="-75" r="1.6" fill="#c99ab8"/>
    <path d="M110 -66 C114 -64 118 -64 121 -66" stroke="#d9b3cc" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <g class="ey"><ellipse cx="96" cy="-97" rx="4.6" ry="3.8" fill="#4a3b6b"/><circle cx="97.4" cy="-98.4" r="1.4" fill="#fff"/>
    <path d="M91 -100 L88 -103 M93 -101.5 L91 -105 M96 -101.8 L95.5 -105.5" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/></g>
    <ellipse cx="104" cy="-86" rx="6" ry="3.5" fill="#ffd6e8" opacity=".8"/>
    <g class="er"><path d="M79 -108 L79 -130 L92 -110Z" fill="#fff"/><path d="M81 -111 L81 -124 L88 -111Z" fill="#ffd6e8"/></g>
    <path d="M86 -112 L101 -164 L96 -110Z" fill="url(#uHorn)" stroke="#f0c070" stroke-width="1"/>
    <path d="M89 -120 L97 -124 M91 -132 L99 -136 M94 -144 L100 -147" stroke="#e9b660" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M84 -113 C93 -110 98 -100 95 -91 C91 -98 86 -103 78 -105Z" fill="url(#uMane)"/>
  </g>
  <path d="M80 -112 C62 -112 54 -90 48 -68 C42 -46 38 -30 30 -12 C44 -20 50 -34 56 -48 C52 -30 47 -16 44 -2 C58 -22 64 -44 70 -64 C74 -80 82 -96 92 -106 Z" fill="url(#uMane)"/>
  <g class="hf">
    <path d="M86 -116 L84 -138 L96 -119Z M114 -116 L116 -138 L104 -119Z" fill="#fff"/><path d="M87 -119 L86 -132 L93 -120Z M113 -119 L114 -132 L107 -120Z" fill="#ffd6e8"/>
    <path d="M100 -124 C117 -124 123 -110 121 -94 C119 -78 114 -64 100 -60 C86 -64 81 -78 79 -94 C77 -110 83 -124 100 -124Z" fill="#fff"/>
    <path d="M84 -100 C82 -84 86 -70 92 -64" stroke="#ece0f8" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="-68" rx="13" ry="9" fill="#ffe3ef"/><ellipse cx="95" cy="-67" rx="1.8" ry="2.4" fill="#c99ab8"/><ellipse cx="105" cy="-67" rx="1.8" ry="2.4" fill="#c99ab8"/>
    <path d="M96 -61.5 Q100 -59 104 -61.5" stroke="#d9a3c0" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <ellipse cx="86" cy="-84" rx="5" ry="3" fill="#ffc8de" opacity=".85"/><ellipse cx="114" cy="-84" rx="5" ry="3" fill="#ffc8de" opacity=".85"/>
    <g><ellipse cx="90" cy="-97" rx="4.6" ry="5.6" fill="#4a3b6b"/><circle cx="91.6" cy="-99.4" r="1.7" fill="#fff"/><circle cx="88.6" cy="-94.6" r=".8" fill="#fff"/>
      <path d="M85.5 -101 L83 -104 M88 -102.6 L87 -106 M91 -102.8 L91.5 -106.3" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/></g>
    <g class="wo"><ellipse cx="110" cy="-97" rx="4.6" ry="5.6" fill="#4a3b6b"/><circle cx="111.6" cy="-99.4" r="1.7" fill="#fff"/><circle cx="108.6" cy="-94.6" r=".8" fill="#fff"/>
      <path d="M114.5 -101 L117 -104 M112 -102.6 L113 -106 M109 -102.8 L108.5 -106.3" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/></g>
    <path class="wc" d="M105 -97 Q110 -93 115.5 -97.5 M114.5 -97 L117.5 -99" stroke="#4a3b6b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M95 -122 L100 -172 L105 -122Z" fill="url(#uHorn)" stroke="#f0c070" stroke-width="1"/>
    <path d="M96 -132 L104 -136 M97 -145 L103 -148 M98 -157 L102 -159" stroke="#e9b660" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M100 -123 C90 -122 84 -114 86 -104 C90 -110 96 -114 102 -114 C106 -114 112 -112 114 -106 C116 -114 110 -123 100 -123Z" fill="url(#uMane)"/>
    <path class="gl" d="M124 -112 L126 -106 L132 -104 L126 -102 L124 -96 L122 -102 L116 -104 L122 -106Z" fill="#fff"/>
  </g>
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
export const UNI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="275" ${VB}><style>.hf{display:none}</style>${DEFS}<g>${RIG}</g></svg>`;
// ---------- Löwen: gleicher Gelenk-Aufbau wie das Einhorn, damit Schritt, Galopp und Posen passen ----------
// Verschiedene Löwenarten: Farben, Mähne, Kopfgröße, Flecken (Junge) oder Sterne im Fell (Sternenlöwe)
export const LION_KINDS = {
  gold:    { body: ['#ffdca6', '#f7c47e', '#e9ad68'], far: ['#efc58e', '#d99b5b'], mane: ['#ffb07a', '#f08a5a', '#e06f55'], face: '#ffdca6', muzzle: '#fff1dc', eye: '#4a3220', paw: '#fff1dc', mane_: 1 },
  lioness: { body: ['#f6d6a4', '#e8bb7f', '#d6a066'], far: ['#e4b882', '#c98f55'], mane: ['#f6d6a4', '#e8bb7f', '#d6a066'], face: '#f3cf98', muzzle: '#fff3e0', eye: '#4a3220', paw: '#fff3e0', mane_: 0 },
  cub:     { body: ['#ffe3b8', '#f8cc8e', '#ebb478'], far: ['#f2cf9c', '#dfa868'], mane: ['#ffe3b8', '#f8cc8e', '#ebb478'], face: '#ffe1b0', muzzle: '#fff6e8', eye: '#3a2a1c', paw: '#fff6e8', mane_: 0, head: 1.75, spots: 1 },
  white:   { body: ['#fffdf8', '#f5eee4', '#e6dccd'], far: ['#ece3d6', '#d8cbb8'], mane: ['#ffffff', '#f6ede2', '#e9dccb'], face: '#fffaf2', muzzle: '#ffffff', eye: '#4f7fc4', paw: '#ffffff', mane_: 1 },
  star:    { body: ['#8e84e6', '#6d63c8', '#5249a8'], far: ['#7a70d0', '#4b4296'], mane: ['#fff1b8', '#ffd27a', '#f6a85a'], face: '#9a90ee', muzzle: '#c9c2ff', eye: '#2a2060', paw: '#c9c2ff', mane_: 1, stars: 1 },
  rose:    { body: ['#ffe2d6', '#f9c9bb', '#eeb2a6'], far: ['#f2c6bc', '#dea69c'], mane: ['#ffc8e6', '#f59ccc', '#d987c9'], face: '#ffe0d2', muzzle: '#fff4ee', eye: '#5a2f4a', paw: '#fff4ee', mane_: 1 },
  dusk:    { body: ['#f4cf98', '#e2ae70', '#cf955a'], far: ['#d9a874', '#bb8250'], mane: ['#b86a3e', '#8e4a2a', '#6a341e'], face: '#f2cc94', muzzle: '#fff0da', eye: '#3a2414', paw: '#fff0da', mane_: 1 },
};
const lDefs = k => { const K = LION_KINDS[k]; return `<defs>
<linearGradient id="lBody-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="96"><stop offset="0" stop-color="${K.body[0]}"/><stop offset=".6" stop-color="${K.body[1]}"/><stop offset="1" stop-color="${K.body[2]}"/></linearGradient>
<linearGradient id="lFar-${k}" gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="96"><stop offset="0" stop-color="${K.far[0]}"/><stop offset="1" stop-color="${K.far[1]}"/></linearGradient>
<radialGradient id="lMane-${k}" cx=".45" cy=".45" r=".6"><stop offset="0" stop-color="${K.mane[0]}"/><stop offset=".7" stop-color="${K.mane[1]}"/><stop offset="1" stop-color="${K.mane[2]}"/></radialGradient>
</defs>`; };
const maneRing = (cx, cy, R) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${(cx + Math.cos(a) * R).toFixed(1)}" cy="${(cy + Math.sin(a) * R).toFixed(1)}" r="${(R * .42).toFixed(1)}"/>`; }).join('');
const lHead = k => { const K = LION_KINDS[k], hs = K.head || 1.3, M = `url(#lMane-${k})`, mane = K.mane_;
  // ohne Mähne (Löwin, Junges): runder Kopf mit großen Ohren
  const sideMane = mane ? `<g fill="${M}">${maneRing(80, -60, 24)}<circle cx="80" cy="-60" r="27"/></g>` : '';
  const frontMane = mane ? `<g fill="${M}">${maneRing(100, -60, 26)}<circle cx="100" cy="-60" r="29"/></g>` : '';
  const ear = (x, y) => `<circle cx="${x}" cy="${y}" r="${mane ? 7 : 8}" fill="${K.body[1]}"/><circle cx="${x}" cy="${y}" r="${mane ? 3.6 : 4.4}" fill="#ffd0c0"/>`;
  return `<g class="nk" style="transform-origin:50px -14px">
  <path d="M28 -26 C38 -46 58 -56 76 -54 L88 -30 C82 -8 68 4 54 8 Z" fill="url(#lBody-${k})"/>
  <g class="hd" style="transform-origin:84px -58px"><g transform="translate(84 -50) scale(${hs}) translate(-84 50)">
    ${sideMane}
    <g class="er">${ear(mane ? 86 : 88, mane ? -86 : -78)}</g>
    <ellipse cx="96" cy="-58" rx="22" ry="20" fill="${K.face}"/>
    <ellipse cx="111" cy="-49" rx="12" ry="9" fill="${K.muzzle}"/><path d="M115 -58 L122 -57 L118 -52Z" fill="#e88a9a"/>
    <path d="M118 -52 Q117 -46 112 -45 M118 -52 Q120 -46 124 -46" stroke="#a86a4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <g class="ey"><ellipse cx="102" cy="-65" rx="${K.head ? 4.6 : 3.8}" ry="${K.head ? 5.4 : 4.4}" fill="${K.eye}"/><circle cx="103.2" cy="-66.4" r="1.4" fill="#fff"/></g>
    <ellipse cx="104" cy="-52" rx="5" ry="3" fill="#ffb8a8" opacity=".7"/><circle cx="108" cy="-47" r=".8" fill="#a86a4a"/><circle cx="112" cy="-46" r=".8" fill="#a86a4a"/>
    <path class="roarm" d="M108 -44 Q114 -36 122 -42 Z" fill="#c0505e" opacity="0"/>
  </g></g>
  <g class="hf"><g transform="translate(100 -52) scale(${hs}) translate(-100 52)">
    ${frontMane}
    ${ear(mane ? 80 : 81, mane ? -84 : -76)}${ear(mane ? 120 : 119, mane ? -84 : -76)}
    <ellipse cx="100" cy="-58" rx="22" ry="21" fill="${K.face}"/>
    <ellipse cx="100" cy="-46" rx="11" ry="8" fill="${K.muzzle}"/><path d="M96 -52 L104 -52 L100 -47Z" fill="#e88a9a"/>
    <path d="M100 -47 Q99 -42 95 -42 M100 -47 Q101 -42 105 -42" stroke="#a86a4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="88" cy="-50" rx="4.5" ry="2.6" fill="#ffb8a8" opacity=".7"/><ellipse cx="112" cy="-50" rx="4.5" ry="2.6" fill="#ffb8a8" opacity=".7"/>
    <g><ellipse cx="92" cy="-63" rx="3.8" ry="4.6" fill="${K.eye}"/><circle cx="93.2" cy="-64.6" r="1.4" fill="#fff"/></g>
    <g class="wo"><ellipse cx="108" cy="-63" rx="3.8" ry="4.6" fill="${K.eye}"/><circle cx="109.2" cy="-64.6" r="1.4" fill="#fff"/></g>
    <path class="wc" d="M103.5 -63 Q108 -59.5 112.5 -63.5" stroke="${K.eye}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path class="gl" d="M122 -76 L124 -70 L130 -68 L124 -66 L122 -60 L120 -66 L114 -68 L120 -70Z" fill="#fff"/>
  </g></g>
</g>`; };
const lTail = k => `<g class="tl" style="transform-origin:-60px -12px"><path d="M-60 -14 C-84 -12 -96 8 -98 32" stroke="${LION_KINDS[k].body[1]}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-99" cy="38" rx="6.5" ry="9" fill="${LION_KINDS[k].mane_ ? `url(#lMane-${k})` : LION_KINDS[k].mane[2]}"/></g>`;
const lBody = k => { const K = LION_KINDS[k];
  // Flecken beim Jungen, Sterne beim Sternenlöwen
  const spots = K.spots ? [[-40, -10], [-22, 4], [-4, -14], [14, 2], [30, -12], [-30, 14]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="3.2" fill="${K.body[2]}" opacity=".45"/>`).join('') : '';
  const stars = K.stars ? [[-44, -14, 2.4], [-26, 2, 1.6], [-10, -20, 2], [8, -4, 2.6], [26, -18, 1.6], [36, 6, 2], [-50, 8, 1.4], [16, 14, 1.4]].map(([x, y, r]) => `<circle class="twk" cx="${x}" cy="${y}" r="${r}" fill="#fff8d0"/>`).join('')
    + '<path d="M-44 -14 L-26 2 L-10 -20 L8 -4 L26 -18" stroke="#fff8d0" stroke-width=".8" opacity=".55" fill="none"/>' : '';
  return `<path d="M-64 -6 C-68 -28 -44 -34 -10 -32 C20 -34 44 -30 56 -18 C66 -6 64 14 52 22 C36 30 -30 32 -54 24 C-66 18 -62 6 -64 -6Z" fill="url(#lBody-${k})"/>
  <path d="M-40 24 C-10 30 24 28 44 20" stroke="${K.muzzle}" stroke-width="6" opacity=".6" fill="none" stroke-linecap="round"/>
  <path d="M-36 -26 C-6 -32 24 -32 42 -24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/>${spots}${stars}`; };
const lRig = k => backLeg('b2', 8, `url(#lFar-${k})`, LION_KINDS[k].far[0]) + frontLeg('f2', -8, `url(#lFar-${k})`, LION_KINDS[k].far[0]) + lTail(k) + lBody(k)
  + backLeg('b1', 0, `url(#lBody-${k})`, LION_KINDS[k].paw) + frontLeg('f1', 0, `url(#lBody-${k})`, LION_KINDS[k].paw) + lHead(k);
// Standbilder für die Löwen in der Landschaft (alle Arten)
export const lionStill = k => `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="275" ${VB}><style>.hf,.roarm{display:none}</style>${lDefs(k)}<g>${lRig(k)}</g></svg>`;
export const LION_SVG = lionStill('gold');
const rigSVG = (flip, gait, kind = 'gold') => `<svg class="uni lion k-${kind} ${gait}${flip ? ' flip' : ''}" ${VB} overflow="visible">${lDefs(kind)}<ellipse class="sh" cx="-2" cy="97" rx="80" ry="6.5" fill="#5a4a8c" opacity=".16"/><g class="bd">${lRig(kind)}</g></svg>`;
// zufällige erwachsene Löwenart (Junge kommen nur in Familienszenen vor)
const ADULTS = ['gold', 'gold', 'lioness', 'lioness', 'white', 'rose', 'dusk', 'star'];
const anyLion = () => ADULTS[Math.random() * ADULTS.length | 0];
const ASPECT = 300 / 275;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Boden: Figuren leben in Wiesen-Koordinaten und wandern mit der Landschaft mit ----------
const B = () => window.einhornBoden || { toScreen: x => x, toGround: x => x, scale: () => 1 };
const vh = v => v * Math.max(innerHeight, document.getElementById('scene')?.clientHeight || 0) / 100;
const actors = new Set();
let loopOn = false, lastT = 0;
let lastF = -1e9;
function tick(t) {
  // Figuren im selben Takt wie die Landschaft (60 Bilder/s), damit nichts gegeneinander ruckelt
  if (t - lastF < 1000 / 60 - 2) { requestAnimationFrame(tick); return; }
  lastF = t;
  const dt = lastT ? Math.min(.1, (t - lastT) / 1000) : 0; lastT = t;
  for (const a of actors) {
    a.step?.(dt, t);
    if (a.gx !== undefined) {
      const sx = B().toScreen(a.gx) - a.ax;
      a.el.style.transform = `translate3d(${sx.toFixed(2)}px,${(a.dy || 0).toFixed(2)}px,0)`;
    }
  }
  if (actors.size) requestAnimationFrame(tick); else { loopOn = false; lastT = 0; }
}
function addActor(a) { actors.add(a); if (!loopOn) { loopOn = true; requestAnimationFrame(tick); } return a; }
function dropActor(a) { actors.delete(a); a.el.remove(); }
const wait = ms => new Promise(r => setTimeout(r, ms));
const offLeft = a => B().toScreen(a.gx) - a.ax + a.w < -30;
const offRight = a => B().toScreen(a.gx) - a.ax > innerWidth + 30;

// Einhorn als Figur: gx = Bodenposition der Körpermitte, Gangart als CSS-Klasse
const GAITS = ['walk', 'gallop', 'stand', 'graze', 'drink', 'lie', 'rear'];
function unicorn(amb, { topVh, sz, faceLeft, gait, sx, kind }) {
  kind = kind || anyLion(); // Lionstar: alle Figuren sind Löwen verschiedener Arten
  const el = document.createElement('div'); el.className = 'walker'; el.style.top = topVh + 'vh'; el.style.setProperty('--sz', sz + 'px');
  el.innerHTML = rigSVG(faceLeft, gait, kind); amb.appendChild(el);
  const w = sz * ASPECT;
  const a = addActor({ el, w, ax: w / 2, gx: B().toGround(sx), v: 0, faceLeft, sz, groundY: vh(topVh) + sz * .985 });
  a.svg = el.querySelector('.uni');
  return a;
}
const SPEED = { walk: 30, gallop: 115 };
function gait(a, g) { a.svg.classList.remove(...GAITS); a.svg.classList.add(g); a.v = SPEED[g] || 0; }
// in Blickrichtung laufen, bis cond() erfüllt ist
function go(a, g, cond) {
  gait(a, g);
  return new Promise(res => { a.step = dt => { a.gx += (a.faceLeft ? -1 : 1) * a.v * dt; if (cond()) { a.step = null; res(); } }; });
}
const goTo = (a, g, gx) => go(a, g, () => a.faceLeft ? a.gx <= gx : a.gx >= gx);
const goOff = (a, g) => go(a, g, () => a.faceLeft ? offLeft(a) : offRight(a));
// umdrehen: anhalten, dann dreht sich das Einhorn sichtbar in die andere Richtung
async function turn(a) { gait(a, 'stand'); await wait(400); a.faceLeft = !a.faceLeft; a.svg.classList.toggle('flip', a.faceLeft); await wait(750); }
// wer nach rechts weg will, trabt erst ein Stück und galoppiert dann davon (die Landschaft zieht ja nach links)
async function leave(a) { if (a.faceLeft) return goOff(a, 'walk'); await go(a, 'walk', (() => { const g0 = a.gx; return () => a.gx > g0 + 30; })()); return goOff(a, 'gallop'); }
// iPhone hochkant im Spiel: Die eigenen Karten verdecken das untere Drittel. Dann laufen die Szenen weiter oben,
// knapp über dem Hinweisfeld (auf Höhe der Stapel), wo man sie wirklich sieht.
function lift() {
  if (innerWidth >= 700 || innerHeight <= innerWidth) return 0;
  const pr = document.querySelector('#app .table .prompt') || document.querySelector('#app .table .mine');
  if (!pr) return 0;
  // Füße (Kopf-Oberkante + ca. 56 px) sollen knapp über dem Hinweisfeld stehen
  const topVh = (pr.getBoundingClientRect().top - 62) / vh(1);
  return Math.max(0, Math.min(35, 59.5 - topVh));
}
const rndTop = () => 57 + Math.random() * 5 - lift();
// schaut zum Spieler, zwinkert mit Glanz und dreht den Kopf wieder weg
async function wink(a) {
  const keep = [...a.svg.classList].find(c => GAITS.includes(c)); if (keep !== 'lie') gait(a, 'stand');
  a.el.classList.add('look'); await wait(900);
  a.el.classList.add('wink'); await wait(900);
  a.el.classList.remove('wink'); await wait(700);
  a.el.classList.remove('look'); await wait(600);
}

// Ein Einhorn galoppiert fröhlich über die Wiese
async function hopper(amb) {
  const ltr = Math.random() < .5, sz = 60 + Math.random() * 16, w = sz * ASPECT;
  const a = unicorn(amb, { topVh: rndTop(), sz, faceLeft: !ltr, gait: 'gallop', sx: ltr ? -w : innerWidth + w });
  await goOff(a, 'gallop'); dropActor(a);
}

// Ein Einhorn schlendert herein, grast in Ruhe (und wandert dabei mit der Wiese mit) und zieht dann weiter
async function grazer(amb) {
  const sz = 64, w = sz * ASPECT;
  const a = unicorn(amb, { topVh: rndTop(), sz, faceLeft: true, gait: 'walk', sx: innerWidth + w });
  await goTo(a, 'walk', B().toGround(innerWidth * (.45 + Math.random() * .35)));
  gait(a, 'stand'); await wait(500); gait(a, 'lie'); await wait(6200); gait(a, 'stand'); await wait(500);
  if (Math.random() < .7) await wink(a);
  if (Math.random() < .5) await turn(a);
  await leave(a); dropActor(a);
}

// Zwei Einhörner laufen aufeinander zu, Kuss mit großem Herz, dann drehen sie sich um und gehen ihrer Wege
async function kiss(amb) {
  const top = rndTop(), sz = 66, w = sz * ASPECT;
  const R = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w });
  const L = unicorn(amb, { topVh: top, sz, faceLeft: false, gait: 'gallop', sx: -w });
  const meet = B().toGround(innerWidth * .62);
  // Nasen treffen sich: Maul liegt bei 0,41·Breite vor der Körpermitte
  const pR = goTo(R, 'walk', meet + .41 * w).then(() => gait(R, 'stand'));
  const pL = (async () => { await goTo(L, 'gallop', meet - .41 * w - 70); await goTo(L, 'walk', meet - .41 * w); gait(L, 'stand'); })();
  await Promise.all([pR, pL]);
  for (const u of [L, R]) u.el.classList.add('kissing');
  const h = document.createElement('div'); h.className = 'hanchor'; h.style.top = `calc(${top}vh - 30px)`; amb.appendChild(h);
  h.innerHTML = '<div class="bigheart"><span>💗</span><i>💕</i><i>💖</i><i>💞</i></div>';
  const ha = addActor({ el: h, w: 0, ax: 0, gx: meet }); setTimeout(() => dropActor(ha), 7000);
  await wait(5200);
  for (const u of [L, R]) u.el.classList.remove('kissing');
  if (Math.random() < .5) await wink(Math.random() < .5 ? L : R);
  await Promise.all([turn(L), turn(R)]);
  await Promise.all([leave(L).then(() => dropActor(L)), leave(R).then(() => dropActor(R))]);
}

// Requisite am Boden (Sofa, Teich): wandert mit der Wiese
function prop(amb, html, cls, w, h, groundY, gx, z = 0) {
  const el = document.createElement('div'); el.className = 'prop ' + cls; el.style.cssText = `width:${w}px;height:${h}px;top:${groundY - h}px;z-index:${z}`;
  el.innerHTML = html; amb.appendChild(el);
  return addActor({ el, w, ax: w / 2, gx });
}
const SOFA_BACK = `<svg viewBox="0 0 200 90"><defs><linearGradient id="sfB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc4e1"/><stop offset="1" stop-color="#f59cc8"/></linearGradient></defs>
  <rect x="12" y="6" width="176" height="56" rx="22" fill="url(#sfB)"/><path d="M58 12 v44 M100 12 v44 M142 12 v44" stroke="#e98bbb" stroke-width="2" opacity=".6"/>
  <circle cx="36" cy="30" r="2.4" fill="#e98bbb"/><circle cx="79" cy="30" r="2.4" fill="#e98bbb"/><circle cx="121" cy="30" r="2.4" fill="#e98bbb"/><circle cx="164" cy="30" r="2.4" fill="#e98bbb"/></svg>`;
const SOFA_FRONT = `<svg viewBox="0 0 200 90"><defs><linearGradient id="sfF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6ea"/><stop offset="1" stop-color="#f7a8cf"/></linearGradient></defs>
  <rect x="14" y="50" width="172" height="26" rx="10" fill="url(#sfF)"/><path d="M20 52 Q100 46 180 52" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>
  <rect x="0" y="36" width="30" height="42" rx="14" fill="#f9b3d6"/><rect x="170" y="36" width="30" height="42" rx="14" fill="#f9b3d6"/>
  <ellipse cx="15" cy="40" rx="13" ry="6" fill="#ffd9ec"/><ellipse cx="185" cy="40" rx="13" ry="6" fill="#ffd9ec"/>
  <rect x="22" y="76" width="7" height="12" rx="3" fill="#d9a36f"/><rect x="171" y="76" width="7" height="12" rx="3" fill="#d9a36f"/>
  <circle cx="54" cy="62" r="2" fill="#fff" opacity=".8"/><circle cx="148" cy="62" r="2" fill="#fff" opacity=".8"/></svg>`;
const MINIBOW = `<svg viewBox="0 0 40 24"><g fill="none" stroke-linecap="round" stroke-width="3.2">
  <path d="M4 22 A16 16 0 0 1 36 22" stroke="#ff8fb0"/><path d="M8 22 A12 12 0 0 1 32 22" stroke="#ffd27a"/><path d="M12 22 A8 8 0 0 1 28 22" stroke="#8fe0a8"/><path d="M16 22 A4 4 0 0 1 24 22" stroke="#9fc8ff"/></g>
  <circle cx="5" cy="22" r="3.4" fill="#fff"/><circle cx="35" cy="22" r="3.4" fill="#fff"/></svg>`;


// ---------- Einhorn frontal auf dem Sofa sitzend (Blick zum Spieler); Sitzfläche bei y = 0 ----------
const SITTER = `<svg viewBox="-60 -152 120 192" overflow="visible">${DEFS}
  <g class="stl" style="transform-origin:20px -14px"><path d="M18 -12 C40 -16 54 -34 50 -54 C60 -36 58 -10 40 0 C34 4 26 2 18 -2Z" fill="url(#uMane)"/></g>
  <ellipse cx="0" cy="-34" rx="27" ry="33" fill="url(#uBody)"/><ellipse cx="0" cy="-26" rx="15" ry="19" fill="#fff" opacity=".8"/>
  <g class="sleg l" style="transform-origin:-14px 2px"><ellipse cx="-14" cy="-4" rx="12" ry="9" fill="url(#uBody)"/><rect x="-20" y="-2" width="11" height="30" rx="5" fill="#f3ebfb"/><ellipse cx="-14.5" cy="31" rx="7.5" ry="4.5" fill="#cfb0ec"/></g>
  <g class="sleg r" style="transform-origin:14px 2px"><ellipse cx="14" cy="-4" rx="12" ry="9" fill="url(#uBody)"/><rect x="9" y="-2" width="11" height="30" rx="5" fill="#f3ebfb"/><ellipse cx="14.5" cy="31" rx="7.5" ry="4.5" fill="#cfb0ec"/></g>
  <g class="book"><g class="bk"><path d="M-22 -40 L0 -36 L0 -14 L-22 -18Z" fill="#ff9ec8"/><path d="M22 -40 L0 -36 L0 -14 L22 -18Z" fill="#c9a7ff"/>
    <path d="M-19 -37 L-2 -34 L-2 -17 L-19 -20Z M19 -37 L2 -34 L2 -17 L19 -20Z" fill="#fffaf2"/>
    <path d="M-16 -31 L-5 -29 M-16 -27 L-5 -25 M-16 -23 L-7 -21.5 M5 -29 L16 -31 M5 -25 L16 -27 M7 -21.5 L16 -23" stroke="#cdbbe6" stroke-width="1"/>
    <g class="pg" style="transform-origin:0px -26px"><path d="M2 -34 L19 -37 L19 -20 L2 -17Z" fill="#fff"/></g></g></g>
  <g class="sarm l" style="transform-origin:-19px -50px"><path d="M-25 -52 C-29 -40 -27 -26 -22 -16 L-13 -17 C-15 -28 -14 -40 -11 -50Z" fill="url(#uBody)"/><ellipse cx="-17.5" cy="-15" rx="6" ry="4" fill="#cfb0ec"/></g>
  <g class="sarm r" style="transform-origin:19px -50px"><path d="M25 -52 C29 -40 27 -26 22 -16 L13 -17 C15 -28 14 -40 11 -50Z" fill="url(#uBody)"/><ellipse cx="17.5" cy="-15" rx="6" ry="4" fill="#cfb0ec"/></g>
  <g class="shd" style="transform-origin:0px -62px">
    <path d="M-12 -66 C-30 -70 -34 -50 -30 -36 C-26 -48 -22 -56 -14 -58Z M12 -66 C30 -70 34 -50 30 -36 C26 -48 22 -56 14 -58Z" fill="url(#uMane)"/>
    <rect x="-11" y="-72" width="22" height="16" rx="8" fill="url(#uBody)"/>
    <g transform="translate(-100 4)"><g class="hf on">
      <path d="M86 -116 L84 -138 L96 -119Z M114 -116 L116 -138 L104 -119Z" fill="#fff"/><path d="M87 -119 L86 -132 L93 -120Z M113 -119 L114 -132 L107 -120Z" fill="#ffd6e8"/>
      <path d="M100 -124 C117 -124 123 -110 121 -94 C119 -78 114 -64 100 -60 C86 -64 81 -78 79 -94 C77 -110 83 -124 100 -124Z" fill="#fff"/>
      <ellipse cx="100" cy="-68" rx="13" ry="9" fill="#ffe3ef"/><ellipse cx="95" cy="-67" rx="1.8" ry="2.4" fill="#c99ab8"/><ellipse cx="105" cy="-67" rx="1.8" ry="2.4" fill="#c99ab8"/>
      <path class="smile" d="M95 -61.5 Q100 -58 105 -61.5" stroke="#d9a3c0" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="86" cy="-84" rx="5" ry="3" fill="#ffc8de" opacity=".85"/><ellipse cx="114" cy="-84" rx="5" ry="3" fill="#ffc8de" opacity=".85"/>
      <g class="ey2"><ellipse cx="90" cy="-97" rx="4.6" ry="5.6" fill="#4a3b6b"/><circle cx="91.6" cy="-99.4" r="1.7" fill="#fff"/>
        <path d="M85.5 -101 L83 -104 M88 -102.6 L87 -106 M91 -102.8 L91.5 -106.3" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/></g>
      <g class="wo"><ellipse cx="110" cy="-97" rx="4.6" ry="5.6" fill="#4a3b6b"/><circle cx="111.6" cy="-99.4" r="1.7" fill="#fff"/>
        <path d="M114.5 -101 L117 -104 M112 -102.6 L113 -106 M109 -102.8 L108.5 -106.3" stroke="#4a3b6b" stroke-width="1.1" stroke-linecap="round"/></g>
      <path class="wc" d="M105 -97 Q110 -93 115.5 -97.5 M114.5 -97 L117.5 -99" stroke="#4a3b6b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M95 -122 L100 -172 L105 -122Z" fill="url(#uHorn)" stroke="#f0c070" stroke-width="1"/>
      <path d="M96 -132 L104 -136 M97 -145 L103 -148 M98 -157 L102 -159" stroke="#e9b660" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M100 -123 C90 -122 84 -114 86 -104 C90 -110 96 -114 102 -114 C106 -114 112 -112 114 -106 C116 -114 110 -123 100 -123Z" fill="url(#uMane)"/>
      <path class="gl" d="M124 -112 L126 -106 L132 -104 L126 -102 L124 -96 L122 -102 L116 -104 L122 -106Z" fill="#fff"/>
      <circle class="bub" cx="100" cy="-62" r="7" fill="#ff9ec8" opacity=".85" stroke="#fff" stroke-width="1"/>
    </g></g>
  </g>
</svg>`;
const SIT_ACTS = ['wave', 'read', 'bubble', 'snack', 'wave', 'read'];
async function sitDo(el, act) {
  if (act === 'snack') {
    const b = document.createElement('div'); b.className = 'minibow front'; b.innerHTML = MINIBOW; el.appendChild(b);
    el.classList.add('nom2'); await wait(5200); el.classList.remove('nom2'); b.remove(); return;
  }
  el.classList.add(act); await wait(act === 'read' ? 7000 : act === 'bubble' ? 3600 : 3200); el.classList.remove(act); await wait(400);
}

// Sofa-Szene: das Sofa zieht mit der Wiese herein, ein oder zwei Einhörner kommen, hüpfen hinauf, chillen und naschen einen Mini-Regenbogen
async function sofa(amb) {
  const two = Math.random() < .55, sz = 60, w = sz * ASPECT, top = 58 - lift() + Math.random() * 3, groundY = vh(top) + sz * .985;
  const SW = two ? w * 1.75 : w * 1.25, SH = SW * .45;
  const gx = B().toGround(innerWidth + SW / 2 + 10);
  const back = prop(amb, SOFA_BACK, 'sofa', SW, SH, groundY + 2, gx, 0);
  await wait(4500); // erst wenn das Sofa ein Stück zu sehen ist, kommen die Einhörner
  const us = [];
  const seats = two ? [gx - SW * .2, gx + SW * .22] : [gx];
  for (let i = 0; i < seats.length; i++) {
    const u = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + SW + w * (1 + i * 1.1) });
    u.el.style.zIndex = 1; us.push(u);
  }
  const front = prop(amb, SOFA_FRONT, 'sofa', SW, SH, groundY + 2, gx, 2);
  // manchmal liegt ein Löwe gemütlich vor dem Sofa
  let leo = null;
  if (Math.random() < .5) {
    const lz = sz * .85, lw = lz * ASPECT;
    leo = unicorn(amb, { topVh: top + 2.2, sz: lz, faceLeft: true, gait: 'walk', sx: innerWidth + SW + w * 2.6 });
    leo.el.style.zIndex = 3;
    goTo(leo, 'walk', gx - SW * .1).then(async () => { gait(leo, 'stand'); await wait(500); gait(leo, 'lie'); await wait(6000); await wink(leo); });
  }
  // hinlaufen, kurz vor dem Sofa stehen bleiben, mit einem Hüpfer hinauf
  await Promise.all(us.map(async (u, i) => {
    await goTo(u, 'walk', seats[i] + w * .55 + 6);
    gait(u, 'stand'); await wait(500 + i * 700);
    const g0 = u.gx, g1 = seats[i], liftY = -SH * .42; const t0 = performance.now(), D = 900;
    u.el.classList.add('hopup');
    await new Promise(res => { u.step = () => { const k = Math.min(1, (performance.now() - t0) / D), e = k * k * (3 - 2 * k);
      u.gx = g0 + (g1 - g0) * e; u.dy = liftY * e - Math.sin(k * Math.PI) * sz * .35; if (k >= 1) { u.step = null; res(); } }; });
    u.el.classList.remove('hopup'); gait(u, 'stand');
  }));
  // umdrehen zum Spieler: frontal aufs Polster setzen, die Beine baumeln lassen
  const seatY = groundY + 2 - SH * .444, S = sz * 1.25;
  const sitters = us.map((u, i) => {
    const el = document.createElement('div'); el.className = 'sitter'; el.style.cssText = `height:${S}px;width:${S * 120 / 192}px;top:${seatY - S * 152 / 192}px;z-index:3`;
    el.innerHTML = SITTER; amb.appendChild(el);
    return addActor({ el, w: S * 120 / 192, ax: S * 60 / 192, gx: seats[i] });
  });
  await wait(200);
  us.forEach(u => u.el.classList.add('vanish')); sitters.forEach(t => t.el.classList.add('appear'));
  await wait(700);
  // jeder macht ein paar lustige Dinge: winken, lesen, Kaugummiblase, Regenbogen naschen, zwinkern
  await Promise.all(sitters.map(async (t, i) => {
    await wait(i * 1300);
    const acts = shuffleArr([...new Set(SIT_ACTS)]).slice(0, 2);
    for (const a of acts) { await sitDo(t.el, a); await wait(600 + Math.random() * 900); }
    t.el.classList.add('wink'); await wait(1100); t.el.classList.remove('wink'); await wait(500);
  }));
  // zurück in die Seitenansicht
  sitters.forEach(t => t.el.classList.remove('appear')); us.forEach(u => u.el.classList.remove('vanish'));
  await wait(600); sitters.forEach(dropActor);
  // aufstehen, runterhüpfen und weiterziehen
  for (const [i, u] of us.entries()) {
    await wait(i * 900);
    gait(u, 'stand');
    const g0 = u.gx, g1 = seats[0] - SW * .5 - w * .4 - i * 8, y0 = u.dy; const t0 = performance.now(), D = 900;
    await new Promise(res => { u.step = () => { const k = Math.min(1, (performance.now() - t0) / D), e = k * k * (3 - 2 * k);
      u.gx = g0 + (g1 - g0) * e; u.dy = y0 * (1 - e) - Math.sin(k * Math.PI) * sz * .3; if (k >= 1) { u.step = null; u.dy = 0; res(); } }; });
    leave(u).then(() => dropActor(u));
  }
  if (leo) { await wait(800); gait(leo, 'stand'); await wait(600); leave(leo).then(() => dropActor(leo)); }
  // Sofa zieht mit der Wiese hinaus
  await new Promise(res => { back.step = () => { if (offLeft(back)) { back.step = null; res(); } }; });
  dropActor(back); dropActor(front);
}

// Trink-Szene: ein kleiner Teich zieht herein, ein Einhorn kommt und schlürft ein bisschen Wasser
const POND = `<svg viewBox="0 0 160 40"><defs><radialGradient id="pdW" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#e8f7ff"/><stop offset=".7" stop-color="#a9d8f7"/><stop offset="1" stop-color="#8cc4ee"/></radialGradient></defs>
  <ellipse cx="80" cy="22" rx="78" ry="16" fill="#8fcf9a"/><ellipse cx="80" cy="21" rx="70" ry="12.5" fill="url(#pdW)"/>
  <path d="M40 17 Q60 14 74 17 M92 24 Q108 21 122 24" stroke="#fff" stroke-width="1.6" opacity=".8" fill="none" stroke-linecap="round"/>
  <g class="rip"><ellipse cx="0" cy="0" rx="8" ry="2.4" fill="none" stroke="#fff" stroke-width="1.2"/></g>
  <path d="M10 22 q-2 -14 2 -20 M14 23 q0 -12 5 -16 M150 22 q2 -14 -2 -20" stroke="#6fae7e" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="12" cy="4" rx="2.2" ry="5" fill="#b98a6a"/><circle cx="128" cy="14" r="3" fill="#fff"/><circle cx="128" cy="14" r="1.2" fill="#ffd27a"/></svg>`;
async function drink(amb) {
  const sz = 64, w = sz * ASPECT, top = 58 - lift() + Math.random() * 3, groundY = vh(top) + sz * .985;
  const PW = w * 1.1, PH = PW * .25;
  const gx = B().toGround(innerWidth + PW / 2 + 10);
  const pond = prop(amb, POND, 'pond', PW, PH, groundY + PH * .55, gx, 2);
  await wait(4000);
  const u = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w * .6 });
  u.el.style.zIndex = 1;
  // Maul über der rechten Teichhälfte
  await goTo(u, 'walk', gx + PW * .2 + w * .41);
  gait(u, 'stand'); await wait(600);
  gait(u, 'drink'); pond.el.classList.add('sip');
  pond.el.querySelector('.rip').setAttribute('transform', 'translate(112 19)');
  await wait(7000);
  pond.el.classList.remove('sip'); gait(u, 'stand'); await wait(900);
  if (Math.random() < .6) await wink(u);
  if (Math.random() < .4) await turn(u);
  leave(u).then(() => dropActor(u));
  await new Promise(res => { pond.step = () => { if (offLeft(pond)) { pond.step = null; res(); } }; });
  dropActor(pond);
}

// Häschen hoppelt über die Wiese, macht Pausen und schnuppert
const BUNNY = `<svg viewBox="0 0 60 50" overflow="visible"><defs><radialGradient id="bnF" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f7f1fc"/><stop offset="1" stop-color="#e4d8f3"/></radialGradient></defs>
  <ellipse cx="30" cy="47.5" rx="20" ry="2.6" fill="#5a4a8c" opacity=".16"/>
  <g class="bb"><ellipse cx="20" cy="44" rx="8" ry="3.4" fill="#efe6f8"/>
  <path d="M12 36 C10 24 20 18 32 20 C42 22 46 30 44 38 C42 44 34 46 24 45 C16 44 13 41 12 36Z" fill="url(#bnF)"/>
  <circle cx="11" cy="32" r="5.2" fill="#fff"/><circle cx="10" cy="31" r="2.6" fill="#fff" opacity=".9"/>
  <path d="M18 26 C22 22 30 21 36 23" stroke="#fff" stroke-width="2.4" opacity=".9" fill="none" stroke-linecap="round"/>
  <g class="be" style="transform-origin:44px 18px"><ellipse cx="42" cy="8" rx="3.6" ry="10.5" fill="url(#bnF)" transform="rotate(-14 42 8)"/><ellipse cx="48.5" cy="9" rx="3.4" ry="10" fill="url(#bnF)" transform="rotate(12 48.5 9)"/>
  <ellipse cx="48.5" cy="9.5" rx="1.7" ry="7.2" fill="#ffcfe2" transform="rotate(12 48.5 9.5)"/></g>
  <path d="M36 22 C38 14 50 13 54 20 C57 25 55 31 49 32 C42 33 36 29 36 22Z" fill="url(#bnF)"/>
  <circle cx="47.5" cy="21.5" r="2" fill="#3f3260"/><circle cx="48.2" cy="20.8" r=".7" fill="#fff"/>
  <g class="nz"><ellipse cx="54.6" cy="25.6" rx="1.6" ry="1.2" fill="#ff9ec8"/></g>
  <path d="M54 27 L60 26 M54 27.5 L59.5 29 M53.5 28 L58 31" stroke="#cbbbe0" stroke-width=".5"/>
  <ellipse cx="50" cy="27.5" rx="2.6" ry="1.4" fill="#ffd6e8" opacity=".8"/>
  <ellipse cx="38" cy="44.5" rx="5.5" ry="2.6" fill="#f3ecfb"/></g></svg>`;
async function bunny(amb) {
  const s = 26, gy = vh(66 + Math.random() * 10);
  const el = document.createElement('div'); el.className = 'bunny'; el.style.cssText = `top:${gy - s}px;width:${s * 1.2}px;height:${s}px`;
  el.innerHTML = `<div class="bn">${BUNNY}</div>`; amb.appendChild(el);
  const a = addActor({ el, w: s * 1.2, ax: s * .6, gx: B().toGround(innerWidth + 20) });
  const bn = el.firstChild; bn.style.transform = 'scaleX(-1)'; bn.style.transformOrigin = '50% 95%'; bn.style.transition = 'transform .09s';
  while (!offLeft(a)) {
    const hops = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < hops; i++) {
      const g0 = a.gx, t0 = performance.now(), D = 380;
      // Absprung: strecken und nach vorn kippen, Landung: kurz zusammenstauchen
      await new Promise(res => { a.step = () => { const k = Math.min(1, (performance.now() - t0) / D), up = Math.sin(k * Math.PI);
        a.gx = g0 - 34 * k; a.dy = -up * 12;
        bn.style.transform = `scaleX(-1) rotate(${(k < .5 ? -14 : 12) * up}deg) scale(${1 + .14 * up}, ${1 - .08 * up})`;
        if (k >= 1) { a.step = null; a.dy = 0; res(); } }; });
      bn.style.transform = 'scaleX(-1) scale(1.08,.9)'; await wait(90); bn.style.transform = 'scaleX(-1)';
    }
    el.classList.add('sniff'); await wait(1200 + Math.random() * 2200); el.classList.remove('sniff');
  }
  dropActor(a);
}

// ---------- Himmel: kleiner bunter Doppeldecker mit Regenbogenspur und Looping, Heißluftballon ----------
const PLANE = `<svg viewBox="0 0 80 44"><g class="pl">
  <rect x="22" y="6" width="34" height="5" rx="2.5" fill="#ff9ec8"/><path d="M30 11 L28 24 M48 11 L50 24" stroke="#b98aff" stroke-width="1.6"/>
  <path d="M10 20 Q12 14 26 15 L58 16 Q66 17 68 22 Q66 28 58 28 L24 28 Q12 27 10 20Z" fill="#ffe27a"/>
  <path d="M10 20 L4 12 L12 13 L16 18Z" fill="#8fd3ff"/><path d="M8 21 L2 24 L12 24Z" fill="#b38bff"/>
  <rect x="20" y="25" width="38" height="5" rx="2.5" fill="#ff9ec8"/><circle cx="34" cy="33" r="3.2" fill="#7a6aa8"/><path d="M34 28 L34 32" stroke="#7a6aa8" stroke-width="1.4"/>
  <path d="M38 15 Q41 8 46 15Z" fill="#cfefff" opacity=".9"/><path d="M41 12 L45 3 L44 12Z" fill="#ffd98a"/><path d="M39 13 Q38 8 42 7" stroke="#ff9ec8" stroke-width="2" fill="none"/>
  <circle cx="69" cy="22" r="2.6" fill="#fff"/><ellipse class="prp" cx="71" cy="22" rx="1.6" ry="9" fill="#ffffff" opacity=".75"/>
  <circle cx="26" cy="21" r="2" fill="#ff8fb0"/><circle cx="50" cy="21" r="2" fill="#8fe0a8"/></g></svg>`;
const BOWCOLS = ['#ff9ab0', '#ffc28a', '#ffe98a', '#a8e6a0', '#9fd2ff', '#c4a8ff'];
async function plane(amb) {
  const el = document.createElement('div'); el.className = 'plane'; el.innerHTML = PLANE; amb.appendChild(el);
  const ltr = Math.random() < .5, W = innerWidth, sp = 70; // px/s
  let y0 = vh(10 + Math.random() * 14);
  const loopAt = W * (.3 + Math.random() * .4), R = 34;
  let x = ltr ? -90 : W + 90, phase = 0, ang = 0, lt = performance.now(), trailT = 0, hue = 0, loopA = 0, t0 = lt;
  let dir = ltr ? 1 : -1, back = false;
  await new Promise(res => {
    const a = addActor({ el, step() {
      const now = performance.now(), dt = Math.min(.05, (now - lt) / 1000); lt = now;
      let y, rot;
      if (phase === 0 || phase === 2) {
        x += dir * sp * dt; y = y0 + Math.sin((now - t0) / 1400) * 10; rot = Math.cos((now - t0) / 1400) * 6 * dir;
        if (phase === 0 && (ltr ? x >= loopAt : x <= loopAt)) { phase = 1; loopA = 0; }
        if (phase === 2 && (x < -100 || x > W + 100)) {
          // manchmal dreht der kleine Flieger draußen um und kommt noch einmal zurück, etwas tiefer
          if (!back && Math.random() < .6) { back = true; dir = -dir; y0 += vh(6); x = dir > 0 ? -95 : W + 95; }
          else { a.step = null; dropActor(a); res(); return; }
        }
      } else {
        // Looping: einmal rundherum, nach oben
        loopA += dt * sp / R; const k = Math.min(loopA, Math.PI * 2);
        x = loopAt + dir * Math.sin(k) * R; y = y0 + Math.sin((now - t0) / 1400) * 10 - (1 - Math.cos(k)) * R; rot = -k * 180 / Math.PI * dir;
        if (loopA >= Math.PI * 2) phase = 2;
      }
      el.style.transform = `translate3d(${x - 30}px,${y - 16}px,0) rotate(${rot}deg) scaleX(${dir})`;
      trailT += dt;
      if (trailT > .07) { trailT = 0; hue = (hue + 1) % BOWCOLS.length; spark(amb, x - dir * 22, y + 4, BOWCOLS[hue]); }
    } });
  });
}
function spark(amb, x, y, col) {
  const d = document.createElement('i'); d.className = Math.random() < .15 ? 'trail star' : 'trail'; d.style.cssText = `left:${x}px;top:${y}px;--c:${col}`;
  if (d.className.includes('star')) d.textContent = '✦';
  amb.appendChild(d); setTimeout(() => d.remove(), 1800);
}
const BALLOON = `<svg viewBox="0 0 60 90"><defs><clipPath id="bc"><path d="M30 2 C8 2 2 20 4 34 C6 48 20 58 24 66 L36 66 C40 58 54 48 56 34 C58 20 52 2 30 2Z"/></clipPath></defs>
  <g clip-path="url(#bc)"><rect x="0" y="0" width="60" height="70" fill="#ffd6e8"/><rect x="10" y="0" width="9" height="70" fill="#c9b6ff"/><rect x="26" y="0" width="9" height="70" fill="#fff3b0"/><rect x="42" y="0" width="9" height="70" fill="#b8ecd0"/></g>
  <path d="M14 14 Q20 8 28 7" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>
  <path d="M24 66 L25 76 M36 66 L35 76" stroke="#b39a7a" stroke-width="1"/><rect x="23" y="76" width="14" height="10" rx="2" fill="#d9a36f"/><path d="M23 79 H37" stroke="#b8865a" stroke-width="1"/>
  <circle cx="30" cy="74" r="2.4" fill="#fff"/><path d="M30 72 L31.5 67 L31 72Z" fill="#ffd98a"/></svg>`;
async function balloon(amb) {
  const el = document.createElement('div'); el.className = 'balloon'; el.innerHTML = `<div class="bl">${BALLOON}</div>`; amb.appendChild(el);
  const ltr = Math.random() < .5, y0 = vh(18 + Math.random() * 12), D = 70000, t0 = performance.now();
  await new Promise(res => {
    const a = addActor({ el, step() {
      const k = (performance.now() - t0) / D; if (k >= 1) { a.step = null; dropActor(a); res(); return; }
      const x = ltr ? -60 + (innerWidth + 120) * k : innerWidth + 60 - (innerWidth + 120) * k;
      el.style.transform = `translate3d(${x - 20}px,${y0 - k * vh(10)}px,0)`;
    } });
  });
}


// ---------- Rakete: ein Schacht öffnet sich in der Wiese, eine glitzernde Regenbogen-Rakete fährt hoch und startet ----------
const ROCKET_SVG = `<svg viewBox="-14 0 68 104" overflow="visible"><defs>
  <linearGradient id="rkB" x1="0" x2="1"><stop offset="0" stop-color="#ffa6d2"/><stop offset=".35" stop-color="#fff"/><stop offset=".6" stop-color="#ffd1ea"/><stop offset="1" stop-color="#c9a7ff"/></linearGradient>
  <linearGradient id="rkN" x1="0" x2="1"><stop offset="0" stop-color="#ff7fb4"/><stop offset=".4" stop-color="#ffc2e0"/><stop offset="1" stop-color="#e07ad0"/></linearGradient>
  <clipPath id="rkC"><path d="M20 2 C30 14 33 34 33 60 L33 78 L7 78 L7 60 C7 34 10 14 20 2Z"/></clipPath></defs>
  <path d="M7 56 L-6 80 L-4 84 L7 77Z" fill="#c9a7ff"/><path d="M33 56 L46 80 L44 84 L33 77Z" fill="#a98cf0"/>
  <path d="M20 2 C30 14 33 34 33 60 L33 78 L7 78 L7 60 C7 34 10 14 20 2Z" fill="url(#rkB)"/>
  <g clip-path="url(#rkC)"><path d="M0 0 H40 V22 C30 18 10 18 0 22Z" fill="url(#rkN)"/>
    <rect x="0" y="60" width="40" height="3" fill="#ff8fb0"/><rect x="0" y="63" width="40" height="3" fill="#ffc27a"/><rect x="0" y="66" width="40" height="3" fill="#ffe27a"/>
    <rect x="0" y="69" width="40" height="3" fill="#9fe0a0"/><rect x="0" y="72" width="40" height="3" fill="#8fc8ff"/><rect x="0" y="75" width="40" height="3" fill="#b79cff"/>
    <rect class="shine" x="-30" y="-10" width="10" height="120" fill="#fff" opacity=".7" transform="rotate(20)"/></g>
  <circle cx="20" cy="40" r="7.5" fill="#fff"/><circle cx="20" cy="40" r="5.6" fill="#a9dcff"/><path d="M17 37 Q19 35 22 36" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M20 35.5 L21.4 41 L18.6 41Z" fill="#ffd98a"/>
  <rect x="12" y="78" width="16" height="6" rx="2" fill="#b9a6d6"/>
  <g class="gls" fill="#fff"><path d="M12 30 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1Z"/><path d="M28 52 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8Z"/><path d="M23 14 l.7 1.6 1.6 .7 -1.6 .7 -.7 1.6 -.7 -1.6 -1.6 -.7 1.6 -.7Z"/></g>
</svg>`;
const HATCH_SVG = `<svg viewBox="0 0 120 36" overflow="visible"><defs><radialGradient id="htH" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".35" stop-color="#7b5bb0"/><stop offset="1" stop-color="#2e2150"/></radialGradient>
  <linearGradient id="htD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad89c"/><stop offset="1" stop-color="#7cc48a"/></linearGradient></defs>
  <ellipse cx="60" cy="18" rx="40" ry="10" fill="url(#htH)"/>
  <ellipse class="glow" cx="60" cy="18" rx="40" ry="10" fill="none" stroke="#ffd1ec" stroke-width="2"/>
  <g class="lights" fill="#fff6a8"><circle cx="22" cy="18" r="1.4"/><circle cx="36" cy="26" r="1.4"/><circle cx="60" cy="28.5" r="1.4"/><circle cx="84" cy="26" r="1.4"/><circle cx="98" cy="18" r="1.4"/></g>
  <g class="dl"><path d="M20 18 A40 10 0 0 1 60 8 L60 28 A40 10 0 0 1 20 18Z" fill="url(#htD)"/><path d="M58 9 V27" stroke="#6fb07e" stroke-width="1.2"/></g>
  <g class="dr"><path d="M100 18 A40 10 0 0 0 60 8 L60 28 A40 10 0 0 0 100 18Z" fill="url(#htD)"/><path d="M62 9 V27" stroke="#6fb07e" stroke-width="1.2"/></g>
</svg>`;
// Grasbüschel und Blümchen rund um den Schacht – sie wackeln im Luftstoß
const TUFTS = `<svg viewBox="0 0 120 36" overflow="visible">${[[6, 20, '#ff9ec8'], [14, 30, null], [26, 33, '#fff'], [42, 35, null], [78, 35, '#ffd27a'], [94, 33, null], [106, 30, '#9fd2ff'], [114, 21, null], [50, 34, '#c9a7ff'], [70, 34.5, null]].map(([x, y, f], i) =>
  `<g class="tuft" style="transform-origin:${x}px ${y}px;animation-delay:${(i % 4) * -.12}s"><path d="M${x} ${y} q-2 -7 -4 -9 M${x} ${y} q0 -8 1 -11 M${x} ${y} q2 -6 5 -8" stroke="#6fae7e" stroke-width="1.4" fill="none" stroke-linecap="round"/>${f ? `<circle cx="${x + 1}" cy="${y - 11}" r="2.4" fill="${f}"/><circle cx="${x + 1}" cy="${y - 11}" r=".9" fill="#ffe98a"/>` : ''}</g>`).join('')}</svg>`;
async function rocket(amb) {
  const top = 58.5 - lift() + Math.random() * 2, groundY = vh(top) + 50, HW = 120, HH = HW * .3, RW = 38, RH = RW * 104 / 68 * 1.04;
  const gx = B().toGround(innerWidth * (.62 + Math.random() * .2));
  const site = document.createElement('div'); site.className = 'rsite'; site.style.cssText = `width:${HW}px;height:${HH}px;top:${groundY - HH / 2}px`;
  site.innerHTML = `${HATCH_SVG}<div class="rclip"><div class="rk"><div class="beam"></div>${ROCKET_SVG}</div></div><div class="tufts">${TUFTS}</div>`;
  amb.appendChild(site);
  const S = addActor({ el: site, w: HW, ax: HW / 2, gx });
  const clip = site.querySelector('.rclip'), rk = site.querySelector('.rk');
  clip.style.cssText = `left:${HW / 2 - RW}px;width:${RW * 2}px;bottom:${HH / 2}px;height:${RH + 400}px`;
  rk.style.cssText = `width:${RW}px;height:${RH}px;left:${RW / 2}px;transform:translateY(${RH + 6}px)`;
  requestAnimationFrame(() => site.classList.add('show'));
  await wait(1400);
  site.classList.add('open'); await wait(1600);
  // langsam aus dem Schacht hochfahren
  rk.style.transition = 'transform 4.2s cubic-bezier(.4,0,.3,1)'; rk.style.transform = 'translateY(0)';
  await wait(4600);
  // Zündung: Regenbogenstrahl, Luftstoß, Gras und Blumen wackeln
  site.classList.add('ignite'); rk.classList.add('ignite');
  const puff = () => { for (let i = 0; i < 7; i++) { const p = document.createElement('i'); p.className = 'puff2'; const a = (i / 6 - .5) * 2.6;
    p.style.cssText = `left:${HW / 2}px;top:${HH / 2}px;--dx:${Math.sin(a) * (40 + Math.random() * 25)}px;--dy:${-Math.abs(Math.cos(a)) * 8 - 4}px;--s:${.7 + Math.random() * .8};animation-delay:${Math.random() * .25}s`;
    site.appendChild(p); setTimeout(() => p.remove(), 2200); } };
  puff(); setTimeout(puff, 700);
  await wait(1700);
  // Start: die Rakete löst sich vom Boden und fliegt in die Ferne
  const r0 = rk.getBoundingClientRect();
  const fly = document.createElement('div'); fly.className = 'rkfly ignite'; fly.innerHTML = rk.innerHTML; fly.style.cssText = `width:${RW}px;height:${RH}px`;
  amb.appendChild(fly); rk.style.visibility = 'hidden'; site.classList.add('lifted');
  const x0 = r0.left, y0 = r0.top, dir = Math.random() < .5 ? -1 : 1, T = 9000, t0 = performance.now();
  let trailT = 0, hue = 0, last = t0;
  await new Promise(res => {
    const A = addActor({ el: fly, step() {
      const now = performance.now(), k = Math.min(1, (now - t0) / T), dt = (now - last) / 1000; last = now;
      const up = (k * k * .55 + k * .45) * (y0 + RH * 2), side = dir * Math.pow(k, 2.2) * innerWidth * .28;
      const sc = 1 - .86 * Math.pow(k, .8), x = x0 + side, y = y0 - up;
      fly.style.transform = `translate3d(${x}px,${y}px,0) rotate(${dir * k * 18}deg) scale(${sc})`;
      fly.style.opacity = k > .85 ? (1 - k) / .15 : 1;
      trailT += dt; if (trailT > .06 && k < .9) { trailT = 0; hue = (hue + 1) % BOWCOLS.length; spark(amb, x + RW / 2, y + RH * sc + 2, BOWCOLS[hue]); }
      if (k >= 1) { A.step = null; dropActor(A); res(); }
    } });
  });
  // ein letztes Funkeln weit oben, dann schließt sich der Schacht wieder
  site.classList.remove('ignite'); site.classList.remove('open');
  await wait(1800); site.classList.remove('show'); await wait(1200); dropActor(S);
}

// Löwen: zwei kommen angerannt, hüpfen übermütig, klatschen sich ab (High Five), zwinkern dir zu und rennen weiter
const hop = (a, h, ms) => new Promise(res => { const t0 = performance.now(), prev = a.step;
  const tick = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.dy = -Math.sin(k * Math.PI) * h; if (k < 1) requestAnimationFrame(tick); else { a.dy = 0; res(); } }; requestAnimationFrame(tick); });
const slide = (a, dx, ms) => new Promise(res => { const g0 = a.gx, t0 = performance.now();
  a.step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.gx = g0 + dx * k * k * (3 - 2 * k); if (k >= 1) { a.step = null; res(); } }; });
async function lions(amb) {
  const top = rndTop(), sz = 56, w = sz * ASPECT;
  const L = unicorn(amb, { topVh: top, sz, faceLeft: false, gait: 'gallop', sx: -w });
  const R = unicorn(amb, { topVh: top + .8, sz, faceLeft: true, gait: 'gallop', sx: innerWidth + w });
  R.el.style.zIndex = 1;
  const meet = B().toGround(innerWidth * .55), gap = w * .44;
  // unterwegs ein, zwei Freudensprünge
  setTimeout(() => hop(L, sz * .5, 520), 900); setTimeout(() => hop(R, sz * .45, 520), 1500);
  await Promise.all([goTo(L, 'gallop', meet - gap).then(() => gait(L, 'stand')), goTo(R, 'gallop', meet + gap).then(() => gait(R, 'stand'))]);
  await wait(300);
  // aufrichten und Pfoten abklatschen
  gait(L, 'rear'); gait(R, 'rear');
  // beim Aufrichten aufeinander zu, damit sich die Pfoten treffen
  await Promise.all([slide(L, w * .2, 450), slide(R, -w * .2, 450)]); await wait(200);
  const s = document.createElement('div'); s.className = 'hanchor'; s.style.top = `calc(${top}vh + ${sz * .05}px)`; amb.appendChild(s);
  s.innerHTML = '<div class="hifive"><b>✦</b><i>✨</i><i>⭐</i><i>✨</i></div>';
  const sa = addActor({ el: s, w: 0, ax: 0, gx: meet }); setTimeout(() => dropActor(sa), 1800);
  await wait(900);
  gait(L, 'stand'); gait(R, 'stand'); await Promise.all([slide(L, -w * .2, 450), slide(R, w * .2, 450)]);
  await Promise.all([wink(L), (async () => { await wait(250); await wink(R); })()]);
  // weiterrennen, jeder in seine Richtung (aneinander vorbei)
  await Promise.all([goOff(L, 'gallop').then(() => dropActor(L)), goOff(R, 'gallop').then(() => dropActor(R))]);
}

// Zwei Löwen schlendern herein, legen sich nebeneinander und kuscheln (kleine Herzchen), dann ziehen sie gemeinsam weiter
async function lionCuddle(amb) {
  const top = rndTop() + 1, sz = 52, w = sz * ASPECT;
  const A = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: Math.random() < .5 ? 'gold' : 'dusk' });
  const Bq = unicorn(amb, { topVh: top + .9, sz: sz * .92, faceLeft: false, gait: 'walk', sx: innerWidth + w * 2.4, kind: 'lioness' });
  Bq.faceLeft = true; Bq.svg.classList.add('flip'); Bq.el.style.zIndex = 1;
  const spot = B().toGround(innerWidth * (.66 + Math.random() * .14));
  await Promise.all([goTo(A, 'walk', spot - w * .3), goTo(Bq, 'walk', spot + w * .5)]);
  gait(A, 'stand'); gait(Bq, 'stand'); await wait(500);
  await turn(A); // dreht sich zum Partner, jetzt liegen sie Kopf an Kopf
  gait(A, 'lie'); await wait(500); gait(Bq, 'lie'); await wait(700);
  A.el.classList.add('cuddle'); Bq.el.classList.add('cuddle');
  const hearts = setInterval(() => { const h = document.createElement('div'); h.className = 'hanchor'; h.style.top = `calc(${top}vh + ${sz * .35}px)`; amb.appendChild(h);
    h.innerHTML = `<i class="minih">${Math.random() < .5 ? '💗' : '💕'}</i>`; const ha = addActor({ el: h, w: 0, ax: 0, gx: spot + w * .12 + (Math.random() - .5) * 10 }); setTimeout(() => dropActor(ha), 2600); }, 1300);
  await wait(7500); clearInterval(hearts);
  await wink(Math.random() < .5 ? A : Bq);
  await wait(1500);
  A.el.classList.remove('cuddle'); Bq.el.classList.remove('cuddle');
  gait(Bq, 'stand'); await wait(400); await turn(A);
  await Promise.all([leave(A).then(() => dropActor(A)), (async () => { await wait(700); await leave(Bq); dropActor(Bq); })()]);
}


// ---------- Neue Löwen-Szenen ----------
const addFx = (amb, cls, html, top, gx, ms) => { const h = document.createElement('div'); h.className = 'hanchor'; h.style.top = top; amb.appendChild(h);
  h.innerHTML = `<div class="${cls}">${html}</div>`; const a = addActor({ el: h, w: 0, ax: 0, gx }); setTimeout(() => dropActor(a), ms); return a; };

// Löwenfamilie: Vater, Mutter und zwei Junge ziehen gemächlich vorbei; die Kleinen hüpfen und trödeln
async function pride(amb) {
  const top = rndTop(), sz = 60, w = sz * ASPECT, ltr = Math.random() < .5;
  const sx = i => ltr ? -w - i * w * .85 : innerWidth + w + i * w * .85;
  const fam = [
    unicorn(amb, { topVh: top, sz, faceLeft: !ltr, gait: 'walk', sx: sx(0), kind: Math.random() < .6 ? 'gold' : 'dusk' }),
    unicorn(amb, { topVh: top + .6, sz: sz * .9, faceLeft: !ltr, gait: 'walk', sx: sx(1), kind: 'lioness' }),
    unicorn(amb, { topVh: top + 2.2, sz: sz * .5, faceLeft: !ltr, gait: 'walk', sx: sx(1.7), kind: 'cub' }),
    unicorn(amb, { topVh: top + 2.6, sz: sz * .46, faceLeft: !ltr, gait: 'walk', sx: sx(2.3), kind: 'cub' }),
  ];
  fam.forEach((a, i) => { a.el.style.zIndex = i; });
  const hops = setInterval(() => { const c = fam[2 + (Math.random() * 2 | 0)]; if (c.el.isConnected) hop(c, sz * .22, 420); }, 1300);
  // in der Mitte bleibt die Familie kurz stehen, ein Junges schaut zum Spieler
  const mid = B().toGround(innerWidth * (ltr ? .62 : .38));
  await goTo(fam[0], 'walk', mid); fam.forEach(a => gait(a, 'stand'));
  await wait(1200); await wink(fam[2]); await wait(600);
  await Promise.all(fam.map((a, i) => (async () => { await wait(i * 250); await goOff(a, 'walk'); dropActor(a); })()));
  clearInterval(hops);
}

// Zwei Löwenjunge jagen einem kleinen Stern hinterher, der über die Wiese hüpft
async function cubPlay(amb) {
  const top = rndTop() + 1.5, sz = 34, w = sz * ASPECT;
  const ball = document.createElement('div'); ball.className = 'starball'; ball.textContent = '⭐'; ball.style.top = `calc(${top}vh + ${sz * .55}px)`; amb.appendChild(ball);
  const b = addActor({ el: ball, w: 20, ax: 10, gx: B().toGround(-30) });
  const c1 = unicorn(amb, { topVh: top, sz, faceLeft: false, gait: 'gallop', sx: -w * 1.6, kind: 'cub' });
  const c2 = unicorn(amb, { topVh: top + .5, sz: sz * .92, faceLeft: false, gait: 'gallop', sx: -w * 2.8, kind: 'cub' });
  c1.v = 70; c2.v = 66; b.v = 74;
  // der Stern rollt und springt voraus, die Jungen hinterher (mit Sprüngen)
  b.step = (dt, t) => { b.gx += b.v * dt; b.dy = -Math.abs(Math.sin(t / 260)) * 26; };
  const chase = a => new Promise(res => { a.step = dt => { a.gx += a.v * dt; if (offRight(a)) { a.step = null; res(); } }; });
  const jumps = setInterval(() => { for (const c of [c1, c2]) if (Math.random() < .5 && c.el.isConnected) hop(c, sz * .5, 480); }, 900);
  // kurz vor der Mitte stolpert der Kleinere und purzelt (dreht sich einmal)
  setTimeout(() => { c2.el.classList.add('tumble'); setTimeout(() => c2.el.classList.remove('tumble'), 900); }, 3800);
  await Promise.all([chase(c1), chase(c2)]); clearInterval(jumps);
  dropActor(c1); dropActor(c2); dropActor(b);
}

// Ein Löwe bleibt stehen, schaut zum Himmel und brüllt einer Sternschnuppe hinterher
async function roarStar(amb) {
  const sz = 66, w = sz * ASPECT, top = rndTop();
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: Math.random() < .5 ? 'gold' : anyLion() });
  const spot = B().toGround(innerWidth * (.5 + Math.random() * .25));
  await goTo(a, 'walk', spot); gait(a, 'stand'); await wait(800);
  shootingStar(amb, true);
  await wait(900);
  a.el.classList.add('roaring');
  const fx = addFx(amb, 'roarfx', '<i></i><i></i><i></i>', `calc(${top}vh + ${sz * .08}px)`, a.gx - w * .46, 2400);
  await wait(1900); a.el.classList.remove('roaring'); await wait(700);
  if (Math.random() < .6) await wink(a);
  await leave(a); dropActor(a); void fx;
}

// Sternenlöwe: galoppiert mit Glitzerspur über die Wiese
async function starRun(amb) {
  const ltr = Math.random() < .5, sz = 62, w = sz * ASPECT;
  const a = unicorn(amb, { topVh: rndTop(), sz, faceLeft: !ltr, gait: 'gallop', sx: ltr ? -w : innerWidth + w, kind: 'star' });
  const tr = setInterval(() => { const r = a.el.getBoundingClientRect(); if (r.width) spark(amb, r.left + r.width * (ltr ? .15 : .85), r.top + r.height * (.35 + Math.random() * .3), Math.random() < .5 ? '#fff3b0' : '#c9c2ff'); }, 110);
  await goOff(a, 'gallop'); clearInterval(tr); dropActor(a);
}

// Mittagsschlaf: ein Löwe legt sich hin und schnarcht (Zzz), ein Junges kuschelt sich dazu
async function nap(amb) {
  const sz = 62, w = sz * ASPECT, top = rndTop() + .5;
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: anyLion() });
  const spot = B().toGround(innerWidth * (.55 + Math.random() * .2));
  await goTo(a, 'walk', spot); gait(a, 'stand'); await wait(500); gait(a, 'lie'); a.el.classList.add('sleep');
  const zz = setInterval(() => addFx(amb, 'zzz', 'z', `calc(${top}vh + ${sz * .25}px)`, a.gx - w * .4, 2600), 1400);
  await wait(2500);
  const c = unicorn(amb, { topVh: top + 1.4, sz: sz * .5, faceLeft: true, gait: 'walk', sx: innerWidth + w * .6, kind: 'cub' }); c.el.style.zIndex = 2;
  await goTo(c, 'walk', spot + w * .55); gait(c, 'stand'); await wait(400); gait(c, 'lie'); c.el.classList.add('sleep');
  await wait(6500); clearInterval(zz);
  a.el.classList.remove('sleep'); c.el.classList.remove('sleep'); gait(c, 'stand'); await wait(300); gait(a, 'stand'); await wait(600);
  await wink(c);
  await Promise.all([leave(a).then(() => dropActor(a)), (async () => { await wait(500); await leave(c); dropActor(c); })()]);
}

// ---------- Himmel ----------
// Sternschnuppe: leuchtender Kopf mit langem, zart regenbogenfarbenem Schweif
function shootingStar(amb, toLeft = Math.random() < .5) {
  const el = document.createElement('div'); el.className = 'shoot' + (toLeft ? ' left' : '');
  el.style.top = (4 + Math.random() * 18) + 'vh'; el.style.left = (toLeft ? 55 + Math.random() * 35 : 5 + Math.random() * 35) + 'vw';
  el.innerHTML = '<i></i>'; amb.appendChild(el); setTimeout(() => el.remove(), 2600);
}
async function shooting(amb) { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { shootingStar(amb); await wait(900 + Math.random() * 1800); } await wait(1500); }
// Sternbild Löwe: Sterne leuchten nacheinander auf, Linien verbinden sie, dann verblasst alles langsam
const LEO = [[8, 64], [22, 50], [34, 54], [40, 40], [32, 26], [20, 22], [44, 66], [70, 60], [86, 72], [78, 48]];
const LEO_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [7, 9], [9, 3]];
async function leo(amb) {
  const el = document.createElement('div'); el.className = 'leo';
  el.style.top = (3 + Math.random() * 8) + 'vh'; el.style.left = (8 + Math.random() * 50) + 'vw';
  el.innerHTML = `<svg viewBox="0 0 100 90">${LEO_LINES.map(([a, b], i) => `<line x1="${LEO[a][0]}" y1="${LEO[a][1]}" x2="${LEO[b][0]}" y2="${LEO[b][1]}" style="animation-delay:${2 + i * .25}s"/>`).join('')}
    ${LEO.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 2 || i === 8 ? 2.6 : 1.8}" style="animation-delay:${i * .18}s"/>`).join('')}</svg>`;
  amb.appendChild(el); await wait(11000); el.classList.add('out'); await wait(2500); el.remove();
}

// ====================== Hintergrund-Ideen H1–H20 ======================
const R = (a, b) => a + Math.random() * (b - a);
const el = (amb, cls, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; if (css) e.style.cssText = css; e.innerHTML = html; amb.appendChild(e); return e; };
const isNight = () => document.documentElement.classList.contains('night');
const month = () => new Date().getMonth(); // 0 = Januar

// H1/H2: Tag und Nacht – Himmel wird langsam zum Sternenhimmel; nachts leuchten Löwenaugen und Glühwürmchen tanzen
function dayNight(amb) {
  const ns = el(amb, 'nightsky', `<div class="nstars">${Array.from({ length: 70 }, () => `<i style="left:${R(0, 100).toFixed(1)}%;top:${R(0, 42).toFixed(1)}%;--s:${R(1, 2.6).toFixed(1)}px;animation-delay:${R(-4, 0).toFixed(1)}s"></i>`).join('')}</div>`);
  const PERIOD = 9 * 60e3; // 9 Minuten für einen ganzen Tag
  const t0 = Date.now() - PERIOD * .35;
  let flies = null, forced = null;
  const stars = ns.firstElementChild;
  // Sterne funkeln nur, wenn man sie sieht (am Tag ruhen alle 70 Animationen)
  const setN = n => {
    ns.style.opacity = (n * .82).toFixed(3);
    stars.style.display = n > .02 ? '' : 'none';
    if (n > .6 && !flies) flies = el(amb, 'flies', Array.from({ length: 14 }, () => `<i style="left:${R(2, 98).toFixed(1)}%;top:${R(58, 92).toFixed(1)}%;animation-duration:${R(5, 9).toFixed(1)}s,${R(1.6, 3).toFixed(1)}s;animation-delay:${R(-8, 0).toFixed(1)}s"></i>`).join(''));
    if (n < .4 && flies) { flies.remove(); flies = null; }
  };
  const upd = () => {
    if (forced !== null) return;
    const p = ((Date.now() - t0) % PERIOD) / PERIOD; // 0 Morgen … .5 Abend … .75 Mitternacht
    const n = p < .45 ? 0 : p < .58 ? (p - .45) / .13 : p < .88 ? 1 : p < .98 ? 1 - (p - .88) / .1 : 0;
    const dusk = p > .4 && p < .62;
    document.documentElement.classList.toggle('night', n > .6);
    document.documentElement.classList.toggle('dusk', dusk);
    setN(n);
  };
  upd(); setInterval(upd, 3000);
  window.lionstarNacht = on => { forced = on; document.documentElement.classList.toggle('night', !!on); setN(on ? 1 : 0); };
  // Hintergrund-Welt (Plus): auto = Tag und Nacht im Wechsel, day / dusk / night = fest
  window.lionstarWelt = w => {
    const h = document.documentElement.classList;
    if (w === 'day') { forced = false; h.remove('night', 'dusk'); setN(0); }
    else if (w === 'dusk') { forced = 'dusk'; h.remove('night'); h.add('dusk'); setN(.3); }
    else if (w === 'night') { forced = true; h.remove('dusk'); h.add('night'); setN(1); }
    else { forced = null; upd(); }
  };
  if (window.lionstarWeltWunsch && !document.documentElement.classList.contains('dk')) window.lionstarWelt(window.lionstarWeltWunsch);
}

// H3: Wolke, die kurz die Form eines Löwenkopfs annimmt
async function lionCloud(amb) {
  // ruhender Löwe aus Wolken (Profil, ohne Gesicht): Körper, Mähne, Pfoten, Schwanzquaste
  const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const mane = Array.from({ length: 11 }, (_, i) => { const a = -2.3 + i * .42; return C((52 + Math.cos(a) * 21).toFixed(1), (40 + Math.sin(a) * 19).toFixed(1), 11); }).join('');
  const body = [[78, 52, 15], [98, 50, 17], [118, 52, 15], [134, 56, 11], [88, 62, 12], [112, 63, 12]].map(([x, y, r]) => C(x, y, r)).join('');
  const svg = `<svg viewBox="0 0 200 90"><defs><radialGradient id="lcg" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece6fb"/></radialGradient></defs>
    <g fill="url(#lcg)">${mane}${C(52, 42, 19)}<ellipse cx="34" cy="48" rx="13" ry="10"/>${C(48, 22, 7)}${body}
    <ellipse cx="40" cy="70" rx="20" ry="7"/><ellipse cx="126" cy="70" rx="16" ry="6"/>
    <path d="M140 56 Q170 52 176 36" stroke="#f4f0fd" stroke-width="7" fill="none" stroke-linecap="round"/>${C(178, 32, 8)}${C(184, 37, 6)}</g>
</svg>`;
  const c = el(amb, 'lcloud', svg, `top:${R(6, 18).toFixed(1)}vh;--dx:${R(-14, 14).toFixed(0)}vw;left:${R(10, 55).toFixed(0)}vw`);
  await wait(20000); c.remove();
}

// H4: Regenbogen, auf dem ein Löwenjunges entlangrutscht
async function rainbowSlide(amb) {
  const W = Math.min(innerWidth * .8, 520), H = W * .42, x0 = R(.05, .95) * (innerWidth - W), y0 = vh(R(12, 22));
  const rb = el(amb, 'rbow', `<svg viewBox="0 0 200 84" width="${W}" height="${H}">${['#ff9ab0', '#ffc28a', '#ffe98a', '#a8e6a0', '#9fd2ff', '#b7a3ff'].map((c, i) => `<path d="M${6 + i * 4} 84 A${94 - i * 4} ${78 - i * 4} 0 0 1 ${194 - i * 4} 84" stroke="${c}" stroke-width="4.2" fill="none"/>`).join('')}</svg>`, `left:${x0}px;top:${y0}px`);
  await wait(2200);
  const sz = W * .1, cub = el(amb, 'slider', rigSVG(false, 'stand', 'cub'), `--sz:${sz}px;left:0;top:0`);
  const t0 = performance.now(), D = 4200;
  await new Promise(res => { const a = addActor({ el: cub, step() { const k = Math.min(1, (performance.now() - t0) / D), e = k * k, ang = Math.PI * (1 - e);
    const x = x0 + W / 2 + Math.cos(ang) * W * .47, y = y0 + H - Math.sin(ang) * H * .93;
    cub.style.transform = `translate3d(${x - sz * .55}px,${y - sz}px,0) rotate(${(Math.cos(ang) * 40).toFixed(1)}deg)`; if (k >= 1) { a.step = null; dropActor(a); res(); } } }); });
  rb.classList.add('out'); await wait(2500); rb.remove();
}

// H5: Sanfter Regen mit Pfützen, danach ein Regenbogen
async function rain(amb) {
  const r = el(amb, 'rain', Array.from({ length: 46 }, () => `<i style="left:${R(0, 100).toFixed(1)}%;animation-duration:${R(.7, 1.1).toFixed(2)}s;animation-delay:${R(-1, 0).toFixed(2)}s"></i>`).join(''));
  const pud = el(amb, 'puddles', Array.from({ length: 5 }, () => `<i style="left:${R(5, 90).toFixed(0)}%;top:${R(70, 92).toFixed(0)}%;--w:${R(40, 90).toFixed(0)}px"></i>`).join(''));
  await wait(14000); r.classList.add('out'); await wait(1800); r.remove();
  rainbowSlide(amb); await wait(8000); pud.classList.add('out'); await wait(3000); pud.remove();
}

// H6 + H19: Jahreszeiten – Schnee (Dez–Feb), Kirschblüten (März–Mai), Pusteblumen (Juni–Aug), Herbstlaub (Sep–Nov)
async function season(amb, force) {
  const m = month(), kind = force || (m === 11 || m <= 1 ? 'snow' : m <= 4 ? 'petals' : m <= 7 ? 'seeds' : 'leaves');
  const sym = { snow: ['❄', '❅', '•'], petals: ['🌸', '•'], seeds: ['✳'], leaves: ['🍂', '🍁'] }[kind];
  const p = el(amb, 'fall ' + kind, Array.from({ length: kind === 'snow' ? 34 : 18 }, () => `<i style="left:${R(0, 100).toFixed(1)}%;font-size:${R(9, 17).toFixed(0)}px;animation-duration:${R(7, 13).toFixed(1)}s,${R(2.5, 4.5).toFixed(1)}s;animation-delay:${R(-12, 0).toFixed(1)}s">${sym[Math.random() * sym.length | 0]}</i>`).join(''));
  await wait(22000); p.classList.add('out'); await wait(2500); p.remove();
}

// H7: Vollmond mit brüllendem Löwen-Schattenriss
async function fullMoon(amb) {
  const m = el(amb, 'fullmoon', `<div class="moon"></div><svg class="sil" viewBox="0 0 120 70"><path d="M0 70 Q30 40 60 46 T120 70Z" fill="#3a2d6e"/>
    <g fill="#3a2d6e"><ellipse cx="62" cy="40" rx="20" ry="9"/><circle cx="94.0" cy="28.0" r="6"/><circle cx="89.9" cy="37.9" r="6"/><circle cx="80.0" cy="42.0" r="6"/><circle cx="70.1" cy="37.9" r="6"/><circle cx="66.0" cy="28.0" r="6"/><circle cx="70.1" cy="18.1" r="6"/><circle cx="80.0" cy="14.0" r="6"/><circle cx="89.9" cy="18.1" r="6"/><circle cx="80" cy="28" r="13"/><ellipse cx="92" cy="30" rx="7" ry="5"/><path d="M84 24 l12 -6 l-2 10Z"/><rect x="46" y="42" width="5" height="14"/><rect x="72" y="40" width="5" height="16"/><path d="M42 38 q-12 -2 -14 8" stroke="#3a2d6e" stroke-width="3" fill="none"/></g></svg><div class="rings"><i></i><i></i><i></i></div>`,
    `left:${R(10, 60).toFixed(0)}vw;top:${R(6, 14).toFixed(0)}vh`);
  await wait(3500); m.classList.add('roar'); await wait(3000); m.classList.remove('roar'); await wait(6000); m.classList.add('out'); await wait(2500); m.remove();
}

// Requisiten am Boden
const TREE = `<svg viewBox="0 0 80 90"><path d="M40 90 L38 44 M39 60 L54 40 M39 52 L26 38" stroke="#7a5a6a" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cx="40" cy="36" rx="38" ry="10" fill="#7fb592"/><ellipse cx="44" cy="30" rx="26" ry="8" fill="#9fd0a8"/><ellipse cx="36" cy="26" rx="16" ry="6" fill="#bfe6c4"/></svg>`;
// H8: Junge spielen Fangen um einen Baum
async function tag(amb) {
  const top = rndTop() + 1, sz = 32, w = sz * ASPECT, groundY = vh(top) + sz * .985;
  const gx = B().toGround(innerWidth * R(.45, .7));
  const tree = prop(amb, TREE, 'tree', 90, 100, groundY + 4, gx, 2);
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'gallop', sx: innerWidth + w, kind: 'cub' });
  const b = unicorn(amb, { topVh: top + .4, sz: sz * .95, faceLeft: true, gait: 'gallop', sx: innerWidth + w * 2.2, kind: 'cub' });
  a.v = b.v = 80;
  for (let lap = 0; lap < 3; lap++) {
    // links am Baum vorbei (hinter dem Stamm), dann umdrehen und vorne zurück
    for (const c of [a, b]) c.el.style.zIndex = 1;
    await Promise.all([goTo(a, 'gallop', gx - 70), goTo(b, 'gallop', gx - 40)]);
    for (const c of [a, b]) { c.faceLeft = false; c.svg.classList.remove('flip'); c.el.style.zIndex = 3; }
    await Promise.all([goTo(a, 'gallop', gx + 70), goTo(b, 'gallop', gx + 40)]);
    for (const c of [a, b]) { c.faceLeft = true; c.svg.classList.add('flip'); }
    hop(Math.random() < .5 ? a : b, sz * .4, 400);
  }
  await Promise.all([goOff(a, 'gallop'), goOff(b, 'gallop')]); dropActor(a); dropActor(b);
  await new Promise(res => { tree.step = () => { if (offLeft(tree)) { tree.step = null; res(); } }; }); dropActor(tree);
}

// H9: Löwin trägt ein Junges im Maul über die Wiese
async function carry(amb) {
  const sz = 64, w = sz * ASPECT, ltr = Math.random() < .5;
  const a = unicorn(amb, { topVh: rndTop(), sz, faceLeft: !ltr, gait: 'walk', sx: ltr ? -w : innerWidth + w, kind: 'lioness' });
  const cub = document.createElement('div'); cub.className = 'carried'; cub.innerHTML = rigSVG(!ltr, 'stand', 'cub');
  cub.style.cssText = `--sz:${sz * .42}px;left:${ltr ? 74 : 2}%;top:12%`; a.el.appendChild(cub);
  await goOff(a, 'walk'); dropActor(a);
}

// H10: Löwen-Picknick mit Decke und Korb
const PICNIC = `<svg viewBox="0 0 140 40"><path d="M6 30 L30 8 H134 L112 30Z" fill="#ffb3c8"/><path d="M18 19 H124 M42 8 L20 30 M66 8 L44 30 M90 8 L68 30 M114 8 L92 30" stroke="#fff" stroke-width="2.4" opacity=".8"/>
  <g transform="translate(96 4)"><path d="M0 14 h26 l-3 14 h-20Z" fill="#d9a36f"/><path d="M3 14 q10 -16 20 0" stroke="#b8865a" stroke-width="2.4" fill="none"/><circle cx="8" cy="12" r="3" fill="#ff6b8a"/><circle cx="14" cy="11" r="3" fill="#ffd27a"/></g></svg>`;
async function picnic(amb) {
  const sz = 58, w = sz * ASPECT, top = rndTop() + .5, groundY = vh(top) + sz * .985;
  const gx = B().toGround(innerWidth + w * 1.4);
  const blanket = prop(amb, PICNIC, 'picnic', w * 1.7, w * .5, groundY + w * .2, gx, 0);
  await wait(3500);
  const A = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w * 1.3, kind: anyLion() });
  const Bq = unicorn(amb, { topVh: top + .6, sz: sz * .9, faceLeft: true, gait: 'walk', sx: innerWidth + w * 2.5, kind: 'lioness' });
  for (const L of [A, Bq]) L.el.style.zIndex = 1;
  const spot = () => blanket.gx;
  await Promise.all([go(A, 'walk', () => A.gx <= spot() - w * .25), go(Bq, 'walk', () => Bq.gx <= spot() + w * .35)]);
  gait(A, 'lie'); gait(Bq, 'lie'); A.v = Bq.v = 0;
  const snacks = setInterval(() => addFx(amb, 'zzz snack', ['🍓', '🧁', '🍉', '💗'][Math.random() * 4 | 0], `calc(${top}vh + ${sz * .2}px)`, spot() + R(-20, 20), 2600), 1500);
  await wait(9000); clearInterval(snacks); await wink(Bq);
  gait(A, 'stand'); gait(Bq, 'stand'); await wait(400);
  await Promise.all([leave(A).then(() => dropActor(A)), leave(Bq).then(() => dropActor(Bq))]);
  await new Promise(res => { blanket.step = () => { if (offLeft(blanket)) { blanket.step = null; res(); } }; }); dropActor(blanket);
}

// H11: Heißluftballon in Löwenform
async function lionBalloon(amb) {
  // edler Heißluftballon: Bahnen in Nachtblau und Gold, Band mit Sternen, goldene Krone als Wimpel
  const gores = [-1, -.6, -.2, .2, .6, 1].map((k, i, A) => i < A.length - 1 ? `<path d="M40 4 C${40 + k * 46} 10 ${40 + k * 40} 54 ${40 + k * 14} 74 L${40 + A[i + 1] * 14} 74 C${40 + A[i + 1] * 40} 54 ${40 + A[i + 1] * 46} 10 40 4Z" fill="${i % 2 ? '#e9bd55' : '#26306e'}"/>` : '').join('');
  const svg = `<svg viewBox="0 0 80 112"><defs><clipPath id="lbc"><path d="M40 4 C86 10 80 54 54 74 L26 74 C0 54 -6 10 40 4Z"/></clipPath>
      <radialGradient id="lbs" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b0a2a" stop-opacity=".35"/></radialGradient></defs>
    <g clip-path="url(#lbc)">${gores}<rect x="0" y="34" width="80" height="11" fill="#fbf1d6"/>${[14, 27, 40, 53, 66].map(x => `<path d="M${x} 36.2 l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4Z" fill="#d9a23a"/>`).join('')}
      <rect width="80" height="80" fill="url(#lbs)"/></g>
    <path d="M40 4 C86 10 80 54 54 74 L26 74 C0 54 -6 10 40 4Z" fill="none" stroke="#1b1f4d" stroke-width=".8" opacity=".5"/>
    <path d="M35 2 l2 -2 3 2 3 -2 2 2 -1 3 h-8Z" fill="#e9bd55"/>
    <path d="M27 74 L31 92 M53 74 L49 92 M40 74 V92" stroke="#7a6a58" stroke-width=".8"/>
    <rect x="30" y="91" width="20" height="13" rx="2.5" fill="#a8743f"/><path d="M30 95 H50 M30 99 H50" stroke="#8a5c2e" stroke-width=".8"/><rect x="29" y="90" width="22" height="3" rx="1.5" fill="#c99158"/></svg>`;
  const b = el(amb, 'balloon lionb', `<div class="bl">${svg}</div>`);
  const ltr = Math.random() < .5, y0 = vh(R(12, 24)), D = 60000, t0 = performance.now();
  await new Promise(res => { const a = addActor({ el: b, step() { const k = (performance.now() - t0) / D; if (k >= 1) { a.step = null; dropActor(a); res(); return; }
    const x = ltr ? -80 + (innerWidth + 160) * k : innerWidth + 80 - (innerWidth + 160) * k; b.style.transform = `translate3d(${x}px,${y0 - k * vh(8)}px,0)`; } }); });
}

// H12: Laternen steigen abends in den Himmel
async function lanterns(amb) {
  const l = el(amb, 'lanterns', Array.from({ length: 12 }, () => `<i style="left:${R(5, 95).toFixed(0)}%;animation-duration:${R(14, 22).toFixed(1)}s;animation-delay:${R(0, 8).toFixed(1)}s;--dx:${R(-40, 40).toFixed(0)}px"></i>`).join(''));
  await wait(32000); l.remove();
}

// H13: Feuerwerk, wenn jemand die Partie gewinnt (vom Spiel aus aufgerufen)
export function fireworks(n = 6) {
  const amb = document.getElementById('fx') || document.body;
  const cols = ['#ffe27a', '#ff9ecf', '#9fd2ff', '#a8f0d4', '#c9a7ff', '#ffb38f'];
  for (let k = 0; k < n; k++) setTimeout(() => {
    const x = R(15, 85), y = R(12, 40), c = cols[Math.random() * cols.length | 0];
    const f = el(amb, 'firework', Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<i style="--x:${(Math.cos(a) * R(60, 90)).toFixed(0)}px;--y:${(Math.sin(a) * R(60, 90)).toFixed(0)}px;background:${c}"></i>`; }).join(''), `left:${x}vw;top:${y}vh`);
    setTimeout(() => f.remove(), 1800);
  }, k * 450 + Math.random() * 200);
}

// H14: Ein Löwe angelt am See und fängt einen Stern
async function fishing(amb) {
  const sz = 60, w = sz * ASPECT, top = 58 - lift() + Math.random() * 2, groundY = vh(top) + sz * .985;
  const PW = w * 1.3, PH = PW * .25, gx = B().toGround(innerWidth + PW / 2 + 10);
  const pond = prop(amb, POND, 'pond', PW, PH, groundY + PH * .55, gx, 2);
  await wait(4000);
  const u = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w * .6, kind: anyLion() }); u.el.style.zIndex = 1;
  await go(u, 'walk', () => u.gx <= pond.gx + PW * .55 + w * .3); gait(u, 'lie'); u.v = 0;
  const rod = el(u.el, 'rod', '<svg viewBox="0 0 60 60"><path d="M50 40 L8 6" stroke="#8a6a4a" stroke-width="2.4" stroke-linecap="round"/><path class="line" d="M8 6 L6 56" stroke="#fff" stroke-width=".8"/></svg>');
  await wait(5000);
  rod.classList.add('bite'); await wait(900);
  const r0 = u.el.getBoundingClientRect(); const st = el(amb, 'caught' + (isNight() ? ' up' : ''), '⭐', `left:${r0.left - 10}px;top:${r0.top + r0.height * .7}px`);
  await wait(1600); st.remove(); rod.remove(); gait(u, 'stand'); await wait(300); await wink(u);
  leave(u).then(() => dropActor(u));
  await new Promise(res => { pond.step = () => { if (offLeft(pond)) { pond.step = null; res(); } }; }); dropActor(pond);
}

// H15: Löwen-Chor – drei Löwen singen, Noten schweben
async function choir(amb) {
  const sz = 52, w = sz * ASPECT, top = rndTop();
  const L = [0, 1, 2].map(i => unicorn(amb, { topVh: top + i * .4, sz: sz * (i === 1 ? 1 : .9), faceLeft: true, gait: 'walk', sx: innerWidth + w * (1 + i * .9), kind: ['gold', 'white', 'rose'][i] }));
  const spot = B().toGround(innerWidth * R(.35, .55));
  await Promise.all(L.map((a, i) => goTo(a, 'walk', spot + i * w * .75)));
  L.forEach(a => { gait(a, 'stand'); a.el.classList.add('sing'); a.faceLeft = false; a.svg.classList.remove('flip'); });
  const notes = setInterval(() => { const a = L[Math.random() * 3 | 0]; addFx(amb, 'zzz note', ['♪', '♫', '♬'][Math.random() * 3 | 0], `calc(${top}vh - ${sz * .1}px)`, a.gx + w * .35, 2600); }, 450);
  await wait(7000); clearInterval(notes); L.forEach(a => a.el.classList.remove('sing'));
  await wink(L[1]); L.forEach(a => { a.faceLeft = true; a.svg.classList.add('flip'); });
  await Promise.all(L.map(a => leave(a).then(() => dropActor(a))));
}

// H16: Löwe schläft in einer Hängematte zwischen zwei Akazien
async function hammock(amb) {
  const top = rndTop(), sz = 44, groundY = vh(top) + 70;
  const svg = `<svg viewBox="0 0 200 100">${[20, 180].map(x => `<path d="M${x} 100 L${x} 30" stroke="#7a5a6a" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x}" cy="26" rx="32" ry="8" fill="#7fb592"/><ellipse cx="${x + 4}" cy="21" rx="20" ry="6" fill="#9fd0a8"/>`).join('')}
    <g class="ham"><path d="M20 46 Q100 96 180 46" stroke="#ffb3c8" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M20 46 Q100 86 180 46" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="4 6"/></g></svg>`;
  const gx = B().toGround(innerWidth + 120);
  const h = prop(amb, svg, 'hammock', 200, 100, groundY, gx, 1);
  const lion = el(h.el, 'hamlion', rigSVG(false, 'lie', anyLion()), `--sz:${sz}px`); lion.classList.add('sleep');
  const zz = setInterval(() => { const r = h.el.getBoundingClientRect(); if (r.right > 0) { const z = el(amb, 'zfree', 'z', `left:${r.left + r.width * .55}px;top:${r.top + r.height * .25}px`); setTimeout(() => z.remove(), 2600); } }, 1400);
  await new Promise(res => { h.step = () => { if (offLeft(h)) { h.step = null; res(); } }; }); clearInterval(zz); dropActor(h);
}

// H17: Sternenzug fährt über die Berge
async function starTrain(amb) {
  const car = (i, loco) => `<g transform="translate(${i * 36} 0)">${loco ? '<path d="M4 22 V9 q0 -3 3 -3 h14 v-4 h6 v4 h4 q3 0 3 3 v13Z" fill="#26306e"/><circle cx="30" cy="14" r="2.4" fill="#ffe9a8"/>' : '<rect x="2" y="6" width="32" height="16" rx="3" fill="#26306e"/><path d="M2 9 H34" stroke="#e9bd55" stroke-width="1.2"/>'}
      <rect x="7" y="11" width="7" height="6" rx="1" fill="#ffe2a0"/><rect x="18" y="11" width="7" height="6" rx="1" fill="#ffe2a0"/><path d="M2 20 H34" stroke="#e9bd55" stroke-width="1.6"/>
      <circle cx="10" cy="24" r="3.4" fill="#141a44" stroke="#e9bd55" stroke-width="1"/><circle cx="26" cy="24" r="3.4" fill="#141a44" stroke="#e9bd55" stroke-width="1"/></g>`;
  const cars = `<svg viewBox="0 0 150 30">${[0, 1, 2].map(i => car(i, false)).join('')}${car(3, true)}</svg>`;
  const t = el(amb, 'train', cars);
  const ltr = Math.random() < .5, y0 = vh(R(9, 18)), D = 26000, t0 = performance.now(); // fährt durch den Himmel, mit Sternenstaub
  const tr = setInterval(() => { const r = t.getBoundingClientRect(); spark(amb, ltr ? r.left : r.right, r.top + r.height * .5, '#fff3b0'); }, 160);
  t.classList.toggle('rtl', !ltr);
  await new Promise(res => { const a = addActor({ el: t, step() { const k = (performance.now() - t0) / D; if (k >= 1) { a.step = null; dropActor(a); res(); return; }
    const x = ltr ? -160 + (innerWidth + 320) * k : innerWidth + 160 - (innerWidth + 320) * k; t.style.transform = `translate3d(${x}px,${y0 + Math.sin(k * 9) * 6}px,0)`; } }); });
  clearInterval(tr);
}

// H18: Glitzernder Wasserfall in den Bergen (wandert mit der Bergkette mit)
async function waterfall(amb) {
  const w = el(amb, 'wfall', '<svg viewBox="0 0 60 90"><path d="M2 90 C0 50 8 18 22 6 C30 0 40 2 46 10 C58 30 60 60 58 90Z" fill="#b49ad0"/><path d="M8 90 C8 56 14 28 24 14 L26 90Z" fill="#c9b2e2"/><path d="M40 12 C52 32 54 60 52 90 H46 C48 60 46 34 38 16Z" fill="#9a80bd"/></svg><i></i><i></i><i></i><b></b>');
  const f = .27, x0 = innerWidth * R(.55, .9), c0 = window.einhornCam?.() || 0, y = vh(R(48, 50)) - 52;
  await new Promise(res => { const a = addActor({ el: w, step() { const dx = ((window.einhornCam?.() || 0) - c0) * f; const x = x0 - dx; w.style.transform = `translate3d(${x}px,${y}px,0)`; if (x < -80) { a.step = null; dropActor(a); res(); } } }); });
}

// H20: Bei „Brüll!“ brüllen alle Löwen im Hintergrund mit
export function roarAll() {
  const amb = document.getElementById('amb'); if (!amb) return;
  for (const w of amb.querySelectorAll('.walker')) { w.classList.add('roaring'); setTimeout(() => w.classList.remove('roaring'), 1900); }
  const m = el(amb, 'roarwave'); setTimeout(() => m.remove(), 2200);
  setTimeout(dove, 900);
}


// ====================== Stufe 4: 30 neue Hintergrund-Szenen ======================
// Regeln: nur transform/opacity animieren, keine Filter, ruhig und immer hinter den Karten
const MAND = ['gold', 'white', 'rose', 'dusk']; // Löwen mit Mähne
const anyMane = () => MAND[Math.random() * MAND.length | 0];
const calmNow = () => { const h = document.documentElement.classList; return reduced.matches || h.contains('calm') || h.contains('eco'); };
// Requisite, die selbst läuft (v in Bodenpixeln pro Sekunde, negativ = nach links)
const walkOff = (a, v) => new Promise(res => { a.step = dt => { a.gx += v * dt; if (v < 0 ? offLeft(a) : offRight(a)) { a.step = null; res(); } }; });
const walkTo = (a, v, gx) => new Promise(res => { a.step = dt => { a.gx += v * dt; if (v < 0 ? a.gx <= gx : a.gx >= gx) { a.step = null; res(); } }; });
const scrollOff = a => new Promise(res => { a.step = () => { if (offLeft(a)) { a.step = null; res(); } }; });
// Kind-Element im Löwen (wandert mit), Position in Prozent der Figur
const onLion = (a, cls, html, x, y) => { const e = document.createElement('div'); e.className = 'onl ' + cls; e.innerHTML = html;
  e.style.cssText = `left:${(a.faceLeft ? 100 - x : x)}%;top:${y}%`; a.el.appendChild(e); return e; };

const MEERKAT = `<svg viewBox="0 0 24 46"><ellipse cx="12" cy="31" rx="7" ry="13" fill="#d9b48a"/><ellipse cx="12" cy="33" rx="4" ry="9" fill="#f3e1c6"/><path d="M5 44 q7 3 14 0" stroke="#b8926a" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g class="mh"><ellipse cx="12" cy="13" rx="6" ry="6.5" fill="#d9b48a"/><path d="M15 10.5 q6 2 6.5 4.5 q-3 1.2 -6.5 0Z" fill="#d9b48a"/><circle cx="21.4" cy="15" r="1.2" fill="#3a2a1c"/><ellipse cx="14.6" cy="12" rx="2" ry="2.2" fill="#5a4030"/><circle cx="15" cy="11.5" r=".7" fill="#fff"/><circle cx="8" cy="8.5" r="2" fill="#c49a70"/></g>
  <g class="pw"><path d="M9 22 q-2 3 0 5 M15 22 q2 3 0 5" stroke="#c49a70" stroke-width="2.6" stroke-linecap="round" fill="none"/></g></svg>`;
const ZEBRA = `<svg viewBox="0 0 104 80"><g class="zl a"><rect x="22" y="44" width="5" height="32" rx="2" fill="#f4f1ea"/><rect x="66" y="44" width="5" height="32" rx="2" fill="#f4f1ea"/></g><g class="zl b"><rect x="30" y="44" width="5" height="32" rx="2" fill="#e2ddd2"/><rect x="74" y="44" width="5" height="32" rx="2" fill="#e2ddd2"/></g>
  <path d="M18 34 q-8 6 -6 16" stroke="#2c2a36" stroke-width="2" fill="none"/><ellipse cx="50" cy="38" rx="32" ry="14" fill="#f7f4ee"/><path d="M30 26 q-3 12 0 24 M40 24 q-3 14 0 28 M50 24 q-3 14 0 28 M60 24 q-3 14 0 28 M70 26 q-3 12 0 22" stroke="#2c2a36" stroke-width="3.4" fill="none"/>
  <path d="M72 34 L86 10 L95 13 L84 40Z" fill="#f7f4ee"/><path d="M76 30 L82 22 M80 34 L86 25" stroke="#2c2a36" stroke-width="2.4"/><path d="M73 30 L86 7" stroke="#2c2a36" stroke-width="3" stroke-linecap="round"/><ellipse cx="94" cy="15" rx="8" ry="5" fill="#f7f4ee"/><ellipse cx="100" cy="16" rx="3" ry="3.4" fill="#4a4652"/><circle cx="91" cy="12.5" r="1.3" fill="#2c2a36"/></svg>`;
const FLAMINGO = `<svg viewBox="0 0 34 64"><g class="la"><path d="M17 34 V62" stroke="#e8748e" stroke-width="1.8"/></g><g class="lb"><path d="M14 34 V62" stroke="#e8748e" stroke-width="1.8"/></g><ellipse cx="15" cy="30" rx="10" ry="6" fill="#ff9fb4"/><path d="M6 29 q4 -3 10 -1" stroke="#ffc2cf" stroke-width="2" fill="none"/>
  <path d="M22 28 C30 20 20 14 24 6" stroke="#ff9fb4" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="6" r="3.2" fill="#ff9fb4"/><path d="M27.5 5 l5 3 -4.5 1.2Z" fill="#3a2a2e"/><circle cx="25.6" cy="5" r=".7" fill="#3a2a2e"/></svg>`;
const ELEPHANT = `<svg viewBox="0 0 110 84" overflow="visible"><rect x="22" y="50" width="12" height="30" rx="5" fill="#a9a3bd"/><rect x="58" y="50" width="12" height="30" rx="5" fill="#a9a3bd"/><path d="M12 40 q-6 6 -4 14" stroke="#a9a3bd" stroke-width="2.4" fill="none"/><ellipse cx="46" cy="44" rx="34" ry="24" fill="#bdb7d1"/>
  <rect x="30" y="52" width="12" height="28" rx="5" fill="#bdb7d1"/><rect x="66" y="52" width="12" height="28" rx="5" fill="#bdb7d1"/><g class="tr"><path d="M90 40 C102 48 100 62 94 72" stroke="#bdb7d1" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <circle cx="80" cy="34" r="16" fill="#bdb7d1"/><ellipse cx="72" cy="35" rx="10" ry="13" fill="#d3c3da"/><circle cx="87" cy="30" r="1.9" fill="#3a3448"/><path d="M84 46 q4 2 7 0" stroke="#efe6d6" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const RHINO = `<svg viewBox="0 0 120 80"><rect x="24" y="48" width="13" height="28" rx="5" fill="#9b95ad"/><rect x="74" y="48" width="13" height="28" rx="5" fill="#9b95ad"/><path d="M16 40 q-6 4 -4 12" stroke="#9b95ad" stroke-width="2" fill="none"/><ellipse cx="56" cy="44" rx="40" ry="22" fill="#b3adc6"/>
  <rect x="32" y="50" width="13" height="26" rx="5" fill="#b3adc6"/><rect x="82" y="50" width="13" height="26" rx="5" fill="#b3adc6"/><path d="M88 30 Q114 33 117 50 Q104 61 88 56Z" fill="#b3adc6"/><path d="M107 40 L113 21 L116 42Z" fill="#efe6d6"/><path d="M99 37 L102 29 L105 37Z" fill="#efe6d6"/>
  <circle cx="99" cy="42" r="1.7" fill="#3a3448"/><path d="M90 31 l2 -8 4 7Z" fill="#9b95ad"/></svg>`;
const ROCK = `<svg viewBox="0 0 160 60"><path d="M4 60 C8 30 30 12 66 10 C104 8 140 22 156 60Z" fill="#b6a5c9"/><path d="M20 60 C26 36 46 22 74 20 C100 19 124 30 136 60Z" fill="#c8b9d8"/><path d="M40 26 C60 16 92 14 116 24" stroke="#ddd2e8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const FIRE = `<svg viewBox="0 0 60 50"><g class="flm"><path d="M30 6 C40 18 44 26 38 38 C34 44 26 44 22 38 C16 28 22 20 30 6Z" fill="#ffb347"/><path d="M30 18 C36 26 36 32 33 38 C31 41 28 41 26 38 C24 32 26 26 30 18Z" fill="#ffe27a"/></g>
  <path d="M10 46 L50 38 M10 38 L50 46" stroke="#8a5c3e" stroke-width="6" stroke-linecap="round"/></svg>`;
const KITE = `<svg viewBox="0 0 130 170" overflow="visible"><path d="M128 168 Q70 120 24 40" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>
  <g class="kt"><path d="M24 8 L40 34 L24 60 L8 34Z" fill="#26306e"/><path d="M24 8 L40 34 L24 34Z" fill="#e9bd55"/><path d="M24 34 L8 34 L24 60Z" fill="#e9bd55"/><path d="M24 26 l2 5 5 .5-3.8 3.4 1.2 5-4.4-2.7-4.4 2.7 1.2-5-3.8-3.4 5-.5Z" fill="#fff6d8"/>
  <path d="M24 60 q-6 10 0 18 q6 8 0 18" stroke="#e9bd55" stroke-width="1.2" fill="none"/><path d="M20 70 l8 -3 M20 84 l8 -3" stroke="#ff9ab0" stroke-width="3" stroke-linecap="round"/></g></svg>`;
const BALL = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#fff6e8"/><path d="M1 10 H19" stroke="#ff7a8a" stroke-width="4"/><path d="M10 1 V19" stroke="#7cc8ff" stroke-width="3"/></svg>`;
const giraffe = (x, s) => `<g transform="translate(${x} 0) scale(${s})" class="gf"><path d="M10 60 V40 M22 60 V40 M14 60 V42 M26 60 V42" stroke="currentColor" stroke-width="2.6"/><ellipse cx="18" cy="38" rx="13" ry="6"/><g class="gn"><path d="M26 36 L34 6 L39 7 L32 38Z"/><ellipse cx="38" cy="6" rx="6" ry="3.4"/><path d="M34 2 v-4 M37 2 v-4" stroke="currentColor" stroke-width="1.6"/></g></g>`;

// 1 Schmetterlingsjagd: Junges springt nach einem Schmetterling, verfehlt ihn und plumpst aufs Hinterteil
async function butterfly(amb) {
  const top = rndTop() + 1.5, sz = 36, w = sz * ASPECT;
  const c = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: 'cub' });
  const bf = document.createElement('div'); bf.className = 'hanchor'; bf.style.top = `calc(${top}vh - ${sz * .3}px)`; bf.innerHTML = '<i class="bfl">🦋</i>'; amb.appendChild(bf);
  const b = addActor({ el: bf, w: 0, ax: 0, gx: c.gx - w * 1.4 }); b.step = (dt, t) => { b.gx -= 30 * dt; b.dy = Math.sin(t / 380) * 14; };
  await goTo(c, 'walk', B().toGround(innerWidth * R(.5, .7))); gait(c, 'stand'); await wait(700);
  for (let i = 0; i < 2; i++) { await hop(c, sz * .7, 520); await wait(500); }
  b.step = (dt, t) => { b.gx -= 60 * dt; b.up = (b.up || 0) + 40 * dt; b.dy = Math.sin(t / 300) * 10 - b.up; if (offLeft(b) || b.up > vh(35)) { b.step = null; dropActor(b); } };
  await hop(c, sz * .9, 600); c.el.classList.add('plop'); gait(c, 'lie'); await wait(1800);
  c.el.classList.remove('plop'); gait(c, 'stand'); await wait(400); await wink(c);
  await goOff(c, 'walk'); dropActor(c);
}

// 2 Mittagsschlaf auf dem Felsen: Schwanz zuckt, er gähnt und schläft weiter
async function rockNap(amb) {
  const sz = 58, w = sz * ASPECT, top = rndTop(), groundY = vh(top) + sz * .985;
  const gx = B().toGround(innerWidth + w);
  const rock = prop(amb, ROCK, 'rock', w * 1.5, w * .56, groundY + 6, gx, 0);
  const lion = el(rock.el, 'rocklion sleep', rigSVG(true, 'lie', anyMane()), `--sz:${sz}px`);
  const zz = setInterval(() => { const r = lion.getBoundingClientRect(); if (r.right > 0 && r.left < innerWidth) { const z = el(amb, 'zfree', 'z', `left:${r.left + r.width * .2}px;top:${r.top + r.height * .2}px`); setTimeout(() => z.remove(), 2600); } }, 1500);
  setTimeout(() => { lion.classList.remove('sleep'); lion.classList.add('roaring', 'yawn'); setTimeout(() => { lion.classList.remove('roaring', 'yawn'); lion.classList.add('sleep'); }, 1700); }, 9000);
  await scrollOff(rock); clearInterval(zz); dropActor(rock);
}

// 3 Wasserloch-Spiegel: zwei Löwinnen trinken, ihr Spiegelbild wackelt im Wasser
async function waterhole(amb) {
  const sz = 56, w = sz * ASPECT, top = 58 - lift() + Math.random() * 2, groundY = vh(top) + sz * .985;
  const PW = w * 2, PH = PW * .22, gx = B().toGround(innerWidth + PW / 2 + 10);
  const pond = prop(amb, POND, 'pond', PW, PH, groundY + PH * .8, gx, 0);
  await wait(3500);
  const L = [0, 1].map(i => unicorn(amb, { topVh: top, sz: sz * (i ? .94 : 1), faceLeft: true, gait: 'walk', sx: innerWidth + w * (.8 + i * 1.1), kind: 'lioness' }));
  L.forEach(a => { a.el.style.zIndex = 1; });
  await Promise.all(L.map((a, i) => go(a, 'walk', () => a.gx <= pond.gx - PW * .32 + i * PW * .42 + w * .4)));
  const refl = L.map((a, i) => { const r = el(amb, 'refl', `<div>${rigSVG(true, 'drink', 'lioness')}</div>`, `--sz:${a.sz}px;top:${groundY - 2}px;height:${PH * .7}px`);
    return addActor({ el: r, w: a.w, ax: a.w / 2, gx: a.gx, step() { this.gx = a.gx; } }); });
  L.forEach(a => { gait(a, 'stand'); a.v = 0; }); await wait(500); L.forEach(a => gait(a, 'drink')); pond.el.classList.add('sip');
  await wait(7000); pond.el.classList.remove('sip'); refl.forEach(dropActor);
  L.forEach(a => gait(a, 'stand')); await wait(500); await wink(L[1]);
  await Promise.all(L.map(a => goOff(a, 'walk').then(() => dropActor(a))));
  await scrollOff(pond); dropActor(pond);
}

// 4 Erdmännchen-Wache: drei Erdmännchen drehen gleichzeitig die Köpfe
async function meerkats(amb) {
  const top = rndTop(), H = 46, groundY = vh(top) + 60;
  const gx = B().toGround(innerWidth + 60);
  const m = prop(amb, `<div class="mks">${MEERKAT}${MEERKAT}${MEERKAT}</div>`, 'mk', 84, H, groundY, gx, 1);
  m.el.classList.add('up');
  const turns = setInterval(() => m.el.classList.toggle('lookl'), 2400);
  await scrollOff(m); clearInterval(turns); dropActor(m);
}

// 5 Giraffen-Parade: Schattenrisse ziehen über den Horizont
async function giraffes(amb) {
  const g = el(amb, 'giraffes', `<svg viewBox="0 0 150 64">${giraffe(0, 1)}${giraffe(52, .86)}${giraffe(98, .7)}</svg>`);
  const ltr = Math.random() < .5, y0 = vh(R(43, 46)) - 52, D = 70000, t0 = performance.now();
  g.classList.toggle('rtl', !ltr);
  await new Promise(res => { const a = addActor({ el: g, step() { const k = (performance.now() - t0) / D; if (k >= 1) { a.step = null; dropActor(a); res(); return; }
    const x = ltr ? -160 + (innerWidth + 320) * k : innerWidth + 160 - (innerWidth + 320) * k; g.style.transform = `translate3d(${x}px,${y0}px,0)`; } }); });
}

// 6 Zebra-Verwirrung: ein Zebra mit acht Beinen? Es sind zwei – sie trennen sich, ein Löwe staunt
async function zebras(amb) {
  const top = rndTop(), W = 92, H = 70, groundY = vh(top) + 62;
  const z1 = prop(amb, `<div class="iw">${ZEBRA}</div>`, 'zebra walking flipz', W, H, groundY, B().toGround(innerWidth + W), 1);
  const z2 = prop(amb, `<div class="iw">${ZEBRA}</div>`, 'zebra walking flipz', W, H, groundY + 1, B().toGround(innerWidth + W + 9), 0);
  const p1 = walkTo(z1, -34, B().toGround(innerWidth * .55)), p2 = walkTo(z2, -34, B().toGround(innerWidth * .55) + 9);
  await Promise.all([p1, p2]);
  z1.el.classList.remove('walking'); z2.el.classList.remove('walking'); await wait(900);
  addFx(amb, 'zzz q', '❓', `${groundY - H - 10}px`, z1.gx, 2600);
  await wait(1200);
  z1.el.classList.add('walking'); z2.el.classList.add('walking'); z2.el.classList.remove('flipz');
  await Promise.all([walkOff(z1, -40).then(() => dropActor(z1)), walkOff(z2, 30).then(() => dropActor(z2))]);
}

// 7 Flamingo-Ballett: drei Flamingos wechseln gleichzeitig das Standbein
async function flamingos(amb) {
  const top = 58 - lift() + Math.random() * 2, groundY = vh(top) + 60, PW = 190, PH = 42;
  const gx = B().toGround(innerWidth + PW);
  const pond = prop(amb, POND, 'pond', PW, PH, groundY + 14, gx, 0);
  const f = prop(amb, `<div class="fls">${FLAMINGO}${FLAMINGO}${FLAMINGO}</div>`, 'fl', 120, 64, groundY, gx, 1);
  const sw = setInterval(() => f.el.classList.toggle('sw'), 3000);
  await scrollOff(pond); clearInterval(sw); dropActor(f); dropActor(pond);
}

// 8 Elefant duscht: Rüssel hoch, Wasser spritzt, kleiner Regenbogen
async function elephant(amb) {
  const top = rndTop(), W = 100, H = 76, groundY = vh(top) + 64;
  const e = prop(amb, '<div class="iw">' + ELEPHANT + '<div class="shower">' + '<i></i>'.repeat(9) + '</div><svg class="rb" viewBox="0 0 60 30">' + ['#ff9ab0', '#ffe98a', '#a8e6a0', '#9fd2ff'].map((c, i) => `<path d="M${4 + i * 3} 30 A${26 - i * 3} ${24 - i * 3} 0 0 1 ${56 - i * 3} 30" stroke="${c}" stroke-width="2.6" fill="none"/>`).join('') + '</svg></div>', 'ele walking flipz', W, H, groundY, B().toGround(innerWidth + W), 1);
  await walkTo(e, -26, B().toGround(innerWidth * R(.5, .7)));
  e.step = null; e.el.classList.remove('walking'); await wait(600);
  e.el.classList.add('up'); await wait(700); e.el.classList.add('spray'); await wait(4200);
  e.el.classList.remove('spray'); await wait(300); e.el.classList.remove('up'); await wait(1800);
  e.el.classList.add('walking'); await walkOff(e, -26); dropActor(e);
}

// 10 Nashorn-Vogel-Freundschaft: Vogel reitet mit, hüpft und pickt
async function rhino(amb) {
  const top = rndTop(), W = 110, H = 72, groundY = vh(top) + 62, ltr = Math.random() < .5;
  const r = prop(amb, '<div class="iw">' + RHINO + '<i class="bird">🐦</i></div>', 'rhino walking' + (ltr ? '' : ' flipz'), W, H, groundY, B().toGround(ltr ? -W : innerWidth + W), 1);
  await walkOff(r, ltr ? 22 : -22); dropActor(r);
}

// 11 Sternbild erwacht: die Löwen-Linien werden golden, der Löwe nickt
async function leoAwake(amb) {
  const e = document.createElement('div'); e.className = 'leo';
  e.style.top = (3 + Math.random() * 8) + 'vh'; e.style.left = (8 + Math.random() * 50) + 'vw';
  e.innerHTML = `<svg viewBox="0 0 100 90"><g class="ln">${LEO_LINES.map(([a, b], i) => `<line x1="${LEO[a][0]}" y1="${LEO[a][1]}" x2="${LEO[b][0]}" y2="${LEO[b][1]}" style="animation-delay:${2 + i * .25}s"/>`).join('')}
    ${LEO.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 2 || i === 8 ? 2.6 : 1.8}" style="animation-delay:${i * .18}s"/>`).join('')}</g></svg>`;
  amb.appendChild(e); await wait(6000); e.classList.add('awake'); await wait(7000); e.classList.add('out'); await wait(2500); e.remove();
}

// 12 Polarlicht-Vorhang (selten, nur nachts)
async function aurora(amb) {
  const a = el(amb, 'aurora', '<i></i><i></i><i></i>');
  await wait(300); a.classList.add('on'); await wait(20000); a.classList.remove('on'); await wait(4000); a.remove();
}

// 13 Sternschnuppen-Wunsch: ein Junges schließt die Augen und wünscht sich was
async function wish(amb) {
  if (!isNight()) return groom(amb);
  const sz = 38, w = sz * ASPECT, top = rndTop() + 1.5;
  const c = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: 'cub' });
  await goTo(c, 'walk', B().toGround(innerWidth * R(.45, .65))); gait(c, 'stand'); await wait(600);
  shootingStar(amb, true); await wait(800);
  c.el.classList.add('sleep');
  for (let i = 0; i < 3; i++) { addFx(amb, 'zzz note', ['✨', '💫', '⭐'][i], `calc(${top}vh - ${sz * .2}px)`, c.gx + R(-10, 10), 2600); await wait(700); }
  await wait(1200); c.el.classList.remove('sleep'); await wink(c);
  await goOff(c, 'walk'); dropActor(c);
}

// 15 Wolken-Tiere: Elefant, Giraffe und Schildkröte aus Wolken ziehen vorbei
async function cloudZoo(amb) {
  const C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const shapes = [
    [C(40, 40, 22), C(60, 36, 20), C(24, 44, 14), C(78, 30, 14), C(88, 40, 7), C(92, 50, 6), C(94, 59, 5), C(30, 60, 7), C(52, 60, 7)].join(''), // Elefant
    [C(30, 60, 16), C(48, 58, 14), C(60, 44, 7), C(66, 32, 6), C(71, 21, 6), C(78, 14, 7), C(28, 74, 5), C(50, 74, 5)].join(''), // Giraffe
    [C(46, 50, 20), C(30, 54, 12), C(62, 54, 12), C(74, 48, 8), C(28, 66, 5), C(64, 66, 5)].join(''), // Schildkröte
  ];
  const s = shapes[Math.random() * shapes.length | 0];
  const c = el(amb, 'czoo', `<svg viewBox="0 0 110 90"><g fill="#fff">${s}</g></svg>`);
  const ltr = Math.random() < .5, y0 = vh(R(6, 20)), D = 55000, t0 = performance.now();
  await new Promise(res => { const a = addActor({ el: c, step() { const k = (performance.now() - t0) / D; if (k >= 1) { a.step = null; dropActor(a); res(); return; }
    const x = ltr ? -160 + (innerWidth + 320) * k : innerWidth + 160 - (innerWidth + 320) * k; c.style.transform = `translate3d(${x}px,${y0}px,0)`; c.style.opacity = Math.min(1, k * 8, (1 - k) * 8) * .85; } }); });
}

// 16 Hitzeflimmern über dem Horizont (nur am Tag)
async function heat(amb) {
  const h = el(amb, 'heat', '<i></i><i></i><i></i><i></i>');
  await wait(200); h.classList.add('on'); await wait(16000); h.classList.remove('on'); await wait(3000); h.remove();
}

// 17 Sommergewitter in der Ferne: lautloses Wetterleuchten
async function storm(amb) {
  const s = el(amb, 'storm', `<svg viewBox="0 0 200 50"><g fill="#6f6a9a">${[[30, 34, 20], [56, 28, 24], [86, 30, 22], [114, 26, 26], [146, 32, 20], [170, 36, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="10" y="34" width="176" height="16"/></g></svg><b></b>`, `left:${R(5, 55).toFixed(0)}vw`);
  await wait(200); s.classList.add('on');
  for (let i = 0; i < 5; i++) { await wait(R(1800, 3600)); s.classList.remove('fl'); void s.offsetWidth; s.classList.add('fl'); }
  await wait(2500); s.classList.remove('on'); await wait(3000); s.remove();
}

// 18 Pusteblumen-Wind: Schirmchen treiben quer durchs Bild
async function seedWind(amb) {
  const p = el(amb, 'seedw', Array.from({ length: 14 }, () => `<i style="top:${R(10, 70).toFixed(0)}%;animation-duration:${R(10, 16).toFixed(1)}s,${R(2, 3.4).toFixed(1)}s;animation-delay:${R(0, 6).toFixed(1)}s"><b>✳</b></i>`).join(''));
  await wait(24000); p.remove();
}

// 19 Der verlorene Ball: rollt davon, ein Elefant schießt ihn zurück
async function lostBall(amb) {
  const top = rndTop() + 1.5, sz = 36, w = sz * ASPECT, groundY = vh(top) + sz * .985;
  const bel = el(amb, 'ballb', BALL, `top:${groundY - 16}px`);
  const b = addActor({ el: bel, w: 16, ax: 8, gx: B().toGround(innerWidth + 20) });
  const c = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'gallop', sx: innerWidth + w * 2, kind: 'cub' });
  b.step = dt => { b.gx -= 130 * dt; bel.firstChild.style.transform = `rotate(${(-b.gx * 6) % 360}deg)`; if (offLeft(b)) b.step = null; };
  await goTo(c, 'gallop', B().toGround(innerWidth * .22)); gait(c, 'stand'); await wait(900);
  const ele = el(amb, 'elepeek', ELEPHANT, `top:${groundY - 70}px`); await wait(900);
  // Ball fliegt im Bogen zurück zum Jungen
  const g0 = B().toGround(-10), g1 = c.gx - w * .4, t0 = performance.now();
  await new Promise(res => { b.step = () => { const k = Math.min(1, (performance.now() - t0) / 1100); b.gx = g0 + (g1 - g0) * k; b.dy = -Math.sin(k * Math.PI) * 70; if (k >= 1) { b.step = null; res(); } }; });
  hop(c, sz * .5, 480); await wait(600); ele.classList.add('out'); await wink(c);
  c.faceLeft = false; c.svg.classList.remove('flip');
  b.step = dt => { b.gx += 120 * dt; bel.firstChild.style.transform = `rotate(${(b.gx * 6) % 360}deg)`; };
  await goOff(c, 'gallop'); dropActor(c); dropActor(b); ele.remove();
}

// 20 Löwen-Selfie: Handy hoch, Blitz, Zwinkern
async function selfie(amb) {
  const sz = 60, w = sz * ASPECT, top = rndTop();
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: anyLion() });
  await goTo(a, 'walk', B().toGround(innerWidth * R(.45, .7))); gait(a, 'stand'); await wait(500);
  a.el.classList.add('look'); const ph = onLion(a, 'phone', '📱', 96, 30); await wait(1400);
  const f = onLion(a, 'flash', '', 92, 34); await wait(700); f.remove();
  await wait(500); ph.remove(); a.el.classList.remove('look'); await wait(300); await wink(a);
  await leave(a); dropActor(a);
}

// 21 Großputz: Mähne wird glatt geleckt, springt dann wieder hoch
async function groom(amb) {
  const sz = 62, w = sz * ASPECT, top = rndTop();
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: anyMane() });
  await goTo(a, 'walk', B().toGround(innerWidth * R(.45, .7))); gait(a, 'stand'); await wait(500);
  a.el.classList.add('lick'); await wait(1200); a.el.classList.add('flat'); await wait(2600); a.el.classList.remove('lick'); await wait(900);
  a.el.classList.remove('flat'); a.el.classList.add('boing'); await wait(900); a.el.classList.remove('boing');
  addFx(amb, 'zzz note', '✨', `calc(${top}vh)`, a.gx - w * .3, 2400); await wink(a);
  await leave(a); dropActor(a);
}

// 22 Kronen-Anprobe: Krone rutscht über die Augen, Kopfschütteln, sitzt
async function crownTry(amb) {
  const sz = 62, w = sz * ASPECT, top = rndTop();
  const a = unicorn(amb, { topVh: top, sz, faceLeft: true, gait: 'walk', sx: innerWidth + w, kind: anyMane() });
  await goTo(a, 'walk', B().toGround(innerWidth * R(.45, .7))); gait(a, 'stand'); await wait(400);
  a.el.classList.add('look'); const cr = onLion(a, 'crown', '👑', 80, 14); await wait(1100);
  cr.classList.add('slip'); await wait(1500); a.el.classList.add('shake'); await wait(1300); a.el.classList.remove('shake');
  cr.classList.remove('slip'); cr.classList.add('sit'); await wait(900); a.el.classList.remove('look'); await wait(200); await wink(a);
  cr.style.left = (a.faceLeft ? 18 : 82) + '%';
  await leave(a); dropActor(a);
}

// 23 Trommelkreis am Abendfeuer
async function drums(amb) {
  if (!isNight() && !document.documentElement.classList.contains('dusk')) return crownTry(amb);
  const sz = 50, w = sz * ASPECT, top = rndTop(), groundY = vh(top) + sz * .985;
  const fire = prop(amb, FIRE + '<b class="glow"></b>', 'fire', 46, 40, groundY + 4, B().toGround(innerWidth + 60), 2);
  await wait(2500);
  const L = [0, 1, 2].map(i => unicorn(amb, { topVh: top + (i === 1 ? -.6 : .3), sz: sz * (i === 2 ? .6 : 1), faceLeft: true, gait: 'walk', sx: innerWidth + w * (1 + i), kind: [anyMane(), 'lioness', 'cub'][i] }));
  L[1].el.style.zIndex = 0;
  const spots = [-w * .75, w * .1, w * .8];
  await Promise.all(L.map((a, i) => go(a, 'walk', () => a.gx <= fire.gx + spots[i])));
  L.forEach(a => { gait(a, 'lie'); a.v = 0; a.el.classList.add('drum'); });
  const notes = setInterval(() => addFx(amb, 'zzz note', ['🥁', '♪', '♫'][Math.random() * 3 | 0], `calc(${top}vh)`, fire.gx + R(-w, w), 2600), 700);
  await wait(9000); clearInterval(notes); L.forEach(a => a.el.classList.remove('drum'));
  await wink(L[2]); L.forEach(a => gait(a, 'stand'));
  await Promise.all(L.map(a => leave(a).then(() => dropActor(a))));
  await scrollOff(fire); dropActor(fire);
}

// 24 Drachen steigen lassen: Löwe läuft mit einem Sternendrachen über die Wiese
async function kite(amb) {
  const sz = 56, w = sz * ASPECT, ltr = Math.random() < .5;
  const a = unicorn(amb, { topVh: rndTop(), sz, faceLeft: !ltr, gait: 'walk', sx: ltr ? -w : innerWidth + w, kind: anyLion() });
  const k = document.createElement('div'); k.className = 'onl kite' + (ltr ? '' : ' rtl'); k.innerHTML = `<div>${KITE}</div>`;
  k.style.cssText = ltr ? 'right:70%;bottom:42%' : 'left:70%;bottom:42%'; a.el.appendChild(k);
  await goOff(a, 'walk'); dropActor(a);
}

// 26 Brief-Taube: landet bei „Brüll!“ mit einem Brief
function dove() {
  const amb = document.getElementById('amb'); if (!amb || calmNow()) return;
  const d = el(amb, 'dove', '<b>🕊️</b><i>💌</i>', `left:${R(55, 80).toFixed(0)}vw;top:${R(54, 60).toFixed(0)}vh`);
  setTimeout(() => d.remove(), 6500);
}

// ---------- Reaktionen auf das Spiel ----------
const edgeKats = (cls, n, fx) => {
  const amb = document.getElementById('amb'); if (!amb || calmNow()) return;
  for (const side of n > 1 ? ['l', 'r'] : [Math.random() < .5 ? 'l' : 'r']) {
    const m = el(amb, `edgek ${side} ${cls}`, `<div class="mks">${MEERKAT.repeat(n > 1 ? 2 : 1)}</div>${fx ? `<i>${fx}</i><i>${fx}</i>` : ''}`);
    setTimeout(() => m.classList.add('up'), 30); setTimeout(() => m.classList.remove('up'), 3200); setTimeout(() => m.remove(), 4200);
  }
};
// 27 Zuschauer am Rand jubeln bei Löwenpaar/Rudel
export const cheer = big => edgeKats('cheer', 2, big ? '👑' : '🎉');
// 28 Mitgefühl: ein Erdmännchen hält sich die Augen zu
export const sympathy = () => edgeKats('cover', 1, '');
// 29 Glückssterne: eine 0 auf der Hand lässt drei Sterne fallen
export function luckyStars() {
  const amb = document.getElementById('amb'); if (!amb || calmNow()) return;
  for (let i = 0; i < 3; i++) { const s = el(amb, 'lstar', '⭐', `left:${R(10, 90).toFixed(0)}vw;animation-delay:${i * .45}s`); setTimeout(() => s.remove(), 4200); }
}
// 30 Rudel-Finale: Gruppenbild auf dem Felsen, Sieger in der Mitte
export async function prideFinale() {
  const amb = document.getElementById('amb'); if (!amb || calmNow() || amb.querySelector('.finale')) return;
  const f = el(amb, 'finale', `<div class="frk">${ROCK}</div>
    <div class="fl1">${rigSVG(false, 'stand', 'lioness')}</div><div class="fl2">${rigSVG(true, 'stand', 'dusk')}</div><div class="fl3">${rigSVG(false, 'stand', 'cub')}</div>
    <div class="fwin">${rigSVG(false, 'stand', 'gold')}<i>👑</i></div><b class="flash"></b>`);
  await wait(50); f.classList.add('on'); await wait(2600); f.classList.add('snap'); await wait(7000); f.classList.remove('on'); await wait(1500); f.remove();
}
// 14 Mondphasen: der Mond wächst Nacht für Nacht, in der letzten Nacht ist Vollmond
let moonEl = null;
export function moonPhase(round, rounds) {
  const amb = document.getElementById('amb'); if (!amb) return;
  if (!round || !rounds) { moonEl?.remove(); moonEl = null; return; }
  const k = Math.min(1, round / rounds), dx = (k * 2.2 * 20).toFixed(1);
  if (!moonEl) { moonEl = el(amb, 'mphase', ''); }
  moonEl.innerHTML = `<svg viewBox="-24 -24 48 48"><defs><clipPath id="mpc"><circle r="20"/></clipPath></defs><circle r="20" fill="#fff6d8"/><g clip-path="url(#mpc)"><circle cx="${-dx}" r="21" fill="#232a5e" opacity=".88"/></g><circle cx="-6" cy="-5" r="3" fill="#efe2b8" opacity=".6"/><circle cx="7" cy="6" r="2.2" fill="#efe2b8" opacity=".5"/></svg>`;
  moonEl.title = `${round}/${rounds}`;
}

const GROUND = { hopper, grazer, kiss, sofa, drink, lions, rocket, lionCuddle, pride, cubPlay, roarStar, starRun, nap, tag, carry, picnic, fishing, choir, hammock,
  butterfly, rockNap, waterhole, meerkats, zebras, flamingos, elephant, rhino, wish, lostBall, selfie, groom, crownTry, drums, kite, prideFinale };
const AIR = { plane, balloon, bunny, shooting, leo, lionCloud, rainbowSlide, rain, season, fullMoon, lionBalloon, lanterns, starTrain, waterfall, fireworks: () => fireworks(),
  giraffes, leoAwake, aurora, cloudZoo, heat, storm, seedWind, luckyStars, cheer: () => cheer(true), sympathy, dove, moon: () => moonPhase(3, 5) };
export function initAmbient() {
  const amb = document.getElementById('amb');
  if (!amb || reduced.matches) return;
  window.einhornSzene = n => (GROUND[n] || AIR[n])?.(amb); // zum Ausprobieren in der Konsole
  // zwei ruhige Spuren: Einhörner auf der Wiese, und Kleinigkeiten am Himmel bzw. im Gras – nie zu viel gleichzeitig
  const lane = (list, first, gap) => {
    let k = Math.random() * list.length | 0, busy = false;
    const run = async () => { if (!window.__noLane && !document.documentElement.classList.contains('savanne') && !document.hidden && !busy && !document.documentElement.classList.contains('eco') && !document.documentElement.classList.contains('calm')) { busy = true; try { await list[k++ % list.length](amb); } catch {} busy = false; } setTimeout(run, gap()); };
    setTimeout(run, first);
  };
  // ruhig: lange Pausen, damit es nie überladen wirkt
  dayNight(amb);
  lane(shuffleArr([pride, cubPlay, roarStar, starRun, nap, hopper, kiss, grazer, lions, drink, lionCuddle, rocket, tag, carry, picnic, fishing, choir, hammock,
    butterfly, rockNap, waterhole, meerkats, zebras, flamingos, elephant, rhino, wish, lostBall, selfie, groom, crownTry, drums, kite]), 8000, () => 22000 + Math.random() * 18000);
  // Himmel: nachts Sterne, Mond und Laternen; tagsüber Wolken, Regenbogen, Ballons; dazu Jahreszeit und Regen
  const sky = () => { const n = document.documentElement.classList.contains('night'), d = document.documentElement.classList.contains('dusk');
    const pool = n ? [shooting, leo, leoAwake, fullMoon, lanterns, starTrain, shooting, storm, Math.random() < .35 ? aurora : shooting] : d ? [lanterns, shooting, starTrain, lionBalloon, waterfall, giraffes, storm] : [lionCloud, cloudZoo, rainbowSlide, lionBalloon, balloon, waterfall, starTrain, plane, rain, bunny, cloudZoo, heat, seedWind, giraffes];
    return pool[Math.random() * pool.length | 0](amb); };
  lane([sky], 15000, () => 28000 + Math.random() * 24000);
  // Jahreszeit (im Dezember Schnee) gelegentlich zusätzlich
  lane([season], 45000, () => 120000 + Math.random() * 90000);
}
function shuffleArr(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
