// Netzwerk v2: verschlüsseltes Relais über öffentliche MQTT-Broker (WebSocket).
// - Funktioniert in jedem Netz (WLAN, Mobilfunk), da keine Direktverbindung nötig ist.
// - Gastgeber ist autoritativ (Spiellogik läuft nur dort).
// - Jeder Spieler hat ein eigenes ECDH-Schlüsselpaar; Nachrichten zwischen Gastgeber und
//   Spieler sind Ende-zu-Ende mit AES-GCM verschlüsselt. Andere Mitspieler und der Broker
//   können verdeckte Karten nicht mitlesen. Zähler verhindern das Wiederabspielen von Aktionen.
import * as E from './engine.js?v=42';
import * as BOT from './bot.js?v=42';
import { RELAY_URL } from './config.js?v=42';
// Programmversion (aus ?v= der Modul-URL): alle im Raum müssen dieselbe haben, sonst fehlen Animationen oder Aktionen
export const BUILD = new URL(import.meta.url).searchParams.get('v') || 'dev';

const BROKERS = window.TS_BROKERS || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const te = new TextEncoder(), td = new TextDecoder();
const ECDH = { name: 'ECDH', namedCurve: 'P-256' };
// Profil (lokal gespeichert, beim Beitreten mitgeschickt): Avatar-Index, Siege, Spiele, zufällige Profil-ID
export const AVATARS = ['🦁', '🐉', '🦊', '🐼', '🐸', '🐙', '🦉', '🐯', '🐨', '🦋', '🐳', '🌈', '⭐', '🍄', '👑', '🔥', '👸', '🤴', '🧚', '🐶', '🐱', '🌸'];
// Begleiter neben dem Namen: 0 = keiner, 1 = lockiger Hund (eigene Zeichnung), sonst Emoji
export const PETS = ['', 'lagotto', '🐶', '🐩', '🐱', '🐰', '🐹', '🦜', '🐢', '🐴', '🐷', '🦔', 'lion'];
const txt = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n) : '';
const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
// Alles, was vom Gastgeber kommt, ist für Gäste und Zuschauer fremde Eingabe: Ein manipulierter Gastgeber könnte
// sonst HTML (z. B. eine Weiterleitung) in Zahlen- oder Textfelder schmuggeln. Darum Zeichen entfernen, mit denen
// HTML oder Attribute entstehen, Zahlen nur als echte endliche Zahlen durchlassen und Tiefe/Länge begrenzen.
const HTMLISH = /[<>"'`]/g;
export function sanHost(x, d = 0) {
  if (d > 12) return null;
  if (typeof x === 'string') return x.length > 2000 ? x.slice(0, 2000).replace(HTMLISH, '') : x.replace(HTMLISH, '');
  if (typeof x === 'number') return Number.isFinite(x) ? x : 0;
  if (typeof x === 'boolean' || x === null) return x;
  if (Array.isArray(x)) return x.slice(0, 500).map(v => sanHost(v, d + 1));
  if (typeof x === 'object') { const o = {}; let k = 0; for (const key of Object.keys(x)) { if (++k > 300) break; if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue; o[key.replace(HTMLISH, '')] = sanHost(x[key], d + 1); } return o; }
  return null;
}
export function sanProf(p) {
  if (!p || typeof p !== 'object') return null;
  const pid = typeof p.pid === 'string' && /^[a-z0-9-]{8,40}$/.test(p.pid) ? p.pid : null;
  const PXV = { frame: ['none', 'gold', 'rainbow', 'stars', 'night'], roar: ['gold', 'star', 'flame'], voice: ['proud', 'deep', 'young', 'echo'], win: ['fireworks', 'parade', 'stars'] };
  const px = p.px && typeof p.px === 'object' ? Object.fromEntries(Object.entries(PXV).map(([k, ok]) => [k, ok.includes(p.px[k]) ? p.px[k] : ok[0]])) : null;
  return { pid, av: int(p.av, AVATARS.length - 1), wins: int(p.wins, 99999), games: int(p.games, 99999), pet: int(p.pet, PETS.length - 1), petName: txt(p.petName, 16), motto: txt(p.motto, 44), px };
}
const pubProf = p => p ? { av: p.av, wins: p.wins, games: p.games, pet: p.pet, petName: p.petName, motto: p.motto, bot: p.bot, px: p.px || null } : null;

export const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/;

export function newCode() {
  let s = '';
  for (const b of crypto.getRandomValues(new Uint8Array(5))) s += ALPHABET[b % ALPHABET.length];
  return s;
}

const b64 = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', te.encode(s)));

// Raum-Thema und Raum-Schlüssel stammen beide aus einer langsamen Ableitung (PBKDF2) des Codes:
// Wer auf dem öffentlichen Server mitliest, kann so nicht in Sekunden alle Codes durchprobieren.
async function roomInfo(code) {
  const mat = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: te.encode('lionstar-v1|raum'), iterations: 200000, hash: 'SHA-256' }, mat, 384));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  const base = 'lionstar/v1/' + hex(bits.slice(32, 48).buffer);
  return { base, key };
}
// Fingerabdruck des Gastgeber-Schlüssels – steht im Einladungslink, damit sich niemand als Gastgeber ausgeben kann
export async function hostFp(pub) { return (await sha('fp|' + pub.x + '|' + pub.y)).slice(0, 20); }
const PINS = 'ls-pins';
function loadPin(code) { try { const p = JSON.parse(localStorage.getItem(PINS) || '{}')[code]; return p && Date.now() - p.t < 4 * 864e5 ? p.fp : null; } catch { return null; } }
function savePin(code, fp) { try { const all = JSON.parse(localStorage.getItem(PINS) || '{}'); for (const k in all) if (Date.now() - all[k].t > 4 * 864e5) delete all[k]; all[code] = { fp, t: Date.now() }; localStorage.setItem(PINS, JSON.stringify(all)); } catch {} }

async function enc(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return b64(out);
}
async function dec(key, str) {
  try {
    const u = unb64(String(str));
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12));
    return JSON.parse(td.decode(pt));
  } catch { return null; }
}
async function newKeyPair() {
  const kp = await crypto.subtle.generateKey(ECDH, true, ['deriveKey']);
  return { priv: await crypto.subtle.exportKey('jwk', kp.privateKey), pub: await crypto.subtle.exportKey('jwk', kp.publicKey) };
}
const pubOnly = j => ({ kty: 'EC', crv: 'P-256', x: String(j.x), y: String(j.y) });
const idOf = pub => sha('id|' + pub.x + '|' + pub.y).then(h => h.slice(0, 16));
async function shared(privJwk, pubJwk) {
  const priv = await crypto.subtle.importKey('jwk', privJwk, ECDH, false, ['deriveKey']);
  const pub = await crypto.subtle.importKey('jwk', pubOnly(pubJwk), ECDH, false, []);
  return crypto.subtle.deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Verbindung zu allen Brokern gleichzeitig (Ausfallsicherheit). Doppelte Nachrichten werden über Zähler verworfen.
class Mesh {
  constructor({ will, onMessage, onChange, subs }) {
    this.subs = subs; this.onMessage = onMessage; this.onChange = onChange;
    this.clients = BROKERS.map(url => {
      const c = mqtt.connect(url, {
        clientId: 'ts_' + hex(crypto.getRandomValues(new Uint8Array(8))),
        keepalive: 30, reconnectPeriod: 2500, connectTimeout: 8000, clean: true, will,
      });
      c.on('connect', () => { c.subscribe(this.subs, { qos: 0 }); this.changed(true); });
      c.on('close', () => this.changed());
      c.on('offline', () => this.changed());
      c.on('error', () => {});
      c.on('message', (t, p) => this.onMessage(t, td.decode(p)));
      return c;
    });
  }
  get connected() { return this.clients.some(c => c.connected); }
  // Nur bei echter Änderung melden (nicht bei jedem fehlgeschlagenen Wiederverbindungsversuch)
  changed(force) {
    const n = this.clients.filter(c => c.connected).length;
    if (!force && n === this.lastN) return;
    this.lastN = n;
    this.onChange?.();
  }
  publish(topic, payload, retain = false) {
    for (const c of this.clients) if (c.connected) c.publish(topic, payload, { qos: 0, retain });
  }
  wake() { for (const c of this.clients) if (!c.connected && !c.disconnecting) c.reconnect(); }
  end() { for (const c of this.clients) c.end(false); }
}

// Eigenes Relais (Cloudflare Worker, js/config.js): gleiche Schnittstelle wie Mesh, aber nur ein Server mit
// Auftragsverarbeitungsvertrag statt öffentlicher MQTT-Broker. Protokoll: JSON-Textnachrichten
// {s:[Abos]} · {p:Thema,d:Inhalt,r:gespeichert} · {w:Testament} · {bye:1}; Server schickt {t:Thema,d:Inhalt}.
class Relay {
  constructor({ will, onMessage, onChange, subs }) {
    this.subs = subs; this.will = will; this.onMessage = onMessage; this.onChange = onChange;
    this.room = subs[0].split('/')[2];
    this.ws = null; this.ok = false; this.ended = false; this.retry = 0;
    this.open();
    // Lebenszeichen: Cloudflare antwortet ohne das Raum-Objekt aufzuwecken; bleibt die Antwort aus, neu verbinden
    this.pingT = setInterval(() => {
      if (!this.ok) return;
      if (Date.now() - this.lastIn > 45000) { try { this.ws.close(); } catch {} return; }
      try { this.ws.send('ping'); } catch {}
    }, 20000);
  }
  open() {
    if (this.ended) return;
    clearTimeout(this.reT);
    const ws = this.ws = new WebSocket(`${RELAY_URL}?r=${this.room}`);
    const fail = setTimeout(() => { if (ws.readyState !== 1) try { ws.close(); } catch {} }, 8000);
    ws.onopen = () => {
      clearTimeout(fail); this.retry = 0; this.lastIn = Date.now();
      if (this.will) ws.send(JSON.stringify({ w: { t: this.will.topic, d: this.will.payload, r: !!this.will.retain } }));
      ws.send(JSON.stringify({ s: this.subs }));
      this.ok = true; this.onChange?.();
    };
    ws.onmessage = e => {
      this.lastIn = Date.now();
      if (e.data === 'pong') return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (typeof m.t === 'string' && typeof m.d === 'string') this.onMessage(m.t, m.d);
    };
    ws.onclose = ws.onerror = () => {
      clearTimeout(fail);
      if (this.ws !== ws) return;
      this.ws = null;
      const was = this.ok; this.ok = false;
      if (was) this.onChange?.();
      if (!this.ended) this.reT = setTimeout(() => this.open(), Math.min(10000, 1500 * ++this.retry));
    };
  }
  get connected() { return this.ok; }
  publish(topic, payload, retain = false) {
    if (this.ok) try { this.ws.send(JSON.stringify({ p: topic, d: payload, r: retain })); } catch {}
  }
  wake() { if (!this.ws && !this.ended) this.open(); }
  end() {
    this.ended = true; clearInterval(this.pingT); clearTimeout(this.reT);
    const ws = this.ws; this.ws = null; this.ok = false;
    if (ws) { try { if (ws.readyState === 1) ws.send(JSON.stringify({ bye: 1 })); } catch {} setTimeout(() => { try { ws.close(); } catch {} }, 300); }
  }
}
const Net = RELAY_URL ? Relay : Mesh;

// Eindeutige Identität pro Raum und Browser-Tab (mehrere Tabs im selben Browser bekommen verschiedene Plätze)
async function claimIdentity(code) {
  for (let slot = 0; slot < 6; slot++) {
    const lockName = `ts-id-${code}-${slot}`;
    let got = true;
    if (navigator.locks) {
      got = await new Promise(res => {
        navigator.locks.request(lockName, { ifAvailable: true }, lock => {
          if (!lock) { res(false); return; }
          res(true);
          return new Promise(() => {}); // Sperre für die Lebensdauer des Tabs halten
        }).catch(() => res(slot === 0));
      });
    } else if (slot > 0) break;
    if (!got) continue;
    let ident = load(lockName);
    if (!ident || !ident.priv) { ident = { ...(await newKeyPair()), n: 0 }; save(lockName, ident); }
    return { ident, storeKey: lockName };
  }
  return { ident: { ...(await newKeyPair()), n: 0 }, storeKey: null };
}

const BOT_EMOTES = {
  cub: { proud: ['🤩', '🥳', '😂'], worried: ['😱', '🙈', '😨'], robbed: ['🙀', '😢', '😱'], oops: ['🙈', '😬'], happy: ['🥳', '🤩', '🙌'], sad: ['😢', '🥺'] },
  lioness: { proud: ['😏', '👏'], worried: ['🤔', '😬'], robbed: ['😡', '🤔'], oops: ['😬', '🤔'], happy: ['😏', '👏', '💖'], sad: ['😢', '🤔'] },
  king: { proud: ['😎', '🦁', '🔥'], worried: ['😏', '🤔'], robbed: ['😏', '😡'], oops: ['😏'], happy: ['😎', '🦁', '👏'], sad: ['😴', '🤔'] },
};
// Fester Zufall aus einem Text (Wochen-Challenge): mulberry32
export function seeded(str) {
  let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// ---------------- Gastgeber ----------------
// Spieloptionen: Modus, Länge (3 kurz / 5 / 8 Nächte), Zug-Zeitlimit online (0 = aus, 30 oder 60 Sekunden)
export const normOpts = o => ({ mode: E.MODES.includes(o?.mode) ? o.mode : 'normal', nights: [3, 5, 8].includes(o?.nights) ? o.nights : 5, timer: [0, 30, 60].includes(o?.timer) ? o.timer : 0, house: E.normHouse(o?.house), evening: [0, 3, 5].includes(o?.evening) ? o.evening : 0 });
export class Host {
  constructor(h, { code, name, prof, resume, opts }) {
    this.h = h; this.prof = sanProf(prof);
    this.opts = normOpts(opts);
    this.seats = [];     // {id, name, pub, lastN, key(CryptoKey, wird nicht gespeichert)}
    this.presence = {};  // id -> bool
    this.revealN = 0;
    this.local = !!(resume ? resume.local : opts?.local); // nur gegen Bots auf diesem Gerät, ohne Server
    this.weekly = (resume ? resume.weekly : opts?.weekly) || null; // Wochen-Challenge: fester Kartenstapel für alle in dieser Woche
    this.code = resume?.code || code || newCode();
    this.ready = this.init({ name, resume }).catch(e => h.onError?.('Startfehler: ' + e.message));
  }
  async init({ name, resume }) {
    if (resume) {
      this.hostKey = resume.hostKey; this.state = resume.state ? E.deserialize(resume.state) : null;
      this.seats = resume.seats; this.revealN = resume.revealN || 0; this.banned = Array.isArray(resume.banned) ? resume.banned.filter(x => typeof x === 'string').slice(-50) : []; this.series = resume.series || null; this.opts = normOpts(resume.opts || this.opts);
      const hs = this.seats.find(s => s.id === 'host'); if (hs && this.prof) hs.prof = this.prof;
    } else {
      this.hostKey = await newKeyPair();
      this.seats = [{ id: 'host', name, pub: null, lastN: 0, prof: this.prof }];
      this.state = null;
    }
    for (const s of this.seats) if (s.pub) s.key = await shared(this.hostKey.priv, s.pub);
    this.fp = await hostFp(this.hostKey.pub);
    if (this.local) { this.h.onStatus?.('online'); this.push(); return; }
    const { base, key } = await roomInfo(this.code);
    this.base = base; this.roomKey = key;
    this.mesh = new Net({
      will: { topic: base + '/hp', payload: '0', retain: true, qos: 0 },
      subs: [base + '/join', base + '/up/+', base + '/pr/+'],
      onMessage: (t, p) => { this.q = (this.q || Promise.resolve()).then(() => this.onMsg(t, p)).catch(() => {}); },
      onChange: () => this.onConn(),
    });
    // Gastgeber im Hintergrund = für alle offline (Spiel wartet dann ohnehin auf ihn)
    document.addEventListener('visibilitychange', () => {
      if (this.closed) return;
      const vis = document.visibilityState === 'visible';
      if (vis) this.mesh.wake();
      if (this.mesh.connected) this.mesh.publish(this.base + '/hp', vis ? '1' : '0', true);
      this.push();
    });
    this.push();
  }
  onConn() {
    if (this.closed) return;
    if (this.mesh.connected) {
      const pubHost = () => this.mesh.publish(this.base + '/host', JSON.stringify({ pub: pubOnly(this.hostKey.pub) }), true);
      pubHost();
      // Gastgeber-Schlüssel regelmäßig erneuern, falls jemand die gespeicherte Nachricht überschreibt (Beitreten bleibt durch den Fingerabdruck im Link geschützt)
      if (!this.hostT) this.hostT = setInterval(() => { if (!this.closed && this.mesh.connected) pubHost(); }, 15000);
      this.mesh.publish(this.base + '/hp', '1', true);
      this.h.onStatus?.('online');
      this.push();
    } else this.h.onStatus?.('Keine Verbindung – erneuter Versuch …');
  }
  async onMsg(topic, payload) {
    if (this.closed) return;
    const rest = topic.slice(this.base.length + 1);
    if (rest.startsWith('pr/')) {
      const id = rest.slice(3);
      const on = payload === '1';
      if (this.seats.some(s => s.id === id) && this.presence[id] !== on) { this.presence[id] = on; this.push(); }
      return;
    }
    if (rest === 'join') {
      // Schutz vor Flut: höchstens 30 Beitrittsversuche in 10 s, sonst friert der Gastgeber nicht ein
      const now = Date.now(); this.jt = (this.jt || []).filter(t => now - t < 10000);
      if (this.jt.length >= 30) return; this.jt.push(now);
      const m = await dec(this.roomKey, payload);
      if (!m || !m.pub || typeof m.pub.x !== 'string' || typeof m.pub.y !== 'string') return;
      let key;
      try { key = await shared(this.hostKey.priv, m.pub); } catch { return; }
      const id = await idOf(m.pub);
      this.lastJoin = this.lastJoin || {};
      if (now - (this.lastJoin[id] || 0) < 1200) return; // doppelte Nachricht über beide Server
      this.lastJoin[id] = now;
      // Vom Gastgeber entfernt (Spieler oder Zuschauer): kommt mit derselben Kennung nicht wieder herein
      if ((this.banned || []).includes(id)) { this.mesh.publish(`${this.base}/dn/${id}/e`, await enc(key, { k: 'fatal', error: 'Du wurdest aus dem Raum entfernt.' })); return; }
      const name = String(m.name || 'Gast').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16) || 'Gast';
      // Veraltete App beim Mitspieler (z. B. alte Seite noch offen): zum Neuladen auffordern, statt halb kaputt mitzuspielen
      if (String(m.ver || '') !== BUILD) {
        this.mesh.publish(`${this.base}/dn/${id}/e`, await enc(key, { k: 'fatal', reload: true, ver: BUILD,
          error: 'Es gibt eine neue Version von Lionstar. Bitte lade die Seite neu (oben im Browser ↻ oder nach unten ziehen) und tritt dann wieder bei.' }));
        return;
      }
      let seat = this.seats.find(s => s.id === id);
      if (!seat && this.state && !this.local) {
        // Spiel läuft schon: als Zuschauer dabei sein (sieht nur, was alle sehen; kann nichts tun)
        this.watchers = (this.watchers || []).filter(w => now - w.at < 4 * 3600e3);
        let w = this.watchers.find(x => x.id === id);
        if (!w) { if (this.watchers.length >= 12) { this.mesh.publish(`${this.base}/dn/${id}/e`, await enc(key, { k: 'fatal', error: 'Es schauen schon sehr viele zu. Versuch es später noch einmal.' })); return; } w = { id }; this.watchers.push(w); }
        Object.assign(w, { key, name, at: now });
        this.push();
        return;
      }
      if (!seat) {
        const deny = this.state ? 'Das Spiel läuft bereits – neue Spieler können erst beim nächsten Spiel dazukommen.'
          : this.seats.length >= E.MAX_PLAYERS ? 'Der Raum ist voll (max. 5 Spieler).' : null;
        if (deny) { this.mesh.publish(`${this.base}/dn/${id}/e`, await enc(key, { k: 'fatal', error: deny })); return; }
        seat = { id, name, pub: pubOnly(m.pub), lastN: 0, prof: sanProf(m.prof) };
        this.seats.push(seat);
      } else { if (!this.state) seat.name = name; if (m.prof) seat.prof = sanProf(m.prof); }
      seat.key = key;
      this.presence[id] = true;
      this.push();
      // verpasste „Merk dir“-Anzeigen der laufenden Runde erneut schicken (der Empfänger erkennt Doppelte)
      if (seat.rv && seat.rvRound === this.state?.round) for (const p of seat.rv) this.mesh.publish(`${this.base}/dn/${id}/e`, p);
      return;
    }
    if (rest.startsWith('up/')) {
      const seat = this.seats.find(s => s.id === rest.slice(3));
      if (!seat || !seat.key) return;
      const m = await dec(seat.key, payload);
      if (!m || !Number.isSafeInteger(m.n) || m.n <= seat.lastN) return; // Wiederholung/Duplikat verwerfen
      seat.lastN = m.n;
      if (m.type === 'action') this.act(seat.id, m.action);
      else if (m.type === 'leave' && !this.state) { this.seats = this.seats.filter(s => s !== seat); this.clearSeat(seat); this.push(); }
      else this.save();
    }
  }
  act(id, action) {
    if (!this.state || !action || typeof action !== 'object') return;
    if ((action.type === 'nextRound' || action.type === 'skipPlayer') && id !== 'host') return; // nur der Gastgeber startet die nächste Runde oder überspringt Spieler
    const r = E.applyAction(this.state, id, action);
    if (!r.ok) return this.toSeat(id, { k: 'error', error: r.error });
    for (const rv of r.reveals) {
      this.toSeat(rv.to, { k: 'reveal', owner: rv.owner, cardId: rv.cardId, v: rv.v, m: rv.m, ck: rv.k, ownerName: this.seats.find(s => s.id === rv.owner)?.name });
    }
    this.push();
  }
  send(action) { this.act('host', action); }
  start() {
    if (this.seats.length < E.MIN_PLAYERS) return this.h.onError?.('Mindestens 2 Spieler nötig.');
    this.state = E.createGame(this.seats.map(s => ({ id: s.id, name: s.name })), this.opts, this.weekly ? seeded(this.weekly) : undefined);
    this.push();
  }
  newGame() { this.state = null; this.start(); }
  // Spielmodus (nur vor dem Start änderbar): { mode: 'easy' | 'normal' | 'adv', nights: 3 | 5 | 8, timer: 0 | 30 | 60 }
  setOpts(o) { if (this.state) return; this.opts = normOpts(o); this.push(); }
  updateProf(p) { this.prof = sanProf(p); const hs = this.seats.find(s => s.id === 'host'); if (hs) hs.prof = this.prof; this.push(); }
  // Serie: Ergebnisse aufeinanderfolgender Spiele mit genau denselben Mitspielern
  seriesKey() { return this.seats.map(s => s.prof?.pid || s.id).sort().join('|'); }
  record() {
    const st = this.state; if (!st || st.phase !== 'gameOver' || !st.gameResult) return;
    const key = this.seriesKey();
    if (!this.series || this.series.key !== key) this.series = { key, games: [] };
    if (this.series.games.some(g => g.gid === st.gid)) return;
    const pk = this.seats.map(s => s.prof?.pid || s.id);
    this.series.games.push({ gid: st.gid, rounds: st.round, res: st.players.map((p, i) => ({ k: pk[i], name: p.name, total: p.total, win: !!st.gameResult.ranking.find(r => r.i === i)?.winner, lose: !!st.gameResult.ranking.find(r => r.i === i)?.loser })) });
    if (this.series.games.length > 30) { this.series.games.shift(); if (this.series.eve) this.series.eve.from--; }
    // Spieleabend: N Spiele hintereinander, Platzpunkte (1. = Spielerzahl−1 … Letzte/r = 0), am Ende ein Pokal
    const ev = this.opts.evening, gi = this.series.games.length - 1;
    if (ev && (!this.series.eve || this.series.eve.done || this.series.eve.n !== ev || this.series.eve.from < 0)) this.series.eve = { from: gi, n: ev, done: false };
    else if (!ev) this.series.eve = null;
    if (this.series.eve && gi - this.series.eve.from + 1 >= this.series.eve.n) this.series.eve.done = true;
  }
  seriesFor() {
    if (!this.series || this.series.key !== this.seriesKey()) return null;
    const pk = this.seats.map(s => s.prof?.pid || s.id);
    const games = this.series.games.map(g => ({ rounds: g.rounds, res: pk.map(k => g.res.find(r => r.k === k) || null) }));
    const e = this.series.eve;
    let eve = null;
    if (e) {
      const eg = games.slice(Math.max(0, e.from)), n = pk.length;
      const pts = pk.map((k, i) => eg.reduce((a, g) => { const r = g.res[i]; if (!r) return a; const better = g.res.filter(x => x && x.total < r.total).length; return a + Math.max(0, n - 1 - better); }, 0));
      eve = { n: e.n, played: eg.length, done: e.done, pts, from: Math.max(0, e.from) };
    }
    return { games, eve };
  }
  kick(id) {
    if (this.state || id === 'host') return;
    const seat = this.seats.find(s => s.id === id);
    if (!seat) return;
    if (seat.key) enc(seat.key, { k: 'fatal', error: 'Du wurdest aus dem Raum entfernt.' }).then(p => this.mesh.publish(`${this.base}/dn/${id}/e`, p));
    this.seats = this.seats.filter(s => s !== seat);
    this.ban(id);
    this.clearSeat(seat);
    this.push();
  }
  ban(id) { this.banned = [...(this.banned || []).filter(x => x !== id), id].slice(-50); }
  // Zuschauer entfernen (sieht der Gastgeber im Spielmenü); danach kommt er mit derselben Kennung nicht wieder herein
  kickWatcher(id) {
    const w = (this.watchers || []).find(x => x.id === id); if (!w) return;
    enc(w.key, { k: 'fatal', error: 'Du wurdest aus dem Raum entfernt.' }).then(p => this.mesh?.publish(`${this.base}/dn/${id}/e`, p));
    this.watchers = this.watchers.filter(x => x !== w);
    this.ban(id);
    this.mesh?.publish(`${this.base}/dn/${id}/s`, '', true);
    this.push();
  }
  clearSeat(seat) { this.mesh?.publish(`${this.base}/dn/${seat.id}/s`, '', true); }
  online(id) { if (this.seats.find(s => s.id === id)?.bot) return true; return id === 'host' ? document.visibilityState !== 'hidden' : !!this.presence[id]; }
  lobbyMsg() {
    return { code: this.code, started: !!this.state, opts: this.opts, players: this.seats.map(s => ({ name: s.name, online: this.online(s.id), token: s.id, prof: pubProf(s.prof) })),
      watchers: (this.watchers || []).map(w => ({ name: w.name, token: w.id })) };
  }
  viewOf(id) {
    return this.state ? { ...E.viewFor(this.state, id), online: this.seats.map(x => this.online(x.id)), profs: this.seats.map(x => pubProf(x.prof)), series: this.seriesFor(), isHost: id === 'host', code: this.code, tl: this.deadline ? Math.max(0, this.deadline - Date.now()) : null, tlMax: (this.opts.timer || 0) * 1000 } : null;
  }
  // Zuschauer-Sicht: aus Sicht des Gastgebers, aber ohne alles, was nur der Gastgeber sehen darf
  watchView() {
    const v = this.viewOf('host'); if (!v) return null;
    const hide = c => c && c.mine ? { id: c.id, up: false } : c;
    return { ...v, watch: true, isHost: false, players: v.players.map(p => ({ ...p, cards: p.cards.map(hide) })), drawn: v.drawn && v.drawn.from !== 'discard' ? { from: v.drawn.from } : v.drawn, watchers: this.watchers.length };
  }
  async toSeat(id, msg) {
    if (id === 'host') return this.deliverLocal(msg);
    const seat = this.seats.find(s => s.id === id);
    if (seat?.bot) { if (msg.k === 'reveal') BOT.remember(seat.mem, msg.cardId, msg.v); return; }
    if (!seat?.key || !this.mesh) return;
    const payload = await enc(seat.key, { eid: ++this.revealN, ...msg });
    // „Merk dir“-Anzeigen dieser Runde merken, damit sie nach einem Verbindungsabbruch erneut ankommen
    if (msg.k === 'reveal') { const r = this.state?.round ?? 0; if (seat.rvRound !== r) { seat.rvRound = r; seat.rv = []; } seat.rv.push(payload); }
    this.mesh.publish(`${this.base}/dn/${id}/e`, payload);
  }
  deliverLocal(msg) {
    if (msg.k === 'reveal') this.h.onReveal?.(msg);
    else if (msg.k === 'error') this.h.onError?.(msg.error);
  }
  // ---- Bots ----
  addBot(level) {
    if (this.state || this.seats.length >= E.MAX_PLAYERS || !BOT.LEVELS.includes(level)) return;
    const used = new Set(this.seats.map(s => s.name));
    const name = BOT.BOT_NAMES[level].find(n => !used.has(n)) || BOT.BOT_NAMES[level][0] + ' ' + (this.seats.length + 1);
    // jeder Bot ein eigenes Gesicht (Kritik 20), auch bei gleicher Stärke
    const same = this.seats.filter(x => x.bot === level).length, av = ({ cub: [20, 19, 4, 3], lioness: [7, 2, 6, 8], king: [0, 1, 14, 15] }[level] || [0])[same % 4];
    this.seats.push({ id: 'bot-' + Math.random().toString(36).slice(2, 10), name, bot: level, mem: BOT.newMem(), lastN: 0, prof: { av, wins: 0, games: 0, pet: 0, petName: '', motto: '', bot: level } });
    this.push();
  }
  botTick() {
    if (this.closed || !this.state || this.botT) return;
    const ph = this.state.phase;
    if (ph === 'roundOver' || ph === 'gameOver') return;
    // erst alle Bots den neuen Stand sehen lassen (Kartenzählen), dann entscheidet der erste, der dran ist
    const views = new Map();
    for (const s of this.seats) if (s.bot) { const v = E.viewFor(this.state, s.id); BOT.observe(v, s.mem, s.bot); views.set(s, v); }
    for (const [s, v] of views) {
      const a = BOT.decide(v, s.mem, s.bot);
      if (!a) continue;
      const ms = { start: 900, pending: 1000, turn: 1500, drawn: 1300, ability: 1400 }[ph] || 1200;
      const seq = this.state.seq;
      this.botT = setTimeout(() => {
        this.botT = null;
        if (this.closed || !this.state || this.state.seq !== seq) return this.botTick();
        // lokales Spiel: Bots warten, solange bei dir ein Fenster offen ist (Menü, „Merk dir“ …) oder die App im Hintergrund liegt
        if (this.local && this.paused?.()) { this.botT = setTimeout(() => { this.botT = null; this.botTick(); }, 350); return; }
        const r = E.applyAction(this.state, s.id, a);
        if (!r.ok) {
          // Sicherheitsnetz: falls ein Bot-Zug ungültig ist, einen einfachen gültigen Zug machen, damit das Spiel nie hängt
          const ph2 = this.state.phase, fb = ph2 === 'drawn' ? [{ type: 'discardDrawn' }, { type: 'exchange', i: 0 }] : ph2 === 'ability' ? [{ type: 'skipAbility' }] : ph2 === 'turn' ? [{ type: 'drawDeck' }] : [];
          for (const f of fb) if (E.applyAction(this.state, s.id, f).ok) break;
        }
        else for (const rv of r.reveals) this.toSeat(rv.to, { k: 'reveal', owner: rv.owner, cardId: rv.cardId, v: rv.v, m: rv.m, ck: rv.k, ownerName: this.seats.find(x => x.id === rv.owner)?.name });
        this.push();
      }, ms * (.8 + Math.random() * .5) * (this.botSpeed || 1));
      return;
    }
  }
  // Zug-Zeitlimit (nur online, nur für Menschen): läuft die Zeit ab, zieht das Spiel für die Person und wirft ab
  turnClock() {
    const st = this.state, lim = this.local ? 0 : this.opts.timer || 0;
    const seat = st && this.seats.find(x => x.id === st.players[st.turn]?.id);
    const live = st && ['turn', 'drawn', 'ability'].includes(st.phase) && seat && !seat.bot && !st.players[st.turn].away;
    if (!lim || !live) { clearTimeout(this.turnT); this.tKey = null; this.deadline = null; return; }
    const key = st.round + ':' + st.turnCount;
    if (this.tKey === key) return;
    this.tKey = key; this.deadline = Date.now() + lim * 1000; clearTimeout(this.turnT);
    this.turnT = setTimeout(() => this.timeUp(key, seat.id), lim * 1000 + 300);
  }
  timeUp(key, id) {
    const st = this.state; if (this.closed || !st || this.tKey !== key) return;
    for (let i = 0; i < 6 && st.players[st.turn]?.id === id && st.round + ':' + st.turnCount === key; i++) {
      const a = st.phase === 'turn' ? { type: 'drawDeck' } : st.phase === 'drawn' ? (st.drawn?.from === 'discard' ? { type: 'returnDiscard' } : { type: 'discardDrawn' }) : st.phase === 'ability' ? { type: 'skipAbility' } : null;
      if (!a || !E.applyAction(st, id, a).ok) break;
    }
    this.tKey = null; this.push();
  }
  // Bots mit Charakter: reagieren ab und zu mit einem Emote auf das Spielgeschehen (Junges verspielt, Löwin schlau, König lässig)
  botReact() {
    const st = this.state; if (!st || !this.seats.some(s => s.bot)) return;
    const key = st.fx ? 'f' + st.fx.n : '', rk = st.phase === 'roundOver' || st.phase === 'gameOver' ? 'r' + st.round : '';
    const evs = [];
    if (st.fx && key !== this.reactFx) {
      this.reactFx = key; const f = st.fx, by = st.players[f.p]?.id;
      if (f.kind === 'call') evs.push([by, 'proud'], ...this.seats.filter(s => s.bot && s.id !== by).map(s => [s.id, 'worried']));
      if (f.kind === 'pounce') evs.push([st.players[f.tp]?.id, 'robbed']);
      if (f.kind === 'twin') evs.push([by, f.ok ? 'proud' : 'oops']);
    }
    if (rk && rk !== this.reactRound && st.roundResult) {
      this.reactRound = rk;
      st.roundResult.rows.forEach((r, i) => { const id = st.players[i].id; if (r.winner) evs.push([id, 'happy']); else if (st.roundResult.caller === i) evs.push([id, 'sad']); });
    }
    const now = Date.now(); if (now - (this.reactAt || 0) < 5000) return;
    const cand = evs.map(([id, mood]) => [this.seats.find(s => s.id === id && s.bot), mood]).filter(([s]) => s);
    if (!cand.length || Math.random() > .45) return;
    const [seat, mood] = cand[Math.random() * cand.length | 0];
    const em = BOT_EMOTES[seat.bot]?.[mood]; if (!em) return;
    const e = E.EMOTES.indexOf(em[Math.random() * em.length | 0]); if (e < 0) return;
    this.reactAt = now;
    setTimeout(() => { if (this.closed || !this.state) return; if (E.applyAction(this.state, seat.id, { type: 'emote', e }).ok) this.push(); }, 700 + Math.random() * 900);
  }
  push() {
    if (this.closed) return;
    this.botReact();
    this.turnClock();
    setTimeout(() => this.botTick(), 0);
    this.record();
    this.save();
    const lobby = this.lobbyMsg();
    this.h.onLobby?.(lobby);
    const hv = this.viewOf('host');
    if (hv) this.h.onView?.(hv);
    if (!this.mesh) return;
    this.pushSeq = (this.pushSeq || 0) + 1;
    const ps = Date.now() * 1000 + (this.pushSeq % 1000);
    for (const s of this.seats) {
      if (s.id === 'host' || !s.key) continue;
      enc(s.key, { k: 'state', ver: BUILD, ps, lobby, view: this.viewOf(s.id) }).then(p => this.mesh.publish(`${this.base}/dn/${s.id}/s`, p, true));
    }
    if (this.watchers?.length && this.state) {
      const wv = this.watchView();
      for (const w of this.watchers) enc(w.key, { k: 'state', ver: BUILD, ps, lobby, view: wv }).then(p => this.mesh.publish(`${this.base}/dn/${w.id}/s`, p, true));
    }
  }
  save() {
    if (this.closed) return;
    save('ls-host', {
      code: this.code, hostKey: this.hostKey, revealN: this.revealN, banned: this.banned || [], at: Date.now(), opts: this.opts, local: this.local, anon: !!this.anon, weekly: this.weekly,
      seats: this.seats.map(({ key, ...s }) => s), state: this.state ? E.serialize(this.state) : null, series: this.series || null,
      info: this.state ? { round: this.state.round, rounds: this.state.rounds, mode: this.state.mode, totals: this.state.players.map(p => [p.name, p.total, p.id === 'host']) } : null,
    });
  }
  // Lokales Spiel unterbrechen: Stand bleibt gespeichert, auf der Startseite geht es mit „Weiter“ weiter
  suspend() { if (this.closed) return; this.save(); this.closed = true; clearInterval(this.hostT); clearTimeout(this.turnT); clearTimeout(this.botT); }
  async close() {
    this.closed = true; clearInterval(this.hostT); clearTimeout(this.turnT);
    localStorage.removeItem('ls-host');
    await this.ready;
    clearTimeout(this.botT);
    if (!this.mesh) return;
    for (const s of this.seats) if (s.key) {
      this.mesh.publish(`${this.base}/dn/${s.id}/e`, await enc(s.key, { k: 'fatal', error: 'Der Gastgeber hat den Raum geschlossen.' }));
      this.clearSeat(s);
    }
    this.mesh.publish(this.base + '/host', '', true);
    this.mesh.publish(this.base + '/hp', '0', true);
    setTimeout(() => this.mesh.end(), 500);
  }
}

// ---------------- Mitspieler ----------------
export class Client {
  constructor(h, { code, name, prof, fp }) {
    this.h = h; this.code = code.toUpperCase(); this.name = name; this.prof = sanProf(prof);
    this.fp = (typeof fp === 'string' && /^[0-9a-f]{20}$/.test(fp) ? fp : null) || loadPin(this.code);
    this.closed = false; this.lastPs = 0; this.seenReveal = new Set();
    this.hostOnline = null; this.gotState = false;
    this.ready = this.init().catch(e => h.onError?.('Startfehler: ' + e.message));
  }
  async init() {
    this.status('Verbinde …');
    const { ident, storeKey } = await claimIdentity(this.code);
    this.ident = ident; this.storeKey = storeKey;
    this.id = await idOf(ident.pub);
    const { base, key } = await roomInfo(this.code);
    this.base = base; this.roomKey = key;
    if (this.closed) return;
    this.mesh = new Net({
      will: { topic: `${base}/pr/${this.id}`, payload: '0', retain: true, qos: 0 },
      subs: [base + '/host', base + '/hp', `${base}/dn/${this.id}/s`, `${base}/dn/${this.id}/e`],
      onMessage: (t, p) => this.onMsg(t, p),
      onChange: () => this.onConn(),
    });
    // Online-Anzeige: wer die App verlässt oder in den Hintergrund legt, erscheint bei allen sofort als offline
    const pres = on => { if (!this.closed && this.mesh?.connected) this.mesh.publish(`${this.base}/pr/${this.id}`, on ? '1' : '0', true); };
    document.addEventListener('visibilitychange', () => { if (this.closed) return; if (document.visibilityState === 'visible') { this.mesh.wake(); pres(true); } else pres(false); });
    addEventListener('pagehide', () => pres(false));
    // Hinweis, falls kein Gastgeber antwortet
    setTimeout(() => {
      if (!this.closed && !this.gotState) {
        if (!this.mesh.connected) this.status('Keine Verbindung zum Spielserver – erneuter Versuch …');
        else this.status('Kein Gastgeber gefunden. Stimmt der Code? Ist die App beim Gastgeber geöffnet?');
      }
    }, 10000);
  }
  status(s) { this.h.onStatus?.(s); }
  onConn() {
    if (this.closed) return;
    if (this.mesh.connected) {
      this.mesh.publish(`${this.base}/pr/${this.id}`, '1', true);
      this.status(this.gotState ? 'online' : 'Suche Gastgeber …');
      this.sendJoin();
    } else this.status('Keine Verbindung – erneuter Versuch …');
  }
  updateProf(p) { this.prof = sanProf(p); this.sendJoin(); }
  async sendJoin() {
    if (!this.hostPub || this.closed) return;
    this.mesh.publish(this.base + '/join', await enc(this.roomKey, { pub: pubOnly(this.ident.pub), name: this.name, prof: this.prof, ver: BUILD }));
  }
  async onMsg(topic, payload) {
    if (this.closed) return;
    const rest = topic.slice(this.base.length + 1);
    if (rest === 'host') {
      if (!payload) return;
      let m; try { m = JSON.parse(payload); } catch { return; }
      if (!m?.pub?.x) return;
      if (this.hostPub && this.hostPub.x === m.pub.x && this.hostPub.y === m.pub.y) return;
      const fp = await hostFp(pubOnly(m.pub));
      // Fremder Schlüssel? Dann gibt sich jemand als Gastgeber aus – ignorieren.
      if (this.fp && fp !== this.fp) { if (!this.warnedFp) { this.warnedFp = true; this.status('Unbekannter Gastgeber-Schlüssel ignoriert'); } return; }
      try { this.key = await shared(this.ident.priv, m.pub); } catch { return; }
      this.hostPub = pubOnly(m.pub); this.fp = fp; savePin(this.code, fp);
      this.sendJoin();
      return;
    }
    if (rest === 'hp') {
      this.hostOnline = payload === '1';
      if (this.gotState) this.status(this.hostOnline ? 'online' : 'Gastgeber ist offline – warte …');
      if (this.hostOnline) this.sendJoin();
      return;
    }
    if (!this.key || !payload) return;
    const raw = await dec(this.key, payload);
    if (!raw || typeof raw !== 'object') return;
    const m = sanHost(raw);
    if (m.k === 'state') {
      if (!(m.ps > this.lastPs)) return;
      this.lastPs = m.ps;
      if (!this.gotState) { this.gotState = true; this.status('online'); }
      if (m.ver !== BUILD && !this.warnedVer) { this.warnedVer = true; this.h.onHostOld?.(); }
      if (m.lobby) this.h.onLobby?.(m.lobby);
      if (m.view) this.h.onView?.(m.view);
      return;
    }
    if (m.eid) { if (this.seenReveal.has(m.eid)) return; this.seenReveal.add(m.eid); }
    if (m.k === 'reveal') this.h.onReveal?.(m);
    else if (m.k === 'error') this.h.onError?.(m.error);
    else if (m.k === 'fatal' && m.reload) { this.close(true); this.h.onOutdated?.(m.ver, this.code); }
    else if (m.k === 'fatal') { this.close(true); this.h.onFatal?.(m.error); }
  }
  async up(obj) {
    if (!this.key) return this.h.onError?.('Noch keine Verbindung zum Gastgeber.');
    this.ident.n = Math.max(this.ident.n + 1, Date.now()); // streng steigend, auch nach Neuladen
    if (this.storeKey) save(this.storeKey, this.ident);
    this.mesh.publish(`${this.base}/up/${this.id}`, await enc(this.key, { ...obj, n: this.ident.n }));
  }
  send(action) {
    if (!this.mesh?.connected) return this.h.onError?.('Keine Verbindung – bitte kurz warten.');
    this.up({ type: 'action', action });
  }
  async close(silent) {
    if (this.closed) return;
    this.closed = true;
    await this.ready;
    if (!this.mesh) return;
    if (!silent) await this.up({ type: 'leave' }).catch(() => {});
    this.mesh.publish(`${this.base}/pr/${this.id}`, '0', true);
    setTimeout(() => this.mesh.end(), 400);
  }
}
