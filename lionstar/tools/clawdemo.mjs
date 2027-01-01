// Vorschau-Video der Krallen-Wertung und Krönung auf dem echten Tisch (lokales Bot-Spiel).
// Aufruf: node tools/clawdemo.mjs <ausgabeordner> [iphone|mac] [short|big]   (WORLD=b oder c: Themen Obsidian / Neon-City)
import { chromium, devices } from 'playwright';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/clawdemo', DEV = process.argv[3] || 'iphone', KIND = process.argv[4] || 'big';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const vp = DEV === 'mac' ? { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } : { ...devices['iPhone 13'] };
const c = await b.newContext({ ...vp, recordVideo: { dir: OUT, size: vp.viewport }, locale: 'de-DE' });
await c.addInitScript(([rose, theme, world, big]) => { if (world) localStorage.setItem('ls-world', world); if (big) localStorage.setItem('ls-big', '1'); if (rose) localStorage.setItem('ls-rose', '1'); if (theme) localStorage.setItem('ls-theme', theme); window.TS_BROKERS = ['ws://127.0.0.1:9001']; window.__noLane = 0; sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-known', '1'); localStorage.setItem('ls-lang', 'de'); localStorage.setItem('ls-name', 'Nova'); localStorage.setItem('ls-botn', '3'); localStorage.setItem('ls-mode', 'normal'); localStorage.setItem('ls-sound', '0'); }, [process.env.ROSE || '', process.env.THEME || '', process.env.WORLD, process.env.BIG || '']);
const T0 = Date.now(); const p = await c.newPage(); await p.goto('http://127.0.0.1:8080/lionstar/index.html'); await p.waitForTimeout(1500);
await p.evaluate(() => document.getElementById('p-play')?.click()); await p.click('#p-bot'); await p.waitForTimeout(600); await p.click('#bgo'); await p.waitForTimeout(2500);
await p.click('[data-own="0"]').catch(() => {}); await p.click('[data-own="2"]').catch(() => {}); await p.waitForTimeout(9000);
const t0 = Date.now(); console.log('START', (Date.now() - T0) / 1000);
await p.evaluate(async kind => {
  const { clawShow } = await import('/lionstar/js/clawshow.js?v=47');
  const { crownShow } = await import('/lionstar/js/crownshow.js?v=47');
  const { cardMarkup } = await import('/lionstar/js/cards.js?v=47');
  const st0 = document.createElement('style'); st0.id = '__hideFx'; st0.textContent = '.banner, .toast, .flyer, #fx > * { display: none !important; }'; document.head.appendChild(st0); // Vorschau: laufendes Spiel ausblenden
  const v0 = window.__ls().view, vals = [[3, 0, 5, 2], [7, 12, 4, 9], [1, 6, 6, 8], [10, 2, 11, 5]];
  const v = structuredClone(v0);
  v.players.forEach((P, i) => { P.cards = P.cards.map((x, k) => x ? { v: vals[i][k], up: true } : x); });
  document.querySelectorAll('.card[data-p][data-c]').forEach(el => { const x = vals[+el.dataset.p]?.[+el.dataset.c]; if (x === undefined) return; el.classList.remove('back'); el.classList.add('face'); el.innerHTML = cardMarkup({ v: x }); });
  { const a = document.getElementById('app'), cl = a.cloneNode(true); a.id = 'appLive'; a.style.display = 'none'; a.parentNode.insertBefore(cl, a); } // Vorschau: Tisch einfrieren, die Bots spielen unsichtbar weiter
  await new Promise(r => setTimeout(r, 1200));
  const sums = v.players.map((P, i) => P.cards.reduce((a, x) => a + (x?.v ?? 0), 0));
  const best = Math.min(...sums);
  v.roundResult = { caller: 0, rows: v.players.map((P, i) => ({ name: P.name, sum: sums[i], pairs: [], score: sums[i] === best ? 0 : sums[i], total: 30 + i * 9 + (sums[i] === best ? 0 : sums[i]), winner: sums[i] === best })) };
  if (kind === 'big') v.gameResult = { mode: 'normal', ranking: v.players.map((P, i) => ({ i, name: P.name, total: v.roundResult.rows[i].total, winner: i === 0 })).sort((a, b) => a.total - b.total) };
  const av = ['🦁', '🐯', '🦉', '🐻'];
  await clawShow(v, { names: v.players.map(P => P.name), avatars: av, sfx: () => {}, haptic: Object.assign(() => {}, { seq: () => null }), easy: false });
  if (kind === 'big') await crownShow(v, { avatars: av });
}, KIND);
console.log('Dauer', Date.now() - t0, 'ms');
await p.waitForTimeout(500);
const vid = await p.video().path(); await c.close(); await b.close();
fs.renameSync(vid, `${OUT}/claw-${DEV}-${KIND}.webm`); console.log(`${OUT}/claw-${DEV}-${KIND}.webm`, t0);
