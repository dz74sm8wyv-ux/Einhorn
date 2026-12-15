// Versionsprüfung: ein Mitspieler mit veralteter App wird zum Neuladen aufgefordert und kann danach normal mitspielen
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const mk = async () => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); return [ctx, p]; };
const [, h] = await mk(); const [gctx, g] = await mk();
// Gast bekommt eine „alte“ App: net.js mit anderer Versionskennung
const old = async route => { const r = await route.fetch(); const body = (await r.text()).replace("./net.js?v=", "./net.js?old=1&v=old"); await route.fulfill({ response: r, body }); };
await gctx.route(/\/js\/app\.js/, old);
await h.goto(URL); await h.fill('#nm', 'Anna'); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''));
const code = await h.textContent('.code');
await g.goto(URL + '?r=' + code); await g.fill('#nm', 'Ben'); await g.click('#join');
await g.waitForSelector('.mbox h2:has-text("Neue Version")', { timeout: 20000 });
if ((await h.$$('.plist li')).length !== 1) throw new Error('veralteter Gast wurde in den Raum gelassen');
console.log('Veralteter Gast wird zum Neuladen aufgefordert OK');
await gctx.unroute(/\/js\/app\.js/);
await Promise.all([g.waitForEvent('load', { timeout: 15000 }), g.click('#mok')]);
await g.waitForSelector('#join'); await g.fill('#nm', 'Ben'); await g.click('#join');
await h.waitForFunction(() => document.querySelectorAll('.plist li').length === 2, null, { timeout: 20000 });
console.log('Nach Neuladen beigetreten OK');
await browser.close();
