// Profil: Begleiter/Spruch wählbar, Voreinstellung für bestimmte Namen, Anzeige bei den Mitspielern
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const mk = async () => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; }); const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); return p; };
const h = await mk(), d = await mk(), c = await mk();
await h.goto(URL); await h.fill('#nm', 'Flo');
// eigenes Profil bearbeiten
await h.click('#pedit'); await h.click('[data-pet="4"]'); await h.fill('#petn', 'Mimi'); await h.click('[data-mot="Kartenhai 🦈"]'); await h.click('#pdone');
await h.waitForSelector('.pmotto:has-text("Kartenhai")');
await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (const [p, n] of [[d, 'Doris'], [c, 'charlie']]) { await p.goto(URL + '?r=' + code); await p.fill('#nm', n); await p.waitForTimeout(800); await p.click('#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 3, null, { timeout: 20000 });
await h.waitForSelector('.plist .pm:has-text("Beste Schwiegermutter der Welt")', { timeout: 10000 });
await h.waitForSelector('.plist .pm:has-text("Einhorn-Gewinnerin")');
await h.waitForSelector('.plist .pm:has-text("Flocke")'); await h.waitForSelector('.plist .pbadge svg');
const lob = await h.textContent('.plist'); if (!lob.includes('👸')) throw new Error('Prinzessin fehlt');
await h.screenshot({ path: '/tmp/prof-lobby.png' });
await h.click('#start');
await d.waitForSelector('[data-own="0"]');
await d.waitForSelector('.opp .pm:has-text("Kartenhai")'); await d.waitForTimeout(2500);
await d.screenshot({ path: '/tmp/prof-game.png' });
// Voreinstellung nur einmal: nach eigener Änderung bleibt sie geändert
const pre = await d.evaluate(() => JSON.parse(localStorage.getItem('ein-profile')).preset);
if (!pre) throw new Error('kein preset gespeichert');
console.log('PROFIL OK');
await browser.close();
