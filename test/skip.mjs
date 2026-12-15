// Spieler überspringen: Cleo schließt das Spiel, der Gastgeber überspringt sie, Anna und Ben spielen weiter.
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = [];
for (const n of ['Anna', 'Ben', 'Cleo']) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(n, 'PAGEERROR', e.message)); pages.push(p);
}
const [h, b, c] = pages;
await h.goto(URL); await h.fill('#nm', 'Anna'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (const [p, n] of [[b, 'Ben'], [c, 'Cleo']]) { await p.goto(URL + '?r=' + code); await p.fill('#nm', n); await p.click('#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist .pdot.on').length === 3, null, { timeout: 20000 });
await h.click('#start');
for (const p of pages) { await p.waitForSelector('[data-own="0"]'); await p.click('[data-own="0"]'); await p.click('[data-own="2"]'); await p.waitForSelector('.mbox h2:has-text("Merk dir")'); await p.click('.mbox'); }
// Cleo geht
await c.context().close();
await h.waitForSelector('[data-skip]', { timeout: 30000 });
await h.click('[data-skip]'); await h.click('#mok');
await h.waitForSelector('.badge.away', { timeout: 10000 });
await b.waitForSelector('.badge.away', { timeout: 10000 });
await h.screenshot({ path: '/tmp/skip-host.png' });
// Anna und Ben spielen 6 Züge, Cleo kommt nie dran
const turnName = async () => h.evaluate(() => document.querySelector('.isturn .nm')?.textContent || 'me');
for (let k = 0; k < 6; k++) {
  let moved = false;
  for (const p of [h, b]) {
    if (await p.$('.mbox')) await p.click('[data-m="close"]').catch(() => p.click('.mbox').catch(() => {}));
    const d = await p.$('.pile.deck .card.pick');
    if (!d) continue;
    await d.click(); await p.waitForSelector('[data-act="discardDrawn"]');
    await p.click('[data-act="discardDrawn"]');
    await p.waitForTimeout(400);
    const sk = await p.$('[data-act="skipAbility"]'); if (sk) await sk.click();
    moved = true; await p.waitForTimeout(1500);
    const t = await turnName(); if (t.includes('Cleo')) throw new Error('Cleo ist dran');
  }
  if (!moved) await h.waitForTimeout(1000);
}
console.log('SKIP OK');
await browser.close();
