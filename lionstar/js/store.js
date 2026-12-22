// Zurzeit NICHT im App-Build: Das Plugin ist aus app/package.json entfernt (Lionstar ist kostenlos). Zum Verkaufen wieder hinzufügen,
// SELL=true setzen und die Lizenz in js/legal.js (LIBS) wieder eintragen.
// Lionstar Plus als echter Kauf in der Store-App (Apple StoreKit 2 / Google Play Billing über @capgo/native-purchases).
// In der Web-Version gibt es keinen Kauf: dort zeigt die Plus-Seite nur, was drin ist.
// Produkt in App Store Connect und Google Play Console: Typ „Nicht-Verbrauchsartikel“ / „Einmalkauf“, ID wie PLUS_ID.
import { setPlus } from './plus.js?v=35';

export const PLUS_ID = 'de.goldenclawgames.lionstar.plus';
// Version 1.0 erscheint ohne Kauf (Entscheidung 18.12.2026). Für 1.1 auf true setzen, sobald das Produkt in beiden Stores angelegt ist.
export const SELL = false;
const NP = () => SELL && window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases : null;
export const canBuy = () => !!NP();
const ANDROID = () => window.Capacitor?.getPlatform?.() === 'android';
const owned = list => (list || []).some(t => t.productIdentifier === PLUS_ID && (!ANDROID() || t.purchaseState === '1'));
const grant = () => { localStorage.setItem('ls-plus-bought', '1'); setPlus(true); };

let price = null;
// Preis aus dem Store (z. B. „0,99 €“ in der Startphase, danach „1,99 €“); null, solange unbekannt
export async function plusPrice() {
  if (price || !NP()) return price;
  try { const { products } = await NP().getProducts({ productIdentifiers: [PLUS_ID], productType: 'inapp' }); price = products?.[0]?.priceString || null; } catch {}
  return price;
}

// Beim Start: Kauf mit dem Store abgleichen (auch nach Neuinstallation oder auf einem neuen Gerät; Erstattungen nehmen Plus wieder weg)
export async function syncPurchase() {
  if (!NP()) return null;
  try {
    const { purchases } = await NP().getPurchases({ productType: 'inapp' });
    if (owned(purchases)) { grant(); return true; }
    localStorage.removeItem('ls-plus-bought'); setPlus(false); return false;
  } catch { return null; } // offline: alten Stand behalten
}

// Kaufen. Ergebnis: 'ok' | 'cancel' | 'pending' | 'error'
export async function buyPlus() {
  if (!NP()) return 'error';
  try {
    const t = await NP().purchaseProduct({ productIdentifier: PLUS_ID, productType: 'inapp', quantity: 1 });
    if (ANDROID() && t?.purchaseState === '0') return 'pending';
    grant(); return 'ok';
  } catch (e) {
    const c = String(e?.code || e?.message || e);
    if (/cancel/i.test(c)) return 'cancel';
    if (/PENDING/i.test(c)) return 'pending';
    return 'error';
  }
}

// „Käufe wiederherstellen“ (Apple-Richtlinie 3.1.1). Ergebnis: true = Plus gefunden
export async function restorePlus() {
  if (!NP()) return false;
  try { await NP().restorePurchases(); } catch {}
  return !!(await syncPurchase());
}
