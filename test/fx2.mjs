// Zauber 2: Flug mit Glitzerspur, Rampenlicht für Aktionskarten, Spy-Strahl, Swap, Emoji – Screenshots aus Sicht des Mitspielers
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/';
const swipeCall = async p => { const k = await (await p.$('[data-slide] .knob')).boundingBox(), s = await (await p.$('[data-slide]')).boundingBox();
  await p.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await p.mouse.down();
  for (let i = 1; i <= 10; i++) { await p.mouse.move(k.x + k.width / 2 + (s.x + s.width - k.x - k.width) * i / 10, k.y + k.height / 2); if (i === 6) await p.screenshot({ path: '/tmp/fx2-slide.png' }); }
  await p.mouse.up(); await p.waitForSelector('#mok'); };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = []; let errs = 0;
for (let k = 0; k < 2; k++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => { errs++; console.log(k, 'PAGEERROR', e.message); }); pages.push(p);
}
const [h] = pages;
await h.goto(URL); await h.fill('#nm', 'Flo'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
await pages[1].goto(URL + '?r=' + code); await pages[1].fill('#nm', 'Mia'); await pages[1].click('#join');
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 2, null, { timeout: 20000 });
await h.click('#start');
for (const p of pages) { await p.waitForSelector('[data-own="3"]'); await p.waitForTimeout(900); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
await h.waitForTimeout(800);
const cur = async () => { for (const p of pages) if (await p.$('.mine.isturn')) return p; };
const shots = new Set();
const snap = async (p, name, ms) => { if (shots.has(name)) return; shots.add(name); await p.waitForTimeout(ms); await p.screenshot({ path: `/tmp/fx2-${name}.png` }); console.log('shot', name); };
for (let t = 0; t < 60 && shots.size < 8; t++) {
  const p = await cur(); if (!p) { await h.waitForTimeout(300); continue; }
  const o = pages.find(x => x !== p);
  await p.click('button[data-act="drawDeck"]');
  if (!shots.has('zug')) await snap(o, 'zug', 380);
  await p.waitForSelector('.drawnbox .card img');
  if (!shots.has('steps')) await snap(p, 'steps', 300);
  const v = await p.$eval('.drawnbox .card', e => +e.getAttribute('aria-label').replace(/\D/g, ''));
  const ab = v >= 7 && v <= 8 ? 'peek' : v <= 10 && v >= 9 ? 'spy' : v >= 11 && v <= 12 ? 'swap' : null;
  if (ab && !shots.has(ab)) {
    await p.click('button[data-act="discardDrawn"]');
    await snap(o, 'spot-' + ab, 1350);
    await p.waitForTimeout(900);
    if (ab === 'peek') { await p.click('[data-own="1"]'); await snap(o, 'peek', 1200); }
    if (ab === 'spy') { await p.waitForSelector('.aim [data-opp]'); await p.click('.aim [data-opp]'); await snap(o, 'spy', 1200); }
    if (ab === 'swap') { await p.click('[data-own="0"]'); await p.waitForSelector('.aim [data-opp]'); await p.click('.aim [data-opp]'); await snap(o, 'swap', 1350); }
    await p.waitForTimeout(600);
    if (await p.$('.mbox')) await p.click('.mbox');
  } else {
    await p.click('[data-own="1"]'); await p.click('button[data-act="exchange"]');
    if (!shots.has('tausch')) await snap(o, 'tausch', 1290);
  }
  await p.waitForTimeout(1600);
}
const p = await cur() || h; const o = pages.find(x => x !== p);
await p.waitForSelector('[data-slide="call"]'); await swipeCall(p); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/fx2-confirm.png' });
await p.click('#mok'); await o.waitForTimeout(1300); await o.screenshot({ path: '/tmp/fx2-call.png' });
await o.waitForTimeout(3000); await o.screenshot({ path: '/tmp/fx2-lastround.png' });
await o.click('.mbox').catch(() => {});
await p.click('button[data-act="emo"]'); await p.click('.emobar [data-e="9"]');
await o.waitForTimeout(500); await o.screenshot({ path: '/tmp/fx2-emote.png' });
console.log('shots', [...shots].join(','), 'Fehler', errs);
await browser.close();
