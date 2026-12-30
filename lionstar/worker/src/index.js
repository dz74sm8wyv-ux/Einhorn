// Lionstar-Matchmaking: Wer „Online“ tippt, kommt in eine Warteschlange (je Spielart und Tischgröße).
// Sobald genug Leute da sind, bekommen alle denselben neuen Raumcode; einer wird Gastgeber.
// Das Spiel selbst läuft danach verschlüsselt über das Relais (Room, unten) – der Server sieht keine Karten.
// Ein einziges Durable Object („Lobby“) hält die Warteschlangen; WebSockets schlafen (Hibernation), solange nichts passiert.
// Relais („Room“): ein Durable Object je Spielraum. Es leitet Nachrichten nur weiter (kleines Publish/Subscribe wie MQTT,
// mit gespeicherten „retained“ Nachrichten und „Testament“ bei Verbindungsabbruch). Inhalte sind Ende-zu-Ende verschlüsselt.
// Gespeicherte Nachrichten werden 12 Stunden nach der letzten Aktivität gelöscht.

const MODES = ['easy', 'normal', 'adv'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const code = () => { let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(5))) s += ALPHABET[b % ALPHABET.length]; return s; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (url.pathname === '/health') return new Response('ok');
    if (url.pathname !== '/match' && url.pathname !== '/relay') return new Response('Lionstar', { status: 404 });
    // Die App aus dem Store hat als Herkunft capacitor://localhost (iOS) bzw. https://localhost (Android)
    if (allowed.length && !allowed.includes(origin)) return new Response('forbidden', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket erwartet', { status: 426 });
    if (url.pathname === '/relay') {
      const room = url.searchParams.get('r') || '';
      if (!/^[0-9a-f]{32}$/.test(room)) return new Response('raum?', { status: 400 });
      return env.ROOM.get(env.ROOM.idFromName(room)).fetch(req);
    }
    const id = env.LOBBY.idFromName('global');
    return env.LOBBY.get(id).fetch(req);
  },
};

// Name kommt vom Server: nur „Löwe 123“ in den Spielsprachen, sonst vergibt der Server selbst einen Zufallsnamen
const NAME_RE = /^(Löwe|Lion|León|Aslan) [1-9][0-9]{2}$/;
const rndName = () => 'Löwe ' + (100 + (crypto.getRandomValues(new Uint16Array(1))[0] % 900));
const ipOf = req => req.headers.get('CF-Connecting-IP') || 'x';
const IP_RATE = { n: 12, ms: 60000 }, IP_WAIT = 2; // je IP höchstens 12 Verbindungen pro Minute und 2 gleichzeitig in der Warteschlange

export class Lobby {
  constructor(state, env) { this.state = state; this.env = env; this.hits = new Map(); }

  // Bremse je IP-Adresse (die Herkunftsprüfung lässt sich außerhalb eines Browsers fälschen)
  limited(ip) {
    const now = Date.now(), h = (this.hits.get(ip) || []).filter(t => now - t < IP_RATE.ms);
    if (this.hits.size > 5000) this.hits.clear();
    if (h.length >= IP_RATE.n) { this.hits.set(ip, h); return true; }
    h.push(now); this.hits.set(ip, h);
    return this.state.getWebSockets().filter(ws => { const a = ws.deserializeAttachment(); return ws.readyState === 1 && a && !a.matched && a.ip === ip; }).length >= IP_WAIT;
  }

  async fetch(req) {
    const url = new URL(req.url);
    const ip = ipOf(req);
    if (this.limited(ip)) return new Response('zu viele Anfragen', { status: 429 });
    const mode = MODES.includes(url.searchParams.get('mode')) ? url.searchParams.get('mode') : 'normal';
    const size = Math.min(5, Math.max(2, parseInt(url.searchParams.get('size'), 10) || 2));
    const ver = String(url.searchParams.get('v') || '').slice(0, 12);
    const asked = String(url.searchParams.get('name') || '');
    const name = NAME_RE.test(asked) ? asked : rndName();
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    // Version gehört zur Warteschlange: nur gleiche App-Versionen spielen zusammen
    const queue = `${mode}|${size}|${ver}`;
    this.state.acceptWebSocket(server, [queue]);
    server.serializeAttachment({ queue, name, ip, at: Date.now() });
    this.tryMatch(queue, size);
    return new Response(null, { status: 101, webSocket: client });
  }

  waiting(queue) {
    return this.state.getWebSockets(queue).filter(ws => ws.readyState === 1 && !ws.deserializeAttachment()?.matched);
  }

  tryMatch(queue, size) {
    const list = this.waiting(queue).sort((a, b) => a.deserializeAttachment().at - b.deserializeAttachment().at);
    // allen Wartenden sagen, wie viele schon da sind
    for (const ws of list) this.send(ws, { k: 'wait', have: Math.min(list.length, size), need: size });
    while (list.length >= size) {
      const group = list.splice(0, size), room = code();
      group.forEach((ws, i) => {
        const a = ws.deserializeAttachment(); a.matched = true; ws.serializeAttachment(a);
        this.send(ws, { k: 'match', code: room, host: i === 0, players: group.map(g => g.deserializeAttachment().name) });
        try { ws.close(1000, 'matched'); } catch {}
      });
    }
  }

  send(ws, msg) { try { ws.send(JSON.stringify(msg)); } catch {} }

  async webSocketMessage(ws, data) {
    if (data === 'ping') this.send(ws, { k: 'pong' });
  }
  async webSocketClose(ws) {
    const a = ws.deserializeAttachment(); if (!a || a.matched) return;
    const size = +a.queue.split('|')[1];
    const rest = this.waiting(a.queue).filter(w => w !== ws); // der schließende Socket kann noch mitgezählt werden
    for (const w of rest) this.send(w, { k: 'wait', have: Math.min(rest.length, size), need: size });
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }
}

// ---------------- Relais je Spielraum ----------------
const MAX_SOCKETS = 16, MAX_MSG = 48 * 1024, MAX_RETAINED = 64, IDLE_MS = 12 * 3600e3;
const RATE = { n: 120, ms: 10000 }; // höchstens 120 Nachrichten je 10 s und Verbindung
// MQTT-ähnliche Platzhalter: + = genau eine Ebene, # = alles darunter
function matches(pattern, topic) {
  const p = pattern.split('/'), t = topic.split('/');
  for (let i = 0; i < p.length; i++) {
    if (p[i] === '#') return true;
    if (i >= t.length || (p[i] !== '+' && p[i] !== t[i])) return false;
  }
  return p.length === t.length;
}

export class Room {
  constructor(state, env) {
    this.state = state; this.env = env;
    // Ping beantwortet Cloudflare selbst, ohne das Objekt aufzuwecken (kostet nichts)
    state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    const url = new URL(req.url);
    const prefix = 'lionstar/v1/' + url.searchParams.get('r');
    if (this.state.getWebSockets().length >= MAX_SOCKETS) return new Response('voll', { status: 429 });
    const ip = ipOf(req); // je IP höchstens 6 Verbindungen in einem Raum
    if (this.state.getWebSockets().filter(ws => ws.deserializeAttachment()?.ip === ip).length >= 6) return new Response('zu viele Verbindungen', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.state.acceptWebSocket(server);
    server.serializeAttachment({ prefix, ip, subs: [], will: null, n: 0, t0: Date.now() });
    await this.touch();
    return new Response(null, { status: 101, webSocket: client });
  }

  async touch() { await this.state.storage.setAlarm(Date.now() + IDLE_MS); }
  async alarm() {
    if (this.state.getWebSockets().length) return this.touch();
    await this.state.storage.deleteAll();
  }

  ok(a, topic) { return typeof topic === 'string' && topic.length < 200 && topic.startsWith(a.prefix + '/') && !/[+#]/.test(topic); }

  async publish(topic, payload, retain) {
    if (retain) {
      if (payload === '') await this.state.storage.delete('r:' + topic);
      else {
        const keys = await this.state.storage.list({ prefix: 'r:', limit: MAX_RETAINED + 1 });
        if (keys.size >= MAX_RETAINED && !keys.has('r:' + topic)) return;
        await this.state.storage.put('r:' + topic, payload);
      }
    }
    const msg = JSON.stringify({ t: topic, d: payload });
    for (const ws of this.state.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a?.subs.some(p => matches(p, topic))) try { ws.send(msg); } catch {}
    }
  }

  async webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_MSG) return;
    const a = ws.deserializeAttachment(); if (!a) return;
    const now = Date.now();
    if (now - a.t0 > RATE.ms) { a.t0 = now; a.n = 0; }
    if (++a.n > RATE.n) { ws.serializeAttachment(a); return; }
    let m; try { m = JSON.parse(data); } catch { return; }
    if (Array.isArray(m.s)) { // abonnieren (+ gespeicherte Nachrichten nachliefern)
      const subs = m.s.filter(p => typeof p === 'string' && p.length < 200 && p.startsWith(a.prefix + '/')).slice(0, 8);
      a.subs = subs; ws.serializeAttachment(a);
      const all = await this.state.storage.list({ prefix: 'r:' });
      for (const [k, v] of all) { const t = k.slice(2); if (subs.some(p => matches(p, t))) try { ws.send(JSON.stringify({ t, d: v })); } catch {} }
      return;
    }
    if (m.w !== undefined) { // Testament: wird bei Verbindungsabbruch veröffentlicht
      a.will = m.w && this.ok(a, m.w.t) && typeof m.w.d === 'string' && m.w.d.length < 64 ? { t: m.w.t, d: m.w.d, r: !!m.w.r } : null;
      ws.serializeAttachment(a); return;
    }
    if (m.bye) { a.will = null; ws.serializeAttachment(a); try { ws.close(1000, 'bye'); } catch {} return; }
    ws.serializeAttachment(a);
    if (this.ok(a, m.p) && typeof m.d === 'string') { await this.publish(m.p, m.d, !!m.r); await this.touch(); }
  }

  async webSocketClose(ws) {
    const a = ws.deserializeAttachment(); if (!a?.will) return;
    const w = a.will; a.will = null; ws.serializeAttachment(a);
    await this.publish(w.t, w.d, w.r);
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }
}
