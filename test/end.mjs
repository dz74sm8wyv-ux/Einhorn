// Spielende: Endabrechnung, Profil-Siege, Serie über 2 Spiele mit denselben Spielern
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8080/';
const swipeCall = async p => { const k = await (await p.$('[data-slide] .knob')).boundingBox(), s = await (await p.$('[data-slide]')).boundingBox();
  await p.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(k.x + k.width / 2 + (s.x + s.width - k.x - k.width) * i / 10, k.y + k.height / 2);
  await p.mouse.up(); await p.waitForSelector('#mok'); };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = [];
for (let k = 0; k < 2; k++) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log(k, 'PAGEERROR', e.message)); pages.push(p);
}
const [h, c] = pages;
await h.goto(URL); await h.click('#av'); await h.click('[data-av="4"]'); await h.click('#pdone'); await h.fill('#nm', 'Flo'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
await c.goto(URL + '?r=' + code); await c.fill('#nm', 'Mia'); await c.click('#join');
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 2, null, { timeout: 20000 });
console.log('Lobby:', (await h.innerText('.plist')).replace(/\n/g, ' '));
await h.click('#start');
async function peekAll() { for (const p of pages) { await p.waitForSelector('[data-own="3"]'); await p.waitForTimeout(700); await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); } }
async function toEndgame() {
  // Gastgeber-Spielstand anpassen: beide 99 Punkte, dann neu laden und fortsetzen
  await h.waitForSelector('.table');
  await h.evaluate(() => { const s = JSON.parse(localStorage.getItem('ts-host')); const st = JSON.parse(s.state); st.players.forEach(p => { p.total = 99; p.history = [30, 40, 29]; }); s.state = JSON.stringify(st); localStorage.setItem('ts-host', JSON.stringify(s)); });
  await h.reload(); await h.click('#resume'); await h.waitForSelector('.table', { timeout: 20000 });
  await h.waitForFunction(() => document.querySelectorAll('.opp .pdot.on').length === 1, null, { timeout: 30000 });
}
async function playOut() {
  let called = false;
  for (let t = 0; t < 60; t++) {
    if (await h.$('.final') ) return true;
    for (const p of pages) {
      if (await p.$('.mbox h2:has-text("Merk dir")')) await p.click('.mbox');
      if (await p.$('.mbox:has-text("Tippe")')) {}
      if (!(await p.$('.mine.isturn'))) continue;
      if (await p.$('[data-own].pick') && (await p.textContent('.prompt')).includes('Tippe 2')) continue;
      if (!called && await p.$('[data-slide="call"]')) { await swipeCall(p); await p.click('#mok'); called = true; }
      else if (await p.$('button[data-act="drawDeck"]')) { await p.click('button[data-act="drawDeck"]'); await p.waitForTimeout(300); await p.click('[data-own="0"]'); await p.click('button[data-act="exchange"]'); }
      else if (await p.$('button[data-act="skipAbility"]')) await p.click('button[data-act="skipAbility"]');
      await p.waitForTimeout(400);
    }
    await h.waitForTimeout(300);
  }
  return !!(await h.$('.final'));
}
await peekAll(); await toEndgame();
for (const p of pages) if (await p.$('[data-own].pick') && (await p.textContent('.prompt')).includes('Tippe 2')) { await p.click('[data-own="0"]'); await p.click('[data-own="3"]'); await p.waitForSelector('.mbox'); await p.click('.mbox'); }
console.log('Spiel 1 Ende:', await playOut());
await h.waitForTimeout(3500);
console.log('Final:', (await h.innerText('.final h2')), '|', (await h.innerText('.podium')).replace(/\n/g, ' '));
await h.screenshot({ path: '/tmp/end-1.png' });
console.log('Profil Flo:', await h.evaluate(() => localStorage.getItem('ein-profile')));
console.log('Profil Mia:', await c.evaluate(() => localStorage.getItem('ein-profile')));
// Spiel 2
await h.click('[data-act2="newGame"]'); await h.waitForTimeout(1500);
for (const p of pages) if (await p.$('.mbox')) await p.click('[data-m="close"]').catch(() => {});
await peekAll(); await toEndgame();
console.log('Spiel 2 Ende:', await playOut());
await h.waitForTimeout(3500);
console.log('Serie:', await h.evaluate(() => document.querySelectorAll('.final h3').length ? document.querySelectorAll('.final table')[1].innerText.replace(/\s+/g, ' ') : 'keine'));
await h.screenshot({ path: '/tmp/end-2.png', fullPage: false });
await c.waitForTimeout(1500); await c.screenshot({ path: '/tmp/end-c.png' }); const c2 = await c.$('.final'); console.log('Mia sieht Endabrechnung:', !!c2, (await c.innerText('body')).slice(0, 200).replace(/\n/g, ' '));
await browser.close();
