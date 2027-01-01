import './native.js?v=47';
import { Host, Client, CODE_RE, AVATARS, PETS } from './net.js?v=47';
import { abilityOf, EMOTES, EMOTE_GROUPS, EASY_TURNS, AWARDS } from './engine.js?v=47';
import { initAmbient, fireworks, roarAll, cheer, sympathy, luckyStars, prideFinale, moonPhase } from './ambient.js?v=47';
import { initLandscape } from './landscape.js?v=47';
import { clawShow } from './clawshow.js?v=47';
import { crownShow } from './crownshow.js?v=47';
import { haptic, hapticSeq, hapticPat, buzz, hapticCheck } from './haptic.js?v=47';
import { isle, isleTurn } from './isle.js?v=47';
import { DECKS, cardKey, cardMarkup, cardName, deckImg, getDeck, isDeck, lionHead, lionCrest, setDeck } from './cards.js?v=47';
import { holoCards, holoReady } from './holo.js?v=47';
import { FREE_ALL, isPlus, setPlus, px, setPx, pubPx, OPTS, PERKS, applyPlus, bindHolo, noteRivals, rivals, noteCup, cups, houseSets, saveHouseSet, dropHouseSet } from './plus.js?v=47';
import { WORLDS, WORLD_DECK, getWorld, isWorld, setWorld, applyWorld, worldThumb, worldPulse, worldRoar } from './world.js?v=47';
import { ROSE_DECK, isRose, toggleRose, applyRose, roseSparkles } from './rose.js?v=47';
// Neues Lionstar-Logo: Goldrelief-Karte aus dem App-Icon (im Girly-Modus roségold)
const logoSrc = () => `img/logo-${isRose() ? 'rose' : 'gold'}.webp?v=47`;
const logoImg = (c = '') => `<img class="lslogo ${c}" src="${logoSrc()}" alt="" draggable="false" decoding="async">`;
import { canBuy, buyPlus, restorePlus, plusPrice, syncPurchase } from './store.js?v=47';
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
// Design: automatisch nach Gerät (Standard), oder fest hell/dunkel. Dunkel = Nachtlandschaft, dunkle Fenster, dunkle Kartenrückseiten
const THEMES = ['auto', 'light', 'dark'];
const theme = () => THEMES.includes(localStorage.getItem('ls-theme')) ? localStorage.getItem('ls-theme') : 'dark'; // Standard: dunkel mit Gold (erwachsener Look, Kritik 21)
const wantsDark = () => theme() === 'dark' || theme() === 'auto' && darkMQ.matches;
const isDark = () => isWorld() || wantsDark(); // B und C bauen auf dem dunklen Look auf, ihr heller Modus steckt in html.day
function applyTheme() {
  const d = isDark();
  document.documentElement.classList.toggle('dk', d);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', d ? '#140f36' : '#2c2370');
  window.lionstarNacht?.(d ? true : null);
  // iPhone-App: Uhrzeit und Akku in der Statusleiste hell auf dunklem Grund, dunkel auf hellem (die Leiste liegt randlos über dem Spiel)
  try { window.Capacitor?.Plugins?.StatusBar?.setStyle?.({ style: wantsDark() ? 'DARK' : 'LIGHT' })?.catch?.(() => {}); } catch (e) {}
  if (!d && window.lionstarWeltWunsch) window.lionstarWelt?.(window.lionstarWeltWunsch);
  applyWorld(!wantsDark());
}
applyTheme();
darkMQ.addEventListener?.('change', () => { applyTheme(); if (typeof render === 'function' && view) render(); });
import { T, getLang, setLang, LANGS } from './i18n.js?v=47';
import { MATCH_URL, OWNER } from './config.js?v=47';
import { legalHTML } from './legal.js?v=47';
import { gi } from './icons.js?v=47';
import { BUILD } from './net.js?v=47';
import { explain, explainDue, closeExplain } from './explain.js?v=47';
import { sfx, soundOn, musicWanted, setSound, setMusic, intro, track, earned, BADGES, daily, tipFor, qrSVG, practice, roarNow, stats, rankOf, NEWS, newsDue, newsSeen, heartbeat, setMusicPack } from './extras.js?v=47';

// Lionstar – Oberfläche. Drei Modi: Einfach, Normal, Advanced.
// In der Store-App (Capacitor) gibt es keine eigene Web-Adresse: Einladungen zeigen dann auf die öffentliche Seite
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const CAP = window.Capacitor?.Plugins || {};
const BASE_URL = NATIVE ? 'https://dz74sm8wyv-ux.github.io/Lionstar/' : location.origin + location.pathname;
// Teilen: in der App über das native Teilen-Menü, im Browser über die Web-Share-API, sonst Link kopieren
async function shareLink(data) {
  if (CAP.Share) return CAP.Share.share({ ...data, dialogTitle: data.title });
  if (navigator.share) return navigator.share(data);
  await navigator.clipboard.writeText(data.url); toast(T('Link kopiert'));
}
const APP = 'Lionstar';

const $app = document.getElementById('app');
const $modal = document.getElementById('modal');
const $toast = document.getElementById('toast');

// Zauber: Zahlenkarten (Normal/Advanced) und Zauberkarten (Advanced)
const AB = {
  glance: { name: 'Check', icon: '👁', text: 'eine eigene verdeckte Karte heimlich ansehen' },
  prowl: { name: 'Sneak', icon: '👀', text: 'eine verdeckte Karte eines Mitspielers heimlich ansehen' },
  pounce: { name: 'Switch', icon: '🔄', text: 'eine eigene Karte blind mit einer fremden tauschen' },
  wunschruf: { name: 'Wishcall', icon: '✨', text: 'Wert wünschen – wer ihn hat, gibt ihn dir' },
  brueller: { name: 'Roar', icon: '🦁', text: 'alle anderen decken eine Karte auf' },
  finsternis: { name: 'Eclipse', icon: '🌑', text: 'offene Karten einer Person werden verdeckt' },
  komet: { name: 'Comet', icon: '💫', text: 'alle geben eine verdeckte Karte nach links' },
  pranke: { name: 'Paw', icon: '🐾', text: 'später die frisch abgelegte Karte schnappen' },
};
const MODE = {
  easy: { name: 'Einfach', who: 'Karten offen, zum Reinkommen', chips: ['👀 Eigene Karten offen', '💡 Tipps', '↩ Rückgängig', '6 Züge pro Runde'] },
  normal: { name: 'Normal', who: 'Merken, bluffen, brüllen', chips: ['👁 Check · 👀 Sneak · 🔄 Switch', '🦁 Löwenpaar & Rudel', '„Brüll!“ beendet'] },
  adv: { name: 'Advanced', who: 'Für Kartenhaie', chips: ['✨ +5 Zauberkarten', '⭐ Sternbild = 10', '🌌 Sternenhimmel-Uhr'] },
};
const vn = v => String(v ?? 0);
const MAGIC_IC = { wunschruf: '✨', brueller: '🦁', finsternis: '🌑', komet: '💫', pranke: '🐾' };
const abT = k => ({ ...AB[k], text: T(AB[k].text) });
const md = k => ({ name: T(MODE[k].name), who: T(MODE[k].who), chips: MODE[k].chips.map(c => T(c)) });

let net = null;          // Host oder Client
let isHost = false;
let lobby = null;
let view = null;
let status = '';
let sel = [];            // ausgewählte eigene Kartenindizes
let lastSeqModal = -1;   // für Rundenende-Modal
let revealQueue = [];
// Karten, die ich in dieser Nacht schon gesehen habe (Kartenid -> Wert): für die Brüll-Vorschau
const seenIds = new Map(); let seenKey = null;
const saveSeen = () => { if (seenKey) try { localStorage.setItem('ls-seen', JSON.stringify({ k: seenKey, e: [...seenIds] })); } catch {} };
let revealTimer = null;
let modalKind = null;
let viewN = 0;
if (window.TS_BROKERS) window.__ls = () => ({ viewN, view, modalKind, uiMode, sel, wishVal, callConfirm, shareResult, showReport, _setView: x => { view = x; }, _render: () => render(), _showRound: () => showRound() }); // nur für lokale Tests
let prev = null;         // vorherige Sicht (für Animationen)
let lastFx = null, lastEmote = null, emoOpen = false, prevAim = false;
let uiMode = null;       // 'pranke' | 'constel' | 'twin' – lokale Auswahl-Modi
let wishVal = null;      // gewählter Wert beim Wunschruf
let tipOn = false;       // Einfach: Tipp anzeigen
// ---------- Profil (bleibt auf dem Gerät) ----------
function getProf() {
  let p = null; try { p = JSON.parse(localStorage.getItem('ls-profile') || 'null'); } catch {}
  if (!p || typeof p.pid !== 'string') {
    // Avatar, Begleiter und Spruch einmalig aus dem Einhorn-Profil übernehmen (Siege zählen getrennt)
    let old = null; try { old = JSON.parse(localStorage.getItem('ein-profile') || 'null'); } catch {}
    p = { pid: (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).toLowerCase(), av: Math.floor(Math.random() * AVATARS.length), wins: 0, games: 0, lastGid: null };
    if (old && typeof old === 'object') { for (const k of ['av', 'pet', 'petName', 'motto', 'preset']) if (old[k] !== undefined) p[k] = old[k]; }
    localStorage.setItem('ls-profile', JSON.stringify(p));
  }
  p.px = pubPx(); // Plus-Verzierungen, die andere am Tisch sehen (Rahmen, Brüll-Effekt, Stimme, Sieg-Animation)
  return p;
}
const saveProf = p => localStorage.setItem('ls-profile', JSON.stringify(p));
const avOf = pr => AVATARS[pr?.av ?? 0] || '🦁';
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
const plate = (pr, name, { dot, extra = '', pts, me } = {}) => `<span class="plate${dot === false ? ' offl' : ''}">
  <span class="pav${pr?.px?.frame && pr.px.frame !== 'none' ? ' fr-' + pr.px.frame : ''}">${avOf(pr)}${petBadge(pr)}${dot !== undefined ? `<i class="pdot ${dot ? 'on' : ''}"></i>` : ''}</span>
  <span class="pinfo"><span class="pn"><b>${esc(name)}</b>${me && name !== T('Du') ? `<em>${T('du')}</em>` : ''}${pr?.bot ? `<span class="botl">🐾 ${T(LEVEL_NAME[pr.bot] || 'Bot')}</span>` : ''}${pr?.wins ? `<span class="wins">🏆${+pr.wins | 0}</span>` : ''}${dot !== undefined && !pr?.bot ? `<span class="onl ${dot ? 'on' : 'off'}">${dot ? T('online') : T('offline')}</span>` : ''}${extra}</span>${pr?.motto || pr?.petName ? `<span class="pm">${pr.motto ? esc(pr.motto) : ''}${pr.petName ? `${pr.motto ? ' · ' : ''}${T('mit {n}', { n: esc(pr.petName) })}` : ''}</span>` : ''}</span>
  ${pts !== undefined ? `<span class="ppts">${pts}</span>` : ''}</span>`;
const who = (v, pi) => `<span class="av">${avOf(v.profs?.[pi])}</span>${esc(v.players[pi].name)}${winsBadge(v.profs?.[pi])}${petOf(v.profs?.[pi])}`;
// Voreinstellungen für bestimmte Mitspieler (Namen nur als Prüfsumme gespeichert); jeder kann sie danach ändern
const PRESETS = {
  d5f326d43f9f694a: { pet: 1, petName: 'Flocke', motto: 'Beste Schwiegermutter der Welt', hello: 'Hallo! Flocke ist an deiner Seite 🐶' },
  '57dfea2eca1e244d': { pet: PETS.indexOf('lion'), hello: 'Dein Löwe ist an deiner Seite 🦁' },
  f57e385f1ce2d615: { pet: PETS.indexOf('lion'), hello: 'Dein Löwe ist an deiner Seite 🦁' },
  '9258e73359fa2a87': { av: AVATARS.indexOf('👸'), motto: 'Die beste Gewinnerin aller Zeiten', hello: 'Hallo, Prinzessin! 👸✨' },
};
async function applyPreset(name) {
  try {
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('einhorn-gast|' + name.trim().toLowerCase()));
    const h = [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    const pre = PRESETS[h], p = getProf();
    if (!pre || p.preset === h) return false;
    const { hello, ...fields } = pre; Object.assign(p, fields, { preset: h }); saveProf(p); toast(T(hello)); return true;
  } catch { return false; }
}
const hap = Object.assign(k => haptic(k), { seq: hapticSeq, pat: hapticPat }); // für Krallen-Wertung und Krönung
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('touchstart', () => {}, { passive: true }); // iOS zeigt :active (Druck-Rückmeldung) sonst erst verspätet oder gar nicht
const $fx = document.getElementById('fx');

// ---------- Effekte ----------
const clawOn = v => localStorage.getItem('ls-calm') !== '1' && (!window.TS_BROKERS || window.__claw) && !!v.roundResult; // Build 5: auch bei „Bewegung reduzieren“ im iPhone-System, sonst sahen manche die Wertung nie
// Feier nach dem Spielende: Konfetti und die gewählte Sieg-Animation (Gewinner-Brüllen kommt aus der Krönung)
function celebrate(v) {
  const ed = v.series?.eve?.done; fxConfetti(ed ? 160 : 110);
  const wi = v.gameResult?.ranking.find(r => r.winner)?.i, wa = v.profs?.[wi]?.px?.win;
  if (wa === 'parade') lionParade(); else if (wa === 'stars') starRain(); else fireworks(ed ? 14 : 8);
  sfx('win');
}
function fxBanner(text, kind = '') {
  if (!tipsOn() && view && kind !== 'gold' && kind !== 'big') return; // Build 5: Hinweise aus = keine Ansagen, was die anderen tun (nur „Du bist dran“ und Spielende bleiben)
  const b = document.createElement('div');
  b.className = 'banner ' + kind; b.textContent = text;
  if (kind === 'gold') { const m = document.querySelector('#app .mine'); if (m) b.style.top = Math.max(80, m.getBoundingClientRect().top - 30) + 'px'; } // im freien Streifen über den eigenen Karten statt über Stapel und Ablage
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
    if (star) c.textContent = ['✨', '⭐', '🌠', '🦁', '💛'][i % 5];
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

// ---------- „Ich habe meine Brille nicht dabei“ (Seniorenmodus): größere Zahlen und Texte, stärkerer Kontrast ----------
const isBig = () => localStorage.getItem('ls-big') === '1';
const applyBig = () => document.documentElement.classList.toggle('big', isBig());
applyBig();
const bigBtn = () => `<button class="sec bigbtn ${isBig() ? 'on' : ''}" data-big aria-pressed="${isBig()}">👓 <span>${T('Ich habe meine Brille nicht dabei')}: ${isBig() ? T('an') : T('aus')}<small>${T('Sehr große Zahlen auf den Karten, größere Schrift')}</small></span></button>`;
const toggleBig = () => { localStorage.setItem('ls-big', isBig() ? '0' : '1'); applyBig(); };
// Akku sparen: Landschaft steht, keine Hintergrund-Szenen. Ohne eigene Wahl automatisch bei schwachem Akku (wo der Browser das verrät)
let ecoAuto = false;
const isEco = () => { const e = localStorage.getItem('ls-eco'); return e === null ? ecoAuto : e === '1'; };
const applyEco = () => document.documentElement.classList.toggle('eco', isEco());
applyEco();
navigator.getBattery?.().then(b => { const chk = () => { ecoAuto = !b.charging && b.level <= .2; applyEco(); }; chk(); b.addEventListener('levelchange', chk); b.addEventListener('chargingchange', chk); }).catch(() => {});
const ecoBtn = () => `<button class="sec ecobtn ${isEco() ? 'on' : ''}" data-eco aria-pressed="${isEco()}">🔋 ${T('Akku sparen')}: ${isEco() ? T('an') : T('aus')}</button>`;
const toggleEco = () => { localStorage.setItem('ls-eco', isEco() ? '0' : '1'); applyEco(); };
// Weniger Bewegung (Barrierefreiheit): ohne eigene Wahl wie die Geräte-Einstellung „Bewegung reduzieren“
const isCalm = () => { const c = localStorage.getItem('ls-calm'); return c === null ? matchMedia('(prefers-reduced-motion: reduce)').matches : c === '1'; };
const applyCalm = () => document.documentElement.classList.toggle('calm', isCalm());
applyCalm();
const calmBtn = () => `<button class="sec calmbtn ${isCalm() ? 'on' : ''}" data-calm aria-pressed="${isCalm()}">🍃 ${T('Weniger Bewegung')}: ${isCalm() ? T('an') : T('aus')}</button>`;
const toggleCalm = () => { localStorage.setItem('ls-calm', isCalm() ? '0' : '1'); applyCalm(); };
const THEME_TXT = { auto: '🌓 Design: wie Gerät', light: '☀️ Design: hell', dark: '🌙 Design: dunkel' };
const themeBtn = () => `<button class="sec themebtn" data-theme>${T(THEME_TXT[theme()])}</button>`;
const cycleTheme = () => { localStorage.setItem('ls-theme', THEMES[(THEMES.indexOf(theme()) + 1) % 3]); applyTheme(); };
// Kartendeck: eigene Wahl, sonst Schwarzgold (im Girly-Modus Sternenkristall). Alte Decknamen aus früheren Versionen zählen als „nicht gewählt“.
const deckPick = () => { const d = localStorage.getItem('ls-cards'); return isDeck(d) ? d : null; };
const applyDeck = () => { setDeck(deckPick() || WORLD_DECK[getWorld()] || (isRose() ? ROSE_DECK : null)); applyRose({ dark: isDark() }); };
const roseBtn = () => isWorld() ? '' : `<button class="sec rosebtn ${isRose() ? 'on' : ''}" data-rose aria-pressed="${isRose()}">🌸 ${T('Girly-Modus')}: ${isRose() ? T('an') : T('aus')}</button>`;
const switchRose = () => { toggleRose(); applyTheme(); applyDeck(); };
// Themen A, B, C: freie Wahl, A ist der Standard. Der Girly-Modus gehört zu A, hell und dunkel gibt es in allen dreien.
const worldPicker = () => `<div class="worlds" role="radiogroup" aria-label="${T('Thema')}"><b class="dkh">✨ ${T('Thema')}</b>${WORLDS.map(([w, n]) => `<button class="wd1 w${w} ${getWorld() === w ? 'on' : ''}" role="radio" aria-checked="${getWorld() === w}" data-world="${w}"><img alt="" src="${worldThumb(w)}"><span><i>${w.toUpperCase()}</i>${T(n)}</span></button>`).join('')}</div>`;
const bindWorlds = (root, done) => root.querySelectorAll('[data-world]').forEach(b => b.onclick = () => { if (b.dataset.world === getWorld()) return; setWorld(b.dataset.world); applyTheme(); applyDeck(); buzz(30); done?.(); });
const syncPlus = () => { applyPlus(); applyDeck(); setMusicPack(isPlus() ? px().music : 'savanna'); };
const deckPicker = () => `<div class="decks" role="radiogroup" aria-label="${T('Kartendeck')}"><b class="dkh">🃏 ${T('Kartendeck')}</b>${DECKS.map(([d, n]) => `<button class="dk1 ${getDeck() === d ? 'on' : ''}" role="radio" aria-checked="${getDeck() === d}" data-deck="${d}"><img alt="" src="${deckImg(0, d)}"><span>${T(n)}</span></button>`).join('')}</div>`;
const bindDecks = (root, done) => root.querySelectorAll('[data-deck]').forEach(b => b.onclick = () => {
  localStorage.setItem('ls-cards', b.dataset.deck); applyDeck();
  root.querySelectorAll('[data-deck]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); done?.();
});
syncPlus(); bindHolo();
syncPurchase().then(r => { if (r !== null) syncPlus(); }); // Store-App: Plus-Kauf mit Apple/Google abgleichen

// ---------- Karten ----------
const seenFace = new Set();
const isFace = c => c && (c.v !== undefined && c.v !== null || c.m);
function cardHTML(c, { cls = '', attrs = '', label = '', delay = 0 } = {}) {
  if (delay) attrs += ` style="animation-delay:${delay}ms"`;
  if (!c) return `<div class="card empty ${cls}" ${attrs}></div>`;
  let inner;
  // Glanz, der einmal über eine frisch aufgedeckte Karte wandert
  if (isFace(c)) { const sk = `${c.id || 'x'}:${c.v}:${c.m || ''}:${c.k ?? ''}`; if (!seenFace.has(sk)) { seenFace.add(sk); if (seenFace.size > 400) seenFace.clear(); cls += ' shine'; } }
  if (!isFace(c)) inner = `<div class="card back ${cls}" ${attrs} role="img" aria-label="${T('Verdeckte Karte')}">${cardMarkup(null)}</div>`;
  else inner = `<div class="card face ${c.up ? 'up-mark' : ''} ${c.mine ? 'mine-only' : ''} ${cls}" ${attrs} role="img" aria-label="${esc(c.m ? cardName(c) : T('Karte {v}', { v: vn(c.v) }))}">${cardMarkup(c)}</div>`;
  if (/data-(act|own|tp)=/.test(attrs)) inner = inner.replace('role="img"', 'role="button" tabindex="0"'); // antippbare Karten sind auch mit Tastatur/VoiceOver bedienbar
  return label ? `<div class="slot">${inner}<span>${label}</span></div>` : inner;
}
const lionSVG = (mood = 'happy', s = 1.6) => `<svg viewBox="0 0 200 200" aria-hidden="true">${lionHead(100, 104, s, mood)}</svg>`;

// ---------- Startseite ----------
function modeCards(cur, attr = 'data-mode') {
  const ic = Object.fromEntries(['easy', 'normal', 'adv'].map((k, i) => [k, lionCrest('md' + k + attr.length) + `<em class="mst">${'★'.repeat(i + 1)}</em>`]));
  return Object.keys(MODE).map(k => [k, md(k)]).map(([k, m]) => `<button class="mode glass ${k} ${cur === k ? 'on' : ''}" ${attr}="${k}" aria-pressed="${cur === k}">
    <span class="mic ${k}">${ic[k]}</span><span class="mtx"><b>${m.name}</b><small>${m.who}</small><span class="chips">${m.chips.map(c => `<i>${c}</i>`).join('')}</span></span></button>`).join('');
}
const getMode = () => { const m = localStorage.getItem('ls-mode'); return MODE[m] ? m : 'normal'; };
const rankHTML = p => { const r = rankOf(p); return `<span class="rank" title="${r.next ? T('Noch {n} Punkte bis {r}', { n: r.next.at - r.pts, r: T(r.next.n) }) : ''}"><em class="ric">${r.ic}</em> <b>${T(r.n)}</b>${r.next ? `<i style="--p:${(r.prog * 100).toFixed(0)}%"></i>` : ''}</span>`; };
const noun = s => getLang() === 'de' ? s : T(s).toLowerCase(); // nur Deutsch schreibt Hauptwörter mitten im Satz groß
const pstat = p => !p.games ? petOf(p) : `${rankHTML(p)} <span class="pst">${gi('trophy')} ${p.wins} ${noun(p.wins === 1 ? 'Sieg' : 'Siege')}</span> <span class="pst">${p.games} ${noun(p.games === 1 ? 'Spiel' : 'Spiele')}</span>${petOf(p)}`;
// Bildschirm bleibt während einer Partie an (App: @capacitor-community/keep-awake, MIT; Browser: Screen Wake Lock)
let awakeOn = false, wakeLock = null;
function setAwake(on) {
  if (on === awakeOn) return; awakeOn = on;
  const K = window.Capacitor?.Plugins?.KeepAwake;
  if (K) { (on ? K.keepAwake() : K.allowSleep()).catch?.(() => {}); return; }
  if (on) navigator.wakeLock?.request('screen').then(l => { wakeLock = l; if (!awakeOn) { l.release(); wakeLock = null; } }).catch(() => {});
  else { wakeLock?.release().catch(() => {}); wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && awakeOn && !window.Capacitor?.Plugins?.KeepAwake) { awakeOn = false; setAwake(true); } });
function home(prefillCode = '') {
  setAwake(false);
  moonPhase(0);
  view = null; lobby = null; net = null; isHost = false; closeModal(); uiMode = null;
  heartbeat(false);
  const name = localStorage.getItem('ls-name') || localStorage.getItem('ts-name') || '';
  const prof = getProf();
  const jget = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const saved = jget('ls-host'), last = jget('ls-last');
  const mode = getMode();
  const nb = earned(prof).length;
  const standalone = NATIVE || navigator.webdriver || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const firstHome = !homeShown; homeShown = true;
  const newbie = (prof.games || 0) < 3; // Build 4: neue Spieler bekommen eine geführte Startseite
  const profHTML = `      <div class="panel prof2">
        <div class="row prof"><button class="sec avbtn" id="av" aria-label="${T('Avatar, Begleiter und Spruch')}">${avOf(prof)}<em>✏️</em></button><div class="pcol"><input id="nm" maxlength="16" placeholder="${T('Dein Name')}" value="${esc(name)}" autocomplete="nickname" aria-label="${T('Dein Name')}"><div class="muted pstat">${pstat(prof)}</div></div></div>
        ${prof.motto ? `<div class="pmotto">${mottoOf(prof)}</div>` : ''}
      </div>
`;
  $app.innerHTML = `<div class="home h2 h3${firstHome ? ' enter' : ''}${newbie ? ' newbie' : ''}">${roseSparkles()}
    <div class="htop">${prof.games ? `<button class="hchip" id="bdg" aria-label="${T('Abzeichen')}">${gi('trophy')} <b>${nb}/${BADGES.length}</b></button>` : ''}<button class="hchip rosechip ${isRose() ? 'on' : ''}" data-rose aria-pressed="${isRose()}">${gi('rose')} <b>${T('Girly-Modus')}</b></button><button class="hchip" id="hset" aria-label="${T('Einstellungen')}">${gi('cog')} <span>${T('Einstellungen')}</span></button></div>
    <div class="hleft">
      <div class="hero hero2"><button class="hlogo emb" id="roar" aria-label="${T('Brüllen')}"><span class="halo"></span><span class="orbit"><i></i><i></i><i></i></span><span class="tilt">${logoImg('hl')}<span class="glint"></span></span><i class="rw"></i><i class="rw"></i><i class="rw"></i></button><h1 class="ltitle lt2" data-t="Lionstar">Lionstar</h1><div class="claim cl2"><span>${T('Tief spielen.')}</span><i>✦</i><span>${T('Laut brüllen.')}</span></div></div>
    </div>
    <div class="hright">
      ${prefillCode ? profHTML : ''}
      ${prefillCode ? `<div class="panel invite"><div class="muted">${T('Einladung in Raum {c}', { c: '<b>' + esc(prefillCode) + '</b>' })}</div><button id="joinpre" class="go">${T('Beitreten')}</button>${!NATIVE && IOS ? `<a class="sec small inapp" href="lionstar://join?r=${esc(prefillCode)}${preFp ? '&amp;h=' + esc(preFp) : ''}">${T('Lionstar-App installiert? In der App öffnen')}</a>` : ''}</div>` : ''}
      ${saved && saved.state && saved.hostKey ? (saved.local ? `<div class="panel cont"><div class="ctop"><b>🐾 ${T('Dein Spiel gegen Bots')}</b>${saved.info ? `<span class="muted">${T(saved.info.mode === 'easy' ? 'Runde {r} von {n}' : 'Nacht {r} von {n}', { r: saved.info.round, n: saved.info.rounds })}</span>` : ''}</div>${saved.info ? `<div class="ctot">${saved.info.totals.map(([n, t, me]) => `<span class="${me ? 'me' : ''}">${esc(me ? T('du') : n)} <b>${t}</b></span>`).join('')}</div>` : ''}<div class="row"><button id="resume" class="go">${T('Weiterspielen')}</button><button id="dropsave" class="sec small">${T('Neu anfangen')}</button></div></div>`
        : `<div class="panel"><div class="muted">${T('Du warst Gastgeber von Raum {c}.', { c: '<b>' + esc(saved.code) + '</b>' })}</div><button id="resume" class="sec">${T('Spiel als Gastgeber fortsetzen')}</button></div>`) : ''}
      ${last && !prefillCode && (!saved || saved.code !== last.code) ? `<button id="rejoin" class="sec small">↩ ${T('Wieder Raum {c} beitreten', { c: esc(last.code) })}</button>` : ''}
      <button class="pbig main" id="p-play"><b>${T('Spielen')}</b></button>
      <div class="learn"><button class="sec" id="tut">${gi('learn')}${T("So geht's")}</button><button class="sec" id="rules">${gi('rules')}${T('Regeln')}</button></div>
    </div>
    <div class="playsheet hidden" id="psheet" role="dialog" aria-modal="true" aria-label="${T('Wie möchtest du spielen?')}"><div class="psin">
      <h2>${T('Wie möchtest du spielen?')}</h2>
${prefillCode ? '' : profHTML}
      <div class="play">
        <button class="pbig bot" id="p-bot"><span class="pi">${gi('bot')}</span><b>${T('Gegen Bots')}</b><small>${T('Sofort los, allein')}</small></button>
        <button class="pbig fr" id="p-fr"><span class="pi">${gi('fr')}</span><b>${T('Mit Freunden')}</b><small>${T('Per Code oder QR einladen')}</small></button>
        <button class="pbig on" id="p-on"><span class="pi">${gi('on')}</span><b>${T('Online')}</b><small>${T('Gegen andere aus dem Netz')}</small></button>
      </div>
      ${(() => { const q = lastBots(); return q && !(saved && saved.local) ? `<button class="sec qstart" id="qstart">${gi('bot')} <b>${T('Noch eine Partie')}</b> <small>${q.n} × ${q.lv === 'mix' ? T('Gemischt') : T(LEVEL_NAME[q.lv])} · ${md(q.mode).name}</small></button>` : ''; })()}
      ${prof.games ? `<div class="dw one">${dailyHTML()}</div>` : ''}
      <button class="linkbtn" id="psback">${T('Zurück')}</button>
    </div></div>
    <footer class="hfoot">
      ${standalone ? '' : `<div class="muted">📲 ${T('Tipp: Über „Teilen → Zum Home-Bildschirm“ (iPhone) bzw. „App installieren“ (Android) wird Lionstar zur App.')}</div>`}
      <button class="linkbtn" data-info>${T('Info, Datenschutz und Impressum')}</button>
    </footer>
  </div>`;
  const roarBtn = document.getElementById('roar'); let roarT = 0;
  roarBtn.onclick = () => { if (Date.now() - roarT < 1200) return; roarT = Date.now(); worldRoar(); roarNow(isPlus() ? px().voice : undefined); buzz(60); roarBtn.classList.remove('roaring'); void roarBtn.offsetWidth; roarBtn.classList.add('roaring'); setTimeout(() => roarBtn.classList.remove('roaring'), 1500); };
  liveLion(roarBtn);
  if (!prefillCode && newsDue()) { const tryNews = (k = 0) => { if (net || !$modal.classList.contains('hidden')) return; if (document.querySelector('.intro') && k < 10) return setTimeout(() => tryNews(k + 1), 600); showNews(); }; setTimeout(tryNews, 900); }
  document.getElementById('hset').onclick = () => showSettings(() => reHome());
  $app.querySelectorAll('[data-info]').forEach(b => b.onclick = () => showInfo());
  $app.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); reHome(); });
  $app.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { toggleBig(); reHome(); });
  $app.querySelectorAll('[data-eco]').forEach(b => b.onclick = () => { toggleEco(); reHome(); });
  $app.querySelectorAll('[data-rose]').forEach(b => b.onclick = () => { switchRose(); reHome(); });
  $app.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { cycleTheme(); reHome(); });
  $app.querySelectorAll('[data-hl]').forEach(b => b.onclick = () => { localStorage.setItem('ls-theme', wantsDark() ? 'light' : 'dark'); applyTheme(); reHome(); });
  bindAudio($app, () => reHome());
  const getName = () => {
    const n = document.getElementById('nm').value.trim();
    if (!n) { const ps = document.getElementById('psheet'); if (ps?.classList.contains('hidden')) { ps.classList.remove('hidden'); ps.classList.add('open'); } const f = document.getElementById('nm'); f.focus(); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); f.placeholder = T('Bitte gib deinen Namen ein.'); return null; }
    localStorage.setItem('ls-name', n); return n;
  };
  const reHome = () => { const n = document.getElementById('nm')?.value; playSheetOpen = !document.getElementById('psheet')?.classList.contains('hidden'); home(prefillCode); if (n !== undefined) document.getElementById('nm').value = n; };
  const editProf = () => {
    const p = getProf();
    openModal(`<h2>${T('Dein Profil')}</h2>
      <h3>Avatar</h3><div class="avgrid">${AVATARS.map((a, i) => `<button class="sec ${i === p.av ? 'on' : ''}" data-av="${i}">${a}</button>`).join('')}</div>
      <h3>${T('Begleiter an deiner Seite')}</h3><div class="avgrid pets">${PETS.map((a, i) => `<button class="sec ${i === (p.pet | 0) ? 'on' : ''}" data-pet="${i}" aria-label="${i ? T('Begleiter {i}', { i }) : T('Kein Begleiter')}">${i === 0 ? '–' : petIcon(a)}</button>`).join('')}</div>
      <input id="petn" maxlength="16" placeholder="${T('Name des Begleiters (z. B. Flocke)')}" value="${esc(p.petName || '')}">
      <h3>${T('Dein Spruch')}</h3><input id="mot" maxlength="44" placeholder="${T('z. B. Unschlagbar seit 1999')}" value="${esc(p.motto || '')}">
      <div class="chips">${['Die immer gewinnt', 'Glücksfee 🍀', 'Kartenhai 🦈', 'Löwenherz 🦁'].map(t => T(t)).map(t => `<button class="sec chip" data-mot="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <button id="pdone">${T('Fertig')}</button>`);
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
  let presetT = 0;
  document.getElementById('nm').addEventListener('input', e => { clearTimeout(presetT); presetT = setTimeout(() => showPreset(e.target.value), 350); });
  const showPreset = async val => {
    if (!(await applyPreset(val))) return;
    const p = getProf(), av = document.getElementById('av'); if (av) av.innerHTML = avOf(p) + '<em>✏️</em>';
    const st = document.querySelector('.pstat'); if (st) st.innerHTML = pstat(p);
    document.querySelector('.pmotto')?.remove(); if (p.motto) document.querySelector('.prof2 .row')?.insertAdjacentHTML('afterend', `<div class="pmotto">${mottoOf(p)}</div>`);
  };
  const nameOr = async () => { const n = getName(); if (n) await applyPreset(n); return n; };
  document.getElementById('p-bot').onclick = async () => { const n = document.getElementById('nm').value.trim() ? await nameOr() : T('Du'); if (n) firstOr(n); }; // Build 5: Bots ohne Namen (Name erst für Freunde/Online)
  if (document.getElementById('weekly')) document.getElementById('weekly').onclick = async () => { const n = await nameOr(); if (n) startBots(n, { n: 2, lv: 'mix', mode: 'normal', nights: 3, house: {}, weekly: weekKey() }); };
  document.getElementById('qstart')?.addEventListener('click', async () => { const n = await nameOr(); if (n) startBots(n, lastBots()); });
  document.getElementById('p-fr').onclick = async () => { const n = await nameOr(); if (n) friendsDialog(n, prefillCode); };
  document.getElementById('p-on').onclick = async () => { const n = await nameOr(); if (n) onlineDialog(n); };
  document.getElementById('joinpre')?.addEventListener('click', async () => { const n = await nameOr(); if (n) startClient(prefillCode, n); });
  document.getElementById('prac') && (document.getElementById('prac').onclick = () => practice(openModal, closeModal, cardHTML, (r, n) => { if (r) toast(T('{r} von {n} auf Anhieb richtig! 🦁', { r, n })); }));
  document.getElementById('howto')?.addEventListener('click', () => document.getElementById('tut')?.click()); // „Neu hier?“ = derselbe Weg wie „So geht's“
  document.getElementById('tut').onclick = () => showFilm(); // Erklärfilm, danach auf Wunsch gleich eine geführte Partie
  document.getElementById('bdg')?.addEventListener('click', () => showBadges());
  document.getElementById('dropsave')?.addEventListener('click', () => { localStorage.removeItem('ls-host'); reHome(); });
  document.getElementById('resume')?.addEventListener('click', () => startHost({ resume: saved, prof: saved.anon ? anonProf() : getProf(), anon: saved.anon }));
  document.getElementById('rejoin')?.addEventListener('click', () => { if (last.anon) return startClient(last.code, last.anon, true); const n = getName(); if (n) startClient(last.code, n); });
  document.getElementById('rules').onclick = () => showRules();
  // Build 5: ruhige Startseite, „Spielen“ öffnet die Auswahl mit drei gleich großen Wegen
  const sheet = document.getElementById('psheet');
  const openSheet = () => { sheet.classList.remove('hidden'); requestAnimationFrame(() => sheet.classList.add('open')); sheet.querySelector('.pbig')?.focus({ preventScroll: true }); };
  document.getElementById('p-play').onclick = openSheet;
  document.getElementById('psback').onclick = () => { sheet.classList.remove('open'); sheet.classList.add('hidden'); };
  sheet.addEventListener('click', e => { if (e.target === sheet) document.getElementById('psback').click(); });
  if (playSheetOpen) { playSheetOpen = false; sheet.classList.remove('hidden'); sheet.classList.add('open'); }
}
let playSheetOpen = false;

// Auszeichnungen am Spielende (aus dem Spiel gezählt, siehe engine AWARDS)
function awardsHTML(v, go) {
  const A = go.awards || []; if (!A.length || v.mode === 'easy') return '';
  const why = { roar: a => T(a.val === 0 ? 'gleich im ersten Zug erfolgreich gebrüllt' : 'im {n}. Zug erfolgreich gebrüllt', { n: a.val + 1 }), switch: a => T('{n}× Switch', { n: a.val }), lucky: a => T('{n}× 0 oder 1 gezogen', { n: a.val }), night: a => T('Nacht mit {n} Punkten', { n: vn(a.val) }), twin: a => T('{n}× Löwenpaar oder Rudel', { n: a.val }), sneak: a => T('{n}× Sneak', { n: a.val }) };
  return `<div class="awards">${A.map((a, k) => { const d = AWARDS.find(x => x.k === a.k); return `<div class="aw" style="animation-delay:${.9 + k * .2}s"><span class="awi">${d.ic}</span><b>${T(d.n)}</b><span>${a.is.map(i => esc(i === v.me ? T('Du') : v.players[i].name)).join(' & ')}</span><small>${why[a.k](a)}</small></div>`; }).join('')}</div>`;
}
function showNews() {
  newsSeen();
  openModal(`<h2>✨ ${T('Was ist neu?')}</h2><div class="news">${NEWS.items.map(([ic, t]) => `<div><span>${ic}</span><p>${T(t)}</p></div>`).join('')}</div><button data-m="close" class="go">${T('Los geht’s!')}</button>`);
}
// Lebendiger Start-Löwe: blinzelt ab und zu, schaut dem Finger/Mauszeiger nach, schläft zwischen 22 und 6 Uhr (Tippen weckt ihn kurz)
let lionStop = null;
let homeShown = false;
// Logo neigt sich leicht zum Finger / zur Maus (3D), auf dem Handy auch mit der Lage des Geräts
function tiltLogo(btn) {
  const el = btn.querySelector('.tilt'); if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let raf = 0, tx = 0, ty = 0;
  const set = (x, y) => { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--rx', (-ty * 9).toFixed(2) + 'deg'); el.style.setProperty('--ry', (tx * 12).toFixed(2) + 'deg'); el.style.setProperty('--gx', (50 + tx * 40).toFixed(1) + '%'); }); };
  const mv = e => { if (!btn.isConnected) return off(); const r = btn.getBoundingClientRect(); set((e.clientX - r.left - r.width / 2) / 220, (e.clientY - r.top - r.height / 2) / 220); };
  const ori = e => { if (!btn.isConnected) return off(); if (e.gamma == null) return; set(e.gamma / 30, (e.beta - 45) / 30); };
  const off = () => { removeEventListener('pointermove', mv); removeEventListener('deviceorientation', ori); };
  addEventListener('pointermove', mv, { passive: true }); addEventListener('deviceorientation', ori, { passive: true });
  lionStop = off;
}
function liveLion(btn) {
  lionStop?.();
  const pu = btn.querySelector('.pu'); if (!pu) return tiltLogo(btn); let alive = true, bt = 0, wakeT = 0;
  const night = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
  const setSleep = () => btn.classList.toggle('sleep', night() && Date.now() > wakeT);
  setSleep();
  const blink = () => { if (!alive) return; if (!btn.isConnected) return stop(); if (!document.hidden && !btn.classList.contains('sleep')) { btn.classList.add('blink'); setTimeout(() => btn.classList.remove('blink'), 140); } setSleep(); bt = setTimeout(blink, 2600 + Math.random() * 4200); };
  bt = setTimeout(blink, 1800);
  const look = e => {
    if (!btn.isConnected) return stop();
    const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .5), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    pu.style.transform = `translate(${(dx / d * 3.2 * k).toFixed(2)}px,${(dy / d * 2 * k).toFixed(2)}px)`;
  };
  const wake = () => { wakeT = Date.now() + 60000; setSleep(); };
  btn.addEventListener('click', wake);
  addEventListener('pointermove', look, { passive: true }); addEventListener('pointerdown', look, { passive: true });
  const stop = () => { alive = false; clearTimeout(bt); removeEventListener('pointermove', look); removeEventListener('pointerdown', look); lionStop = null; };
  lionStop = stop;
}

// ---------- Spielen: Bots / Freunde / Online ----------
const LEVEL_NAME = { cub: 'Junges', lioness: 'Löwin', king: 'König' };
const LEVEL_WHO = { cub: 'verspielt, macht Fehler', lioness: 'merkt sich ihre Karten', king: 'zählt Karten, brüllt im richtigen Moment' };
// Erklärfilm: beim allerersten Öffnen von selbst (Start unten), sonst über #tut. „Jetzt ausprobieren“ startet eine Partie gegen Junges mit Tipps
const firstGame = name => { localStorage.setItem('ls-known', '1'); localStorage.removeItem('ls-tips'); startBots(name, { n: 1, lv: 'cub', mode: 'normal', nights: 3, house: houseOf(savedHouse()) }); };
function showFilm() {
  const typed = document.getElementById('nm')?.value.trim() || localStorage.getItem('ls-name') || '';
  explain({ askName: !typed, onDone: async (why, nm) => {
    const name = (nm || typed).slice(0, 16), f = document.getElementById('nm');
    if (nm) { localStorage.setItem('ls-name', nm); if (f) f.value = nm; await applyPreset(nm); }
    if (why === 'play') firstGame(name || T('Du'));
  } });
}
// Erste Partie gegen Bots: Wer noch nie gespielt hat, startet direkt gegen Junges, statt Einstellungen wählen zu müssen
function firstOr(name) {
  if (localStorage.getItem('ls-known') || (getProf().games || 0) > 0) return botDialog(name);
  firstGame(name);
}
function botDialog(name) {
  let n = +(localStorage.getItem('ls-botn') || 1), lv = localStorage.getItem('ls-botlv') || 'lioness', mode = getMode(), nights = savedNights(), house = houseOf(savedHouse()), hOpen = false, adj = false;
  const draw = () => {
    const sumLine = `${T(n === 1 ? '{n} Bot' : '{n} Bots', { n })} · ${lv === 'mix' ? T('Gemischt') : T(LEVEL_NAME[lv])} · ${md(mode).name}${mode !== 'easy' ? ' · ' + T('{n} Nächte', { n: nights }) : ''}`;
    if (!adj) {
      openModal(`<h2>🐾 ${T('Gegen Bots')}</h2><div class="bsum">${sumLine}</div>
        <div class="row"><button class="sec" id="badj">⚙️ ${T('Anpassen')}</button><button id="bgo" class="go">▶ ${T('Los geht’s!')}</button></div>
        <div class="row"><button class="sec small" data-m="close">${T('Zurück')}</button></div>`);
      document.getElementById('badj').onclick = () => { adj = true; draw(); };
      document.getElementById('bgo').onclick = go;
      return;
    }
    openModal(`<h2>🐾 ${T('Gegen Bots')}</h2>
      <h3>${T('Wie viele Bots?')}</h3><div class="row seg">${[1, 2, 3, 4].map(k => `<button class="sec ${k === n ? 'on' : ''}" data-bn="${k}">${k}</button>`).join('')}</div>
      <h3>${T('Wie stark?')}</h3><div class="lvls">${[...Object.keys(LEVEL_NAME), 'mix'].map(k => `<button class="sec lvl ${k === lv ? 'on' : ''}" data-lv="${k}"><b>${k === 'mix' ? '🎲 ' + T('Gemischt') : { cub: '🐾 ', lioness: '🦁 ', king: '👑 ' }[k] + T(LEVEL_NAME[k])}</b><small>${k === 'mix' ? T('Junges, Löwin und König') : T(LEVEL_WHO[k])}</small></button>`).join('')}</div>
      <h3>${T('Spielart')}</h3><div class="modes small">${modeCards(mode, 'data-bmode')}</div>
      ${mode !== 'easy' ? nightsRow(nights) : ''}
      ${houseRules(mode, house, true)}
      <div class="row"><button class="sec" data-m="close">${T('Zurück')}</button><button id="bgo" class="go">▶ ${T('Los geht’s!')}</button></div>`);
    $modal.querySelectorAll('[data-bn]').forEach(b => b.onclick = () => { n = +b.dataset.bn; draw(); });
    $modal.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { lv = b.dataset.lv; draw(); });
    $modal.querySelectorAll('[data-bmode]').forEach(b => b.onclick = () => { mode = b.dataset.bmode; draw(); });
    $modal.querySelectorAll('[data-nights]').forEach(b => b.onclick = () => { nights = +b.dataset.nights; localStorage.setItem('ls-nights', nights); draw(); });
    const hd = $modal.querySelector('details.house'); if (hd) { hd.open = hOpen; hd.ontoggle = () => { hOpen = hd.open; }; }
    $modal.querySelectorAll('[data-house]').forEach(b => b.onclick = () => { house[b.dataset.house] = !house[b.dataset.house]; localStorage.setItem('ls-house', JSON.stringify(house)); draw(); });
    bindHouseSets($modal, () => house, h => { house = h; localStorage.setItem('ls-house', JSON.stringify(house)); draw(); });
    document.getElementById('bgo').onclick = go;
  };
  const go = () => {
    localStorage.setItem('ls-botn', n); localStorage.setItem('ls-botlv', lv); localStorage.setItem('ls-mode', mode);
    const set = { n, lv, mode, nights, house }; localStorage.setItem('ls-botlast', JSON.stringify(set));
    closeModal(); startBots(name, set);
  };
  draw();
}
async function startBots(name, { n, lv, mode, nights, house, seed, weekly }) {
  // Build 4: In den ersten drei Partien gegen Bots hilft die Gedächtnisstütze (gesehene eigene Karten zeigen klein ihren Wert)
  const hs = houseOf(house); if (!weekly && (getProf().games || 0) < 3) hs.memo = true;
  startHost({ name, prof: getProf(), opts: { mode, nights, house: hs, local: true, ...(weekly ? { weekly } : {}) }, seed });
  await net.ready;
  const L = ['cub', 'lioness', 'king'];
  for (let i = 0; i < n; i++) net.addBot(lv === 'mix' ? L[(i + 1) % 3] : lv);
  net.start();
}
// Wochen-Challenge: jede Woche ein fester Kartenstapel (gleich für alle), 3 Nächte gegen Löwin und König; Bestwert bleibt auf dem Gerät
const weekKey = () => { const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); return `${y}-W${Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)}`; };
const getWeekly = () => { let w; try { w = JSON.parse(localStorage.getItem('ls-weekly')); } catch {} return w && w.wk === weekKey() ? w : { wk: weekKey(), best: null, tries: 0, won: false }; };
function weeklyHTML() {
  const w = getWeekly();
  return `<button class="panel weekly" id="weekly"><span class="wic">${gi('week')}</span><span><b>${T('Wochen-Challenge')}</b><small>${T('Gleiche Karten für alle diese Woche · 3 Nächte gegen Löwin und König')}</small></span><span class="wbest">${w.best === null ? T('Los!') : `${w.won ? '🏆' : '⭐'} ${w.best}`}</span></button>`;
}
const lastBots = () => { try { const x = JSON.parse(localStorage.getItem('ls-botlast')); return x && MODE[x.mode] && x.n >= 1 && x.n <= 4 ? x : null; } catch { return null; } };
// Zuletzt gespielt: Namen und Avatare der Mitspieler aus Freundesrunden (nicht Bots, nicht anonyme Online-Spiele), nur auf diesem Gerät
let recentGid = null, inviteNames = [];
const getRecent = () => { try { return JSON.parse(localStorage.getItem('ls-recent')) || []; } catch { return []; } };
function noteRecent(v) {
  if (!v.gid || v.watch || v.gid === recentGid || net?.local || net?.anon || v.phase === 'lobby') return;
  recentGid = v.gid;
  let r = getRecent();
  v.players.forEach((p, i) => { if (i === v.me || v.profs?.[i]?.bot) return; r = r.filter(x => x.n !== p.name); r.unshift({ n: p.name, av: v.profs?.[i]?.av ?? 0, t: Date.now() }); });
  try { localStorage.setItem('ls-recent', JSON.stringify(r.slice(0, 8))); } catch {}
}
function friendsDialog(name, code = '') {
  let mode = getMode();
  const recent = getRecent(), pick = new Set();
  const draw = () => {
    openModal(`<h2>👫 ${T('Mit Freunden')}</h2>
      ${recent.length ? `<h3>${T('Zuletzt gespielt')}</h3><div class="recent">${recent.map((r, i) => `<button class="sec small ${pick.has(i) ? 'on' : ''}" data-rc="${i}" aria-pressed="${pick.has(i)}">${AVATARS[r.av] || '🦁'} ${esc(r.n)}</button>`).join('')}</div><div class="muted small">${T('Tippe Namen an: Der Raum zeigt dir dann, wen du einladen wolltest.')}</div>` : ''}
      <h3>${T('Neuen Raum erstellen')}</h3><div class="modes small">${modeCards(mode, 'data-fmode')}</div>
      <button id="create" class="go">${T('Raum erstellen · {m}', { m: md(mode).name })}</button>
      <h3>${T('Oder mit Code beitreten')}</h3>
      <div class="row"><input id="code" maxlength="5" placeholder="ABCDE" value="${esc(code)}" style="text-transform:uppercase;letter-spacing:.2em;font-weight:700"><button id="join" class="sec">${T('Beitreten')}</button></div>
      <div class="muted small">👀 ${T('Läuft das Spiel schon, schaust du einfach zu.')}</div>
      <button class="sec" data-m="close">${T('Zurück')}</button>`);
    $modal.querySelectorAll('[data-fmode]').forEach(b => b.onclick = () => { code = document.getElementById('code').value; mode = b.dataset.fmode; draw(); });
    $modal.querySelectorAll('[data-rc]').forEach(b => b.onclick = () => { code = document.getElementById('code').value; const i = +b.dataset.rc; pick.has(i) ? pick.delete(i) : pick.add(i); draw(); });
    document.getElementById('create').onclick = () => { localStorage.setItem('ls-mode', mode); inviteNames = [...pick].map(i => recent[i].n); closeModal(); startHost({ name, prof: getProf(), opts: { mode, nights: savedNights(), timer: +(localStorage.getItem('ls-timer') || 0), house: houseOf(savedHouse()) } }); };
    document.getElementById('join').onclick = () => {
      const c = document.getElementById('code').value.trim().toUpperCase();
      if (!CODE_RE.test(c)) return toast(T('Ungültiger Code: 5 Zeichen, nur Buchstaben und Ziffern 2–9 (ohne I, L, O).'));
      closeModal(); startClient(c, name);
    };
  };
  draw();
}
function onlineDialog(name) {
  if (!MATCH_URL) {
    openModal(`<h2>🌍 ${T('Online')}</h2><p>${T('Bald kannst du hier mit einem Tipp gegen Spieler aus aller Welt antreten. Der Server dafür wird gerade eingerichtet.')}</p>
      <p class="muted">${T('Bis dahin: Spiel gegen Bots oder lade Freunde mit einem Code ein.')}</p>
      <div class="row"><button class="sec" data-m="close">${T('Zurück')}</button><button id="obot" class="go">🐾 ${T('Gegen Bots')}</button></div>`);
    document.getElementById('obot').onclick = () => botDialog(name);
    return;
  }
  let mode = getMode(), size = 2;
  const draw = () => {
    openModal(`<h2>🌍 ${T('Online')}</h2>
      <h3>${T('Wie viele am Tisch?')}</h3><div class="row seg">${[2, 3, 4].map(k => `<button class="sec ${k === size ? 'on' : ''}" data-os="${k}">${k}</button>`).join('')}</div>
      <h3>${T('Spielart')}</h3><div class="modes small">${modeCards(mode, 'data-omode')}</div>
      <div class="row"><button class="sec" data-m="close">${T('Zurück')}</button><button id="ogo" class="go">🔎 ${T('Mitspieler suchen')}</button></div>`);
    $modal.querySelectorAll('[data-os]').forEach(b => b.onclick = () => { size = +b.dataset.os; draw(); });
    $modal.querySelectorAll('[data-omode]').forEach(b => b.onclick = () => { mode = b.dataset.omode; draw(); });
    document.getElementById('ogo').onclick = () => quickMatch(name, mode, size);
  };
  draw();
}
// Schnelles Spiel: Warteschlange beim Matchmaking-Server, dann gemeinsamer Raumcode
// Fremde sehen bei der Online-Suche nur einen Zufallsnamen und keinen eigenen Spruch (kein freier Text an Unbekannte)
const anonName = () => T('Löwe') + ' ' + (100 + (crypto.getRandomValues(new Uint16Array(1))[0] % 900));
const anonProf = () => ({ ...getProf(), petName: '', motto: '' });
function quickMatch(realName, mode, size) {
  const name = anonName();
  let ws, done = false, t0 = Date.now(), timer;
  const stop = () => { done = true; clearInterval(timer); try { ws?.close(); } catch {} };
  const show = (have, need) => {
    const sec = Math.round((Date.now() - t0) / 1000);
    openModal(`<h2>🔎 ${T('Suche Mitspieler …')}</h2><div class="mwait"><div class="mlion">${lionSVG('wink', 1.3)}</div><b>${have} / ${need}</b><small>${T('{s} Sekunden', { s: sec })}</small></div>
      ${sec >= 20 ? `<p class="muted">${T('Gerade sind wenige online. Möchtest du so lange gegen Bots spielen?')}</p>` : ''}
      <div class="row"><button class="sec" id="mcancel">${T('Abbrechen')}</button>${sec >= 20 ? `<button id="mbots" class="go">🐾 ${T('Mit Bots spielen')}</button>` : ''}</div>`, 'match');
    document.getElementById('mcancel').onclick = () => { stop(); closeModal(); };
    document.getElementById('mbots')?.addEventListener('click', () => { stop(); closeModal(); localStorage.setItem('ls-botn', size - 1); botDialog(realName); });
  };
  let have = 1;
  try { ws = new WebSocket(`${MATCH_URL}?mode=${mode}&size=${size}&v=${encodeURIComponent(BUILD)}&name=${encodeURIComponent(name)}`); }
  catch { return toast(T('Der Online-Server ist gerade nicht erreichbar.')); }
  show(have, size);
  timer = setInterval(() => { if (modalKind === 'match') show(have, size); else stop(); }, 1000);
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.k === 'wait') { have = m.have; if (modalKind === 'match') show(have, size); }
    if (m.k === 'match' && typeof m.code === 'string' && CODE_RE.test(m.code)) {
      stop(); closeModal(); sfx('star');
      if (m.host) {
        startHost({ name, prof: anonProf(), code: m.code, opts: { mode, nights: 5 }, autoStart: size, anon: true });
      } else setTimeout(() => startClient(m.code, name, true), 1500);
    }
  };
  ws.onerror = ws.onclose = () => { if (!done) { stop(); closeModal(); toast(T('Der Online-Server ist gerade nicht erreichbar.')); } };
}
// ---------- Abzeichen, Tagesaufgabe, Klänge ----------
const badgeRow = p => { const e = earned(p); return e.length ? e.map(b => `<span title="${esc(T(b.name))}">${b.ic}</span>`).join('') + `<small>${e.length}/${BADGES.length}</small>` : `<small>🏅 ${T('Abzeichen sammeln')}</small>`; };
function showBadges() {
  const p = getProf(), have = new Set(earned(p).map(b => b.id));
  openModal(`<h2>🏅 ${T('Abzeichen')}</h2><div class="bgrid">${BADGES.map(b => `<div class="bdg ${have.has(b.id) ? 'got' : ''}"><span>${b.ic}</span><b>${T(b.name)}</b><small>${T(b.how)}</small></div>`).join('')}</div><button data-m="close">${T('Schließen')}</button>`);
}
function dailyHTML() {
  const d = daily();
  return `<div class="daily ${d.done ? 'done' : ''}"><span class="dst">${gi('daily', d.done ? 'done' : '')}</span><span><b>${T('Tagesaufgabe')}</b> ${T(d.task.t)}${d.task.need > 1 && !d.done ? ` <small>(${d.n}/${d.task.need})</small>` : ''}${d.done ? ` · <small>${T('geschafft!')}</small>` : ''}</span>${d.streak ? `<span class="streak" title="${T('Tage in Folge')}">${d.streak}<small>${T('Tage')}</small></span>` : ''}</div>`;
}
const audioBtns = () => `<div class="row two"><button class="sec small ${soundOn() ? 'on' : ''}" data-snd aria-pressed="${soundOn()}">${soundOn() ? '🔔' : '🔕'} ${T('Klänge')}: ${soundOn() ? T('an') : T('aus')}</button><button class="sec small ${musicWanted() ? 'on' : ''}" data-mus aria-pressed="${musicWanted()}">🎵 ${T('Musik')}: ${musicWanted() ? T('an') : T('aus')}</button></div>`;
function bindAudio(root, again) {
  root.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { setSound(!soundOn()); again(); });
  root.querySelectorAll('[data-mus]').forEach(b => b.onclick = () => { setMusic(!musicWanted()); again(); });
}
// Spiel-Ereignisse zählen (Abzeichen, Tagesaufgabe) und Erfolge feiern
function trackEv(ev, n = 1) {
  const p = getProf(); const r = track(p, ev, n); saveProf(p);
  for (const b of r.fresh) setTimeout(() => { toast(`${b.ic} ${T('Neues Abzeichen: {b}', { b: T(b.name) })}`, 3400); sfx('star'); }, 1200);
  if (r.dailyDone) setTimeout(() => { toast(`🌟 ${T('Tagesaufgabe geschafft!')} 🔥 ${daily().streak}`, 3600); fxConfetti(40); sfx('win'); }, 600);
}

const handlers = {
  onStatus: s => { status = s; renderStatus(); },
  onLobby: l => { if (!net) return; lobby = l; if (!l.started) renderLobby(); },
  onView: v => { if (!net) return; if (!view) closeExplain(); view = v; viewN++; noteRecent(v); render(); },
  onReveal: r => { if (r.cardId && r.v !== undefined) { seenIds.set(r.cardId, r.v); saveSeen(); } revealQueue.push(r); if (holoOn()) holoReady(cardKey(r)); clearTimeout(revealTimer); revealTimer = setTimeout(showReveals, 80); },
  onError: e => toast(T(e)),
  onFatal: e => { toast(T(e), 4000); localStorage.removeItem('ls-last'); home(); },
  onOutdated: (ver, code) => {
    net = null; home();
    openModal(`<h2>✨ ${T('Neue Version')}</h2><div>${T('Der Gastgeber spielt mit einer neueren Version von Lionstar. Damit du alle Zauber und Animationen hast, lade kurz neu.')}</div>
      <div class="row"><button id="mok">↻ ${T('Jetzt neu laden')}</button></div>`);
    document.getElementById('mok').onclick = () => reloadFresh(code);
  },
  onHostOld: () => toast(T('Der Gastgeber hat eine ältere Version – bitte beim Gastgeber die Seite neu laden.'), 6000),
};

async function reloadFresh(code) {
  try { const r = await navigator.serviceWorker?.getRegistration(); await Promise.race([r?.update(), new Promise(res => setTimeout(res, 2500))]); } catch {}
  location.replace(location.pathname + (code ? '?r=' + code : '') + location.hash);
}

function startHost(opts) {
  isHost = true;
  net = new Host(handlers, opts);
  net.paused = () => document.hidden || !$modal.classList.contains("hidden") || performance.now() < fxBusyUntil; // Bots warten, solange ein Fenster offen ist
  net.anon = !!opts.anon;
  if (opts.autoStart) {
    // Online-Spiel: sobald alle gefundenen Mitspieler im Raum sind, geht es los (nach 45 s auch mit weniger)
    const me = net, t0 = Date.now();
    const iv = setInterval(() => {
      if (net !== me || me.state) return clearInterval(iv);
      const n = me.seats.length;
      if (n >= opts.autoStart || (n >= 2 && Date.now() - t0 > 45000)) { clearInterval(iv); me.start(); }
    }, 700);
  }
  history.replaceState(null, '', location.pathname);
  renderLobby();
}
function startClient(code, name, anon = false) {
  isHost = false;
  localStorage.setItem('ls-last', JSON.stringify(anon ? { code, anon: name } : { code }));
  net = new Client(handlers, { code, name, prof: anon ? anonProf() : getProf(), fp: code === pre ? preFp : null });
  net.anon = anon;
  history.replaceState(null, '', location.pathname);
  $app.innerHTML = `<div class="home"><h2>${T('Raum {c}', { c: esc(code) })}</h2><div class="statusline" id="st">${T('Verbinde …')}</div><button class="sec" id="back">${T('Zurück')}</button></div>`;
  document.getElementById('back').onclick = leave;
}

function leave() {
  heartbeat(false);
  inviteNames = [];
  const go = () => { if (isHost) net?.close(); else { net?.close(); localStorage.removeItem('ls-last'); } home(); };
  if (isHost && net?.local && view && view.phase !== 'gameOver') return confirmModal(T('Spiel beenden?'), T('Die Partie gegen die Bots wird beendet.'), T('Beenden'), go);
  if (isHost && view && view.phase !== 'gameOver') return confirmModal(T('Raum schließen?'), T('Das Spiel endet für alle Mitspieler.'), T('Schließen'), go);
  go();
}

function renderStatus() {
  const el = document.getElementById('st');
  if (el) { el.textContent = net?.local ? '' : status === 'online' ? T('verbunden') : T(status); el.classList.toggle('bad', status !== 'online'); }
}

// ---------- Lobby ----------
// Spiellänge: 3 Nächte = kurzes Spiel (ca. 10 Minuten), 5 = Standard, 8 = lang
const savedNights = () => [3, 5, 8].includes(+localStorage.getItem('ls-nights')) ? +localStorage.getItem('ls-nights') : 5;
// Hausregeln: vor dem Spiel ein- und ausschaltbar, alle sehen sie
const HOUSE_RULES = [['twins', '🦁', 'Löwenpaar und Rudel'], ['magic', '✨', 'Zauberkarten'], ['memo', '🧠', 'Gedächtnisstütze'], ['preview', '🔮', 'Brüll-Vorschau'], ['brave', '💪', 'Löwenmut (−3)'], ['zero', '🌟', 'Stern-Bonus (−5)'], ['fast', '⚡', 'Schnelle Nacht']];
const savedHouse = () => { try {
  const h = JSON.parse(localStorage.getItem('ls-house')) || {};
  // Brüll-Vorschau ist seit Build 2 standardmäßig aus (Kritik 9): alte gespeicherte Einstellungen einmal zurücksetzen
  if (localStorage.getItem('ls-hv') !== '2') { delete h.preview; localStorage.setItem('ls-house', JSON.stringify(h)); localStorage.setItem('ls-hv', '2'); }
  return h; } catch { return {}; } };
const houseOf = h => ({ twins: true, magic: true, memo: false, preview: false, brave: false, zero: false, fast: false, ...(h || {}) });
const houseRules = (mode, h, edit) => {
  const list = HOUSE_RULES.filter(([k]) => k !== 'magic' || mode === 'adv');
  if (mode === 'easy') return '';
  if (!edit) { const on = list.filter(([k]) => houseOf(h)[k]); return `<div class="muted hrsum">${T('Hausregeln:')} ${on.length ? on.map(([, i, n]) => i + ' ' + T(n)).join(' · ') : T('keine')}</div>`; }
  return `<details class="house"><summary>🏠 ${T('Hausregeln')} <small>${list.filter(([k]) => houseOf(h)[k]).map(([, i]) => i).join(' ')}</small></summary><div class="hrules">${list.map(([k, i, n]) => `<button class="sec small ${houseOf(h)[k] ? 'on' : ''}" data-house="${k}" aria-pressed="${!!houseOf(h)[k]}">${i} ${T(n)}</button>`).join('')}</div><div class="muted small">${T('Gedächtnisstütze: deine gesehenen Karten zeigen ihren Wert klein, nur für dich.')}<br>${T('Löwenmut: Wer mit einer nie gesehenen Karte brüllt und gewinnt, bekommt −3.')}<br>${T('Stern-Bonus: Eine Nacht mit genau 0 gibt −5.')}<br>${T('Schnelle Nacht: Nur 30 Karten. Ist der Stapel leer, hat jeder noch einen Zug.')}</div>${isPlus() ? hsetsHTML(list) : ''}</details>`;
};
// Eigene Hausregel-Sets (Plus): bis zu 3 speichern, mit einem Tipp wählen
const hsetsHTML = list => { const S = houseSets(); return `<div class="hsets"><span class="muted small">📝 ${T('Deine Sets:')}</span>${S.map((x, i) => `<span class="hset"><button class="sec small" data-hset="${i}">${esc(x.name)} <small>${list.filter(([k]) => houseOf(x.house)[k]).map(([, ic]) => ic).join('')}</small></button><button class="x" data-hdel="${i}" aria-label="${T('Löschen')}">✕</button></span>`).join('')}<button class="sec small" data-hsave>💾 ${T('Speichern')}</button></div>`; };
function bindHouseSets(root, cur, set) {
  root.querySelectorAll('[data-hset]').forEach(b => b.onclick = () => set(houseOf(houseSets()[+b.dataset.hset].house)));
  root.querySelectorAll('[data-hdel]').forEach(b => b.onclick = () => { dropHouseSet(+b.dataset.hdel); set(cur()); });
  root.querySelectorAll('[data-hsave]').forEach(b => b.onclick = () => { const n = houseSets().length; saveHouseSet(T('Set {n}', { n: Math.min(3, n + 1) }), cur()); toast('💾 ' + T('Hausregeln gespeichert')); set(cur()); });
}
let lobbyHouseOpen = false;
const nightsRow = cur => `<div class="row nights"><span class="muted">${T('Länge:')}</span>${[3, 5, 8].map(k => `<button class="sec ${cur === k ? 'on' : ''}" data-nights="${k}">${k === 3 ? '⚡ ' : ''}${T('{n} Nächte', { n: k })}</button>`).join('')}</div>`;
let lobbyMoreOpen = false;
function renderLobby() {
  if (view) return;
  const code = lobby?.code || net?.code || '…';
  const players = lobby?.players || [];
  const opts = lobby?.opts || net?.opts || { mode: 'normal', nights: 5 };
  const link = `${BASE_URL}?r=${code}${net?.fp ? '#h=' + net.fp : ''}`;
  $app.innerHTML = `<div class="home">
    <h2>${T('Raum')}</h2>
    <div class="panel"><div class="code">${esc(code)}</div>
      <div class="muted" style="text-align:center">${T('Code an deine Freunde schicken – oder den Link teilen.')}</div>
      ${inviteNames.length && isHost ? `<div class="invhint">💌 ${T('Schick den Link an: {n}', { n: inviteNames.map(esc).join(', ') })}</div>` : ''}
      <button id="share" class="sec">${T('Einladungslink teilen')}</button>
      ${net?.local ? '' : `<details class="qrbox"><summary>📱 ${T('QR-Code zum Einscannen')}</summary>${qrSVG(link)}</details>`}</div>
    ${isHost ? `<button id="start" class="go" ${players.length < 2 ? 'disabled' : ''}>${T('Spiel starten')}</button>` : `<div class="muted" style="text-align:center">${T('Warte, bis der Gastgeber startet …')}</div><button class="sec" id="lobtut">${T("So geht's")}</button>`}
    <div class="panel"><div class="muted">${T('Spieler ({n}/5)', { n: players.length })}</div>
      <ul class="plist">${players.map(p => `<li>${plate(p.prof, p.name, { dot: !!p.online, extra: p.token === 'host' ? `<span class="host">${T('Gastgeber')}</span>` : '' })}
      ${isHost && p.token !== 'host' ? `<button class="x" data-kick="${esc(p.token)}">✕</button>` : ''}</li>`).join('')}</ul></div>
    ${isHost && players.length < 5 ? `<div class="row addbot"><span class="muted">🐾 ${T('Bot dazu:')}</span>${Object.keys(LEVEL_NAME).map(k => `<button class="sec small" data-addbot="${k}">${T(LEVEL_NAME[k])}</button>`).join('')}</div>` : ''}
    <details class="panel lmore"${lobbyMoreOpen || !isHost ? ' open' : ''}><summary class="muted">${T('Spielart')}: <b>${md(opts.mode).name}</b>${opts.mode !== 'easy' ? ' · ' + T('{n} Nächte', { n: +opts.nights || 0 }) : ''}</summary>
      ${isHost ? `<div class="modes small">${modeCards(opts.mode, 'data-lmode')}</div>
        ${opts.mode !== 'easy' ? nightsRow(opts.nights) : `<div class="muted">${T('3 Runden, je 6 Züge')}</div>`}
        ${houseRules(opts.mode, opts.house, true)}
        <div class="row nights tm"><span class="muted">🏆 ${T('Spieleabend:')}</span>${[0, 3, 5].map(k => `<button class="sec ${(opts.evening || 0) === k ? 'on' : ''}" data-eve="${k}">${k ? T('{n} Spiele', { n: k }) : T('aus')}</button>`).join('')}</div>
        ${net?.local ? '' : `<div class="row nights tm"><span class="muted">⏱ ${T('Zugzeit:')}</span>${[0, 30, 60].map(k => `<button class="sec ${(opts.timer || 0) === k ? 'on' : ''}" data-timer="${k}">${k ? T('{n} s', { n: k }) : T('aus')}</button>`).join('')}</div>`}`
      : `<div class="lmode"><b>${md(opts.mode).name}</b> · ${md(opts.mode).who}${opts.mode !== 'easy' ? ' · ' + T('{n} Nächte', { n: +opts.nights || 0 }) : ' · ' + T('3 Runden')}${opts.timer ? ' · ⏱ ' + T('{n} s', { n: +opts.timer || 0 }) : ''}${opts.evening ? ' · 🏆 ' + T('Spieleabend: {n} Spiele', { n: +opts.evening || 0 }) : ''}</div>${houseRules(opts.mode, opts.house, false)}`}</details>
    <div class="statusline" id="st"></div>
    <button class="sec" id="back">${T(isHost ? 'Raum schließen' : 'Raum verlassen')}</button>
  </div>`;
  renderStatus();
  document.getElementById('share').onclick = async () => {
    try {
      await shareLink({ title: APP, text: T('Spiel Lionstar mit! Raumcode: {c}', { c: code }), url: link });
    } catch {}
  };
  $app.querySelectorAll('[data-lmode]').forEach(b => b.onclick = () => { localStorage.setItem('ls-mode', b.dataset.lmode); net.setOpts({ ...opts, mode: b.dataset.lmode }); });
  $app.querySelectorAll('[data-nights]').forEach(b => b.onclick = () => { localStorage.setItem('ls-nights', b.dataset.nights); net.setOpts({ ...opts, nights: +b.dataset.nights }); });
  const lhd = $app.querySelector('details.house'); if (lhd) { lhd.open = lobbyHouseOpen; lhd.ontoggle = () => { lobbyHouseOpen = lhd.open; }; }
  $app.querySelectorAll('[data-house]').forEach(b => b.onclick = () => { const h = houseOf(opts.house); h[b.dataset.house] = !h[b.dataset.house]; localStorage.setItem('ls-house', JSON.stringify(h)); net.setOpts({ ...opts, house: h }); });
  bindHouseSets($app, () => houseOf(opts.house), h => { localStorage.setItem('ls-house', JSON.stringify(h)); net.setOpts({ ...opts, house: h }); });
  $app.querySelectorAll('[data-eve]').forEach(b => b.onclick = () => net.setOpts({ ...opts, evening: +b.dataset.eve }));
  $app.querySelectorAll('[data-timer]').forEach(b => b.onclick = () => { localStorage.setItem('ls-timer', b.dataset.timer); net.setOpts({ ...opts, timer: +b.dataset.timer }); });
  document.getElementById('start')?.addEventListener('click', () => net.start());
  document.getElementById('lobtut')?.addEventListener('click', () => explain({ lobby: true }));
  const lmore = $app.querySelector('details.lmore'); if (lmore) lmore.ontoggle = () => { lobbyMoreOpen = lmore.open; };
  document.getElementById('back').onclick = leave;
  $app.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => net.kick(b.dataset.kick));
  $app.querySelectorAll('[data-addbot]').forEach(b => b.onclick = () => net.addBot(b.dataset.addbot));
}

// ---------- Spieltisch ----------
let swapT = 0, swapAt = 0;
let endBusy = false, endBusyT = 0; // Build 5: „Nächste Nacht“/„Neues Spiel“ erst, wenn die Wertung beim Gastgeber durch ist (+3 s), sonst verpassten andere sie
function send(action) { clearTimeout(swapT); sel = []; net.send(action); }

// ---------- Alles passt auf einen Bildschirm ----------
// Prüft nach jedem Zeichnen, ob etwas übersteht (Mitte, Mitspieler, eigene Hand), blendet erst Tipp und Protokoll aus
// und verkleinert dann die Karten stufenlos, bis nichts mehr überlappt. Ergebnis wird je Lage zwischengespeichert.
const fitCache = new Map();
// Messung ohne Transformationen (laufende Animationen sollen das Ergebnis nicht verfälschen)
function lay(el, t) { let top = 0, e = el; while (e && e !== t) { top += e.offsetTop; e = e.offsetParent; } return { top, bottom: top + el.offsetHeight }; }
function overflows(t) {
  const H = t.clientHeight;
  for (const sel of ['.center', '.opps', '.mine', '.actions']) {
    const box = t.querySelector(sel); if (!box) continue;
    const r = lay(box, t);
    if (r.bottom > H + 1) return true;
    for (const ch of box.children) { if (!ch.offsetHeight || ch.classList.contains('tpet')) continue; const c = lay(ch, t); if (c.top < r.top - 1 || c.bottom > r.bottom + 1) return true; }
  }
  return false;
}
let fitT = 0;
document.fonts?.ready.then(() => { fitCache.clear(); fitTable(); });
function fitTable() {
  const t = $app.querySelector('.table'); if (!t || t.classList.contains('aiming')) return;
  const key = [innerWidth, innerHeight, t.className.replace(' scrolly', ''), t.querySelectorAll('.card').length, t.querySelector('.prompt')?.textContent.length >> 4, !!t.querySelector('.drawnbox'), document.documentElement.className].join('|');
  const hit = fitCache.get(key);
  const apply = ([fit, tight, scroll]) => { t.style.setProperty('--fit', fit); t.classList.toggle('tight', tight >= 1); t.classList.toggle('tight2', tight >= 2); t.classList.toggle('scrolly', !!scroll); };
  if (hit) { apply(hit); if (!overflows(t)) return; } // Zwischenspeicher passt nicht immer (z. B. anderer Zeilenumbruch): dann neu messen
  // Laptop/Tablet quer: Karten bewusst etwas kleiner als der verfügbare Platz, damit Tisch und Hintergrund Luft haben
  const cap = innerWidth >= 900 && innerWidth > innerHeight ? .75 : 1;
  let best = [cap, 0];
  apply(best);
  if (overflows(t)) {
    best = null;
    for (const tight of [0, 1, 2]) {
      apply([cap, tight]); if (!overflows(t)) { best = [cap, tight]; break; }
      apply([.5, tight]); if (overflows(t)) continue;
      let lo = .5, hi = cap; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; apply([m, tight]); if (overflows(t)) hi = m; else lo = m; }
      lo = Math.max(.5, lo - .012); // kleiner Puffer gegen Rundung beim nächsten Zeichnen
      if (lo >= cap * .78 || tight === 2) { best = [lo, tight]; break; }
      best = best || [lo, tight];
    }
    best = best || [.5, 2];
    apply(best);
    // Sehr kleine Bildschirme (z. B. iPhone SE mit 5 Spielern): Passt es selbst ganz klein nicht, darf der Tisch scrollen,
    // statt dass sich Hinweistext, Stapel und eigene Karten überdecken.
    if (overflows(t)) { best = [.5, 2, 1]; apply(best); }
  }
  // Hochkant auf dem Handy: Ist noch Platz, werden die Karten größer, damit der ganze Bildschirm genutzt wird
  if (!best[2] && best[0] >= cap && innerWidth < 700 && innerHeight > innerWidth) {
    const wide = () => [...t.querySelectorAll('.hand, .opps, .opp, .piles')].some(h => h.scrollWidth > h.clientWidth + 1 || h.getBoundingClientRect().right > t.getBoundingClientRect().right + 1 || h.getBoundingClientRect().left < t.getBoundingClientRect().left - 1);
    let lo = best[0], hi = 1.3;
    apply([hi, best[1]]);
    if (overflows(t) || wide()) { for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; apply([m, best[1]]); if (overflows(t) || wide()) hi = m; else lo = m; } lo = Math.max(best[0], lo - .015); }
    else lo = hi;
    best = [+lo.toFixed(3), best[1]]; apply(best);
  }
  if (fitCache.size > 60) fitCache.clear();
  fitCache.set(key, best);
}
addEventListener('resize', () => { fitCache.clear(); fitTable(); });

// ---------- Zauber-Effekte für Aktionen der Mitspieler ----------
const $card = (p, c) => document.querySelector(`.card[data-p="${p}"][data-c="${c}"]`);
const $seat = p => document.querySelector(`[data-p="${p}"].opp, [data-p="${p}"].mine`);
// Positionen vor dem Neuzeichnen merken, damit Karten von ihrem alten Platz losfliegen können
let oldRects = new Map();
function snapRects() {
  oldRects = new Map();
  document.querySelectorAll('.card[data-p][data-c]').forEach(el => oldRects.set(`c${el.dataset.p}:${el.dataset.c}`, el.getBoundingClientRect()));
  for (const [k, q] of [['deck', '.pile.deck .card'], ['disc', '.pile.disc .card'], ['drawn', '.drawnbox:not(.ghost) .card']]) { const el = document.querySelector(q); if (el) oldRects.set(k, el.getBoundingClientRect()); }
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
// Karten, auf die gerade eine Karte zufliegt, bleiben unsichtbar, bis sie landet – auch wenn zwischendurch neu gezeichnet wird
const hiddenTill = new Map(); // Schlüssel ('disc', 'drawn', 'p:c') → Zeitpunkt
const hideKey = el => el.closest('.pile.disc') ? 'disc' : el.closest('.drawnbox:not(.ghost)') ? 'drawn' : el.dataset.p !== undefined ? el.dataset.p + ':' + el.dataset.c : null;
const byKey = k => k === 'disc' ? document.querySelector('.pile.disc .card') : k === 'drawn' ? document.querySelector('.drawnbox:not(.ghost) .card') : $card(...k.split(':'));
function hideUntil(el, ms) {
  if (!(el instanceof Element) || !el.classList.contains('card') || reduced.matches) return;
  const k = hideKey(el); if (!k) return;
  const until = Math.max(hiddenTill.get(k) || 0, performance.now() + ms);
  hiddenTill.set(k, until); el.style.opacity = '0';
  setTimeout(() => {
    if ((hiddenTill.get(k) || 0) > performance.now() + 20) return; // ein späterer Flug hält die Karte noch versteckt
    hiddenTill.delete(k); const n = byKey(k); if (n) { n.style.opacity = ''; impact(n); }
  }, until - performance.now());
}
function reHide() { const now = performance.now(); for (const [k, t] of hiddenTill) { if (t <= now) { hiddenTill.delete(k); continue; } const n = byKey(k); if (n) n.style.opacity = '0'; } }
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
const backImg = () => `<div class="card back" style="--card-w:100%;width:100%">${cardMarkup(null)}</div>`;
const faceImg = c => !isFace(c) ? backImg() : `<div class="card face" style="--card-w:100%;width:100%">${cardMarkup(c)}</div>`;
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
    }, 240);
    setTimeout(() => { clearInterval(trail); g.remove(); glitter(to, 10); }, ms);
  }, delay);
}
// Karte anheben und leuchten lassen (wird gerade angesehen / getauscht)
function liftCard(el, ms = 1700, cls = 'lifted') {
  if (!(el instanceof Element) || !el.isConnected || reduced.matches) return;
  el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms);
}
// Aktionskarte groß in der Mitte zeigen
// Zauberkarte groß in der Mitte zeigen
function spotlight(fromRect, card, ab, sub) {
  if (reduced.matches) return;
  const d = document.createElement('div'); d.className = 'spot';
  d.innerHTML = `<div class="rays"></div><div class="spotcard">${faceImg(card)}</div><div class="spott">${AB[ab]?.icon || '✨'} ${esc(AB[ab]?.name || '')}!</div><div class="spots">${esc(sub)}</div>`;
  $fx.appendChild(d);
  const c = d.querySelector('.spotcard');
  const r = c.getBoundingClientRect(), f = rectOf(fromRect) || r;
  const dx = ctr(f).x - ctr(r).x, dy = ctr(f).y - ctr(r).y, sc = f.width / r.width;
  c.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc}) rotateY(0)` }, { transform: 'translate(0,0) scale(1.08) rotateY(360deg)', offset: .3 },
    { transform: 'translate(0,0) scale(1)', offset: .4 }, { transform: 'translate(0,0) scale(1)', offset: .82 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .3 }],
    { duration: 2000, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
  setTimeout(() => glitter(c, 10), 500);
  setTimeout(() => d.remove(), 2000);
}

// ---------- Regenbogenbrücke: Karte oder Symbol schwebt magisch darüber ----------
const RAINBOW = ['#ff6b8b', '#ffa05e', '#ffd84d', '#7fdc8a', '#5ec8f2', '#8b8bff', '#c77dff'];

function rainbowBridge(from, to, ms = 2600) {
  const a = rectOf(from), b = rectOf(to);
  if (!a || !b || reduced.matches) return null;
  const A = ctr(a), B = ctr(b);
  const dist = Math.hypot(B.x - A.x, B.y - A.y);
  const h = Math.min(innerHeight * .28, 50 + dist * .45);
  const mx = (A.x + B.x) / 2, my = Math.min(A.y, B.y) - h;
  const d = `M${A.x},${A.y} Q${mx},${my} ${B.x},${B.y}`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'rainbow'); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
  // ruhig und schmal: zarter Regenbogen ohne Weichzeichner (der kostete auf Handys viel Leistung)
  const bands = RAINBOW.map((c, i) => `<path d="${d}" pathLength="1" stroke="${c}" stroke-width="${((RAINBOW.length - i) * 2.2).toFixed(1)}" />`).join('');
  svg.innerHTML = `<g class="bands" fill="none" stroke-linecap="round" opacity=".7"><path d="${d}" pathLength="1" stroke="#fff" stroke-width="20" opacity=".18"/>${bands}<path d="${d}" pathLength="1" stroke="#fff" stroke-width="1.6" opacity=".85"/></g>`;
  svg.style.animationDuration = ms + 'ms';
  $fx.appendChild(svg);
  const path = svg.querySelector('path');
  const len = path.getTotalLength();
  // Wolken-Puffs an beiden Enden und Feenstaub entlang des Bogens
  for (const P of [A, B]) { const c = document.createElement('div'); c.className = 'puff'; c.style.left = P.x + 'px'; c.style.top = P.y + 'px'; c.style.animationDuration = ms + 'ms'; $fx.appendChild(c); setTimeout(() => c.remove(), ms); }
  const dust = setInterval(() => {
    const pt = path.getPointAtLength(Math.random() * len);
    fairy(pt.x + (Math.random() * 30 - 15), pt.y + (Math.random() * 30 - 15));
  }, 320);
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
      const bob = Math.sin(t * Math.PI * 2) * 4, sc = 1 + Math.sin(t * Math.PI) * .22, rot = Math.sin(t * Math.PI * 2) * 6;
      g.style.transform = `translate(${p.x}px, ${p.y + bob}px) translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`;
      if (Math.random() < .07) fairy(p.x + (Math.random() * 24 - 12), p.y + (Math.random() * 24 - 12), true);
      if (t < 1) requestAnimationFrame(step); else { g.remove(); if (to) glitter(to, 12); }
    };
    requestAnimationFrame(step);
  }, start);
}


let spotUntil = 0;
// Kritik 12: was hat der Gegner zuletzt getan? Kleines Schild am Platz; der nächste Bot wartet, bis die Meldung zu sehen war
const lastAct = new Map(); let lastActKey = '', fxBusyUntil = 0;
const FX_BUSY = { exchange: 1700, discard: 1100, twin: 1900, glance: 1300, prowl: 2600, pounce: 2700, call: 3000, wunschruf: 2700, magic: 2000, eclipse: 2000, constellation: 2000, pranke: 1500 };
function noteAct(f, v, pv) {
  const key = v.gid + ':' + v.round; if (key !== lastActKey) { lastActKey = key; lastAct.clear(); }
  fxBusyUntil = performance.now() + (FX_BUSY[f.kind] || 0);
  if (f.p === undefined || f.p === v.me && !v.watch) return;
  const nm = i => esc(v.players[i]?.name || '');
  const t = {
    exchange: () => f.from === 'discard' ? T('nahm die {v}', { v: vn(pv?.discardTop?.v ?? '?') }) : '↔ ' + T('Karte {i}', { i: f.i + 1 }),
    discard: () => T('warf {v} ab', { v: vn(v.discardTop?.v ?? '?') }),
    twin: () => f.ok ? T('Paar ✓') : T('Paar ✗, +1 Karte'),
    glance: () => '👁 Check', prowl: () => '👀 ' + T('Sneak bei {n}', { n: f.tp === v.me ? T('dir') : nm(f.tp) }),
    pounce: () => '🔄 ' + T('Switch mit {n}', { n: f.tp === v.me ? T('dir') : nm(f.tp) }), call: () => T('brüllt!'),
  }[f.kind];
  if (!t && !['magic', 'wunschruf', 'eclipse', 'constellation', 'komet', 'brueller', 'pranke'].includes(f.kind)) return;
  lastAct.set(f.p, t ? t() : '✨ ' + T('Zauberkarte'));
  const nmEl = document.querySelector(`.opp[data-p="${f.p}"] .nm`);
  if (nmEl) { nmEl.querySelector('.lastact')?.remove(); nmEl.insertAdjacentHTML('beforeend', lastActTag(f.p)); }
}
const lastActTag = pi => lastAct.has(pi) ? `<span class="lastact">${lastAct.get(pi)}</span>` : '';
// Themen B und C: Der Raum antwortet auf Aktionen mit einer Lichtwelle, beim Brüllen besonders stark
function worldFx(f, v) {
  if (['call', 'roar', 'brueller'].includes(f.kind)) worldRoar();
  else worldPulse($app.querySelector(`.opp[data-p="${f.p}"]`) || $app.querySelector('.piles'), ['draw', 'discard'].includes(f.kind) ? .5 : 1);
}
function playFx(f, v, pv) {
  // Effekte erst, wenn das Rampenlicht fertig ist – nichts soll sich überschneiden
  const wait = ['prowl', 'pounce', 'glance', 'wunschruf', 'eclipse', 'brueller', 'komet'].includes(f.kind) ? Math.max(0, spotUntil - performance.now()) : 0;
  if (wait > 30) { setTimeout(() => playFx2(f, v, pv), wait); return; }
  playFx2(f, v, pv);
}
function playFx2(f, v, pv) {
  if (isWorld()) worldFx(f, v);
  sfx(f.kind, v.profs?.[f.p]?.px?.voice);
  const mine = f.p === v.me && !v.watch;
  const P = v.players[f.p];
  const deck = document.querySelector('.pile.deck .card'), disc = document.querySelector('.pile.disc .card');
  const seat = $seat(f.p);
  const drawnEl = document.querySelector('.drawnbox:not(.ghost) .card');
  const old = k => oldRects.get(k);
  const pubTop = v.discardTop;
  if (f.kind === 'draw') {
    const src = f.from === 'deck' ? deck : disc;
    if (f.from === 'deck') fly(src, drawnEl || seat, backImg(), 850, v.drawn?.v !== undefined ? { endHtml: faceImg(v.drawn) } : {});
    else fly(old('disc') || src, drawnEl || seat, faceImg(pv?.discardTop), 850);
    glitter(src, 8);
    if (mine) haptic('draw'); // sanfter Stups beim Ziehen
    if (mine && f.from === 'deck' && v.drawn?.v === 0 && v.drawn.m === undefined) setTimeout(() => { const d = document.querySelector('.drawnbox') || drawnEl; glitter(d, 22, '🌟'); luckyStars(); sfx('star'); buzz([20, 40, 20]); fxBanner('🌟 ' + T('Eine Null! Die beste Karte im Spiel.'), 'soft'); }, 900);
  } else if (f.kind === 'discard') {
    if (mine) haptic('place');
    const from = old('drawn') || (mine ? document.querySelector('.piles') : seat);
    fly(from, disc, faceImg(pubTop), 750, { arc: .6 });
    // Build 5: keine Großansage mehr für Aktionen der Mitspieler (stand im Weg); die Zeile über dem Hinweis sagt, was passiert
  } else if (f.kind === 'magic') {
    // Zauberkarte vom Stapel: für alle groß zeigen
    spotUntil = performance.now() + 2000;
    spotlight(deck, { m: f.m }, f.m, mine ? `${T('Du')}: ${abT(f.m).text}` : `${P.name}: ${abT(f.m).text}`);
    if (mine) hapticSeq([['place', 0], ['tap', 140]]);
  } else if (f.kind === 'exchange') {
    const src = f.from === 'deck' ? (old('drawn') || deck) : (old('drawn') || old('disc') || disc);
    const tgt = $card(f.p, f.i);
    const nc = v.players[f.p].cards[f.i];
    const newHtml = isFace(nc) ? faceImg(nc) : (mine && pv?.drawn?.v !== undefined ? faceImg(pv.drawn) : backImg());
    fly(old(`c${f.p}:${f.i}`) || tgt, disc, backImg(), 800, { endHtml: faceImg(pubTop), arc: -.7 });
    fly(src, tgt, newHtml, 850, { endHtml: isFace(nc) || v.mode === 'easy' && mine ? null : backImg(), delay: 380 });
    if (mine) hapticSeq([['tap', 0], ['place', 1150]]); // Karte geht weg, neue Karte landet
  } else if (f.kind === 'startPeek') {
    setTimeout(() => (f.idx || []).forEach(i => liftCard($card(f.p, i), 900, 'peeking')), 200);
  } else if (f.kind === 'glance') {
    const c = $card(f.p, f.i);
    glitter(c, 12, '🌙'); liftCard(c, 1400, 'peeking'); if (mine) haptic('flip');
  } else if (f.kind === 'prowl') {
    const c = $card(f.tp, f.ti);
    const br = rainbowBridge(seat || disc, c, 2600);
    floatAlong(br, '<span>🐾</span>', { start: 450, ms: 1300, cls: 'orb' });
    setTimeout(() => { liftCard(c, 1600, 'peeking'); glitter(c, 12); }, 1750);
    if (!mine && f.tp === v.me) fxBanner('🐾 ' + (f.tp === v.me ? T('{n} schaut sich deine Karte {i} an', { n: P.name, i: f.ti + 1 }) : T('{n} schaut bei {t}', { n: P.name, t: v.players[f.tp].name })), 'soft');
  } else if (f.kind === 'pounce' || (f.kind === 'wunschruf' && !f.miss)) {
    if (mine || f.tp === v.me) hapticSeq([['tap', 0], ['swap', 700]]);
    const a = $card(f.p, f.own), b = $card(f.tp, f.ti);
    const ra = old(`c${f.p}:${f.own}`) || rectOf(a), rb2 = old(`c${f.tp}:${f.ti}`) || rectOf(b);
    const br = rainbowBridge(ra, rb2, 3000);
    const w = Math.min(ra?.width || 60, 80);
    const look = c => isFace(c) ? faceImg(c) : backImg();
    floatAlong(br, look(v.players[f.tp].cards[f.ti]), { start: 500, ms: 1700, to: b, w, cls: 'cardfloat' });
    floatAlong(br, look(v.players[f.p].cards[f.own]), { start: 500, ms: 1700, reverse: true, to: a, w, cls: 'cardfloat' });
    if (f.kind === 'wunschruf') fxBanner('✨ ' + (mine ? T('Du bekommst die {v} von {t}', { v: vn(f.val), t: v.players[f.tp].name }) : T('{n} bekommt die {v} von {t}', { n: P.name, v: vn(f.val), t: v.players[f.tp].name })), 'soft');
    else if (!mine && f.tp === v.me) fxBanner('🦁 ' + T('{n} schnappt sich deine Karte {i}', { n: P.name, i: f.ti + 1 }), 'soft');
  } else if (f.kind === 'wunschruf') {
    fxBanner('✨ ' + T('{n} wünscht sich eine {v} – niemand hat sie', { n: mine ? T('Du') : P.name, v: vn(f.val) }), 'soft');
  } else if (f.kind === 'twin') {
    const lbl = T(f.idx.length >= 3 ? 'Rudel' : 'Löwenpaar');
    const from = old('drawn') || (f.from === 'deck' ? deck : disc);
    if (f.ok) {
      f.idx.forEach((i, k) => fly(old(`c${f.p}:${i}`) || seat, disc, faceImg({ v: f.v }), 800, { arc: -.6, delay: k * 140 }));
      fly(from, $card(f.p, f.idx[0]), backImg(), 850, { delay: 300 });
      setTimeout(() => { glitter(seat, f.idx.length >= 3 ? 30 : 18, '🦁'); if (f.idx.length >= 3) { fxConfetti(45); glitter(seat, 14, '👑'); } sfx('star'); cheer(f.idx.length >= 3); }, 600);
      if (mine) { haptic('success'); if (f.idx.length >= 3) hapticSeq([['place', 380], ['heavy', 560]]); }
      fxBanner(`🦁 ${lbl}! ` + T('{n} hat jetzt {k} Karten', { n: mine ? T('Du') : P.name, k: P.cards.length }));
    } else {
      seat?.classList.add('shake'); setTimeout(() => seat?.classList.remove('shake'), 900); sympathy(); if (mine) haptic('error');
      fly(from, $card(f.p, f.add), backImg(), 850, { delay: 250 });
      fxBanner(T('{l} daneben – die Karten bleiben bis zum nächsten Zug offen, eine Karte kommt dazu', { l: lbl }), 'soft');
    }
  } else if (f.kind === 'brueller') {
    fxBanner(T('🦁 Alle decken eine Karte auf!'));
    for (const [pi, i] of Object.entries(f.picks || {})) setTimeout(() => { const c = $card(+pi, i); liftCard(c, 1400, 'peeking'); glitter(c, 12); }, 200);
  } else if (f.kind === 'komet') {
    fxBanner(T('💫 Komet! Jede Karte wandert eine Person weiter'));
    (f.ring || []).forEach((pi, k) => setTimeout(() => { const c = $card(pi, f.picks[k]); glitter(c, 12, '💫'); liftCard(c, 1200, 'peeking'); }, 150 + k * 180));
  } else if (f.kind === 'eclipse') {
    const s = $seat(f.tp);
    s?.classList.add('eclipsed'); setTimeout(() => s?.classList.remove('eclipsed'), 2200);
    fxBanner('🌑 ' + T('Eclipse bei {t}!', { t: f.tp === v.me ? T('dir') : v.players[f.tp].name }), 'soft');
  } else if (f.kind === 'pranke') {
    const tgt = $card(f.p, f.i);
    fly(old('disc') || disc, tgt, faceImg(v.players[f.p].cards[f.i]), 800);
    fxBanner('🐾 ' + (mine ? T('Du schnappst dir die Ablage!') : T('{n} schnappt sich die Ablage!', { n: P.name })), 'soft');
  } else if (f.kind === 'constellation') {
    if (f.ok) { fxBanner(T('⭐ Sternbild!') + ' ' + T('{n} hat jetzt {k} Karten', { n: mine ? T('Du') : P.name, k: P.cards.length })); glitter(seat, 20, '⭐'); }
    else { seat?.classList.add('shake'); fxBanner(T('⭐ Kein Sternbild – die Karten bleiben offen'), 'soft'); }
  } else if (f.kind === 'dark') {
    fxBanner(T('🌌 Der Sternenhimmel ist dunkel – letzte Runde!'), 'big');
  } else if (f.kind === 'call') {
    roarAll();
    callShow(v);
  }
}
const EMO_FX = ['✨', '💛', '⭐', '🌠', '💫'];
// Sieg-Animationen (Plus, Wahl der Gewinnerin oder des Gewinners): Löwenparade oder Sternschnuppen
function lionParade() {
  if (reduced.matches) return fireworks(6);
  const d = document.createElement('div'); d.className = 'parade';
  d.innerHTML = Array.from({ length: 5 }, (_, i) => `<span style="animation-delay:${i * .35}s">${i % 2 ? '🦁' : '👑'}</span>`).join('');
  $fx.appendChild(d); setTimeout(() => d.remove(), 6000); fxConfetti(60);
}
function starRain() {
  if (reduced.matches) return fireworks(6);
  const d = document.createElement('div'); d.className = 'starrain';
  d.innerHTML = Array.from({ length: 22 }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;animation-delay:${(Math.random() * 2.4).toFixed(2)}s;animation-duration:${(1.4 + Math.random()).toFixed(2)}s"></i>`).join('');
  $fx.appendChild(d); setTimeout(() => d.remove(), 5200);
}
// Große Ansage für alle, wenn jemand brüllt
function callShow(v) {
  haptic('roar'); // Brüll! – anschwellend, für alle spürbar
  const me = v.caller === v.me && !v.watch;
  const rx = v.profs?.[v.caller]?.px?.roar;
  const d = document.createElement('div'); d.className = 'callfx' + (rx ? ' rx-' + rx : '');
  d.innerHTML = `<div class="cuni lionroar crest">${lionCrest('rr')}</div><div class="cwow">${me ? T('Du brüllst') : T('{n} brüllt', { n: esc(v.players[v.caller].name) })}</div><div class="cname" style="--n:${[...T('BRÜLL!')].length}">${T('BRÜLL!')}</div>
    <div class="csub">${T('Jetzt haben alle anderen nur noch einen Zug ✨')}</div>`;
  $fx.appendChild(d); setTimeout(() => d.remove(), 3800);
  fxBurst(); fxConfetti(70);
}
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
  const base = 'Lionstar'; let on = false;
  clearInterval(flashTitle.t);
  flashTitle.t = setInterval(() => { document.title = (on = !on) ? T('🦁 Du bist dran!') : base; }, 900);
  const stop = () => { if (!document.hidden) { clearInterval(flashTitle.t); document.title = base; document.removeEventListener('visibilitychange', stop); } };
  document.addEventListener('visibilitychange', stop);
}


// Einfach-Modus: bester Zug als Tipp (für Kinder und Großeltern)
function easyTip(v) {
  const me = v.players[v.me];
  const vals = me.cards.map(c => c.v);
  const maxI = vals.reduce((b, x, i) => x > vals[b] ? i : b, 0);
  if (v.phase === 'drawn' && v.drawn?.v !== undefined) {
    const d = v.drawn.v;
    if (vals[maxI] > d) return { i: maxI, text: T(vals[maxI] - d === 1 ? 'Tausch deine {a} gegen die {b} – dann hast du {k} Punkt weniger!' : 'Tausch deine {a} gegen die {b} – dann hast du {k} Punkte weniger!', { a: vn(vals[maxI]), b: vn(d), k: vals[maxI] - d }) };
    return { i: null, text: v.drawn.from === 'discard' ? T('Leg die Karte auf deine höchste Karte.') : T('Die {v} ist nicht besser als deine Karten. Wirf sie einfach ab.', { v: vn(d) }) };
  }
  if (v.phase === 'turn' && v.discardTop && v.discardTop.v !== undefined && v.discardTop.v !== null) {
    const d = v.discardTop.v;
    if (vals[maxI] - d >= 3) return { i: maxI, text: T('Nimm die {v} von der Ablage und tausch sie gegen deine {a}!', { v: vn(d), a: vn(vals[maxI]) }) };
    return { i: null, text: T('Zieh lieber eine neue Karte vom Stapel – vielleicht ist es eine kleine!') };
  }
  return null;
}
const canPranke = v => {
  const me = v.players[v.me];
  return v.mode === 'adv' && me.pranke > 0 && v.phase === 'turn' && v.turn !== v.me && v.topBy !== null && v.topBy !== v.me && v.discardTop && v.discardTop.m === undefined && !me.away;
};

// Countdowns: Rückkehr-Frist für weggegangene Spieler (60 s, erst danach kann der Gastgeber überspringen)
// und das Zug-Zeitlimit. Die Zahlen zählt ein Sekundentakt hoch, ohne das ganze Spiel neu zu zeichnen.
const AWAY_GRACE = 60000;
const offSince = new Map();
let tlView = null, tlDeadline = null;
setInterval(() => {
  const now = Date.now(); let due = false;
  document.querySelectorAll('[data-until]').forEach(el => {
    const left = Math.max(0, Math.ceil((+el.dataset.until - now) / 1000));
    el.querySelector('i').textContent = left;
    el.classList.toggle('low', left <= 10);
    if (!left && el.dataset.rerender) due = true;
  });
  if (due && view) render();
}, 1000);

let renderHeld = false, renderPending = false;
function render() {
  setAwake(!!view && view.phase !== 'gameOver');
  if (renderHeld) { renderPending = true; return; } // während Wischen/Ziehen nicht neu zeichnen
  const v = view;
  if (!v) return;
  applyDeck();
  moonPhase(v.phase === 'lobby' ? 0 : v.round, v.rounds);
  if (seenKey !== v.gid + ':' + v.round) { // gemerkte Karten überstehen Neuladen und Pause (nur dieselbe Nacht)
    seenKey = v.gid + ':' + v.round; seenIds.clear();
    let sv = null; try { sv = JSON.parse(localStorage.getItem('ls-seen') || 'null'); } catch {} if (sv?.k === seenKey) for (const [id, val] of sv.e || []) seenIds.set(id, val);
  }
  if (v.drawn?.id && v.drawn.v !== undefined) seenIds.set(v.drawn.id, v.drawn.v);
  for (const p of v.players) for (const c of p.cards) if (c.v !== undefined && c.m === undefined) seenIds.set(c.id, c.v);
  saveSeen();
  const me = v.players[v.me];
  const W = !!v.watch; // Zuschauer: sieht den Tisch aus Sicht des Gastgebers, kann nichts tun
  const myTurn = v.turn === v.me && !W;
  const n = v.players.length;
  const easy = v.mode === 'easy', adv = v.mode === 'adv';
  const live = ['start', 'turn', 'drawn', 'ability', 'pending'].includes(v.phase);
  sel = sel.filter(i => i < me.cards.length);
  const pv0 = prev && prev.code === v.code ? prev : null;
  if (pv0 && (pv0.phase !== v.phase || pv0.turn !== v.turn || pv0.ability !== v.ability)) { if (v.phase !== 'start') sel = []; if (pv0.phase !== v.phase) { wishVal = null; tipOn = false; } }
  if (uiMode === 'pranke' && !canPranke(v)) uiMode = null;
  if (uiMode === 'constel' && !(myTurn && v.phase === 'turn')) uiMode = null;
  if (uiMode === 'twin' && !(myTurn && v.phase === 'drawn')) uiMode = null;
  if (!live) { sel = []; uiMode = null; }

  let prompt = '', buttons = '';
  let pickOwn = () => false;
  let aimHTML = '';
  const turnName = v.players[v.turn].name;
  const upCount = me.cards.filter(c => c.up).length;
  const tip = easy && myTurn && tipOn ? easyTip(v) : null;

  if (v.phase === 'start') {
    if (!me.ready) {
      prompt = '👀 ' + T('Tippe <b>2 deiner Karten</b> an, die du dir heimlich ansiehst – merk sie dir! ({k}/2)', { k: sel.length });
      pickOwn = (c, i) => !sel.includes(i);
    } else prompt = T('Warte, bis alle gewählt haben …');
  } else if (v.phase === 'turn') {
    if (myTurn && uiMode === 'constel') {
      prompt = '⭐ ' + T('Sternbild: Wähle 2 deiner Karten, die zusammen genau 10 ergeben ({k}/2). Verdeckte werden dabei aufgedeckt.', { k: sel.length });
      pickOwn = () => true;
      buttons = `<button class="sec" data-act="constelOff">${T('Abbrechen')}</button>${sel.length === 2 ? `<button data-act="constelGo">⭐ ${T('Sternbild legen')}</button>` : ''}`;
    } else if (myTurn) {
      prompt = (v.finalBy !== null ? T('Dein letzter Zug!') + ' ' : '') + T('Tippe auf den Stapel oder auf die Ablage.');
      if (tip) prompt += `<div class="tipline">💡 ${tip.text}</div>`;
      const topMagic = v.discardTop?.m !== undefined;
      buttons = `
        ${adv && me.cards.length >= 2 ? `<button class="sec" data-act="constel">⭐ ${T('Sternbild')}</button>` : ''}
        ${easy ? `<button class="sec" data-act="tip">💡 ${T('Tipp')}</button>` : ''}
        ${!easy && v.caller === null && v.finalBy === null ? `<div class="slide" data-slide="call" role="button" tabindex="0" aria-label="${T('Zum Brüllen nach rechts wischen')}"><span class="slt">${T('Wischen für Brüll! ›››')}</span><span class="knob crest">${lionCrest('kn')}</span></div>` : ''}`;
    } else {
      prompt = T('{n} ist am Zug …', { n: esc(turnName) });
      if (v.caller === v.me && v.finalBy !== null && (getProf().games || 0) < 3) prompt = '🦁 ' + T('Du hast gebrüllt. Alle anderen haben noch einen Zug.') + '<br>' + prompt; // Build 5: Anleitung zeigt das nicht, hier kurz erklärt
      if (uiMode === 'pranke') { prompt = '🐾 ' + T('Paw: Tippe die eigene Karte an, die du gegen die {v} tauschst.', { v: vn(v.discardTop.v) }); pickOwn = () => true; buttons = `<button class="sec" data-act="prankeOff">${T('Abbrechen')}</button>`; }
      else if (canPranke(v)) buttons = `<button data-act="pranke">🐾 ${T('Paw: die {v} schnappen', { v: vn(v.discardTop.v) })}</button>`;
    }
  } else if (v.phase === 'drawn') {
    if (myTurn && uiMode === 'twin') {
      const lbl = T(sel.length >= 3 ? 'Rudel' : 'Löwenpaar');
      prompt = `🦁 <b>${lbl}:</b> ` + T('Tippe 2 oder mehr gleiche Karten an ({k} gewählt). Alle werden aufgedeckt.', { k: sel.length }) + ` <b>${T('Gleich = weg. Falsch = +1 Karte')}</b>`;
      pickOwn = () => true;
      buttons = `<button class="sec" data-act="twinOff">${T('Abbrechen')}</button>${sel.length >= 2 ? `<button data-act="twinGo">🦁 ${T('{k} Karten ablegen', { k: sel.length })}</button>` : ''}`;
    } else if (myTurn) {
      const fromDeck = v.drawn.from === 'deck', fromDisc = v.drawn.from === 'discard';
      const abk = fromDeck ? abilityOf(v.drawn.v, v.mode) : null;
      prompt = fromDisc ? T('Tippe die Karte an, gegen die du tauschst.')
        : (abk ? `${AB[abk].icon} <b>${AB[abk].name}</b> · ${T('Ablage')}: ${({ glance: T('eigene Karte ansehen'), prowl: T('fremde Karte ansehen'), pounce: T('blind mit Gegner tauschen') })[abk] || abT(abk).text}<br>` + T('Deine Karte: tauschen') : T('Tauschen: tippe deine Karte. Abwerfen: tippe die Ablage.'));
      if (tip) prompt += `<div class="tipline">💡 ${tip.text}</div>`;
      pickOwn = () => true;
      buttons = `${sel.length ? `<button data-act="exchange">${T('Tauschen')}</button>` : ''}
        ${fromDisc ? `<button class="sec" data-act="returnDiscard">↩ ${T('Zurücklegen')}</button>` : ''}
        ${!easy && !sel.length && v.house?.twins !== false && me.cards.length >= 2 && (getProf().games || 0) >= 3 ? `<button class="sec twb" data-act="twin">🦁 ${T('Gleiche Karten ablegen')}<small>${T('Gleich = weg. Falsch = +1 Karte')}</small></button>` : ''}

        ${easy ? `<button class="sec" data-act="tip">💡 ${T('Tipp')}</button>` : ''}`;
    } else prompt = T(v.drawn.from === 'discard' ? '{n} hat die Ablage genommen …' : '{n} hat eine Karte gezogen …', { n: esc(turnName) });
  } else if (v.phase === 'ability') {
    const ab = v.ability;
    if (myTurn) {
      const skip = `<button class="sec" data-act="skipAbility">${T('Aktion auslassen')}</button>`;
      if (ab === 'glance') {
        prompt = T('👁 <b>Check:</b> Tippe eine deiner verdeckten Karten an – nur du siehst sie.');
        pickOwn = c => !c.up;
      } else if (ab === 'prowl') {
        prompt = T('👀 <b>Sneak:</b> Tippe eine verdeckte Karte eines Mitspielers an – nur du siehst sie.');
        const rows = v.players.map((p, pi) => ({ p, pi })).filter(x => x.pi !== v.me && !x.p.away && x.p.cards.some(c => !c.up));
        aimHTML = `<div class="aim glass n${Math.min(4, rows.length)}"><div class="aimt">🐾 ${T('Welche Karte willst du sehen?')}<small>${T('Tippe eine verdeckte Karte. Nur du siehst ihren Wert.')}</small></div>${rows.map(({ p, pi }) => `<div class="aimrow"><span>${who(v, pi)}</span><div class="hand">${p.cards.map((c, ci) => cardHTML(c, { cls: c.up ? 'dim' : 'pick', attrs: c.up ? '' : `data-tp="${pi}" data-i="${ci}"` })).join('')}</div></div>`).join('')}</div>`;
      } else if (ab === 'pounce') {
        if (sel.length !== 1) { prompt = T('🔄 <b>Switch:</b> Tippe zuerst die eigene Karte an, die du hergibst.'); pickOwn = () => true; }
        else {
          prompt = T('🦁 … und jetzt die Karte eines Mitspielers, die du dir blind schnappst.'); pickOwn = () => true;
          const rows = v.players.map((p, pi) => ({ p, pi })).filter(x => x.pi !== v.me && !x.p.away && x.p.cards.length);
          aimHTML = `<div class="aim glass n${Math.min(4, rows.length)}"><div class="aimt">🦁 ${T('Welche Karte schnappst du dir?')}<small>${T('Deine markierte Karte wandert dorthin, diese Karte kommt zu dir. Der Tausch ist blind.')}</small></div>${rows.map(({ p, pi }) => `<div class="aimrow"><span>${who(v, pi)}</span><div class="hand">${p.cards.map((c, ci) => cardHTML(c, { cls: 'pick', attrs: `data-tp="${pi}" data-i="${ci}"` })).join('')}</div></div>`).join('')}</div>`;
        }
      } else if (ab === 'wunschruf') {
        if (wishVal === null) {
          prompt = T('✨ Wunschruf: Welchen Wert wünschst du dir? Die nächste Person im Uhrzeigersinn, die ihn hat, gibt ihn dir.');
          aimHTML = `<div class="aim glass n1 wish"><div class="aimt">✨ ${T('Wünsch dir einen Wert')}</div><div class="vgrid">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(x => `<button class="sec" data-wv="${x}">${vn(x)}</button>`).join('')}</div></div>`;
        } else {
          prompt = '✨ ' + T('Du wünschst dir eine {v}. Tippe die eigene Karte an, die du dafür hergibst.', { v: `<b>${vn(wishVal)}</b>` });
          pickOwn = () => true;
          buttons = `<button class="sec" data-act="wishBack">${T('Anderer Wert')}</button>`;
        }
      } else if (ab === 'finsternis') {
        prompt = T('🌑 Mondfinsternis: Bei wem sollen alle offenen Karten wieder verdeckt werden?');
        aimHTML = `<div class="aim glass n1"><div class="aimt">🌑 ${T('Wähle eine Person')}</div><div class="plbtns">${v.players.map((p, pi) => pi === v.me || p.away ? '' : `<button class="sec" data-eclipse="${pi}">${who(v, pi)} <small>${T('{k} offen', { k: p.cards.filter(c => c.up).length })}</small></button>`).join('')}</div></div>`;
      }
      buttons += skip;
    } else prompt = T('{n} spielt: {a} …', { n: esc(turnName), a: `${AB[ab].icon} ${AB[ab].name}` });
  } else if (v.phase === 'pending') {
    const pd = v.pending, need = pd.need[v.me] && !pd.done[v.me];
    const waitFor = v.players.filter((p, i) => pd.need[i] && !pd.done[i]).map(p => esc(p.name)).join(', ');
    if (need) {
      prompt = pd.kind === 'brueller' ? '🦁 ' + T('Roar von {n}! Tippe eine deiner verdeckten Karten an – sie wird für alle aufgedeckt.', { n: esc(v.players[pd.by].name) })
        : T('💫 Komet! Tippe eine verdeckte Karte an – sie wandert im Uhrzeigersinn weiter.');
      pickOwn = c => !c.up;
    } else prompt = `${pd.kind === 'brueller' ? '🦁' : '💫'} ` + T('Warte auf: {w} …', { w: waitFor });
  } else if (v.phase === 'roundOver') {
    prompt = T(easy ? 'Runde vorbei – alle Karten aufgedeckt.' : 'Nacht vorbei – alle Karten aufgedeckt.');
    buttons = `<button class="sec" data-act="showRound">${T('Wertung')}</button>` + (v.isHost && !endBusy ? `<button data-act="nextRound">${T(easy ? 'Nächste Runde' : 'Nächste Nacht')}</button>` : '');
  } else if (v.phase === 'gameOver') {
    const ws = v.gameResult.ranking.filter(r => r.winner).map(r => r.name);
    prompt = '🏆 ' + T(ws.length > 1 ? 'Spielende – {w} gewinnen!' : 'Spielende – {w} gewinnt!', { w: esc(ws.join(' & ')) });
    buttons = `<button class="sec" data-act="showRound">${T('Ergebnis')}</button>` + (v.isHost && !endBusy ? `<button data-act="newGame">${T('Neues Spiel')}</button>` : '');
  }
  if (uiMode === 'pranke') pickOwn = () => true;

  // ---- Animationen bestimmen (nur Änderungen seit der letzten Sicht) ----
  const pv = pv0;
  const newRound = !pv || pv.round !== v.round || pv.gid !== v.gid;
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
  const discAnim = ''; // die Karte fliegt per fly() auf die Ablage, eine zweite Fall-Animation wirkte doppelt
  const drawnAnim = v.drawn && (!pv || !pv.drawn) ? 'flipin' : '';
  const promptNew = !pv || pv.phase !== v.phase || pv.turn !== v.turn || pv.ability !== v.ability;

  if (W) {
    prompt = '👀 ' + (live ? T('Du schaust zu · {n} ist dran', { n: esc(turnName) }) : T('Du schaust zu'));
    buttons = `<button class="sec" data-act="menu">☰ ${T('Menü')}</button>`;
    pickOwn = () => false; aimHTML = '';
  } else if (me.away && live) {
    prompt = T('Du wirst gerade übersprungen, weil du weg warst. Deine Karten bleiben liegen.');
    buttons = `<button data-act="back">👋 ${T('Wieder mitspielen')}</button>`;
    pickOwn = () => false; aimHTML = '';
  }
  const now = Date.now();
  v.players.forEach((p, pi) => { if (!live || p.away || v.online?.[pi] !== false) offSince.delete(p.id); else if (!offSince.has(p.id)) offSince.set(p.id, now); });
  const awayTag = pi => {
    if (v.players[pi].away) return `<span class="badge away" title="${T('übersprungen')}">💤 ${T('weg')}</span>`;
    const since = offSince.get(v.players[pi].id);
    if (!since) return '';
    if (now - since < AWAY_GRACE) return ` <span class="badge cd" data-until="${since + AWAY_GRACE}"${v.isHost ? ' data-rerender="1"' : ''} title="${T('Wartet auf Rückkehr')}">⏳ <i>${Math.ceil((since + AWAY_GRACE - now) / 1000)}</i></span>`;
    return v.isHost ? ` <button class="skipbtn" data-skip="${pi}" aria-label="${T('{n} überspringen', { n: esc(v.players[pi].name) })}">⏭ ${T('Überspringen')}</button>` : '';
  };
  if (tlView !== v) { tlView = v; tlDeadline = v.tl != null && live ? now + v.tl : null; }
  const timerHTML = tlDeadline && live && v.tlMax ? `<span class="tchip ${v.turn === v.me ? 'mine' : ''}" data-until="${tlDeadline}" title="${T('Zeit für diesen Zug')}">⏱ <i>${Math.max(0, Math.ceil((tlDeadline - now) / 1000))}</i></span>` : '';
  const pairsOf = () => new Set();
  const pendTag = pi => v.pending && v.pending.need[pi] ? (v.pending.done[pi] ? '<span class="badge">✓</span>' : '<span class="badge wait">…</span>') : '';
  const prTag = pi => adv && v.players[pi].pranke ? `<span class="badge paw" title="Paw">🐾${v.players[pi].pranke > 1 ? '×' + v.players[pi].pranke : ''}</span>` : '';
  const startTag = pi => v.phase === 'start' ? (v.players[pi].ready ? '<span class="badge">✓</span>' : '<span class="badge wait">…</span>') : '';
  const ptsOf = p => easy ? `${'🌠'.repeat(Math.max(0, Math.min(99, +p.stars || 0))) || '0 🌠'}` : T('{p} P', { p: +p.total || 0 });

  // Gegner im Uhrzeigersinn nach mir
  const opps = [];
  for (let k = 1; k < n; k++) opps.push((v.me + k) % n);
  const oppHTML = opps.map(pi => {
    const p = v.players[pi], pr = pairsOf(p);
    const cards = p.cards.map((c, ci) => cardHTML(c, { cls: (pr.has(ci) ? 'pair ' : '') + animCls(c, pi, ci), delay: animDelay(pi, ci), attrs: ` data-p="${pi}" data-c="${ci}"` })).join('');
    return `<div data-p="${pi}" class="opp ${v.turn === pi && !['start', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}${p.away ? ' away' : ''}">
      <div class="nm">${plate(v.profs?.[pi], p.name, { dot: !!v.online?.[pi], extra: (v.caller === pi ? '<span class="badge">🦁</span>' : '') + prTag(pi) + startTag(pi) + pendTag(pi) + awayTag(pi), pts: ptsOf(p) })}${lastActTag(pi)}</div>
      <div class="hand" style="--n: ${Math.max(4, p.cards.length)}${p.cards.length > 4 ? `; --card-w: calc(var(--ow) * var(--fit, 1) * ${(4 / p.cards.length).toFixed(3)})` : ''}">${cards}</div></div>`;
  }).join('');

  const myPairs = pairsOf(me);
  const myCards = me.cards.map((c, i) => {
    const can = myTurn || v.phase === 'start' || v.phase === 'pending' || uiMode === 'pranke' ? pickOwn(c, i) : false;
    const cls = (sel.includes(i) ? 'sel ' : '') + (can ? 'pick ' : '') + (myPairs.has(i) ? 'pair ' : '') + (tip && tip.i === i ? 'tipglow ' : '') + (sel.includes(i) ? '' : animCls(c, v.me, i));
    const dropOwn = myTurn && (v.phase === 'drawn' || v.phase === 'turn') ? ` data-drop="own" data-i="${i}"` : '';
    // Gedächtnisstütze (Hausregel): gesehene verdeckte Karte zeigt ihren Wert klein unter der Karte, nur für einen selbst
    const memo = v.house?.memo && !c.up && !c.mine && seenIds.has(c.id) ? `<em class="memo">👁 ${vn(seenIds.get(c.id))}</em>` : '';
    const lbl = v.phase === 'start' && sel.includes(i) ? '👀' : c.up ? T('offen') : memo || '&nbsp;'; // Build 5: keine Platznummern mehr (wurden für Kartenwerte gehalten)
    return cardHTML(c, { cls, delay: animDelay(v.me, i), attrs: (can ? `data-own="${i}"` : '') + dropOwn + ` data-p="${v.me}" data-c="${i}"`, label: lbl });
  }).join('');

  const canTurn = myTurn && v.phase === 'turn' && uiMode !== 'constel';
  const deckCard = (v.deckCount || v.discardCount > 1) ? cardHTML({}, { cls: canTurn ? 'pick' : '', attrs: canTurn ? 'data-act="drawDeck" data-drag="deck"' : '' }) : cardHTML(null);
  const topTakable = v.discardTop && v.discardTop.m === undefined;
  const dropDisc = myTurn && v.phase === 'drawn' && v.drawn?.from !== 'discard' ? 'data-drop="discard"' : '';
  const dropAct = dropDisc && !sel.length ? ' data-act="discardDrawn"' : ''; // Build 5: Ablage antippen = abwerfen (statt eigenem Knopf)
  const discCard = v.discardTop ? cardHTML({ ...v.discardTop, up: false }, { cls: (canTurn && topTakable ? 'pick ' : '') + (dropAct ? 'pick drop ' : '') + discAnim, attrs: canTurn && topTakable ? `data-act="takeDiscard" data-drag="discard"` : dropDisc + dropAct }) : cardHTML(null, { cls: dropAct ? 'pick drop' : '', attrs: dropDisc + dropAct });
  const drawnAb = myTurn && v.phase === 'drawn' && v.drawn?.from === 'deck' && v.drawn.v !== undefined ? abilityOf(v.drawn.v, v.mode) : null;
  const drawn = v.drawn ? `<div class="drawnbox${drawnAb ? ' useable' : ''}">${cardHTML(v.drawn.v !== undefined ? { v: v.drawn.v, m: v.drawn.m, up: false } : {}, { cls: drawnAnim + (myTurn ? ' grab' : ''), attrs: (myTurn && v.phase === 'drawn' ? 'data-drag="drawn"' : '') })}<span>${drawnAb ? `${AB[drawnAb].icon} ${AB[drawnAb].name}` : myTurn ? T('Deine Karte') : esc(turnName)}</span></div>`
    : `<div class="drawnbox ghost" aria-hidden="true">${cardHTML(null)}<span>&nbsp;</span></div>`; // Platz bleibt reserviert, damit Stapel und Ablage nicht springen

  const aiming = !!aimHTML;
  if (aiming && !prevAim) haptic('tap');
  prevAim = aiming;

  // Zug-Anzeige
  const stepNo = { turn: 1, drawn: 2, ability: 3, pending: 3 }[v.phase] || 0;
  const stepsHTML = ''; // Build 5: weniger Schrift – die Anweisung darunter reicht
  // Advanced: Sternenhimmel; Einfach: Pfoten-Zähler
  const skyHTML = adv && live ? `<div class="sky" aria-label="${T('Sternenhimmel')}: ${v.sky}">${T('Sternenhimmel')} ${Array.from({ length: v.skyMax }, (_, i) => `<b class="${i < v.sky ? '' : 'off'}">★</b>`).join('')} <span>${T('noch {k}', { k: v.sky })}</span></div>` : '';
  const myTurnNo = Math.min(v.easyTurns, me.turns + (myTurn && live ? 1 : 0));
  const pawsHTML = easy && live ? `<div class="paws">${T(myTurn ? 'Dein Zug {a} von {b}' : 'Züge {a} von {b}', { a: myTurnNo, b: v.easyTurns })} ${Array.from({ length: v.easyTurns }, (_, i) => `<span class="${i < myTurnNo ? 'on' : ''}">🐾</span>`).join('')}</div>` : '';
  const finalHTML = v.finalBy !== null && live ? `<div class="lastround">${v.finalBy === 'sky' ? '🌌 ' + T('Der Himmel ist dunkel') : v.finalBy === 'deck' ? '⚡ ' + T('Der Stapel ist leer') : '🦁 ' + T('{n} hat gebrüllt', { n: esc(v.players[v.caller].name) })} · ${T(v.finalLeft === 1 ? 'noch {k} Zug' : 'noch {k} Züge', { k: v.finalLeft ?? '?' })}</div>` : '';
  heartbeat(live && !easy && v.finalBy !== null);
  const easySum = easy && live ? `<div class="esum">${T('Deine Summe:')} <b>${me.cards.reduce((s, c) => s + (c.v ?? 0), 0)}</b> <small>👀 ${T('nur du siehst deine Karten')}</small></div>` : '';
  const roundLbl = T(easy ? 'Runde {a} von {b}' : 'Nacht {a} von {b}', { a: v.round, b: v.rounds });
  snapRects();
  const quiet = !tipsOn() && !W; // Build 5: Hinweise aus = nur noch Karten, kein Satz am Tisch
  $app.innerHTML = `<div class="table opp${opps.length} mode-${v.mode}${aiming ? ' aiming' : ''}${quiet && !timerHTML ? ' notips' : ''}">
    <header class="topbar glass"><button class="sec" data-act="menu" aria-label="${T('Menü')}">☰</button><span class="rlbl">${roundLbl}<small>${(getProf().games || 0) < 3 ? T('Ziel: kleinste Summe') : ''}${(lobby?.watchers || []).length ? ` · <span class="wcount" title="${T('Zuschauer')}">👁 ${lobby.watchers.length}</span>` : ''}</small></span><span class="tr"><span id="st" class="statusline"></span><button class="sec helpq" data-act="cheat" aria-label="${T('Kurz erklärt')}">?</button><button class="sec emo" data-act="emo" aria-label="${T('Reaktion senden')}">😀</button></span></header>
    <div class="emobar glass ${emoOpen ? '' : 'hidden'}">${(() => { let i = 0; return EMOTE_GROUPS.map((g, gi) => gi === 4 && !isPlus() ? (i += g.length, '') : `<div class="emog${gi === 4 ? ' plus' : ''}">${g.map(e => `<button data-act="emote" data-e="${i++}" aria-label="${e}">${e}</button>`).join('')}</div>`).join(''); })()}</div>
    <section class="opps">${oppHTML}</section>
    <section class="center">
      ${skyHTML}
      ${aimHTML}
      ${finalHTML}${pawsHTML}
      <div class="piles">
        <div class="pile deck${canTurn ? ' go' : ''}">${deckCard}<span>${T('Stapel')}</span></div>
        ${drawn}
        <div class="pile disc${(canTurn && topTakable) || dropAct ? ' go' : ''}">${discCard}<span>${T('Ablage')}</span></div>
      </div>
      <div class="log">${v.log.slice(-1).map(l => `<div>${esc(Array.isArray(l) ? T(l[0], l[1]) : l)}</div>`).join('')}</div>
      <div class="prompt glass ${promptNew ? 'new' : ''} ${myTurn && stepNo ? 'mineturn' : ''}">${stepsHTML}<div class="ptext">${timerHTML}${quiet ? '' : prompt}${!quiet && !W && myTurn && (getProf().games || 0) >= 3 && localStorage.getItem('ls-tips') === null ? ` <button class="tipsoff" data-tipsoff aria-label="${T('Hinweise ausblenden')}">${T('Hinweise aus')} ✕</button>` : ''}</div>${(() => { const t = tipsOn() && !W ? tipFor(v, getProf().games || 0, seenSum(v)) : ''; return t ? `<div class="ftip">💡 <span>${Array.isArray(t) ? T(t[0], t[1]) : T(t)}</span><button class="tipx" data-tipsoff aria-label="${T('Spieltipps ausschalten')}">✕</button></div>` : ''; })()}</div>
    </section>
    <section data-p="${v.me}" class="mine glass ${myTurn && !['start', 'turn', 'roundOver', 'gameOver'].includes(v.phase) ? 'isturn' : ''}" ${myTurn && v.phase === 'turn' ? 'data-drop="mine"' : ''}>
      <div class="nm">${plate(v.profs?.[v.me], me.name, { me: !W, extra: (v.caller === v.me ? `<span class="badge">🦁 ${T('Brüll')}</span>` : '') + prTag(v.me), pts: ptsOf(me) })}</div>
      ${!W && isPlus() && px().pet && PETS[v.profs?.[v.me]?.pet | 0] ? `<span class="tpet" aria-hidden="true">${petIcon(PETS[v.profs[v.me].pet | 0])}</span>` : ''}
      <div class="hand"${me.cards.length > 4 ? ` style="--card-w: calc(var(--mw) * var(--fit, 1) * ${(4 / me.cards.length).toFixed(3)})"` : ''}>${myCards}</div>
      ${easySum}
    </section>
    <div class="actions">${buttons}</div>
  </div>`;
  renderStatus();
  isleTurn(false); // Build 5: nichts mehr aus der Dynamic Island, „Du bist dran“ erscheint ruhig in der Mitte
  fitTable(); clearTimeout(fitT); fitT = setTimeout(fitTable, 450); // zweite Messung, falls Schrift oder Bilder nachladen und sich die Höhe ändert

  // ---- Ereignis-Effekte ----
  if (pv && !newRound) {
    if (v.phase === 'turn' && myTurn && (pv.turn !== v.turn || pv.phase !== 'turn')) {
      const busy = v.fx && v.fx.n !== lastFx ? (({ prowl: 2600, pounce: 2700, wunschruf: 2700, magic: 2000, exchange: 1700, twin: 1800, call: 3000 })[v.fx.kind] || 0) : 0;
      setTimeout(() => { if (!view || view.turn !== view.me || view.phase !== 'turn') return; fxBanner(T(v.finalBy !== null ? 'Dein letzter Zug! ✨' : 'Du bist dran! ✨'), 'gold'); sfx('turn'); haptic('turn'); }, busy); // Build 5: nicht mehr verspätet mitten in einen Zug flashTitle();
    }
    if (!W && v.phase === 'pending' && v.pending.need[v.me] && !v.pending.done[v.me] && pv.phase !== 'pending') { haptic('turn'); flashTitle(); }
  }
  if (pv && newRound && pv.gid === v.gid) fxBanner(T(easy ? 'Runde {r}' : 'Nacht {r}', { r: v.round }) + (easy ? ' 🌠' : ' 🌙'));
  if (v.phase === 'gameOver' && v.gameResult && v.gid && !W) {
    const pr = getProf();
    if (pr.lastGid !== v.gid) {
      pr.lastGid = v.gid; const rk0 = rankOf(pr).i; pr.games++;
      const won = v.gameResult.ranking.find(r => r.i === v.me)?.winner;
      if (won) pr.wins++;
      const rk = rankOf(pr); if (rk.i > rk0) setTimeout(() => { toast(`${rk.ic} ${T('Neuer Rang: {r}!', { r: T(rk.n) })}`, 4000); sfx('win'); fxConfetti(50); }, 2600);
      saveProf(pr); net?.updateProf?.(net.anon ? { ...pr, petName: '', motto: '' } : pr);
      noteRivals(v); noteCup(v);
      if (net?.weekly === weekKey()) { const w = getWeekly(), my = v.players[v.me].total; w.tries++; if (w.best === null || my < w.best) { w.best = my; if (w.tries > 1) setTimeout(() => toast('🗓️ ' + T('Neuer Wochen-Bestwert: {n}', { n: my }), 3600), 3200); } w.won = w.won || !!won; try { localStorage.setItem('ls-weekly', JSON.stringify(w)); } catch {} }
      trackEv('game'); if (won) { trackEv('win'); if (v.profs?.some(x => x?.bot === 'king')) trackEv('kingWin'); }
    }
  }
  if (reveal && v.roundResult && pv?.gid === v.gid && !W) {
    const r = v.roundResult.rows[v.me];
    if (r) {
      if (v.roundResult.caller === v.me && r.winner) trackEv('call');
      if (r.winner) trackEv('nightWin');
      if (r.sum <= 5) trackEv('low5');
      if (r.sum <= 3) trackEv('low3');
    }
  }
  if (reveal) {
    const rr = v.roundResult;
    setTimeout(() => {
      if (v.phase === 'gameOver') { if (!clawOn(v)) { celebrate(v); fxBanner(v.series?.eve?.done ? T('🏆 Der Spieleabend ist entschieden!') : T('🏆 Spielende!'), 'big'); prideFinale(); } } // mit Krallen-Wertung feiert die Krönung
      else if (rr?.rows[v.me]?.winner) { fxConfetti(); fxBanner(T(easy ? 'Sternschnuppe für dich! 🌠' : 'Nachtsieg! 🦁')); }
    }, 900);
  }
  reHide();
  if (lastFx === null || !pv) lastFx = v.fx?.n ?? 0;
  else if (v.fx && v.fx.n !== lastFx) {
    lastFx = v.fx.n; if (!newRound) playFx(v.fx, v, pv);
    const f = v.fx;
    noteAct(f, v, pv);
    if (f.p === v.me && !W) {
      if (f.kind === 'twin' && f.ok) { trackEv('twin'); if (f.idx.length >= 3) trackEv('pack'); }
      if (['glance', 'prowl', 'pounce'].includes(f.kind)) trackEv('action');
    }
  }
  if (lastEmote === null || !pv) lastEmote = v.emote?.n ?? 0;
  else if (v.emote && v.emote.n !== lastEmote) { lastEmote = v.emote.n; showEmote(v.emote, v); }
  prev = v;

  // Build 5: Schlüssel ist Partie + Nacht + Phase, nicht seq. Ein Emoji (z. B. ein Bot freut sich) erhöht seq; vorher fiel dadurch die
  // Krallen-Wertung bei manchen Mitspielern aus oder kam doppelt.
  const endKey = v.gid + ':' + v.round + ':' + v.phase, sameEnd = x => !!x && x.gid === v.gid && x.round === v.round && x.phase === v.phase;
  if ((v.phase === 'roundOver' || v.phase === 'gameOver') && lastSeqModal !== endKey) {
    lastSeqModal = endKey;
    const claw = clawOn(v);
    if (claw && !endBusy) { endBusy = true; clearTimeout(endBusyT); endBusyT = setTimeout(() => { endBusy = false; if (view) render(); }, 40000); setTimeout(() => { if (view === v) render(); }, 0); }
    setTimeout(() => { if (!(view === v || sameEnd(view))) return;
      if (claw) { let shown = false; clearTimeout(endBusyT); endBusy = true; const go = force => { if (shown) return; shown = true; endBusyT = setTimeout(() => { endBusy = false; if (view) render(); }, 3000); if (sameEnd(view) && (force || v.gameResult)) showRound(); };
        // Nach der Krallen-Wertung keine Wertungsliste mehr (Wunsch des Spielers); nur am Spielende kommt das Ergebnis. Die Liste bleibt über „Wertung“ erreichbar.
        const avs = v.players.map((p, i) => avOf(v.profs?.[i]));
        const crown = () => !sameEnd(view) ? null : v.gameResult && !W ? crownShow(v, { avatars: avs, sfx, haptic: hap, roar: () => roarNow(v.profs?.[v.gameResult.ranking.find(r => r.winner)?.i]?.px?.voice) }).then(() => celebrate(v)) : (v.gameResult ? celebrate(v) : null);
        try { clawShow(v, { names: v.players.map(p => p.name), avatars: avs, sfx, haptic: hap, easy: v.mode === 'easy' }).then(crown).then(() => go(false), () => go(true)); } catch { go(true); }
        setTimeout(() => go(true), v.gameResult ? 34000 : 24000); } // Sicherheitsnetz, falls die Animation hängt
      else showRound(); }, reveal && !reduced.matches ? (claw ? 1600 : 3000) : 0);
  }
  if (v.phase !== 'roundOver' && v.phase !== 'gameOver' && modalKind === 'round') closeModal();
  if (v.phase !== 'roundOver' && v.phase !== 'gameOver') document.querySelectorAll('body > .claw, body > .crowning, .cpiece').forEach(x => x.remove()); // Build 5: Gastgeber ging weiter, alte Wertung lag über der neuen Nacht
}

$app.addEventListener('click', e => {
  if (drag.suppress) { drag.suppress = false; return; }
  const t = e.target.closest('[data-act],[data-own],[data-tp],[data-skip],[data-wv],[data-eclipse]');
  if (!t || !view) return;
  const v = view;
  const me = v.players[v.me];
  if (t.dataset.skip !== undefined) {
    const P = v.players[+t.dataset.skip]; if (!P) return;
    return confirmModal(T('Spieler überspringen?'), T('{n} ist nicht verbunden. Bis {n} zurückkommt, geht der Zug an {n} vorbei. Die Karten bleiben liegen und werden am Ende mitgezählt, gewinnen kann {n} die Runde aber nicht.', { n: esc(P.name) }), T('Überspringen'), () => send({ type: 'skipPlayer', target: P.id }));
  }
  if (t.dataset.wv !== undefined) { wishVal = +t.dataset.wv; return render(); }
  if (t.dataset.eclipse !== undefined) return send({ type: 'eclipse', target: v.players[+t.dataset.eclipse].id });
  if (t.dataset.own !== undefined) {
    const i = +t.dataset.own;
    if (uiMode === 'pranke') { uiMode = null; return send({ type: 'pranke', i }); }
    if (v.phase === 'start') {
      if (sel.includes(i)) { sel = sel.filter(x => x !== i); return render(); }
      if (!sel.length) { sel = [i]; return render(); }
      const a = sel[0]; sel = [];
      return send({ type: 'startPick', idx: [a, i] });
    }
    if (v.phase === 'pending') return send({ type: 'pendingPick', i });
    if (v.phase === 'ability' && v.ability === 'pounce') { sel = sel[0] === i ? [] : [i]; return render(); }
    if (v.phase === 'ability' && v.ability === 'glance') return send({ type: 'glance', i });
    if (uiMode === 'twin') { sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]; return render(); }
    if (v.phase === 'ability' && v.ability === 'wunschruf' && wishVal !== null) { const val = wishVal; wishVal = null; return send({ type: 'wishcall', val, own: i }); }
    if (uiMode === 'constel') { sel = sel.includes(i) ? sel.filter(x => x !== i) : sel.length < 2 ? [...sel, i] : [sel[1], i]; return render(); }
    if (v.phase === 'drawn') { // Build 5: Karte antippen wählt sie, nochmal tippen hebt die Wahl auf, „Tauschen“ bestätigt
      clearTimeout(swapT); sel = sel[0] === i ? [] : [i];
      return render(); }
    return;
  }
  if (t.dataset.tp !== undefined) {
    const pi = +t.dataset.tp, i = +t.dataset.i, target = v.players[pi].id;
    if (v.ability === 'prowl') return send({ type: 'prowl', target, i });
    if (v.ability === 'pounce' && sel.length === 1) return send({ type: 'pounce', own: sel[0], target, i });
    return;
  }
  const act = t.dataset.act;
  switch (act) {
    case 'exchange': { const i = sel[0]; return sel.length ? send({ type: 'exchange', i }) : undefined; }
    case 'twin': uiMode = 'twin'; sel = []; return render();
    case 'twinOff': uiMode = null; sel = []; return render();
    case 'twinGo': { const idx = sel.slice(); uiMode = null; return send({ type: 'twin', idx }); }
    case 'call': return callConfirm();
    case 'constel': uiMode = 'constel'; sel = []; return render();
    case 'constelOff': uiMode = null; sel = []; return render();
    case 'constelGo': { const idx = sel.slice(); uiMode = null; return send({ type: 'constellation', idx }); }
    case 'pranke': uiMode = 'pranke'; return render();
    case 'prankeOff': uiMode = null; return render();
    case 'wishBack': wishVal = null; return render();
    case 'tip': tipOn = !tipOn; { const tp = easyTip(v); if (tipOn && tp?.i !== null && tp?.i !== undefined && v.phase === 'drawn') sel = [tp.i]; } return render();
    case 'undo': clearTimeout(swapT); sel = []; tipOn = false; return render();
    case 'nextRound': closeModal(); return send({ type: 'nextRound' });
    case 'newGame': closeModal(); sel = []; lastSeqModal = -1; return net.newGame();
    case 'showRound': return showRound();
    case 'menu': return showMenu();
    case 'cheat': return showCheat();
    case 'emo': emoOpen = !emoOpen; document.querySelector('.emobar')?.classList.toggle('hidden', !emoOpen); return;
    case 'emote': emoOpen = false; document.querySelector('.emobar')?.classList.add('hidden'); return net.send({ type: 'emote', e: +t.dataset.e });
    default: return send({ type: act });
  }
});

// ---------- Wischregler „Brüll!“ (wie Entsperren) ----------
$app.addEventListener('pointerdown', e => {
  const sl = e.target.closest('[data-slide]'); if (!sl || e.button > 0) return;
  const knob = sl.querySelector('.knob'), max = sl.clientWidth - knob.offsetWidth - 8;
  const x0 = e.clientX; let x = 0, id = e.pointerId; const hist = [];
  sl.setPointerCapture?.(id); sl.classList.add('active'); e.preventDefault(); renderHeld = true;
  // Apple-Design: 1:1 mit dem Finger, am rechten Rand weich gebremst (Gummiband) statt hartem Anschlag
  const band = o => o * 60 * .55 / (60 + .55 * o);
  const move = ev => { if (ev.pointerId !== id) return; const raw = Math.max(0, ev.clientX - x0); x = raw > max ? max + band(raw - max) : raw;
    hist.push([ev.timeStamp, raw]); if (hist.length > 6) hist.shift();
    knob.style.transform = `translateX(${x}px) rotate(${x / max * 360}deg)`; sl.style.setProperty('--p', (x / max).toFixed(3));
    if (Math.random() < .5) { const r = knob.getBoundingClientRect(); fairy(r.left + r.width / 2, r.top + r.height / 2, true); } };
  const up = ev => { if (ev.pointerId !== id) return;
    sl.removeEventListener('pointermove', move); sl.removeEventListener('pointerup', up); sl.removeEventListener('pointercancel', up);
    sl.classList.remove('active'); releaseRender();
    // Der Wisch IST die Bestätigung (Kritik 9): kein zweites Fenster. Nur Tippen erklärt, wie es geht.
    // Schwung zählt mit (Apple: Endpunkt aus der Geschwindigkeit hochrechnen): ein kräftiger Schubs nach rechts reicht.
    const [t1, x1] = hist[0] || [0, 0], [t2, x2] = hist[hist.length - 1] || [0, 0], vel = t2 > t1 ? (x2 - x1) / (t2 - t1) * 1000 : 0;
    const proj = Math.min(x, max) + Math.max(0, vel) / 1000 * .99 / (1 - .99);
    if (x >= max * .88 || (x > max * .35 && proj >= max)) { knob.style.transform = `translateX(${max}px)`; haptic('heavy'); glitter(knob, 18); setTimeout(() => { if (view && view.turn === view.me && view.caller === null) send({ type: 'call' }); }, 250); setTimeout(() => { knob.style.transform = ''; sl.style.setProperty('--p', 0); }, 600); }
    else if (x < 8) { knob.style.transform = ''; sl.style.setProperty('--p', 0); setTimeout(() => callConfirm(true), 380); }
    else { knob.style.transition = 'transform .35s cubic-bezier(.2,1.5,.4,1)'; knob.style.transform = ''; sl.style.setProperty('--p', 0); setTimeout(() => knob.style.transition = '', 400); } };
  sl.addEventListener('pointermove', move); sl.addEventListener('pointerup', up); sl.addEventListener('pointercancel', up);
});

$app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-slide]')) { e.preventDefault(); callConfirm(false); }
  else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.card[role="button"]')) { e.preventDefault(); e.target.click(); } });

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
    drag.active = true; renderHeld = true; haptic('tap'); // kleiner Haptik-Stups beim Greifen
    const r = drag.el.getBoundingClientRect();
    const g = drag.el.cloneNode(true);
    g.classList.add('ghost'); g.classList.remove('pick', 'deal', 'pop', 'drop', 'flipin');
    g.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:50;pointer-events:none;will-change:transform;`;
    drag.tick = 0; drag.over = null;
    document.body.appendChild(g); drag.ghost = g; drag.ox = r.left; drag.oy = r.top;
    drag.el.classList.add('dragging');
    document.body.classList.add('is-dragging', 'drag-' + drag.kind);
  }
  // Flüssig auch bei 120-Hz-Touch: höchstens einmal pro Bild bewegen und das Ziel prüfen
  drag.mx = e.clientX; drag.my = e.clientY;
  if (drag.raf) return;
  drag.raf = requestAnimationFrame(() => {
    drag.raf = 0; if (!drag.ghost) return;
    const dx = drag.mx - drag.x0, dy = drag.my - drag.y0;
    drag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${Math.max(-12, Math.min(12, dx / 12))}deg) scale(1.08)`;
    if (++drag.tick % 2) return; // Ablageziel nur jedes zweite Bild suchen (spart Layout-Arbeit)
    const over = dropAt(drag.mx, drag.my);
    if (over !== drag.over) { drag.over?.classList.remove('over'); over?.classList.add('over'); drag.over = over; }
  });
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
  if (drag.raf) { cancelAnimationFrame(drag.raf); drag.raf = 0; } drag.over = null;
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
    if (tk === 'own') send({ type: 'takeDiscard', i: ti });
    else if (tk === 'mine' || dy > 40) send({ type: 'takeDiscard' });
  } else if (kind === 'drawn') {
    if (tk === 'own') send({ type: 'exchange', i: ti });
    else if (tk === 'discard' || (!target && dy < -50)) { if (v.drawn?.from !== 'discard') send({ type: 'discardDrawn' }); }
  }
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

// ---------- Modals ----------
// Build 4: Spickzettel im Spiel – die ganze Regel auf einen Blick, ohne das Spiel zu verlassen (Bots warten, solange er offen ist)
function showCheat() {
  const easy = view?.mode === 'easy', adv = view?.mode === 'adv';
  const row = (ic, h, t) => `<div class="chr"><span class="chi" aria-hidden="true">${ic}</span><div><b>${T(h)}</b><span>${T(t)}</span></div></div>`;
  openModal(`<h2>${T('Kurz erklärt')}</h2><div class="cheat">
    ${easy ? row('🎯', 'Ziel', 'Am Ende der Runde gewinnt die kleinste Summe. Deine Karten liegen offen.')
      + row('🔁', 'Dein Zug', 'Nimm die Ablage oder zieh vom Stapel. Tausche die Karte gegen eine eigene oder wirf sie ab.')
    : row('🎯', 'Ziel', 'Jede Nacht zählt die Summe deiner Karten. Wenig ist gut, nach der letzten Nacht gewinnt der kleinste Gesamtstand.')
      + row('🙈', 'Verdeckt', 'Deine Karten liegen verdeckt. Am Anfang siehst du zwei davon: merk sie dir.')
      + row('🔁', 'Dein Zug', '1 Ziehen (Stapel oder Ablage), 2 gegen eine eigene Karte tauschen oder abwerfen, 3 bei Aktionskarten vom Stapel: Aktion nutzen.')
      + `<div class="chr"><span class="chi" aria-hidden="true">✨</span><div><b>${T('Aktionskarten')}</b><span class="chact"><em>5/6 Check</em> ${T('eigene Karte ansehen')}</span><span class="chact"><em>8/9 Sneak</em> ${T('fremde Karte ansehen')}</span><span class="chact"><em>10/11 Switch</em> ${T('zwei Karten blind tauschen')}</span></div></div>`
      + row('🦁', 'Gleiche Karten', 'Kennst du zwei gleiche Karten, leg sie zusammen ab. Liegst du falsch, bekommst du eine Karte dazu.')
      + row('📣', 'Brüllen', 'Glaubst du, die kleinste Summe zu haben, wische „Brüll!“. Alle anderen haben noch einen Zug. Hast du am wenigsten, zählt deine Nacht 0, sonst +7.')
      + (adv ? row('🌠', 'Sonderkarten', 'Im Profi-Modus erklärt sich jede Sonderkarte, sobald du sie ziehst.') : '')}
  </div><div class="row"><button class="go" data-m="close">${T('Weiter spielen')}</button></div>`, 'cheat');
}
function openModal(html, kind = 'x') {
  modalKind = kind; clearTimeout(closeModal.t); $modal.classList.remove('closing');
  $modal.innerHTML = `<div class="mbox">${html}</div>`;
  $modal.classList.remove('hidden');
}
// Apple-Design „gleicher Weg hinaus wie hinein“: das Fenster sinkt kurz zurück und wird durchsichtig, statt hart zu verschwinden
function closeModal() {
  modalKind = null;
  if ($modal.classList.contains('hidden') || reduced.matches) { $modal.classList.add('hidden'); $modal.innerHTML = ''; return; }
  $modal.classList.add('closing'); clearTimeout(closeModal.t);
  closeModal.t = setTimeout(() => { $modal.classList.add('hidden'); $modal.classList.remove('closing'); $modal.innerHTML = ''; }, 170);
}
$modal.addEventListener('click', e => {
  if (e.target === $modal) closeModal();
  const b = e.target.closest('[data-m]');
  if (b) b.dataset.m === 'close' && closeModal();
});


function callConfirm(tapped = false) {
  const v = view; if (!v) return;
  // Vorschau: was weiß ich über meine eigenen Karten?
  const mine = v.players[v.me].cards, kn = mine.filter(c => seenIds.has(c.id));
  const sum = kn.reduce((a, c) => a + seenIds.get(c.id), 0);
  const known = kn.length === mine.length
    ? T('Du kennst alle deine {n} Karten: Summe <b>{s}</b>.', { n: mine.length, s: sum })
    : kn.length ? T('Du kennst {k} von {n} Karten (Summe {s}). {u} sind unbekannt.', { k: kn.length, n: mine.length, s: sum, u: mine.length - kn.length })
    : T('Du kennst keine deiner {n} Karten. Mutig!', { n: mine.length });
  openModal(`<div class="callq"><div class="cu emb">${logoImg('cq')}</div><h2>${T('Wirklich brüllen?')}</h2>${tapped ? `<div class="slhint">👉 ${T('Zum Brüllen den Löwen im Regler ganz nach rechts ziehen.')}</div>` : ''}
    ${v.house?.preview === false ? '' : `<div class="known">${mine.map(c => `<span class="kc ${seenIds.has(c.id) ? '' : 'q'}">${seenIds.has(c.id) ? vn(seenIds.get(c.id)) : '?'}</span>`).join('')}</div><div class="kt">${known}</div>`}<div>${T('Du glaubst, du hast die kleinste Summe. Dein Zug endet sofort und <b>alle anderen haben nur noch einen Zug</b>.')}</div>
    <div class="muted">${T('Hast du dann die kleinste Summe (auch gleichauf), bekommst du 0 Punkte. Sonst deine Summe +7.')}</div></div>
    ${tapped ? `<div class="row"><button data-m="close">${T('Verstanden')}</button></div>` : `<div class="row"><button class="sec" data-m="close">${T('Abbrechen')}</button><button id="mok" class="danger">🦁 ${T('Ja, Brüll!')}</button></div>`}`); // Build 5: nach Tippen nur Erklärung (Brüllen = Wischen), Tastatur/VoiceOver behalten den Knopf
  document.getElementById('mok')?.addEventListener('click', () => { closeModal(); send({ type: 'call' }); });
}
function confirmModal(title, text, ok, fn) {
  openModal(`<h2>${title}</h2><div>${text}</div><div class="row"><button class="sec" data-m="close">${T('Abbrechen')}</button><button id="mok" class="danger">${ok}</button></div>`);
  document.getElementById('mok').onclick = () => { closeModal(); fn(); };
}

// Die groß gezeigte Karte lebt: Tiefe, Licht und Folienglanz (js/holo.js). Bei „Akku sparen“ und „Weniger Bewegung“ bleibt sie ein ruhiges Bild.
const holoOn = () => !isEco() && !isCalm() && !reduced.matches;
function showReveals() {
  const rs = revealQueue; revealQueue = [];
  if (!rs.length || !view) return;
  const items = rs.map(r => {
    const owner = view.players.find(p => p.id === r.owner);
    const idx = owner ? owner.cards.findIndex(c => c.id === r.cardId) : -1;
    const mine = owner && view.players[view.me].id === owner.id;
    const lbl = mine ? T('Deine Karte {i}', { i: idx + 1 }) : `${esc(r.ownerName || owner?.name)}: ${T('Karte {v}', { v: idx + 1 })}`;
    return `<div class="slot bigcard"><div class="shwrap" data-key="${cardKey(r)}">${cardHTML({ v: r.v, m: r.m, k: r.ck ?? r.k, up: false })}</div><span style="font-size:.9rem;color:var(--ink)">${lbl}</span></div>`;
  }).join('');
  openModal(`<h2>${T('Merk dir:')}</h2><div class="cards n${rs.length}">${items}</div><div class="muted">${T('Nur du siehst das. Schließt sich gleich von selbst – oder tippen.')}</div><div class="timer"></div>`, 'reveal');
  if (holoOn()) holoCards([...$modal.querySelectorAll('.shwrap')].map(el => ({ el, key: el.dataset.key })));
  const mb = $modal.querySelector('.mbox'); mb.addEventListener('click', closeModal);
  clearTimeout(showReveals.t); showReveals.t = setTimeout(() => { if (modalKind === 'reveal') closeModal(); }, isBig() ? 9000 : 4500);
}

function roundTable(v) {
  const rounds = Math.max(0, ...v.players.map(p => p.history.length));
  let body = '';
  for (let r = 0; r < rounds; r++) {
    body += `<tr><td>${T(v.mode === 'easy' ? 'R' : 'N')}${r + 1}</td>${v.players.map(p => { const sc = p.history[r]; return `<td>${sc === undefined ? '' : sc <= 0 ? `<b class="zero">${vn(sc)}</b>` : sc}</td>`; }).join('')}</tr>`;
  }
  const foot = v.mode === 'easy' ? `<tr class="sum"><td>🌠</td>${v.players.map(p => `<td><b>${p.stars}</b></td>`).join('')}</tr><tr><td>Σ</td>${v.players.map(p => `<td>${vn(p.total)}</td>`).join('')}</tr>`
    : `<tr class="sum"><td>Σ</td>${v.players.map(p => `<td><b>${vn(p.total)}</b></td>`).join('')}</tr>`;
  return `<table class="score sheet"><tr><th></th>${v.players.map((p, i) => `<th>${avOf(v.profs?.[i])}<br>${esc(p.name)}</th>`).join('')}</tr>${body}${foot}</table>`;
}
function eveningHTML(v) {
  const e = v.series?.eve; if (!e) return '';
  const order = v.players.map((p, i) => i).sort((a, b) => e.pts[b] - e.pts[a]), top = e.pts[order[0]];
  const champs = order.filter(i => e.pts[i] === top);
  return `<div class="eve ${e.done ? 'done' : ''}">${e.done ? `<div class="trophy">🏆</div><b>${T('Sieger des Spieleabends')}</b><div class="champ">${champs.map(i => `${avOf(v.profs?.[i])} ${esc(v.players[i].name)}`).join(' & ')}</div>` : `<b>🏆 ${T('Spieleabend: Spiel {a} von {b}', { a: e.played, b: e.n })}</b>`}
    <ol class="evel">${order.map(i => `<li class="${e.pts[i] === top ? 'top' : ''}"><span>${avOf(v.profs?.[i])} ${esc(v.players[i].name)}</span><b>${T('{n} Pkt.', { n: e.pts[i] })}</b></li>`).join('')}</ol>
    <small class="muted">${T('Platzpunkte pro Spiel: Erste/r bekommt am meisten, Letzte/r 0.')}</small></div>`;
}
function seriesTable(v) {
  const se = v.series; if (!se || se.games.length < 2) return '';
  const wins = v.players.map((p, i) => se.games.filter(g => g.res[i]?.win).length);
  const losses = v.players.map((p, i) => se.games.filter(g => g.res[i]?.lose).length);
  const rows = se.games.map((g, n) => `<tr><td>${T('Spiel {n}', { n: n + 1 })}</td>${v.players.map((p, i) => { const r = g.res[i]; return `<td>${r ? (r.win ? '👑 ' : '') + vn(r.total) : '–'}</td>`; }).join('')}</tr>`).join('');
  return `<h3>🌠 ${T('Eure Serie (gleiche Runde)')}</h3><table class="score sheet"><tr><th></th>${v.players.map((p, i) => `<th>${avOf(v.profs?.[i])}<br>${esc(p.name)}</th>`).join('')}</tr>${rows}
    <tr class="sum"><td>${T('Siege')}</td>${wins.map(w => `<td><b>${w}</b></td>`).join('')}</tr><tr><td>${T('Letzte')}</td>${losses.map(w => `<td>${w}</td>`).join('')}</tr></table>`;
}
// Rückblick: die wichtigsten Momente der Nacht (Brüll, Löwenpaare, Switch, Zauber) nacheinander eingeblendet
function recapHTML(v) {
  const m = (v.moments || []).slice(-8);
  if (!m.length) return '';
  return `<details class="recap" open><summary>🎬 ${T('Rückblick der Nacht')}</summary><ol>${m.map((l, k) => `<li style="animation-delay:${.6 + k * .45}s">${esc(Array.isArray(l) ? T(l[0], l[1]) : l)}</li>`).join('')}</ol></details>`;
}
function showRound() {
  const v = view; if (!v || !v.roundResult) return;
  const rr = v.roundResult, go = v.gameResult, easy = v.mode === 'easy';
  const actions = `<div class="row"><button class="sec" data-m="close">${T('Tisch ansehen')}</button>${v.isHost ? (go ? `<button data-act2="newGame" class="go">🔁 ${T('Revanche')}</button>` : `<button data-act2="nextRound">${T(easy ? 'Nächste Runde' : 'Nächste Nacht')}</button>`) : ''}</div>`;
  if (go) {
    const winners = go.ranking.filter(r => r.winner), losers = go.ranking.filter(r => r.loser);
    const medal = k => ['🥇', '🥈', '🥉'][k] || `${k + 1}.`;
    const keyOf = r => easy ? r.stars + '|' + r.total : String(r.total);
    let place = 0, lastK = null;
    const list = go.ranking.map((r, k) => { if (keyOf(r) !== lastK) { place = k; lastK = keyOf(r); } return `<li class="${r.winner ? 'w' : r.loser ? 'l' : ''}" style="animation-delay:${.25 + k * .18}s"><span class="md">${medal(place)}</span><span class="av">${avOf(v.profs?.[r.i])}</span><span class="nmx">${esc(r.name)}</span><b>${easy ? r.stars + ' 🌠' : vn(r.total)}</b></li>`; }).join('');
    openModal(`<div class="final">
      <div class="crownbig crest">${lionCrest('cw')}</div>
      <div class="wavs">${winners.map(r => avOf(v.profs?.[r.i])).join(' ')}</div>
      <h2>${winners.map(r => esc(r.name)).join(' & ')} ${T(winners.length > 1 ? 'gewinnen!' : 'gewinnt!')}</h2>
      <div class="muted">${easy ? T(winners[0].stars === 1 ? 'mit {k} Sternschnuppe nach {r} Runden' : 'mit {k} Sternschnuppen nach {r} Runden', { k: winners[0].stars, r: v.rounds }) : T('mit {k} Punkten nach {r} Nächten', { k: vn(winners[0].total), r: v.rounds })}</div>
      <ol class="podium">${list}</ol>
      ${eveningHTML(v)}
      ${awardsHTML(v, go)}
      <details open><summary>${T(easy ? 'Alle Runden' : 'Alle Nächte')}</summary>${roundTable(v)}</details>
      ${seriesTable(v)}
      ${!v.isHost ? `<div class="muted">🔁 ${T('Revanche? Der Gastgeber kann sofort ein neues Spiel mit allen starten.')}</div>` : ''}
      <button class="go shbtn" id="shres">📤 ${T('Ergebnis als Bild teilen')}</button>
      ${actions}</div>`, 'round');
    document.getElementById('shres').onclick = shareResult;
  } else {
    const order = rr.rows.map((r, i) => i).sort((a, b) => rr.rows[a].sum - rr.rows[b].sum || rr.rows[a].score - rr.rows[b].score);
    const cards = rr.rows.map((r, i) => {
      const cs = (v.players[i].cards || []).filter(c => c.v !== undefined);
      const pr = new Set(r.pairs || []);
      const called = rr.caller === i;
      const S = T('Summe');
      const calc = easy ? `${S} <b>${vn(r.sum)}</b>${r.winner ? ' → 🌠 ' + T('Sternschnuppe') : ''}`
        : called ? (r.winner ? `${S} ${vn(r.sum)} → ${T('Brüll! geglückt')} = <b>${vn(r.score)}</b>` : `${S} ${vn(r.sum)} + 7 = <b>${vn(r.score)}</b>`) : `${S} = <b>${vn(r.score)}</b>`;
      const why = [r.winner ? (easy ? '🌠 ' + T('kleinste Summe') : '👑 ' + T('kleinste Summe dieser Nacht')) : '', called ? (r.winner ? '🦁 ' + T('Brüll! geglückt') : '🦁 ' + T('Brüll! daneben +7')) : ''].filter(Boolean).join(' · ') || T('Summe der Karten');
      return `<div class="sc ${r.winner ? 'win' : ''}" style="animation-delay:${order.indexOf(i) * .12}s">
        <div class="sch"><span>${r.winner ? '👑 ' : ''}${avOf(v.profs?.[i])} <b>${esc(r.name)}</b>${rr.caller === i ? ` <span class="badge">🦁 ${T('Brüll')}</span>` : ''}</span><span class="pts">${easy ? (r.winner ? '+1 🌠' : '') : (r.score >= 0 ? '+' : '') + vn(r.score)}</span></div>
        <div class="scc">${cs.map((c, k) => `<span class="mini${pr.has(k) ? ' pr' : ''}${r.wasUp?.[k] ? ' wu' : ''}">${c.m ? (MAGIC_IC[c.m] || '✦') : pr.has(k) ? `<s>${vn(c.v)}</s>` : vn(c.v)}</span>`).join('<i>+</i>')}<i>=</i><span class="sum">${vn(r.sum)}</span></div>
        <div class="scl"><span>${calc}</span><small>${why}${(r.notes || []).filter(x => /Löwenmut|Stern-Bonus/.test(x)).map(x => ' · ' + (x.startsWith('Löwenmut') ? '💪 ' + T('Löwenmut −3') : '🌟 ' + T('Stern-Bonus −5'))).join('')}</small></div>
        ${easy ? `<div class="sct">${T('Sternschnuppen:')} <b>${r.stars}</b></div>` : `<div class="sct">${T('Gesamt:')} ${vn(r.before)} ${r.score < 0 ? '−' : '+'} ${Math.abs(r.score)} = <b>${vn(r.total)}</b></div>`}
      </div>`;
    });
    openModal(`<h2>${T(easy ? 'Runde {r} – Wertung' : 'Nacht {r} – Wertung', { r: v.round })}</h2>
      <div class="muted">${easy ? T('Die kleinste Summe bekommt eine Sternschnuppe.') : T('Jede Person bekommt ihre Kartensumme.') + (rr.caller !== null ? ' ' + T('Wer gebrüllt hat: kleinste Summe (auch gleichauf) = 0, sonst +7.') : '') + (rr.finalBy === 'sky' ? ' ' + T('Der Sternenhimmel war dunkel.') : '')}</div>
      <div class="scs">${order.map(i => cards[i]).join('')}</div>
      <div class="muted">${T('Es beginnt: {n}', { n: esc(v.players[rr.nextStart].name) })}</div>
      ${actions}`, 'round');
    suspense();
  }
  $modal.querySelector('[data-act2]')?.addEventListener('click', ev => {
    const a = ev.target.dataset.act2; closeModal();
    if (a === 'newGame') { lastSeqModal = -1; net.newGame(); } else send({ type: 'nextRound' });
  });
}

// Teilen-Bild nach dem Spiel: Podest als PNG (1080×1350), ohne Profilsprüche, nur Spielnamen und Punkte
async function shareResult() {
  const v = view, go = v?.gameResult; if (!go) return;
  // Teilbild am Spielende: Wappenlöwe, Siegername in Cinzel, Rangliste. Nur Canvas, keine fremden Bilder.
  try { await Promise.all(['700 80px Cinzel', '800 40px Nunito', '700 40px Fredoka'].map(f => document.fonts.load(f))); } catch {}
  const rose = document.documentElement.classList.contains('rose');
  const C = rose ? { bg0: '#2a0b26', bg1: '#4a1240', hi: '#f48fbe', mid: '#d64a86', lo: '#8f1a62', txt: '#ffe3ef', dim: '#e6b3cc' } : { bg0: '#0d0b26', bg1: '#241c4f', hi: '#fff0b8', mid: '#e8b84a', lo: '#9c6a1c', txt: '#f6e3a8', dim: '#cdbb8a' };
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createRadialGradient(W / 2, 360, 60, W / 2, 560, 900); bg.addColorStop(0, C.bg1); bg.addColorStop(1, C.bg0); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Strahlen hinter dem Wappen
  g.save(); g.translate(W / 2, 330); for (let i = 0; i < 36; i++) { g.rotate(Math.PI * 2 / 36); g.globalAlpha = i % 2 ? .05 : .1; g.fillStyle = C.mid; g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -1500); g.lineTo(70, -1500); g.closePath(); g.fill(); } g.restore();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) { g.globalAlpha = .15 + rnd() * .6; g.fillStyle = C.hi; g.beginPath(); g.arc(rnd() * W, rnd() * H, rnd() * 2.2, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const gold = g.createLinearGradient(0, 0, W, H); gold.addColorStop(0, C.lo); gold.addColorStop(.35, C.hi); gold.addColorStop(.6, C.mid); gold.addColorStop(1, C.lo);
  g.strokeStyle = gold; g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 1.5; g.strokeRect(50, 50, W - 100, H - 100);
  // Wappenlöwe aus dem SVG
  try {
    const img = new Image(); img.src = logoSrc();
    await img.decode(); const lh = 310, lw = lh * img.naturalWidth / img.naturalHeight; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.drawImage(img, W / 2 - lw / 2, 148, lw, lh); g.shadowBlur = 0;
  } catch {}
  g.textAlign = 'center'; g.fillStyle = gold; g.font = '700 54px Cinzel, Georgia, serif'; g.fillText('LIONSTAR', W / 2, 112);
  const easy = v.mode === 'easy', winners = go.ranking.filter(r => r.winner);
  g.fillStyle = C.txt; g.font = '800 34px Nunito, sans-serif'; g.fillText(T(winners.length > 1 ? 'gewinnen!' : 'gewinnt!').replace('!', '').toUpperCase(), W / 2, 600);
  const wn = winners.map(r => r.name.slice(0, 14)).join(' & ');
  let fs = 92; g.font = `700 ${fs}px Cinzel, Georgia, serif`; while (g.measureText(wn).width > W - 200 && fs > 44) { fs -= 4; g.font = `700 ${fs}px Cinzel, Georgia, serif`; }
  const wg = g.createLinearGradient(0, 500, 0, 560); wg.addColorStop(0, C.hi); wg.addColorStop(1, C.mid); g.fillStyle = wg; g.fillText(wn, W / 2, 545);
  g.fillStyle = C.dim; g.font = '700 32px Nunito, sans-serif';
  g.fillText(easy ? T(winners[0].stars === 1 ? 'mit {k} Sternschnuppe nach {r} Runden' : 'mit {k} Sternschnuppen nach {r} Runden', { k: winners[0].stars, r: v.rounds }) : T('mit {k} Punkten nach {r} Nächten', { k: winners[0].total, r: v.rounds }), W / 2, 650);
  // Rangliste
  const rk = go.ranking.slice(0, 6), rowH = 84, top = 712 + Math.max(0, (6 - rk.length) * rowH / 2) - 20;
  let place = 0, lastK = null;
  rk.forEach((r, k) => {
    const key = easy ? r.stars + '|' + r.total : String(r.total); if (key !== lastK) { place = k; lastK = key; }
    const y = top + k * rowH;
    g.globalAlpha = r.winner ? .22 : .1; g.fillStyle = C.mid; g.beginPath(); g.roundRect?.(150, y, W - 300, rowH - 14, 18); g.fill(); g.globalAlpha = 1;
    g.textAlign = 'left'; g.fillStyle = r.winner ? C.hi : C.txt; g.font = '700 34px Cinzel, Georgia, serif'; g.fillText(`${place + 1}.`, 180, y + 47);
    g.font = '36px sans-serif'; g.fillText(avOf(v.profs?.[r.i]), 250, y + 48);
    g.font = '800 34px Nunito, sans-serif'; g.fillText(r.name.slice(0, 16), 310, y + 47);
    g.textAlign = 'right'; g.font = '800 34px Nunito, sans-serif'; g.fillText(easy ? `${r.stars} ★` : `${r.total} ${T('Punkte')}`, W - 180, y + 47);
  });
  g.textAlign = 'center'; g.fillStyle = gold; g.font = '700 30px Cinzel, Georgia, serif'; g.fillText(T('Tief spielen. Laut brüllen.'), W / 2, H - 118);
  g.fillStyle = C.dim; g.font = '600 24px Nunito, sans-serif'; g.fillText(new Date().toLocaleDateString(getLang()), W / 2, H - 78);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')); const file = new File([blob], 'lionstar.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: 'Lionstar', text: T('Unser Lionstar-Ergebnis 🦁') });
  } catch (e) { if (e?.name === 'AbortError') return; }
  const url = c.toDataURL('image/png');
  openModal(`<h2>📤 ${T('Ergebnis-Bild')}</h2><img src="${url}" alt="${T('Ergebnis-Bild')}" style="width:100%;border-radius:14px"><p class="muted">${T('Lange auf das Bild drücken oder rechts klicken, um es zu speichern.')}</p><a class="btn" href="${url}" download="lionstar.png">${T('Bild speichern')}</a><button class="sec" data-m="close">${T('Zurück')}</button>`);
}
// Spannung bei der Wertung: von der höchsten zur kleinsten Summe deckt jede Karte einzeln auf, die Summe zählt hoch
function suspense() {
  if (reduced.matches) return;
  let d = .3;
  [...$modal.querySelectorAll('.sc')].reverse().forEach(sc => {
    sc.classList.add('sus'); sc.style.animationDelay = '0s';
    sc.querySelectorAll('.mini').forEach(m => { m.style.animationDelay = d.toFixed(2) + 's'; d += .22; setTimeout(() => sfx('flip'), d * 1000 - 200); });
    const sm = sc.querySelector('.sum'), target = parseInt(sm?.textContent, 10);
    if (sm && Number.isFinite(target)) {
      const t0 = d; sm.textContent = '?';
      setTimeout(() => { const st = performance.now(); const tick = () => { const k = Math.min(1, (performance.now() - st) / 600); sm.textContent = vn(Math.round(target * k)); if (k < 1) requestAnimationFrame(tick); else { sm.classList.add('pop'); sfx('tick'); } }; tick(); }, t0 * 1000);
    }
    const tail = sc.querySelectorAll('.scl, .sct, .pts');
    tail.forEach(x => { x.style.animationDelay = (d + .5).toFixed(2) + 's'; x.classList.add('late'); });
    if (sc.classList.contains('win')) setTimeout(() => sc.classList.add('crown'), (d + .7) * 1000);
    d += .7;
  });
}

function showScores() {
  const v = view; if (!v) return;
  openModal(`<h2>${T('Punkte')}</h2>${roundTable(v)}${seriesTable(v)}<button data-m="close">OK</button>`);
}

// Info-Seite (Impressum, Datenschutz, Nutzungsbedingungen, Lizenzen) – Apple verlangt den Datenschutz-Link in der App
// Einstellungen (Startseite): Sprache, Schrift, Akku, Design, Karten, Klänge
// Was weiß ich über meine eigenen verdeckten Karten? (für Tipps)
const seenSum = v => { const cs = v.players[v.me]?.cards || []; const kn = cs.filter(c => c.up ? c.v !== undefined : seenIds.has(c.id)); return { all: kn.length === cs.length, sum: kn.reduce((a, c) => a + (c.up ? c.v : seenIds.get(c.id)), 0), n: cs.length }; };
// ---------- Lionstar Plus ----------
// Ohne Plus: was drin ist und dass der Kauf mit dem Store-Start kommt. Mit Plus (oder Vorschau): alle Extras einstellen.
function showPlus(back) {
  const on = isPlus(), P = px(), pr = getProf(), st = stats(pr);
  const chips = k => `<div class="pxopts">${OPTS[k].map(([val, ic, n]) => `<button class="sec small ${P[k] === val ? 'on' : ''}" data-px="${k}" data-val="${val}">${ic} ${T(n)}</button>`).join('')}</div>`;
  const tog = k => `<button class="sec small ${P[k] ? 'on' : ''}" data-pxt="${k}" aria-pressed="${!!P[k]}">${P[k] ? T('an') : T('aus')}</button>`;
  const perk = ([ic, n, d, k]) => `<div class="perk"><span class="pic">${ic}</span><div><b>${T(n)}</b><small>${T(d)}</small>${on && k ? (OPTS[k] ? chips(k) : ['anim', 'holo', 'pet'].includes(k) ? tog(k) : '') : ''}</div></div>`;
  const pct = (a, b) => b ? Math.round(100 * a / b) + ' %' : '–';
  const statsHTML = `<div class="pstats">${[[T('Partien'), pr.games || 0], [T('Siege'), pr.wins || 0], [T('Siegquote'), pct(pr.wins || 0, pr.games || 0)], [T('Erfolgreich gebrüllt'), st.calls || 0], [T('Löwenpaare'), st.twins || 0], [T('Rudel'), st.packs || 0], [T('Aktionen genutzt'), st.actions || 0], [T('Beste Serie'), st.bestStreak || 0]].map(([n, x]) => `<div><b>${x}</b><small>${n}</small></div>`).join('')}</div>`;
  const R = Object.entries(rivals()).sort((a, b) => (b[1].w + b[1].l) - (a[1].w + a[1].l)).slice(0, 6);
  const rivalsHTML = R.length ? `<ul class="rivals">${R.map(([n, r]) => `<li><span>${AVATARS[r.av] || '🦁'} ${esc(n)}</span><b class="${r.w >= r.l ? 'up' : 'down'}">${r.w} : ${r.l}</b></li>`).join('')}</ul>` : `<div class="muted small">${T('Noch keine Spiele gegen Freunde.')}</div>`;
  const C = cups();
  const cupsHTML = C.length ? `<div class="cups">${C.slice(0, 12).map(c => `<span title="${esc(c.with.join(', '))}">🏆</span>`).join('')}</div>` : `<div class="muted small">${T('Gewinne einen Spieleabend, dann steht hier dein erster Pokal.')}</div>`;
  openModal(`<div class="pluspage"><div class="phead"><span class="pstar">⭐</span><h2>${FREE_ALL ? T('Extras') : 'Lionstar Plus'}</h2><div class="muted">${FREE_ALL ? T('In dieser Version sind alle Extras kostenlos freigeschaltet. Viel Spaß!') : T('Einmalkauf, kein Abo. Nur Verschönerungen, nie Vorteile im Spiel. Keine Werbung.')}</div></div>
    ${FREE_ALL ? '' : on ? `<div class="pon">✅ ${T('Plus ist aktiv')}${localStorage.getItem('ls-plus-bought') ? '' : ' · ' + T('Vorschau')}</div>${canBuy() ? `<button id="pxrest" class="sec small">${T('Käufe wiederherstellen')}</button>` : ''}` : (canBuy() ? `<div class="pbuy"><button id="pxbuy" class="go">⭐ ${T('Plus kaufen')}${pxPrice ? ' · ' + esc(pxPrice) : ''}</button><button id="pxrest" class="sec small">${T('Käufe wiederherstellen')}</button><small>${T('Einmalkauf über deinen App-Store-Account, kein Abo. Plus startet sofort nach dem Kauf.')}</small></div>` : `<div class="pbuy"><b>${T('Bald im App Store und bei Google Play')}</b><small>${T('Kaufen geht nur in der App. In der Web-Version kannst du hier sehen, was drin ist.')}</small></div>`)}
    <div class="perks">${PERKS.filter(x => !FREE_ALL || x[0] !== '🚀').map(perk).join('')}</div>
    ${on ? `<h3>📊 ${T('Große Statistik')}</h3>${statsHTML}<h3>⚔️ ${T('Rivalen-Bilanz')}</h3>${rivalsHTML}<h3>🏆 ${T('Pokal-Vitrine')}</h3>${cupsHTML}` : ''}
    <button id="pxdone" class="go">${T('Fertig')}</button></div>`, 'plus');
  const again = () => { syncPlus(); showPlus(back); };
  $modal.querySelectorAll('[data-px]').forEach(b => b.onclick = () => { setPx(b.dataset.px, b.dataset.val); if (b.dataset.px === 'voice') roarNow(b.dataset.val); again(); });
  $modal.querySelectorAll('[data-pxt]').forEach(b => b.onclick = () => { setPx(b.dataset.pxt, !px()[b.dataset.pxt]); again(); });
  document.getElementById('pxdone').onclick = () => { closeModal(); back?.(); };
  const buy = document.getElementById('pxbuy'), rest = document.getElementById('pxrest');
  if (buy) buy.onclick = async () => { buy.disabled = true; const r = await buyPlus(); buy.disabled = false;
    if (r === 'ok') { toast('⭐ ' + T('Danke! Plus ist jetzt aktiv.'), 3600); fxConfetti(80); sfx('win'); again(); }
    else if (r === 'pending') toast(T('Der Kauf wartet noch auf die Zahlung. Plus startet, sobald sie da ist.'), 4200);
    else if (r === 'error') toast(T('Der Kauf hat nicht geklappt. Bitte später noch einmal versuchen.'), 4200); };
  if (rest) rest.onclick = async () => { rest.disabled = true; const ok = await restorePlus(); rest.disabled = false;
    toast(ok ? '⭐ ' + T('Plus wiederhergestellt.') : T('Kein Plus-Kauf zu diesem Account gefunden.'), 3600); again(); };
  if (canBuy() && !pxPrice) plusPrice().then(p => { if (p && document.getElementById('pxbuy')) { pxPrice = p; again(); } });
}
let pxPrice = null;
const hapticOn = () => localStorage.getItem('ls-haptic') !== '0';
const tipsOn = () => localStorage.getItem('ls-tips') !== '0';
// Florestan (Build 3): Tipps nur am Anfang und mit einem Tipp direkt abschaltbar, für ein aufgeräumtes Spielfeld
$app.addEventListener('click', e => { if (!e.target.closest?.('[data-tipsoff]')) return; e.stopPropagation(); localStorage.setItem('ls-tips', '0'); haptic('tap'); toast(T('Spieltipps aus. In den Einstellungen kannst du sie wieder einschalten.'), 3200); if (view) render(view); });
const hapticBtn = () => `<button class="sec ${hapticOn() ? 'on' : ''}" data-hap aria-pressed="${hapticOn()}">📳 ${T('Vibration')}: ${hapticOn() ? T('an') : T('aus')}</button>`;
const tipsBtn = () => `<button class="sec ${tipsOn() ? 'on' : ''}" data-tips aria-pressed="${tipsOn()}">💡 ${T('Tipps')}: ${tipsOn() ? T('an') : T('aus')}</button>`;
function showSettings(after) {
  openModal(`<h2>⚙️ ${T('Einstellungen')}</h2>
    <div class="langs">${Object.entries(LANGS).map(([k, n]) => `<button class="sec small ${getLang() === k ? 'on' : ''}" data-lang="${k}">${n}</button>`).join('')}</div>
    ${worldPicker()}
    ${deckPicker()}
    <div class="setgrid">${bigBtn()}${themeBtn()}${roseBtn()}${ecoBtn()}${calmBtn()}${hapticBtn()}${tipsBtn()}</div>
    ${audioBtns()}
    <button class="plusbtn" data-plus>⭐ ${FREE_ALL ? T('Extras') : 'Lionstar Plus' + (isPlus() ? ' · ' + T('aktiv') : '')}</button>
    <div class="row two"><button class="sec small" data-report>🐞 ${T('Fehler melden')}</button><button class="sec small" data-info>ℹ️ ${T('Info und Impressum')}</button></div>
    <button data-m="close">${T('Fertig')}</button>`, 'settings');
  $modal.querySelectorAll('[data-report]').forEach(b => b.onclick = showReport);
  const again = () => { after?.(); showSettings(after); };
  $modal.querySelectorAll('[data-plus]').forEach(b => b.onclick = () => showPlus(again));
  $modal.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); again(); });
  $modal.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { toggleBig(); again(); });
  $modal.querySelectorAll('[data-eco]').forEach(b => b.onclick = () => { toggleEco(); again(); });
  $modal.querySelectorAll('[data-calm]').forEach(b => b.onclick = () => { toggleCalm(); again(); });
  $modal.querySelectorAll('[data-hap]').forEach(b => b.onclick = () => { localStorage.setItem('ls-haptic', hapticOn() ? '0' : '1'); if (hapticOn()) { buzz(40); hapticCheck().then(m => m && toast(T(m, { e: esc(window.__hapErr || '') }))); } again(); });
  $modal.querySelectorAll('[data-tips]').forEach(b => b.onclick = () => { localStorage.setItem('ls-tips', tipsOn() ? '0' : '1'); again(); });
  $modal.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { cycleTheme(); again(); });
  $modal.querySelectorAll('[data-rose]').forEach(b => b.onclick = () => { switchRose(); again(); });
  bindDecks($modal, () => after?.());
  bindWorlds($modal, again);
  $modal.querySelectorAll('[data-info]').forEach(b => b.onclick = () => showInfo());
  bindAudio($modal, again);
}
// Fehler melden: Spielstand und Gerät ohne Namen oder persönliche Daten, zum Kopieren oder per E-Mail
const errLog = [];
addEventListener('error', e => { errLog.push(String(e.message).slice(0, 160)); if (errLog.length > 5) errLog.shift(); });
addEventListener('unhandledrejection', e => { errLog.push(String(e.reason?.message || e.reason).slice(0, 160)); if (errLog.length > 5) errLog.shift(); });
function reportText(what) {
  const v = view, ua = navigator.userAgent.replace(/\(([^)]*)\)/, (m, x) => '(' + x.split(';').slice(0, 2).join(';') + ')');
  return [`Lionstar Fehlerbericht`, `Was ist passiert: ${what || '-'}`, `Version: ${BUILD}`, `Gerät: ${ua}`, `Bildschirm: ${innerWidth}×${innerHeight} @${devicePixelRatio}`,
    `Sprache: ${getLang()} · Design: ${localStorage.getItem('ls-theme') || 'auto'} · Karten: ${getDeck()}`,
    v ? `Spiel: ${v.mode}, Nacht ${v.round}/${v.rounds}, Phase ${v.phase}, ${v.players.length} Plätze, ${net?.local ? 'gegen Bots' : isHost ? 'Gastgeber' : 'Gast'}` : 'Spiel: keins',
    v ? `Letzte Züge: ${v.log.slice(-3).map(l => Array.isArray(l) ? l[0] : l).join(' | ')}` : '', errLog.length ? `Fehler: ${errLog.join(' | ')}` : ''].filter(Boolean).join('\n');
}
function showReport() {
  openModal(`<h2>🐞 ${T('Fehler melden')}</h2><p class="muted">${T('Beschreib kurz, was passiert ist. Version, Gerät und Spielstand hängen wir ohne Namen an.')}</p>
    <textarea id="rq" rows="4" maxlength="600" placeholder="${T('Zum Beispiel: Nach dem Brüllen blieb das Spiel hängen.')}"></textarea>
    <details><summary class="muted">${T('Was wird mitgeschickt?')}</summary><pre id="rp" class="rpre"></pre></details>
    <div class="row"><button class="sec" id="rcopy">📋 ${T('Kopieren')}</button>${OWNER?.email ? `<button id="rmail">✉️ ${T('Per E-Mail')}</button>` : ''}</div>
    <button class="sec" data-m="close">${T('Zurück')}</button>`, 'report');
  const q = document.getElementById('rq'), pre = document.getElementById('rp');
  const upd = () => { pre.textContent = reportText(q.value.trim()); }; q.oninput = upd; upd();
  document.getElementById('rcopy').onclick = async () => { try { await navigator.clipboard.writeText(reportText(q.value.trim())); toast(T('Kopiert. Schick es uns gern per Nachricht.')); } catch { pre.parentElement.open = true; toast(T('Bitte den Text markieren und kopieren.')); } };
  document.getElementById('rmail')?.addEventListener('click', () => { location.href = `mailto:${OWNER.email}?subject=${encodeURIComponent('Lionstar Fehler')}&body=${encodeURIComponent(reportText(q.value.trim()))}`; });
}
function showInfo(tab = 'about') {
  openModal(`<h2>ℹ️ Lionstar</h2>${legalHTML(getLang(), tab)}<button data-m="close">${T('Schließen')}</button>`, 'info');
  $modal.querySelectorAll('[data-ltab]').forEach(b => b.onclick = () => showInfo(b.dataset.ltab));
  // Vorschau von Lionstar Plus für Tests vor dem Store-Start: 7× auf die Versionsnummer tippen
  const ver = $modal.querySelector('.ver'); let taps = 0, tt = 0;
  if (ver && !NATIVE && !FREE_ALL) ver.onclick = () => { clearTimeout(tt); tt = setTimeout(() => { taps = 0; }, 1500); if (++taps < 7) return; taps = 0; setPlus(!isPlus()); syncPlus(); toast(isPlus() ? '⭐ ' + T('Plus-Vorschau an') : T('Plus-Vorschau aus')); };
}

let menuSetsOpen = false;
function showMenu() {
  // Kritik 14: oben nur Weiter, Punkte, Regeln, Pause/Verlassen; alles andere unter „Einstellungen“ (zugeklappt)
  openModal(`<h2>${T('Menü')}</h2><button class="go" data-m="close">▶ ${T('Weiter spielen')}</button>
    <div class="row two"><button class="sec" id="m-sc">${T('Punkteliste')}</button><button class="sec" id="m-ru">${T('Spielregeln')}</button></div>
    ${net?.local ? '' : `<button class="sec" id="m-sh">${T('Einladungslink teilen')}</button>`}
    ${(lobby?.watchers || []).length ? `<div class="wlist"><b>👁 ${T('Zuschauer')}</b>${lobby.watchers.map(w => `<span class="wch">${esc(w.name)}${isHost ? `<button class="x" data-unwatch="${esc(w.token)}" aria-label="${T('Entfernen')}" title="${T('Entfernen')}">✕</button>` : ''}</span>`).join('')}</div>` : ''}
    ${net?.local && view?.phase !== 'gameOver' ? `<button class="sec" id="m-pz">⏸ ${T('Pause, später weiterspielen')}</button>` : ''}
    <button class="${net?.local ? 'sec' : 'danger'}" id="m-lv">${T(net?.local ? 'Spiel beenden' : isHost ? 'Raum schließen' : 'Spiel verlassen')}</button>
    <button class="sec" id="m-set">⚙️ ${T('Einstellungen')}</button>`); // Build 5: eine Einstellungsseite für Startseite und Spiel
  document.getElementById('m-set').onclick = () => showSettings(() => render());
  $modal.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); closeModal(); render(); });
  $modal.querySelectorAll('[data-info]').forEach(b => b.onclick = () => showInfo());
  $modal.querySelectorAll('[data-report]').forEach(b => b.onclick = showReport);
  $modal.querySelectorAll('[data-big]').forEach(b => b.onclick = () => { toggleBig(); closeModal(); render(); });
  $modal.querySelectorAll('[data-eco]').forEach(b => b.onclick = () => { toggleEco(); closeModal(); render(); });
  $modal.querySelectorAll('[data-calm]').forEach(b => b.onclick = () => { toggleCalm(); closeModal(); render(); });
  $modal.querySelectorAll('[data-theme]').forEach(b => b.onclick = () => { cycleTheme(); closeModal(); render(); });
  $modal.querySelectorAll('[data-rose]').forEach(b => b.onclick = () => { switchRose(); closeModal(); render(); });
  bindDecks($modal, render);
  bindWorlds($modal, () => { closeModal(); render(); });
  bindAudio($modal, () => { closeModal(); showMenu(); });
  document.getElementById('m-sc').onclick = showScores;
  document.getElementById('m-ru').onclick = () => showRules(view?.mode);
  if (document.getElementById('m-sh')) document.getElementById('m-sh').onclick = async () => {
    const link = `${BASE_URL}?r=${net.code}${net.fp ? '#h=' + net.fp : ''}`;
    try { await shareLink({ title: APP, url: link }); } catch {}
  };
  document.getElementById('m-lv').onclick = () => { closeModal(); leave(); };
  $modal.querySelectorAll('[data-unwatch]').forEach(b => b.addEventListener('click', () => { net?.kickWatcher?.(b.dataset.unwatch); b.closest('.wch')?.remove(); toast(T('Zuschauer entfernt')); }));
  document.getElementById('m-pz')?.addEventListener('click', () => { closeModal(); heartbeat(false); net?.suspend?.(); net = null; home(); });
}

const RULES = {
  base: `<h3>So geht's</h3><ul>
    <li>Jede Person hat 4 verdeckte Karten vor sich. Am Ende zählt die Summe – <b>so wenig wie möglich</b>. Werte von 0 bis 12, die 0 (Lionstar) ist die beste Karte.</li>
    <li><b>Dein Zug:</b> Ziehe vom Stapel <i>oder</i> nimm die oberste Karte der Ablage. Tausche sie gegen eine eigene Karte (die alte kommt offen auf die Ablage) oder wirf eine Stapelkarte direkt ab. Die Ablage musst du tauschen. Eingetauschte Karten liegen verdeckt.</li>
    <li>Ist der Stapel leer, wird die Ablage (bis auf die oberste Karte) neu gemischt.</li></ul>`,
  easy: `<h3>🧸 Einfach</h3><ul><li>Du siehst deine eigenen Karten immer – niemand muss sich etwas merken. Die anderen sehen sie nicht.</li>
    <li>Keine Aktionen: Alle Karten zählen nur als Zahl.</li><li>Jede Person hat <b>6 Züge</b>, dann endet die Runde von selbst.</li>
    <li>💡 Tipp zeigt dir einen guten Zug, ↩ nimmt eine Auswahl zurück. Erst „Tauschen“ bestätigt.</li>
    <li>Die kleinste Summe bekommt eine 🌠 Sternschnuppe (bei Gleichstand alle). Nach 3 Runden gewinnen die meisten Sternschnuppen, bei Gleichstand die kleinere Gesamtsumme.</li></ul>`,
  normal: `<h3>🦁 Normal</h3><ul><li><b>Start:</b> Jede Person schaut sich heimlich 2 ihrer Karten an.</li>
    <li><b>Aktionen</b> (nur wenn du die Karte frisch vom Stapel ziehst und direkt abwirfst):<br>5 und 6 👁 <b>Check</b> – eine eigene verdeckte Karte ansehen.<br>8 und 9 👀 <b>Sneak</b> – eine verdeckte Karte eines Mitspielers ansehen.<br>10 und 11 🔄 <b>Switch</b> – eine eigene Karte blind mit einer Karte eines Mitspielers tauschen.<br>0 bis 4, 7 und 12 haben keine Aktion.</li>
    <li><b>Löwenpaar und Rudel:</b> Statt einfach zu tauschen, wählst du 2 (Löwenpaar) oder mehr (Rudel) eigene Karten, die gleich sind. Sie werden für alle aufgedeckt. Sind alle gleich, kommen sie auf die Ablage und die gezogene Karte liegt an ihrer Stelle – du hast weniger Karten. Sonst bleiben sie offen liegen, bis du wieder dran bist (dann werden sie wieder umgedreht), und die gezogene Karte kommt verdeckt dazu.</li>
    <li><b>Brüll!</b> Zu Beginn deines Zugs darfst du brüllen statt zu ziehen. Alle anderen haben noch einen Zug.</li>
    <li><b>Wertung:</b> Jede Person bekommt ihre Summe. Wer gebrüllt hat und die kleinste Summe hat (auch gleichauf), bekommt 0, sonst Summe +7.</li>
    <li>Nach 5 Nächten (kurz 3, lang 8) gewinnt die kleinste Gesamtsumme.</li></ul>`,
  adv: `<h3>🌠 Advanced</h3><ul><li>Alles wie Normal, dazu 10 <b>Zauberkarten</b> ohne Wert. Wer eine vom Stapel zieht, führt sie sofort aus, der Zug endet.<br>
    ✨ <b>Wishcall</b> – nenne einen Wert. Die nächste Person im Uhrzeigersinn, die ihn hat, gibt ihn dir; du gibst eine eigene Karte dafür. Beide liegen danach offen.<br>
    🦁 <b>Roar</b> – alle anderen decken eine verdeckte Karte ihrer Wahl auf.<br>
    🌑 <b>Eclipse</b> – alle offenen Karten einer Person werden wieder verdeckt.<br>
    💫 <b>Comet</b> – alle geben gleichzeitig eine verdeckte Karte an die nächste Person weiter.<br>
    🐾 <b>Paw</b> – bleibt als Marke bei dir. Einmal außerhalb deines Zugs darfst du die gerade abgelegte Karte gegen eine eigene tauschen.</li>
    <li>⭐ <b>Sternbild:</b> Statt zu ziehen zwei eigene Karten zeigen. Ergeben sie genau 10, kommen beide weg und du ziehst nur eine nach. Sonst bleiben beide offen.</li>
    <li>🌌 <b>Sternenhimmel:</b> 6 Sterne. Nach jeder Tischrunde und bei jeder abgelegten 0 erlischt einer. Ist der Himmel dunkel, haben alle anderen noch einen Zug. Brüllen geht weiterhin.</li></ul>`,
};
function showRules(mode) {
  const order = mode ? [mode, ...['easy', 'normal', 'adv'].filter(m => m !== mode)] : ['easy', 'normal', 'adv'];
  const RL = getLang() === 'de' ? RULES : (T.rules() || RULES);
  openModal(`<div class="rules"><h2>${T('Spielregeln')} 🦁</h2>${RL.base}${order.map(m => RL[m]).join('')}</div><button data-m="close">${T('Schließen')}</button>`);
}

// ---------- Start ----------
initLandscape(document.getElementById('land'));
initAmbient(); applyTheme();
if (!NATIVE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
const params = new URLSearchParams(location.search);
let pre = (params.get('r') || '').toUpperCase().slice(0, 5);
let preFp = (new URLSearchParams(location.hash.slice(1)).get('h') || '').toLowerCase();
home(CODE_RE.test(pre) ? pre : '');
// Einladung per Link lionstar://join?r=CODE (QR-Code im Browser → „In der App öffnen“): App springt direkt in den Raum
function openInvite(url) {
  try {
    const u = new URL(url), r = (u.searchParams.get('r') || '').toUpperCase().slice(0, 5);
    if (!CODE_RE.test(r) || net) return;
    pre = r; preFp = (u.searchParams.get('h') || new URLSearchParams(u.hash.slice(1)).get('h') || '').toLowerCase();
    closeExplain(); closeModal(); home(r);
  } catch {}
}
if (NATIVE) { const A = window.Capacitor?.Plugins?.App; A?.getLaunchUrl?.().then(x => x?.url && openInvite(x.url)).catch(() => {}); A?.addListener?.('appUrlOpen', e => openInvite(e?.url)); }
intro(() => logoImg('il'));
if (!CODE_RE.test(pre) && explainDue(getProf().games || 0)) showFilm();
