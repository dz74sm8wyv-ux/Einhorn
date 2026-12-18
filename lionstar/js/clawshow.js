// Krallen-Wertung am Ende einer Nacht: Eine Löwenkralle schlitzt die Leinwand auf, der Löwe rollt sie hoch,
// dahinter liegt die Sternen-Savanne. Dann schweben die Karten der Spieler abwechselnd auf ihre Stapel und die Summen zählen mit.
// Antippen überspringt. Gibt ein Promise zurück, das nach dem Ende (oder Überspringen) erfüllt wird.
import { cardMarkup, lionHead } from './cards.js?v=27';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));

const PAW = `<svg viewBox="0 0 120 160" class="cpaw" aria-hidden="true"><defs><linearGradient id="cpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcf6a"/><stop offset="1" stop-color="#c9782a"/></linearGradient></defs>
  <path d="M18 150 Q8 95 30 70 Q60 52 90 70 Q112 95 102 150Z" fill="url(#cpg)" stroke="#7a4310" stroke-width="3"/>
  ${[[28, 52, -18], [50, 40, -6], [72, 40, 6], [93, 52, 18]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="11" ry="14" fill="url(#cpg)" stroke="#7a4310" stroke-width="3"/><path d="M-6 -11 Q-2 -52 6 -11Z" fill="#fff8e8" stroke="#7a4310" stroke-width="2"/></g>`).join('')}
  <ellipse cx="60" cy="100" rx="22" ry="17" fill="#ffe2b0" opacity=".7"/></svg>`;

const LION = `<svg viewBox="0 0 220 170" class="clion" aria-hidden="true">
  <path d="M40 120 Q30 80 70 72 L150 70 Q190 74 186 112 L184 150 L170 150 L168 120 L150 122 L148 150 L134 150 L132 124 L92 124 L90 150 L76 150 L74 124 Q60 124 56 150 L42 150Z" fill="#e8a94a" stroke="#7a4310" stroke-width="3"/>
  <path class="ctail" d="M186 100 Q214 92 206 64" fill="none" stroke="#7a4310" stroke-width="5" stroke-linecap="round"/><circle cx="206" cy="62" r="7" fill="#b8641c"/>
  <g transform="translate(-30 -18)">${lionHead(100, 88, .62, 'happy')}</g></svg>`;

export function clawShow(v, { names = [], avatars = [], sfx = () => {} } = {}) {
  const rr = v.roundResult; if (!rr) return Promise.resolve();
  const n = v.players.length, rows = rr.rows;
  const hands = v.players.map(p => (p.cards || []).map((c, k) => ({ c, k })).filter(x => x.c && (x.c.v !== undefined || x.c.m)));
  const best = Math.min(...rows.map(r => r.sum));
  const root = document.createElement('div');
  root.className = 'claw'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="cscene"><div class="cstars"></div><div class="cmoon"></div><div class="chill"></div>${LION}
      <div class="ccols" style="--n:${n}">${v.players.map((p, i) => `<div class="ccol" data-i="${i}"><div class="cname">${avatars[i] || '🦁'} ${esc(names[i] || p.name)}</div><div class="cstack"></div><div class="csum">0</div></div>`).join('')}</div></div>
    <div class="ccanvas"><div class="cweave"></div><div class="cslash"><i></i><i></i><i></i></div><div class="croll"></div></div>
    ${PAW}<div class="cskip">⏭</div>`;
  document.body.appendChild(root);
  let skipped = false, done;
  const finished = new Promise(r => { done = r; });
  const end = () => { if (root.classList.contains('out')) return; root.classList.add('out'); setTimeout(() => { root.remove(); done(); }, 350); };
  root.addEventListener('pointerdown', () => { skipped = true; end(); });

  (async () => {
    await wait(60); root.classList.add('in');
    await wait(500); if (skipped) return;
    root.classList.add('swipe'); sfx('draw');
    await wait(420); root.classList.add('cut'); sfx('flip');
    await wait(650); if (skipped) return;
    root.classList.add('roll'); sfx('place');
    await wait(1100); if (skipped) return;
    root.classList.add('walk');
    // Karten schweben abwechselnd: Spieler 1 Karte 1, Spieler 2 Karte 1, …, dann Karte 2 usw.
    const sums = Array(n).fill(0), maxK = Math.max(0, ...hands.map(h => h.length));
    const stackEls = [...root.querySelectorAll('.cstack')], sumEls = [...root.querySelectorAll('.csum')];
    const step = Math.max(150, Math.min(320, 2600 / Math.max(1, maxK * n)));
    for (let k = 0; k < maxK; k++) for (let i = 0; i < n; i++) {
      if (skipped) return;
      const x = hands[i][k]; if (!x) continue;
      const pr = new Set(rows[i].pairs || []);
      const src = document.querySelector(`.card[data-p="${i}"][data-c="${x.k}"]`)?.getBoundingClientRect();
      const st = stackEls[i], dst = st.getBoundingClientRect();
      const el = document.createElement('div'); el.className = 'card cfly' + (pr.has(x.k) ? ' cpair' : '');
      el.innerHTML = cardMarkup(x.c);
      const w = dst.width, h = w * 1.5, idx = st.childElementCount;
      const tx = dst.left, ty = dst.top + idx * Math.min(h * .2, 26), rot = ((i * 7 + k * 13) % 9) - 4;
      st.appendChild(el);
      el.style.cssText = `width:${w}px;left:${tx - dst.left}px;top:${ty - dst.top}px;--r:${rot}deg`;
      if (src) { el.style.transform = `translate(${src.left - tx}px,${src.top - ty}px) scale(${src.width / w})`; void el.offsetWidth; }
      else { el.style.transform = 'translateY(-40px) scale(.6)'; el.style.opacity = '0'; void el.offsetWidth; }
      el.style.transform = `rotate(${rot}deg)`; el.style.opacity = '1';
      sfx('flip');
      await wait(step);
      if (!pr.has(x.k) && Number.isFinite(x.c.v)) { sums[i] += x.c.v; sumEls[i].textContent = sums[i]; sumEls[i].classList.remove('pop'); void sumEls[i].offsetWidth; sumEls[i].classList.add('pop'); }
    }
    await wait(450); if (skipped) return;
    rows.forEach((r, i) => { sumEls[i].textContent = r.sum; if (r.sum === best) root.querySelector(`.ccol[data-i="${i}"]`).classList.add('cwin'); });
    sfx('tick');
    await wait(1500); end();
  })();
  return finished;
}
