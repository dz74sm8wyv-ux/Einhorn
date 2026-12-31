// Einstieg zum Mitmachen: läuft beim allerersten Öffnen und über den Knopf #tut (Florestan, 31.12.2026: weniger Text, einfacher).
// Man spielt selbst: ein Schritt, ein kurzer Satz, ein leuchtendes Ziel. Teil 1 ist die Grundregel (etwa 30 Sekunden), Teil 2 übt
// freiwillig die Aktionskarten. Echte Karten des gewählten Decks, alle Sprachen und Looks, ohne Internet.
// test/explain.test.mjs prüft die Kartenwerte gegen engine.js und dass kein Satz zu lang ist, test/explain.e2e.mjs spielt beide Teile durch.
import { T } from './i18n.js?v=46';
import { lionCrest, cardMarkup, deckImg } from './cards.js?v=46';
import { sfx } from './extras.js?v=46';
import { haptic } from './haptic.js?v=46';

const KEY = 'ls-explain';
export const explainSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
export const explainDue = games => (!navigator.webdriver || !!window.__explain) && !games && !localStorage.getItem(KEY) && !localStorage.getItem('ls-known');

// ---------- Kartenwerte ----------
export const BASE = { show: [[2, 0, 1, 3], [9, 7, 11, 5]], peek: [3, 12], draw: 2, rest: [1, 0], op: [7, 4, 5, 6], fine: 7 }; // rest: die zwei anderen eigenen Karten „ein paar Züge später“
export const ACT = { me: [3, 2], find: 3, other: 7, op: [7, 9, 5, 4], leo: 0, pair: 1, // find: eigene Karte bei Check, leo: Leos Karte bei Sneak
  a: [{ k: 'glance', v: 5, n: 'Check' }, { k: 'prowl', v: 8, n: 'Sneak' }, { k: 'pounce', v: 10, n: 'Switch' }] };

const HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 25V9.5a3.6 3.6 0 0 1 7.2 0V21l9.6 2.2c2.9.7 4.8 3.4 4.4 6.3l-1.2 8.1A7.5 7.5 0 0 1 31.600 44H24a8 8 0 0 1-6.300-3.100L9.600 30.300c-1.200-1.600-.9-3.800.6-5 1.500-1.200 3.700-1.100 5 .3L19 29Z" fill="#fff" stroke="#241c4f" stroke-width="2.200" stroke-linejoin="round"/></svg>';
const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.8 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>';
const face = v => `<div class="card face">${cardMarkup({ v })}</div>`;

let open = null;
// Von außen sauber beenden (Einladung geöffnet, Spiel beginnt). Ohne laufenden Einstieg passiert nichts, onDone wird nicht gerufen
export const closeExplain = () => { open?.close(); };
// onDone('play', name) nach „Jetzt spielen“, sonst onDone('skip'). askName: Namensfeld am Ende zeigen (erster Start),
// lobby: aus der Lobby gestartet, am Ende steht „Fertig“ und onDone('done')
export function explain({ onDone = () => {}, askName = false, lobby = false } = {}) {
  open?.close();
  const root = document.createElement('div'); root.className = 'xp'; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', T('So geht Lionstar'));
  root.innerHTML = `<div class="xin"><div class="xtop"><div class="xbar" aria-hidden="true"><b></b></div><button class="linkbtn xskip">${T('Überspringen')}</button></div>
    <div class="xcap"><h2></h2><p aria-live="polite"></p></div>
    <div class="xst"><div class="xlb op"><b>Leo</b><span></span></div><div class="xlb me"><b>${T('Du')}</b><span></span></div><div class="xsp"></div><div class="xpl">${T('Stapel')}</div><div class="xpl di">${T('Ablage')}</div>
      <div class="xey">${EYE}${T('Nur du siehst sie')}</div><div class="slide xsl"><span class="slt">${T('Wischen für Brüll! ›››')}</span><span class="knob crest">${lionCrest('xk')}</span></div>
      <div class="xrw"><i></i><i></i><i></i></div><div class="xha">${HAND}</div></div>
    <div class="xnav"><button class="go xnx">${T('Weiter')}</button></div>
    <div class="xend" hidden><h2></h2>${askName ? `<input class="xnm" maxlength="16" placeholder="${T('Dein Name')}" aria-label="${T('Dein Name')}" autocomplete="nickname">` : ''}
      <button class="go xgo">${T(lobby ? 'Fertig' : 'Jetzt spielen')}</button><button class="sec xac">${T('Aktionskarten üben')}</button></div></div>`;
  const $ = q => root.querySelector(q), st = $('.xst'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cards = [], hand = null, disc = [], held = null, base = null, uid = 0, done = false, run = 0, want = null; // want = { list: [Ziel…], hit } solange etwas anzutippen ist

  // ---------- Karten: {el, v, up, pk}. Die Lage ergibt sich allein aus Hand, Ablage und gezogener Karte ----------
  const G = { cw: 60, k: .74, pile: [0, 0], disc: [0, 0], held: [0, 0] };
  const mk = v => { const el = document.createElement('div'); el.className = 'xc'; el.innerHTML = `<div class="xf"><div class="card back">${cardMarkup(null)}</div>${face(v)}</div><em></em>`; st.appendChild(el); const c = { el, v, up: false, pk: false }; cards.push(c); put(c, G.pile, 1, true); return c; };
  const val = (c, v) => { if (c.v === v) return; c.v = v; c.el.querySelector('.face').outerHTML = face(v); };
  const kill = c => { c.el.remove(); cards = cards.filter(x => x !== c); };
  const tf = ([x, y], s) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`;
  const put = (c, p, s = 1, snap) => { c.el.classList.toggle('dd', disc.includes(c)); c.el.classList.toggle('lo', !!hand?.op.includes(c)); if (snap) c.el.style.transition = 'none'; c.el.style.transform = tf(p, s); c.el.classList.toggle('up', c.up); if (snap) { void c.el.offsetWidth; c.el.style.transition = ''; } };
  const at = (q, x, y) => { $(q).style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };
  // Leo oben, Stapel und Ablage in der Mitte, du unten. Querformat: Stapel rechts daneben
  function measure() {
    const W = st.clientWidth, H = st.clientHeight, wide = W / H > 1.2, k = G.k; if (!W || !H) return;
    const fix = wide ? 104 : 150, cw = G.cw = Math.min(124, wide ? Math.min((H - fix) / (1.5 * (1 + k)), W * .127) : Math.min((W - 8) / 4.24, (H - fix) / (1.5 * (2 + k)))), ch = cw * 1.5, gap = cw * 1.08;
    const hx = wide ? W * .29 : W / 2, zo = ch * k + 30, zm = ch + 58, mid = wide ? 0 : ch + 24, n = wide ? 1 : 2, sp = Math.min(wide ? 12 : 40, Math.max(0, H - zo - zm - mid) / n), y0 = (H - zo - zm - mid - sp * n) / 2;
    const oy = y0 + 30 + ch * k / 2, my = y0 + zo + mid + sp * n + 30 + ch / 2, py = wide ? H / 2 - 8 : y0 + zo + sp + ch / 2;
    G.me = (i, m) => [hx + (i - (m - 1) / 2) * gap, my]; G.op = (i, m) => [hx + (i - (m - 1) / 2) * gap * k, oy];
    const px = wide ? W * .78 : W / 2, d = cw * (wide ? 1.14 : 1.6); G.pile = [px - d, py]; G.disc = [px + d, py]; G.held = [px, py]; G.big = wide ? 1.16 : Math.max(1.08, Math.min(1.36, 1 + 2 * sp / ch)); // gezogene Karte in der Mitte: rechts abwerfen, unten tauschen
    G.pkMe = p => [p[0], p[1] - ch * .3]; G.pkOp = p => [p[0], p[1] + ch * .45];
    st.style.setProperty('--card-w', cw + 'px'); at('.xlb.op', hx, y0 + 13); at('.xlb.me', hx, my - ch / 2 - 17); at('.xpl', G.pile[0], py + ch / 2 + 13); at('.xpl.di', G.disc[0], py + ch / 2 + 13); at('.xsp', ...G.disc);
    at('.xsl', wide ? Math.min(px, W - 127) : W / 2, py); at('.xrw', wide ? px : W / 2, py);
    if (!base) { base = mk(0); cards = []; base.el.classList.add('xbase'); } put(base, G.pile, 1, true);
  }
  const pos = c => { for (const w of ['me', 'op']) { const i = hand[w].indexOf(c); if (i >= 0) return G[w](i, hand[w].length); } return c === held ? G.held : G.disc; };
  const lay = snap => {
    $('.xpl.di').textContent = T(held ? 'Abwerfen' : 'Ablage'); // wie am echten Tisch
    for (const w of ['me', 'op']) hand[w].forEach(c => { const p = pos(c); c.sh != null ? put(c, [G.held[0] + (c.sh - .5) * G.big * G.cw * 1.12, G.held[1]], G.big, snap) : c.pk ? put(c, G[w === 'me' ? 'pkMe' : 'pkOp'](p), 1.4, snap) : put(c, p, w === 'op' ? G.k : 1, snap); });
    disc.forEach((c, i) => put(c, [G.disc[0] + (i % 3 - 1) * 1.5, G.disc[1]], 1, snap)); if (held) put(held, G.held, G.big, snap); if (want) point();
  };
  const top = c => { c.el.style.zIndex = 20 + ++uid; };
  const chip = (c, t = '') => { c.el.querySelector('em').textContent = t; };
  const toDisc = c => { c.up = true; chip(c); top(c); disc.push(c); while (disc.length > 3) kill(disc.shift()); };
  const lab = (w, t = '', k = '') => { const s = $(`.xlb.${w} span`); s.textContent = t; s.className = k; };
  const total = w => hand[w].reduce((n, c) => n + c.v, 0);
  const piles = on => st.classList.toggle('np', !on); // Stapel und Ablage erst zeigen, wenn man sie braucht
  const who = w => { for (const h of ['me', 'op']) { hand[h].forEach(c => { c.el.classList.toggle('on', h === w); c.el.classList.toggle('dim', !!w && h !== w); }); $('.xlb.' + h).classList.toggle('hot', h === w); } }; // zeigt, wem welche Karten gehören
  const snd = k => { sfx(k); if (k === 'place' || k === 'flip') haptic(k); };
  const deal = (m, o, d) => { cards.slice().forEach(kill); disc = []; held = null; hand = { me: [], op: [] }; toDisc(mk(d)); hand = { me: m.map(mk), op: o.map(mk) }; lab('me'); lab('op'); lay(); snd('draw'); };
  const flip = (list, up) => { list.forEach((c, i) => { c.up = up; c.el.style.setProperty('--fd', i * 70 + 'ms'); }); lay(); snd('flip'); };
  const draw = v => { held = mk(v); held.up = true; top(held); lay(); snd('draw'); };
  const toss = () => { toDisc(held); held = null; lay(); snd('place'); };
  const peek = async (c, go) => { const own = hand.me.includes(c); c.up = c.pk = true; top(c); lay(); snd('flip'); const p = G[own ? 'pkMe' : 'pkOp'](pos(c)); at('.xey', Math.max(88, Math.min(st.clientWidth - 88, p[0])), p[1] + (own ? -1 : 1) * (G.cw * 1.05 + 18)); $('.xey').classList.add('on'); await wait(2100, go); $('.xey').classList.remove('on'); c.up = c.pk = false; chip(c, c.v); lay(); };

  // ---------- Ablauf: say = Satz, tap = auf ein Ziel warten, next = Knopf „Weiter“, wait = kurze Pause ----------
  const say = (t, p) => { const e = $('.xcap p'); e.textContent = T(t, p); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };
  const name = a => { root.dataset.a = a?.k || ''; $('.xcap h2').textContent = a ? T(a.n) : ''; };
  const bar = x => { $('.xbar b').style.transform = `scaleX(${x})`; };
  const live = (go, ok) => v => { if (go === run && !done) ok(v); }; // ein abgebrochener Teil läuft nie weiter
  const wait = (ms, go) => new Promise(ok => setTimeout(live(go, ok), ms));
  const next = (go, t = 'Weiter') => new Promise(ok => { $('.xnx').textContent = T(t); root.classList.add('bt'); $('.xnx').onclick = () => { haptic('tap'); root.classList.remove('bt'); $('.xnx').onclick = null; live(go, ok)(); }; });
  const spot = t => t === 'pile' ? [base.el, G.pile] : t === 'disc' ? [$('.xsp'), G.disc] : [t.el, pos(t)];
  function point() { root.querySelectorAll('.xt').forEach(e => e.classList.remove('xt')); if (!want?.list) return $('.xha').classList.remove('on'); want.list.forEach(t => { spot(t)[0].classList.add('xt'); if (t === 'disc') disc.at(-1)?.el.classList.add('xt'); }); const [, p] = spot(want.list[0]); $('.xha').style.transform = `translate(${p[0].toFixed(1)}px,${(p[1] + G.cw * .28).toFixed(1)}px)`; $('.xha').classList.add('on'); }
  const tap = (list, go) => new Promise(ok => { want = { list, hit: t => { want = null; point(); haptic('tap'); live(go, ok)(t); } }; point(); });
  st.addEventListener('click', e => {
    if (root.classList.contains('bt')) return $('.xnx').click(); // Tippen irgendwo reicht zum Weitergehen
    if (!want?.list) return; const r = st.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 1e9;
    for (const t of want.list) { const [, p] = spot(t), s = hand.op.includes(t) ? G.k : 1, dx = Math.abs(x - p[0]) - G.cw * .5 * s, dy = Math.abs(y - p[1]) - G.cw * .75 * s, d = Math.max(dx, dy); if (d < bd) { bd = d; best = t; } }
    if (bd <= 12) want.hit(best); else { const h = $('.xha'); h.classList.remove('no'); void h.offsetWidth; h.classList.add('no'); }
  });
  // Brüllen: wie im Spiel nach rechts wischen
  const swipe = go => new Promise(ok => {
    const sl = $('.xsl'), k = sl.querySelector('.knob'); let x0 = null, d = 0; const max = () => sl.clientWidth - 52, set = v => { d = Math.max(0, Math.min(max(), v)); k.style.transform = `translateX(${d}px)`; };
    st.classList.add('sl'); k.style.transition = 'none'; set(0);
    const fin = () => { sl.onpointerdown = sl.onpointermove = sl.onpointerup = sl.onpointercancel = null; want = null; k.style.transition = 'transform .2s'; set(max()); live(go, ok)(); };
    want = { hit: fin };
    sl.onpointerdown = e => { x0 = e.clientX - d; sl.classList.add('active'); try { sl.setPointerCapture(e.pointerId); } catch {} };
    sl.onpointermove = e => { if (x0 === null) return; set(e.clientX - x0); if (d >= max() * .86) fin(); };
    sl.onpointerup = sl.onpointercancel = () => { x0 = null; sl.classList.remove('active'); k.style.transition = 'transform .25s'; set(0); };
  });

  // Teil 1: die Grundregel
  async function basics() {
    const go = begin(), B = BASE;
    piles(false); deal(...B.show, 8); say('Hier unten liegen deine Karten.'); bar(.05);
    await wait(500, go); who('me'); await next(go); say('Oben sitzt dein Gegner Leo.'); who('op'); bar(.12); await next(go);
    say('Wer die kleinste Summe hat, gewinnt.'); who(); bar(.18); flip([...hand.me, ...hand.op], true); await wait(800, go); lab('me', total('me'), 'best'); lab('op', total('op')); await next(go);
    deal([0, 0, 0, 0], B.op, 8); say('Im Spiel liegen alle Karten verdeckt.'); bar(.25); await wait(2300, go);
    say('Sieh dir zwei deiner Karten an.');
    const a = await tap([...hand.me], go); val(a, B.peek[0]); flip([a], true); const b = await tap(hand.me.filter(c => c !== a), go); val(b, B.peek[1]); flip([b], true);
    await wait(500, go); say('Merk sie dir!'); [a, b].sort((x, y) => hand.me.indexOf(x) - hand.me.indexOf(y)).forEach((c, i) => { c.sh = i; top(c); }); lay(); await next(go, 'Gemerkt'); a.sh = b.sh = null; flip([a, b], false); chip(a, a.v); chip(b, b.v); await wait(500, go);
    piles(true); say('Du bist dran: Zieh eine Karte.'); bar(.45); await tap(['pile'], go); draw(B.draw); await wait(650, go);
    say('Eine {n}, schön niedrig! Tausche sie gegen deine {m}.', { n: B.draw, m: B.peek[1] }); bar(.6); await tap([b], go); b.el.classList.add('on'); await next(go, 'Jetzt tauschen'); b.el.classList.remove('on');
    const c = held; held = null; hand.me[hand.me.indexOf(b)] = c; c.up = false; chip(c, c.v); toDisc(b); top(c); lay(); snd('place'); say('Deine {m} liegt jetzt auf der Ablage.', { m: B.peek[1] }); await wait(2300, go);
    say('Ein paar Züge später …'); bar(.72); const r = hand.me.filter(x => x !== a && x !== c); r.forEach((x, i) => { val(x, B.rest[i]); chip(x, x.v); }); snd('star'); await wait(1700, go);
    say('Nur noch {n}! Brülle, um die Runde zu beenden.', { n: total('me') }); bar(.85); await swipe(go);
    sfx('roar'); haptic('roar'); root.classList.add('roar'); await wait(1500, go); piles(false); st.classList.remove('sl'); root.classList.remove('roar');
    flip([...hand.me, ...hand.op], true); cards.forEach(x => chip(x)); await wait(700, go); lab('me', total('me'), 'best'); lab('op', total('op')); snd('win'); say('Kleinste Summe. Du gewinnst!'); bar(.94); await next(go);
    say('Hat jemand weniger, kostet dein Brüllen {n} Strafpunkte.', { n: B.fine }); bar(1); await next(go);
    finish('Das war’s schon!', true);
  }
  // Teil 2: Aktionskarten zum Ausprobieren
  async function actions() {
    const go = begin(), A = ACT, [ck, sn, sw] = A.a; piles(true);
    deal([A.me[0], A.me[1], A.find, A.other], A.op, 12); chip(hand.me[0], A.me[0]); chip(hand.me[1], A.me[1]); await wait(500, go);
    const use = async (a, t, x) => { name(a); bar(x); draw(a.v); say(t); await wait(500, go); await tap(['disc'], go); toss(); await wait(500, go); };
    await use(ck, '5 und 6: Wirf sie ab.', .1); say('Sieh dir eine eigene Karte an.');
    const f = await tap([hand.me[2], hand.me[3]], go), o = hand.me.find((c, i) => i > 1 && c !== f); val(f, A.find); val(o, A.other); await peek(f, go); await wait(500, go);
    await use(sn, '8 und 9: Wirf sie ab.', .35); say('Sieh dir eine Karte von Leo an.');
    const z = await tap([...hand.op], go); val(z, A.leo); await peek(z, go); await wait(500, go);
    await use(sw, '10 und 11: Wirf sie ab.', .6); say('Gib deine unbekannte Karte her.'); await tap([o], go); o.el.classList.add('on'); say('Und nimm dir Leos 0.'); await tap([z], go);
    o.el.classList.remove('on'); swapFly(o, z); snd('draw'); await wait(1900, go);
    name({ n: 'Löwenpaar' }); draw(A.pair); say('Zwei gleiche Karten? Tippe beide an.'); bar(.85); await wait(400, go);
    const p1 = await tap([hand.me[0], f], go); flip([p1], true); const p2 = await tap([p1 === f ? hand.me[0] : f], go); flip([p2], true); await wait(800, go);
    const n = held; held = null; hand.me[hand.me.indexOf(p1)] = n; hand.me.splice(hand.me.indexOf(p2), 1); n.up = false; chip(n, n.v); toDisc(p1); toDisc(p2); top(n); lay(); snd('place'); say('Beide weg, eine Karte weniger!'); bar(1); await next(go);
    finish('Jetzt kannst du alles!', false);
  }
  // zwei Karten tauschen auf Bögen die Plätze
  function swapFly(x, y) {
    const X = x.el.style.transform, Y = y.el.style.transform, p = pos(x), q = pos(y), i = hand.me.indexOf(x), j = hand.op.indexOf(y); hand.me[i] = y; hand.op[j] = x; chip(x); chip(y, y.v); top(x); top(y); lay(); if (calm) return;
    const mid = s => tf([(p[0] + q[0]) / 2 + s * G.cw * .9, (p[1] + q[1]) / 2], 1.2), o = { duration: 1200, easing: 'cubic-bezier(.5,.05,.3,1)' };
    x.el.animate([{ transform: X }, { transform: mid(1) }, { transform: x.el.style.transform }], o); y.el.animate([{ transform: Y }, { transform: mid(-1) }, { transform: y.el.style.transform }], o);
  }
  function begin() { want = null; $('.xlb.me').classList.remove('hot'); $('.xlb.op').classList.remove('hot'); point(); name(); root.classList.remove('fin', 'bt', 'roar'); st.classList.remove('sl'); $('.xey').classList.remove('on'); $('.xend').hidden = true; $('.xskip').textContent = T('Überspringen'); return ++run; }
  function finish(t, more) { explainSeen(); run++; name(); root.classList.add('fin'); $('.xend').hidden = false; $('.xend h2').textContent = T(t); $('.xskip').textContent = T('Schließen'); $('.xac').hidden = !more; if (!askName) $('.xgo').focus({ preventScroll: true }); }

  const ro = new ResizeObserver(() => { measure(); if (hand) lay(true); });
  const key = e => { // Tastatur: Enter/Leertaste trifft das leuchtende Ziel
    if (e.target.matches?.('input')) { if (e.key === 'Enter') $('.xgo').click(); return; }
    if (e.key === 'Escape') fin('skip'); else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button')) { e.preventDefault(); if (want) want.hit(want.list?.[0]); else if (root.classList.contains('bt')) $('.xnx').click(); } else return;
    e.stopPropagation();
  };
  const app = document.getElementById('app');
  function close() { done = true; run++; ro.disconnect(); document.removeEventListener('keydown', key, true); app?.removeAttribute('inert'); document.documentElement.classList.remove('xpon'); open = null; root.classList.add('out'); setTimeout(() => root.remove(), calm ? 0 : 320); }
  function fin(why) { if (done) return; done = true; const nm = $('.xnm')?.value.trim() || ''; explainSeen(); close(); onDone(why, nm); }
  $('.xskip').onclick = () => fin('skip'); $('.xgo').onclick = () => fin(lobby ? 'done' : 'play'); $('.xac').onclick = () => { haptic('tap'); actions(); };
  document.addEventListener('keydown', key, true);
  app?.setAttribute('inert', ''); document.documentElement.classList.add('xpon'); // Startseite ausblenden, die Landschaft bleibt
  document.body.appendChild(root); if (calm) root.classList.add('calm');
  for (const x of ['back', ...Array(13).keys()]) new Image().src = deckImg(x); // vorladen, damit keine Karte leer aufklappt
  measure(); ro.observe(st); root.focus({ preventScroll: true });
  const start = () => { if (!done) document.querySelector('.intro:not(.out)') ? setTimeout(start, 120) : basics(); }; // erst nach dem Logo-Intro
  start();
  open = { root, close, basics, actions, state: () => ({ want: !!want, n: want?.list?.length ?? 0, swipe: st.classList.contains('sl') && !!want, bt: root.classList.contains('bt'), fin: root.classList.contains('fin'), say: $('.xcap p').textContent, me: hand?.me.map(c => c.v), op: hand?.op.map(c => c.v) }) };
  if (navigator.webdriver) window.__xp = open;
  return open;
}
