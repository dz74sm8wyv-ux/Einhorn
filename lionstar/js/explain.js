// Erklärfilm: läuft beim allerersten Öffnen und über den Knopf #tut. Keine Videodatei, sondern ein Film aus echten Karten des
// gewählten Decks vor der Landschaft des Spiels: scharf auf jedem Gerät, in allen Sprachen und Looks, ohne Internet.
// Aufbau: SC = Kapitel, jedes mit Schritten [ms, was]. Beim Springen werden alle Schritte davor sofort ausgeführt, so stimmt der Tisch immer.
// Roter Faden: eine einzige Partie, jeder Zug senkt sichtbar die eigene Summe (27 → 17 → 10 → 3), bis Brüllen sinnvoll ist.
// test/explain.test.mjs prüft Karten, Aktionen und Punkte gegen engine.js und ob jeder Satz lange genug zu lesen ist.
import { T } from './i18n.js?v=45';
import { lionCrest, cardMarkup, deckImg } from './cards.js?v=45';
import { sfx } from './extras.js?v=45';
import { haptic } from './haptic.js?v=45';

const KEY = 'ls-explain';
export const explainSeen = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
export const explainDue = games => (!navigator.webdriver || !!window.__explain) && !games && !localStorage.getItem(KEY) && !localStorage.getItem('ls-known');

// Die drei Aktionen: Kartenwerte, Name, Kurztext
export const ACTS = [
  { k: 'glance', v: [5, 6], n: 'Check', p: 'Eine eigene Karte ansehen' },
  { k: 'prowl', v: [8, 9], n: 'Sneak', p: 'Eine fremde Karte ansehen' },
  { k: 'pounce', v: [10, 11], n: 'Switch', p: 'Eigene und fremde Karte tauschen' },
];

// ---------- Drehbuch ----------
// a = Tisch-Aktionen (siehe unten in explain()), me/op = Hand unten/oben, Plätze 0..3
export const SC = [
  { h: 'Darum geht’s', ms: 12200, s: [
    [0, a => { a.deal([2, 0, 12, 1], [9, 7, 11, 3], 6); a.cap('Du und die anderen haben je 4 Karten.'); }],
    [1200, a => { a.flip('me', [0, 1, 2, 3], 1); a.flip('op', [0, 1, 2, 3], 1); a.snd('flip'); }],
    [2700, a => { a.cap('Die kleinste Summe gewinnt.'); a.sum('me'); a.sum('op'); }],
    [3500, a => { a.win('me'); a.snd('star'); }],
    [5200, a => { a.win(null); a.cap('0 ist die beste Karte, 12 die schlechteste.'); a.mark('me', [1], 'good'); a.mark('me', [2], 'bad'); }],
    [8300, a => { a.mark('me', [1, 2], ''); a.win('me'); a.cap('Wer sich sicher ist, brüllt. Dann geht die Runde zu Ende.'); a.snd('star'); }],
  ] },
  { h: 'Gut merken', ms: 12600, s: [
    [0, a => { a.deal([3, 12, 3, 7], [7, 0, 5, 4], 10); a.cap('Aber alle Karten liegen verdeckt.'); }],
    [2300, a => { a.cap('Nur zwei darfst du dir am Anfang ansehen.'); a.flip('me', [0, 1], 1); a.snd('flip'); }],
    [3300, a => { a.know('me', 0); a.know('me', 1); a.calc(); }],
    [5700, a => { a.cap('Merk sie dir!'); a.flip('me', [0, 1], 0); a.snd('flip'); }],
    [7500, a => { a.cap('In den ersten Partien stehen bekannte Zahlen unter den Karten. Später zählt dein Gedächtnis.'); }],
  ] },
  { h: 'Dein Zug', ms: 14400, s: [
    [0, a => { a.turn('me'); a.cap('Zieh vom Stapel oder nimm die offene Karte von der Ablage.'); a.ring('pile'); }],
    [1500, a => a.ring('disc')],
    [2900, a => { a.ring(null); a.draw(2); }],
    [4000, a => { a.cap('Niedrig? Tausche sie gegen eine hohe.'); a.mark('me', [1], 'bad'); }],
    [5800, a => { a.swap('me', 1); a.gain(1, '−10'); a.calc(); }],
    [7800, a => { a.turn('op'); a.cap('Dann sind die anderen dran.'); a.draw(4, true); }],
    [8900, a => a.swap('op', 0)],
    [10400, a => { a.turn('me'); a.cap('Zu hoch? Wirf sie einfach ab.'); a.draw(12); }],
    [12500, a => a.toss()],
  ] },
  { h: 'Aktionskarten', ms: 15000, s: [
    [0, a => { a.turn(null); a.over(1); a.cap('Sechs Zahlen können mehr. Das Wort steht auf der Karte.'); }],
    [700, a => { a.row(0); a.snd('tick'); }], [1700, a => { a.row(1); a.snd('tick'); }], [2700, a => { a.row(2); a.snd('tick'); }],
    [4600, a => { a.cap('So geht’s: vom Stapel ziehen, gleich abwerfen, Aktion nutzen.'); a.step(1, 'Nutzen'); }],
    [5900, a => a.step(2)], [7200, a => a.step(3)],
    [8600, a => { a.cap('Der Vorteil: Du wirst eine hohe Karte los und bekommst etwas dafür.'); }],
    [12350, a => { a.cap('Tauschst du sie ein, passiert nichts.'); a.step(0); }],
  ] },
  { h: 'Check', act: 'glance', ms: 10800, s: [
    [0, a => { a.over(0); a.turn('me'); a.step(1, 'Ansehen'); a.cap('Eine 5! Zum Behalten zu hoch, aber sie kann Check.'); a.draw(5); }],
    [3500, a => { a.step(2); a.toss(); }],
    [4300, a => { a.step(3); a.cap('Sieh dir eine eigene Karte an.'); a.mark('me', [2, 3], 'on'); }],
    [5700, a => { a.mark('me', [3], ''); a.peek('me', 2, 1); }],
    [6800, a => { a.know('me', 2); a.cap('Eine 3! Wer seine Karten kennt, tauscht klüger.'); }],
    [9500, a => { a.peek('me', 2, 0); a.mark('me', [2], ''); a.calc(); }],
  ] },
  { h: 'Sneak', act: 'prowl', ms: 10600, s: [
    [0, a => { a.turn('me'); a.step(1, 'Ansehen'); a.cap('Eine 8! Zu hoch, aber sie kann Sneak.'); a.draw(8); }],
    [2700, a => { a.step(2); a.toss(); }],
    [3500, a => { a.step(3); a.cap('Sieh dir heimlich eine Karte der anderen an.'); a.mark('op', [0, 1, 2, 3], 'on'); }],
    [5300, a => { a.mark('op', [0, 2, 3], ''); a.peek('op', 1, 1); }],
    [6500, a => { a.know('op', 1); a.cap('Leo hat eine 0, die beste Karte! Merk dir den Platz.'); }],
    [9500, a => { a.peek('op', 1, 0); a.mark('op', [1], ''); }],
  ] },
  { h: 'Switch', act: 'pounce', ms: 13200, s: [
    [0, a => { a.turn('me'); a.step(1, 'Tauschen'); a.cap('Eine 10! Zu hoch, aber sie kann Switch.'); a.draw(10); }],
    [2700, a => { a.step(2); a.toss(); }],
    [3500, a => { a.step(3); a.cap('Tausche eine eigene Karte gegen eine der anderen. Beide bleiben verdeckt.'); a.mark('me', [3], 'on'); }],
    [5000, a => a.mark('op', [1], 'on')],
    [7600, a => { a.cap('Du weißt ja noch, wo Leos 0 liegt.'); a.cross(3, 1); }],
    [10300, a => { a.cap('Jetzt hast du die 0 und Leo deine Karte.'); a.snd('star'); a.mark('me', [3], 'good'); a.calc(); }],
  ] },
  { h: 'Löwenpaar', ms: 12600, s: [
    [0, a => { a.step(-1); a.turn('me'); a.cap('Du hast zwei gleiche Karten? Das ist ein Löwenpaar.'); a.draw(1); a.mark('me', [0, 2], 'on'); }],
    [3100, a => { a.cap('Tausche beide auf einmal gegen die gezogene.'); a.flip('me', [0, 2], 1); a.snd('flip'); }],
    [5100, a => { a.pair(0, 2); a.gain(0, '−5'); a.calc(); }],
    [6500, a => a.cap('Eine Karte weniger, das drückt deine Summe!')],
    [9000, a => a.cap('Doch nicht gleich? Dann bekommst du eine Karte dazu.')],
  ] },
  { h: 'Brüll!', ms: 12200, s: [
    [0, a => { a.turn('me'); a.cap('Deine Summe ist jetzt nur noch 3. Kleiner als bei den anderen?'); }],
    [3700, a => { a.cap('Dann brülle, statt zu ziehen!'); a.slide(0); }],
    [4700, a => a.slide(1)],
    [5700, a => a.roar()],
    [7600, a => { a.slide(-1); a.turn('op'); a.cap('Die anderen haben noch je einen Zug.'); }],
    [8500, a => a.draw(6, true)],
    [9800, a => a.swap('op', 1)],
  ] },
  { h: 'Abrechnung', ms: 15600, s: [
    [0, a => { a.turn(null); a.cap('Jetzt decken alle auf.'); a.flip('me', [0, 1, 2], 1); a.flip('op', [0, 1, 2, 3], 1); a.snd('flip'); }],
    [1100, a => { a.sum('me'); a.sum('op'); }],
    [3000, a => { a.cap('Deine Summe ist die kleinste: Du bekommst 0 Punkte, die anderen ihre Summe.'); a.win('me'); a.pts('me', 0); a.pts('op', 19); a.snd('win'); }],
    [7600, a => { a.cap('Falsch gebrüllt? Dann bekommst du deine Summe plus 7.'); a.win(null); a.wrong(); }],
    [11200, a => { a.cap('Das war eine Nacht. Nach ein paar Nächten gewinnen die wenigsten Punkte.'); a.pts('me', 0); a.win('me'); }],
  ] },
];

const I = { pause: '<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/>', play: '<path d="M8 4.8 19 12 8 19.2z"/>', prev: '<path d="M15.6 5 8.6 12l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', next: '<path d="m8.4 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3"/>' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${I[k]}</svg>`;
const face = v => `<div class="card face">${cardMarkup({ v })}</div>`;

// ---------- Film ----------
let open = null;
// onDone('play', name) nach „Jetzt ausprobieren“, sonst onDone('skip'). askName: Namensfeld am Ende zeigen (erster Start)
export function explain({ onDone = () => {}, askName = false } = {}) {
  open?.close();
  const root = document.createElement('div'); root.className = 'xp'; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', T('So geht Lionstar'));
  root.innerHTML = `<div class="xin"><div class="xtop"><div class="xbar" aria-hidden="true">${SC.map(() => '<i><b></b></i>').join('')}</div><button class="sec xskip">${T('Überspringen')}</button></div>
    <div class="xcap"><h2></h2><p aria-live="polite"></p><ol class="xsteps" aria-hidden="true"><li><i>1</i>${T('Ziehen')}</li><li><i>2</i>${T('Abwerfen')}</li><li><i>3</i><span></span></li></ol></div>
    <div class="xst" aria-hidden="true"><div class="xz op"></div><div class="xz me"></div><div class="xlb op"><b>Leo</b><span></span></div><div class="xlb me"><b>${T('Du')}</b><span></span></div>
      <div class="xsp"></div><div class="xpl">${T('Stapel')}</div><div class="xpl di">${T('Ablage')}</div><div class="xri"></div><div class="xey">${ic('eye')}${T('Nur du siehst sie')}</div>
      <div class="slide xsl"><span class="slt">${T('Wischen für Brüll! ›››')}</span><span class="knob crest">${lionCrest('xk')}</span></div><div class="xrw"><i></i><i></i><i></i></div>
      <div class="xov">${ACTS.map(x => `<div class="xrow" data-a="${x.k}"><div class="xpair">${x.v.map(face).join('')}</div><div><b>${T(x.n)}</b><span>${T(x.p)}</span></div></div>`).join('')}</div></div>
    <div class="xend" hidden><h2>${T('Alles klar?')}</h2><p>${T('Am schnellsten lernst du es beim Spielen. Die erste Partie läuft mit Tipps.')}</p>
      ${askName ? `<input class="xnm" maxlength="16" placeholder="${T('Dein Name')}" aria-label="${T('Dein Name')}" autocomplete="nickname">` : ''}
      <button class="go xgo">${T('Jetzt ausprobieren')}</button><button class="sec xre">${T('Noch mal ansehen')}</button><button class="linkbtn xhm">${T('Zur Startseite')}</button></div>
    <div class="xnav"><button class="sec xpv" aria-label="${T('Zurück')}">${ic('prev')}</button><button class="sec xpp"></button><button class="go xnx">${T('Weiter')} ${ic('next')}</button></div></div>`;
  const $ = q => root.querySelector(q), st = $('.xst'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bars = [...root.querySelectorAll('.xbar b')], rows = [...root.querySelectorAll('.xrow')], steps = [...root.querySelectorAll('.xsteps li')];
  let fast = false, cards = [], hand = null, disc = [], held = null, uid = 0; // fast = Schritte ohne Bewegung und Ton nachholen (Springen)

  // ---------- Karten: {el, v, up, know, pk}. Die Lage ergibt sich allein aus Hand, Ablage und gezogener Karte ----------
  const mk = v => {
    const el = document.createElement('div'); el.className = 'xc'; el.innerHTML = `<div class="xf"><div class="card back">${cardMarkup(null)}</div>${face(v)}</div><em></em>`;
    st.appendChild(el); const c = { el, v, up: false, know: false, pk: false }; cards.push(c); put(c, G.pile, 1, true); return c;
  };
  const kill = c => { c.el.remove(); cards = cards.filter(x => x !== c); };
  const G = { cw: 60, k: .74, pile: [0, 0], disc: [0, 0], held: [0, 0] };
  const tf = ([x, y], s) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`;
  const put = (c, p, s = 1, snap) => {
    if (snap) c.el.style.transition = 'none';
    c.el.style.transform = tf(p, s); c.el.classList.toggle('up', c.up);
    if (snap) { void c.el.offsetWidth; c.el.style.transition = ''; }
  };
  const at = (q, x, y) => { $(q).style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; };
  // Maße wie am Spieltisch: Leos Feld oben, Stapel und Ablage in der Mitte, dein Feld unten. Querformat: Stapel rechts daneben.
  function measure() {
    const W = st.clientWidth, H = st.clientHeight, wide = W / H > 1.2, k = G.k; if (!W || !H) return;
    const fix = wide ? 128 : 172; // Beschriftungen, Ränder, gemerkte Zahlen
    const cw = G.cw = Math.min(122, wide ? Math.min((H - fix) / (1.5 * (1 + k)), W * .132) : Math.min((W - 26) / 4.32, (H - fix) / (1.5 * (2 + k)))), ch = cw * 1.5, gap = cw * 1.06;
    const hw = gap * 3 + cw + 20, hx = wide ? Math.max(hw / 2 + 2, W * .3) : W / 2, zo = ch * k + 58, zm = ch + 66, mid = wide ? 0 : ch + 26;
    const free = Math.max(0, H - zo - zm - mid), sp = Math.min(wide ? 10 : 26, free / (wide ? 1 : 2)), y0 = (H - zo - zm - mid - sp * (wide ? 1 : 2)) / 2;
    const oy = y0 + 32 + ch * k / 2, zy = y0 + zo + sp + mid + (wide ? 0 : sp), my = zy + 34 + ch / 2, py = wide ? H / 2 - 8 : y0 + zo + sp + ch / 2;
    G.me = (i, n) => [hx + (i - (n - 1) / 2) * gap, my]; G.op = (i, n) => [hx + (i - (n - 1) / 2) * gap * k, oy];
    const px = wide ? (hx + hw / 2 + W) / 2 : W / 2, d = cw * .56;
    G.pile = [wide ? px - d : px - cw * 1.58, py]; G.disc = [wide ? px + d : px - cw * .46, py]; G.held = wide ? [px, py] : [px + cw * 1.28, py]; G.big = wide ? 1.55 : 1.42;
    G.pkMe = p => [p[0], p[1] - ch * .34]; G.pkOp = p => [p[0], p[1] + ch * .42]; G.pks = 1.5;
    st.style.setProperty('--card-w', cw + 'px'); st.style.setProperty('--k', k); st.classList.toggle('wide', wide); st.classList.toggle('tight', cw < 54);
    const zone = (q, y, w, h) => { const z = $(q); z.style.cssText = `left:${(hx - w / 2).toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`; };
    zone('.xz.op', y0, Math.max(hw * k + 14, 244), zo); zone('.xz.me', zy, Math.max(hw, 230), zm);
    at('.xlb.op', hx, y0 + 17); at('.xlb.me', hx, zy + 18); at('.xpl', G.pile[0], py + ch / 2 + 14); at('.xpl.di', G.disc[0], py + ch / 2 + 14); at('.xsp', ...G.disc);
    at('.xsl', wide ? Math.min(px, W - 142) : W / 2, py); at('.xrw', wide ? px : W / 2, py);
    const e1 = G.pkOp(G.op(1, 4)), e2 = G.pkMe(G.me(2, 4)); G.eyeOp = [Math.max(84, e1[0]), e1[1] + ch * .75 + 16]; G.eyeMe = [e2[0], e2[1] - ch * .75 - 16];
    if (!base) { base = mk(0); cards = []; base.el.classList.add('xbase'); } put(base, G.pile, 1, true);
  }
  let base = null;
  const lay = snap => {
    snap ||= fast;
    for (const w of ['me', 'op']) hand[w].forEach((c, i) => { const p = G[w](i, hand[w].length), k = w === 'op' ? G.k : 1; c.pk ? put(c, G[w === 'me' ? 'pkMe' : 'pkOp'](p), G.pks, snap) : put(c, p, k, snap); });
    disc.forEach((c, i) => put(c, [G.disc[0] + (i % 3 - 1) * 1.5, G.disc[1]], 1, snap)); if (held) put(held, G.held, held.up ? G.big : 1.06, snap);
  };
  const top = c => { c.el.style.zIndex = 20 + ++uid; };
  const chip = (c, t) => { c.el.querySelector('em').textContent = t; };
  const clr = c => c.el.classList.remove('good', 'bad', 'on');
  const toDisc = c => { c.up = true; c.know = false; chip(c, ''); clr(c); top(c); disc.push(c); while (disc.length > 3) kill(disc.shift()); };
  const lab = (w, t, k = '') => { const s = $(`.xlb.${w} span`); s.textContent = t; s.className = k; };
  const total = w => hand[w].reduce((n, c) => n + c.v, 0);
  const a = {
    snd: k => { if (!fast) { sfx(k); if (k === 'place' || k === 'flip') haptic(k); } },
    cap: t => { const p = $('.xcap p'); p.textContent = T(t); if (!fast) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } },
    deal: (m, o, d) => { cards.slice().forEach(kill); disc = []; held = null; a.ring(null); a.over(0); a.step(-1); toDisc(mk(d)); hand = { me: m.map(mk), op: o.map(mk) }; a.win(null); lab('me', ''); lab('op', ''); lay(); a.snd('draw'); },
    flip: (w, is, up) => { is.forEach((i, n) => { const c = hand[w][i]; c.up = !!up; c.el.style.setProperty('--fd', fast ? '0ms' : n * 70 + 'ms'); }); lay(); },
    know: (w, i) => { const c = hand[w][i]; c.know = true; chip(c, c.v); },
    // Rechnung neben „Du“: bekannte Werte, unbekannte als ?
    calc: () => { const h = hand.me, all = h.every(c => c.know); lab('me', h.map(c => c.know ? c.v : '?').join(' + ') + (all ? ` = ${total('me')}` : ''), 'sum'); const s = $('.xlb.me span'); if (!fast) { s.classList.add('pop'); } },
    mark: (w, is, k) => is.forEach(i => { const c = hand[w][i]; clr(c); if (k) c.el.classList.add(k); }),
    turn: w => { st.dataset.turn = w || ''; cards.forEach(clr); },
    draw: (v, hidden) => { held = mk(v); held.up = !hidden; top(held); lay(); a.snd('draw'); },
    toss: () => { toDisc(held); held = null; lay(); a.snd('place'); },
    swap: (w, i) => { const o = hand[w][i], n = held; held = null; n.up = false; n.know = w === 'me'; hand[w][i] = n; toDisc(o); top(n); if (n.know) chip(n, n.v); lay(); a.snd('place'); },
    peek: (w, i, on) => { const c = hand[w][i]; c.up = c.pk = !!on; if (on) top(c); lay(); const e = $('.xey'); if (on) { const [x, y] = w === 'me' ? G.eyeMe : G.eyeOp; at('.xey', x, y); } e.classList.toggle('on', !!on); a.snd('flip'); },
    cross: (m, o) => {
      const x = hand.me[m], y = hand.op[o], X = x.el.style.transform, Y = y.el.style.transform, p = G.me(m, 4), q = G.op(o, 4);
      hand.me[m] = y; hand.op[o] = x; chip(x, ''); chip(y, y.know ? y.v : ''); top(x); top(y); a.mark('me', [m], ''); a.mark('op', [o], ''); lay();
      if (fast || calm) return; // auf zwei Bögen aneinander vorbei, damit man den Tausch sieht
      const mid = s => tf([(p[0] + q[0]) / 2 + s * G.cw * .95, (p[1] + q[1]) / 2], 1.3), o2 = { duration: 1500, easing: 'cubic-bezier(.5,.05,.3,1)' };
      x.el.animate([{ transform: X }, { transform: mid(1) }, { transform: x.el.style.transform }], o2); y.el.animate([{ transform: Y }, { transform: mid(-1) }, { transform: y.el.style.transform }], o2);
      a.snd('draw');
    },
    pair: (i, j) => { const x = hand.me[i], y = hand.me[j]; hand.me[i] = held; held.up = false; held.know = true; chip(held, held.v); top(held); held = null; hand.me.splice(j, 1); toDisc(x); toDisc(y); lay(); a.snd('place'); },
    gain: (i, t) => { if (fast) return; const g = document.createElement('div'); g.className = 'xg'; g.textContent = t; const [x, y] = G.me(i, hand.me.length); g.style.left = x + 'px'; g.style.top = y - G.cw * .2 + 'px'; g.onanimationend = () => g.remove(); st.appendChild(g); a.snd('star'); },
    slide: p => { st.classList.toggle('sl', p >= 0); $('.xsl').classList.add('active'); const k = $('.xsl .knob'); k.style.transition = p > 0 && !fast ? 'transform .95s cubic-bezier(.5,0,.3,1)' : 'none'; k.style.transform = p > 0 ? `translateX(${$('.xsl').clientWidth - 52}px)` : 'none'; },
    roar: () => { if (fast) return; a.snd('roar'); haptic('roar'); root.classList.remove('roar'); void root.offsetWidth; root.classList.add('roar'); },
    sum: w => lab(w, hand[w].map(c => c.v).join(' + ') + ' = ' + total(w), 'sum'),
    pts: (w, n) => lab(w, T('{n} Punkte', { n }), n ? 'sum' : 'sum best'),
    wrong: () => lab('me', `${total('me')} + 7 = ${T('{n} Punkte', { n: total('me') + 7 })}`, 'sum worst'),
    ring: q => { const r = $('.xri'); r.classList.toggle('on', !!q); if (q) at('.xri', ...G[q]); },
    win: w => { st.dataset.win = w || ''; },
    // Übersicht der Aktionen und Ablauf 1-2-3. step(-1) = ausblenden, 0 = keiner aktiv
    over: on => { st.classList.toggle('ov', !!on); rows.forEach(r => r.classList.remove('on')); },
    row: i => rows[i].classList.add('on'),
    step: (n, last) => { root.classList.toggle('hs', n >= 0); if (last) steps[2].querySelector('span').textContent = T(last); steps.forEach((s, i) => { s.classList.toggle('on', i + 1 === n); s.classList.toggle('ok', i + 1 < n); }); if (n > 0 && !fast) haptic('tap'); },
  };

  // ---------- Uhr ----------
  let k = 0, t = 0, n = 0, run = false, raf = 0, last = 0, done = false, ended = false;
  const anims = f => { try { root.getAnimations({ subtree: true }).forEach(x => x[f]()); } catch {} };
  const setRun = on => { run = on && !ended; last = performance.now(); anims(run ? 'play' : 'pause'); root.classList.toggle('paused', !run); const b = $('.xpp'); b.innerHTML = ic(run ? 'pause' : 'play'); b.setAttribute('aria-label', T(run ? 'Pause' : 'Abspielen')); cancelAnimationFrame(raf); if (run) raf = requestAnimationFrame(tick); };
  const bar = () => bars.forEach((b, i) => { b.style.transform = `scaleX(${i < k || ended ? 1 : i > k ? 0 : Math.min(1, t / SC[k].ms)})`; });
  const head = () => { const s = SC[k], x = ACTS.find(y => y.k === s.act); root.dataset.a = s.act || ''; $('.xcap h2').innerHTML = `${T(s.h)}${x ? ` <small>${x.v.map(v => `<i>${v}</i>`).join('')}</small>` : ''}`; };
  function tick(now) {
    if (!run) return; t += Math.max(0, Math.min(100, now - last)); last = now;
    while (n < SC[k].s.length && SC[k].s[n][0] <= t) SC[k].s[n++][1](a);
    bar();
    if (t >= SC[k].ms) return k + 1 < SC.length ? enter(k + 1) : end();
    raf = requestAnimationFrame(tick);
  }
  function enter(i) { k = i; t = 0; n = 0; head(); setRun(true); }
  function go(i) { // springen: Tisch bis dahin ohne Bewegung aufbauen
    ended = false; $('.xend').hidden = true; root.classList.remove('fin', 'roar'); root.querySelectorAll('.xg').forEach(x => x.remove()); $('.xey').classList.remove('on');
    fast = true; root.classList.add('fast'); a.slide(-1); for (let j = 0; j < i; j++) for (const s of SC[j].s) s[1](a);
    fast = false; void root.offsetWidth; root.classList.remove('fast'); enter(i);
  }
  function end() { ended = true; setRun(false); bar(); explainSeen(); root.classList.add('fin'); root.dataset.a = ''; $('.xend').hidden = false; if (!askName) $('.xgo').focus({ preventScroll: true }); }
  const ro = new ResizeObserver(() => { measure(); if (hand) lay(true); });
  const vis = () => { if (document.hidden && run) setRun(false); };
  const key = e => {
    if (e.target.matches?.('input')) { if (e.key === 'Enter') $('.xgo').click(); return; }
    if (e.key === 'Escape') fin('skip'); else if (e.key === 'ArrowRight') $('.xnx').click(); else if (e.key === 'ArrowLeft') $('.xpv').click(); else if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); $('.xpp').click(); } else return;
    e.stopPropagation();
  };
  const app = document.getElementById('app');
  function close() { run = false; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', key, true); app?.removeAttribute('inert'); document.documentElement.classList.remove('xpon'); open = null; root.classList.add('out'); setTimeout(() => root.remove(), calm ? 0 : 320); }
  function fin(why) { if (done) return; done = true; const nm = $('.xnm')?.value.trim() || ''; explainSeen(); close(); onDone(why, nm); }
  $('.xskip').onclick = () => fin('skip'); $('.xhm').onclick = () => fin('skip'); $('.xgo').onclick = () => fin('play');
  $('.xre').onclick = () => go(0); $('.xpp').onclick = () => { if (!ended) setRun(!run); }; st.onclick = () => $('.xpp').click();
  $('.xnx').onclick = () => { haptic('tap'); k + 1 < SC.length ? go(k + 1) : end(); };
  $('.xpv').onclick = () => { haptic('tap'); go(t > 1500 || !k ? k : k - 1); };
  document.addEventListener('visibilitychange', vis); document.addEventListener('keydown', key, true);
  app?.setAttribute('inert', ''); document.documentElement.classList.add('xpon'); // Startseite ausblenden, die Landschaft bleibt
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
