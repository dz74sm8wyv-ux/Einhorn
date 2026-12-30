// Prüft den Erklärfilm gegen die Regeln: gleiche Karten, Aktionen, Summen und Punkte wie in engine.js. Läuft ohne Browser.
import { readFileSync } from 'node:fs';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.document ??= { documentElement: {} };
document.addEventListener ??= () => {}; globalThis.addEventListener ??= () => {};
const { SC } = await import('../js/explain.js');
const E = await import('../js/engine.js');
const abil = E.abilityOf;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER', m); } };
let me, op, held = null, want = null, last = null, caller = false; const pts = {};
const sum = h => h.reduce((a, b) => a + b, 0), H = w => (w === 'me' ? me : op), no = () => {};
const a = { snd: no, cap: no, know: no, mark: no, turn: no, slide: no, win: w => { if (w) ok(sum(H(w)) <= Math.min(sum(me), sum(op)), 'falscher Sieger'); }, sum: no,
  deal: (m, o) => { me = [...m]; op = [...o]; ok(me.length === 4 && op.length === 4, '4 Karten'); },
  draw: v => { ok(held === null, 'zwei Karten gezogen'); held = v; }, toss: () => { last = abil(held); held = null; },
  swap: (w, i) => { if (w === 'me') ok(held < me[i], 'schlechter Tausch'); H(w)[i] = held; held = null; },
  flip: (w, is, up) => { if (up && want === 'glance') ok(w === 'me' && last === 'glance', 'Check'); if (up && want === 'prowl') ok(w === 'op' && last === 'prowl', 'Sneak'); },
  cross: (i, j) => { ok(last === 'pounce', 'Switch'); [me[i], op[j]] = [op[j], me[i]]; },
  pair: (i, j) => { ok(me[i] === me[j], 'kein Paar'); me[i] = held; held = null; me.splice(j, 1); },
  gain: (w, i, t) => ok(t === '−10' && me[i] === 2, 'Ersparnis'), roar: () => { caller = true; ok(sum(me) < sum(op), 'Brüllen'); }, pts: (w, n) => { pts[w] = n; } };
for (const s of SC) { want = { Check: 'glance', Sneak: 'prowl', Switch: 'pounce' }[s.h] || null; let t = -1; for (const [ms, f] of s.s) { ok(ms >= t && ms < s.ms, `Zeit ${s.h} ${ms}`); t = ms; f(a); } ok(held === null, `Karte übrig ${s.h}`); }
ok(caller && pts.me === 0 && pts.op === sum(op), `Punkte ${pts.op} statt ${sum(op)}`); ok(E.PENALTY === 7, 'Strafe');
const src = readFileSync(new URL('../js/engine.js', import.meta.url), 'utf8'); ok(/glance/.test(src) && /prowl/.test(src) && /pounce/.test(src), 'Aktionsnamen');
console.log(`Film ${SC.reduce((n, s) => n + s.ms, 0) / 1150 | 0} s, ${SC.length} Kapitel, ${bad} Fehler`); if (bad) process.exit(1);
