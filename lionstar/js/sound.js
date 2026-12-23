// Klangprofil von Lionstar: alle Klänge werden einmal beim Start in Puffer gerechnet (OfflineAudioContext)
// und dann nur noch abgespielt – das kostet beim Spielen fast nichts und klingt immer gleich gut.
// Alles selbst erzeugt (Rezepte in soundkit.js) – bis auf das Brüllen: das ist ein echter Löwe
// (sounds/roar.mp3, Freesound 69570 von Bidone, CC0). Lädt die Datei nicht, bleibt das erzeugte Brüllen.

import { PICKS } from './soundkit.js?v=38';

let ac = null, master = null, rev = null, bufs = null, building = null;
const SR = 44100;

// Hall: exponentiell abklingendes Rauschen, leicht gefiltert (wirkt wie ein warmer Raum)
function impulse(c, sec = 1.6, decay = 3.2) {
  const n = Math.ceil(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * .6 + (Math.random() * 2 - 1) * .4; d[i] = lp * Math.pow(1 - i / n, decay); } }
  return b;
}
// Länge je Klang (Sekunden) und Lautstärke-Ausgleich wie auf der Auswahlseite, damit es klingt wie dort gehört
const LEN = { flip: .35, draw: .9, place: .8, turn: 1.4, magic: 1.3, star: 1, tick: .3, win: 1.9, roar: 3.8, stretch: .7, pierce: .5, tear: .9, open: .7, crown: 2.5 };
// Wie stark häufige Klänge in der Tonhöhe schwanken dürfen (Anteil, ± die Hälfte)
const VARY = { flip: .08, place: .06, draw: .05, tick: .08, pierce: .06, tear: .05 };
const BOOST = { tick: 2.2, star: 1.6, magic: 1.6, flip: 1.6, draw: 1.4, roar: .9, tear: 1.3, open: 1.2 };

async function build() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return {};
  const B = {};
  for (const [k, recipe] of Object.entries(PICKS)) {
    const c = new OAC(2, Math.ceil(SR * LEN[k]), SR), out = c.createGain();
    out.gain.value = (BOOST[k] || 1) * 2; out.connect(c.destination);
    recipe(c, out, .005);
    const buf = await c.startRendering(), ch = [0, 1].map(i => buf.getChannelData(i)); // Stereo, damit Klänge wandern können
    let peak = 0; for (const d of ch) for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    if (peak > .95) for (const d of ch) for (let i = 0; i < d.length; i++) d[i] *= .95 / peak; // nie übersteuern
    B[k] = buf;
  }
  // Echtes Löwengebrüll statt Synthesizer. In der iPhone-App (WebKit) kann fetch() auf lokale Dateien oder das Dekodieren
  // im Offline-Kontext scheitern, dann kam das metallische Ersatz-Brüllen. Deshalb mehrere Wege nacheinander.
  const load = async () => {
    try { const r = await fetch('sounds/roar.mp3'); if (r.ok) { const d = await r.arrayBuffer(); if (d.byteLength > 1000) return d; } } catch {}
    return new Promise(ok => { try { const x = new XMLHttpRequest(); x.open('GET', 'sounds/roar.mp3'); x.responseType = 'arraybuffer'; x.onload = () => ok(x.response?.byteLength > 1000 ? x.response : null); x.onerror = () => ok(null); x.send(); } catch { ok(null); } });
  };
  const decode = (c, data) => new Promise((ok, no) => { const p = c.decodeAudioData(data, ok, no); if (p && p.then) p.then(ok, no); });
  const data = await load();
  window.__roarSrc = data ? 'geladen' : 'nicht geladen';
  if (data) {
    try { B.roar = await decode(new OAC(2, SR, SR), data.slice(0)); window.__roarSrc = 'Aufnahme'; }
    catch { try { const C = window.AudioContext || window.webkitAudioContext, c = new C(); B.roar = await decode(c, data.slice(0)); c.close?.(); window.__roarSrc = 'Aufnahme (2)'; } catch { window.__roarSrc = 'Ersatz'; } }
  }
  return B;
}

function ctx() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ac = new C(); master = ac.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 3;
    const vol = ac.createGain(); vol.gain.value = .8; master.connect(vol); vol.connect(ac.destination);
    rev = ac.createConvolver(); rev.buffer = impulse(ac, 1.4, 3.4); const rg = ac.createGain(); rg.gain.value = .18; rev.connect(rg); rg.connect(master);
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  if (!building) building = build().then(b => { bufs = b; }).catch(() => { bufs = {}; });
  return ac;
}
export function unlock() { return ctx(); }
// Akku: ohne Musik schläft der Audio-Kontext nach 15 s Stille, beim nächsten Klang wacht er sofort auf
let idleT = null, hold = false;
export function keepAlive(on) { hold = on; if (on) { clearTimeout(idleT); ac?.resume().catch(() => {}); } else idle(); }
function idle() { clearTimeout(idleT); if (!hold) idleT = setTimeout(() => { if (!hold && ac?.state === 'running') ac.suspend().catch(() => {}); }, 15000); }
export function play(name, vol = 1, rate = 1, echo = false) {
  const c = ctx(); if (!c || !bufs || !bufs[name]) return;
  const go = () => {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = bufs[name]; g.gain.value = vol * (VARY[name] ? 1 - Math.random() * .12 : 1);
    s.playbackRate.value = rate * (VARY[name] ? 1 + (Math.random() - .5) * VARY[name] : 1); // kleine Abweichungen: häufige Klänge nutzen sich nicht ab
    s.connect(g); g.connect(master); if (name !== 'roar') g.connect(rev); s.start();
    if (echo) for (const [d, v] of [[.32, .45], [.66, .22]]) { const e = c.createBufferSource(), eg = c.createGain(); e.buffer = bufs[name]; e.playbackRate.value = rate; eg.gain.value = vol * v; e.connect(eg); eg.connect(master); eg.connect(rev); e.start(c.currentTime + d); }
    idle();
  };
  if (c.state === 'running') go(); else if (c.state === 'suspended') c.resume().then(() => c.state === 'running' && go()).catch(() => {});
}
export function suspend(h) { if (!ac) return; if (h) ac.suspend().catch(() => {}); else { ac.resume().catch(() => {}); idle(); } }
export const audioCtx = () => ctx();
export const masterNode = () => { ctx(); return master; };
export const reverbNode = () => { ctx(); return rev; };
// für Tests: fertige Puffer
export const ready = () => (ctx(), building);
export const buffers = () => bufs;
