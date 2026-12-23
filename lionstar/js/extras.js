// Spielgefühl: ruhige Klänge und Musik, Intro, Abzeichen, Tagesaufgabe, Tipps für die ersten Partien, QR-Code
import { T } from './i18n.js?v=42';
import qrcode from './vendor/qrcode.js?v=42';
import * as S from './sound.js?v=42';

const ls = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x ?? d; } catch { return d; } };
const lsSet = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// ======================= Klänge (js/sound.js) und ruhige Musik =======================
let musicOn = false, musicT = null, padNodes = [], musicBus = null, heartT = null;
export const soundOn = () => localStorage.getItem('ls-sound') !== '0';
export const musicWanted = () => localStorage.getItem('ls-music') === '1';
// iOS: Audio erst nach einer Berührung erlaubt
addEventListener('pointerdown', () => { if (soundOn() || musicWanted()) S.unlock(); if (musicWanted() && !musicOn) startMusic(); }, { passive: true });
document.addEventListener('visibilitychange', () => S.suspend(document.hidden));
const FX_SOUND = { draw: 'draw', exchange: 'place', discard: 'place', twin: 'flip', glance: 'flip', prowl: 'flip', pounce: 'place', call: 'roar', magic: 'magic', brueller: 'roar', komet: 'magic', wunschruf: 'magic', eclipse: 'magic', constellation: 'star', pranke: 'place', startPeek: 'flip' };
const VOL = { roar: 1, flip: 1, place: 1, draw: 1, turn: 1, magic: 1, star: 1, tick: 1, win: 1, stretch: .8, pierce: 1, tear: .9, open: .8, crown: .9 }; // Ausgleich steckt schon in sound.js (wie auf der Auswahlseite)
// voice: Löwenstimme (Plus) der Person, die brüllt
const VOICE = { proud: [1, false], deep: [.8, false], young: [1.28, false], echo: [1, true] };
export function sfx(name, voice) {
  if (!soundOn()) return;
  const k = VOL[name] !== undefined ? name : FX_SOUND[name]; if (!k) return;
  const [rate, echo] = k === 'roar' && VOICE[voice] ? VOICE[voice] : [1, false];
  S.play(k, VOL[k], rate, echo);
}
// Musik: warmer Klangteppich und vereinzelte Marimba-Töne einer Fünftonleiter, mit Hall
const PACKS = {
  savanna: { scale: [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], pad: [130.8, 196, 261.6, 329.6], gap: [1500, 2200], lp: 1100 },
  night: { scale: [220, 261.6, 293.7, 329.6, 392, 440, 523.3], pad: [110, 164.8, 220, 261.6], gap: [2300, 2800], lp: 800 },     // a-Moll-Fünfton, langsamer, dunkler
  camp: { scale: [293.7, 329.6, 370, 440, 493.9, 587.3, 659.3], pad: [146.8, 220, 293.7, 370], gap: [900, 1300], lp: 1500 },     // D-Dur, lebhafter
};
let pack = 'savanna';
export function setMusicPack(p) { if (!PACKS[p] || p === pack) return; pack = p; if (musicOn) { stopMusic(); startMusic(); } }
export function startMusic() {
  const P = PACKS[pack], SCALE = P.scale;
  const c = S.audioCtx(); if (!c || musicOn) return;
  musicOn = true; S.keepAlive(true);
  const bus = c.createGain(); musicBus = bus; bus.gain.setValueAtTime(0, c.currentTime); bus.gain.linearRampToValueAtTime(heartT ? .12 : .35, c.currentTime + 4); bus.connect(S.masterNode()); bus.connect(S.reverbNode());
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = P.lp; lp.connect(bus);
  for (const [f, v] of [[P.pad[0], .05], [P.pad[1], .035], [P.pad[2] * 1.004, .025], [P.pad[3] * .997, .015]]) { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = v; l.frequency.value = .07 + Math.random() * .05; lg.gain.value = v * .5; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(lp); o.start(); l.start(); padNodes.push(o, l); }
  padNodes.push(bus);
  const note = (f, t, v) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8); o.connect(g); g.connect(lp); o.start(t); o.stop(t + 1.9); };
  const step = () => {
    if (!musicOn) return;
    if (!document.hidden) { const t = c.currentTime + .05, f = SCALE[Math.random() * SCALE.length | 0] * (Math.random() < .3 ? 2 : 1); note(f, t, .06); if (Math.random() < .35) note(f * 1.5, t + .32, .03); }
    musicT = setTimeout(step, P.gap[0] + Math.random() * P.gap[1]);
  };
  step();
}
export function stopMusic() {
  musicOn = false; S.keepAlive(false); clearTimeout(musicT);
  for (const n of padNodes) { try { n.stop ? n.stop() : n.disconnect(); } catch {} }
  padNodes = []; musicBus = null;
}
export function setSound(on) { localStorage.setItem('ls-sound', on ? '1' : '0'); if (on) { S.unlock(); setTimeout(() => sfx('star'), 400); } }
export function setMusic(on) { localStorage.setItem('ls-music', on ? '1' : '0'); if (on) startMusic(); else stopMusic(); }

// ======================= Intro =======================
export function intro(lionSVG) {
  if (sessionStorage.getItem('ls-intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  sessionStorage.setItem('ls-intro', '1');
  const el = document.createElement('div'); el.className = 'intro';
  el.innerHTML = `<div class="istar"><i></i></div><div class="ilion">${lionSVG()}</div><div class="iroar"><i></i><i></i><i></i></div><h1 class="ilogo">Lionstar</h1><div class="iskip">${T('Tippen zum Überspringen')}</div>`;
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
export function tipFor(v, games, known) {
  if (games >= 5 || !v) return '';
  const my = v.turn === v.me;
  if (my && v.phase === 'turn' && v.mode !== 'easy' && v.finalBy === null && known?.all && known.sum <= 6) return ['Deine Summe ist niedrig ({s}). Jetzt brüllen?', { s: known.sum }];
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
    { h: 'Löwenpaar', p: 'Hast du zwei gleiche Karten, kannst du beide zusammen gegen die gezogene tauschen. Dann hast du eine Karte weniger! Sind sie doch nicht gleich, bekommst du eine Karte dazu.', body: `<div class="tcards">${C(7)}${C(7)}<span class="tarrow">➜</span>${C(1)}</div>`, task: null },
    { h: 'Brüll!', p: 'Glaubst du, du hast die kleinste Summe, brülle zu Beginn deines Zugs: Wisch den Löwen nach rechts. Alle anderen haben noch einen Zug. Liegst du richtig: 0 Punkte. Sonst Summe + 7.', body: `<div class="troar"><span class="tk">🦁</span>${T('Wischen für Brüll! ›››')}</div>`, task: 'roar' },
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
    if (s.task === 'roar') { // wie im Spiel: wischen statt tippen
      const tr = document.querySelector('.troar'), tk = tr.querySelector('.tk'); let x0 = null, ok = false;
      tr.onpointerdown = e => { x0 = e.clientX; tr.setPointerCapture?.(e.pointerId); };
      tr.onpointermove = e => { if (x0 === null || ok) return; const dx = Math.max(0, Math.min(tr.clientWidth - tk.offsetWidth - 8, e.clientX - x0)); tk.style.transform = `translateX(${dx}px)`; if (dx >= tr.clientWidth - tk.offsetWidth - 14) { ok = true; tr.classList.add('go'); sfx('roar'); done(); } };
      tr.onpointerup = tr.onpointercancel = () => { x0 = null; if (!ok) tk.style.transform = ''; };
    }
  };
  show();
}

// ======================= Übungsmodus „Lern die Aktionen“ =======================
// Drei Mini-Rätsel zu Check, Sneak und Switch. Jede Antwort bekommt sofort eine Erklärung.
export function practice(openModal, closeModal, cardHTML, onDone) {
  const C = (v, extra = '') => cardHTML({ v, k: v % 4, up: true }, { attrs: extra });
  const D = () => cardHTML({});
  const Q = v => `<span class="pq">${v}</span>`;
  const puzzles = [
    { h: '👁 Check', p: 'Du kennst zwei deiner Karten (1 und 3), zwei sind noch verdeckt. Du ziehst eine 6. Was ist am klügsten?',
      body: `<div class="tcards"><div class="tdrawn">${C(6)}<small>${T('Gezogen')}</small></div><span class="tarrow">·</span>${C(1)}${C(3)}${D()}${D()}</div>`,
      opts: [
        ['Die 6 abwerfen und mit Check eine verdeckte eigene Karte ansehen', true, 'Genau. Die 6 ist höher als deine bekannten Karten. Mit Check erfährst du gratis, was unter einer verdeckten Karte liegt.'],
        ['Die 6 gegen die 3 tauschen', false, 'Dann hättest du 3 Punkte mehr. Eine Karte gegen eine kleinere bekannte Karte zu tauschen, lohnt sich nie.'],
        ['Die 6 abwerfen und die Aktion auslassen', false, 'Das geht, verschenkt aber Wissen. Check kostet dich nichts.'],
      ] },
    { h: '👀 Sneak', p: 'Lea hat nur noch 3 Karten und wirkt sehr sicher. Ben hat 4 Karten und schon viele Punkte. Du ziehst eine 8.',
      body: `<div class="tcards"><div class="tdrawn">${C(8)}<small>${T('Gezogen')}</small></div><span class="tarrow">·</span><div class="pwho"><b>Lea</b><div>${D()}${D()}${D()}</div></div><div class="pwho"><b>Ben</b><div>${D()}${D()}${D()}${D()}</div></div></div>`,
      opts: [
        ['Die 8 abwerfen und mit Sneak bei Lea schauen', true, 'Richtig. Lea ist die gefährlichste Gegnerin. Wenn du ihre Karten kennst, weißt du, ob du brüllen kannst oder ob sie bald brüllt.'],
        ['Mit Sneak bei Ben schauen', false, 'Ben liegt eh hinten. Sein Wissen hilft dir in dieser Nacht kaum.'],
        ['Die 8 behalten und gegen eine verdeckte Karte tauschen', false, 'Eine 8 ist eine hohe Karte. Ohne zu wissen, was du hergibst, ist das meist ein schlechter Tausch.'],
      ] },
    { h: '🔄 Switch', p: 'Du weißt, dass du eine 12 hast. Mit Sneak hast du vorhin bei Ben eine 0 gesehen. Du ziehst eine 10.',
      body: `<div class="tcards"><div class="tdrawn">${C(10)}<small>${T('Gezogen')}</small></div><span class="tarrow">·</span>${C(12)}<span class="tarrow">⇄</span><div class="pwho"><b>Ben</b><div>${D()}${Q('0')}</div></div></div>`,
      opts: [
        ['Die 10 abwerfen und mit Switch deine 12 gegen Bens 0 tauschen', true, 'Perfekt. Du gewinnst 12 Punkte, Ben verliert 12. Switch ist am stärksten, wenn du die fremde Karte schon kennst.'],
        ['Die 10 gegen deine 12 tauschen', false, 'Das spart nur 2 Punkte. Mit Switch holst du dir stattdessen die 0.'],
        ['Mit Switch eine zufällige Karte von Ben nehmen', false, 'Blind tauschen ist ein Glücksspiel. Du kennst doch schon die 0, also nimm sie.'],
      ] },
  ];
  let k = 0, right = 0;
  const show = () => {
    const s = puzzles[k];
    const order = s.opts.map((o, i) => i).sort(() => Math.random() - .5);
    openModal(`<div class="tut prac"><div class="tdots">${puzzles.map((x, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>
      <h2>${s.h}</h2><p>${T(s.p)}</p>${s.body}
      <div class="popts">${order.map(i => `<button class="sec" data-po="${i}">${T(s.opts[i][0])}</button>`).join('')}</div>
      <div class="pfb" aria-live="polite"></div>
      <div class="row"><button class="sec" id="tskip">${T('Beenden')}</button><button id="tnext" disabled>${k === puzzles.length - 1 ? T('Fertig') : T('Weiter')}</button></div></div>`, 'tut');
    let first = true;
    const next = document.getElementById('tnext'), fb = document.querySelector('.pfb');
    document.getElementById('tskip').onclick = () => { closeModal(); onDone(right, puzzles.length); };
    next.onclick = () => { sfx('tick'); if (++k < puzzles.length) show(); else { closeModal(); onDone(right, puzzles.length); } };
    document.querySelectorAll('[data-po]').forEach(b => b.onclick = () => {
      const [, ok, why] = s.opts[+b.dataset.po];
      document.querySelectorAll('[data-po]').forEach(x => x.classList.remove('good', 'bad'));
      b.classList.add(ok ? 'good' : 'bad');
      fb.innerHTML = `${ok ? '✅' : '❌'} ${T(why)}`;
      if (ok) { if (first) right++; sfx('star'); next.disabled = false; next.classList.add('pulse'); } else sfx('tick');
      first = false;
    });
  };
  show();
}
// Brüllen auf Knopfdruck (Löwe auf der Startseite): bewusst angetippt, deshalb auch bei ausgeschalteten Spielklängen hörbar
export function roarNow(voice) { const [rate, echo] = VOICE[voice] || [1, false]; S.play('roar', VOL.roar ?? 1, rate, echo); }

// ======================= Löwen-Rang im Profil =======================
// Punkte = Partien + 2 × Siege. Junges → Löwe → Rudelführer → König
export const RANKS = [{ at: 0, ic: '🐾', n: 'Junges' }, { at: 10, ic: '🦁', n: 'Löwe' }, { at: 40, ic: '🌟', n: 'Rudelführer' }, { at: 100, ic: '👑', n: 'König' }];
export function rankOf(p) {
  const pts = (p.games || 0) + 2 * (p.wins || 0);
  let i = 0; while (i + 1 < RANKS.length && pts >= RANKS[i + 1].at) i++;
  const nx = RANKS[i + 1];
  return { i, ...RANKS[i], pts, next: nx || null, prog: nx ? (pts - RANKS[i].at) / (nx.at - RANKS[i].at) : 1 };
}

// ======================= „Was ist neu?“ (einmal pro Update) =======================
export const NEWS = { id: 24, items: [
  ['👓', 'Neu in den Einstellungen: „Ich habe meine Brille nicht dabei“ zeigt die Zahlen auf den Karten extra groß.'],
  ['☀️', 'Hell oder Dunkel wechselst du jetzt direkt oben auf der Startseite.'],
  ['🃏', 'Fünf neue Kartendecks in 3D: Schwarzgold, Sternenkristall, Marmor und Smaragd, Neon-Nacht und Savanne. Aussuchen kannst du sie in den Einstellungen.'],
  ['🎭', 'Wertung: Das ausgeschnittene Feld fällt jetzt wie ein Vorhang in Falten zu Boden.'],
  ['✨', 'Neue Startseite und neues Logo, und die App nutzt das ganze Display bis an den Rand.'],
  ['🦁', 'Neuer Look: Nachtblau und Gold, dunkel als Standard. Wer es pink mag, tippt oben auf „Girly-Modus“.'],
  ['🐾', 'Neue Wertung: Drei Krallen schneiden das Feld aus, es fällt zu Boden, und eure Karten fliegen nacheinander auf die Stapel.'],
  ['👑', 'Am Ende wird der Sieger gekrönt, und ihr könnt ein Siegerbild teilen.'],
  ['🌍', 'Lionstar spricht jetzt auch Französisch, Spanisch und Türkisch.'],
  ['👆', 'Tauschen mit einem Tipp, Brüllen per Wischen, Pause im Spiel gegen Bots, und an jedem Gegner steht, was er zuletzt getan hat.'],
  ['🔮', 'Die Brüll-Vorschau ist jetzt aus. In den Hausregeln kannst du sie wieder einschalten.'],
] };
export function newsDue() {
  if (navigator.webdriver) return false; // automatische Tests nicht unterbrechen
  const seen = +(localStorage.getItem('ls-news') || 0);
  if (!localStorage.getItem('ls-name')) { localStorage.setItem('ls-news', NEWS.id); return false; } // neue Spieler: nichts nachholen
  return seen < NEWS.id;
}
export const newsSeen = () => localStorage.setItem('ls-news', NEWS.id);

// ======================= Herzschlag nach dem Brüllen =======================
// Während der letzten Züge: leiser, tiefer Doppelschlag; die Musik wird dabei leiser
function thump(c, t, v) {
  const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
  o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(42, t + .16);
  lp.type = 'lowpass'; lp.frequency.value = 180;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
  o.connect(lp); lp.connect(g); g.connect(S.masterNode()); o.start(t); o.stop(t + .25);
}
export function heartbeat(on) {
  if (!!heartT === !!on) return;
  const c = S.audioCtx();
  if (musicBus && c) { musicBus.gain.cancelScheduledValues(c.currentTime); musicBus.gain.linearRampToValueAtTime(on ? .12 : .35, c.currentTime + 1.2); }
  if (!on) { clearInterval(heartT); heartT = null; return; }
  const beat = () => { if (!soundOn() || document.hidden || !c) return; const t = c.currentTime + .03; thump(c, t, .5); thump(c, t + .24, .32); };
  heartT = setInterval(beat, 1050); beat();
}
