import { Host, Client, CODE_RE, AVATARS, PETS } from './net.js?v=39';
import { abilityOf, EMOTES } from './engine.js?v=39';
import { initAmbient } from './ambient.js?v=39';
import { initLandscape, setSaver, isSaver } from './landscape.js?v=39';

// In der nativen App (Capacitor) zeigen Einladungslinks auf die Web-Version, damit Freunde ohne App per Browser mitspielen können.
const NATIVE = document.documentElement.dataset.native === '1';
const BASE_URL = NATIVE ? 'https://dz74sm8wyv-ux.github.io/tiefstapler/' : location.origin + location.pathname;
import { cardSVG, cardBackSVG } from './cards.js?v=39';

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
const winsBadge = pr => pr && pr.wins ? ` <span class="wins" title="${+pr.wins | 0} Siege">🏆${+pr.wins | 0}</span>` : '';
// lockiger, weiß-beiger Hund (Lagotto-Romagnolo-Art)
const LAGOTTO = `<svg viewBox="0 0 44 36" aria-hidden="true"><g fill="#f4e8d4" stroke="#d9c39c" stroke-width=".7">
  <circle cx="12" cy="22" r="6"/><circle cx="18" cy="19" r="6"/><circle cx="25" cy="20" r="6"/><circle cx="14" cy="27" r="5"/><circle cx="22" cy="26" r="6"/><circle cx="8" cy="18" r="3.5"/>
  <rect x="10" y="26" width="5" height="9" rx="2.5"/><rect x="22" y="26" width="5" height="9" rx="2.5"/><circle cx="5" cy="15" r="3"/></g>
  <g fill="#ecdcc0" stroke="#d4bb92" stroke-width=".7"><circle cx="31" cy="13" r="7.5"/><circle cx="36" cy="10" r="4.5"/><circle cx="27" cy="8" r="4.5"/><circle cx="33" cy="6" r="4"/></g>
  <g fill="#e2cca8"><circle cx="26" cy="15" r="3.4"/><circle cx="25" cy="19" r="3"/></g>
  <ellipse cx="38" cy="15.5" rx="4.6" ry="3.8" fill="#f7eedf"/><circle cx="41.5" cy="14.5" r="1.8" fill="#4a3528"/>
  <circle cx="33.5" cy="11.5" r="1.4" fill="#3a2a20"/><circle cx="33.9" cy="11.1" r=".45" fill="#fff"/>
  <path d="M38 18 q1.6 2.6 3 0" fill="#ff9ec8"/><g fill="#fbf3e6" opacity=".8"><circle cx="17" cy="17" r="1.6"/><circle cx="23" cy="17" r="1.4"/><circle cx="30" cy="9" r="1.3"/></g></svg>`;
// kleiner Löwe (Begleiter)
const LION = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#f08a5a">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(20 + Math.cos(a) * 12).toFixed(1)}" cy="${(21 + Math.sin(a) * 12).toFixed(1)}" r="6"/>`; }).join('')}<circle cx="20" cy="21" r="13"/></g>
  <circle cx="11" cy="10" r="3.6" fill="#f7c47e"/><circle cx="29" cy="10" r="3.6" fill="#f7c47e"/><circle cx="20" cy="21" r="10.5" fill="#ffdca6"/>
  <ellipse cx="20" cy="26" rx="5.5" ry="4" fill="#fff1dc"/><path d="M18 23.5 L22 23.5 L20 26Z" fill="#e88a9a"/>
  <circle cx="16" cy="19" r="1.7" fill="#4a3220"/><circle cx="24" cy="19" r="1.7" fill="#4a3220"/><circle cx="16.5" cy="18.4" r=".6" fill="#fff"/><circle cx="24.5" cy="18.4" r=".6" fill="#fff"/>
  <ellipse cx="13.5" cy="24" rx="2.2" ry="1.3" fill="#ffb8a8" opacity=".7"/><ellipse cx="26.5" cy="24" rx="2.2" ry="1.3" fill="#ffb8a8" opacity=".7"/></svg>`;
const petIcon = p => p === 'lagotto' ? LAGOTTO : p === 'lion' ? LION : p;
const petOf = pr => { const p = PETS[pr?.pet | 0]; if (!p) return '';
  const t = pr.petName ? ` title="${esc(pr.petName)}"` : '';
  return ` <span class="pet"${t}>${petIcon(p)}${pr.petName ? `<small>${esc(pr.petName)}</small>` : ''}</span>`; };
const mottoOf = pr => pr?.motto ? `<span class="motto">„${esc(pr.motto)}“</span>` : '';
// aufgeräumtes Namensschild: Avatar-Blase (mit Online-Punkt und Begleiter-Plakette), Name, darunter der Spruch
const petBadge = pr => { const p = PETS[pr?.pet | 0]; return p ? `<span class="pbadge" title="${esc(pr.petName || '')}">${petIcon(p)}</span>` : ''; };
const plate = (pr, name, { dot, extra = '', pts, me } = {}) => `<span class="plate${dot === false ? ' off' : ''}">
  <span class="pav">${avOf(pr)}${petBadge(pr)}${dot !== undefined ? `<i class="pdot ${dot ? 'on' : ''}"></i>` : ''}</span>
  <span class="pinfo"><span class="pn"><b>${esc(name)}</b>${me ? '<em>du</em>' : ''}${pr?.wins ? `<span class="wins">🏆${+pr.wins | 0}</span>` : ''}${dot !== undefined ? `<span class="ost ${dot ? 'on' : ''}">${dot ? 'online' : 'offline'}</span>` : ''}${extra}</span>${pr?.motto || pr?.petName ? `<span class="pm">${pr.motto ? esc(pr.motto) : ''}${pr.petName ? `${pr.motto ? ' · ' : ''}mit ${esc(pr.petName)}` : ''}</span>` : ''}</span>
  ${pts !== undefined ? `<span class="ppts">${pts}</span>` : ''}</span>`;
const who = (v, pi) => `<span class="av">${avOf(v.profs?.[pi])}</span>${esc(v.players[pi].name)}${winsBadge(v.profs?.[pi])}${petOf(v.profs?.[pi])}`;
// Voreinstellungen für bestimmte Mitspieler (Namen nur als Prüfsumme gespeichert); jeder kann sie danach ändern
const PRESETS = {
  d5f326d43f9f694a: { pet: 1, petName: 'Flocke', motto: 'Beste Schwiegermutter der Welt', hello: 'Hallo! Flocke ist an deiner Seite 🐶' },
  '57dfea2eca1e244d': { pet: PETS.indexOf('lion'), hello: 'Dein Löwe ist an deiner Seite 🦁' },
  f57e385f1ce2d615: { pet: PETS.indexOf('lion'), hello: 'Dein Löwe ist an deiner Seite 🦁' },
  '9258e73359fa2a87': { av: AVATARS.indexOf('👸'), motto: 'Die beste Einhorn-Gewinnerin aller Zeiten', hello: 'Hallo, Prinzessin! 👸✨' },
};
async function applyPreset(name) {
  try {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('einhorn-gast|' + name.trim().toLowerCase()));
    const h = [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    const pre = PRESETS[h], p = getProf();
    if (!pre || p.preset === h) return false;
    const { hello, ...fields } = pre; Object.assign(p, fields, { preset: h }); saveProf(p); toast(hello); return true;
  } catch { return false; }
}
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
    inner = `<div class="card face ${c.up ? 'up-mark' : ''} ${cls}" ${attrs} aria-label="Karte ${+c.v}"><img class="art" src="${faceURL(+c.v, +c.k || 0)}" alt="${+c.v}" draggable="false"><b class="bignum">${+c.v}</b></div>`;
  }
  return label ? `<div class="slot">${inner}<span>${label}</span></div>` : inner;
}

// ---------- Startseite ----------
function home(prefillCode = '') {
  view = null; lobby = null; net = null; isHost = false; closeModal();
  const name = localStorage.getItem('ts-name') || '';
  const prof = getProf();
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const saved = jget('ts-host'), last = jget('ts-last');
  $app.innerHTML = `<div class="home">
    <div class="logo"><img src="icons/icon-192.png?v=39" alt=""><div><h1>Einhorn</h1><div class="muted">Halte deine Summe tief. 2–5 Spieler.</div></div></div>
    <div class="panel"><label class="muted" for="nm">Dein Profil</label>
      <div class="row prof"><button class="sec avbtn" id="av" aria-label="Avatar wählen">${avOf(prof)}</button><input id="nm" maxlength="16" placeholder="z. B. Flo" value="${esc(name)}" autocomplete="nickname"></div>
      <div class="muted pstat">🏆 ${prof.wins} ${prof.wins === 1 ? 'Sieg' : 'Siege'} · 🎲 ${prof.games} ${prof.games === 1 ? 'Spiel' : 'Spiele'}${petOf(prof)}</div>
      ${prof.motto ? `<div class="pmotto">${mottoOf(prof)}</div>` : ''}
      <button class="sec small" id="pedit">✏️ Avatar, Begleiter und Spruch</button></div>
    <div class="panel"><button id="create">Neuen Raum erstellen</button></div>
    <div class="panel"><label class="muted" for="code">Raumcode</label>
      <div class="row"><input id="code" maxlength="5" placeholder="ABCDE" value="${esc(prefillCode)}" style="text-transform:uppercase;letter-spacing:.2em;font-weight:700"><button id="join" class="sec">Beitreten</button></div></div>
    ${saved && saved.state && saved.hostKey ? `<div class="panel"><div class="muted">Du warst Gastgeber von Raum <b>${esc(saved.code)}</b>.</div><button id="resume" class="sec">Spiel als Gastgeber fortsetzen</button></div>` : ''}
    ${last && !prefillCode && (!saved || saved.code !== last.code) ? `<div class="panel"><button id="rejoin" class="sec">Wieder Raum ${esc(last.code)} beitreten</button></div>` : ''}
    <button id="rules" class="sec">Spielregeln</button>
    ${optButtons()}
    <div class="muted" style="text-align:center">Tipp: Über „Teilen → Zum Home-Bildschirm“ (iPhone) bzw. „App installieren“ (Android) wird Einhorn zur App.</div>
  </div>`;
  const getName = () => {
    const n = document.getElementById('nm').value.trim();
    if (!n) { toast('Bitte gib deinen Namen ein.'); return null; }
    localStorage.setItem('ts-name', n); return n;
  };
  const reHome = () => { const n = document.getElementById('nm')?.value; home(prefillCode); if (n !== undefined) document.getElementById('nm').value = n; };
  const editProf = () => {
    const p = getProf();
    openModal(`<h2>Dein Profil</h2>
      <h3>Avatar</h3><div class="avgrid">${AVATARS.map((a, i) => `<button class="sec ${i === p.av ? 'on' : ''}" data-av="${i}">${a}</button>`).join('')}</div>
      <h3>Begleiter an deiner Seite</h3><div class="avgrid pets">${PETS.map((a, i) => `<button class="sec ${i === (p.pet | 0) ? 'on' : ''}" data-pet="${i}" aria-label="${i ? 'Begleiter ' + i : 'Kein Begleiter'}">${i === 0 ? '–' : petIcon(a)}</button>`).join('')}</div>
      <input id="petn" maxlength="16" placeholder="Name des Begleiters (z. B. Flocke)" value="${esc(p.petName || '')}">
      <h3>Dein Spruch</h3><input id="mot" maxlength="44" placeholder="z. B. Unschlagbar seit 1999" value="${esc(p.motto || '')}">
      <div class="chips">${['Die immer gewinnt', 'Glücksfee 🍀', 'Kartenhai 🦈', 'Einhorn-Flüsterer'].map(t => `<button class="sec chip" data-mot="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <button id="pdone">Fertig</button>`);
    const mark = (sel, val, attr) => $modal.querySelectorAll(sel).forEach(x => x.classList.toggle('on', +x.dataset[attr] === val));
    $modal.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { p.av = +b.dataset.av; mark('[data-av]', p.av, 'av'); });
    $modal.querySelectorAll('[data-pet]').forEach(b => b.onclick = () => { p.pet = +b.dataset.pet; mark('[data-pet]', p.pet, 'pet'); });
    $modal.querySelectorAll('[data-mot]').forEach(b => b.onclick = () => { document.getElementById('mot').value = b.dataset.mot; });
    document.getElementById('pdone').onclick = () => {
      p.petName = document.getElementById('petn').value.trim().slice(0, 16); p.motto = document.getElementById('mot').value.trim().slice(0, 44);
      saveProf(p); closeModal(); reHome();
    };
  };
  document.getElementById('av').onclick = editProf;
  document.getElementById('pedit').onclick = editProf;
  // bekannte Namen bekommen ihre Voreinstellung schon beim Eintippen
  let presetT = 0;
  document.getElementById('nm').addEventListener('input', e => { clearTimeout(presetT); presetT = setTimeout(() => showPreset(e.target.value), 350); });
  const showPreset = async val => {
    if (!(await applyPreset(val))) return;
    // nur die Profilanzeige auffrischen (kein Neuaufbau, damit ein gleichzeitiger Tipp auf „Beitreten“ nicht verloren geht)
    const p = getProf(), av = document.getElementById('av'); if (av) av.textContent = avOf(p);
    const st = document.querySelector('.pstat'); if (st) st.innerHTML = `🏆 ${p.wins} ${p.wins === 1 ? 'Sieg' : 'Siege'} · 🎲 ${p.games} ${p.games === 1 ? 'Spiel' : 'Spiele'}${petOf(p)}`;
    document.querySelector('.pmotto')?.remove(); if (p.motto) st?.insertAdjacentHTML('afterend', `<div class="pmotto">${mottoOf(p)}</div>`);
  };
  document.getElementById('create').onclick = async () => { const n = getName(); if (!n) return; await applyPreset(n); startHost({ name: n, prof: getProf() }); };
  document.getElementById('join').onclick = async () => {
    const n = getName(); if (!n) return; await applyPreset(n);
    const code = document.getElementById('code').value.trim().toUpperCase();
    if (!CODE_RE.test(code)) return toast('Ungültiger Code: 5 Zeichen, nur Buchstaben und Ziffern 2–9 (ohne I, L, O).');
    startClient(code, n);
  };
  document.getElementById('resume')?.addEventListener('click', () => startHost({ resume: saved, prof: getProf() }));
  document.getElementById('rejoin')?.addEventListener('click', () => { const n = getName(); if (n) startClient(last.code, n); });
  document.getElementById('rules').onclick = showRules;
  bindOpts(() => { const nm = document.getElementById('nm').value, cd = document.getElementById('code').value; home(prefillCode); document.getElementById('nm').value = nm; document.getElementById('code').value = cd; });
}

const handlers = {
  onStatus: s => { status = s; renderStatus(); },
  onLobby: l => { if (!net) return; lobby = l; if (!l.started) renderLobby(); },
  onView: v => { if (!net) return; view = v; render(); },
  onReveal: r => { revealQueue.push(r); clearTimeout(revealTimer); revealTimer = setTimeout(showReveals, 80); },
  onError: e => toast(e),
  onFatal: e => { toast(e, 4000); localStorage.removeItem('ts-last'); home(); },
  // Gastgeber hat eine neuere Version: Seite neu laden (Netzwerk zuerst, also kommt sicher die aktuelle) und automatisch wieder beitreten
  onOutdated: (ver, code) => {
    net = null; home();
    openModal(`<h2>✨ Neue Version</h2><div>Der Gastgeber spielt mit einer neueren Version von Einhorn. Damit du alle Animationen und Aktionskarten hast, lade kurz neu.</div>
      <div class="row"><button id="mok">↻ Jetzt neu laden</button></div>`);
    document.getElementById('mok').onclick = () => reloadFresh(code);
  },
  onHostOld: () => toast('Der Gastgeber hat eine ältere Version – bitte beim Gastgeber die Seite neu laden.', 6000),
};

async function reloadFresh(code) {
  try { const r = await navigator.serviceWorker?.getRegistration(); await Promise.race([r?.update(), new Promise(res => setTimeout(res, 2500))]); } catch {}
  location.replace(location.pathname + (code ? '?r=' + code : '') + location.hash);
}

function startHost(opts) {
  isHost = true;
  net = new Host(handlers, opts);
  history.replaceState(null, '', location.pathname);
  renderLobby();
}
function startClient(code, name) {
  isHost = false;
  localStorage.setItem('ts-last', JSON.stringify({ code }));
  net = new Client(handlers, { code, name, prof: getProf(), fp: code === pre ? preFp : null });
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
  const link = `${BASE_URL}?r=${code}${net?.fp ? '#h=' + net.fp : ''}`;
  $app.innerHTML = `<div class="home">
    <h2>Raum</h2>
    <div class="panel"><div class="code">${esc(code)}</div>
      <div class="muted" style="text-align:center">Code an deine Freunde schicken – oder den Link teilen.</div>
      <button id="share" class="sec">Einladungslink teilen</button></div>
    <div class="panel"><div class="muted">Spieler (${players.length}/5)</div>
      <ul class="plist">${players.map(p => `<li>${plate(p.prof, p.name, { dot: !!p.online, extra: p.token === 'host' ? '<span class="host">Gastgeber</span>' : '' })}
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
  if (el instanceof Element && !el.isConnected) return;
  const r = rectOf(el);
  if (!r || reduced.matches) return;
  if (el instanceof Element) { el.classList.remove('zap'); void el.offsetWidth; el.classList.add('zap'); setTimeout(() => el.classList.remove('zap'), 1600); }
  const c = ctr(r);
  n = Math.ceil(n * .6);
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
  // nach einem Neuzeichnen dieselbe Karte im neuen DOM wiederfinden
  const p = el.dataset.p, c = el.dataset.c, sel2 = el.closest('.pile.disc') ? '.pile.disc .card' : el.closest('.drawnbox') ? '.drawnbox .card' : null;
  const find = () => el.isConnected ? el : p !== undefined ? $card(p, c) : sel2 ? document.querySelector(sel2) : null;
  el.style.opacity = '0';
  setTimeout(() => { el.style.opacity = ''; const n = find(); if (n) { n.style.opacity = ''; impact(n); } }, ms);
}
// Aufprall: Karte knallt auf ihren Platz, Druckwelle, Feenstaub wirbelt hoch, Nachbarkarten wackeln wie eine Welle
function impact(el) {
  if (!(el instanceof Element) || !el.isConnected || reduced.matches) return;
  el.classList.remove('land'); void el.offsetWidth; el.classList.add('land'); setTimeout(() => el.classList.remove('land'), 700);
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, by = r.top + r.height * .85;
  const ring = document.createElement('div'); ring.className = 'shock';
  ring.style.left = cx + 'px'; ring.style.top = (r.top + r.height / 2) + 'px'; ring.style.width = ring.style.height = r.width * 1.1 + 'px';
  $fx.appendChild(ring); setTimeout(() => ring.remove(), 800);
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('div'); d.className = 'dust';
    const side = i % 2 ? 1 : -1, sp = .3 + Math.random();
    d.style.left = (cx + side * Math.random() * r.width * .3) + 'px'; d.style.top = by + 'px';
    const c = RAINBOW[i % RAINBOW.length]; d.style.setProperty('--c', c);
    d.style.setProperty('--dx', side * (20 + sp * r.width * .9) + 'px'); d.style.setProperty('--dy', -(10 + Math.random() * r.height * .7) + 'px');
    d.style.setProperty('--s', (4 + Math.random() * 7) + 'px'); d.style.animationDelay = Math.random() * .08 + 's';
    $fx.appendChild(d); setTimeout(() => d.remove(), 1200);
  }
  const hand = el.closest('.hand, .piles');
  if (hand) {
    const cards = [...hand.querySelectorAll('.card')], i0 = cards.indexOf(el);
    cards.forEach((c, i) => { if (c === el) return; const k = Math.abs(i - i0);
      c.style.setProperty('--wd', (k * 70) + 'ms'); c.style.setProperty('--wa', Math.max(1, 5 - k * 1.5) + 'px');
      c.classList.remove('wave'); void c.offsetWidth; c.classList.add('wave'); setTimeout(() => c.classList.remove('wave'), 900 + k * 70); });
  }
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
    }, 110);
    setTimeout(() => { clearInterval(trail); g.remove(); glitter(to, 10); }, ms);
  }, delay);
}
// Karte anheben und leuchten lassen (wird gerade angesehen / getauscht)
function liftCard(el, ms = 1700, cls = 'lifted') {
  if (!(el instanceof Element) || !el.isConnected || reduced.matches) return;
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
    { duration: 1700, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  setTimeout(() => glitter(c, 10), 500);
  setTimeout(() => d.remove(), 1700);
}

// ---------- Regenbogenbrücke: Karte oder Symbol schwebt magisch darüber ----------
const RAINBOW = ['#ff6b8b', '#ffa05e', '#ffd84d', '#7fdc8a', '#5ec8f2', '#8b8bff', '#c77dff'];
let rbId = 0;
function rainbowBridge(from, to, ms = 2600) {
  const a = rectOf(from), b = rectOf(to);
  if (!a || !b || reduced.matches) return null;
  const A = ctr(a), B = ctr(b);
  const dist = Math.hypot(B.x - A.x, B.y - A.y);
  const h = Math.min(innerHeight * .28, 50 + dist * .45);
  const mx = (A.x + B.x) / 2, my = Math.min(A.y, B.y) - h;
  const d = `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`;
  const id = 'rb' + (++rbId);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'rainbow'); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
  const bands = RAINBOW.map((c, i) => `<path d="${d}" pathLength="1" stroke="${c}" stroke-width="${(RAINBOW.length - i) * 4.2}" />`).join('');
  svg.innerHTML = `<defs><filter id="${id}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g class="bands" filter="url(#${id}g)" fill="none" stroke-linecap="round">${bands}<path d="${d}" pathLength="1" stroke="#fff" stroke-width="2.5" opacity=".9"/></g>`;
  svg.style.animationDuration = ms + 'ms';
  $fx.appendChild(svg);
  const path = svg.querySelector('path');
  const len = path.getTotalLength();
  // Wolken-Puffs an beiden Enden und Feenstaub entlang des Bogens
  for (const P of [A, B]) { const c = document.createElement('div'); c.className = 'puff'; c.style.left = P.x + 'px'; c.style.top = P.y + 'px'; c.style.animationDuration = ms + 'ms'; $fx.appendChild(c); setTimeout(() => c.remove(), ms); }
  const dust = setInterval(() => {
    const pt = path.getPointAtLength(Math.random() * len);
    fairy(pt.x + (Math.random() * 30 - 15), pt.y + (Math.random() * 30 - 15));
  }, 110);
  setTimeout(() => { clearInterval(dust); svg.remove(); }, ms);
  return { at: t => path.getPointAtLength(Math.max(0, Math.min(1, t)) * len), len };
}
// einzelnes Feenstaub-Körnchen
function fairy(x, y, big = false) {
  const s = document.createElement('div'); s.className = 'fairy' + (big ? ' big' : '');
  s.textContent = Math.random() < .35 ? ['✦', '✧', '⋆', '✨'][Math.random() * 4 | 0] : '';
  s.style.left = x + 'px'; s.style.top = y + 'px';
  const c = RAINBOW[Math.random() * RAINBOW.length | 0];
  s.style.color = c; s.style.setProperty('--c', c);
  s.style.setProperty('--dx', (Math.random() * 40 - 20) + 'px'); s.style.setProperty('--dy', (Math.random() * 40 + 10) + 'px');
  $fx.appendChild(s); setTimeout(() => s.remove(), 1300);
}
// Karte (oder Symbol) schwebt entlang der Brücke; reverse = von B nach A
function floatAlong(br, html, { start = 500, ms = 1500, reverse = false, to = null, cls = '', w = 64 } = {}) {
  if (!br) return;
  if (to) hideUntil(to, start + ms);
  setTimeout(() => {
    const g = document.createElement('div'); g.className = 'floater ' + cls; g.innerHTML = html; g.style.width = w + 'px';
    $fx.appendChild(g);
    const t0 = performance.now();
    const step = now => {
      let t = (now - t0) / ms; if (t > 1) t = 1;
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = br.at(reverse ? 1 - e : e);
      const bob = Math.sin(t * Math.PI * 3) * 6, sc = 1 + Math.sin(t * Math.PI) * .35, rot = Math.sin(t * Math.PI * 2) * 10;
      g.style.transform = `translate(${p.x}px, ${p.y + bob}px) translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`;
      if (Math.random() < .22) fairy(p.x + (Math.random() * 24 - 12), p.y + (Math.random() * 24 - 12), true);
      if (t < 1) requestAnimationFrame(step); else { g.remove(); if (to) glitter(to, 12); }
    };
    requestAnimationFrame(step);
  }, start);
}

let spotUntil = 0;
function playFx(f, v, pv) {
  // Bridge-Effekte erst, wenn das Rampenlicht fertig ist – nichts soll sich überschneiden
  const wait = ['peek', 'spy', 'swap'].includes(f.kind) ? Math.max(0, spotUntil - performance.now()) : 0;
  if (wait > 30) { setTimeout(() => playFx2(f, v, pv), wait); return; }
  playFx2(f, v, pv);
}
function playFx2(f, v, pv) {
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
      if (!mine) { spotUntil = performance.now() + 650 + 1700; setTimeout(() => spotlight(disc, v.discardTop, v.discardTopK, v.ability, t), 650); }
    }
  } else if (f.kind === 'useDiscard') {
    glitter(disc, 12);
    if (!mine && v.phase === 'ability') { spotUntil = performance.now() + 1700; spotlight(disc, v.discardTop, v.discardTopK, v.ability, `${P.name} nutzt die Karte von der Ablage`); }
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
    const br = rainbowBridge(disc, c, 2600);
    floatAlong(br, '<span>👁</span>', { start: 450, ms: 1300, cls: 'orb' });
    setTimeout(() => { liftCard(c, 1600, 'peeking'); glitter(c, 16); }, 1750);
  } else if (f.kind === 'spy') {
    const tc = $card(f.tp, f.ti);
    const br = rainbowBridge(disc, tc, 2600);
    floatAlong(br, '<span>🔍</span>', { start: 450, ms: 1300, cls: 'orb' });
    setTimeout(() => { liftCard(tc, 1600, 'peeking'); glitter(tc, 16); }, 1750);
    if (!mine && f.tp === v.me) fxBanner(`🔍 ${P.name} schaut sich deine Karte ${f.ti + 1} an`, 'soft');
  } else if (f.kind === 'swap') {
    const a = $card(f.p, f.own), b = $card(f.tp, f.ti);
    const ra = old(`c${f.p}:${f.own}`) || rectOf(a), rb2 = old(`c${f.tp}:${f.ti}`) || rectOf(b);
    const br = rainbowBridge(ra, rb2, 3000);
    const w = Math.min(ra?.width || 60, 80);
    floatAlong(br, backImg(), { start: 500, ms: 1700, to: b, w, cls: 'cardfloat' });
    floatAlong(br, backImg(), { start: 500, ms: 1700, reverse: true, to: a, w, cls: 'cardfloat' });
    if (!mine && f.tp === v.me) fxBanner(`⇄ ${P.name} tauscht mit deiner Karte ${f.ti + 1}`, 'soft');
  }
}
const EMO_FX = ['✨', '💖', '⭐', '🌈', '💫'];
// Große Ansage für alle, wenn jemand Einhorn ruft
function callShow(v) {
  buzz([80, 60, 80, 60, 160]);
  const me = v.caller === v.me;
  const d = document.createElement('div'); d.className = 'callfx';
  d.innerHTML = `<svg class="bigbow" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax meet">${RAINBOW.map((c, i) => `<path d="M${20 + i * 12} 220 A ${180 - i * 12} ${180 - i * 12} 0 0 1 ${380 - i * 12} 220" stroke="${c}" stroke-width="12" fill="none" pathLength="1"/>`).join('')}</svg>
    <div class="cuni">🦄</div><div class="cwow">${me ? 'Du rufst' : 'WOW! ' + esc(v.players[v.caller].name) + ' ruft'}</div><div class="cname">EINHORN!</div>
    <div class="csub">Jetzt hat ${me ? 'jeder andere' : 'jeder'} nur noch einen Zug ✨</div>`;
  $fx.appendChild(d); setTimeout(() => d.remove(), 3800);
  fxBurst(); fxConfetti(90);
  if (!reduced.matches) for (let i = 0; i < 25; i++) setTimeout(() => fairy(innerWidth * (.15 + Math.random() * .7), innerHeight * (.25 + Math.random() * .4), true), i * 40);
}
function showEmote(em, v) {
  const seat = $seat(em.p); if (!seat) return;
  const r = seat.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 60);
  const e = EMOTES[em.e] || '';
  const b = document.createElement('div'); b.className = 'emote';
  // je nach Gefühl eine eigene Bewegung: entsetzt zittert, Liebe pocht mit Herzchen, Freude hüpft mit Konfetti
  const mood = em.e >= 10 && em.e <= 15 ? 'shock' : em.e >= 16 && em.e <= 21 || em.e === 2 ? 'love' : em.e >= 22 && em.e <= 27 || em.e === 0 ? 'joy' : '';
  if (mood) b.classList.add(mood);
  b.innerHTML = `<i class="halo"></i><span>${e}</span><small>${esc(v.players[em.p]?.name || '')}</small>`;
  b.style.left = x + 'px'; b.style.top = y + 'px';
  document.body.appendChild(b); setTimeout(() => b.remove(), 2800);
  if (reduced.matches) return;
  glitter({ left: x - 40, top: y - 40, width: 80, height: 80 }, 16);
  // kleine Kopien steigen mit Glitzer auf
  for (let i = 0; i < 6; i++) {
    const m = document.createElement('div'); m.className = 'emomini';
    m.textContent = i % 2 ? e : (mood === 'love' ? ['💗', '💕', '💖'] : mood === 'joy' ? ['🎊', '✨', '🎉'] : mood === 'shock' ? ['❗', '💦', '⚡'] : EMO_FX)[i % 3];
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

let renderHeld = false, renderPending = false;
// Alles muss auf einen Bildschirm passen: wird es zu eng (kleines Handy, lange Namen, große Schrift), Karten stufenweise verkleinern
function fitTable() {
  const t = $app.querySelector('.table'), c = t?.querySelector('.center'); if (!c) return;
  const ok = () => c.scrollHeight <= c.clientHeight + 2 && t.scrollWidth <= t.clientWidth + 2
    && [...t.querySelectorAll('.hand')].every(h => h.scrollWidth <= h.clientWidth + 2);
  const set = k => t.style.setProperty('--fit', k.toFixed(3));
  // so groß wie möglich (füllt iPad und Mac aus), aber nie so groß, dass sich etwas überlappt
  let lo = .4, hi = innerWidth > 700 ? 2.2 : 1.35;
  set(hi); if (ok()) return;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; set(m); if (ok()) lo = m; else hi = m; }
  set(lo);
}
addEventListener('resize', () => fitTable());
function render() { renderInner(); fitTable(); }
function renderInner() {
  if (renderHeld) { renderPending = true; return; } // während Wischen/Ziehen nicht neu zeichnen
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
      if (v.discardUsable) { const ab = abilityOf(v.discardTop); prompt += ` Oder tippe die ${AB[ab].icon} ${AB[ab].name}-Karte auf der Ablage an und nutze ihre Aktion.`; }
      const dab = v.discardUsable ? abilityOf(v.discardTop) : null;
      buttons = `${dab ? `<button class="abil" data-act="useDiscard">${AB[dab].icon} ${AB[dab].name} von der Ablage nutzen</button>` : ''}<button data-act="drawDeck">Stapel ziehen</button>
        <button class="sec" data-act="takeDiscard" ${v.discardTop === null ? 'disabled' : ''}>Ablage nehmen</button>
        ${v.caller === null ? `<div class="slide" data-slide="call" role="slider" aria-label="Zum Einhorn-Rufen nach rechts wischen"><span class="slt">Wischen für Einhorn ›››</span><span class="knob">🦄</span></div>` : ''}`;
    } else prompt = `${esc(turnName)} ist am Zug${v.caller !== null && v.caller === v.turn ? '' : ''} …`;
  } else if (v.phase === 'drawn') {
    if (myTurn) {
      const fromDeck = v.drawn.from === 'deck';
      const ab = fromDeck ? abilityOf(v.drawn.v) : null;
      prompt = (fromDeck ? (ab ? `${AB[ab].icon} ${AB[ab].name}-Karte! Antippen = Aktion nutzen · auf eine deiner Karten ziehen = behalten.` : 'Auf eine deiner Karten ziehen = tauschen, auf die Ablage = abwerfen.') : 'Ziehe die Karte auf eine deiner Karten.')
        + (sel.length > 1 ? ` 👯 ${sel.length} Zwillinge gewählt – jetzt die Karte darauf ziehen.` : v.round === 1 ? ' 👯 Tipp: gleiche Karten vorher antippen = Zwillinge.' : '');
      pickOwn = () => true;
      buttons = `${sel.length ? `<button data-act="exchange">${sel.length > 1 ? `👯 Zwillinge tauschen (${sel.length})` : `Mit Karte ${sel[0] + 1} tauschen`}</button>` : ''}
        ${fromDeck ? (ab ? `<button class="abil" data-act="discardDrawn">${AB[ab].icon} ${AB[ab].name} nutzen</button>` : `<button class="sec" data-act="discardDrawn">Abwerfen</button>`) : ''}`;
    } else prompt = `${esc(turnName)} hat ${v.drawn.from === 'deck' ? 'vom Stapel gezogen' : 'die Ablage genommen'} …`;
  } else if (v.phase === 'ability') {
    if (myTurn) {
      if (v.ability === 'peek') { prompt = '👁 Peek: Tippe eine deiner Karten an.'; pickOwn = () => true; }
      if (v.ability === 'spy') { prompt = '🔍 Spy: Tippe eine Karte eines Mitspielers an.'; pickOpp = () => true; }
      if (v.ability === 'swap') {
        if (sel.length !== 1) { prompt = '⇄ Swap: Ziehe eine deiner Karten auf eine Karte eines Mitspielers.'; pickOwn = () => true; }
        else { prompt = '⇄ … dann die Karte eines Mitspielers. (Blind, ohne Ansehen)'; pickOwn = () => true; pickOpp = () => true; }
      }
      buttons = `<button class="sec" data-act="skipAbility">Überspringen</button>`;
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

  // Übersprungen: wer zurück ist, kann sich mit einem Tipp wieder einreihen
  if (me.away && ['peek', 'turn', 'drawn', 'ability'].includes(v.phase)) {
    prompt = 'Du wirst gerade übersprungen, weil du weg warst. Deine Karten bleiben liegen.';
    buttons = `<button data-act="back">👋 Wieder mitspielen</button>`;
    pickOwn = () => false; pickOpp = () => false;
  }
  const live = ['peek', 'turn', 'drawn', 'ability'].includes(v.phase);
  const awayTag = pi => v.players[pi].away ? '<span class="badge away" title="übersprungen">💤 weg</span>'
    : (v.isHost && live && !v.online?.[pi] ? ` <button class="skipbtn" data-skip="${pi}" aria-label="${esc(v.players[pi].name)} überspringen">⏭ Überspringen</button>` : '');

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
    return `<div data-p="${pi}" class="opp ${v.turn === pi && !['peek', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}${p.away ? ' away' : ''}">
      <div class="nm">${plate(v.profs?.[pi], p.name, { dot: !!v.online?.[pi], extra: (v.caller === pi ? '<span class="badge">🦄</span>' : '') + awayTag(pi), pts: `${p.total} P` })}</div>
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
  // Hausregel: unbenutzte Aktionskarte auf der Ablage antippen = Aktion nutzen (ziehen auf die Hand = normal nehmen)
  const discAb = v.discardUsable && v.discardTop !== null ? abilityOf(v.discardTop) : null;
  const discCard = v.discardTop !== null ? cardHTML({ v: v.discardTop, k: v.discardTopK, up: false }, { cls: (myTurn && v.phase === 'turn' ? 'pick ' : '') + discAnim, attrs: canTurn ? `data-act="${discAb ? 'useDiscard' : 'takeDiscard'}" data-drag="discard"` : (myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' ? 'data-drop="discard"' : '') }) : cardHTML(null, { attrs: myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' ? 'data-drop="discard"' : '' });
  // Gezogene Aktionskarte: einfach antippen (oder auf die Ablage ziehen), um sie abzuwerfen und die Aktion zu nutzen
  const drawnAb = myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' && v.drawn.v !== undefined ? abilityOf(v.drawn.v) : null;
  const drawn = v.drawn ? `<div class="drawnbox${drawnAb ? ' useable' : ''}">${cardHTML(v.drawn.v !== undefined ? { v: v.drawn.v, k: v.drawn.k, up: false } : {}, { cls: drawnAnim + (myTurn ? ' grab' : ''), attrs: (myTurn && v.phase === 'drawn' ? 'data-drag="drawn"' : '') + (drawnAb && !sel.length ? ' data-act="discardDrawn"' : '') })}<span>${drawnAb ? `Tippen: ${AB[drawnAb].icon} ${AB[drawnAb].name}` : myTurn ? 'Gezogen' : esc(turnName)}</span></div>` : '';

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
      ${v.caller !== null && !['roundOver', 'gameOver'].includes(v.phase) ? `<div class="lastround">🦄 ${esc(v.players[v.caller].name)} hat Einhorn gerufen · noch ${v.finalLeft ?? '?'} ${v.finalLeft === 1 ? 'Zug' : 'Züge'}</div>` : ''}
      <div class="piles">
        <div class="pile deck">${deckCard}<span>Stapel</span></div>
        <div class="pile disc${discAb ? ' useable' : ''}">${discCard}<span>${discAb ? (canTurn ? `Tippen: ${AB[discAb].icon} ${AB[discAb].name}` : `${AB[discAb].icon} noch nutzbar`) : 'Ablage'}</span></div>
        ${drawn}
      </div>
      <div class="log">${v.log.slice(-1).reverse().map(l => `<div>${esc(l)}</div>`).join('')}</div>
      <div class="prompt glass ${promptNew ? 'new' : ''} ${myTurn && stepNo ? 'mineturn' : ''}">${stepsHTML}<div class="ptext">${prompt}</div></div>
    </section>
    <section data-p="${v.me}" class="mine glass ${myTurn && !['peek', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}" ${myTurn && v.phase === 'turn' ? 'data-drop="mine"' : ''}>
      <div class="nm">${plate(v.profs?.[v.me], me.name, { me: true, extra: v.caller === v.me ? '<span class="badge">🦄 Einhorn</span>' : '', pts: `${me.total} P` })}</div>
      <div class="hand"${me.cards.length > 4 ? ` style="--card-w: calc(var(--mw) * ${(4 / me.cards.length).toFixed(3)})"` : ''}>${myCards}</div>
    </section>
    <div class="actions">${buttons}</div>
  </div>`;
  renderStatus();

  // ---- Ereignis-Effekte ----
  if (pv && !newRound) {
    if (pv.caller === null && v.caller !== null) callShow(v);
    else if (v.phase === 'turn' && v.turn === v.me && (pv.turn !== v.turn || pv.phase !== 'turn')) {
      // erst die Zauber-Animation des Vorgängers zeigen, dann „Du bist dran“
      const busy = v.fx && v.fx.n !== lastFx ? (({ spy: 2600, swap: 2700, peek: 2600, exchange: 1700 })[v.fx.kind] || 0) : 0;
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
  const t = e.target.closest('[data-act],[data-own],[data-opp],[data-skip]');
  if (!t || !view) return;
  const v = view;
  if (t.dataset.skip !== undefined) {
    const P = v.players[+t.dataset.skip]; if (!P) return;
    return confirmModal('Spieler überspringen?', `${esc(P.name)} ist nicht verbunden. Bis ${esc(P.name)} zurückkommt, geht der Zug an ${esc(P.name)} vorbei. Die Karten bleiben liegen und werden am Rundenende mitgezählt, gewinnen kann ${esc(P.name)} die Runde aber nicht.`, 'Überspringen', () => send({ type: 'skipPlayer', target: P.id }));
  }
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
      return callConfirm();
    case 'nextRound': closeModal(); return send({ type: 'nextRound' });
    case 'newGame': closeModal(); sel = []; lastSeqModal = -1; return net.newGame();
    case 'showRound': return showRound();
    case 'menu': return showMenu();
    case 'emo': emoOpen = !emoOpen; document.querySelector('.emobar')?.classList.toggle('hidden', !emoOpen); return;
    case 'emote': emoOpen = false; document.querySelector('.emobar')?.classList.add('hidden'); return net.send({ type: 'emote', e: +t.dataset.e });
    default: return send({ type: act });
  }
});

// ---------- Wischregler „Einhorn“ (wie Entsperren) ----------
$app.addEventListener('pointerdown', e => {
  const sl = e.target.closest('[data-slide]'); if (!sl || e.button > 0) return;
  const knob = sl.querySelector('.knob'), max = sl.clientWidth - knob.offsetWidth - 8;
  const x0 = e.clientX; let x = 0, id = e.pointerId;
  sl.setPointerCapture?.(id); sl.classList.add('active'); e.preventDefault(); renderHeld = true;
  const move = ev => { if (ev.pointerId !== id) return; x = Math.max(0, Math.min(max, ev.clientX - x0));
    knob.style.transform = `translateX(${x}px) rotate(${x / max * 360}deg)`; sl.style.setProperty('--p', (x / max).toFixed(3));
    if (Math.random() < .5) { const r = knob.getBoundingClientRect(); fairy(r.left + r.width / 2, r.top + r.height / 2, true); } };
  const up = ev => { if (ev.pointerId !== id) return;
    sl.removeEventListener('pointermove', move); sl.removeEventListener('pointerup', up); sl.removeEventListener('pointercancel', up);
    sl.classList.remove('active'); releaseRender();
    if (x >= max * .88) { knob.style.transform = `translateX(${max}px)`; buzz(30); glitter(knob, 18); setTimeout(callConfirm, 250); setTimeout(() => { knob.style.transform = ''; sl.style.setProperty('--p', 0); }, 600); }
    else { knob.style.transition = 'transform .35s cubic-bezier(.2,1.5,.4,1)'; knob.style.transform = ''; sl.style.setProperty('--p', 0); setTimeout(() => knob.style.transition = '', 400); } };
  sl.addEventListener('pointermove', move); sl.addEventListener('pointerup', up); sl.addEventListener('pointercancel', up);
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
    drag.active = true; renderHeld = true; buzz(8); // kleiner Haptik-Stups beim Greifen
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
function releaseRender() { renderHeld = false; if (renderPending) { renderPending = false; setTimeout(render, 0); } }
function endDrag(e) {
  if (!drag.el || e.pointerId !== drag.pid) return;
  if (drag.active) setTimeout(releaseRender, 0);
  const wasActive = drag.active;
  const dy = e.clientY - drag.y0;
  const target = wasActive ? dropAt(e.clientX, e.clientY) : null;
  // Karte rastet magnetisch am Ziel ein oder gleitet zurück an ihren Platz
  const gh = drag.ghost;
  if (gh) {
    const to = (target || drag.el).getBoundingClientRect(), from = gh.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy2 = to.top + to.height / 2 - (from.top + from.height / 2);
    const cur = gh.style.transform || '';
    const a = gh.animate([{ transform: cur }, { transform: `${cur} translate(${dx}px, ${dy2}px) scale(${target ? .92 : 1})`, opacity: target ? .4 : .6 }], { duration: target ? 140 : 220, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    a.onfinish = () => gh.remove(); setTimeout(() => gh.remove(), 400);
  }
  drag.el.classList.remove('dragging');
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

function callConfirm() {
  openModal(`<div class="callq"><div class="cu">🦄</div><h2>Wirklich Einhorn rufen?</h2><div>Du glaubst, du hast die kleinste Summe. Dein Zug endet sofort und <b>alle anderen haben nur noch einen Zug</b>.</div>
    <div class="muted">Hast du nicht die kleinste Summe, bekommst du 5 Strafpunkte.</div></div>
    <div class="row"><button class="sec" data-m="close">Abbrechen</button><button id="mok" class="danger">🦄 Ja, Einhorn!</button></div>`);
  document.getElementById('mok').onclick = () => { closeModal(); send({ type: 'call' }); };
}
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
    // Pro Spieler: Karten → Summe → Rundenpunkte (mit Begründung) → Gesamtstand
    const order = rr.rows.map((r, i) => i).sort((a, b) => rr.rows[a].score - rr.rows[b].score || rr.rows[a].sum - rr.rows[b].sum);
    const cards = rr.rows.map((r, i) => {
      const cs = (v.players[i].cards || []).filter(c => c.v !== undefined);
      const kami = r.notes.some(x => x.startsWith('Kamikaze'));
      const pen = rr.caller === i && !r.winner && !kami;
      const calc = kami ? (r.score === 0 ? `Kamikaze! → <b>0</b>` : `Kamikaze eines Mitspielers → <b>50</b>`)
        : r.winner ? `${r.sum} → <b>0</b>` : pen ? `${r.sum} + 5 Strafe = <b>${r.score}</b>` : `<b>${r.score}</b>`;
      const why = kami ? (r.score === 0 ? '💥 zwei 12er und zwei 13er' : 'alle anderen bekommen 50')
        : r.winner ? '👑 kleinste Summe – Runde gewonnen' : pen ? '🦄 Einhorn gerufen, aber nicht die kleinste Summe' : 'Summe der Karten';
      const before = r.before ?? (r.total - r.score);
      const hundred = r.notes.some(x => x.startsWith('Genau 100'));
      return `<div class="sc ${r.winner ? 'win' : ''}" style="animation-delay:${order.indexOf(i) * .12}s">
        <div class="sch"><span>${r.winner ? '👑 ' : ''}${avOf(v.profs?.[i])} <b>${esc(r.name)}</b>${rr.caller === i ? ' <span class="badge">🦄 Einhorn</span>' : ''}</span><span class="pts">+${r.score}</span></div>
        <div class="scc">${cs.map(c => `<span class="mini">${c.v}</span>`).join('<i>+</i>')}<i>=</i><span class="sum">${r.sum}</span></div>
        <div class="scl"><span>Rundenpunkte: ${calc}</span><small>${why}</small></div>
        <div class="sct">Gesamt: ${before} + ${r.score} = <b>${hundred ? before + r.score : r.total}</b>${hundred ? ' → genau 100 wird zu <b>50</b> 🍀' : ''}</div>
      </div>`;
    });
    openModal(`<h2>Runde ${v.round} – Wertung</h2>
      <div class="muted">Kleinste Kartensumme gewinnt und bekommt 0 Punkte. Alle anderen bekommen ihre Summe${rr.caller !== null ? ', wer Einhorn ruft und nicht die kleinste Summe hat +5' : ''}.</div>
      <div class="scs">${order.map(i => cards[i]).join('')}</div>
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
    ${optButtons()}
    <button class="danger" id="m-lv">${isHost ? 'Raum schließen' : 'Spiel verlassen'}</button><button data-m="close">Zurück</button>`);
  document.getElementById('m-sc').onclick = showScores;
  document.getElementById('m-ru').onclick = showRules;
  document.getElementById('m-sh').onclick = async () => {
    const link = `${BASE_URL}?r=${net.code}${net.fp ? '#h=' + net.fp : ''}`;
    try { if (navigator.share) await navigator.share({ title: 'Einhorn', url: link }); else { await navigator.clipboard.writeText(link); toast('Link kopiert'); } } catch {}
  };
  document.getElementById('m-lv').onclick = () => { closeModal(); leave(); };
  bindOpts(showMenu);
}
// Große Schrift (für alle, die die Lesebrille vergessen haben) und Energiesparmodus – gelten nur auf diesem Gerät
const GROSS = () => document.documentElement.classList.contains('gross');
document.documentElement.classList.toggle('gross', localStorage.getItem('ein-gross') === '1');
function optButtons() {
  return `<div class="opts"><button class="sec opt${GROSS() ? ' on' : ''}" id="o-gr">🔍 Große Zahlen &amp; Schrift: <b>${GROSS() ? 'an' : 'aus'}</b></button>
    <button class="sec opt${isSaver() ? ' on' : ''}" id="o-sp">🔋 Energiesparmodus: <b>${isSaver() ? 'an' : 'aus'}</b></button>
    ${document.fullscreenEnabled || document.webkitFullscreenEnabled ? `<button class="sec opt" id="o-fs">⛶ ${document.fullscreenElement || document.webkitFullscreenElement ? 'Vollbild beenden' : 'Vollbild (ganzer Bildschirm)'}</button>` : ''}</div>`;
}
function bindOpts(again) {
  document.getElementById('o-gr').onclick = () => { const on = !GROSS(); document.documentElement.classList.toggle('gross', on); localStorage.setItem('ein-gross', on ? '1' : '0'); if (view) render(); again(); };
  document.getElementById('o-sp').onclick = () => { setSaver(!isSaver()); again(); };
  const fs = document.getElementById('o-fs');
  if (fs) fs.onclick = async () => {
    const d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else await (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
    } catch {}
    closeModal();
  };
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
  <h3>✨ Hausregel: Aktion von der Ablage</h3><ul><li>Liegt oben auf der Ablage eine Peek-, Spy- oder Swap-Karte, deren Aktion noch niemand genutzt hat (z. B. weil sie aus einer Hand getauscht wurde oder jemand die Aktion übersprungen hat), darfst du sie antippen und ihre Aktion statt eines normalen Zugs nutzen. Danach ist sie verbraucht.</li></ul>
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
initLandscape(document.getElementById('land'));
initAmbient();
if (!NATIVE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const params = new URLSearchParams(location.search);
const pre = (params.get('r') || '').toUpperCase().slice(0, 5);
const preFp = (new URLSearchParams(location.hash.slice(1)).get('h') || '').toLowerCase();
home(CODE_RE.test(pre) ? pre : '');
