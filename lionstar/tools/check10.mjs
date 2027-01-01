// Lionstar 10-fach-Prüfung: prüft Regeln, Texte, Bots, Karten, Layout, Dunkelmodus, Leistung, Klänge, ein ganzes Spiel und den Matchmaking-Server.
// Start im Ordner lionstar:  npm install  &&  node tools/check10.mjs      (QUICK=1 überspringt das lange Browser-Komplettspiel)
// Braucht: Node 20+, Python 3 (kleiner Webserver), Playwright-Chromium. Startet Webserver (:8080) und zwei lokale MQTT-Broker (:9001/:9002) selbst, falls sie fehlen.
import { spawn, spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/';
const QUICK = process.env.QUICK === '1';
const results = [];
const kids = [];
const free = port => new Promise(r => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.end(); r(false); }); s.on('error', () => r(true)); });
async function ensureServers() {
  if (await free(8080)) kids.push(spawn('python3', ['-m', 'http.server', '8080'], { cwd: path.resolve(ROOT, '..'), stdio: 'ignore' }));
  if (await free(9001)) kids.push(spawn('node', [path.join(ROOT, 'test/broker.mjs')], { stdio: 'ignore' }));
  await new Promise(r => setTimeout(r, 1500));
}
const run = (cmd, args, env = {}) => { const r = spawnSync(cmd, args, { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8', timeout: 900000 }); return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() }; };
async function step(n, name, fn) {
  const t = Date.now(); process.stdout.write(`${n}. ${name} … `);
  let ok = false, info = '';
  try { [ok, info] = await fn(); } catch (e) { info = String(e?.stack || e).slice(0, 400); }
  const sec = ((Date.now() - t) / 1000).toFixed(0);
  console.log(`${ok ? '✅' : '❌'} ${info} (${sec}s)`);
  results.push({ n, name, ok, info });
}

await ensureServers();
const { chromium, devices } = await import('playwright');
const browser = await chromium.launch();
const page = async (opts = {}, init = {}) => {
  const c = await browser.newContext({ reducedMotion: 'reduce', ...opts });
  await c.addInitScript(i => { sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-known', '1'); localStorage.setItem('ls-lang', i.lang || 'de'); if (i.big) localStorage.setItem('ls-big', '1'); if (i.theme) localStorage.setItem('ls-theme', i.theme); }, init);
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); return p;
};
const botGame = async (p, bots, mode) => {
  await p.goto(URL); await p.evaluate(() => document.getElementById('p-play')?.click()); await p.fill('#nm', 'Prüfer'); await p.click('#p-bot');
  await p.click('#badj'); await p.click(`[data-bn="${bots}"]`); await p.click(`[data-bmode="${mode}"]`); await p.click('#bgo'); await p.waitForTimeout(1500);
  if (mode !== 'easy') { await p.click('[data-own="0"]'); await p.click('[data-own="1"]'); }
  // warten, bis man selbst ziehen darf; zwischendurch gemeinsame Wahl (Komet, Brüller) mitmachen
  const t0 = Date.now();
  while (!(await p.$('[data-act="drawDeck"]'))) {
    if (Date.now() - t0 > 75000) throw new Error('Timeout 75000ms: kein eigener Zug');
    if (await p.$('[data-own]')) await p.click('[data-own]', { timeout: 1500 }).catch(() => {}); // nach der Startwahl gibt es antippbare eigene Karten nur bei einer gemeinsamen Wahl
    await p.waitForTimeout(500);
  }
  await p.waitForTimeout(1200);
};

await step(1, 'Alle Dateien syntaktisch korrekt', async () => {
  const files = [...readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f), 'js/vendor/qrcode.js', ...readdirSync(path.join(ROOT, 'i18n')).map(f => 'i18n/' + f), 'sw.js', 'worker/src/index.js'];
  const bad = files.filter(f => !run('node', ['--check', f]).ok);
  return [!bad.length, bad.length ? 'Fehler in ' + bad.join(', ') : `${files.length} Dateien`];
});
await step(2, 'Spielregeln (Engine-Tests)', async () => { const r = run('node', ['test/engine.test.mjs']); return [r.ok, r.out.split('\n').pop()]; });
await step(3, 'Übersetzungen (en, fr, es, tr) vollständig', async () => { const r = run('node', ['test/i18n.test.mjs']); return [r.ok, r.out.split('\n').pop()]; });
await step(4, 'Bots: 360 Partien, nie hängen, König > Junges', async () => { const r = run('node', ['test/bot.test.mjs']); return [r.ok, r.out.split('\n').filter(l => /Siegquote|Partien|Brüllen/.test(l)).join(' · ')]; });
await step(5, 'Kartenbilder: fünf Decks vollständig, richtige Größe', async () => { const r = run('node', ['test/decks.test.mjs']); return [r.ok, r.out.split('\n').pop()]; });
await step(6, 'Layout auf 8 Geräten (hell und dunkel, große Schrift): nichts ragt heraus', async () => {
  const cases = [['iPhone SE', { viewport: { width: 375, height: 667 } }, 4, 'normal', {}], ['iPhone SE dunkel', { viewport: { width: 375, height: 667 }, colorScheme: 'dark' }, 2, 'adv', {}],
    ['iPhone 15', devices['iPhone 13'], 3, 'adv', { theme: 'dark' }], ['Handy quer', { viewport: { width: 852, height: 393 } }, 1, 'easy', {}],
    ['Android groß', { viewport: { width: 412, height: 915 } }, 4, 'normal', { big: 1 }], ['SE große Schrift', { viewport: { width: 375, height: 667 } }, 1, 'normal', { big: 1, lang: 'en' }],
    ['iPad', devices['iPad (gen 7)'], 4, 'adv', {}], ['Mac', { viewport: { width: 1440, height: 900 } }, 4, 'normal', { theme: 'dark' }]];
  const bad = [];
  for (const [n, o, bots, mode, init] of cases) {
    const p = await page(o, init);
    try { await botGame(p, bots, mode); } catch (e) { bad.push(`${n}: Spiel startet nicht (${e.message.split('\n')[0]})`); await p.screenshot({ path: `/tmp/check10-${n.replace(/ /g, '_')}.png` }).catch(() => {}); await p.context().close(); continue; }
    const r = await p.evaluate(() => { const t = document.querySelector('.table'), tr = t.getBoundingClientRect(), out = [];
      if (tr.bottom > innerHeight + 2 || tr.right > innerWidth + 2) out.push('Tisch größer als Bildschirm');
      for (const sel of ['.center', '.opps', '.mine', '.actions']) { const box = t.querySelector(sel); if (!box) continue; const r = box.getBoundingClientRect(); if (r.bottom > tr.bottom + 1) out.push(sel + ' unten abgeschnitten');
        for (const ch of box.children) { const c = ch.getBoundingClientRect(); if (c.height && (c.top < r.top - 1 || c.bottom > r.bottom + 1)) out.push(sel + ' > ' + ch.className.split(' ')[0] + ` [${Math.round(c.top)}-${Math.round(c.bottom)} in ${Math.round(r.top)}-${Math.round(r.bottom)}: ${ch.innerText.replace(/\s+/g, ' ').slice(0, 120)}]`); } }
      return out; });
    if (r.length || p.errs.length) bad.push(`${n}: ${[...r, ...p.errs].join(', ')}`);
    await p.context().close();
  }
  return [!bad.length, bad.length ? bad.join(' | ') : '8 Geräte sauber'];
});
await step(7, 'Leistung: flüssige Bildrate im laufenden Spiel', async () => {
  const p = await page({ ...devices['iPhone 13'], reducedMotion: 'no-preference' }); await botGame(p, 3, 'normal');
  const r = await p.evaluate(() => new Promise(res => {
    const iv = [], lt = []; let last = performance.now(); const t0 = last;
    new PerformanceObserver(l => l.getEntries().forEach(e => lt.push(e.duration))).observe({ type: 'longtask', buffered: false });
    const f = now => { iv.push(now - last); last = now; if (now - t0 < 6000) requestAnimationFrame(f); else { iv.sort((a, b) => a - b); res({ med: iv[iv.length >> 1], p95: iv[Math.floor(iv.length * .95)], long: lt.filter(d => d > 120).length }); } };
    requestAnimationFrame(f);
  }));
  await p.context().close();
  return [r.med < 40 && r.long === 0, `Median ${r.med.toFixed(1)} ms/Bild, 95 % unter ${r.p95.toFixed(0)} ms, Hänger >120 ms: ${r.long}`];
});
await step(8, 'Klänge: alle erzeugt, nicht übersteuert, Brüllen am kräftigsten', async () => {
  const p = await page(); await p.goto(URL);
  const r = await p.evaluate(async () => { const S = await import('./js/sound.js'); S.unlock(); await S.ready(); const B = S.buffers(), o = {};
    for (const k in B) { const d = B[k].getChannelData(0); let pk = 0, s = 0; for (const x of d) { pk = Math.max(pk, Math.abs(x)); s += x * x; } o[k] = { pk, rms: Math.sqrt(s / d.length) }; } return o; });
  await p.context().close();
  const ks = Object.keys(r), clip = ks.filter(k => r[k].pk > 1), silent = ks.filter(k => r[k].rms < .003);
  const roarTop = ks.every(k => k === 'roar' || r[k].rms < r.roar.rms);
  return [ks.length >= 9 && !clip.length && !silent.length && roarTop, `${ks.length} Klänge, übersteuert: ${clip.join(',') || 'keine'}, stumm: ${silent.join(',') || 'keine'}, Brüllen RMS ${r.roar?.rms.toFixed(3)}`];
});
await step(9, 'Komplettes Spiel im Browser: 2 Menschen + 2 Bots über lokale Server, alle sehen dasselbe', async () => {
  if (QUICK) return [true, 'übersprungen (QUICK=1)'];
  const r = run('node', ['test/e2e.mjs'], { MODE: 'normal', N: '2', BOTS: 'cub,king', URL });
  const w = run('node', ['test/watch.mjs'], { URL });
  return [r.ok && w.ok, r.out.split('\n').filter(l => l.trim()).slice(-1)[0] + ' · Zuschauen: ' + w.out.split('\n').filter(l => l.trim()).slice(-1)[0]];
});
await step(10, 'Matchmaking-Server: Warteschlange, Gruppen, Abbruch', async () => {
  // Durable Object mit Platzhalter-Sockets durchspielen (ohne Cloudflare)
  const src = path.join(ROOT, 'worker/src/index.js');
  const mod = await import(src + '?t=' + Date.now()).catch(e => ({ err: e }));
  if (mod.err) return [false, 'Modul lädt nicht: ' + mod.err.message];
  const Lobby = mod.Lobby; if (!Lobby) return [false, 'Klasse Lobby fehlt'];
  const socks = [];
  const state = { acceptWebSocket: (ws, tags) => { ws.tags = tags; socks.push(ws); }, getWebSockets: tag => socks.filter(w => !w.closed && (!tag || w.tags?.includes(tag))), storage: { get: async () => null, put: async () => {} }, blockConcurrencyWhile: f => f() };
  const lobby = new Lobby(state, { ALLOWED_ORIGINS: 'http://127.0.0.1:8080' });
  const mk = () => { const w = { sent: [], att: null, readyState: 1, send(m) { this.sent.push(JSON.parse(m)); }, close() { this.closed = true; }, serializeAttachment(a) { this.att = a; }, deserializeAttachment() { return this.att; } }; return w; };
  globalThis.WebSocketPair ||= class { constructor() { const a = mk(), b = mk(); this[0] = a; this[1] = b; } };
  const req = (name, size = 2) => new Request(`http://x/match?mode=normal&size=${size}&v=8&name=${name}`, { headers: { Upgrade: 'websocket', Origin: 'http://127.0.0.1:8080' } });
  // Node kennt keine Antworten mit Status 101 (nur Cloudflare) – dieser Fehler ist hier erwartet
  for (const n of ['Anna', 'Ben']) try { await lobby.fetch(req(n)); } catch (e) { if (!/status/.test(String(e))) return [false, 'fetch: ' + e.message]; }
  const matched = socks.filter(w => w.sent.some(m => m.k === 'match'));
  const codes = new Set(matched.map(w => w.sent.find(m => m.k === 'match').code));
  const hosts = matched.filter(w => w.sent.find(m => m.k === 'match').host).length;
  // Abbruch: Cleo und Dan warten auf einen 3er-Tisch, Dan geht – Cleo sieht wieder 1 von 3
  for (const n of ['Cleo', 'Dan']) try { await lobby.fetch(req(n, 3)); } catch {}
  const [cleo, dan] = socks.slice(-2); dan.readyState = 3; dan.closed = true; await lobby.webSocketClose(dan);
  const last = cleo.sent.filter(m => m.k === 'wait').pop();
  const abortOk = last?.have === 1 && last?.need === 3;
  // Namen vergibt der Server („Anna“ wird ein Zufalls-Löwe), und eine Adresse darf nicht beliebig viele Plätze belegen
  const names = matched[0].sent.find(m => m.k === 'match').players;
  const namesOk = names.every(n => /^Löwe [1-9][0-9]{2}$/.test(n));
  try { await lobby.fetch(req('Eve', 4)); } catch {}
  let st = 0; try { st = (await lobby.fetch(req('Finn', 4))).status; } catch { st = 101; }
  const limitOk = st === 429;
  return [matched.length === 2 && codes.size === 1 && hosts === 1 && abortOk && namesOk && limitOk,
    `Namen vom Server: ${namesOk ? 'ja' : 'nein (' + names + ')'}, Bremse je Adresse: ${limitOk ? 'ja' : 'nein (' + st + ')'}, ` +
    `Abbruch richtig gezählt: ${abortOk ? 'ja' : 'nein (' + JSON.stringify(last) + ')'}, ` + `${matched.length} von 2 zusammengebracht, gemeinsamer Raumcode: ${codes.size === 1 ? 'ja' : 'nein'}, genau ein Gastgeber: ${hosts === 1 ? 'ja' : 'nein'}`];
});

await browser.close(); kids.forEach(k => k.kill());
const okN = results.filter(r => r.ok).length;
console.log(`\nErgebnis: ${okN} von ${results.length} Prüfungen bestanden.`);
process.exit(okN === results.length ? 0 : 1);
