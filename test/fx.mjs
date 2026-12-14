// Effekte & Emojis: 3 Spieler, prüft Flieger/Glitzer bei Mitspielern und Emoji-Anzeige
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = [];
for (let k = 0; k < 3; k++) {
  const ctx = await browser.newContext({ viewport: k === 2 ? { width: 1280, height: 800 } : { width: 390, height: 844 } });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(k, 'PAGEERROR', e.message)); pages.push(p);
}
const [h] = pages;
await h.goto(URL); await h.fill('#nm', 'Flo'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (let k = 1; k < 3; k++) { await pages[k].goto(URL + '?r=' + code); await pages[k].fill('#nm', ['', 'Mia', 'Ben'][k]); await pages[k].click('#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 3, null, { timeout: 20000 });
await h.click('#start');
for (const p of pages) { await p.waitForSelector('[data-own="3"]'); await p.waitForTimeout(900); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
await h.waitForTimeout(800);
const cur = async () => { for (const p of pages) if (await p.$('.mine.isturn')) return p; };
const others = me => pages.filter(p => p !== me);
// Spuren von Effekten bei den anderen mitschneiden
for (const p of pages) await p.evaluate(() => { window.seen = new Set(); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.className && window.seen.add(String(n.className).split(' ')[0])))).observe(document.body, { childList: true, subtree: true }); });
let p = await cur();
const o0 = p;
await p.click('button[data-act="drawDeck"]');
for (let t = 0; t < 8; t++) { console.log(t, await o0.evaluate(() => [...document.getElementById('fx').children].map(c => c.className).join(' ') + ' | ' + matchMedia('(prefers-reduced-motion: reduce)').matches)); if (t === 3) await o0.screenshot({ path: '/tmp/fx-fly.png' }); await o0.waitForTimeout(100); }
const o = others(p)[1];
console.log('Ziehen sichtbar bei Mitspieler:', await o.evaluate(() => [...window.seen].filter(x => ['flyer', 'spark'].includes(x)).join(',')));
await o.screenshot({ path: '/tmp/fx-draw.png' });
await p.click('[data-own="1"]'); await p.click('button[data-act="exchange"]'); await p.waitForTimeout(400);
await o.screenshot({ path: '/tmp/fx-exchange.png' });
// Zwillinge-Versuch im Browser: nächster Spieler zieht und wählt 2 Karten
await h.waitForTimeout(1500);
p = await cur();
await p.click('button[data-act="drawDeck"]'); await p.waitForTimeout(600);
await p.click('[data-own="0"]'); await p.click('[data-own="2"]');
console.log('Zwillinge-Button:', await p.textContent('button[data-act="exchange"]'));
await p.click('button[data-act="exchange"]'); await p.waitForTimeout(1200);
console.log('Log:', (await p.textContent('.log')).trim());
console.log('Karten auf der Hand:', await p.$$eval('.mine .card', x => x.length), 'Scroll:', await p.evaluate(() => [document.documentElement.scrollWidth > innerWidth, document.documentElement.scrollHeight > innerHeight]));
await p.screenshot({ path: '/tmp/fx-5karten.png' });
// Emoji von Spieler 2
await pages[1].click('button[data-act="emo"]'); await pages[1].click('button[data-act="emote"][data-e="1"]');
await h.waitForSelector('.emote', { timeout: 5000 }); await pages[2].waitForSelector('.emote', { timeout: 5000 });
console.log('Emoji bei allen:', await h.textContent('.emote'));
await pages[2].screenshot({ path: '/tmp/fx-emote.png' });
console.log('FX OK');
await browser.close();
