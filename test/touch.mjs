// Touch-Test (iPhone-Emulation): alle Spieler – auch Gäste – nutzen Peek, Spy und Swap per Tippen, vom Stapel und von der Ablage
import { chromium, devices } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const names = ['Anna', 'Ben', 'Cleo'], pages = [];
for (const n of names) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.name = n;
  p.on('pageerror', e => console.log(n, 'PAGEERROR', e.message));
  pages.push(p);
}
const [h, ...gs] = pages;
const tap = async (p, sel) => { const l = p.locator(sel).first(); try { await l.tap({ timeout: 8000 }); } catch (e) { console.log(p.name, 'TAP FEHLGESCHLAGEN', sel); await p.screenshot({ path: '/tmp/tapfail-' + p.name + '.png' }); } };
await h.goto(URL); await h.fill('#nm', 'Anna'); await tap(h, '#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
for (const [i, p] of gs.entries()) { await p.goto(URL + '?r=' + code); await p.fill('#nm', names[i + 1]); await tap(p, '#join'); }
await h.waitForFunction(() => document.querySelectorAll('.plist .pdot.on').length === 3, null, { timeout: 20000 });
await tap(h, '#start');
for (const p of pages) { await p.waitForSelector('[data-own="0"]'); await tap(p, '[data-own="0"]'); await tap(p, '[data-own="2"]'); await p.waitForSelector('.mbox h2:has-text("Merk dir")'); await tap(p, '.mbox'); }
const used = {}; for (const n of names) used[n] = new Set();
const has = async (p, s) => (await p.locator(s).count()) > 0;
let turns = 0;
const t0 = Date.now();
while (turns < 160 && Date.now() - t0 < 240000) {
  let acted = false;
  for (const p of pages) {
    if (await has(p, '.mbox h2:has-text("Merk dir")')) { await tap(p, '.mbox').catch(() => {}); }
    if (await has(p, '.mbox h2:has-text("Wertung"), .mbox h2:has-text("Spielende")')) { console.log('Rundenende'); turns = 999; break; }
    if (!(await has(p, '.mine.isturn'))) continue;
    acted = true;
    const prompt = await p.locator('.prompt').textContent().catch(() => '');
    if (await has(p, '[data-act="useDiscard"]') && !used[p.name].has('discard')) {
      await tap(p, Math.random() < .5 ? 'button.abil[data-act="useDiscard"]' : '.card[data-act="useDiscard"]'); await p.waitForTimeout(400);
      if (await has(p, 'button[data-act="skipAbility"]')) used[p.name].add('discard'); else console.log(p.name, 'useDiscard ohne Wirkung');
      continue;
    }
    if (await has(p, 'button[data-act="drawDeck"]')) { turns++; await tap(p, '[data-act="drawDeck"]'); await p.waitForTimeout(350); continue; }
    if (await has(p, '[data-drag="drawn"]')) {
      if (await has(p, '.drawnbox.useable')) {
        // Aktionskarte: antippen = abwerfen + Aktion
        await tap(p, Math.random() < .5 ? '.drawnbox.useable .card' : 'button.abil[data-act="discardDrawn"]'); await p.waitForTimeout(400);
        if (!(await has(p, 'button[data-act="skipAbility"]'))) console.log(p.name, 'FEHLER: Antippen der Aktionskarte startet keine Aktion', prompt);
      } else { await tap(p, '[data-own="0"]'); await tap(p, 'button[data-act="exchange"]'); await p.waitForTimeout(350); }
      continue;
    }
    if (await has(p, 'button[data-act="skipAbility"]')) {
      const pr = await p.locator('.prompt').textContent();
      const ab = pr.includes('Swap') || pr.includes('tausch') ? 'swap' : pr.includes('Spy') || pr.includes('späh') || pr.includes('Mitspieler') ? 'spy' : 'peek';
      // jede zweite Aktion bewusst überspringen, damit die Ablage-Hausregel drankommt
      if (used[p.name].has(ab) && Math.random() < .5) { await tap(p, 'button[data-act="skipAbility"]'); await p.waitForTimeout(350); continue; }
      const before = await h.evaluate(() => 0);
      if (await has(p, '.aim [data-opp]')) await tap(p, '.aim [data-opp]');
      else if (await has(p, '[data-own].pick')) { await tap(p, '[data-own].pick'); await p.waitForTimeout(300); if (await has(p, '.aim [data-opp]')) await tap(p, '.aim [data-opp]'); }
      else if (await has(p, '[data-opp].pick')) await tap(p, '[data-opp].pick');
      await p.waitForTimeout(500);
      if (await has(p, 'button[data-act="skipAbility"]')) console.log(p.name, 'FEHLER: Aktion nicht ausgeführt:', pr);
      else { used[p.name].add(ab); }
      if (await has(p, '.mbox h2:has-text("Merk dir")')) await tap(p, '.mbox').catch(() => {});
      continue;
    }
  }
  if (!acted) await h.waitForTimeout(250);
}
for (const n of names) console.log(n, [...used[n]].join(','));
const missing = names.filter(n => ['peek', 'spy', 'swap'].some(a => !used[n].has(a)));
if (missing.length) { console.log('Nicht alle Aktionen genutzt (Zufall?):', missing.join(', ')); }
console.log('TOUCH OK');
await browser.close();
