// Prüft, ob bei Sneak/Switch alle Gegnerkarten antippbar sind (elementFromPoint auf die Mitte jeder [data-tp]-Karte).
// Aufruf: node tools/aimcheck.mjs  (braucht http.server 8080 und Broker wie e2e)
import { chromium } from 'playwright';
const SIZES = [[390, 844], [440, 956], [390, 664], [375, 667], [430, 740], [820, 1180], [1440, 900]];
const b = await chromium.launch();
let bad = 0;
for (const [w, h] of SIZES) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 900, isMobile: w < 900, locale: 'de-DE' });
  await c.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001']; sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-known', '1'); localStorage.setItem('ls-lang', 'de'); localStorage.setItem('ls-name', 'Nova'); localStorage.setItem('ls-botn', '3'); localStorage.setItem('ls-mode', 'normal'); localStorage.setItem('ls-sound', '0'); });
  const p = await c.newPage();
  await p.goto('http://127.0.0.1:8080/lionstar/index.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.getElementById('p-play')?.click()); await p.click('#p-bot'); await p.waitForTimeout(500); await p.click('#bgo'); await p.waitForTimeout(2500);
  await p.click('[data-own="0"]').catch(() => {}); await p.click('[data-own="2"]').catch(() => {}); await p.waitForTimeout(800);
  // warten, bis ich dran bin: dann schickt der Gastgeber nichts Neues und die Testansicht bleibt stehen
  for (let i = 0; i < 80; i++) { if (await p.evaluate(() => { const v = window.__ls().view; return v.turn === v.me && v.phase === 'turn'; })) break; await p.waitForTimeout(400); }
  const out = [];
  for (const ab of ['prowl', 'pounce']) for (const k of [1, 2, 3, 4]) {
    await p.evaluate(([ab, k]) => {
      const x = window.__ls(), v0 = x.view, v = structuredClone(v0);
      const others = v.players.filter((_, i) => i !== v.me);
      while (others.length < k) others.push(structuredClone(others[0]));
      v.players = [v.players[v.me], ...others.slice(0, k)].map((P, i) => ({ ...P, name: i ? 'Gegner ' + i : P.name }));
      v.me = 0; v.turn = 0; v.phase = 'ability'; v.ability = ab; v.drawn = null;
      x._setView(v); x._render();
    }, [ab, k]);
    await p.waitForTimeout(700);
    for (let i = 0; i < 12 && await p.evaluate(() => !document.getElementById('modal').classList.contains('hidden')); i++) await p.waitForTimeout(500); // „Merk dir“ schließt sich von selbst
    if (ab === 'pounce') { await p.evaluate(() => { if (!document.querySelector('[data-tp]')) document.querySelector('[data-own="0"]')?.click(); }); await p.waitForTimeout(700); }
    const r = await p.evaluate(([ab, k]) => {
      const cards = [...document.querySelectorAll('[data-tp]')];
      const hit = cards.filter(el => { const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return t && el.contains(t) || t === el; });
      const opps = new Set(cards.map(e => e.dataset.tp)), oppsHit = new Set(hit.map(e => e.dataset.tp));
      return `${ab} ${k}: ${oppsHit.size}/${opps.size} Gegner, ${hit.length}/${cards.length} Karten`;
    }, [ab, k]);
    out.push(r); if (!/: (\d)\/\1 Gegner, (\d+)\/\2 Karten/.test(r)) bad++;
    await p.screenshot({ path: `/tmp/aim-${w}x${h}-${ab}-${k}.png` });
  }
  console.log(`${w}x${h}\n  ` + out.join('\n  '));
  await c.close();
}
console.log(bad ? `FEHLER: ${bad} Fälle mit verdeckten Karten` : 'Alle Gegnerkarten antippbar.');
await b.close(); process.exit(bad ? 1 : 0);
