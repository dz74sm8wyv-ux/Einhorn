// Zuschauen: Wer einem laufenden Spiel per Code beitritt, sieht den Tisch, aber keine geheimen Karten und kann nichts tun.
// Voraussetzung wie e2e.mjs: lokale Broker :9001/:9002 und Webserver :8080.
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/';
const browser = await chromium.launch();
const errors = [];
const mk = async n => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; localStorage.setItem('ls-lang', 'de'); sessionStorage.setItem('ls-intro', '1'); });
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(n + ' ' + e.message)); return p;
};
const h = await mk('host'), w = await mk('watch');
await h.goto(URL); await h.evaluate(() => document.getElementById('p-play')?.click()); await h.fill('#nm', 'Anna'); await h.click('#p-fr'); await h.click('[data-fmode="normal"]'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''), null, { timeout: 20000 });
const code = await h.textContent('.code');
await h.click('[data-addbot="king"]'); await h.click('[data-addbot="cub"]');
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 3);
await h.click('#start');
await h.waitForFunction(() => window.__ls?.()?.view);
await h.click('[data-own="0"]'); await h.click('[data-own="2"]');
await w.goto(URL + '?r=' + code); await w.fill('#nm', 'Zoe'); await w.click('#joinpre');
await w.waitForFunction(() => window.__ls?.()?.view?.watch, null, { timeout: 30000 });
const fail = [];
const s0 = await w.evaluate(() => { const v = window.__ls().view; return { seq: v.seq, n: v.players.length, secret: v.players.some(p => p.cards.some(c => !c.up && c.v !== undefined)), text: document.querySelector('.ptext')?.textContent || '', own: document.querySelectorAll('[data-own]').length, host: v.isHost }; });
if (s0.n !== 3) fail.push('Spielerzahl ' + s0.n);
if (s0.secret) fail.push('Zuschauer sieht verdeckte Werte');
if (!/schaust zu/.test(s0.text)) fail.push('kein Zuschauer-Hinweis: ' + s0.text);
if (s0.own) fail.push('Zuschauer kann Karten antippen');
if (s0.host) fail.push('Zuschauer gilt als Gastgeber');
// Gastgeber spielt weiter, Zuschauer bekommt neue Stände
await h.waitForFunction(() => { const v = window.__ls().view; return v.turn === v.me && v.phase === 'turn'; }, null, { timeout: 30000 }).catch(() => {});
await h.click('[data-act="drawDeck"]').catch(() => {});
await w.waitForTimeout(2500);
const s1 = await w.evaluate(() => { const v = window.__ls().view; return { seq: v.seq, drawnV: v.drawn?.v }; });
if (!(s1.seq > s0.seq)) fail.push('keine neuen Stände');
if (s1.drawnV !== undefined) fail.push('Zuschauer sieht gezogene Karte des Gastgebers');
// Gastgeber sieht den Zuschauer und kann ihn entfernen; danach kommt er nicht wieder herein
await h.waitForSelector('.wcount', { timeout: 10000 }).catch(() => fail.push('Gastgeber sieht keinen Zuschauer'));
await h.click('[data-act="menu"]'); await h.waitForSelector('[data-unwatch]', { timeout: 5000 }).catch(() => fail.push('kein Entfernen-Knopf'));
await h.click('[data-unwatch]').catch(() => {});
await h.keyboard.press('Escape').catch(() => {});
await w.waitForFunction(() => /entfernt/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => fail.push('Zuschauer merkt das Entfernen nicht'));
await w.goto(URL + '?r=' + code); await w.fill('#nm', 'Zoe'); await w.click('#joinpre');
await w.waitForFunction(() => /entfernt/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => fail.push('Entfernter kommt wieder herein'));
if (await w.evaluate(() => !!window.__ls?.()?.view?.watch)) fail.push('Entfernter sieht wieder zu');
const hp = await h.evaluate(() => window.__ls().view.players.length);
if (hp !== 3) fail.push('Zuschauer wurde Mitspieler');
console.log(fail.length || errors.length ? 'FEHLER: ' + [...fail, ...errors].join(' | ') : `ok: Zuschauer sieht ${s0.n} Plätze, keine geheimen Karten, Stände ${s0.seq}→${s1.seq}`);
await browser.close();
process.exit(fail.length || errors.length ? 1 : 0);
