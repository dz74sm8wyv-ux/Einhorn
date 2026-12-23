// Prüft den Plus-Kauf mit einem nachgebauten Store (wie in der App über Capacitor): kaufen, wiederherstellen, Erstattung.
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/';
const b = await chromium.launch(); const errs = []; let fail = 0;
const ok = (n, c) => { console.log((c ? '✅ ' : '❌ ') + n); if (!c) fail++; };
async function page(owned, platform = 'ios') {
  const c = await b.newContext({ viewport: { width: 420, height: 860 } });
  await c.addInitScript(([owned, platform]) => {
    sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-lang', 'de'); localStorage.setItem('ls-name', 'Testlöwe');
    const st = window.__store = { owned, bought: 0, restored: 0 };
    const tx = () => ({ productIdentifier: 'de.goldenclawgames.lionstar.plus', transactionId: 't1', purchaseState: '1' });
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => platform, Plugins: { NativePurchases: {
      getProducts: async () => ({ products: [{ identifier: 'de.goldenclawgames.lionstar.plus', priceString: '0,99 €' }] }),
      getPurchases: async () => ({ purchases: st.owned ? [tx()] : [] }),
      purchaseProduct: async () => { st.bought++; st.owned = true; return tx(); },
      restorePurchases: async () => { st.restored++; },
    } } };
  }, [owned, platform]);
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/js/store.js*', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('SELL = false', 'SELL = true') }); });
  await p.route('**/js/plus.js*', async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('FREE_ALL = true', 'FREE_ALL = false') }); });
  await p.goto(URL); await p.waitForTimeout(1500); return p;
}
// 1. Nicht gekauft: Kaufknopf mit Preis aus dem Store, Kauf schaltet Plus frei
let p = await page(false);
await p.evaluate(() => document.querySelector('[data-plus]') || document.querySelector('.htop button:last-child')?.click());
await p.evaluate(async () => { const m = await import('./js/app.js?v=42').catch(() => null); });
await p.click('.htop .gear, #settings, [aria-label="Einstellungen"]').catch(() => {});
await p.waitForTimeout(400);
if (!(await p.$('[data-plus]'))) { await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /Einstellungen|⚙️/.test(x.textContent))?.click()); await p.waitForTimeout(400); }
await p.click('[data-plus]'); await p.waitForTimeout(800);
const btn = await p.textContent('#pxbuy').catch(() => '');
ok('Kaufknopf mit Store-Preis: ' + btn.trim(), /0,99/.test(btn));
await p.click('#pxbuy'); await p.waitForTimeout(800);
ok('Kauf schaltet Plus frei', await p.evaluate(() => localStorage.getItem('ls-plus') === '1' && localStorage.getItem('ls-plus-bought') === '1' && window.__store.bought === 1));
ok('Plus-Seite zeigt „aktiv“ ohne Vorschau-Hinweis', /Plus ist aktiv/.test(await p.textContent('.pon')) && !/Vorschau/.test(await p.textContent('.pon')));
await p.context().close();
// 2. Neues Gerät, früher gekauft: Plus kommt beim Start von selbst zurück
p = await page(true);
ok('Neuinstallation: Plus automatisch wiederhergestellt', await p.evaluate(() => localStorage.getItem('ls-plus') === '1'));
await p.context().close();
// 3. Erstattet: Plus wird beim Start entfernt, Vorschau-Trick ist in der App aus
p = await page(false);
await p.evaluate(() => { localStorage.setItem('ls-plus', '1'); localStorage.setItem('ls-plus-bought', '1'); });
await p.reload(); await p.waitForTimeout(1500);
ok('Erstattung: Plus entfernt', await p.evaluate(() => localStorage.getItem('ls-plus') !== '1'));
await p.context().close();
// 4. Android: ausstehende Zahlung zählt nicht
p = await page(false, 'android');
await p.evaluate(() => { window.Capacitor.Plugins.NativePurchases.getPurchases = async () => ({ purchases: [{ productIdentifier: 'de.goldenclawgames.lionstar.plus', purchaseState: '0' }] }); });
await p.reload(); await p.waitForTimeout(1500);
ok('Android: ausstehende Zahlung schaltet Plus nicht frei', await p.evaluate(() => localStorage.getItem('ls-plus') !== '1'));
await p.context().close();
ok('Keine Fehler im Browser' + (errs.length ? ': ' + errs.join(' | ') : ''), !errs.length);
await b.close(); process.exit(fail ? 1 : 0);
