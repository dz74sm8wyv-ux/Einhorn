// Lionstar-Klangbaukasten: Helfer und die gewählten Rezepte (Auswahl Runde 2, 16.12.2026).
// Jedes Rezept r(c, out, t) malt einen Klang in einen AudioContext und gibt die Länge in Sekunden zurück.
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

// ---- Runde 2: feinere Bausteine ----
const pan = (c, out, p) => { if (!c.createStereoPanner) return out; const n = c.createStereoPanner(); n.pan.value = p; n.connect(out); return n; };
// kleiner Raum (kurzer Hall) als Effekt-Send
function room(c, out, { sec = .9, decay = 3, wet = .25 } = {}) {
  const n = Math.ceil(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * .55 + (Math.random() * 2 - 1) * .45; d[i] = lp * (1 - i / n) ** decay; } }
  const cv = c.createConvolver(); cv.buffer = b; const g = c.createGain(); g.gain.value = wet; const dry = c.createGain();
  dry.connect(out); dry.connect(cv); cv.connect(g); g.connect(out); return dry;
}
// echte Marimba-Teiltöne (1 : 3,9 : 9,2), weicher Schlegel
function marimba2(c, out, t, f, { dur = .7, gain = .3, soft = 1 } = {}) {
  tone(c, out, t, f, { dur, gain, a: .003 });
  tone(c, out, t, f * 3.93, { dur: dur * .22, gain: gain * .22 * soft });
  tone(c, out, t, f * 9.2, { dur: dur * .06, gain: gain * .08 * soft });
  burst(c, out, t, { dur: .01, type: 'lowpass', f: f * 3, gain: gain * .5 }); return dur;
}
// Kalimba: Zinke mit Obertönen 1 : 5,9 : 13 und Holzkörper
function kalimba(c, out, t, f, { dur = .9, gain = .22, body = .25 } = {}) {
  tone(c, out, t, f, { dur, gain, a: .002 }); tone(c, out, t, f * 2.01, { dur: dur * .35, gain: gain * .12 });
  tone(c, out, t, f * 5.9, { dur: dur * .12, gain: gain * .3 }); tone(c, out, t, f * 13, { dur: .04, gain: gain * .12 });
  tone(c, out, t, f / 2, { dur: dur * .5, gain: gain * body, lp: 600 });
  burst(c, out, t, { dur: .008, f: 2500, q: 1.5, gain: gain * .6 }); return dur;
}
// Celesta / Spieluhr: helle Glocke mit leicht verstimmtem Partner (Schweben)
function celesta(c, out, t, f, { dur = 1.1, gain = .1 } = {}) {
  bell(c, out, t, f, { dur, gain, ratio: 4.0, index: .9 }); bell(c, out, t, f * 1.003, { dur: dur * .8, gain: gain * .5, ratio: 4.0, index: .5 });
  tone(c, out, t, f * 2, { dur: dur * .3, gain: gain * .3 }); return dur;
}
function glass(c, out, t, f, { dur = .5, gain = .1 } = {}) { [[1, 1], [2.32, .35], [4.25, .15], [6.63, .06]].forEach(([m, v]) => tone(c, out, t, f * m, { dur: dur / Math.sqrt(m), gain: gain * v, a: .001 })); return dur; }
function pop(c, out, t, f, { f2 = f / 3, dur = .08, gain = .35, glide = .055 } = {}) {
  const o = osc(c, 'sine', f * .8, t, dur + .02); o.frequency.linearRampToValueAtTime(f, t + .006); o.frequency.exponentialRampToValueAtTime(f2, t + glide);
  chain(o, env(c, t, .002, 0, dur, gain), out); return dur;
}
const pent = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];

// ---- Löwengebrüll, Runde 2: rauer, heller, „Kino“-artig ----
// Anregung: Stimmlippen-Pulse mit Zittern, Periodenverdopplung (Knarren) und pulssynchronem Rauschen (Fauchen),
// darüber ein sich öffnendes Maul (wandernde Formanten), Sättigung, Biss in den Höhen und etwas Weite.
function roar2(c, out, t, o = {}) {
  const P = Object.assign({ dur: 1.8, f0: [140, 260, 300, 190, 120], sub: .35, jit: .25, rasp: .5, breath: .15, open: [420, 760, 520], f2: [1050, 1350, 1100],
    drive: 2.2, bite: 6, lp: 6500, gain: .55, att: .18, rel: .45, wet: .18, size: 1, pre: 0, grunts: 0, tremolo: 0 }, o);
  const sr = c.sampleRate, n = Math.floor(sr * P.dur), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  let ph = 0, cnt = 0, jt = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, seg = x * (P.f0.length - 1), j = Math.min(P.f0.length - 2, Math.floor(seg)), fr = seg - j;
    jt = jt * .993 + (Math.random() - .5) * .7;
    const f = (P.f0[j] + (P.f0[j + 1] - P.f0[j]) * (fr * fr * (3 - 2 * fr))) * (1 + jt * .05 * P.jit) * P.size;
    ph += f / sr; if (ph >= 1) { ph -= 1; cnt++; }
    const open = ph < .45, g = open ? Math.sin(ph / .45 * Math.PI) : 0; // Öffnungsphase der Stimmlippen
    const alt = cnt % 2 ? 1 - P.sub : 1; // Knarren: jeder zweite Puls schwächer
    const pulse = (g * g - .25) * alt;
    const turb = (Math.random() * 2 - 1) * (P.rasp * g + P.breath); // Rauschen vor allem, wenn die Stimmlippen offen sind
    const trem = 1 + P.tremolo * Math.sin(2 * Math.PI * 7 * i / sr);
    const e = Math.min(1, x / P.att) * (x > 1 - P.rel ? Math.max(0, (1 - x) / P.rel) ** 1.3 : 1);
    d[i] = (pulse + turb) * e * trem;
  }
  const s = c.createBufferSource(); s.buffer = b; s.start(t);
  const mix = c.createGain();
  const fm = (base, arr, q, gv) => { const bp = filt(c, 'bandpass', arr[0], q); const T = t + P.dur; bp.frequency.setValueAtTime(arr[0], t); bp.frequency.linearRampToValueAtTime(arr[1], t + P.dur * .35); bp.frequency.linearRampToValueAtTime(arr[2], T); const g = c.createGain(); g.gain.value = gv; s.connect(bp); bp.connect(g); g.connect(mix); };
  fm(0, P.open, 2.2, 1); fm(0, P.f2, 3, .55); fm(0, [2500, 2700, 2400], 4, .25); fm(0, [3400, 3600, 3300], 5, .12);
  const body = filt(c, 'lowpass', 300 * P.size, .7), bg = c.createGain(); bg.gain.value = .35; s.connect(body); body.connect(bg); bg.connect(mix);
  const sh = c.createWaveShaper(), cv = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const v = i / 1023.5 - 1; cv[i] = Math.tanh(v * P.drive) / Math.tanh(P.drive); } sh.curve = cv;
  const hs = c.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 2200; hs.gain.value = P.bite;
  const hp = filt(c, 'highpass', 70, .7), lp = filt(c, 'lowpass', P.lp, .6), g = c.createGain(); g.gain.value = P.gain;
  chain(mix, sh, hs, hp, lp, g, room(c, out, { sec: 1.6, decay: 2.5, wet: P.wet }));
  let end = P.dur;
  for (let k = 0; k < P.grunts; k++) { roar2(c, out, t + end + .2, { ...o, dur: .35, f0: [160, 190, 120], att: .1, rel: .6, gain: P.gain * .6, grunts: 0, pre: 0, wet: P.wet }); end += .55; }
  return end + .3;
}
// Brüll-Folge: optional ein tiefes Einatmen/Knurren davor
function roarSeq(c, out, t, o = {}) {
  let d = 0;
  if (o.pre) { roar2(c, out, t, { ...o, dur: .5, f0: [90, 110, 100], gain: (o.gain || .55) * .35, att: .4, rel: .3, rasp: .8, grunts: 0 }); d = .45; }
  return roar2(c, out, t + d, { ...o, pre: 0 }) + d;
}

export const PICKS = {
  // Blubb: tiefer, verspielter Plopp
  flip: (c, o, t) => pop(c, o, t, 520, { f2: 160, dur: .1, gain: .45 }),
  // Kristall-Duo: Wisch und zwei Glastöne
  draw: (c, o, t) => { burst(c, o, t, { dur: .12, f: 1500, gain: .35, a: .03, sweep: 3800 }); glass(c, o, t + .1, 1568, { dur: .5, gain: .05 }); return glass(c, o, t + .16, 2349, { dur: .5, gain: .04 }); },
  // Zwei Hölzer: kurzes Marimba-Doppel
  place: (c, o, t) => { marimba2(c, o, t, 196, { dur: .35, gain: .28 }); return marimba2(c, o, t + .09, 247, { dur: .45, gain: .28 }) + .09; },
  // Edel-Kalimba: C – E – G mit Körper
  turn: (c, o, t) => seq(c, o, t, [C5, E5, G5], .1, (c2, o2, t2, f) => kalimba(c2, o2, t2, f)),
  // Sternschnuppe: Funke fliegt von links nach rechts
  magic: (c, o, t) => { for (let i = 0; i < 8; i++) celesta(c, pan(c, o, -.8 + i * .22), t + i * .045, pent[12 - i], { dur: .4, gain: .03 }); return 1; },
  // Twinkle aufwärts: Glitzern, das ansteigt
  star: (c, o, t) => seq(c, o, t, [2093, 2349, 2637, 3136, 3520, 4186], .06, (c2, o2, t2, f) => tone(c2, o2, t2, f, { dur: .14, gain: .045 })),
  // Glasklick: leises Klirren (Favorit aus Runde 1)
  tick: (c, o, t) => tone(c, o, t, 4186, { dur: .06, gain: .05 }),
  // Freude länger: Kalimba-Melodie mit Antwort
  win: (c, o, t) => seq(c, o, t, [C5, E5, D5, G5, E5, C6, G5, C6 * 1.5, C6 * 2], .09, (c2, o2, t2, f) => kalimba(c2, o2, t2, f, { dur: .7, gain: .18 })),
  // --- Krallen-Wertung und Krönung (23.12.2026) ---
  // Spannung: die Leinwand dehnt sich, tiefes Knarzen
  stretch: (c, o, t) => { const n = noise(c, t, .55), f = filt(c, 'bandpass', 160, 4), g = env(c, t, .25, .1, .2, .35); f.frequency.exponentialRampToValueAtTime(420, t + .5); chain(n, f, g, o);
    tone(c, o, t, 70, { dur: .5, gain: .12, a: .2, f2: 92, glide: .45, type: 'triangle' }); return .6; },
  // Durchstich: trockenes Knacken mit dumpfem Stoß
  pierce: (c, o, t) => { burst(c, o, t, { dur: .025, type: 'highpass', f: 2500, gain: .75 }); burst(c, o, t + .012, { dur: .06, f: 900, q: 2, gain: .45, sweep: 2600 });
    tone(c, o, t, 110, { dur: .22, gain: .42, f2: 48, glide: .18 }); return .45; },
  // Riss: Stoff reißt – viele kleine Fasern, dazu ein rauer Grundton, der von links nach rechts wandert
  tear: (c, o, t) => { const N = 70; for (let i = 0; i < N; i++) { const x = i / N, tt = t + x * .62 + Math.random() * .012;
      burst(c, pan(c, o, -.5 + x), tt, { dur: .004 + Math.random() * .012, f: 1400 + Math.random() * 3400, q: 1.4, gain: (.18 + Math.random() * .32) * Math.sin(Math.PI * Math.min(1, x * 1.15 + .05)) }); }
    const n = noise(c, t, .7), f = filt(c, 'bandpass', 1900, 1.1), g = env(c, t, .05, .35, .3, .22); f.frequency.linearRampToValueAtTime(3200, t + .6); chain(n, f, g, o); return .8; },
  // Aufklappen: weicher Luftzug
  open: (c, o, t) => { burst(c, o, t, { dur: .38, f: 600, q: .8, gain: .28, a: .12, sweep: 2600 }); tone(c, o, t + .05, 196, { dur: .5, gain: .07, a: .1 }); return .6; },
  // Krone: goldener Akkord mit Glanz und tiefem Gong
  crown: (c, o, t) => { bell(c, o, t, 130.8, { dur: 2.2, gain: .16, ratio: 1.41, index: 1.2 });
    [C6, E6, G5 * 2, C6 * 2].forEach((f, i) => glass(c, pan(c, o, -.45 + i * .3), t + .05 + i * .07, f, { dur: 1.4, gain: .06 }));
    for (let i = 0; i < 10; i++) tone(c, pan(c, o, -.8 + i * .17), t + .35 + i * .05, pent[3 + i], { dur: .25, gain: .035 }); return 2.3; },
  // Weites Echo: Brüllen über die Savanne, viel Raum
  roar: (c, o, t) => roarSeq(c, o, t, { wet: .55, gain: .45, lp: 5000 }),
};
