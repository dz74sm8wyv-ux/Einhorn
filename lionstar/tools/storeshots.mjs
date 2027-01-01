// Erzeugt Store-Screenshots (App Store: iPhone 6,9" 1320×2868 und iPad 13" 2064×2752; Google Play nimmt dieselben).
// Aufruf: lokalen Server starten (python3 -m http.server 8080 im Repo-Ordner darüber), dann
//   node tools/storeshots.mjs [Zielordner]   → je Gerät und Sprache 5 Bilder
import { chromium } from 'playwright';
import fs from 'fs';
const OUT = process.argv[2] || 'store-shots';
const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/index.html';
const DEVICES = [
  { name: 'iphone69', viewport: { width: 440, height: 956 }, dpr: 3, mobile: true },
  { name: 'ipad13', viewport: { width: 1032, height: 1376 }, dpr: 2, mobile: true },
];
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const wait = ms => new Promise(r => setTimeout(r, ms));
for (const d of DEVICES) for (const lang of (process.env.LANGS || 'de,en').split(',')) for (const theme of (process.env.THEMES || 'light,dark').split(',')) {
  const c = await b.newContext({ viewport: d.viewport, deviceScaleFactor: d.dpr, isMobile: d.mobile, hasTouch: true });
  await c.addInitScript(([l, t]) => {
    window.__noLane = 1; sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-known', '1'); localStorage.setItem('ls-lang', l); localStorage.setItem('ls-theme', t);
    // Beispielprofil für die Store-Bilder: cooler Name, ein paar Siege und Abzeichen
    localStorage.setItem('ls-name', 'Nova');
    localStorage.setItem('ls-profile', JSON.stringify({ pid: 'store-demo', av: 0, wins: 42, games: 67, lastGid: null, motto: l === 'de' ? 'Tief spielen, laut brüllen' : 'Play low, roar loud',
      st: { calls: 31, twins: 18, packs: 4, actions: 140, low3: 9, kingWins: 6, bestStreak: 8 } })); localStorage.setItem('ls-botn', '3'); localStorage.setItem('ls-mode', 'normal');
  }, [lang, theme]);
  const p = await c.newPage();
  const shot = async n => { await wait(900); await p.screenshot({ path: `${OUT}/${d.name}-${lang}-${theme}-${n}.png` }); };
  await p.goto(URL); await wait(2500); await shot('1-start');
  await p.evaluate(() => document.getElementById('p-play')?.click()); await p.click('#p-bot'); await shot('2-bots');
  await p.click('#bgo'); await wait(2500);
  await p.click('[data-own="0"]'); await p.click('[data-own="2"]'); await wait(1500); await shot('3-tisch');
  // eigener Zug: vom Stapel ziehen, sobald man dran ist
  for (let i = 0; i < 60 && !(await p.$('[data-act="drawDeck"]')); i++) await wait(500);
  if (await p.$('[data-act="drawDeck"]')) { await p.click('[data-act="drawDeck"]'); await wait(3500); await shot('4-gezogen'); }
  await p.click('[data-act="menu"]').catch(() => {}); await wait(500); await p.click('#m-ru').catch(() => {}); await shot('5-regeln');
  await c.close();
}
await b.close();
console.log('fertig:', OUT);
