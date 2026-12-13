// Netzwerk: Gastgeber-autoritativ über WebRTC (PeerJS). Raumcode = Peer-ID des Gastgebers.
import * as E from './engine.js';

const PREFIX = 'tiefstapler-v1-';
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PEER_OPTS = {
  debug: 1,
  ...(window.TS_PEER || {}), // nur für lokale Tests
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
      { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
    ],
  },
};

export function newCode() {
  let s = '';
  const r = crypto.getRandomValues(new Uint8Array(5));
  for (const b of r) s += ALPHABET[b % ALPHABET.length];
  return s;
}

export function myToken() {
  let t = localStorage.getItem('ts-token');
  if (!t) { t = 'p' + crypto.getRandomValues(new Uint32Array(2)).join(''); localStorage.setItem('ts-token', t); }
  return t;
}

// Gemeinsame Schnittstelle für UI: onStatus, onLobby, onView, onReveal, onError; send(action)
class Base {
  constructor(h) { this.h = h; }
  status(s) { this.h.onStatus?.(s); }
}

export class Host extends Base {
  constructor(h, { code, name, resume }) {
    super(h);
    this.token = myToken();
    this.conns = new Map(); // token -> conn
    if (resume) {
      this.code = resume.code;
      this.seats = resume.seats;
      this.state = resume.state ? E.deserialize(resume.state) : null;
    } else {
      this.code = code || newCode();
      this.seats = [{ token: this.token, name }];
      this.state = null;
    }
    this.tries = 0;
    this.open();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.peer && (this.peer.disconnected || this.peer.destroyed)) this.reopen();
    });
  }
  open() {
    this.status('Raum wird geöffnet …');
    this.peer = new Peer(PREFIX + this.code, PEER_OPTS);
    this.peer.on('open', () => { this.tries = 0; this.status('online'); this.push(); });
    this.peer.on('connection', c => this.accept(c));
    this.peer.on('disconnected', () => { this.status('Verbindung zum Vermittler verloren – erneuter Versuch …'); setTimeout(() => { if (!this.peer.destroyed) this.peer.reconnect(); }, 1500); });
    this.peer.on('error', e => {
      if (e.type === 'unavailable-id' && this.tries++ < 10) {
        this.status('Raumcode noch belegt – erneuter Versuch …');
        this.peer.destroy();
        setTimeout(() => this.open(), 3000);
      } else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error') {
        this.status('Netzwerkproblem – erneuter Versuch …');
        setTimeout(() => this.reopen(), 3000);
      } else if (e.type !== 'peer-unavailable') {
        this.h.onError?.('Fehler: ' + e.type);
      }
    });
  }
  reopen() { try { this.peer.destroy(); } catch {} this.open(); }
  accept(conn) {
    conn.on('data', msg => this.onMsg(conn, msg));
    conn.on('close', () => {
      if (conn.token && this.conns.get(conn.token) === conn) { this.conns.delete(conn.token); this.push(); }
    });
  }
  onMsg(conn, msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'join') {
      const name = String(msg.name || 'Gast').slice(0, 16);
      const token = String(msg.token || '');
      let seat = this.seats.find(s => s.token === token);
      if (!seat) {
        if (this.state) return conn.send({ type: 'fatal', error: 'Das Spiel läuft bereits.' });
        if (this.seats.length >= E.MAX_PLAYERS) return conn.send({ type: 'fatal', error: 'Der Raum ist voll (max. 5).' });
        seat = { token, name };
        this.seats.push(seat);
      } else if (!this.state) seat.name = name;
      const old = this.conns.get(token);
      if (old && old !== conn) try { old.close(); } catch {}
      conn.token = token;
      this.conns.set(token, conn);
      this.push();
      return;
    }
    if (msg.type === 'action' && conn.token) this.act(conn.token, msg.action);
    if (msg.type === 'leave' && conn.token && !this.state) {
      this.seats = this.seats.filter(s => s.token !== conn.token);
      this.push();
    }
  }
  // Aktion eines Spielers (auch des Gastgebers selbst)
  act(token, action) {
    if (!this.state) return;
    const r = E.applyAction(this.state, token, action || {});
    if (!r.ok) return this.toPlayer(token, { type: 'error', error: r.error });
    for (const rv of r.reveals) this.toPlayer(rv.to, { type: 'reveal', ...rv, ownerName: this.seats.find(s => s.token === rv.owner)?.name });
    this.push();
  }
  send(action) { this.act(this.token, action); }
  start() {
    if (this.seats.length < E.MIN_PLAYERS) return this.h.onError?.('Mindestens 2 Spieler nötig.');
    this.state = E.createGame(this.seats.map(s => ({ id: s.token, name: s.name })));
    this.push();
  }
  newGame() { this.state = null; this.start(); }
  kick(token) {
    if (this.state || token === this.token) return;
    const c = this.conns.get(token);
    if (c) { c.send({ type: 'fatal', error: 'Du wurdest aus dem Raum entfernt.' }); setTimeout(() => c.close(), 300); }
    this.seats = this.seats.filter(s => s.token !== token);
    this.push();
  }
  toPlayer(token, msg) {
    if (token === this.token) return this.deliver(msg);
    const c = this.conns.get(token);
    if (c && c.open) c.send(msg);
  }
  deliver(msg) {
    if (msg.type === 'lobby') this.h.onLobby?.(msg);
    else if (msg.type === 'view') this.h.onView?.(msg.view);
    else if (msg.type === 'reveal') this.h.onReveal?.(msg);
    else if (msg.type === 'error') this.h.onError?.(msg.error);
  }
  online(token) { return token === this.token || !!this.conns.get(token)?.open; }
  push() {
    this.save();
    const lobby = { type: 'lobby', code: this.code, started: !!this.state, players: this.seats.map(s => ({ name: s.name, online: this.online(s.token), token: s.token === this.token ? 'host' : s.token })) };
    for (const s of this.seats) {
      this.toPlayer(s.token, lobby);
      if (this.state) this.toPlayer(s.token, { type: 'view', view: { ...E.viewFor(this.state, s.token), online: this.seats.map(x => this.online(x.token)), isHost: s.token === this.token, code: this.code } });
    }
  }
  save() {
    localStorage.setItem('ts-host', JSON.stringify({ code: this.code, seats: this.seats, state: this.state ? E.serialize(this.state) : null, at: Date.now() }));
  }
  close() {
    for (const c of this.conns.values()) try { c.send({ type: 'fatal', error: 'Der Gastgeber hat den Raum geschlossen.' }); } catch {}
    localStorage.removeItem('ts-host');
    setTimeout(() => this.peer.destroy(), 300);
  }
}

export class Client extends Base {
  constructor(h, { code, name }) {
    super(h);
    this.code = code.toUpperCase();
    this.name = name;
    this.token = myToken();
    this.closed = false;
    this.everConnected = false;
    this.peer = new Peer(PEER_OPTS);
    this.peer.on('open', () => this.connect());
    this.peer.on('disconnected', () => { if (!this.closed) setTimeout(() => { if (!this.peer.destroyed) this.peer.reconnect(); }, 1500); });
    this.peer.on('error', e => {
      if (e.type === 'peer-unavailable') {
        if (!this.everConnected) { this.h.onError?.('Raum nicht gefunden. Code prüfen – und ist der Gastgeber online?'); this.status('Raum nicht gefunden'); }
        else { this.status('Gastgeber nicht erreichbar – erneuter Versuch …'); setTimeout(() => this.connect(), 3000); }
      } else if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error') {
        this.status('Netzwerkproblem – erneuter Versuch …');
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && !this.closed && (!this.conn || !this.conn.open)) {
        if (this.peer.disconnected) this.peer.reconnect(); else this.connect();
      }
    });
  }
  connect() {
    if (this.closed) return;
    if (this.conn && this.conn.open) return;
    this.status('Verbinde …');
    const c = this.peer.connect(PREFIX + this.code, { reliable: true });
    this.conn = c;
    c.on('open', () => {
      this.everConnected = true;
      this.status('online');
      c.send({ type: 'join', name: this.name, token: this.token });
    });
    c.on('data', msg => {
      if (msg.type === 'fatal') { this.closed = true; this.h.onFatal?.(msg.error); return; }
      if (msg.type === 'lobby') this.h.onLobby?.(msg);
      else if (msg.type === 'view') this.h.onView?.(msg.view);
      else if (msg.type === 'reveal') this.h.onReveal?.(msg);
      else if (msg.type === 'error') this.h.onError?.(msg.error);
    });
    c.on('close', () => {
      if (this.closed || this.conn !== c) return;
      this.status('Verbindung verloren – erneuter Versuch …');
      setTimeout(() => this.connect(), 2000);
    });
  }
  send(action) {
    if (this.conn && this.conn.open) this.conn.send({ type: 'action', action });
    else this.h.onError?.('Keine Verbindung zum Gastgeber.');
  }
  close() {
    this.closed = true;
    try { this.conn?.send({ type: 'leave' }); } catch {}
    setTimeout(() => this.peer.destroy(), 300);
  }
}
