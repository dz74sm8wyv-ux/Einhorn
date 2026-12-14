// Layout- und Gestentest: 5 Spieler, Ziehen & Ablegen, verschiedene Bildschirmgrößen ohne Scrollen
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/', OUT = process.env.SHOTS || '/tmp';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = [];
for (let k = 0; k < 5; k++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: false });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(k, 'PAGEERROR', e.message)); pages.push(p);
}
const names = ['Flo', 'Mia', 'Ben', 'Lea', 'Tom'];
const [h] = pages;
await h.goto(URL); await h.fill('#nm', names[0]); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (let k = 1; k < 5; k++) { await pages[k].goto(URL + '?r=' + code); await pages[k].fill('#nm', names[k]); await pages[k].click('#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 5, null, { timeout: 20000 });
await h.click('#start');
for (const p of pages) { await p.waitForSelector('[data-own="3"]'); await p.waitForTimeout(900); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
await h.waitForTimeout(800);
const cur = async () => { for (const p of pages) if (await p.$('.mine.isturn')) return p; };
async function dragTo(p, from, to) {
  const a = await (await p.$(from)).boundingBox(), b = await (await p.$(to)).boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
  for (let s = 1; s <= 12; s++) await p.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * s / 12, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * s / 12);
  await p.mouse.up(); await p.waitForTimeout(700);
}
// 1) Stapel auf eigene Hand ziehen -> gezogen; gezogene Karte auf eigene Karte 2 -> getauscht
let p = await cur(); let turnName = await p.textContent('.mine .nm span');
await dragTo(p, '[data-drag="deck"]', '[data-drop="own"][data-i="1"]');
if (!(await p.$('[data-drag="drawn"]'))) throw new Error('Ziehen per Geste fehlgeschlagen');
await dragTo(p, '[data-drag="drawn"]', '[data-drop="own"][data-i="1"]');
await p.waitForTimeout(500);
if (await p.$('.mine.isturn')) throw new Error('Tauschen per Geste fehlgeschlagen');
console.log('Geste: Stapel ziehen + tauschen OK');
// 2) Nächster Spieler: Ablage direkt auf eigene Karte ziehen
p = await cur(); const before = await p.textContent('.pile.disc .card');
await dragTo(p, '[data-drag="discard"]', '[data-drop="own"][data-i="2"]');
if (await p.$('.mine.isturn')) throw new Error('Ablage-Geste fehlgeschlagen');
console.log('Geste: Ablage auf Karte ziehen OK');
// 3) Nächster: ziehen und auf Ablage werfen
p = await cur(); await p.click('[data-act="drawDeck"]'); await p.waitForSelector('[data-drag="drawn"]');
await dragTo(p, '[data-drag="drawn"]', '[data-drop="discard"]');
if (!(await p.$('button[data-act="skipAbility"]')) && await p.$('.mine.isturn')) throw new Error('Abwerf-Geste fehlgeschlagen');
if (await p.$('button[data-act="skipAbility"]')) await p.click('button[data-act="skipAbility"]');
console.log('Geste: auf Ablage werfen OK');
await h.waitForTimeout(800);
// Bildschirmgrößen prüfen
const sizes = [['iphone', 390, 844], ['iphone-se', 375, 667], ['android', 412, 915], ['ipad-quer', 1180, 820], ['macbook', 1440, 900], ['breit', 1920, 1080], ['handy-quer', 844, 390]];
for (const [n, w, hh] of sizes) {
  await h.setViewportSize({ width: w, height: hh }); await h.waitForTimeout(500);
  const fit = await h.evaluate(() => ({ sh: document.documentElement.scrollHeight, ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth,
    mine: document.querySelector('.mine').getBoundingClientRect().bottom, act: document.querySelector('.actions')?.getBoundingClientRect().bottom || 0 }));
  const ok = fit.sh <= fit.ih + 1 && fit.sw <= fit.iw + 1 && fit.mine <= fit.ih && fit.act <= fit.ih + 1;
  console.log(n, ok ? 'passt' : 'ZU GROSS', JSON.stringify(fit));
  await h.screenshot({ path: `${OUT}/layout-${n}.png` });
}
await browser.close();
