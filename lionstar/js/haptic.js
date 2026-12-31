import './native.js?v=46';
// Vibration für Lionstar. In der App (iPhone/Android) über @capawesome/capacitor-haptics (MIT, mit Core-Haptics-Mustern), im Browser über die Vibration-API
// (Android) bzw. den Schalter-Trick von iOS 18 in Safari. Abschaltbar in den Einstellungen (ls-haptic = '0').
//
// Build 3, Florestans Wunsch „stark aber dezent“: klar spürbare, kurze Impulse (Core Haptics: kurze „transient“-Ereignisse),
// kein langes Brummen. Jede Art ist ein einzelner knackiger Stoß, nur Brüllen, Kralle und Krönung sind kurze Folgen.
//   tap    knackig  Karte antippen, greifen, Knopf (RIGID: hart und kurz, spürbar ohne zu poltern)
//   draw   mittel   Karte ziehen
//   place  satt     Karte ablegen, tauschen, landet auf dem Stapel
//   flip   mittel   Karte aufdecken / anschauen
//   turn   doppelt  du bist am Zug (fest, dann leicht nachfedernd)
//   heavy  stark    Brüllen, Kralle sticht durch (ein einzelner, voller Schlag)
//   success / warning / error   Erfolg, Hinweis, Fehlschlag (Zwilling, Sieg, Krönung)
const P = () => window.Capacitor?.Plugins?.Haptics;
const off = () => { try { return localStorage.getItem('ls-haptic') === '0'; } catch { return false; } };
const IMPACT = { tap: 'RIGID', draw: 'MEDIUM', flip: 'MEDIUM', place: 'HEAVY', swap: 'HEAVY', heavy: 'HEAVY' };
const NOTE = { success: 'SUCCESS', warning: 'WARNING', error: 'ERROR' };
const MS = { tap: 12, draw: 15, flip: 15, place: 28, swap: 30, heavy: 45, success: [18, 70, 30], warning: [30, 60, 30], error: [40, 50, 40, 50, 40] };
let sw = null;
function iosSwitch() { // Safari auf dem iPhone (ab iOS 18): ein unsichtbarer Schalter vibriert beim Umschalten
  try {
    if (!sw) { sw = document.createElement('label'); sw.style.cssText = 'position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none'; sw.innerHTML = '<input type="checkbox" switch>'; document.body.appendChild(sw); }
    sw.click();
  } catch {}
}
// Eigene Muster (Core Haptics auf dem iPhone, Vibrationseffekte auf Android). Ohne playPattern: Ersatzfolge aus einfachen Stößen.
const PAT = {
  // Brüllen: kurzes, leises Anschwellen (0,4 s statt 0,9 s Brummen), dann ein voller Schlag mit kleinem Nachhall
  roar: { events: [{ time: 0, duration: 400, intensity: .55, sharpness: .2 }, { time: 400, intensity: 1, sharpness: .75 }, { time: 520, intensity: .55, sharpness: .45 }],
    parameterCurves: [{ parameter: 'INTENSITY', controlPoints: [{ time: 0, value: .1 }, { time: 380, value: 1 }, { time: 700, value: 1 }] }] },
  // Krallenschlag: drei harte, knackige Spitzen und ein ganz kurzes Reißen
  claw: { events: [{ time: 0, intensity: 1, sharpness: 1 }, { time: 85, intensity: 1, sharpness: .95 }, { time: 170, intensity: 1, sharpness: .9 }, { time: 195, duration: 80, intensity: .45, sharpness: .85 }] },
  // Du bist dran: fester Stoß, kurz darauf ein leichter
  turn: { events: [{ time: 0, intensity: .9, sharpness: .7 }, { time: 95, intensity: .5, sharpness: .5 }] },
  // Krönung: drei steigende Schläge
  crown: { events: [{ time: 0, intensity: .45, sharpness: .4 }, { time: 140, intensity: .7, sharpness: .55 }, { time: 280, intensity: 1, sharpness: .75 }, { time: 300, duration: 220, intensity: .5, sharpness: .3 }] },
};
const PAT_FALLBACK = { turn: [['place', 0], ['tap', 95]], roar: [['tap', 0], ['place', 220], ['heavy', 520], ['place', 700]], claw: [['heavy', 0], ['heavy', 85], ['heavy', 170]], crown: [['tap', 0], ['place', 140], ['heavy', 280]] };
let last = 0;
const noteErr = e => { try { window.__hapErr = String(e?.message || e); } catch {} }; // für hapticCheck(): Fehler nicht mehr still verschlucken
// Prüfung beim Einschalten in den Einstellungen: sagt in der App, ob die Vibration ankommt (Build 5, Florestan spürte nichts)
export async function hapticCheck() {
  const h = P();
  if (!window.Capacitor?.isNativePlatform?.()) return '';
  if (!h) return 'Vibration: Der Baustein fehlt in dieser App-Version.';
  try {
    const a = await h.isAvailable?.();
    if (a && a.available === false) return 'Dieses iPhone meldet keine Vibration.';
    await h.impact({ style: 'HEAVY' });
    return window.__hapErr ? 'Vibration-Fehler: {e}' : 'Vibration ist an. Spürst du nichts? Einstellungen › Töne & Haptik › Systemhaptik einschalten.';
  } catch (e) { noteErr(e); return 'Vibration-Fehler: {e}'; }
}
export function haptic(kind = 'tap') {
  if (PAT[kind]) {
    if (off()) return;
    const h = P();
    if (h?.playPattern) { last = performance.now(); h.playPattern(PAT[kind]).catch(() => hapticSeq(PAT_FALLBACK[kind])); return; }
    return void hapticSeq(PAT_FALLBACK[kind]);
  }
  if (off()) return;
  const now = performance.now();
  if (kind !== 'heavy' && !NOTE[kind] && now - last < 35) return; // nicht zu dicht hintereinander, sonst wirkt es billig
  last = now;
  const h = P();
  if (h) {
    if (NOTE[kind]) h.notification({ type: NOTE[kind] }).catch(noteErr);
    else h.impact({ style: IMPACT[kind] || 'LIGHT' }).catch(noteErr);
    return;
  }
  try { if (navigator.vibrate) { navigator.vibrate(kind === 'turn' ? [25, 90, 12] : MS[kind] ?? 10); return; } } catch {}
  iosSwitch();
}
// Eigenes Muster (Core Haptics) mit Ersatzfolge für Geräte ohne playPattern. Gibt eine Abbruch-Funktion zurück.
export function hapticPat(pattern, fallback = []) {
  if (off()) return () => {};
  const h = P();
  if (h?.playPattern) { last = performance.now(); let stop = false; h.playPattern(pattern).catch(() => { if (!stop) hapticSeq(fallback); }); return () => { stop = true; h.stopPattern?.().catch?.(() => {}); }; }
  return hapticSeq(fallback);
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
