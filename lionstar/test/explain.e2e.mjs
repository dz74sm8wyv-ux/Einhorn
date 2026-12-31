// Spielt den Einstieg im Browser durch (beide Teile, danach echte Partie). Aufruf: [URL=…] [SHOTS=/tmp/x] [W=393 H=852] [UILANG=de] [LS='{"ls-world":"b"}'] node test/explain.e2e.mjs
import { chromium } from 'playwright';
const { URL: U = 'http://127.0.0.1:8080/lionstar/', SHOTS, W = 393, H = 852, UILANG = 'de', LS = '{}' } = process.env;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +W, height: +H }, locale: UILANG, hasTouch: true }), err = [];
await c.addInitScript(s => { window.__explain = 1; sessionStorage.setItem('ls-intro', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, JSON.parse(LS));
const p = await c.newPage(); p.on('pageerror', e => err.push(e.message)); await p.goto(U); await p.waitForSelector('.xp');
const st = () => p.evaluate(() => __xp.state()); let i = 0; const said = [], t0 = Date.now();
const play = async () => {
  for (let k = 0; k < 400; k++) {
    const s = await st(); if (said.at(-1) !== s.say) said.push(s.say); if (s.fin) return;
    if (s.want || s.bt) {
      await p.waitForTimeout(450); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(i++).padStart(2, '0')}.png` });
      if (s.swipe) { const k = await p.locator('.xsl .knob').boundingBox(), l = await p.locator('.xsl').boundingBox(); await p.mouse.move(k.x + 20, k.y + 20); await p.mouse.down(); await p.mouse.move(l.x + l.width - 20, k.y + 20, { steps: 8 }); await p.mouse.up(); }
      else if (s.bt) await p.click('.xnx');
      else { const r = await p.evaluate(() => { const l = [...document.querySelectorAll('.xt')], e = l[l.length > 2 ? 2 : 0].getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }); await p.mouse.click(...r); }
    }
    await p.waitForTimeout(60);
  }
  throw new Error('hängt bei: ' + (await st()).say);
};
await play(); const s1 = await st(), d1 = (Date.now() - t0) / 1000; if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(i++).padStart(2, '0')}.png` });
await p.click('.xac'); await play(); const s2 = await st(); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(i++).padStart(2, '0')}.png` });
await p.fill('.xnm', 'Mia'); await p.click('.xgo'); await p.waitForSelector('.table', { timeout: 9000 });
const sum = h => h.reduce((a, b) => a + b, 0), good = sum(s1.me) < sum(s1.op) && s2.me.length === 3 && s2.me.includes(0) && !err.length;
console.log(`${UILANG} ${W}x${H}: Teil 1 ${d1.toFixed(0)} s, ${said.length} Sätze, Hand ${s1.me} / ${s2.me}, ${good ? 'ok' : 'FEHLER ' + err}`); await b.close(); process.exit(good ? 0 : 1);
