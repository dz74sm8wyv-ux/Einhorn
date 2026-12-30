import { chromium } from 'playwright';
const b = await chromium.launch();
const out = process.argv[2] || '/tmp/fr';
const c = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
await c.addInitScript(() => { sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-lang', 'de'); localStorage.setItem('ls-known', '1'); localStorage.setItem('ls-explain', '1'); window.__noLane = 1; });
const p = await c.newPage(); const cdp = await c.newCDPSession(p);
p.on('pageerror', e => console.log('ERR', e.message));
await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } });
await p.goto('http://127.0.0.1:8080/lionstar/'); await p.waitForTimeout(1500);
await p.screenshot({ path: out + '/home-new.png' });
await p.fill('#nm', 'Mira');
await p.click('#p-bot'); await p.waitForTimeout(600);
await p.screenshot({ path: out + '/after-bot.png' });
if (await p.locator('#bgo').count()) { await p.click('#bgo'); }
await p.waitForTimeout(2500);
await p.screenshot({ path: out + '/game-start.png' });
await p.click('[data-act="cheat"]'); await p.waitForTimeout(600);
await p.screenshot({ path: out + '/cheat.png' });
await b.close();
