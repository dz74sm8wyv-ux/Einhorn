// Spielgefühl: ruhige Klänge und Musik, Intro, Abzeichen, Tagesaufgabe, Tipps für die ersten Partien, QR-Code
import { T } from './i18n.js?v=7';
import qrcode from './vendor/qrcode.js?v=7';

const ls = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// ======================= Klänge (selbst erzeugt, kein Download) =======================
let ac = null, master = null, musicOn = false, musicT = null, padNodes = [];
export const soundOn = () => localStorage.getItem('ls-sound') !== '0';
export const musicWanted = () => localStorage.getItem('ls-music') === '1';
function ctx() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
// iOS: Audio erst nach einer Berührung erlaubt
addEventListener('pointerdown', () => { if (soundOn() || musicWanted()) ctx(); if (musicWanted() && !musicOn) startMusic(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else if (soundOn() || musicOn) ac.resume().catch(() => {}); });

function tone(f, t0, dur, { type = 'sine', vol = .18, attack = .01, glide = null, dest = master } = {}) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + .05);
}
function noise(t0, dur, { vol = .12, freq = 2400, q = .8 } = {}) {
  const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start(t0);
}
const SFX = {
  flip: t => noise(t, .09, { vol: .16, freq: 3200 }),
  draw: t => { noise(t, .12, { vol: .12, freq: 1800 }); tone(520, t + .02, .12, { vol: .05 }); },
  place: t => { tone(240, t, .16, { type: 'triangle', vol: .16, glide: 180 }); noise(t, .05, { vol: .08, freq: 900 }); },
  turn: t => { tone(784, t, .5, { vol: .07 }); tone(1047, t + .12, .6, { vol: .06 }); },
  magic: t => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * .07, .5, { vol: .045 })),
  roar: t => {
    // weiches, freundliches Brüllen: tiefer Sägezahn durch einen sich schließenden Filter
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(80, t + 1.1); o2.frequency.setValueAtTime(153, t); o2.frequency.exponentialRampToValueAtTime(78, t + 1.1);
    f.type = 'lowpass'; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(220, t + 1.1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .12); g.gain.exponentialRampToValueAtTime(.001, t + 1.2);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + 1.3); o2.stop(t + 1.3);
    noise(t, .7, { vol: .06, freq: 500, q: .5 });
  },
  win: t => [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, t + i * .13, .9, { vol: .08 }); tone(f * 2, t + i * .13, .5, { vol: .02 }); }),
  star: t => { tone(1568, t, .4, { vol: .06 }); tone(2093, t + .1, .6, { vol: .05 }); },
  tick: t => tone(1200, t, .05, { vol: .03 }),
};
const FX_SOUND = { draw: 'draw', exchange: 'place', discard: 'place', twin: 'flip', glance: 'flip', prowl: 'flip', pounce: 'place', call: 'roar', magic: 'magic', brueller: 'roar', komet: 'magic', wunschruf: 'magic', eclipse: 'magic', constellation: 'star', pranke: 'place', startPeek: 'flip' };
export function sfx(name) {
  if (!soundOn()) return;
  const k = SFX[name] ? name : FX_SOUND[name]; if (!k) return;
  const c = ctx(); if (!c || c.state !== 'running') return;
  try { SFX[k](c.currentTime + .01); } catch {}
}

// Ruhige Musik: weicher Klangteppich und einzelne Töne aus einer Fünftonleiter, zufällig und leise
const SCALE = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
export function startMusic() {
  const c = ctx(); if (!c || musicOn) return;
  musicOn = true;
  const bus = c.createGain(); bus.gain.value = 0; bus.gain.linearRampToValueAtTime(.5, c.currentTime + 3); bus.connect(master);
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(bus);
  for (const f of [130.8, 196, 261.6 * 1.003]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = .035; o.connect(g); g.connect(lp); o.start(); padNodes.push(o); }
  padNodes.push(bus);
  const step = () => {
    if (!musicOn) return;
    if (!document.hidden) { const t = c.currentTime + .05, f = SCALE[Math.random() * SCALE.length | 0]; tone(f, t, 2.6, { type: 'triangle', vol: .05, attack: .25, dest: lp }); if (Math.random() < .3) tone(f * 1.5, t + .4, 2.2, { vol: .025, attack: .3, dest: lp }); }
    musicT = setTimeout(step, 1400 + Math.random() * 1800);
  };
  step();
}
export function stopMusic() {
  musicOn = false; clearTimeout(musicT);
  for (const n of padNodes) { try { n.stop ? n.stop() : n.disconnect(); } catch {} }
  padNodes = [];
}
export function setSound(on) { localStorage.setItem('ls-sound', on ? '1' : '0'); if (on) { ctx(); sfx('star'); } }
export function setMusic(on) { localStorage.setItem('ls-music', on ? '1' : '0'); if (on) startMusic(); else stopMusic(); }

// ======================= Intro =======================
export function intro(lionSVG) {
  if (sessionStorage.getItem('ls-intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sessionStorage.setItem('ls-intro', '1');
  const el = document.createElement('div'); el.className = 'intro';
  el.innerHTML = `<div class="istar"><i></i></div><div class="ilion">${lionSVG('roar', 1.6)}</div><div class="iroar"><i></i><i></i><i></i></div><h1 class="ilogo">Lionstar</h1><div class="iskip">${T('Tippen zum Überspringen')}</div>`;
  document.body.appendChild(el);
  const end = () => { el.classList.add('out'); setTimeout(() => el.remove(), 600); };
  el.addEventListener('pointerdown', end);
  setTimeout(() => sfx('roar'), 1250);
  setTimeout(end, 3400);
}

// ======================= Profil-Statistik, Abzeichen, Tagesaufgabe =======================
export function stats(p) { p.st = p.st || {}; return p.st; }
export const BADGES = [
  { id: 'first', ic: '🐾', name: 'Erste Pfote', how: 'Spiele deine erste Partie', ok: s => s.games >= 1 },
  { id: 'win1', ic: '🏆', name: 'Erster Sieg', how: 'Gewinne eine Partie', ok: s => s.wins >= 1 },
  { id: 'pair', ic: '💞', name: 'Löwenpaar', how: 'Lege ein Löwenpaar ab', ok: s => s.twins >= 1 },
  { id: 'pack', ic: '🦁', name: 'Rudelführer', how: 'Lege ein Rudel aus 3 gleichen Karten ab', ok: s => s.packs >= 1 },
  { id: 'roar', ic: '📣', name: 'Brüll-Meister', how: 'Brülle 5-mal erfolgreich', ok: s => s.calls >= 5 },
  { id: 'low', ic: '🌟', name: 'Sternennacht', how: 'Beende eine Nacht mit Summe 3 oder weniger', ok: s => s.low3 >= 1 },
  { id: 'spy', ic: '👀', name: 'Leise Pfoten', how: 'Nutze 25 Aktionskarten', ok: s => s.actions >= 25 },
  { id: 'king', ic: '👑', name: 'Königsbezwinger', how: 'Gewinne gegen den König-Bot', ok: s => s.kingWins >= 1 },
  { id: 'ten', ic: '🎲', name: 'Stammgast', how: 'Spiele 10 Partien', ok: s => s.games >= 10 },
  { id: 'fifty', ic: '🎖️', name: 'Löwenherz', how: 'Spiele 50 Partien', ok: s => s.games >= 50 },
  { id: 'streak3', ic: '🔥', name: 'Sternen-Serie', how: 'Schaffe die Tagesaufgabe 3 Tage hintereinander', ok: s => s.bestStreak >= 3 },
  { id: 'streak7', ic: '🌠', name: 'Sternen-Woche', how: 'Schaffe die Tagesaufgabe 7 Tage hintereinander', ok: s => s.bestStreak >= 7 },
];
export const earned = p => { const s = { ...stats(p), games: p.games || 0, wins: p.wins || 0 }; return BADGES.filter(b => b.ok(s)); };

const TASKS = [
  { id: 'win', t: 'Gewinne eine Partie', need: 1, ev: 'win' },
  { id: 'games2', t: 'Spiele 2 Partien', need: 2, ev: 'game' },
  { id: 'twin', t: 'Lege ein Löwenpaar ab', need: 1, ev: 'twin' },
  { id: 'call', t: 'Brülle erfolgreich', need: 1, ev: 'call' },
  { id: 'low5', t: 'Beende eine Nacht mit Summe 5 oder weniger', need: 1, ev: 'low5' },
  { id: 'act3', t: 'Nutze 3 Aktionskarten', need: 3, ev: 'action' },
  { id: 'nwin2', t: 'Gewinne 2 Nächte oder Runden', need: 2, ev: 'nightWin' },
];
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const yesterday = () => { const d = new Date(Date.now() - 864e5); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function daily() {
  const d = ls('ls-daily', {}), t = today();
  if (d.day !== t) {
    let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    // Serie bleibt nur, wenn die Aufgabe gestern geschafft wurde
    Object.assign(d, { day: t, id: TASKS[h % TASKS.length].id, n: 0, done: false, streak: d.day === yesterday() && d.done ? d.streak || 0 : 0 });
    lsSet('ls-daily', d);
  }
  return { ...d, task: TASKS.find(x => x.id === d.id) };
}
// Ereignis aus dem Spiel: zählt Statistik, Tagesaufgabe; gibt neu verdiente Abzeichen und ggf. „Tagesaufgabe geschafft“ zurück
export function track(prof, ev, n = 1) {
  const s = stats(prof); const before = new Set(earned(prof).map(b => b.id));
  const map = { twin: 'twins', pack: 'packs', call: 'calls', low3: 'low3', action: 'actions', kingWin: 'kingWins' };
  if (map[ev]) s[map[ev]] = (s[map[ev]] || 0) + n;
  let dailyDone = false;
  const d = daily();
  if (!d.done && d.task.ev === ev) {
    d.n += n;
    if (d.n >= d.task.need) { d.done = true; d.streak = (d.streak || 0) + 1; s.bestStreak = Math.max(s.bestStreak || 0, d.streak); dailyDone = true; }
    const { task, ...save } = d; lsSet('ls-daily', save);
  }
  const fresh = earned(prof).filter(b => !before.has(b.id));
  return { fresh, dailyDone };
}

// ======================= Tipps in den ersten 3 Partien =======================
const AB_TIP = { glance: 'Check: Tippe eine deiner verdeckten Karten an, um sie dir anzusehen.', prowl: 'Sneak: Tippe eine verdeckte Karte eines Mitspielers an, um sie heimlich anzusehen.', pounce: 'Switch: Wähle eine eigene Karte und eine fremde, sie werden blind getauscht.' };
export function tipFor(v, games) {
  if (games >= 3 || !v) return '';
  const my = v.turn === v.me;
  if (v.phase === 'start') return 'Tippe zwei deiner Karten an und merk sie dir gut. Du siehst sie danach nicht mehr.';
  if (!my) return v.phase === 'pending' ? '' : 'Schau zu, was die anderen ablegen. Hohe Karten auf der Ablage verraten, was sie loswerden wollten.';
  if (v.phase === 'turn') return v.mode === 'easy' ? 'Nimm die Ablage, wenn sie niedrig ist, sonst zieh vom Stapel. Am Ende zählt die kleinste Summe.' : 'Ziehe vom Stapel oder nimm die Ablage. Glaubst du, du hast die kleinste Summe? Dann brülle!';
  if (v.phase === 'drawn') return v.mode === 'easy' ? 'Tausche die Karte gegen deine höchste, oder wirf sie ab, wenn sie hoch ist.' : 'Niedrige Karte? Tausche sie gegen eine hohe. 5/6, 8/9 und 10/11 lieber abwerfen und die Aktion nutzen.';
  if (v.phase === 'ability') return AB_TIP[v.ability] || '';
  return '';
}

// ======================= QR-Code =======================
export function qrSVG(text, px = 180) {
  try {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2; let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${n + m * 2} ${n + m * 2}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#2b1f4a"/></svg>`;
  } catch { return ''; }
}

// ======================= 60-Sekunden-Tutorial =======================
// Interaktiv: jede Seite hat eine kleine Aufgabe (Karten antippen), erst dann geht es weiter.
export function tutorial(openModal, closeModal, cardHTML, onDone) {
  const C = (v, extra = '') => cardHTML({ v, k: v % 4, up: true }, { attrs: extra });
  const B = (i, extra = '') => cardHTML({}, { attrs: `data-tc="${i}" ${extra}` });
  const steps = [
    { h: 'Tiefe Summe gewinnt', p: 'Jede Person hat 4 Karten. Am Ende zählt die Summe. Die 0 ist die beste Karte, die 12 die schlechteste.', body: `<div class="tcards">${C(0)}${C(3)}${C(12)}</div>`, task: null },
    { h: 'Zwei Karten merken', p: 'Zu Beginn darfst du dir zwei deiner verdeckten Karten ansehen. Tippe zwei Karten an!', body: `<div class="tcards">${[0, 1, 2, 3].map(i => B(i)).join('')}</div>`, task: 'flip2' },
    { h: 'Dein Zug', p: 'Zieh eine Karte und tausche sie gegen eine eigene (die alte kommt offen auf die Ablage) oder wirf sie ab. Du hast eine 2 gezogen: Tippe deine hohe 9 an, um sie zu tauschen!', body: `<div class="tcards"><div class="tdrawn">${C(2)}<small>${T('Gezogen')}</small></div><span class="tarrow">➜</span>${C(9, 'data-tsw="9"')}${C(1, 'data-tsw="1"')}</div>`, task: 'swap' },
    { h: 'Aktionskarten', p: 'Wirfst du eine frisch gezogene 5/6, 8/9 oder 10/11 ab, darfst du eine Aktion nutzen: 👁 Check (eigene Karte ansehen), 👀 Sneak (fremde Karte ansehen), 🔄 Switch (blind tauschen).', body: `<div class="tcards">${C(5)}${C(8)}${C(10)}</div>`, task: null },
    { h: 'Löwenpaar', p: 'Hast du zwei gleiche Karten, kannst du beide zusammen gegen die gezogene tauschen. Dann hast du eine Karte weniger!', body: `<div class="tcards">${C(7)}${C(7)}<span class="tarrow">➜</span>${C(1)}</div>`, task: null },
    { h: 'Brüll!', p: 'Glaubst du, du hast die kleinste Summe, brülle zu Beginn deines Zugs. Alle anderen haben noch einen Zug. Liegst du richtig: 0 Punkte. Sonst Summe + 7.', body: `<div class="troar">🦁 ${T('Brüll!')}</div>`, task: 'roar' },
  ];
  let k = 0;
  const show = () => {
    const s = steps[k];
    openModal(`<div class="tut"><div class="tdots">${steps.map((x, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>
      <h2>${T(s.h)}</h2><p>${T(s.p)}</p>${s.body}
      <div class="row"><button class="sec" id="tskip">${T('Überspringen')}</button><button id="tnext" ${s.task ? 'disabled' : ''}>${k === steps.length - 1 ? T('Los geht’s!') : T('Weiter')}</button></div></div>`, 'tut');
    const next = document.getElementById('tnext');
    document.getElementById('tskip').onclick = () => { closeModal(); onDone(false); };
    next.onclick = () => { sfx('tick'); if (++k < steps.length) show(); else { closeModal(); onDone(true); } };
    const done = () => { next.disabled = false; next.classList.add('pulse'); sfx('star'); };
    if (s.task === 'flip2') {
      const vals = [3, 0, 9, 6]; let n = 0;
      document.querySelectorAll('[data-tc]').forEach(el => el.onclick = () => {
        if (el.dataset.open || n >= 2) return; el.dataset.open = 1; n++; sfx('flip');
        el.outerHTML = cardHTML({ v: vals[+el.dataset.tc], k: 1, up: true }, { cls: 'shine' });
        if (n === 2) done();
      });
    }
    if (s.task === 'swap') document.querySelectorAll('[data-tsw]').forEach(el => el.onclick = () => {
      if (el.dataset.tsw === '9') { sfx('place'); el.outerHTML = C(2); document.querySelector('.tdrawn').innerHTML = C(9) + `<small>${T('Ablage')}</small>`; done(); }
      else { el.classList.add('nope'); setTimeout(() => el.classList.remove('nope'), 500); }
    });
    if (s.task === 'roar') document.querySelector('.troar').onclick = e => { e.currentTarget.classList.add('go'); sfx('roar'); done(); };
  };
  show();
}
