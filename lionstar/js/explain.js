// Erklärfilm „Lionstar in einer Minute“: läuft beim allerersten Öffnen und über den Knopf #tut. Keine Videodatei, sondern ein Film aus
// echten Karten des gewählten Decks: scharf auf jedem Gerät, in allen Sprachen, ohne Internet.
// Aufbau: SC = Kapitel, jedes mit Schritten [ms, was]. Beim Springen werden alle Schritte davor sofort ausgeführt, so stimmt der Tisch immer.
// Die Partie im Film ist durchgerechnet (test/explain.test.mjs prüft sie gegen die Werte und Aktionen aus engine.js).
import { T } from './i18n.js?v=44';
import { deckImg, lionCrest } from './cards.js?v=44';
import { sfx } from './extras.js?v=44';
import { haptic } from './haptic.js?v=44';

const KEY = 'ls-explain';
export const explainSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
export const explainDue = games => (!navigator.webdriver || !!window.__explain) && !games && !localStorage.getItem(KEY) && !localStorage.getItem('ls-known');

// ---------- Drehbuch ----------
// a = Tisch-Aktionen (siehe unten in explain()), me/op = Hand unten/oben, Plätze 0..3
export const SC = [
  { h: 'Darum geht’s', ms: 8000, s: [
    [0, a => { a.deal([2, 0, 12, 1], [9, 7, 11, 3]); a.cap('Du und die anderen haben je 4 Karten.'); }],
    [1500, a => { a.flip('me', [0, 1, 2, 3], 1); a.flip('op', [0, 1, 2, 3], 1); a.snd('flip'); }],
    [2300, a => { a.cap('Die kleinste Summe gewinnt.'); a.sum('me'); a.sum('op'); }],
    [3300, a => { a.win('me'); a.snd('star'); }],
    [4900, a => { a.win(null); a.cap('0 ist die beste Karte, 12 die schlechteste.'); a.mark('me', [1], 'good'); a.mark('me', [2], 'bad'); }],
  ] },
  { h: 'Gut merken', ms: 7600, s: [
    [0, a => { a.deal([3, 12, 3, 9], [11, 0, 5, 4]); a.cap('Aber alle Karten liegen verdeckt.'); }],
    [2300, a => { a.cap('Nur zwei darfst du dir am Anfang ansehen.'); a.flip('me', [0, 1], 1); a.snd('flip'); }],
    [3600, a => { a.know('me', 0); a.know('me', 1); }],
    [5000, a => { a.cap('Merk sie dir!'); a.flip('me', [0, 1], 0); a.snd('flip'); }],
  ] },
  { h: 'Dein Zug', ms: 12400, s: [
    [0, a => { a.turn('me'); a.cap('Zieh eine Karte.'); }],
    [900, a => a.draw(2)],
    [2300, a => { a.cap('Niedrig? Tausche sie gegen eine hohe.'); a.mark('me', [1], 'bad'); }],
    [3900, a => { a.swap('me', 1); a.gain('me', 1, '−10'); }],
    [5700, a => { a.turn('op'); a.cap('Dann sind die anderen dran.'); a.draw(7, true); }],
    [6700, a => a.swap('op', 0)],
    [8000, a => { a.turn('me'); a.cap('Zu hoch? Wirf sie einfach ab.'); a.draw(12); }],
    [10100, a => a.toss()],
  ] },
  { h: 'Check', act: '5 · 6', ms: 7000, s: [
    [0, a => { a.turn('me'); a.cap('Manche Karten können mehr, wenn du sie ziehst und abwirfst.'); a.draw(5); }],
    [2300, a => a.toss()],
    [3000, a => a.cap('5 und 6: Sieh dir eine eigene Karte an.')],
    [3800, a => { a.flip('me', [2], 1); a.snd('flip'); }],
    [4500, a => a.know('me', 2)],
    [5900, a => a.flip('me', [2], 0)],
  ] },
  { h: 'Sneak', act: '8 · 9', ms: 6000, s: [
    [0, a => { a.turn('me'); a.cap('8 und 9: Schau heimlich eine Karte der anderen an.'); a.draw(8); }],
    [1500, a => a.toss()],
    [2400, a => { a.flip('op', [1], 1); a.snd('flip'); }],
    [3100, a => { a.know('op', 1); a.mark('op', [1], 'good'); }],
    [4900, a => { a.flip('op', [1], 0); a.mark('op', [1], ''); }],
  ] },
  { h: 'Switch', act: '10 · 11', ms: 6000, s: [
    [0, a => { a.turn('me'); a.cap('10 und 11: Tausche eine eigene Karte blind mit einer der anderen.'); a.draw(10); }],
    [1500, a => a.toss()],
    [2500, a => { a.mark('me', [3], 'on'); a.mark('op', [1], 'on'); }],
    [3400, a => a.cross(3, 1)],
    [4700, a => { a.cap('Die 0 gehört jetzt dir!'); a.snd('star'); }],
  ] },
  { h: 'Löwenpaar', ms: 7600, s: [
    [0, a => { a.turn('me'); a.cap('Zwei gleiche Karten?'); a.draw(1); a.mark('me', [0, 2], 'on'); }],
    [2000, a => { a.cap('Tausche beide auf einmal gegen die gezogene.'); a.flip('me', [0, 2], 1); a.snd('flip'); }],
    [3700, a => a.pair(0, 2)],
    [5000, a => a.cap('Eine Karte weniger, das drückt deine Summe!')],
  ] },
  { h: 'Brüll!', ms: 9000, s: [
    [0, a => { a.turn('me'); a.cap('Glaubst du, du hast die kleinste Summe?'); a.slide(0); }],
    [1900, a => { a.cap('Dann brülle, statt zu ziehen!'); a.slide(1); }],
    [3000, a => a.roar()],
    [4600, a => { a.slide(-1); a.turn('op'); a.cap('Die anderen haben noch je einen Zug.'); }],
    [5300, a => a.draw(6, true)],
    [6500, a => a.swap('op', 1)],
  ] },
  { h: 'Abrechnung', ms: 12200, s: [
    [0, a => { a.turn(null); a.cap('Jetzt decken alle auf.'); a.flip('me', [0, 1, 2], 1); a.flip('op', [0, 1, 2, 3], 1); a.snd('flip'); }],
    [1200, a => { a.sum('me'); a.sum('op'); }],
    [2300, a => { a.cap('Richtig gebrüllt: Du bekommst 0 Punkte. Die anderen bekommen ihre Summe.'); a.win('me'); a.pts('me', 0); a.pts('op', 22); a.snd('win'); }],
    [5700, a => a.cap('Falsch gebrüllt? Dann zählt deine Summe plus 7.')],
    [8500, a => a.cap('Das war eine Nacht. Am Ende gewinnt, wer die wenigsten Punkte hat.')],
  ] },
];

const PACE = 1.15; // Tempo des Films: Zeiten oben geteilt durch diesen Wert
const I = { pause: '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>', play: '<path d="M8 4.8 19 12 8 19.2z"/>', prev: '<path d="M15.6 5 8.6 12l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', next: '<path d="m8.4 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${I[k]}</svg>`;

// ---------- Film ----------
let open = null;
// onDone('play', name) nach „Jetzt ausprobieren“, sonst onDone('skip'). askName: Namensfeld am Ende zeigen (erster Start)
export function explain({ onDone = () => {}, askName = false } = {}) {
  open?.close();
  const root = document.createElement('div'); root.className = 'xp'; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', T('So geht Lionstar'));
  root.innerHTML = `<div class="xin"><div class="xtop"><div class="xbar" aria-hidden="true">${SC.map(() => '<i><b></b></i>').join('')}</div><button class="sec xskip">${T('Überspringen')}</button></div>
    <div class="xcap"><h2></h2><p aria-live="polite"></p></div>
    <div class="xst" aria-hidden="true"><div class="xlb op"><b>Leo</b><span></span></div><div class="xlb me"><b>${T('Du')}</b><span></span></div><div class="xsp"></div><div class="xpl">${T('Stapel')}</div><div class="xpl di">${T('Ablage')}</div>
      <div class="slide xsl"><span class="slt">${T('Wischen für Brüll! ›››')}</span><span class="knob crest">${lionCrest('xk')}</span></div><div class="xrw"><i></i><i></i><i></i></div></div>
    <div class="xend" hidden><h2>${T('Alles klar?')}</h2><p>${T('Am schnellsten lernst du es beim Spielen. Die erste Partie läuft mit Tipps.')}</p>
      ${askName ? `<input class="xnm" maxlength="16" placeholder="${T('Dein Name')}" aria-label="${T('Dein Name')}" autocomplete="nickname">` : ''}
      <button class="go xgo">${T('Jetzt ausprobieren')}</button><button class="sec xre">${T('Noch mal ansehen')}</button><button class="linkbtn xhm">${T('Zur Startseite')}</button></div>
    <div class="xnav"><button class="sec xpv" aria-label="${T('Zurück')}">${ic('prev')}</button><button class="sec xpp"></button><button class="go xnx">${T('Weiter')} ${ic('next')}</button></div></div>`;
  const $ = q => root.querySelector(q), st = $('.xst'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bars = [...root.querySelectorAll('.xbar b')];
  let fast = false, cards = [], hand, disc, held, uid = 0; // fast = Schritte ohne Bewegung und Ton nachholen (Springen)

  // Karten: {el, v, up, know}. Lage ergibt sich allein aus Hand, Ablage und gezogener Karte
  const mk = v => {
    const el = document.createElement('div'); el.className = 'xc'; el.innerHTML = `<div class="xf"><img src="${deckImg('back')}" alt=""><img src="${deckImg(v)}" alt=""></div><em></em>`;
    st.appendChild(el); const c = { el, v, up: false, know: false, id: ++uid }; cards.push(c); put(c, G.pile, 1, true); return c;
  };
  const kill = c => { c.el.remove(); cards = cards.filter(x => x !== c); };
  const G = { cw: 60, pile: [0, 0], disc: [0, 0], held: [0, 0] };
  const put = (c, [x, y], s = 1, snap) => {
    if (snap) c.el.style.transition = 'none';
    c.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`; c.el.classList.toggle('up', c.up);
    if (snap) { void c.el.offsetWidth; c.el.style.transition = ''; }
  };
  function measure() {
    const W = st.clientWidth, H = st.clientHeight, wide = W / H > 1.25, k = .78; if (!W) return;
    const cw = G.cw = Math.min(118, wide ? Math.min((H - 96) / (1.5 * (1 + k)), W * .125) : Math.min((W - 40) / 4.3, (H - 150) / (1.5 * (2 + k)))), ch = cw * 1.5, gap = cw * 1.07;
    const hx = wide ? W * .3 : W / 2, tot = wide ? ch * (1 + k) + 96 : Math.min(H, ch * (2 + k) + 210), y0 = (H - tot) / 2; G.k = k;
    const oy = y0 + 28 + ch * k / 2, my = y0 + tot - 34 - ch / 2, py = wide ? H / 2 : (oy + ch * k / 2 + my - ch / 2 - 48) / 2;
    G.me = (i, n) => [hx + (i - (n - 1) / 2) * gap, my]; G.op = (i, n) => [hx + (i - (n - 1) / 2) * gap * k, oy];
    const px = wide ? W * .82 : W / 2, d = cw * .62;
    G.pile = [px - d - (wide ? 0 : cw * .55), py]; G.disc = [px + d - (wide ? 0 : cw * .55), py]; G.held = wide ? [px, py] : [px + cw * 1.62, py];
    st.style.setProperty('--card-w', cw + 'px');
    const at = (q, x, y) => { $(q).style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };
    at('.xlb.op', hx, oy - ch * k / 2 - 15); at('.xlb.me', hx, my - ch / 2 - 15); at('.xsp', ...G.disc); at('.xpl', G.pile[0], py + ch / 2 + 12); at('.xpl.di', G.disc[0], py + ch / 2 + 12);
    at('.xsl', wide ? Math.min(px, W - 142) : W / 2, py); at('.xrw', wide ? px : W / 2, py); st.classList.toggle('wide', wide);
    base ||= mkPile(); put(base, G.pile, 1, true);
  }
  let base = null; const mkPile = () => { const c = mk(0); cards = []; c.el.classList.add('xbase'); return c; };
  const lay = snap => {
    for (const w of ['me', 'op']) hand[w].forEach((c, i) => put(c, G[w](i, hand[w].length), w === 'op' ? G.k : 1, snap || fast));
    disc.forEach((c, i) => put(c, [G.disc[0] + (i % 3 - 1) * 1.5, G.disc[1]], 1, snap || fast)); if (held) put(held, G.held, st.classList.contains('wide') ? 1.12 : 1.06, snap || fast);
  };
  const top = c => { c.el.style.zIndex = 20 + ++uid; };
  const chip = (c, t, k = '') => { const e = c.el.querySelector('em'); e.textContent = t; e.className = k; };
  const toDisc = c => { c.up = true; c.know = false; chip(c, ''); c.el.classList.remove('good', 'bad', 'on'); top(c); disc.push(c); while (disc.length > 3) kill(disc.shift()); };
  const lab = (w, t, k = '') => { const s = $(`.xlb.${w} span`); s.textContent = t; s.className = k; };
  const total = w => hand[w].reduce((n, c) => n + c.v, 0);
  const a = {
    snd: k => { if (!fast) { sfx(k); if (k === 'place' || k === 'flip') haptic(k); } },
    cap: t => { const p = $('.xcap p'); p.textContent = T(t); if (!fast) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } },
    deal: (m, o) => { cards.slice().forEach(kill); disc = []; held = null; hand = { me: m.map(mk), op: o.map(mk) }; a.win(null); lab('me', ''); lab('op', ''); lay(); a.snd('draw'); },
    flip: (w, is, up) => { is.forEach((i, n) => { const c = hand[w][i]; c.up = !!up; c.el.style.setProperty('--fd', fast ? '0ms' : n * 70 + 'ms'); if (up) chip(c, ''); else if (c.know) chip(c, c.v); }); lay(); },
    know: (w, i) => { hand[w][i].know = true; chip(hand[w][i], hand[w][i].v); },
    mark: (w, is, k) => is.forEach(i => { const c = hand[w][i]; c.el.classList.remove('good', 'bad', 'on'); if (k) c.el.classList.add(k); }),
    turn: w => { st.dataset.turn = w || ''; for (const c of cards) c.el.classList.remove('good', 'bad', 'on'); },
    draw: (v, hidden) => { held = mk(v); held.up = !hidden; top(held); lay(); a.snd('draw'); },
    toss: () => { toDisc(held); held = null; lay(); a.snd('place'); },
    swap: (w, i) => { const o = hand[w][i], n = held; held = null; n.up = false; n.know = w === 'me'; hand[w][i] = n; toDisc(o); top(n); if (n.know) chip(n, n.v); lay(); a.snd('place'); },
    cross: (m, o) => { const x = hand.me[m], y = hand.op[o]; hand.me[m] = y; hand.op[o] = x; chip(x, ''); chip(y, y.know ? y.v : ''); top(x); top(y); a.mark('me', [m], ''); a.mark('op', [o], ''); lay(); a.snd('draw'); },
    pair: (i, j) => { const x = hand.me[i], y = hand.me[j]; hand.me[i] = held; held.up = false; held.know = true; chip(held, held.v); top(held); held = null; hand.me.splice(j, 1); toDisc(x); toDisc(y); lay(); a.snd('place'); },
    gain: (w, i, t) => { if (fast) return; const g = document.createElement('div'); g.className = 'xg'; g.textContent = t; const [x, y] = G[w](i, hand[w].length); g.style.left = x + 'px'; g.style.top = y - G.cw * .25 + 'px'; g.onanimationend = () => g.remove(); st.appendChild(g); a.snd('star'); },
    slide: p => { st.classList.toggle('sl', p >= 0); $('.xsl').classList.add('active'); const k = $('.xsl .knob'); k.style.transition = p > 0 && !fast ? 'transform .95s cubic-bezier(.5,0,.3,1)' : 'none'; k.style.transform = p > 0 ? `translateX(${$('.xsl').clientWidth - 52}px)` : 'none'; },
    roar: () => { if (fast) return; a.snd('roar'); haptic('roar'); root.classList.remove('roar'); void root.offsetWidth; root.classList.add('roar'); },
    sum: w => lab(w, '= ' + total(w), 'sum'),
    pts: (w, n) => lab(w, T('{n} Punkte', { n }), n ? 'sum' : 'sum best'),
    win: w => { st.dataset.win = w || ''; },
  };

  // ---------- Uhr ----------
  let k = 0, t = 0, n = 0, run = false, raf = 0, last = 0, done = false, ended = false;
  const anims = f => { try { root.getAnimations({ subtree: true }).forEach(x => { if (!x.animationName?.startsWith('xloop')) x[f](); }); } catch {} };
  const setRun = on => { run = on && !ended; last = performance.now(); anims(run ? 'play' : 'pause'); root.classList.toggle('paused', !run); const b = $('.xpp'); b.innerHTML = ic(run ? 'pause' : 'play'); b.setAttribute('aria-label', T(run ? 'Pause' : 'Abspielen')); cancelAnimationFrame(raf); if (run) raf = requestAnimationFrame(tick); };
  const bar = () => bars.forEach((b, i) => { b.style.transform = `scaleX(${i < k || ended ? 1 : i > k ? 0 : Math.min(1, t / SC[k].ms)})`; });
  const head = () => { $('.xcap h2').innerHTML = `${T(SC[k].h)}${SC[k].act ? ` <small>${SC[k].act}</small>` : ''}`; };
  function tick(now) {
    if (!run) return; t += Math.max(0, Math.min(100, now - last)) * PACE; last = now;
    while (n < SC[k].s.length && SC[k].s[n][0] <= t) SC[k].s[n++][1](a);
    bar();
    if (t >= SC[k].ms) return k + 1 < SC.length ? enter(k + 1) : end();
    raf = requestAnimationFrame(tick);
  }
  function enter(i) { k = i; t = 0; n = 0; head(); setRun(true); }
  function go(i) { // springen: Tisch bis dahin ohne Bewegung aufbauen
    ended = false; $('.xend').hidden = true; root.classList.remove('fin', 'roar'); root.querySelectorAll('.xg').forEach(x => x.remove());
    fast = true; root.classList.add('fast'); a.slide(-1); for (let j = 0; j < i; j++) for (const s of SC[j].s) s[1](a);
    fast = false; void root.offsetWidth; root.classList.remove('fast'); enter(i);
  }
  function end() { ended = true; setRun(false); bar(); explainSeen(); root.classList.add('fin'); $('.xend').hidden = false; if (!askName) $('.xgo').focus({ preventScroll: true }); }
  const ro = new ResizeObserver(() => { measure(); if (hand) lay(true); });
  const vis = () => { if (document.hidden && run) setRun(false); };
  const key = e => {
    if (e.target.matches?.('input')) { if (e.key === 'Enter') $('.xgo').click(); return; }
    if (e.key === 'Escape') fin('skip'); else if (e.key === 'ArrowRight') $('.xnx').click(); else if (e.key === 'ArrowLeft') $('.xpv').click(); else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); $('.xpp').click(); } else return;
    e.stopPropagation();
  };
  function close() { run = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', key, true); document.getElementById('app')?.removeAttribute('inert'); open = null; root.classList.add('out'); setTimeout(() => root.remove(), calm ? 0 : 320); }
  function fin(why) { if (done) return; done = true; const nm = $('.xnm')?.value.trim() || ''; explainSeen(); close(); onDone(why, nm); }
  $('.xskip').onclick = () => fin('skip'); $('.xhm').onclick = () => fin('skip'); $('.xgo').onclick = () => fin('play');
  $('.xre').onclick = () => go(0); $('.xpp').onclick = () => { if (!ended) setRun(!run); }; st.onclick = () => $('.xpp').click();
  $('.xnx').onclick = () => { haptic('tap'); k + 1 < SC.length ? go(k + 1) : end(); };
  $('.xpv').onclick = () => { haptic('tap'); go(t > 1500 || !k ? k : k - 1); };
  document.addEventListener('visibilitychange', vis); document.addEventListener('keydown', key, true);
  document.getElementById('app')?.setAttribute('inert', '');
  document.body.appendChild(root); if (calm) root.classList.add('calm');
  for (const x of ['back', ...Array(13).keys()]) new Image().src = deckImg(x); // vorladen, damit keine Karte leer aufklappt
  measure(); ro.observe(st); root.focus({ preventScroll: true });
  // erst loslegen, wenn das Logo-Intro weg ist
  const wait = () => { if (done) return; document.querySelector('.intro:not(.out)') ? setTimeout(wait, 120) : go(0); };
  head(); wait();
  open = { root, close, go: i => go(i), pause: () => setRun(false), state: () => ({ k, t, run, ended, me: hand?.me.map(c => c.v), op: hand?.op.map(c => c.v) }) };
  if (navigator.webdriver) window.__xp = open;
  return open;
}
