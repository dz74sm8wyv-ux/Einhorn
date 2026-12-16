// Klangprofil von Lionstar: alle Klänge werden einmal beim Start in Puffer gerechnet (OfflineAudioContext)
// und dann nur noch abgespielt – das kostet beim Spielen fast nichts und klingt immer gleich gut.
// Kein Download nötig, alles selbst erzeugt.

let ac = null, master = null, rev = null, bufs = null, building = null;
const SR = 44100;

// ---------- Hilfen ----------
function noiseBuf(c, sec, color = 'white') {
  const n = Math.ceil(c.sampleRate * sec), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (color === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return b;
}
// Hall: exponentiell abklingendes Rauschen, leicht gefiltert (wirkt wie ein warmer Raum)
function impulse(c, sec = 1.6, decay = 3.2) {
  const n = Math.ceil(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * .6 + (Math.random() * 2 - 1) * .4; d[i] = lp * Math.pow(1 - i / n, decay); } }
  return b;
}
function env(g, t, a, peak, d, end = .0001) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + d); }
function osc(c, out, type, f, t, a, peak, d, f2 = null) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  env(g, t, a, peak, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05);
}
function nz(c, out, t, dur, { type = 'bandpass', f = 2000, f2 = null, q = 1, peak = .3, a = .002, color = 'white' } = {}) {
  const s = c.createBufferSource(); s.buffer = noiseBuf(c, dur + .05, color);
  const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  const g = c.createGain(); env(g, t, a, peak, dur - a); s.connect(fl); fl.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .05);
}
// Glocke mit unharmonischen Obertönen (gläsern, „satisfying“)
function bell(c, out, f, t, peak = .2, d = 1.4) { [[1, 1], [2.76, .4], [5.4, .18], [8.9, .06]].forEach(([m, v]) => osc(c, out, 'sine', f * m, t, .004, peak * v, d / Math.sqrt(m))); }
// Marimba: Grundton + Oberton, weicher Holzschlag
function marimba(c, out, f, t, peak = .25) { osc(c, out, 'sine', f, t, .003, peak, .55); osc(c, out, 'sine', f * 4, t, .002, peak * .25, .08); nz(c, out, t, .02, { f: f * 6, q: 2, peak: peak * .15 }); }

// ---------- Echter klingendes Löwengebrüll ----------
// Stimmlippen-Impulse mit schwankender Tonhöhe (ca. 180 → 70 Hz), Rauheit, Formanten des Rachens, Atemrauschen, danach zwei kurze Grunzer.
function roarSamples(sr) {
  const parts = [{ t0: 0, dur: 1.9, f0: [150, 210, 160, 95, 72], amp: 1 }, { t0: 2.15, dur: .42, f0: [110, 120, 80], amp: .55 }, { t0: 2.7, dur: .38, f0: [100, 110, 74], amp: .42 }];
  const total = 3.3, n = Math.ceil(sr * total), d = new Float32Array(n);
  for (const P of parts) {
    let ph = 0, jit = 0;
    const s0 = Math.floor(P.t0 * sr), len = Math.floor(P.dur * sr);
    for (let i = 0; i < len; i++) {
      const k = i / len, seg = k * (P.f0.length - 1), j = Math.min(P.f0.length - 2, Math.floor(seg)), fr = seg - j;
      jit = jit * .995 + (Math.random() - .5) * .9; // langsames Zittern der Tonhöhe
      const f = (P.f0[j] * (1 - fr) + P.f0[j + 1] * fr) * (1 + jit * .03);
      ph += f / sr; if (ph >= 1) ph -= 1;
      // Impulsform: steile Flanke, rauer Abfall (wie ein Sägezahn mit Knurren)
      const pulse = Math.pow(1 - ph, 3) * 2 - .5;
      const sub = Math.sin(2 * Math.PI * ph * .5) * .35; // Unterton für Wucht
      const rough = 1 + .45 * Math.sin(2 * Math.PI * i / sr * (28 + 6 * Math.sin(i / sr * 9))); // Rauheit (Amplitudenzittern)
      const breath = (Math.random() * 2 - 1) * (.05 + .08 * k);
      // Hüllkurve: anschwellen, halten, auslaufen
      const e = Math.min(1, k / .12) * Math.pow(Math.max(0, 1 - Math.max(0, k - .55) / .45), 1.6);
      d[s0 + i] += ((pulse + sub) * rough + breath) * e * P.amp;
    }
  }
  return d;
}

async function build() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return {};
  const render = async (sec, fn, stereo = 2) => { const c = new OAC(stereo, Math.ceil(SR * sec), SR); const out = c.createGain(); out.connect(c.destination); await fn(c, out); return c.startRendering(); };
  const B = {};
  // Karte umdrehen: knackiger Papier-Schnapp + kleiner Körper
  B.flip = await render(.25, (c, o) => { nz(c, o, 0, .06, { f: 3800, q: .9, peak: .5 }); nz(c, o, .012, .09, { type: 'highpass', f: 1800, peak: .18 }); osc(c, o, 'sine', 420, 0, .002, .12, .07, 260); });
  // Ziehen: Wisch über den Filz
  B.draw = await render(.35, (c, o) => { nz(c, o, 0, .26, { f: 700, f2: 3200, q: 1.4, peak: .8, a: .06 }); osc(c, o, 'sine', 660, .2, .004, .05, .12); });
  // Ablegen: sattes Holz-„Tock“ mit kurzem Nachklang
  B.place = await render(.45, (c, o) => { osc(c, o, 'sine', 190, 0, .002, .55, .22, 120); osc(c, o, 'triangle', 380, 0, .002, .12, .06); nz(c, o, 0, .035, { f: 1400, q: 1.2, peak: .35 }); });
  // Du bist dran: zwei warme Marimba-Töne
  B.turn = await render(1, (c, o) => { marimba(c, o, 523.3, 0, .26); marimba(c, o, 784, .13, .22); });
  // Zauber/Aktion: glitzernder Aufstieg
  B.magic = await render(1.8, (c, o) => { [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(c, o, f, i * .07, .09, 1.1)); nz(c, o, 0, .6, { type: 'highpass', f: 6000, peak: .05, a: .2 }); });
  // Stern / Abzeichen: gläsernes „Ding“
  B.star = await render(2, (c, o) => { bell(c, o, 1318.5, 0, .2, 1.6); bell(c, o, 1975.5, .09, .12, 1.4); });
  // Zählen bei der Wertung: weiches Zupfen
  B.tick = await render(.2, (c, o) => { osc(c, o, 'sine', 1400, 0, .002, .1, .06); osc(c, o, 'sine', 2800, 0, .001, .03, .03); });
  // Sieg: Akkord blüht auf, Glocken darüber
  B.win = await render(3.2, (c, o) => { [261.6, 329.6, 392, 523.3].forEach((f, i) => { osc(c, o, 'triangle', f, i * .06, .08, .09, 2.2); osc(c, o, 'sine', f * 2, i * .06, .05, .04, 1.6); }); [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(c, o, f, .35 + i * .12, .08, 1.5)); });
  // Löwengebrüll
  B.roar = await render(3.6, (c, o) => {
    const raw = roarSamples(SR), buf = c.createBuffer(1, raw.length, SR); buf.copyToChannel(raw, 0);
    const s = c.createBufferSource(); s.buffer = buf;
    const sat = c.createWaveShaper(); const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 2.2); } sat.curve = curve;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 45;
    const mix = c.createGain(); mix.gain.value = .5;
    // Formanten des Rachens (offenes „Aaahhrr“)
    for (const [f, q, g] of [[320, 3, 1], [780, 4, .7], [1650, 6, .35], [2700, 8, .15]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const gg = c.createGain(); gg.gain.value = g; s.connect(b); b.connect(gg); gg.connect(sat); }
    const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 380; const lg = c.createGain(); lg.gain.value = .8; s.connect(low); low.connect(lg); lg.connect(sat);
    sat.connect(hp); hp.connect(mix);
    const cv = c.createConvolver(); cv.buffer = impulse(c, 1.8, 2.6); const wet = c.createGain(); wet.gain.value = .32;
    mix.connect(o); mix.connect(cv); cv.connect(wet); wet.connect(o);
    s.start(0);
  });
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
export function play(name, vol = 1) {
  const c = ctx(); if (!c || !bufs || !bufs[name]) return;
  const go = () => {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = bufs[name]; g.gain.value = vol;
    s.connect(g); g.connect(master); if (name !== 'roar') g.connect(rev); s.start(); idle();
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
