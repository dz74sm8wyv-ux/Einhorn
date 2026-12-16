// Lionstar-Klänge (Auswahl vom 16.12.2026 aus je 10 Vorschlägen der Klang-Auswahlseite).
// Jedes Rezept malt seinen Klang in einen (Offline-)AudioContext: r(c, out, t) → Länge in Sekunden.
const NB = new WeakMap();
function noiseBuf(c) { let b = NB.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p = .97 * p + .03 * w; d[i] = w * .6 + p * 2.2; } NB.set(c, b); } return b; }
function env(c, t, a, h, d, peak = 1, curve = 'exp') { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + h); if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + d); else g.gain.linearRampToValueAtTime(0, t + a + h + d); return g; }
function noise(c, t, dur) { const s = c.createBufferSource(); s.buffer = noiseBuf(c); s.start(t, Math.random() * .8, dur + .05); return s; }
function filt(c, type, f, q = .7) { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }
function chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; }
function osc(c, type, f, t, dur) { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + .05); return o; }
function burst(c, out, t, { dur = .04, type = 'bandpass', f = 3000, q = 1, gain = .6, a = .002, sweep = null } = {}) {
  const n = noise(c, t, dur), fl = filt(c, type, f, q), g = env(c, t, a, 0, dur, gain);
  if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  chain(n, fl, g, out); return dur;
}
function tone(c, out, t, f, { dur = .4, type = 'sine', gain = .3, a = .004, f2 = null, glide = .05, lp = null } = {}) {
  const o = osc(c, type, f, t, dur + a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + glide);
  const g = env(c, t, a, 0, dur, gain); if (lp) chain(o, filt(c, 'lowpass', lp), g, out); else chain(o, g, out); return dur;
}
// Glocke / Kristall über FM (Modulator im krummen Verhältnis klingt metallisch)
function bell(c, out, t, f, { dur = 1.4, gain = .22, ratio = 3.5, index = 2.2, a = .002 } = {}) {
  const car = osc(c, 'sine', f, t, dur), mod = osc(c, 'sine', f * ratio, t, dur), mg = c.createGain();
  mg.gain.setValueAtTime(f * index, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + dur);
  mod.connect(mg); mg.connect(car.frequency);
  chain(car, env(c, t, a, 0, dur, gain), out); return dur;
}
// Marimba/Kalimba: Grundton + schnell verklingender Oberton
function mallet(c, out, t, f, { dur = .6, gain = .3, over = 4, overGain = .25, type = 'sine' } = {}) {
  tone(c, out, t, f, { dur, gain, type }); tone(c, out, t, f * over, { dur: dur * .18, gain: gain * overGain });
  burst(c, out, t, { dur: .012, f: f * 6, q: 2, gain: gain * .5 }); return dur;
}
function pluck(c, out, t, f, { dur = 1.2, gain = .25, bright = 4000 } = {}) { // Harfe/Gitarre: Sägezahn durch zuklappenden Tiefpass
  const o = osc(c, 'sawtooth', f, t, dur), fl = filt(c, 'lowpass', bright, 1.5); fl.frequency.setValueAtTime(bright, t); fl.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur * .6);
  chain(o, fl, env(c, t, .003, 0, dur, gain), out); return dur;
}
function pad(c, out, t, freqs, { dur = 1.6, gain = .08, a = .25, lp = 2200 } = {}) {
  const fl = filt(c, 'lowpass', lp, .5), g = env(c, t, a, dur * .3, dur * .7, gain, 'lin'); chain(fl, g, out);
  for (const f of freqs) for (const det of [-6, 6]) { const o = osc(c, 'sawtooth', f, t, dur + a); o.detune.value = det; o.connect(fl); }
  return dur + a;
}
// Löwe: Stimmlippen-Pulse (f0-Verlauf) durch Rachen-Formanten, Rauheit, Atem; Parameter je Variante
function lion(c, out, t, { dur = 1.9, f0 = [150, 210, 70], form = [320, 780, 1650, 2700], rough = .35, breath = .12, gain = .55, grunts = 0, drive = 2.5, lp = 2600 } = {}) {
  const sr = c.sampleRate, n = Math.floor(sr * dur), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, f = x < .25 ? f0[0] + (f0[1] - f0[0]) * (x / .25) : f0[1] + (f0[2] - f0[1]) * ((x - .25) / .75) ** .8;
    const jit = 1 + (Math.random() - .5) * rough * .25 + Math.sin(i / sr * 2 * Math.PI * 23) * rough * .06;
    ph += f * jit / sr; if (ph >= 1) ph -= 1;
    const pulse = ph < .35 ? Math.sin(ph / .35 * Math.PI) ** 2 : 0; // geschlossene Phase = Stille, wie echte Stimmlippen
    const am = x < .08 ? x / .08 : x > .7 ? Math.max(0, 1 - (x - .7) / .3) ** 1.6 : 1;
    d[i] = (pulse - .3 + (Math.random() - .5) * breath) * am;
  }
  const s = c.createBufferSource(); s.buffer = b; s.start(t);
  const sh = c.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const v = i / 511.5 - 1; curve[i] = Math.tanh(v * drive) / Math.tanh(drive); } sh.curve = curve;
  const mix = c.createGain(); mix.gain.value = 1;
  form.forEach((ff, k) => { const bp = filt(c, 'bandpass', ff, [5, 6, 7, 8][k] || 7); const g = c.createGain(); g.gain.value = [1, .7, .35, .18][k] ?? .1; s.connect(bp); bp.connect(g); g.connect(mix); });
  const low = filt(c, 'lowpass', 400, .7); const lg = c.createGain(); lg.gain.value = .5; s.connect(low); low.connect(lg); lg.connect(mix);
  chain(mix, sh, filt(c, 'lowpass', lp, .5), env(c, t, .04, dur * .5, dur * .5, gain, 'lin'), out);
  for (let k = 0; k < grunts; k++) lionGrunt(c, out, t + dur + .15 + k * .55, gain * .7);
  return dur + grunts * .55;
}
function lionGrunt(c, out, t, gain) {
  const o = osc(c, 'sawtooth', 95, t, .4); o.frequency.exponentialRampToValueAtTime(60, t + .35);
  const n = noise(c, t, .4), ng = c.createGain(); ng.gain.value = .3; n.connect(ng);
  const bp = filt(c, 'bandpass', 420, 2), lp = filt(c, 'lowpass', 1200); o.connect(bp); ng.connect(bp);
  chain(bp, lp, env(c, t, .03, .1, .28, gain), out);
}
const C5 = 523.25, E5 = 659.25, G5 = 783.99, A5 = 880, D5 = 587.33, C6 = 1046.5, E6 = 1318.5, G4 = 392, C4 = 261.63, A4 = 440, B4 = 493.88, F5 = 698.46;
const seq = (c, out, t, notes, gap, fn) => { notes.forEach((f, i) => fn(c, out, t + i * gap, f)); return notes.length * gap + 1; };

export const PICKS = {
  // Bubble-Pop: rundes, verspieltes Plopp
  flip: (c, o, t) => tone(c, o, t, 950, { dur: .07, gain: .35, f2: 320, glide: .05 }),
  // Kristallzug: Gleiten mit hellem Nachklang
  draw: (c, o, t) => { burst(c, o, t, { dur: .12, f: 1500, gain: .4, a: .03, sweep: 3800 }); return bell(c, o, t + .1, 1568, { dur: .5, gain: .05, index: 1.5 }); },
  // Marimba tief: warmer Holzton
  place: (c, o, t) => mallet(c, o, t, 220, { dur: .4, gain: .35, over: 3.9 }),
  // Kalimba: Daumenklavier, drei Töne
  turn: (c, o, t) => seq(c, o, t, [C5, E5, G5], .1, (c2, o2, t2, f) => mallet(c2, o2, t2, f, { dur: .7, gain: .22, over: 5.4, overGain: .4 })),
  // Feenstaub: zufälliges Funkeln
  magic: (c, o, t) => { for (let i = 0; i < 9; i++) bell(c, o, t + Math.random() * .5, 2000 + Math.random() * 3000, { dur: .4, gain: .025, index: 1 }); return 1; },
  // Twinkle: flirrendes Glitzern
  star: (c, o, t) => { for (let i = 0; i < 6; i++) tone(c, o, t + i * .06, i % 2 ? 2637 : 3136, { dur: .12, gain: .05 }); return .6; },
  // Glasklick: leises Klirren
  tick: (c, o, t) => tone(c, o, t, 4186, { dur: .06, gain: .05 }),
  // Kalimba-Freude: hüpfende Melodie
  win: (c, o, t) => seq(c, o, t, [C5, E5, D5, G5, E5, C6], .09, (c2, o2, t2, f) => mallet(c2, o2, t2, f, { dur: .6, gain: .18, over: 5.4, overGain: .4 })),
  // Fern in der Savanne: weiter weg, mit Weite
  roar: (c, o, t) => lion(c, o, t, { dur: 2.2, gain: .35, lp: 1400, breath: .2 }),
};
