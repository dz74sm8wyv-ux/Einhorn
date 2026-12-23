// Vibration für Lionstar. In der App (iPhone/Android) über @capacitor/haptics, im Browser über die Vibration-API
// (Android) bzw. den Schalter-Trick von iOS 18 in Safari. Abschaltbar in den Einstellungen (ls-haptic = '0').
//
// Stärken bewusst sparsam und hochwertig:
//   tap    leicht   Karte antippen, greifen, Knopf
//   draw   leicht   Karte ziehen
//   place  mittel   Karte ablegen, tauschen, landet auf dem Stapel
//   flip   leicht   Karte aufdecken / anschauen
//   turn   doppelt  du bist am Zug
//   heavy  stark    Brüllen, Kralle sticht durch
//   success / warning / error   Erfolg, Hinweis, Fehlschlag (Zwilling, Sieg, Krönung)
const P = () => window.Capacitor?.Plugins?.Haptics;
const off = () => { try { return localStorage.getItem('ls-haptic') === '0'; } catch { return false; } };
const IMPACT = { tap: 'LIGHT', draw: 'LIGHT', flip: 'LIGHT', place: 'MEDIUM', swap: 'MEDIUM', heavy: 'HEAVY' };
const NOTE = { success: 'SUCCESS', warning: 'WARNING', error: 'ERROR' };
const MS = { tap: 8, draw: 10, flip: 12, place: 22, swap: 26, heavy: 45, success: [18, 70, 30], warning: [30, 60, 30], error: [40, 50, 40, 50, 40] };
let sw = null;
function iosSwitch() { // Safari auf dem iPhone (ab iOS 18): ein unsichtbarer Schalter vibriert beim Umschalten
  try {
    if (!sw) { sw = document.createElement('label'); sw.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none'; sw.innerHTML = '<input type="checkbox" switch>'; document.body.appendChild(sw); }
    sw.click();
  } catch {}
}
let last = 0;
export function haptic(kind = 'tap') {
  if (off()) return;
  const now = performance.now();
  if (kind !== 'heavy' && !NOTE[kind] && now - last < 35) return; // nicht zu dicht hintereinander, sonst wirkt es billig
  last = now;
  const h = P();
  if (h) {
    if (NOTE[kind]) h.notification({ type: NOTE[kind] }).catch(() => {});
    else if (kind === 'turn') { h.impact({ style: 'MEDIUM' }).catch(() => {}); setTimeout(() => h.impact({ style: 'LIGHT' }).catch(() => {}), 110); }
    else h.impact({ style: IMPACT[kind] || 'LIGHT' }).catch(() => {});
    return;
  }
  try { if (navigator.vibrate) { navigator.vibrate(kind === 'turn' ? [25, 90, 12] : MS[kind] ?? 10); return; } } catch {}
  iosSwitch();
}
// Abfolge: [[art, nach ms], …], z. B. [['heavy', 0], ['tap', 80], ['tap', 160]]. Gibt eine Abbruch-Funktion zurück.
export function hapticSeq(list) {
  const ids = list.map(([k, t]) => setTimeout(() => { last = 0; haptic(k); }, t));
  return () => ids.forEach(clearTimeout);
}
// Alte Schnittstelle (Millisekunden oder Muster) auf die neuen Arten abbilden
export function buzz(ms = 40) {
  if (Array.isArray(ms)) return ms.length >= 5 ? haptic('success') : haptic('turn');
  haptic(ms >= 60 ? 'heavy' : ms >= 25 ? 'place' : 'tap');
}
