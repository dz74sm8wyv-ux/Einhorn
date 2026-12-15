// Sicherheit & Bedienung: falscher Gastgeber wird ignoriert; gezogene Aktionskarte per Antippen nutzen
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const mk = async () => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; }); const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); return p; };
const [h, c, f] = [await mk(), await mk(), await mk()];
await h.goto(URL); await h.fill('#nm', 'Flo'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
await h.context().grantPermissions(['clipboard-read', 'clipboard-write']); await h.waitForTimeout(800); await h.evaluate(() => { delete navigator.share; }); await h.click('#share'); await h.waitForTimeout(300);
const link = await h.evaluate(() => navigator.clipboard.readText());
console.log('Einladungslink mit Fingerabdruck:', /#h=[0-9a-f]{20}$/.test(link), link.replace(/.*\//, ''));
if (!/#h=[0-9a-f]{20}$/.test(link)) process.exit(1);
const code2 = code;
await c.goto(URL + link.slice(link.indexOf('?'))); await c.fill('#nm', 'Mia'); await c.click('#join');
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 2, null, { timeout: 20000 });
// Angreifer kennt den Code und startet einen eigenen „Gastgeber“ mit fremdem Schlüssel
await f.goto(URL);
await f.evaluate(async code => { const m = await import('/js/net.js?v=29'); window.fake = new m.Host({ onLobby() {}, onView() {}, onStatus() {} }, { name: 'Böse', code }); await new Promise(r => setTimeout(r, 4000)); }, code);
await c.waitForTimeout(1500);
const st = await c.evaluate(() => document.body.innerText);
console.log('Mitspieler bleibt beim echten Gastgeber:', st.includes('Flo') && !st.includes('Böse'));
await h.click('#start');
for (const p of [h, c]) { await p.waitForSelector('[data-own="3"]', { timeout: 20000 }); await p.waitForTimeout(900); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
console.log('Spiel läuft trotz falschem Gastgeber: true');
// Gezogene Aktionskarte antippen
const cur = async () => { for (const p of [h, c]) if (await p.$('.mine.isturn')) return p; };
let ok = false;
for (let t = 0; t < 60 && !ok; t++) {
  const p = await cur(); if (!p) { await h.waitForTimeout(300); continue; }
  await p.click('button[data-act="drawDeck"]'); await p.waitForSelector('.drawnbox .card img');
  if (await p.$('.drawnbox.useable')) {
    const label = await p.textContent('.drawnbox span');
    await p.click('.drawnbox .card'); await p.waitForTimeout(700);
    const prompt = await p.textContent('.prompt');
    ok = /Peek|Spy|Swap/.test(prompt) && !!(await p.$('button[data-act="skipAbility"]'));
    console.log('Antippen:', label, '→', prompt.trim().slice(0, 60), ok);
  } else { await p.click('[data-own="1"]'); await p.click('button[data-act="exchange"]'); }
  await p.waitForTimeout(1300);
}
console.log(ok ? 'SEC OK' : 'SEC FEHLER');
await browser.close();
process.exit(ok ? 0 : 1);
