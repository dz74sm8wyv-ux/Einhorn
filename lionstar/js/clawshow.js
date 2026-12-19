// Krallen-Wertung am Ende einer Nacht: Drei Löwenkrallen schlitzen die Tischmitte (Stapel und Ablage) von hinten auf,
// dahinter liegt eine weiße Fläche. Darauf schweben die Karten der Spieler abwechselnd auf ihre Stapel und die Summen zählen mit.
// Die Hände der Spieler bleiben sichtbar. Antippen überspringt. Gibt ein Promise zurück, das am Ende erfüllt wird.
import { cardMarkup } from './cards.js?v=29';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const CLAW = `<svg viewBox="0 0 40 90" aria-hidden="true"><defs><linearGradient id="ckg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#e9dcc0"/><stop offset="1" stop-color="#b9a27a"/></linearGradient></defs><path d="M6 0 Q8 52 30 88 Q34 60 34 0Z" fill="url(#ckg)" stroke="#5a3a14" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

export function clawShow(v, { names = [], avatars = [], sfx = () => {}, easy = false } = {}) {
  const rr = v.roundResult; if (!rr) return Promise.resolve();
  const n = v.players.length, rows = rr.rows;
  const hands = v.players.map(p => (p.cards || []).map((c, k) => ({ c, k })).filter(x => x.c && (x.c.v !== undefined || x.c.m)));
  const maxK = Math.max(1, ...hands.map(h => h.length));
  const best = Math.min(...rows.map(r => r.sum));
  // Bühne = Tischmitte (Stapel und Ablage), etwas größer, aber nie über den Bildschirm hinaus
  const c = document.querySelector('.table .center')?.getBoundingClientRect();
  let W = Math.min(innerWidth - 16, Math.max(300, (c?.width || 360) + 40)), H = Math.min(innerHeight * .62, Math.max(230, (c?.height || 260) + 30));
  // Querformat: Mitspieler-Spalte links frei lassen
  const o = document.querySelector('.table .opps')?.getBoundingClientRect();
  const minL = o && c && o.right <= c.left + 4 ? o.right + 10 : 8;
  W = Math.min(W, innerWidth - minL - 8);
  const L = Math.max(minL, Math.min(innerWidth - W - 8, (c ? c.left + c.width / 2 : innerWidth / 2) - W / 2));
  const T = Math.max(8, Math.min(innerHeight - H - 8, (c ? c.top + c.height / 2 : innerHeight / 2) - H / 2));
  const cw = Math.max(26, Math.min(110, W / n * .55, (H - 74) / (1.5 + (maxK - 1) * .2)));
  const off = cw * 1.5 * .2;
  const root = document.createElement('div');
  root.className = 'claw'; root.setAttribute('aria-hidden', 'true');
  root.style.cssText = `left:${L}px;top:${T}px;width:${W}px;height:${H}px;--hh:${H}px`;
  root.innerHTML = `<div class="cwhite"><div class="ccols" style="--n:${n}">${v.players.map((p, i) => `<div class="ccol" data-i="${i}"><div class="cname">${avatars[i] || '🦁'} ${esc(names[i] || p.name)}</div><div class="cstack" style="width:${cw}px;height:${cw * 1.5 + (maxK - 1) * off}px"></div><div class="csum">0</div><div class="cscore"></div></div>`).join('')}</div></div>
    <div class="cslash">${[0, 1, 2].map(k => `<i style="left:${38 + k * 12}%"></i>`).join('')}</div>
    <div class="cclaws">${[0, 1, 2].map(k => `<b style="left:${38 + k * 12}%">${CLAW}</b>`).join('')}</div>`;
  document.body.appendChild(root);
  let skipped = false, done;
  const finished = new Promise(r => { done = r; });
  const end = () => { if (root.classList.contains('out')) return; root.classList.add('out'); setTimeout(() => { root.remove(); done(); }, 400); };
  root.addEventListener('pointerdown', () => { skipped = true; end(); });

  (async () => {
    await wait(40); root.classList.add('poke'); sfx('draw');      // Krallen stechen von hinten durch
    await wait(380); if (skipped) return;
    root.classList.add('rip'); sfx('flip');                        // und reißen nach unten
    await wait(520); if (skipped) return;
    root.classList.add('open'); sfx('place');                     // die Leinwand klafft auf, dahinter Weiß
    await wait(650); if (skipped) return;
    root.classList.add('cols');
    const sums = Array(n).fill(0);
    const stackEls = [...root.querySelectorAll('.cstack')], sumEls = [...root.querySelectorAll('.csum')];
    const step = Math.max(160, Math.min(340, 2800 / (maxK * n)));
    for (let k = 0; k < maxK; k++) for (let i = 0; i < n; i++) {    // abwechselnd: Karte 1 von allen, dann Karte 2 …
      if (skipped) return;
      const x = hands[i][k]; if (!x) continue;
      const pr = new Set(rows[i].pairs || []);
      const src = document.querySelector(`.card[data-p="${i}"][data-c="${x.k}"]`)?.getBoundingClientRect();
      const st = stackEls[i], dst = st.getBoundingClientRect(), idx = st.childElementCount;
      const el = document.createElement('div'); el.className = 'card cfly' + (pr.has(x.k) ? ' cpair' : '');
      el.innerHTML = cardMarkup(x.c);
      const tx = dst.left, ty = dst.top + idx * off, rot = ((i * 7 + k * 13) % 7) - 3;
      el.style.cssText = `width:${cw}px;left:0;top:${idx * off}px`;
      st.appendChild(el);
      el.style.transform = src ? `translate(${src.left - tx}px,${src.top - ty}px) scale(${src.width / cw})` : 'translateY(-30px) scale(.6)';
      if (!src) el.style.opacity = '0';
      void el.offsetWidth;
      el.style.transform = `rotate(${rot}deg)`; el.style.opacity = '1';
      sfx('flip');
      await wait(step);
      if (!pr.has(x.k) && Number.isFinite(x.c.v)) { sums[i] += x.c.v; const s = sumEls[i]; s.textContent = sums[i]; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
    }
    await wait(400); if (skipped) return;
    const scEls = [...root.querySelectorAll('.cscore')];
    rows.forEach((r, i) => {
      sumEls[i].textContent = r.sum; if (r.sum === best) root.querySelector(`.ccol[data-i="${i}"]`).classList.add('cwin');
      // Was die Nacht bringt: Brüll geglückt = 0, daneben +7; dazu der neue Gesamtstand
      const roar = rr.caller === i ? (r.winner ? '🦁 ✓ ' : '🦁 +7 ') : '';
      scEls[i].innerHTML = easy ? (r.winner ? '+1 🌠' : '') : `${roar}<b>${r.score >= 0 ? '+' : '−'}${Math.abs(r.score)}</b> → ${r.total}`;
    });
    root.classList.add('scored'); sfx('tick');
    await wait(v.gameResult ? 1800 : 3600); end();
  })();
  return finished;
}
