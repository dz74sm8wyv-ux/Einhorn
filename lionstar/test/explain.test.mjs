// Einstieg zum Mitmachen: Kartenwerte und Aktionen gegen engine.js, und kein Satz ist zu lang. Läuft ohne Browser.
import { readFileSync } from 'node:fs';
globalThis.window ??= globalThis; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.document ??= { documentElement: {} }; document.addEventListener ??= () => {}; globalThis.addEventListener ??= () => {};
const { BASE: B, ACT: A } = await import('../js/explain.js'), { abilityOf, PENALTY } = await import('../js/engine.js'), { DICTS } = await import('../js/i18n.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER', m); } }, sum = h => h.reduce((a, b) => a + b, 0);
ok(B.fine === PENALTY, 'Strafpunkte beim Brüllen');
ok(sum(B.show[0]) < sum(B.show[1]), 'Beispiel: du hast die kleinste Summe');
ok(B.draw < B.peek[1], 'Tausch lohnt sich'); ok(sum([B.peek[0], B.draw, ...B.rest]) < sum(B.op), 'Brüllen gewinnt');
for (const x of A.a) ok(abilityOf(x.v, 'normal') === x.k && (abilityOf(x.v + 1, 'normal') === x.k), `Aktion ${x.n}`);
ok(A.me[0] === A.find, 'Löwenpaar aus zwei gleichen Karten'); ok(A.leo === 0 && A.other > A.leo, 'Switch lohnt sich');
const src = readFileSync(new URL('../js/explain.js', import.meta.url), 'utf8'); let n = 0, max = 0;
for (const m of src.matchAll(/\b(?:say\(|use\(\w+, )'((?:[^'\\]|\\.)*)'/g)) { n++; for (const t of [m[1], ...Object.values(DICTS).map(d => d.strings[m[1]] || '')]) { const w = t.split(/\s+/).length; max = Math.max(max, w); ok(w <= 11, `zu lang (${w}): ${t}`); } }
ok(n >= 14, 'Sätze gefunden'); console.log(`${n} Sätze, höchstens ${max} Wörter, ${bad} Fehler`); if (bad) process.exit(1);
