// Krönung am Spielende (23.12.2026): Nach der letzten Krallen-Wertung senkt sich eine goldene Krone auf den Sieger,
// goldenes Licht, das echte Löwenbrüllen, dazu „[Name] hat gewonnen!“. Gleichstand: alle Sieger nebeneinander, jeder mit Krone.
// Nur transform/opacity werden animiert (flüssig auf dem iPhone). Antippen überspringt. Gibt ein Promise zurück.
import { T } from './i18n.js?v=38';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));

const CROWN = `<svg viewBox="0 0 120 84" aria-hidden="true"><defs>
  <linearGradient id="crg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f6c94c"/><stop offset=".7" stop-color="#d99a1e"/><stop offset="1" stop-color="#a8680c"/></linearGradient>
  <linearGradient id="crb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#b9780f"/></linearGradient>
  <radialGradient id="crj" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0e8"/><stop offset=".4" stop-color="#e0306a"/><stop offset="1" stop-color="#7a0c30"/></radialGradient>
  <radialGradient id="crs" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d8f0ff"/><stop offset=".45" stop-color="#2f7ae0"/><stop offset="1" stop-color="#0c2f7a"/></radialGradient></defs>
  <path d="M8 66 L4 18 L32 42 L60 6 L88 42 L116 18 L112 66 Z" fill="url(#crg)" stroke="#7a4a08" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M60 14 L84 44 L60 36 L36 44Z" fill="#fff8d0" opacity=".35"/>
  <rect x="6" y="62" width="108" height="16" rx="5" fill="url(#crb)" stroke="#7a4a08" stroke-width="2.5"/>
  <circle cx="4" cy="16" r="5" fill="#fff1a8" stroke="#7a4a08" stroke-width="2"/><circle cx="60" cy="5" r="6" fill="#fff1a8" stroke="#7a4a08" stroke-width="2"/><circle cx="116" cy="16" r="5" fill="#fff1a8" stroke="#7a4a08" stroke-width="2"/>
  <ellipse cx="60" cy="70" rx="8" ry="5.5" fill="url(#crj)" stroke="#5a0a20" stroke-width="1.2"/>
  <ellipse cx="32" cy="70" rx="5.5" ry="4.5" fill="url(#crs)" stroke="#0a2050" stroke-width="1.2"/><ellipse cx="88" cy="70" rx="5.5" ry="4.5" fill="url(#crs)" stroke="#0a2050" stroke-width="1.2"/>
  <path d="M12 64 Q60 56 108 64" stroke="#fff6c8" stroke-width="2" fill="none" opacity=".7"/></svg>`;

export function crownShow(v, { avatars = [], sfx = () => {}, roar = () => {}, haptic = () => {} } = {}) {
  const go = v.gameResult; if (!go) return Promise.resolve();
  const win = go.ranking.filter(r => r.winner);
  if (!win.length) return Promise.resolve();
  const meWon = win.some(r => r.i === v.me);
  const names = win.map(r => r.i === v.me ? T('Du') : esc(r.name));
  const title = win.length > 1
    ? T('{w} gewinnen gemeinsam!', { w: names.join(' & ') })
    : (win[0].i === v.me ? T('Du hast gewonnen!') : T('{w} hat gewonnen!', { w: names[0] }));
  const easy = v.mode === 'easy', pts = easy ? win[0].stars : win[0].total;
  const sub = !Number.isFinite(pts) ? '' : easy ? T('mit {p} Sternschnuppen', { p: pts }) : T('mit {p} Punkten', { p: pts });
  const size = Math.round(Math.min(130, innerWidth / (win.length + 1.2), innerHeight * .2));

  const root = document.createElement('div');
  root.className = 'crowning' + (meWon ? ' crme' : ''); root.setAttribute('role', 'status');
  root.innerHTML = `<div class="crbg"></div><div class="crrays"></div>
    <div class="crstage">
      <div class="crrow">${win.map(r => `<div class="crw" style="--s:${size}px"><div class="crglow"></div><div class="crflash"></div><div class="crav">${avatars[r.i] || '🦁'}</div><div class="crc">${CROWN}</div></div>`).join('')}</div>
      <div class="crtitle">${title}</div><div class="crsub">${esc(sub)}</div>
    </div>`;
  document.body.appendChild(root);
  let skipped = false, done;
  const finished = new Promise(r => { done = r; });
  const end = () => { if (root.classList.contains('out')) return; root.classList.add('out'); setTimeout(() => { root.remove(); done(); }, 450); };
  const t0 = performance.now();
  root.addEventListener('pointerdown', () => { if (performance.now() - t0 < 700) return; skipped = true; end(); });
  const A = (el, kf, o) => el?.animate?.(kf, { fill: 'both', ...o });

  (async () => {
    A(root.querySelector('.crbg'), [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    A(root.querySelector('.crrays'), [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.6) rotate(0deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(25deg)' }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.3,1)' });
    root.querySelectorAll('.crav').forEach((el, i) => A(el, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 560, delay: 200 + i * 120, easing: 'ease-out' }));
    sfx('open'); haptic('tap');
    await wait(650); if (skipped) return;
    // Krone senkt sich – mit kleinem Federn beim Aufsetzen
    const drop = 760;
    root.querySelectorAll('.crc').forEach((el, i) => A(el, [
      { transform: 'translate(-50%, -60vh) rotate(-14deg) scale(1.25)', opacity: 0 },
      { transform: 'translate(-50%, -20vh) rotate(-6deg) scale(1.15)', opacity: 1, offset: .45 },
      { transform: 'translate(-50%, 6%) rotate(3deg) scale(1)', offset: .8 },
      { transform: 'translate(-50%, -4%) rotate(-1deg) scale(1)', offset: .9 },
      { transform: 'translate(-50%, 0) rotate(0deg) scale(1)', opacity: 1 }], { duration: drop, delay: i * 140, easing: 'cubic-bezier(.45,.05,.55,1)' }));
    await wait(drop * .8); if (skipped) return;
    // Aufsetzen: Lichtblitz, Funken, Brüllen, Vibration
    sfx('crown'); setTimeout(() => !skipped && roar(), 120);
    haptic('crown'); setTimeout(() => !skipped && haptic('success'), 560);
    root.querySelectorAll('.crflash').forEach(el => A(el, [{ transform: 'scale(.4)', opacity: .95 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 750, easing: 'ease-out' }));
    root.querySelectorAll('.crglow').forEach(el => A(el, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' }));
    root.querySelectorAll('.crw').forEach(w => sparks(w, 18));
    A(root.querySelector('.crtitle'), [{ opacity: 0, transform: 'translateY(14px) scale(.7)' }, { opacity: 1, transform: 'translateY(0) scale(1.06)', offset: .7 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 120, easing: 'ease-out' });
    A(root.querySelector('.crsub'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 450 });
    await wait(3200); if (skipped) return;
    end();
  })().catch(() => end());
  return finished;
}

function sparks(host, k) {
  for (let i = 0; i < k; i++) {
    const s = document.createElement('i'); s.className = 'crspark'; s.textContent = i % 3 ? '✦' : '★';
    host.appendChild(s);
    const a = (i / k) * Math.PI * 2 + Math.random() * .3, d = 70 + Math.random() * 90;
    s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 0 }],
      { duration: 800 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }).onfinish = () => s.remove();
  }
}
