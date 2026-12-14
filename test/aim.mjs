// Spy/Swap-Zielauswahl: 5 Spieler, bis jemand Spy/Swap bekommt; prüft Passform ohne Scrollen
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/';
const sizes = [{ width: 375, height: 667 }, { width: 390, height: 844 }, { width: 1440, height: 900 }, { width: 844, height: 390 }, { width: 1180, height: 820 }];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = [];
for (let k = 0; k < 5; k++) {
  const ctx = await browser.newContext({ viewport: sizes[k] });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(k, 'PAGEERROR', e.message)); pages.push(p);
}
const [h] = pages;
await h.goto(URL); await h.fill('#nm', 'Flo'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (let k = 1; k < 5; k++) { await pages[k].goto(URL + '?r=' + code); await pages[k].fill('#nm', ['', 'Mia', 'Ben', 'Lea', 'Tom'][k]); await pages[k].click('#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 5, null, { timeout: 20000 });
await h.click('#start');
for (const p of pages) { await p.waitForSelector('[data-own="3"]'); await p.waitForTimeout(900); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
await h.waitForTimeout(800);
const cur = async () => { for (const p of pages) if (await p.$('.mine.isturn')) return p; };
const done = new Set();
for (let t = 0; t < 80 && done.size < 5; t++) {
  const p = await cur(); if (!p) { await h.waitForTimeout(300); continue; }
  const k = pages.indexOf(p);
  await p.click('button[data-act="drawDeck"]'); await p.waitForSelector('.drawnbox .card img');
  const v = await p.$eval('.drawnbox .card', e => +e.getAttribute('aria-label').replace(/\D/g, ''));
  if ([9, 10, 11, 12].includes(v) && !done.has(k)) {
    await p.click('button[data-act="discardDrawn"]'); await p.waitForTimeout(400);
    if (v >= 11) { await p.click('[data-own="0"]'); await p.waitForTimeout(300); }
    await p.waitForSelector('.aim'); await p.waitForTimeout(450);
    const fit = await p.evaluate(() => { const a = document.querySelector('.aim').getBoundingClientRect(); return { scroll: document.documentElement.scrollHeight > innerHeight || document.documentElement.scrollWidth > innerWidth, inView: a.top >= 0 && a.bottom <= innerHeight && a.left >= 0 && a.right <= innerWidth, cw: Math.round(document.querySelector('.aim .card').getBoundingClientRect().width) }; });
    console.log(JSON.stringify(sizes[k]), v >= 11 ? 'Swap' : 'Spy', JSON.stringify(fit));
    await p.screenshot({ path: `/tmp/aim-${k}.png` });
    await p.click('.aim [data-opp]'); await p.waitForTimeout(600);
    if (await p.$('.mbox')) await p.click('.mbox');
    done.add(k);
  } else {
    await p.click('[data-own="1"]'); await p.click('button[data-act="exchange"]');
  }
  await p.waitForTimeout(500);
}
console.log('getestet:', done.size);
await browser.close();
