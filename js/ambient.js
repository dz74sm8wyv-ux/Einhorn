// Ruhige Hintergrund-Szenen: Himmel verfärbt sich, Wolken ziehen, ab und zu hüpft ein kleines Einhorn
// über die Wiese oder zwei Einhörner treffen sich zum Kuss. Langsam und dezent, hinter dem Spieltisch.
const UNI = `<path d="M-62 -6 C-90 -14 -104 6 -96 26 C-106 14 -118 18 -112 34 C-96 40 -80 26 -70 12Z" fill="url(#mane)"/><ellipse cx="0" cy="0" rx="72" ry="40" fill="#fffafd"/><rect x="-52" y="22" width="14" height="58" rx="7" fill="#fffafd"/><rect x="-26" y="26" width="14" height="56" rx="7" fill="#f4eefb"/><rect x="24" y="24" width="14" height="58" rx="7" fill="#fffafd"/><rect x="48" y="20" width="14" height="56" rx="7" fill="#f4eefb"/><g fill="#c9a7e8"><rect x="-52" y="74" width="14" height="8" rx="3"/><rect x="-26" y="76" width="14" height="8" rx="3"/><rect x="24" y="76" width="14" height="8" rx="3"/><rect x="48" y="70" width="14" height="8" rx="3"/></g><path d="M40 -20 C58 -50 70 -72 86 -80 L104 -58 C92 -46 78 -20 66 6Z" fill="#fffafd"/><ellipse cx="100" cy="-74" rx="30" ry="22" transform="rotate(20 100 -74)" fill="#fffafd"/><ellipse cx="122" cy="-62" rx="10" ry="8" fill="#ffd6e8"/><circle cx="104" cy="-80" r="4" fill="#4a3b6b"/><circle cx="105.5" cy="-81.5" r="1.3" fill="#fff"/><path d="M86 -96 L80 -88 L94 -90Z" fill="#fffafd"/><path d="M92 -94 L112 -140 L104 -90Z" fill="#ffd98a" stroke="#f3b85c" stroke-width="2"/><path d="M78 -92 C60 -86 52 -60 44 -36 C38 -20 30 -12 28 -4 C48 -18 58 -40 66 -58 C72 -72 80 -84 92 -88Z" fill="url(#mane)"/><circle cx="70" cy="-70" r="10" fill="#ff9ecf"/><circle cx="58" cy="-48" r="10" fill="#ffd38a"/><circle cx="48" cy="-26" r="9" fill="#9fe3c9"/>`;
const uniSVG = (flip = false) => `<svg viewBox="-125 -150 270 240" class="uni${flip ? ' flip' : ''}"><g>${UNI}</g></svg>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function initAmbient() {
  const amb = document.getElementById('amb');
  if (!amb) return;
  // Himmelsfarben, die langsam ineinander übergehen
  amb.insertAdjacentHTML('beforeend', '<div class="sky s1"></div><div class="sky s2"></div><div class="sky s3"></div>');
  // weiche Wolken in verschiedenen Höhen und Tempi
  for (let i = 0; i < 5; i++) {
    const c = document.createElement('div'); c.className = 'cloudy';
    c.style.top = (4 + i * 6 + Math.random() * 4) + 'vh';
    c.style.setProperty('--w', (160 + Math.random() * 200) + 'px');
    c.style.setProperty('--t', (140 + Math.random() * 120) + 's');
    c.style.animationDelay = (-Math.random() * 260) + 's, ' + (-Math.random() * 40) + 's';
    amb.appendChild(c);
  }
  if (reduced.matches) return;
  window.einhornSzene = n => ({ hopper, kiss, butterflies })[n]?.(amb); // zum Ausprobieren in der Konsole
  const scenes = [hopper, kiss, hopper, butterflies];
  let k = Math.random() * scenes.length | 0;
  const next = () => setTimeout(() => { if (!document.hidden) scenes[k++ % scenes.length](amb); next(); }, 28000 + Math.random() * 22000);
  setTimeout(() => { scenes[k++ % scenes.length](amb); next(); }, 9000);
}

// kleines Einhorn hüpft gemütlich über die Wiese
function hopper(amb) {
  const ltr = Math.random() < .5;
  const w = document.createElement('div'); w.className = 'walker';
  w.style.top = (60 + Math.random() * 8) + 'vh'; w.style.setProperty('--sz', (54 + Math.random() * 20) + 'px');
  w.innerHTML = `<div class="hop">${uniSVG(!ltr)}</div>`;
  amb.appendChild(w);
  const dur = 16000 + Math.random() * 6000;
  w.animate([{ transform: `translateX(${ltr ? -12 : 112}vw)` }, { transform: `translateX(${ltr ? 112 : -12}vw)` }], { duration: dur, easing: 'linear', fill: 'forwards' });
  setTimeout(() => w.remove(), dur + 200);
}

// zwei Einhörner treffen sich, geben sich einen Kuss, ein großes pinkes Herz steigt auf
function kiss(amb) {
  const top = (60 + Math.random() * 6) + 'vh';
  const W = 66 * 1.125, cx = Math.max(W + 10, innerWidth * .27); // links neben dem großen Einhorn
  const mk = (from, to, flip) => {
    const w = document.createElement('div'); w.className = 'walker slow'; w.style.top = top; w.style.setProperty('--sz', '66px');
    w.innerHTML = `<div class="hop">${uniSVG(flip)}</div>`; amb.appendChild(w);
    w.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)`, offset: .45 }, { transform: `translateX(${to}px)`, offset: .75 }, { transform: `translateX(${from}px)` }],
      { duration: 22000, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => w.classList.add('kissing'), 9200); setTimeout(() => w.classList.remove('kissing'), 16000);
    setTimeout(() => w.remove(), 22200);
    return w;
  };
  // Mitte etwas versetzt, damit die Köpfe sich berühren
  mk(-W - 20, cx - W + 8, false); mk(innerWidth + 20, cx - 8, true);
  setTimeout(() => {
    const h = document.createElement('div'); h.className = 'bigheart'; h.style.left = cx + 'px'; h.style.top = `calc(${top} - 30px)`;
    h.innerHTML = '<span>💗</span><i>💕</i><i>💖</i><i>💞</i>';
    amb.appendChild(h); setTimeout(() => h.remove(), 7000);
  }, 10200);
}

// ein paar Schmetterlinge flattern gemächlich vorbei
function butterflies(amb) {
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('div'); b.className = 'bfly'; b.textContent = '🦋';
    b.style.top = (35 + Math.random() * 25) + 'vh';
    b.style.animationDelay = (i * 1.6) + 's, 0s';
    b.style.setProperty('--y', (Math.random() * 18 - 9) + 'vh');
    amb.appendChild(b); setTimeout(() => b.remove(), 26000);
  }
}
