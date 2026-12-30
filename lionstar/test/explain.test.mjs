// Prüft den Erklärfilm gegen die Regeln: gleiche Karten, Aktionen, Summen und Punkte wie in engine.js. Läuft ohne Browser.
import { readFileSync } from 'node:fs';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.document ??= { documentElement: {} };
document.addEventListener ??= () => {}; globalThis.addEventListener ??= () => {};
const { SC, ACTS } = await import('../js/explain.js');
const E = await import('../js/engine.js');
const abil = E.abilityOf;
const { DICTS } = await import('../js/i18n.js');
let bad = 0, now = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER', m); } };
let me, op, held = null, want = null, last = null, caller = false; const pts = {}, gained = [], caps = [];
const sum = h => h.reduce((a, b) => a + b, 0), H = w => (w === 'me' ? me : op), no = () => {};
const a = { snd: no, cap: t => caps.push([t, now]), know: no, mark: no, turn: no, slide: no, win: w => { if (w) ok(sum(H(w)) <= Math.min(sum(me), sum(op)), 'falscher Sieger'); }, sum: no,
  deal: (m, o, d) => { ok(d >= 0 && d <= 12, 'offene Karte am Anfang'); me = [...m]; op = [...o]; ok(me.length === 4 && op.length === 4, '4 Karten'); },
  draw: v => { ok(held === null, 'zwei Karten gezogen'); held = v; }, toss: () => { last = abil(held); held = null; },
  swap: (w, i) => { if (w === 'me') ok(held < me[i], 'schlechter Tausch'); H(w)[i] = held; held = null; },
  flip: no, peek: (w, i, on) => { if (on) ok(last === want && ((want === 'glance' && w === 'me') || (want === 'prowl' && w === 'op')), 'Ansehen ' + want); },
  cross: (i, j) => { ok(last === 'pounce', 'Switch'); [me[i], op[j]] = [op[j], me[i]]; },
  pair: (i, j) => { ok(me[i] === me[j], 'kein Paar'); me[i] = held; held = null; me.splice(j, 1); },
  ring: no, over: no, row: no, step: no, calc: no, wrong: no, gain: (i, t) => { gained.push(t); }, roar: () => { caller = true; ok(sum(me) < sum(op), 'Brüllen'); }, pts: (w, n) => { pts[w] = n; } };
for (const s of SC) { want = s.act || null; caps.length = 0; let t = -1; for (const [ms, f] of s.s) { ok(ms >= t && ms < s.ms, `Zeit ${s.h} ${ms}`); t = ms; now = ms; f(a); }
  // Lesezeit: jeder Satz steht lange genug, gemessen an der längsten Sprache
  caps.forEach(([c, t0], i) => { const n = Math.max(...[c, ...Object.values(DICTS).map(d => d.strings[c] || '')].map(x => x.split(/\s+/).length)), need = 500 + n * 230, has = (caps[i + 1]?.[1] ?? s.ms) - t0; ok(has >= need, `zu kurz ${has}/${need} ms: ${c}`); }); ok(held === null, `Karte übrig ${s.h}`); }
ok(gained.join() === '−10,−5', 'Ersparnis ' + gained); ok(caller && pts.me === 0 && pts.op === sum(op), `Punkte ${pts.op} statt ${sum(op)}`); ok(E.PENALTY === 7, 'Strafe');
for (const x of ACTS) for (let v = 0; v <= 12; v++) ok((E.abilityOf(v, 'normal') === x.k) === x.v.includes(v), `Aktion ${x.n} ${v}`);
const src = readFileSync(new URL('../js/engine.js', import.meta.url), 'utf8'); ok(/glance/.test(src) && /prowl/.test(src) && /pounce/.test(src), 'Aktionsnamen');
console.log(`Film ${SC.reduce((n, s) => n + s.ms, 0) / 1000} s, ${SC.length} Kapitel, ${bad} Fehler`); if (bad) process.exit(1);
