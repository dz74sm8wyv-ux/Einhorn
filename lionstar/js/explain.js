// Anleitung zum Durchklicken: beim allerersten Öffnen und über „So geht's“ (Florestan, 1.1.2027: von null an erklären, nichts läuft von allein).
// Jeder Schritt ist ein kurzer Satz und wartet auf einen Tipp: entweder „Weiter“ oder die leuchtende Karte. Der Pfeil geht einen Schritt zurück.
// Eine durchgehende Runde in vier Kapiteln. Echte Karten des gewählten Decks, alle Sprachen und Looks, ohne Internet.
// test/explain.test.mjs prüft die Kartenwerte gegen engine.js und dass kein Satz zu lang ist, test/explain.e2e.mjs spielt alles durch.
import { T } from './i18n.js?v=49';
import { lionCrest, cardMarkup, deckImg } from './cards.js?v=49';
import { sfx } from './extras.js?v=49';
import { haptic } from './haptic.js?v=49';

const KEY = 'ls-explain';
export const explainSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
export const explainDue = games => (!navigator.webdriver || !!window.__explain) && !games && !localStorage.getItem(KEY) && !localStorage.getItem('ls-known');

// ---------- Kartenwerte ----------
// show: offenes Beispiel (du, Leo), peek: deine zwei angesehenen, good/bad/gift: gezogen, zu hoch, von der Ablage, old: dagegen getauscht, find: eigene Karte bei Check, leo: Leos Karte bei Sneak
export const PLAY = { show: [[2, 0, 1, 3], [9, 7, 11, 8]], peek: [3, 12], good: 2, bad: 7, gift: 1, old: 9, find: 10, leo: 0, op: [7, 8, 11, 9], best: 0, worst: 12,
  acts: [{ k: 'glance', v: 5, n: 'Check' }, { k: 'prowl', v: 8, n: 'Sneak' }, { k: 'pounce', v: 10, n: 'Switch' }] };
export const CH = [{ n: 'Das Ziel', s: 5 }, { n: 'Dein Zug', s: 11 }, { n: 'Aktionskarten', s: 10 }, { n: 'Brüllen', s: 5 }]; // s = Schritte, für die Leiste oben

const HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 25V9.5a3.6 3.6 0 0 1 7.2 0V21l9.6 2.2c2.9.7 4.8 3.4 4.4 6.3l-1.2 8.1A7.5 7.5 0 0 1 31.600 44H24a8 8 0 0 1-6.300-3.100L9.600 30.300c-1.200-1.600-.9-3.800.6-5 1.500-1.200 3.700-1.100 5 .3L19 29Z" fill="#fff" stroke="#241c4f" stroke-width="2.200" stroke-linejoin="round"/></svg>';
const face = v => `<div class="card face">${cardMarkup({ v })}</div>`;

let open = null;
// Von außen sauber beenden (Einladung geöffnet, Spiel beginnt). Ohne laufenden Einstieg passiert nichts, onDone wird nicht gerufen
export const closeExplain = () => { open?.close(); };
// onDone('play') nach „Jetzt spielen“, sonst onDone('skip'). Nach dem Namen wird hier nicht gefragt.
// lobby: aus der Lobby gestartet, am Ende steht „Fertig“ und onDone('done')
export function explain({ onDone = () => {}, lobby = false } = {}) {
  open?.close();
  const root = document.createElement('div'); root.className = 'xp'; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', T('So geht Lionstar'));
  root.innerHTML = `<div class="xin"><div class="xtop"><button class="xbk" aria-label="${T('Zurück')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="xbar" aria-hidden="true">${CH.map(c => `<i style="flex:${c.s}"><b></b></i>`).join('')}</div><button class="linkbtn xskip">${T('Überspringen')}</button></div>
    <div class="xcap"><h2></h2><p aria-live="polite"></p></div>
    <div class="xst"><div class="xlb op"><b>Leo</b><span></span></div><div class="xlb me"><b>${T('Du')}</b><span></span></div><div class="xsp"></div><div class="xpl">${T('Stapel')}</div><div class="xpl di">${T('Ablage')}</div><div class="xpl hd"></div>
      <div class="slide xsl"><span class="slt">${T('Wischen für Brüll! ›››')}</span><span class="knob crest">${lionCrest('xk')}</span></div>
      <div class="xrw"><i></i><i></i><i></i></div><svg class="xar" aria-hidden="true"><path class="l"/><path class="t"/></svg><div class="xha">${HAND}</div></div>
    <div class="xnav"><button class="go xnx">${T('Weiter')}</button></div>
    <div class="xend" hidden><h2></h2>
      <button class="go xgo">${T(lobby ? 'Fertig' : 'Jetzt spielen')}</button></div></div>`;
  const $ = q => root.querySelector(q), st = $('.xst'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cards = [], hand = null, disc = [], ex = [], held = null, base = null, uid = 0, done = false, run = 0, want = null, from = null, chap = 0, step = 0, until = 0, log = []; // log: was bei jedem Schritt getippt wurde, damit „Zurück“ den Stand davor wieder aufbauen kann. want = { list: [Ziel…], hit } solange etwas anzutippen ist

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
    st.style.setProperty('--card-w', cw + 'px'); at('.xlb.op', hx, y0 + 13); at('.xlb.me', hx, my - ch / 2 - 17); at('.xpl', G.pile[0], py + ch / 2 + 13); at('.xpl.di', G.disc[0], py + ch / 2 + 13); at('.xpl.hd', G.held[0], py + ch * G.big / 2 + 12); at('.xsp', ...G.disc);
    at('.xsl', wide ? Math.min(px, W - 127) : W / 2, py); at('.xrw', wide ? px : W / 2, py);
    if (!base) { base = mk(0); cards = []; base.el.classList.add('xbase'); } put(base, G.pile, 1, true);
  }
  const pos = c => { for (const w of ['me', 'op']) { const i = hand[w].indexOf(c); if (i >= 0) return G[w](i, hand[w].length); } return c === held ? G.held : G.disc; };
  const lay = snap => {
    const act = held && PLAY.acts.find(x => x.v === held.v); $('.xpl.hd').textContent = !held ? '' : act ? `${{ glance: '👁', prowl: '👀', pounce: '🔄' }[act.k]} ${act.n}` : T('Deine Karte'); // wie am echten Tisch
    for (const w of ['me', 'op']) hand[w].forEach(c => { const p = pos(c); c.sh != null ? put(c, [G.held[0] + (c.sh - .5) * G.big * G.cw * 1.18, G.held[1]], G.big, snap) : c.pk ? put(c, G[w === 'me' ? 'pkMe' : 'pkOp'](p), 1.4, snap) : put(c, p, w === 'op' ? G.k : 1, snap); });
    disc.forEach((c, i) => put(c, [G.disc[0] + (i % 3 - 1) * 1.5, G.disc[1]], 1, snap)); ex.forEach((c, i) => put(c, [G.held[0] + (i - (ex.length - 1) / 2) * G.cw * (ex.length > 2 ? 1.3 : 1.45), G.held[1]], Math.min(1.2, G.big), snap)); if (held) put(held, G.held, G.big, snap); if (want) point();
  };
  const top = c => { c.el.style.zIndex = 20 + ++uid; };
  const chip = (c, t = '') => { c.el.querySelector('em').textContent = t; };
  const toDisc = c => { c.up = true; chip(c); c.el.classList.remove('gd', 'bd'); top(c); disc.push(c); while (disc.length > 3) kill(disc.shift()); };
  const lab = (w, t = '', k = '') => { const s = $(`.xlb.${w} span`); s.textContent = t; s.className = k; };
  const rate = c => { c.el.classList.toggle('gd', c.v <= 4); c.el.classList.toggle('bd', c.v >= 7); }; // grün = klein und gut, rot = groß und schlecht
  const clear = () => { ex.forEach(kill); ex = []; };
  const show = vs => { ex = vs.map(v => { const c = mk(v); c.up = true; top(c); return c; }); lay(); snd('draw'); }; // Karten zum Zeigen, groß in der Mitte
  const total = w => hand[w].reduce((n, c) => n + c.v, 0);
  const piles = on => st.classList.toggle('np', !on); // Stapel und Ablage erst zeigen, wenn man sie braucht
  const fast = () => step < until; // beim Zurückgehen werden die Schritte davor ohne Bewegung und Ton nachgestellt
  // hebt hervor, wovon gerade die Rede ist: me, op, pile, disc oder nichts
  const who = w => {
    for (const h of ['me', 'op']) { hand[h].forEach(c => { c.el.classList.toggle('on', h === w); c.el.classList.toggle('dim', !!w && h !== w); }); $('.xlb.' + h).classList.toggle('hot', h === w); }
    for (const [h, l, q] of [['pile', [base], '.xpl'], ['disc', disc, '.xpl.di']]) { l.forEach(c => { c.el.classList.toggle('on', h === w && c === l.at(-1)); c.el.classList.toggle('dim', !!w && h !== w); }); $(q).classList.toggle('hot', h === w); }
  };
  const snd = k => { if (fast()) return; sfx(k); if (k === 'place' || k === 'flip') haptic(k); };
  const deal = (m, o, d) => { cards.slice().forEach(kill); disc = []; ex = []; held = null; hand = { me: [], op: [] }; toDisc(mk(d)); hand = { me: m.map(mk), op: o.map(mk) }; lab('me'); lab('op'); lay(); snd('draw'); };
  const flip = (list, up) => { list.forEach((c, i) => { c.up = up; c.el.style.setProperty('--fd', i * 70 + 'ms'); }); lay(); snd('flip'); };
  const draw = v => { held = mk(v); held.up = true; top(held); lay(); snd('draw'); };
  const toss = () => { toDisc(held); held = null; lay(); snd('place'); };
  const big = (list, on) => { list.sort((x, y) => hand.me.indexOf(x) - hand.me.indexOf(y)).forEach((c, i) => { c.sh = on ? (list.length > 1 ? i : .5) : null; c.up = on; if (!on) c.el.classList.remove('gd', 'bd'); top(c); chip(c, on ? '' : c.v); }); lay(); snd('flip'); }; // angesehene Karten groß in der Mitte
  const swap = c => { const n = held; held = null; hand.me[hand.me.indexOf(c)] = n; n.up = false; n.el.classList.remove('gd', 'bd'); chip(n, n.v); c.el.classList.remove('on'); toDisc(c); top(n); lay(); snd('place'); };

  // ---------- Ablauf: say = Satz, next = Knopf, tap = leuchtendes Ziel, pick = eigene Karte antippen und „Tauschen“, wait = kurze Pause für die Bewegung ----------
  const say = (t, p) => { const e = $('.xcap p'); e.textContent = T(t, p); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };
  const chapter = (i, a) => { chap = i; root.dataset.a = a?.k || ''; $('.xcap h2').textContent = T(a ? a.n : CH[i].n); };
  const bar = () => { const from = CH.slice(0, chap).reduce((n, c) => n + c.s, 0); root.querySelectorAll('.xbar b').forEach((b, i) => { b.style.transform = `scaleX(${i < chap ? 1 : i > chap ? 0 : Math.min(1, (step - from + 1) / CH[i].s)})`; }); $('.xbk').style.visibility = step ? '' : 'hidden'; };
  const live = (go, ok) => v => { if (go === run && !done) ok(v); }; // ein abgebrochener Teil läuft nie weiter
  const wait = (ms, go) => fast() ? Promise.resolve() : new Promise(ok => setTimeout(live(go, ok), ms));
  // ein Schritt: wartet auf die Antwort (Zahl) oder nimmt beim Zurückgehen die gemerkte
  const stop = (go, show) => new Promise(ok => {
    if (fast()) { const a = log[step++]; if (!fast()) { void root.offsetWidth; root.classList.remove('ff'); } return live(go, ok)(a); }
    bar(); show(a => { log[step++] = a; log.length = step; haptic('tap'); live(go, ok)(a); });
  });
  const next = (go, t = 'Weiter') => stop(go, ok => { const b = $('.xnx'); b.textContent = T(t); root.classList.add('bt'); b.onclick = () => { root.classList.remove('bt'); b.onclick = null; ok(0); }; });
  const spot = t => t === 'pile' ? [base.el, G.pile] : t === 'disc' ? [$('.xsp'), G.disc] : [t.el, pos(t)];
  // Pfeil von der gezogenen (oder gewählten) Karte zum Ziel: zeigt ohne Worte, was wohin geht
  function arrow() {
    const s = from || held, t = want?.list?.[0], on = !!(s && t && t !== 'pile'); $('.xar').classList.toggle('on', on); if (!on) return;
    const A = s === held ? G.held : pos(s), B = spot(t)[1], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = (k, c) => k * Math.min(G.cw * .5 / (Math.abs(ux) || 1e-6), G.cw * .75 / (Math.abs(uy) || 1e-6)) + c;
    const a = s === held ? h(.45, 0) : h(.5, 0), b = L - h(hand.op.includes(t) ? .85 : .55, 0), x1 = A[0] + ux * a, y1 = A[1] + uy * a, x2 = A[0] + ux * b, y2 = A[1] + uy * b, p = (k, q) => `${(x2 - ux * k - uy * q).toFixed(1)} ${(y2 - uy * k + ux * q).toFixed(1)}`;
    $('.xar .l').setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}L${p(8, 0)}`); $('.xar .t').setAttribute('d', `M${p(0, 0)}L${p(17, 11)}L${p(17, -11)}Z`);
  }
  function point() {
    arrow(); root.querySelectorAll('.xt').forEach(e => e.classList.remove('xt')); if (!want?.list) return $('.xha').classList.remove('on'); want.list.forEach(t => { spot(t)[0].classList.add('xt'); if (t === 'disc') disc.at(-1)?.el.classList.add('xt'); }); const [, p] = spot(want.list[0]); $('.xha').style.transform = `translate(${p[0].toFixed(1)}px,${(p[1] + G.cw * .28).toFixed(1)}px)`; $('.xha').classList.add('on'); }
  const tap = async (list, go) => list[await stop(go, ok => { want = { list, hit: t => { want = null; point(); ok(list.indexOf(t)); } }; point(); })];
  const pick = async (list, go) => { const c = await tap(list, go); c.el.classList.add('on'); await next(go, 'Tauschen'); swap(c); return c; };
  st.addEventListener('click', e => {
    if (!want?.list) return; const r = st.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 1e9;
    for (const t of want.list) { const [, p] = spot(t), s = hand.op.includes(t) ? G.k : 1, dx = Math.abs(x - p[0]) - G.cw * .5 * s, dy = Math.abs(y - p[1]) - G.cw * .75 * s, d = Math.max(dx, dy); if (d < bd) { bd = d; best = t; } }
    if (bd <= 12) want.hit(best); else { const h = $('.xha'); h.classList.remove('no'); void h.offsetWidth; h.classList.add('no'); }
  });
  // Brüllen: wie im Spiel nach rechts wischen
  const swipe = go => stop(go, ok => {
    const sl = $('.xsl'), k = sl.querySelector('.knob'); let x0 = null, d = 0; const max = () => sl.clientWidth - 52, set = v => { d = Math.max(0, Math.min(max(), v)); k.style.transform = `translateX(${d}px)`; };
    st.classList.add('sl'); k.style.transition = 'none'; set(0);
    const fin = () => { sl.onpointerdown = sl.onpointermove = sl.onpointerup = sl.onpointercancel = null; want = null; k.style.transition = 'transform .2s'; set(max()); ok(0); };
    want = { hit: fin };
    sl.onpointerdown = e => { x0 = e.clientX - d; sl.classList.add('active'); try { sl.setPointerCapture(e.pointerId); } catch {} };
    sl.onpointermove = e => { if (x0 === null) return; set(e.clientX - x0); if (d >= max() * .86) fin(); };
    sl.onpointerup = sl.onpointercancel = () => { x0 = null; sl.classList.remove('active'); k.style.transition = 'transform .25s'; set(0); };
  });

  async function play() {
    const go = begin(), P = PLAY, [ck, sn, sw] = P.acts;
    // 1 Das Ziel
    chapter(0); piles(false); deal(...P.show, 8);
    say('Das sind deine Karten.'); who('me'); await next(go);
    say('Das ist Leo, dein Gegner.'); who('op'); await next(go);
    who(); say('Kleine Karten sind gut, große sind schlecht.'); show([P.best, P.worst]); rate(ex[0]); rate(ex[1]); await next(go); clear();
    say('Wer die kleinsten Karten hat, gewinnt.'); flip([...hand.me, ...hand.op], true); [...hand.me, ...hand.op].forEach(rate); await next(go);
    deal([0, 0, 0, 0], P.op, 8); say('Im Spiel sind alle Karten verdeckt.'); await next(go);
    // 2 Dein Zug: Stapel und Ablage werden erklärt, wenn man sie zum ersten Mal braucht
    chapter(1); say('Schau dir zwei deiner Karten an.');
    const a = await tap([...hand.me], go); val(a, P.peek[0]); flip([a], true); const b = await tap(hand.me.filter(c => c !== a), go); val(b, P.peek[1]); flip([b], true);
    await wait(500, go); say('Merk sie dir!'); big([a, b], true); rate(a); rate(b); await next(go, 'Gemerkt'); big([a, b], false);
    piles(true); say('Das ist der Stapel. Zieh eine Karte!'); who('pile'); await tap(['pile'], go); who(); draw(P.good); rate(held); await wait(400, go);
    say('Eine kleine {n}! Tausche sie gegen deine {m}.', { n: P.good, m: P.peek[1] }); await pick([b], go); await wait(700, go);
    say('Zieh noch eine Karte.'); await tap(['pile'], go); draw(P.bad); rate(held); await wait(400, go);
    say('Eine {n} ist zu hoch. Wirf sie auf die Ablage!', { n: P.bad }); await tap(['disc'], go); toss(); await wait(700, go);
    const g = mk(P.gift); g.up = true; put(g, G.op(1, 4), G.k, true); toDisc(g); lay(); snd('place');
    say('Leo wirft eine {n} ab. Schnapp sie dir!', { n: P.gift }); await tap(['disc'], go); held = disc.pop(); top(held); rate(held); lay(); snd('draw');
    const un = hand.me.filter(c => c !== a && !c.el.querySelector('em').textContent); un.forEach(c => val(c, P.old));
    say('Tausche sie gegen eine unbekannte Karte.'); const o = await pick(un, go), u = un.find(c => c !== o); await wait(900, go);
    // 3 Aktionskarten: der Name steht auf der Karte, Zahlen muss sich niemand merken
    chapter(2); piles(false); show(P.acts.map(x => x.v));
    say('Karten mit farbigem Band können etwas.'); await next(go); clear(); piles(true);
    const use = async (x, t) => { chapter(2, x); draw(x.v); say(t); await tap(['disc'], go); toss(); await wait(400, go); };
    await use(ck, 'Wirf sie ab. Dann siehst du eine eigene Karte.'); say('Welche willst du sehen?');
    await tap([u], go); val(u, P.find); piles(false); say('Eine {n}! Merk sie dir.', { n: P.find }); big([u], true); rate(u); await next(go, 'Gemerkt'); big([u], false); piles(true); await wait(400, go);
    await use(sn, 'Wirf sie ab. Dann siehst du eine von Leo.'); say('Welche von Leo willst du sehen?');
    const z = await tap([...hand.op], go); val(z, P.leo); piles(false); say('Leo hat eine {n}! Merk sie dir.', { n: P.leo }); big([z], true); rate(z); await next(go, 'Gemerkt'); big([z], false); piles(true); await wait(400, go);
    await use(sw, 'Wirf sie ab. Dann tauschst du mit Leo.'); say('Gib Leo deine {n}.', { n: P.find }); await tap([u], go);
    u.el.classList.add('on'); from = u; say('Und nimm dir seine {n}.', { n: P.leo }); await tap([z], go); from = null; u.el.classList.remove('on'); swapFly(u, z); snd('draw'); await wait(1200, go);
    // 4 Brüllen
    chapter(3); piles(false); say('Jetzt sind alle deine Karten klein!'); await next(go);
    piles(true); say('Brülle! Das beendet die Runde.'); await swipe(go);
    if (!fast()) { sfx('roar'); haptic('roar'); root.classList.add('roar'); } await wait(1300, go); piles(false); st.classList.remove('sl'); root.classList.remove('roar');
    flip([...hand.me, ...hand.op], true); cards.forEach(x => chip(x)); [...hand.me, ...hand.op].forEach(rate); snd('win'); say('Deine sind kleiner. Du gewinnst!'); await next(go);
    lab('me', total('me'), 'best'); lab('op', total('op')); say('Das Zählen übernimmt das Spiel.'); await next(go);
    say('Brüll nur mit kleinen Karten. Sonst gibt es Strafpunkte!'); await next(go);
    explainSeen(); root.classList.add('fin'); $('.xend').hidden = false; $('.xend h2').textContent = T('Jetzt bist du dran!'); $('.xskip').style.visibility = 'hidden'; $('.xgo').focus({ preventScroll: true });
  }
  const back = () => { if (!step) return; haptic('tap'); until = step - 1; if (until) root.classList.add('ff'); play(); };
  // zwei Karten tauschen auf Bögen die Plätze
  function swapFly(x, y) {
    const X = x.el.style.transform, Y = y.el.style.transform, p = pos(x), q = pos(y), i = hand.me.indexOf(x), j = hand.op.indexOf(y); hand.me[i] = y; hand.op[j] = x; chip(x); chip(y, y.v); top(x); top(y); lay(); if (calm || fast()) return;
    const mid = s => tf([(p[0] + q[0]) / 2 + s * G.cw * .9, (p[1] + q[1]) / 2], 1.2), o = { duration: 1200, easing: 'cubic-bezier(.5,.05,.3,1)' };
    x.el.animate([{ transform: X }, { transform: mid(1) }, { transform: x.el.style.transform }], o); y.el.animate([{ transform: Y }, { transform: mid(-1) }, { transform: y.el.style.transform }], o);
  }
  function begin() { want = null; from = null; step = 0; point(); root.classList.remove('fin', 'bt', 'roar'); st.classList.remove('sl'); $('.xend').hidden = true; $('.xskip').style.visibility = ''; return ++run; }

  const ro = new ResizeObserver(() => { measure(); if (hand) lay(true); });
  const key = e => { // Tastatur: Enter/Leertaste trifft das leuchtende Ziel
    if (e.key === 'Escape') fin('skip'); else if (e.key === 'ArrowLeft') back(); else if (e.key === 'ArrowRight' && root.classList.contains('bt')) $('.xnx').click(); else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button')) { e.preventDefault(); if (want) want.hit(want.list?.[0]); else if (root.classList.contains('bt')) $('.xnx').click(); } else return;
    e.stopPropagation();
  };
  const app = document.getElementById('app');
  function close() { done = true; run++; ro.disconnect(); document.removeEventListener('keydown', key, true); app?.removeAttribute('inert'); document.documentElement.classList.remove('xpon'); open = null; root.classList.add('out'); setTimeout(() => root.remove(), calm ? 0 : 320); }
  function fin(why) { if (done) return; done = true; explainSeen(); close(); onDone(why, ''); }
  $('.xskip').onclick = () => fin('skip'); $('.xgo').onclick = () => fin(lobby ? 'done' : 'play'); $('.xbk').onclick = back;
  document.addEventListener('keydown', key, true);
  app?.setAttribute('inert', ''); document.documentElement.classList.add('xpon'); // Startseite ausblenden, die Landschaft bleibt
  document.body.appendChild(root); if (calm) root.classList.add('calm');
  for (const x of ['back', ...Array(13).keys()]) new Image().src = deckImg(x); // vorladen, damit keine Karte leer aufklappt
  measure(); ro.observe(st); root.focus({ preventScroll: true });
  const start = () => { if (!done) document.querySelector('.intro:not(.out)') ? setTimeout(start, 120) : play(); }; // erst nach dem Logo-Intro
  start();
  open = { root, close, back, state: () => ({ step, chap, held: held?.v, disc: disc.map(c => c.v), want: !!want, n: want?.list?.length ?? 0, swipe: st.classList.contains('sl') && !!want, bt: root.classList.contains('bt'), fin: root.classList.contains('fin'), say: $('.xcap p').textContent, me: hand?.me.map(c => c.v), op: hand?.op.map(c => c.v) }) };
  if (navigator.webdriver) window.__xp = open;
  return open;
}
