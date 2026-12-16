// Lionstar-Matchmaking: Wer „Online“ tippt, kommt in eine Warteschlange (je Spielart und Tischgröße).
// Sobald genug Leute da sind, bekommen alle denselben neuen Raumcode; einer wird Gastgeber.
// Das Spiel selbst läuft danach wie gewohnt verschlüsselt über das Relais – der Server sieht keine Karten.
// Ein einziges Durable Object („Lobby“) hält die Warteschlangen; WebSockets schlafen (Hibernation), solange nichts passiert.

const MODES = ['easy', 'normal', 'adv'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const code = () => { let s = ''; for (const b of crypto.getRandomValues(new Uint8Array(5))) s += ALPHABET[b % ALPHABET.length]; return s; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    if (url.pathname === '/health') return new Response('ok');
    if (url.pathname !== '/match') return new Response('Lionstar', { status: 404 });
    if (allowed.length && !allowed.includes(origin)) return new Response('forbidden', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket erwartet', { status: 426 });
    const id = env.LOBBY.idFromName('global');
    return env.LOBBY.get(id).fetch(req);
  },
};

export class Lobby {
  constructor(state, env) { this.state = state; this.env = env; }

  async fetch(req) {
    const url = new URL(req.url);
    const mode = MODES.includes(url.searchParams.get('mode')) ? url.searchParams.get('mode') : 'normal';
    const size = Math.min(5, Math.max(2, parseInt(url.searchParams.get('size'), 10) || 2));
    const ver = String(url.searchParams.get('v') || '').slice(0, 12);
    const name = String(url.searchParams.get('name') || 'Gast').replace(/[\u0000-\u001f<>]/g, '').slice(0, 16) || 'Gast';
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    // Version gehört zur Warteschlange: nur gleiche App-Versionen spielen zusammen
    const queue = `${mode}|${size}|${ver}`;
    this.state.acceptWebSocket(server, [queue]);
    server.serializeAttachment({ queue, name, at: Date.now() });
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
