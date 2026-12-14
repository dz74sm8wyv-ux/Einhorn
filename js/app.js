import { Host, Client, CODE_RE, AVATARS } from './net.js?v=20';
import { abilityOf, EMOTES } from './engine.js?v=20';

// In der nativen App (Capacitor) zeigen Einladungslinks auf die Web-Version, damit Freunde ohne App per Browser mitspielen können.
const NATIVE = document.documentElement.dataset.native === '1';
const BASE_URL = NATIVE ? 'https://dz74sm8wyv-ux.github.io/tiefstapler/' : location.origin + location.pathname;
import { cardSVG, cardBackSVG } from './cards.js?v=20';

const $app = document.getElementById('app');
const $modal = document.getElementById('modal');
const $toast = document.getElementById('toast');

const AB = {
  peek: { name: 'Peek', icon: '👁', text: 'eigene Karte ansehen' },
  spy: { name: 'Spy', icon: '🔍', text: 'fremde Karte ansehen' },
  swap: { name: 'Swap', icon: '⇄', text: 'blind mit Mitspieler tauschen' },
};

let net = null;          // Host oder Client
let isHost = false;
let lobby = null;
let view = null;
let status = '';
let sel = [];            // ausgewählte eigene Kartenindizes
let lastSeqModal = -1;   // für Rundenende-Modal
let revealQueue = [];
let revealTimer = null;
let modalKind = null;
let prev = null;         // vorherige Sicht (für Animationen)
let lastFx = null, lastEmote = null, emoOpen = false, prevAim = false;
// ---------- Profil (bleibt auf dem Gerät) ----------
function getProf() {
  let p = null; try { p = JSON.parse(localStorage.getItem('ein-profile') || 'null'); } catch {}
  if (!p || typeof p.pid !== 'string') {
    p = { pid: (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).toLowerCase(), av: Math.floor(Math.random() * AVATARS.length), wins: 0, games: 0, lastGid: null };
    localStorage.setItem('ein-profile', JSON.stringify(p));
  }
  return p;
}
const saveProf = p => localStorage.setItem('ein-profile', JSON.stringify(p));
const avOf = pr => AVATARS[pr?.av ?? 0] || '🦄';
const winsBadge = pr => pr && pr.wins ? ` <span class="wins" title="${pr.wins} Siege">🏆${pr.wins}</span>` : '';
const who = (v, pi) => `<span class="av">${avOf(v.profs?.[pi])}</span>${esc(v.players[pi].name)}${winsBadge(v.profs?.[pi])}`;
// Kurzes Vibrieren (Android per Vibration-API; iPhone ab iOS 18 über den Schalter-Trick, sonst stumm)
let hapticEl = null;
function buzz(ms = 40) {
  try { if (navigator.vibrate) { navigator.vibrate(ms); return; } } catch {}
  try {
    if (!hapticEl) {
      hapticEl = document.createElement('label'); hapticEl.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';
      hapticEl.innerHTML = '<input type="checkbox" switch>'; document.body.appendChild(hapticEl);
    }
    hapticEl.click();
  } catch {}
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $fx = document.getElementById('fx');

// ---------- Effekte ----------
function fxBanner(text, kind = '') {
  if (reduced.matches) return;
  const b = document.createElement('div');
  b.className = 'banner ' + kind; b.textContent = text;
  $fx.appendChild(b); setTimeout(() => b.remove(), 2000);
}
function fxBurst() {
  if (reduced.matches) return;
  const b = document.createElement('div'); b.className = 'burst';
  $fx.appendChild(b); setTimeout(() => b.remove(), 1200);
}
const PASTEL = ['#ffb3c7', '#ffcfa8', '#fff0a8', '#c4f0b8', '#b3e4f7', '#c3c3ff', '#e3c2ff', '#ff9ecf'];
function fxConfetti(n = 70) {
  if (reduced.matches) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    const star = i % 7 === 0;
    c.className = 'confetti' + (star ? ' star' : '');
    if (star) c.textContent = ['✨', '⭐', '🌈', '🦄', '💖'][i % 5];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = PASTEL[i % PASTEL.length];
    c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
    c.style.animationDuration = (2.2 + Math.random() * 2) + 's';
    c.style.animationDelay = Math.random() * .6 + 's';
    $fx.appendChild(c); setTimeout(() => c.remove(), 5000);
  }
  document.body.classList.add('party'); setTimeout(() => document.body.classList.remove('party'), 2600);
}

const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function toast(msg, ms = 2600) {
  $toast.textContent = msg;
  $toast.classList.remove('hidden');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $toast.classList.add('hidden'), ms);
}

// Kartenbilder als Data-URL zwischenspeichern (eigene IDs pro Bild, vom Browser gecacht)
const artCache = new Map();
const artURL = (key, make) => { let u = artCache.get(key); if (!u) { u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(make()); artCache.set(key, u); } return u; };
let backStyle = 0; // wechselt jede Runde, für alle gleich
const faceURL = (v, k) => artURL(`f${v}.${k}`, () => cardSVG(v, k || 0));
const backURL = () => artURL(`b${backStyle}`, () => cardBackSVG(backStyle));

function cardHTML(c, { cls = '', attrs = '', label = '', delay = 0 } = {}) {
  if (delay) attrs += ` style="animation-delay:${delay}ms"`;
  if (!c) return `<div class="card empty ${cls}" ${attrs}></div>`;
  let inner;
  if (c.v === undefined) {
    inner = `<div class="card back ${cls}" ${attrs}><img class="art" src="${backURL()}" alt="" draggable="false"></div>`;
  } else {
    inner = `<div class="card face ${c.up ? 'up-mark' : ''} ${cls}" ${attrs} aria-label="Karte ${c.v}"><img class="art" src="${faceURL(c.v, c.k)}" alt="${c.v}" draggable="false"></div>`;
  }
  return label ? `<div class="slot">${inner}<span>${label}</span></div>` : inner;
}

// ---------- Startseite ----------
function home(prefillCode = '') {
  view = null; lobby = null; net = null; isHost = false; closeModal();
  const name = localStorage.getItem('ts-name') || '';
  const prof = getProf();
  const saved = JSON.parse(localStorage.getItem('ts-host') || 'null');
  const last = JSON.parse(localStorage.getItem('ts-last') || 'null');
  $app.innerHTML = `<div class="home">
    <div class="logo"><img src="icons/icon-192.png?v=20" alt=""><div><h1>Einhorn</h1><div class="muted">Halte deine Summe tief. 2–5 Spieler.</div></div></div>
    <div class="panel"><label class="muted" for="nm">Dein Profil</label>
      <div class="row prof"><button class="sec avbtn" id="av" aria-label="Avatar wählen">${avOf(prof)}</button><input id="nm" maxlength="16" placeholder="z. B. Flo" value="${esc(name)}" autocomplete="nickname"></div>
      <div class="muted pstat">🏆 ${prof.wins} ${prof.wins === 1 ? 'Sieg' : 'Siege'} · 🎲 ${prof.games} ${prof.games === 1 ? 'Spiel' : 'Spiele'}</div></div>
    <div class="panel"><button id="create">Neuen Raum erstellen</button></div>
    <div class="panel"><label class="muted" for="code">Raumcode</label>
      <div class="row"><input id="code" maxlength="5" placeholder="ABCDE" value="${esc(prefillCode)}" style="text-transform:uppercase;letter-spacing:.2em;font-weight:700"><button id="join" class="sec">Beitreten</button></div></div>
    ${saved && saved.state && saved.hostKey ? `<div class="panel"><div class="muted">Du warst Gastgeber von Raum <b>${esc(saved.code)}</b>.</div><button id="resume" class="sec">Spiel als Gastgeber fortsetzen</button></div>` : ''}
    ${last && !prefillCode && (!saved || saved.code !== last.code) ? `<div class="panel"><button id="rejoin" class="sec">Wieder Raum ${esc(last.code)} beitreten</button></div>` : ''}
    <button id="rules" class="sec">Spielregeln</button>
    <div class="muted" style="text-align:center">Tipp: Über „Teilen → Zum Home-Bildschirm“ (iPhone) bzw. „App installieren“ (Android) wird Einhorn zur App.</div>
  </div>`;
  const getName = () => {
    const n = document.getElementById('nm').value.trim();
    if (!n) { toast('Bitte gib deinen Namen ein.'); return null; }
    localStorage.setItem('ts-name', n); return n;
  };
  document.getElementById('av').onclick = () => {
    openModal(`<h2>Avatar wählen</h2><div class="avgrid">${AVATARS.map((a, i) => `<button class="sec ${i === prof.av ? 'on' : ''}" data-av="${i}">${a}</button>`).join('')}</div><button data-m="close">Fertig</button>`);
    $modal.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { const p = getProf(); p.av = +b.dataset.av; saveProf(p); closeModal(); const n = document.getElementById('nm')?.value; home(prefillCode); if (n !== undefined) document.getElementById('nm').value = n; });
  };
  document.getElementById('create').onclick = () => { const n = getName(); if (n) startHost({ name: n, prof: getProf() }); };
  document.getElementById('join').onclick = () => {
    const n = getName(); if (!n) return;
    const code = document.getElementById('code').value.trim().toUpperCase();
    if (!CODE_RE.test(code)) return toast('Ungültiger Code: 5 Zeichen, nur Buchstaben und Ziffern 2–9 (ohne I, L, O).');
    startClient(code, n);
  };
  document.getElementById('resume')?.addEventListener('click', () => startHost({ resume: saved, prof: getProf() }));
  document.getElementById('rejoin')?.addEventListener('click', () => { const n = getName(); if (n) startClient(last.code, n); });
  document.getElementById('rules').onclick = showRules;
}

const handlers = {
  onStatus: s => { status = s; renderStatus(); },
  onLobby: l => { if (!net) return; lobby = l; if (!l.started) renderLobby(); },
  onView: v => { if (!net) return; view = v; render(); },
  onReveal: r => { revealQueue.push(r); clearTimeout(revealTimer); revealTimer = setTimeout(showReveals, 80); },
  onError: e => toast(e),
  onFatal: e => { toast(e, 4000); localStorage.removeItem('ts-last'); home(); },
};

function startHost(opts) {
  isHost = true;
  net = new Host(handlers, opts);
  history.replaceState(null, '', location.pathname);
  renderLobby();
}
function startClient(code, name) {
  isHost = false;
  localStorage.setItem('ts-last', JSON.stringify({ code }));
  net = new Client(handlers, { code, name, prof: getProf() });
  history.replaceState(null, '', location.pathname);
  $app.innerHTML = `<div class="home"><h2>Raum ${esc(code)}</h2><div class="statusline" id="st">Verbinde …</div><button class="sec" id="back">Zurück</button></div>`;
  document.getElementById('back').onclick = leave;
}

function leave() {
  const go = () => { if (isHost) net?.close(); else { net?.close(); localStorage.removeItem('ts-last'); } home(); };
  if (isHost && view && view.phase !== 'gameOver') return confirmModal('Raum schließen?', 'Das Spiel endet für alle Mitspieler.', 'Schließen', go);
  go();
}

function renderStatus() {
  const el = document.getElementById('st');
  if (el) { el.textContent = status === 'online' ? 'verbunden' : status; el.classList.toggle('bad', status !== 'online'); }
}

// ---------- Lobby ----------
function renderLobby() {
  if (view) return;
  const code = lobby?.code || net?.code || '…';
  const players = lobby?.players || [];
  const link = `${BASE_URL}?r=${code}`;
  $app.innerHTML = `<div class="home">
    <h2>Raum</h2>
    <div class="panel"><div class="code">${esc(code)}</div>
      <div class="muted" style="text-align:center">Code an deine Freunde schicken – oder den Link teilen.</div>
      <button id="share" class="sec">Einladungslink teilen</button></div>
    <div class="panel"><div class="muted">Spieler (${players.length}/5)</div>
      <ul class="plist">${players.map(p => `<li><span><span class="dot ${p.online ? 'on' : ''}"></span><span class="av">${avOf(p.prof)}</span>${esc(p.name)}${winsBadge(p.prof)}${p.token === 'host' ? ' <span class="muted">(Gastgeber)</span>' : ''}</span>
      ${isHost && p.token !== 'host' ? `<button class="x" data-kick="${esc(p.token)}">✕</button>` : ''}</li>`).join('')}</ul></div>
    ${isHost ? `<button id="start" ${players.length < 2 ? 'disabled' : ''}>Spiel starten</button>` : `<div class="muted" style="text-align:center">Warte, bis der Gastgeber startet …</div>`}
    <div class="statusline" id="st"></div>
    <button class="sec" id="back">${isHost ? 'Raum schließen' : 'Raum verlassen'}</button>
  </div>`;
  renderStatus();
  document.getElementById('share').onclick = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Einhorn', text: `Spiel mit! Raumcode: ${code}`, url: link });
      else { await navigator.clipboard.writeText(link); toast('Link kopiert'); }
    } catch {}
  };
  document.getElementById('start')?.addEventListener('click', () => net.start());
  document.getElementById('back').onclick = leave;
  $app.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => net.kick(b.dataset.kick));
}

// ---------- Spieltisch ----------
function send(action) { sel = []; net.send(action); }

// ---------- Zauber-Effekte für Aktionen der Mitspieler ----------
const $card = (p, c) => document.querySelector(`.card[data-p="${p}"][data-c="${c}"]`);
const $seat = p => document.querySelector(`[data-p="${p}"].opp, [data-p="${p}"].mine`);
// Positionen vor dem Neuzeichnen merken, damit Karten von ihrem alten Platz losfliegen können
let oldRects = new Map();
function snapRects() {
  oldRects = new Map();
  document.querySelectorAll('.card[data-p][data-c]').forEach(el => oldRects.set(`c${el.dataset.p}:${el.dataset.c}`, el.getBoundingClientRect()));
  for (const [k, q] of [['deck', '.pile.deck .card'], ['disc', '.pile.disc .card'], ['drawn', '.drawnbox .card']]) { const el = document.querySelector(q); if (el) oldRects.set(k, el.getBoundingClientRect()); }
}
// Rechteck ohne laufende CSS-Transformationen (z. B. Einflip-Animation), Mittelpunkt bleibt
const rectOf = x => {
  if (!x) return null;
  if (!(x instanceof Element)) return x;
  const r = x.getBoundingClientRect(), w = x.offsetWidth || r.width, h = x.offsetHeight || r.height;
  return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h };
};
const ctr = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function glitter(el, n = 14, emoji = '') {
  const r = rectOf(el);
  if (!r || reduced.matches) return;
  if (el instanceof Element) { el.classList.remove('zap'); void el.offsetWidth; el.classList.add('zap'); setTimeout(() => el.classList.remove('zap'), 1600); }
  const c = ctr(r);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'spark';
    s.textContent = ['✦', '✧', '⋆', '✨'][i % 4];
    s.style.left = c.x + 'px'; s.style.top = c.y + 'px';
    s.style.color = PASTEL[i % PASTEL.length];
    const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * Math.max(40, r.width * .9);
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    s.style.animationDelay = Math.random() * .25 + 's';
    $fx.appendChild(s); setTimeout(() => s.remove(), 1500);
  }
  if (emoji) fxIcon(c.x, c.y, emoji);
}
function fxIcon(x, y, emoji, cls = '') {
  const b = document.createElement('div'); b.className = 'fxicon ' + cls; b.textContent = emoji;
  b.style.left = x + 'px'; b.style.top = y + 'px';
  $fx.appendChild(b); setTimeout(() => b.remove(), 2000);
}
// Zielkarte bis zur Landung ausblenden, dann mit Schwung erscheinen lassen
function hideUntil(el, ms) {
  if (!(el instanceof Element) || !el.classList.contains('card') || reduced.matches) return;
  el.style.opacity = '0';
  setTimeout(() => { el.style.opacity = ''; el.classList.remove('land'); void el.offsetWidth; el.classList.add('land'); setTimeout(() => el.classList.remove('land'), 700); }, ms);
}
const backImg = () => `<div class="card back" style="--card-w:100%;width:100%"><img class="art" src="${backURL()}" alt=""></div>`;
const faceImg = (v, k) => v === null || v === undefined ? backImg() : `<div class="card face" style="--card-w:100%;width:100%"><img class="art" src="${faceURL(v, k)}" alt=""></div>`;
// Karte fliegt im Bogen; optional dreht sie sich unterwegs um (endHtml) und zieht eine Glitzerspur
function fly(from, to, html, ms = 800, { endHtml = null, arc = 1, delay = 0, hide = true } = {}) {
  const a = rectOf(from), b = rectOf(to);
  if (!a || !b || reduced.matches) return;
  if (hide === true) hideUntil(to, delay + ms);
  setTimeout(() => {
    if (hide === 'late') hideUntil(to, ms);
    const w = Math.min(Math.max(a.width, b.width), 96);
    const g = document.createElement('div'); g.className = 'flyer';
    g.innerHTML = `<div class="fin">${html}</div>`; g.style.width = w + 'px';
    const ca = ctr(a), cb = ctr(b);
    g.style.left = (ca.x - w / 2) + 'px'; g.style.top = (ca.y - w * .725) + 'px';
    $fx.appendChild(g);
    const dx = cb.x - ca.x, dy = cb.y - ca.y, dist = Math.hypot(dx, dy);
    const lift = Math.min(120, 30 + dist * .25) * arc, sa = a.width / w, sb = b.width / w, rot = dx > 0 ? 14 : -14;
    g.animate([
      { transform: `translate(0,0) scale(${sa}) rotate(0)` },
      { transform: `translate(0,-14px) scale(${sa * 1.12}) rotate(0)`, offset: .14 },
      { transform: `translate(${dx * .5}px,${dy * .5 - lift}px) scale(1.25) rotate(${rot}deg)`, offset: .55 },
      { transform: `translate(${dx}px,${dy}px) scale(${sb}) rotate(0)` }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
    if (endHtml) {
      const fin = g.firstChild;
      fin.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(1)', offset: .3 }, { transform: 'scaleX(0)', offset: .5 }, { transform: 'scaleX(1)', offset: .7 }, { transform: 'scaleX(1)' }], { duration: ms });
      setTimeout(() => { fin.innerHTML = endHtml; }, ms * .5);
    }
    const trail = setInterval(() => {
      const r = g.getBoundingClientRect(); const s = document.createElement('div');
      s.className = 'trail'; s.textContent = ['✦', '✧', '⋆'][Math.random() * 3 | 0];
      s.style.left = (r.left + r.width * (.2 + Math.random() * .6)) + 'px'; s.style.top = (r.top + r.height * (.3 + Math.random() * .5)) + 'px';
      s.style.color = PASTEL[Math.random() * PASTEL.length | 0];
      $fx.appendChild(s); setTimeout(() => s.remove(), 900);
    }, 45);
    setTimeout(() => { clearInterval(trail); g.remove(); glitter(to, 10); }, ms);
  }, delay);
}
// Leuchtender Strahl zwischen zwei Punkten (Spy/Swap), optional mit wanderndem Symbol
function beam(from, to, icon = '', ms = 1500) {
  const a = rectOf(from), b = rectOf(to);
  if (!a || !b || reduced.matches) return;
  const ca = ctr(a), cb = ctr(b), dx = cb.x - ca.x, dy = cb.y - ca.y, len = Math.hypot(dx, dy);
  const l = document.createElement('div'); l.className = 'beam';
  l.style.left = ca.x + 'px'; l.style.top = ca.y + 'px'; l.style.width = len + 'px';
  l.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`; l.style.animationDuration = ms + 'ms';
  $fx.appendChild(l); setTimeout(() => l.remove(), ms);
  if (icon) {
    const i = document.createElement('div'); i.className = 'beamicon'; i.textContent = icon;
    i.style.left = ca.x + 'px'; i.style.top = ca.y + 'px';
    $fx.appendChild(i);
    i.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1, offset: .15 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.3)`, opacity: 1, offset: .7 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 0 }],
      { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => i.remove(), ms);
  }
}
// Karte anheben und leuchten lassen (wird gerade angesehen / getauscht)
function liftCard(el, ms = 1700, cls = 'lifted') {
  if (!(el instanceof Element) || reduced.matches) return;
  el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms);
}
// Aktionskarte groß in der Mitte zeigen
function spotlight(fromRect, val, k, ab, sub) {
  if (reduced.matches) return;
  const d = document.createElement('div'); d.className = 'spot';
  d.innerHTML = `<div class="rays"></div><div class="spotcard">${faceImg(val, k)}</div><div class="spott">${AB[ab].icon} ${AB[ab].name}!</div><div class="spots">${esc(sub)}</div>`;
  $fx.appendChild(d);
  const c = d.querySelector('.spotcard');
  const r = c.getBoundingClientRect(), f = rectOf(fromRect) || r;
  const dx = ctr(f).x - ctr(r).x, dy = ctr(f).y - ctr(r).y, sc = f.width / r.width;
  c.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc}) rotateY(0)` }, { transform: 'translate(0,0) scale(1.08) rotateY(360deg)', offset: .3 },
    { transform: 'translate(0,0) scale(1)', offset: .4 }, { transform: 'translate(0,0) scale(1)', offset: .8 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .3 }],
    { duration: 2100, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  setTimeout(() => glitter(c, 20), 600);
  setTimeout(() => d.remove(), 2100);
}

function playFx(f, v, pv) {
  const mine = f.p === v.me;
  const P = v.players[f.p];
  const deck = document.querySelector('.pile.deck .card'), disc = document.querySelector('.pile.disc .card');
  const seat = $seat(f.p);
  const nm = seat?.querySelector('.nm') || seat;
  const drawnEl = document.querySelector('.drawnbox .card');
  const old = k => oldRects.get(k);
  if (f.kind === 'draw') {
    const src = f.from === 'deck' ? deck : disc;
    if (f.from === 'deck') {
      const val = v.drawn?.v;
      fly(src, drawnEl || seat, backImg(), 850, val !== undefined ? { endHtml: faceImg(val, v.drawn.k) } : {});
    } else {
      fly(old('disc') || src, drawnEl || seat, faceImg(pv?.discardTop, pv?.discardTopK), 850);
    }
    glitter(src, 8);
  } else if (f.kind === 'discard') {
    const from = old('drawn') || (mine ? document.querySelector('.piles') : seat);
    const face = faceImg(v.discardTop, v.discardTopK);
    fly(from, disc, face, 750, { arc: .6 });
    if (v.phase === 'ability' && v.turn === f.p) {
      const t = { peek: mine ? 'Schau dir eine deiner Karten an' : `${P.name} schaut sich eine eigene Karte an`,
        spy: mine ? 'Schau dir eine fremde Karte an' : `${P.name} schaut sich eine fremde Karte an`,
        swap: mine ? 'Tausche blind mit einem Mitspieler' : `${P.name} tauscht blind mit jemandem` }[v.ability];
      setTimeout(() => spotlight(disc, v.discardTop, v.discardTopK, v.ability, t), 650);
    }
  } else if (f.kind === 'exchange') {
    const src = f.from === 'deck' ? (old('drawn') || deck) : (old('drawn') || old('disc') || disc);
    const newHtml = f.from === 'discard' ? faceImg(pv?.drawn?.v ?? pv?.discardTop, pv?.drawn?.k ?? pv?.discardTopK) : (mine && pv?.drawn?.v !== undefined ? faceImg(pv.drawn.v, pv.drawn.k) : backImg());
    if (f.set && !f.ok) {
      f.idx.forEach(i => { liftCard($card(f.p, i), 900, 'wrong'); });
      const added = $card(f.p, f.add ?? P.cards.length - 1);
      fly(src, added, newHtml, 850, { endHtml: backImg(), delay: 500 });
      setTimeout(() => { const r = rectOf(added); if (r) fxIcon(ctr(r).x, ctr(r).y, '➕'); }, 1400);
      seat?.classList.add('shake'); fxBanner(`❌ Keine Zwillinge – ${P.name} muss die Karte aufnehmen`, 'soft');
    } else {
      const tgt = $card(f.p, f.idx[0]);
      // alte Karte(n) heben sich, drehen sich offen und fliegen auf die Ablage
      (f.set ? f.idx : [f.idx[0]]).forEach((i, k) => fly(old(`c${f.p}:${i}`) || tgt, disc, backImg(), 800, { endHtml: faceImg(v.discardTop, v.discardTopK), arc: -.7, delay: k * 140, hide: k === 0 }));
      // die neue Karte fliegt verdeckt an ihren Platz
      fly(src, tgt, newHtml, 850, { endHtml: newHtml === backImg() ? null : backImg(), delay: 380 });
      setTimeout(() => {
        glitter(tgt, f.set ? 18 : 10, f.set ? '👯' : '');
        if (f.set) fxBanner(`👯 Zwillinge! ${P.name} hat nur noch ${P.cards.length} Karten`, mine ? '' : 'soft');
      }, 1250);
    }
  } else if (f.kind === 'peek') {
    const c = $card(f.p, f.i);
    liftCard(c, 1800, 'peeking');
    const r = rectOf(c); if (r) fxIcon(ctr(r).x, r.top, '👁', 'big');
    glitter(c, 12);
  } else if (f.kind === 'spy') {
    const tc = $card(f.tp, f.ti);
    beam(mine ? document.querySelector('.mine .nm') : nm, tc, '🔍', 1500);
    setTimeout(() => { liftCard(tc, 1500, 'peeking'); glitter(tc, 14); }, 900);
    if (!mine && f.tp === v.me) fxBanner(`🔍 ${P.name} schaut sich deine Karte ${f.ti + 1} an`, 'soft');
  } else if (f.kind === 'swap') {
    const a = $card(f.p, f.own), b = $card(f.tp, f.ti);
    const ra = old(`c${f.p}:${f.own}`) || rectOf(a), rb = old(`c${f.tp}:${f.ti}`) || rectOf(b);
    beam(ra, rb, '⇄', 1000);
    liftCard(a, 650); liftCard(b, 650);
    fly(ra, b, backImg(), 950, { arc: 1, delay: 650, hide: 'late' });
    fly(rb, a, backImg(), 950, { arc: -1, delay: 650, hide: 'late' });
    if (!mine && f.tp === v.me) fxBanner(`⇄ ${P.name} tauscht mit deiner Karte ${f.ti + 1}`, 'soft');
  }
}
const EMO_FX = ['✨', '💖', '⭐', '🌈', '💫'];
function showEmote(em, v) {
  const seat = $seat(em.p); if (!seat) return;
  const r = seat.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 60);
  const e = EMOTES[em.e] || '';
  const b = document.createElement('div'); b.className = 'emote';
  b.innerHTML = `<i class="halo"></i><span>${e}</span><small>${esc(v.players[em.p]?.name || '')}</small>`;
  b.style.left = x + 'px'; b.style.top = y + 'px';
  document.body.appendChild(b); setTimeout(() => b.remove(), 2800);
  if (reduced.matches) return;
  glitter({ left: x - 40, top: y - 40, width: 80, height: 80 }, 16);
  // kleine Kopien steigen mit Glitzer auf
  for (let i = 0; i < 6; i++) {
    const m = document.createElement('div'); m.className = 'emomini';
    m.textContent = i % 2 ? e : EMO_FX[i % EMO_FX.length];
    m.style.left = (x + (Math.random() * 90 - 45)) + 'px'; m.style.top = y + 'px';
    m.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); m.style.animationDelay = (.15 + i * .12) + 's';
    document.body.appendChild(m); setTimeout(() => m.remove(), 2600);
  }
}

// Tab-Titel blinkt, wenn man dran ist und die App im Hintergrund liegt
function flashTitle() {
  if (!document.hidden) return;
  const base = 'Einhorn'; let on = false;
  clearInterval(flashTitle.t);
  flashTitle.t = setInterval(() => { document.title = (on = !on) ? '🦄 Du bist dran!' : base; }, 900);
  const stop = () => { if (!document.hidden) { clearInterval(flashTitle.t); document.title = base; document.removeEventListener('visibilitychange', stop); } };
  document.addEventListener('visibilitychange', stop);
}

function render() {
  const v = view;
  if (!v) return;
  const me = v.players[v.me];
  const myTurn = v.turn === v.me;
  const n = v.players.length;
  // Sel bereinigen
  sel = sel.filter(i => i < me.cards.length);
  backStyle = ((v.round || 1) - 1) % 3;
  if (!['peek', 'turn', 'drawn', 'ability'].includes(v.phase) || (v.phase !== 'peek' && !myTurn)) sel = [];

  let prompt = '', buttons = '';
  let pickOwn = () => false, pickOpp = () => false;
  const turnName = v.players[v.turn].name;

  if (v.phase === 'peek') {
    if (!me.peeked) {
      prompt = `Tippe 2 deiner Karten an, um sie anzusehen (${sel.length}/2). Merk sie dir gut!`;
      pickOwn = () => true;
    } else prompt = 'Warte, bis alle ihre Karten angesehen haben …';
  } else if (v.phase === 'turn') {
    if (myTurn) {
      prompt = (v.caller !== null ? 'Dein letzter Zug! ' : '') + (v.round === 1 ? 'Stapel antippen oder runterwischen – oder die Ablage direkt auf eine deiner Karten ziehen.' : 'Ziehe vom Stapel oder nimm die Ablage.');
      buttons = `<button data-act="drawDeck">Stapel ziehen</button>
        <button class="sec" data-act="takeDiscard" ${v.discardTop === null ? 'disabled' : ''}>Ablage nehmen</button>
        ${v.caller === null ? `<button class="danger" data-act="call">🦄 Einhorn!</button>` : ''}`;
    } else prompt = `${esc(turnName)} ist am Zug${v.caller !== null && v.caller === v.turn ? '' : ''} …`;
  } else if (v.phase === 'drawn') {
    if (myTurn) {
      const fromDeck = v.drawn.from === 'deck';
      const ab = fromDeck ? abilityOf(v.drawn.v) : null;
      prompt = (fromDeck ? `Auf eine deiner Karten ziehen = tauschen, auf die Ablage = abwerfen${ab ? ` (dann ${AB[ab].icon} ${AB[ab].name})` : ''}.` : 'Ziehe die Karte auf eine deiner Karten.')
        + (sel.length > 1 ? ` 👯 ${sel.length} Zwillinge gewählt – jetzt die Karte darauf ziehen.` : v.round === 1 ? ' 👯 Zwillinge? Erst alle gleichen Karten antippen, dann tauschen – alle fliegen raus, du bekommst nur eine Karte zurück.' : '');
      pickOwn = () => true;
      buttons = `<button data-act="exchange" ${sel.length ? '' : 'disabled'}>${sel.length > 1 ? `👯 Zwillinge tauschen (${sel.length})` : 'Tauschen'}</button>
        ${fromDeck ? `<button class="sec" data-act="discardDrawn">Abwerfen${ab ? ` + ${AB[ab].name}` : ''}</button>` : ''}`;
    } else prompt = `${esc(turnName)} hat ${v.drawn.from === 'deck' ? 'vom Stapel gezogen' : 'die Ablage genommen'} …`;
  } else if (v.phase === 'ability') {
    if (myTurn) {
      if (v.ability === 'peek') { prompt = '👁 Peek: Tippe eine deiner Karten an.'; pickOwn = () => true; }
      if (v.ability === 'spy') { prompt = '🔍 Spy: Tippe eine Karte eines Mitspielers an.'; pickOpp = () => true; }
      if (v.ability === 'swap') {
        if (sel.length !== 1) { prompt = '⇄ Swap: Ziehe eine deiner Karten auf eine Karte eines Mitspielers.'; pickOwn = () => true; }
        else { prompt = '⇄ … dann die Karte eines Mitspielers. (Blind, ohne Ansehen)'; pickOwn = () => true; pickOpp = () => true; }
      }
      buttons = `<button class="sec" data-act="skipAbility">Fähigkeit auslassen</button>`;
    } else prompt = `${esc(turnName)} nutzt die Fähigkeit ${AB[v.ability].icon} ${AB[v.ability].name} …`;
  } else if (v.phase === 'roundOver') {
    prompt = 'Runde vorbei – alle Karten aufgedeckt.';
    buttons = `<button class="sec" data-act="showRound">Wertung</button>` + (v.isHost ? `<button data-act="nextRound">Nächste Runde</button>` : '');
  } else if (v.phase === 'gameOver') {
    const ws = v.gameResult.ranking.filter(r => r.winner !== false).map(r => r.name);
    prompt = `🏆 Spielende – ${esc(ws.join(' & '))} ${ws.length > 1 ? 'gewinnen' : 'gewinnt'}!`;
    buttons = `<button class="sec" data-act="showRound">Ergebnis</button>` + (v.isHost ? `<button data-act="newGame">Neues Spiel</button>` : '');
  }

  // ---- Animationen bestimmen (nur Änderungen seit der letzten Sicht) ----
  const pv = prev && prev.code === v.code ? prev : null;
  const newRound = !pv || pv.round !== v.round || (['roundOver', 'gameOver'].includes(pv.phase) && v.phase === 'peek');
  const reveal = pv && !['roundOver', 'gameOver'].includes(pv.phase) && ['roundOver', 'gameOver'].includes(v.phase);
  const oldPos = new Map();
  if (pv) pv.players.forEach((p, pi) => p.cards.forEach((c, ci) => oldPos.set(c.id, pi + ':' + ci)));
  const animCls = (c, pi, ci) => {
    if (newRound) return 'deal';
    if (reveal) return 'revealflip';
    if (pv && oldPos.get(c.id) !== pi + ':' + ci && !(oldPos.get(c.id) || '').startsWith(pi + ':')) return 'pop';
    return '';
  };
  const animDelay = (pi, ci) => newRound ? (ci * n + ((pi - v.turn + n) % n)) * 70 : reveal ? (pi * 4 + ci) * 90 : 0;
  const discAnim = pv && !newRound && (pv.discardCount !== v.discardCount || pv.discardTop !== v.discardTop) ? 'drop' : '';
  const drawnAnim = v.drawn && (!pv || !pv.drawn) ? 'flipin' : '';
  const promptNew = !pv || pv.phase !== v.phase || pv.turn !== v.turn || pv.ability !== v.ability;

  // Gegner im Uhrzeigersinn nach mir
  const opps = [];
  for (let k = 1; k < n; k++) opps.push((v.me + k) % n);
  const oppHTML = opps.map(pi => {
    const p = v.players[pi];
    const cards = p.cards.map((c, ci) => {
      const can = myTurn && pickOpp(c);
      const drop = myTurn && v.phase === 'ability' && v.ability === 'swap' ? ` data-drop="opp" data-pi="${pi}" data-i="${ci}"` : '';
      return cardHTML(c, { cls: (can ? 'pick ' : '') + animCls(c, pi, ci), delay: animDelay(pi, ci), attrs: (can ? `data-opp="${pi}" data-i="${ci}"` : '') + drop + ` data-p="${pi}" data-c="${ci}"` });
    }).join('');
    return `<div data-p="${pi}" class="opp ${v.turn === pi && !['peek', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}">
      <div class="nm"><span><span class="dot ${v.online?.[pi] ? 'on' : ''}"></span>${who(v, pi)} ${v.caller === pi ? '<span class="badge">🦄 Einhorn</span>' : ''}</span><span>${p.total} P</span></div>
      <div class="hand"${p.cards.length > 4 ? ` style="--card-w: calc(var(--ow) * ${(4 / p.cards.length).toFixed(3)})"` : ''}>${cards}</div></div>`;
  }).join('');

  const myCards = me.cards.map((c, i) => {
    const can = pickOwn(c);
    const selectable = can || (myTurn && v.phase === 'turn');
    const cls = (sel.includes(i) ? 'sel ' : '') + (can ? 'pick ' : '') + (sel.includes(i) ? '' : animCls(c, v.me, i));
    const dropOwn = myTurn && (v.phase === 'drawn' || v.phase === 'turn') ? ` data-drop="own" data-i="${i}"` : '';
    const dragOwn = myTurn && v.phase === 'ability' && v.ability === 'swap' ? ` data-drag="own" data-i="${i}"` : '';
    return cardHTML(c, { cls, delay: animDelay(v.me, i), attrs: (selectable ? `data-own="${i}"` : '') + dropOwn + dragOwn + ` data-p="${v.me}" data-c="${i}"`, label: String(i + 1) });
  }).join('');

  const canTurn = myTurn && v.phase === 'turn';
  const deckCard = (v.deckCount || v.discardCount > 1) ? cardHTML({}, { cls: canTurn ? 'pick' : '', attrs: canTurn ? 'data-act="drawDeck" data-drag="deck"' : '' }) : cardHTML(null);
  const discCard = v.discardTop !== null ? cardHTML({ v: v.discardTop, k: v.discardTopK, up: false }, { cls: (myTurn && v.phase === 'turn' ? 'pick ' : '') + discAnim, attrs: canTurn ? 'data-act="takeDiscard" data-drag="discard"' : (myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' ? 'data-drop="discard"' : '') }) : cardHTML(null, { attrs: myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' ? 'data-drop="discard"' : '' });
  const drawn = v.drawn ? `<div class="drawnbox">${cardHTML(v.drawn.v !== undefined ? { v: v.drawn.v, k: v.drawn.k, up: false } : {}, { cls: drawnAnim + (myTurn ? ' grab' : ''), attrs: myTurn && v.phase === 'drawn' ? 'data-drag="drawn"' : '' })}<span>${myTurn ? 'Gezogen' : esc(turnName)}</span></div>` : '';

  // Spy/Swap: Karten der Mitspieler groß in der Mitte zur Auswahl
  const aiming = myTurn && v.phase === 'ability' && (v.ability === 'spy' || (v.ability === 'swap' && sel.length === 1));
  const aimHTML = aiming ? `<div class="aim glass n${opps.length}"><div class="aimt">${v.ability === 'spy' ? '🔍 Welche Karte willst du ansehen?' : `⇄ Mit welcher Karte tauschst du deine Karte ${sel[0] + 1}?`}</div>${opps.map(pi => `<div class="aimrow"><span>${who(v, pi)}</span><div class="hand">${v.players[pi].cards.map((c, ci) => cardHTML(c, { cls: 'pick', attrs: `data-opp="${pi}" data-i="${ci}"` + (v.ability === 'swap' ? ` data-drop="opp" data-pi="${pi}"` : '') })).join('')}</div></div>`).join('')}</div>` : '';
  if (aiming && !(pv && pv.phase === 'ability' && (pv.ability === 'spy' || prevAim))) buzz(15);
  prevAim = aiming;

  // Zug-Anzeige: wer ist dran und welcher Schritt läuft
  const stepNo = { turn: 1, drawn: 2, ability: 3 }[v.phase] || 0;
  const stepsHTML = stepNo ? `<div class="steps"><span class="who">${myTurn ? '✨ Du' : who(v, v.turn)}</span>${['Ziehen', 'Tauschen / Abwerfen', 'Aktion'].map((t, i) => `<b class="${i + 1 === stepNo ? 'on' : i + 1 < stepNo ? 'done' : ''}">${i + 1 < stepNo ? '✓' : i + 1} ${t}</b>`).join('')}</div>` : '';
  snapRects();
  $app.innerHTML = `<div class="table opp${opps.length}${aiming ? ' aiming' : ''}">
    <header class="topbar glass"><button class="sec" data-act="menu" aria-label="Menü">☰</button><span>Raum ${esc(v.code || net.code)} · Runde ${v.round}</span><span class="tr"><span id="st" class="statusline"></span><button class="sec emo" data-act="emo" aria-label="Reaktion senden">😀</button></span></header>
    <div class="emobar glass ${emoOpen ? '' : 'hidden'}">${EMOTES.map((e, i) => `<button data-act="emote" data-e="${i}" aria-label="${e}">${e}</button>`).join('')}</div>
    <section class="opps">${oppHTML}</section>
    <section class="center">
      ${aimHTML}
      <div class="piles">
        <div class="pile deck">${deckCard}<span>Stapel (${v.deckCount})</span></div>
        <div class="pile disc">${discCard}<span>Ablage</span></div>
        ${drawn}
      </div>
      <div class="log">${v.log.slice(-3).reverse().map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="prompt glass ${promptNew ? 'new' : ''} ${myTurn && stepNo ? 'mineturn' : ''}">${stepsHTML}<div class="ptext">${prompt}</div></div>
    </section>
    <section data-p="${v.me}" class="mine glass ${myTurn && !['peek', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}" ${myTurn && v.phase === 'turn' ? 'data-drop="mine"' : ''}>
      <div class="nm"><span>${who(v, v.me)} (du) ${v.caller === v.me ? '<span class="badge">🦄 Einhorn</span>' : ''}</span><span>${me.total} Punkte</span></div>
      <div class="hand"${me.cards.length > 4 ? ` style="--card-w: calc(var(--mw) * ${(4 / me.cards.length).toFixed(3)})"` : ''}>${myCards}</div>
    </section>
    <div class="actions">${buttons}</div>
  </div>`;
  renderStatus();

  // ---- Ereignis-Effekte ----
  if (pv && !newRound) {
    if (pv.caller === null && v.caller !== null) { fxBurst(); fxBanner(`🦄 ${v.players[v.caller].name}: Einhorn!`, 'big'); }
    else if (v.phase === 'turn' && v.turn === v.me && (pv.turn !== v.turn || pv.phase !== 'turn')) {
      // erst die Zauber-Animation des Vorgängers zeigen, dann „Du bist dran“
      const busy = v.fx && v.fx.n !== lastFx && ['spy', 'swap', 'exchange', 'peek'].includes(v.fx.kind) ? 1700 : 0;
      setTimeout(() => fxBanner(v.caller !== null ? 'Dein letzter Zug! ✨' : 'Du bist dran! ✨'), busy); buzz([60, 60, 60]); flashTitle();
    }
    if (pv.phase === 'drawn' && v.phase !== 'drawn' && v.log.at(-1)?.includes('keine Zwillinge')) { document.querySelector('.mine')?.classList.add('shake'); }
  }
  if (pv && newRound && v.phase === 'peek' && pv.round !== v.round) fxBanner(`Runde ${v.round} 🌈`);
  if (v.phase === 'gameOver' && v.gameResult && v.gid) {
    const pr = getProf();
    if (pr.lastGid !== v.gid) {
      pr.lastGid = v.gid; pr.games++;
      if (v.gameResult.ranking.find(r => r.i === v.me)?.winner) pr.wins++;
      saveProf(pr); net?.updateProf?.(pr);
    }
  }
  if (reveal) {
    const rr = v.roundResult;
    const kami = rr?.rows.some(r => r.notes.some(x => x.startsWith('Kamikaze')));
    setTimeout(() => {
      if (kami) { fxBurst(); fxBanner('💥 KAMIKAZE!', 'big'); }
      if (v.phase === 'gameOver') { fxConfetti(110); fxBanner('🏆 Spielende!', 'big'); }
      else if (rr?.rows[v.me]?.winner) { fxConfetti(); fxBanner('Rundensieg! 🦄'); }
    }, 900);
  }
  if (lastFx === null || !pv) lastFx = v.fx?.n ?? 0;
  else if (v.fx && v.fx.n !== lastFx) { lastFx = v.fx.n; if (!newRound) playFx(v.fx, v, pv); }
  if (lastEmote === null || !pv) lastEmote = v.emote?.n ?? 0;
  else if (v.emote && v.emote.n !== lastEmote) { lastEmote = v.emote.n; showEmote(v.emote, v); }
  prev = v;

  if ((v.phase === 'roundOver' || v.phase === 'gameOver') && lastSeqModal !== v.gid + ':' + v.seq) {
    lastSeqModal = v.gid + ':' + v.seq;
    setTimeout(() => { if (view === v || (view && view.seq === v.seq)) showRound(); }, reveal && !reduced.matches ? 3000 : 0);
  }
  if (v.phase !== 'roundOver' && v.phase !== 'gameOver' && modalKind === 'round') closeModal();
}

$app.addEventListener('click', e => {
  if (drag.suppress) { drag.suppress = false; return; }
  const t = e.target.closest('[data-act],[data-own],[data-opp]');
  if (!t || !view) return;
  const v = view;
  if (t.dataset.own !== undefined) {
    const i = +t.dataset.own;
    if (v.phase === 'ability' && v.ability === 'peek') return send({ type: 'peek', i });
    if (v.phase === 'ability' && v.ability === 'swap') { sel = sel[0] === i ? [] : [i]; return render(); }
    if (v.phase === 'peek') {
      if (sel.includes(i)) sel = sel.filter(x => x !== i);
      else if (sel.length < 2) sel.push(i);
      if (sel.length === 2) return send({ type: 'initPeek', idx: sel });
      return render();
    }
    sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i];
    return render();
  }
  if (t.dataset.opp !== undefined) {
    const pi = +t.dataset.opp, i = +t.dataset.i;
    const target = v.players[pi].id;
    if (v.ability === 'spy') return send({ type: 'spy', target, i });
    if (v.ability === 'swap' && sel.length === 1) return send({ type: 'swap', own: sel[0], target, i });
    return;
  }
  const act = t.dataset.act;
  switch (act) {
    case 'initPeek': return send({ type: 'initPeek', idx: sel });
    case 'exchange': return send({ type: 'exchange', idx: sel });
    case 'call':
      return confirmModal('Einhorn rufen?', 'Dein Zug endet sofort. Alle anderen haben noch genau einen Zug.', '🦄 Einhorn!', () => send({ type: 'call' }));
    case 'nextRound': closeModal(); return send({ type: 'nextRound' });
    case 'newGame': closeModal(); sel = []; lastSeqModal = -1; return net.newGame();
    case 'showRound': return showRound();
    case 'menu': return showMenu();
    case 'emo': emoOpen = !emoOpen; document.querySelector('.emobar')?.classList.toggle('hidden', !emoOpen); return;
    case 'emote': emoOpen = false; document.querySelector('.emobar')?.classList.add('hidden'); return net.send({ type: 'emote', e: +t.dataset.e });
    default: return send({ type: act });
  }
});

// ---------- Wischgesten / Ziehen & Ablegen ----------
const drag = { el: null, kind: null, i: null, x0: 0, y0: 0, ghost: null, active: false, suppress: false };
$app.addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-drag]');
  if (!t || !view || e.button > 0) return;
  drag.el = t; drag.kind = t.dataset.drag; drag.i = t.dataset.i !== undefined ? +t.dataset.i : null;
  drag.x0 = e.clientX; drag.y0 = e.clientY; drag.active = false; drag.pid = e.pointerId;
});
window.addEventListener('pointermove', e => {
  if (!drag.el || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (!drag.active && Math.hypot(dx, dy) < 10) return;
  if (!drag.active) {
    drag.active = true;
    const r = drag.el.getBoundingClientRect();
    const g = drag.el.cloneNode(true);
    g.classList.add('ghost'); g.classList.remove('pick', 'deal', 'pop', 'drop', 'flipin');
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:50;pointer-events:none;`;
    document.body.appendChild(g); drag.ghost = g; drag.ox = r.left; drag.oy = r.top;
    drag.el.classList.add('dragging');
    document.body.classList.add('is-dragging', 'drag-' + drag.kind);
  }
  drag.ghost.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-12, Math.min(12, dx / 12))}deg) scale(1.08)`;
  const over = dropAt(e.clientX, e.clientY);
  document.querySelectorAll('.over').forEach(n => n !== over && n.classList.remove('over'));
  if (over) over.classList.add('over');
});
function dropAt(x, y) {
  const n = document.elementFromPoint(x, y);
  return n ? n.closest('[data-drop]') : null;
}
function endDrag(e) {
  if (!drag.el || e.pointerId !== drag.pid) return;
  const wasActive = drag.active;
  const dy = e.clientY - drag.y0;
  const target = wasActive ? dropAt(e.clientX, e.clientY) : null;
  drag.ghost?.remove(); drag.el.classList.remove('dragging');
  document.body.classList.remove('is-dragging', 'drag-deck', 'drag-discard', 'drag-drawn', 'drag-own');
  document.querySelectorAll('.over').forEach(n => n.classList.remove('over'));
  const kind = drag.kind, i = drag.i;
  drag.el = null; drag.ghost = null;
  if (!wasActive || e.type === 'pointercancel') return;
  drag.suppress = true; setTimeout(() => { drag.suppress = false; }, 350);
  const v = view; if (!v) return;
  const tk = target?.dataset.drop, ti = target?.dataset.i !== undefined ? +target.dataset.i : null;
  if (kind === 'deck') {
    if (tk === 'own' || tk === 'mine' || dy > 40) send({ type: 'drawDeck' });
  } else if (kind === 'discard') {
    if (tk === 'own') send({ type: 'takeDiscard', idx: sel.includes(ti) && sel.length > 1 ? sel : [ti] });
    else if (tk === 'mine' || dy > 40) send({ type: 'takeDiscard' });
  } else if (kind === 'drawn') {
    if (tk === 'own') send({ type: 'exchange', idx: sel.includes(ti) && sel.length > 1 ? sel : [ti] });
    else if (tk === 'discard' || (!target && dy < -50)) { if (v.drawn?.from === 'deck') send({ type: 'discardDrawn' }); }
  } else if (kind === 'own') {
    if (tk === 'opp') send({ type: 'swap', own: i, target: v.players[+target.dataset.pi].id, i: ti });
  }
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

// ---------- Modals ----------
function openModal(html, kind = 'x') {
  modalKind = kind;
  $modal.innerHTML = `<div class="mbox">${html}</div>`;
  $modal.classList.remove('hidden');
}
function closeModal() { modalKind = null; $modal.classList.add('hidden'); $modal.innerHTML = ''; }
$modal.addEventListener('click', e => {
  if (e.target === $modal) closeModal();
  const b = e.target.closest('[data-m]');
  if (b) b.dataset.m === 'close' && closeModal();
});

function confirmModal(title, text, ok, fn) {
  openModal(`<h2>${title}</h2><div>${text}</div><div class="row"><button class="sec" data-m="close">Abbrechen</button><button id="mok" class="danger">${ok}</button></div>`);
  document.getElementById('mok').onclick = () => { closeModal(); fn(); };
}

function showReveals() {
  const rs = revealQueue; revealQueue = [];
  if (!rs.length || !view) return;
  const items = rs.map(r => {
    const owner = view.players.find(p => p.id === r.owner);
    const idx = owner ? owner.cards.findIndex(c => c.id === r.cardId) : -1;
    const mine = owner && view.players[view.me].id === owner.id;
    const lbl = mine ? `Deine Karte ${idx + 1}` : `${esc(r.ownerName || owner?.name)}: Karte ${idx + 1}`;
    return `<div class="slot bigcard">${cardHTML({ v: r.v, k: r.ck, up: false })}<span style="font-size:.9rem;color:var(--ink)">${lbl}</span></div>`;
  }).join('');
  openModal(`<h2>Merk dir:</h2><div class="cards">${items}</div><div class="muted">Nur du siehst das. Schließt sich gleich von selbst – oder tippen.</div><div class="timer"></div>`, 'reveal');
  const mb = $modal.querySelector('.mbox'); mb.addEventListener('click', closeModal);
  clearTimeout(showReveals.t); showReveals.t = setTimeout(() => { if (modalKind === 'reveal') closeModal(); }, 4500);
}

function roundTable(v) {
  const rounds = Math.max(0, ...v.players.map(p => p.history.length));
  let body = '';
  const run = v.players.map(() => 0);
  for (let r = 0; r < rounds; r++) {
    body += `<tr><td>R${r + 1}</td>${v.players.map((p, i) => { const sc = p.history[r]; run[i] += sc ?? 0; return `<td>${sc === 0 ? '<b class="zero">0</b>' : sc ?? ''}</td>`; }).join('')}</tr>`;
  }
  return `<table class="score sheet"><tr><th></th>${v.players.map((p, i) => `<th>${avOf(v.profs?.[i])}<br>${esc(p.name)}</th>`).join('')}</tr>${body}<tr class="sum"><td>Σ</td>${v.players.map(p => `<td><b>${p.total}</b></td>`).join('')}</tr></table>`;
}
function seriesTable(v) {
  const se = v.series; if (!se || se.games.length < 2) return '';
  const wins = v.players.map((p, i) => se.games.filter(g => g.res[i]?.win).length);
  const losses = v.players.map((p, i) => se.games.filter(g => g.res[i]?.lose).length);
  const rows = se.games.map((g, n) => `<tr><td>Spiel ${n + 1}</td>${v.players.map((p, i) => { const r = g.res[i]; return `<td>${r ? (r.win ? '👑 ' : r.lose ? '🐌 ' : '') + r.total : '–'}</td>`; }).join('')}</tr>`).join('');
  return `<h3>🌈 Eure Serie (gleiche Runde)</h3><table class="score sheet"><tr><th></th>${v.players.map((p, i) => `<th>${avOf(v.profs?.[i])}<br>${esc(p.name)}</th>`).join('')}</tr>${rows}
    <tr class="sum"><td>Siege</td>${wins.map(w => `<td><b>${w}</b></td>`).join('')}</tr><tr><td>Letzte</td>${losses.map(w => `<td>${w}</td>`).join('')}</tr></table>`;
}
function showRound() {
  const v = view; if (!v || !v.roundResult) return;
  const rr = v.roundResult;
  const go = v.gameResult;
  const actions = `<div class="row"><button class="sec" data-m="close">Tisch ansehen</button>${v.isHost ? (go ? `<button data-act2="newGame">Neues Spiel</button>` : `<button data-act2="nextRound">Nächste Runde</button>`) : ''}</div>`;
  if (go) {
    const winners = go.ranking.filter(r => r.winner), losers = go.ranking.filter(r => r.loser);
    const medal = k => ['🥇', '🥈', '🥉'][k] || `${k + 1}.`;
    let place = 0, lastT = null;
    const list = go.ranking.map((r, k) => { if (r.total !== lastT) { place = k; lastT = r.total; } return `<li class="${r.winner ? 'w' : r.loser ? 'l' : ''}" style="animation-delay:${.25 + k * .18}s"><span class="md">${r.loser ? '🐌' : medal(place)}</span><span class="av">${avOf(v.profs?.[r.i])}</span><span class="nmx">${esc(r.name)}</span><b>${r.total}</b></li>`; }).join('');
    openModal(`<div class="final">
      <div class="crownbig">👑</div>
      <h2>${winners.map(r => `${avOf(v.profs?.[r.i])} ${esc(r.name)}`).join(' & ')} ${winners.length > 1 ? 'gewinnen' : 'gewinnt'}!</h2>
      <div class="muted">mit nur ${winners[0].total} Punkten nach ${Math.max(v.round, ...v.players.map(p => p.history.length))} Runden</div>
      <ol class="podium">${list}</ol>
      ${losers.length ? `<div class="loser">🐌 ${losers.map(r => esc(r.name)).join(' & ')} ${losers.length > 1 ? 'haben' : 'hat'} mit ${losers[0].total} Punkten die meisten und ${losers.length > 1 ? 'verlieren' : 'verliert'}.</div>` : ''}
      <details open><summary>Alle Runden</summary>${roundTable(v)}</details>
      ${seriesTable(v)}
      ${actions}</div>`, 'round');
  } else {
    const rows = rr.rows.map((r, i) => `<tr class="${r.winner ? 'win' : ''}"><td>${r.winner ? '<span class="crown">👑</span> ' : ''}${avOf(v.profs?.[i])} ${esc(r.name)}${rr.caller === i ? ' <span class="badge">🦄 Einhorn</span>' : ''}${r.notes.length ? `<div class="muted">${r.notes.map(esc).join(', ')}</div>` : ''}</td><td>${r.sum}</td><td><b>${r.score}</b></td><td>${r.total}</td></tr>`).join('');
    openModal(`<h2>Runde ${v.round} – Wertung</h2>
      <table class="score"><tr><th>Spieler</th><th>Summe</th><th>Punkte</th><th>Gesamt</th></tr>${rows}</table>
      <div class="muted">Startspieler nächste Runde: ${esc(v.players[rr.nextStart].name)}</div>
      ${actions}`, 'round');
  }
  $modal.querySelector('[data-act2]')?.addEventListener('click', ev => {
    const a = ev.target.dataset.act2; closeModal();
    if (a === 'newGame') { lastSeqModal = -1; net.newGame(); } else send({ type: 'nextRound' });
  });
}

function showScores() {
  const v = view; if (!v) return;
  openModal(`<h2>Punkte</h2>${roundTable(v)}${seriesTable(v)}<button data-m="close">OK</button>`);
}

function showMenu() {
  openModal(`<h2>Menü</h2><button class="sec" id="m-sc">Punkteliste</button><button class="sec" id="m-ru">Spielregeln</button>
    <button class="sec" id="m-sh">Einladungslink teilen</button>
    <button class="danger" id="m-lv">${isHost ? 'Raum schließen' : 'Spiel verlassen'}</button><button data-m="close">Zurück</button>`);
  document.getElementById('m-sc').onclick = showScores;
  document.getElementById('m-ru').onclick = showRules;
  document.getElementById('m-sh').onclick = async () => {
    const link = `${BASE_URL}?r=${net.code}`;
    try { if (navigator.share) await navigator.share({ title: 'Einhorn', url: link }); else { await navigator.clipboard.writeText(link); toast('Link kopiert'); } } catch {}
  };
  document.getElementById('m-lv').onclick = () => { closeModal(); leave(); };
}

function showRules() {
  openModal(`<div class="rules"><h2>Spielregeln 🦄</h2>
  <p><b>Ziel:</b> Am Ende jeder Runde möglichst wenige Punkte in der eigenen Auslage haben. Erreicht jemand 101 oder mehr Punkte, endet das Spiel – die kleinste Gesamtpunktzahl gewinnt (bei Gleichstand alle daran Beteiligten).</p>
  <h3>Karten</h3><ul><li>52 Karten: je zwei 0 und 13, je vier 1–12. Die Zahl ist der Punktwert.</li>
  <li>7–8 <b>👁 Peek</b>: eine eigene Karte geheim ansehen.</li><li>9–10 <b>🔍 Spy</b>: eine Karte eines Mitspielers geheim ansehen.</li>
  <li>11–12 <b>⇄ Swap</b>: eine eigene Karte mit einer Karte eines Mitspielers vertauschen (ohne anzusehen).</li>
  <li>Aktionen gelten nur für Karten vom Nachziehstapel und sind freiwillig.</li></ul>
  <h3>Rundenbeginn</h3><ul><li>Jeder bekommt 4 verdeckte Karten und sieht sich 2 davon an – merken! Danach nur noch per Aktion ansehen; die Reihenfolge bleibt.</li>
  <li>Runde 1 beginnt ein zufälliger Spieler, danach der Gewinner der letzten Runde (bei mehreren: kleinster Gesamtstand, sonst Zufall).</li></ul>
  <h3>Dein Zug – eine von drei Möglichkeiten</h3><ul>
  <li><b>Ablage nehmen:</b> gegen eine eigene Karte (oder Zwillinge) tauschen; die neue Karte liegt verdeckt, die alte kommt offen auf die Ablage. Keine Aktion.</li>
  <li><b>Stapel ziehen:</b> ansehen, dann behalten (gegen Karte/Zwillinge tauschen, neue Karte verdeckt), abwerfen <i>oder</i> abwerfen und die Aktion nutzen.</li>
  <li><b>„Einhorn!“ rufen:</b> Jeder andere ist noch genau einmal dran, dann wird gewertet. Nur einmal pro Runde.</li></ul>
  <h3>👯 Zwillinge (Satz gleicher Karten)</h3><ul><li>2, 3 oder 4 Karten gleichen Werts können gegen eine einzelne Karte getauscht werden – du hast danach weniger Karten. So geht es: Karte ziehen (Stapel oder Ablage), alle gleichen eigenen Karten antippen, dann die Karte darauf ziehen oder „Zwillinge tauschen“ tippen.</li>
  <li>Sind es doch keine Zwillinge, werden die Karten wieder verdeckt und du musst die gezogene Karte <b>zusätzlich</b> verdeckt auf die Hand nehmen – du hast dann eine Karte mehr (z. B. 5 statt 4).</li></ul>
  <h3>Wertung</h3><ul><li>Wer die kleinste Summe hat, gewinnt die Runde und bekommt 0 Punkte. Alle anderen bekommen ihre Summe.</li>
  <li>Hat der Einhorn-Rufer nicht die kleinste Summe: Summe + 5. Gleichstand mit dem Einhorn-Rufer: nur er bekommt 0. Gleichstand ohne ihn: alle Beteiligten 0.</li>
  <li><b>Kamikaze:</b> zwei 12er und beide 13er in der Auslage = 0 Punkte für dich, 50 für alle anderen.</li>
  <li>Genau 100 Punkte → zurück auf 50.</li>
  <li>Ist der Nachziehstapel leer, wird die Ablage (bis auf die oberste Karte) neu gemischt.</li></ul></div>
  <button data-m="close">Schließen</button>`);
}

// ---------- Start ----------
if (!NATIVE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const params = new URLSearchParams(location.search);
const pre = (params.get('r') || '').toUpperCase().slice(0, 5);
home(CODE_RE.test(pre) ? pre : '');
