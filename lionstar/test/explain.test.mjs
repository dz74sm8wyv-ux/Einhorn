// Anleitung zum Durchklicken: Kartenwerte und Aktionen gegen engine.js, und kein Satz ist zu lang. Läuft ohne Browser.
import { readFileSync } from 'node:fs';
globalThis.window ??= globalThis; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.document ??= { documentElement: {} }; document.addEventListener ??= () => {}; globalThis.addEventListener ??= () => {};
const { PLAY: P } = await import('../js/explain.js'), { abilityOf, PENALTY } = await import('../js/engine.js'), { DICTS } = await import('../js/i18n.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER', m); } }, sum = h => h.reduce((a, b) => a + b, 0);
ok(P.fine === PENALTY, 'Strafpunkte beim Brüllen');
ok(sum(P.show[0]) < sum(P.show[1]), 'Beispiel: du hast die kleinste Summe');
ok(P.good < P.peek[1] && P.gift < P.old && P.leo < P.find, 'jeder Tausch lohnt sich');
for (const v of [P.good, P.bad, P.gift]) ok(!abilityOf(v, 'normal'), `${v} ist keine Aktionskarte`);
for (const x of P.acts) ok(abilityOf(x.v, 'normal') === x.k && abilityOf(x.v + 1, 'normal') === x.k, `Aktion ${x.n}`);
ok(sum([P.peek[0], P.good, P.gift, P.leo]) < Math.min(...P.op.map(v => sum(P.op) - v + P.find)), 'Brüllen gewinnt, egal welche Karte von Leo man nimmt');
const src = readFileSync(new URL('../js/explain.js', import.meta.url), 'utf8'); let n = 0, max = 0;
for (const m of src.matchAll(/\b(?:say\(|use\(\w+, )'((?:[^'\\]|\\.)*)'/g)) { n++; for (const t of [m[1], ...Object.values(DICTS).map(d => d.strings[m[1]] || '')]) { const w = t.split(/\s+/).length; max = Math.max(max, w); ok(w <= 13, `zu lang (${w}): ${t}`); } }
ok(n >= 30, 'Sätze gefunden'); console.log(`${n} Sätze, höchstens ${max} Wörter, ${bad} Fehler`); if (bad) process.exit(1);
