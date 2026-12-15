// End-to-End-Test: 3 Spieler in Headless-Chrome über lokalen MQTT-Broker.
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/';
const swipeCall = async p => { const k = await (await p.$('[data-slide] .knob')).boundingBox(), s = await (await p.$('[data-slide]')).boundingBox();
  await p.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(k.x + k.width / 2 + (s.x + s.width - k.x - k.width) * i / 10, k.y + k.height / 2);
  await p.mouse.up(); await p.waitForSelector('#mok'); };
const SHOTS = process.env.SHOTS || '/tmp';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const names = ['Anna', 'Ben', 'Cleo'];
const pages = [];
let shared = null;
for (const n of names) {
  const ctx = n === 'Ben' ? shared : await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  if (n === 'Anna') shared = ctx;
  if (n !== 'Ben') await ctx.addInitScript(() => { window.TS_BROKERS = window.name === 'one' ? ['ws://127.0.0.1:9009', 'ws://127.0.0.1:9002'] : ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log(n, 'PAGEERROR', e.message));
  p.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_CONNECTION_REFUSED')) console.log(n, 'console', m.text()); });
  pages.push(p);
}
const [h, b, c] = pages;
await h.goto(URL); await h.screenshot({ path: SHOTS + '/01-home.png' });
await h.fill('#nm', 'Anna'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
await h.waitForFunction(() => document.getElementById('st')?.textContent === 'verbunden');
const code = await h.textContent('.code');
console.log('code', code);
for (const [p, n] of [[b, 'Ben'], [c, 'Cleo']]) {
  await p.goto(URL + '?r=' + code); await p.fill('#nm', n); await p.click('#join');
}
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 3, null, { timeout: 20000 });
await h.waitForFunction(() => document.querySelectorAll('.plist .pdot.on').length === 3, null, { timeout: 20000 });
await h.screenshot({ path: SHOTS + '/02-lobby.png' });
await h.click('#start');
for (const p of pages) {
  await p.waitForSelector('[data-own="0"]');
  await p.click('[data-own="0"]'); await p.click('[data-own="2"]');
  await p.waitForSelector('.mbox h2:has-text("Merk dir")');
  if (p === h) await p.screenshot({ path: SHOTS + '/03-peek.png' });
  await p.click('.mbox');
}
let turns = 0, shot = 0, called = false, rounds = 0;
const seen = new Set();
while (rounds < 2 && turns < 400) {
  let acted = false;
  for (const p of pages) {
    if (await p.$('.mbox h2:has-text("Merk dir")')) { await p.click('.mbox'); }
    const over = await p.$('.mbox h2:has-text("Wertung"), .mbox h2:has-text("Spielende")');
    if (over && p === h) {
      await p.screenshot({ path: SHOTS + `/09-round${rounds + 1}.png` });
      rounds++; called = false;
      if (await p.$('[data-act2="nextRound"]')) { await p.click('[data-act2="nextRound"]'); }
      for (const q of pages) {
        await q.waitForSelector('.prompt:has-text("Tippe 2")', { timeout: 10000 }).catch(() => {});
        if (await q.$('.mbox')) await q.click('[data-m="close"]').catch(() => {});
        await q.click('[data-own="1"]'); await q.click('[data-own="3"]');
        await q.waitForSelector('.mbox h2:has-text("Merk dir")'); await q.click('.mbox');
      }
      acted = true; break;
    }
    if (!(await p.$('.mine.isturn'))) continue;
    acted = true; turns++;
    const has = async s => !!(await p.$(s));
    if (await has('[data-act="drawDeck"].pick, button[data-act="drawDeck"]')) {
      if (!called && turns > 14 && await has('[data-slide="call"]')) {
        await swipeCall(p); await p.click('#mok'); called = true;
      } else if (turns % 5 === 0 && await has('button[data-act="takeDiscard"]:not([disabled])')) await p.click('button[data-act="takeDiscard"]');
      else await p.click('button[data-act="drawDeck"]');
      await p.waitForTimeout(150);
      continue;
    }
    if (await has('[data-drag="drawn"]')) {
      if (shot++ === 2) await p.screenshot({ path: SHOTS + '/04-drawn.png' });
      if (await has('button[data-act="discardDrawn"]') && turns % 2 === 0) await p.click('button[data-act="discardDrawn"]');
      else { await p.click('[data-own="0"]'); if (turns % 7 === 0) await p.click('[data-own="1"]'); await p.click('button[data-act="exchange"]'); }
      await p.waitForTimeout(150);
      continue;
    }
    if (await has('button[data-act="skipAbility"]')) {
      const pr = await p.textContent('.prompt');
      if (!seen.has(pr.slice(0, 4))) { seen.add(pr.slice(0, 4)); await p.screenshot({ path: SHOTS + `/05-ability-${seen.size}.png` }); }
      if (pr.includes('Swap') && await has('[data-own="0"]')) {
        await p.click('[data-own="0"]'); await p.locator('[data-opp].pick:visible').first().click();
      } else if (await has('[data-own].pick')) await p.click('[data-own].pick');
      else if (await p.locator('[data-opp].pick:visible').count()) await p.locator('[data-opp].pick:visible').first().click();
      else await p.click('button[data-act="skipAbility"]');
      await p.waitForTimeout(200);
      if (await p.$('.mbox h2:has-text("Merk dir")')) { if (!seen.has('rev')) { seen.add('rev'); await p.screenshot({ path: SHOTS + '/06-reveal.png' }); } await p.click('.mbox'); }
      continue;
    }
  }
  if (!acted) await h.waitForTimeout(200);
  if (turns === 6) await b.screenshot({ path: SHOTS + '/07-table-ben.png' });
}
console.log('turns', turns, 'rounds', rounds);
if (rounds < 2) { for (const [i, p] of pages.entries()) { await p.screenshot({ path: SHOTS + `/stuck-${i}.png` }); console.log(i, (await p.innerText('body')).replace(/\n/g, ' | ').slice(0, 300)); } }
// Reconnect-Test: Ben lädt neu und tritt wieder bei
await c.reload(); await c.click('#rejoin'); await c.waitForSelector('.table', { timeout: 15000 });
console.log('Cleo rejoined OK');
// Gastgeber lädt neu und setzt fort; Cleo muss automatisch wieder verbunden werden
await h.reload(); await h.click('#resume'); await h.waitForSelector('.table', { timeout: 20000 });
await h.waitForFunction(() => document.querySelectorAll('.opp .pdot.on').length === 2, null, { timeout: 30000 });
console.log('Host resumed, all reconnected');
await h.screenshot({ path: SHOTS + '/10-final.png' });
// Gastgeber schließt den Raum -> alle landen auf der Startseite
await h.click('[data-act="menu"]'); await h.click('#m-lv'); await h.click('#mok');
await h.waitForSelector('#create', { timeout: 5000 }); await h.waitForTimeout(3000);
if (!(await h.$('#create'))) throw new Error('Host nicht auf Startseite');
await c.waitForSelector('#create', { timeout: 15000 });
console.log('Room closed OK');
await browser.close();
if (rounds < 2) { console.log('FAIL'); process.exit(1); }
console.log('E2E OK');
