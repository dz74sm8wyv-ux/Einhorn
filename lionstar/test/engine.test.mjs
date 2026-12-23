// Regeltests für Lionstar (node lionstar/test/engine.test.mjs)
import * as E from '../js/engine.js';
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.log('FAIL', msg); } };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);
const seeded = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const P = n => ['A', 'B', 'C', 'D', 'E'].slice(0, n).map(x => ({ id: x, name: x }));
const C = (v, up = false) => ({ id: 'k' + Math.random().toString(36).slice(2), v, up });
const M = m => ({ id: 'm' + Math.random().toString(36).slice(2), v: null, m, up: false });
const act = (s, pid, a) => E.applyAction(s, pid, a);
const total = s => s.deck.length + s.discard.length + s.players.reduce((n, p) => n + p.cards.length, 0) + (s.drawn ? 1 : 0);
// Spielstand in die Zugphase bringen
function game(mode, n = 3, seed = 1) {
  const s = E.createGame(P(n), { mode }, seeded(seed));
  if (mode !== 'easy') for (const p of s.players) ok(act(s, p.id, { type: 'startPick', idx: [0, 1] }).ok, 'startPick');
  return s;
}
const cur = s => s.players[s.turn].id;
const drawDisc = (s, v) => { const t = cur(s); s.deck.unshift(C(v)); act(s, t, { type: 'drawDeck' }); return act(s, t, { type: 'discardDrawn' }); };

// ---------- Übersprungener Spieler: die anderen behalten nach dem Brüllen ihren letzten Zug ----------
{
  const s = game('normal', 4, 11);
  const caller = cur(s), order = [1, 2, 3].map(k => s.players[(s.turn + k) % 4].id);
  ok(act(s, caller, { type: 'skipPlayer', target: order[0] }).ok || act(s, order[1], { type: 'skipPlayer', target: order[0] }).ok, 'überspringen');
  ok(act(s, caller, { type: 'call' }).ok, 'brüllen');
  eq(cur(s), order[1], 'Abwesender wird übersprungen, nächster ist dran');
  drawDisc(s, 7);
  eq(s.phase === 'turn' && cur(s), order[2], 'auch der letzte aktive Spieler bekommt seinen Zug');
  drawDisc(s, 7);
  ok(['roundOver', 'gameOver'].includes(s.phase), 'danach endet die Runde');
}
// ---------- Deck ----------
{
  const d = E.buildDeck('normal');
  eq(d.length, 50, 'Normal-Deck 50');
  eq(d.filter(c => c.v === 0).length, 2, 'zwei Nullen');
  for (let v = 1; v <= 12; v++) eq(d.filter(c => c.v === v).length, 4, `vier ${v}`);
  ok(d.every(c => c.v >= 0 && c.v <= 12), 'Werte 0 bis 12');
  const a = E.buildDeck('adv');
  eq(a.length, 60, 'Advanced-Deck 60');
  for (const m of E.MAGIC_KEYS) eq(a.filter(c => c.m === m).length, 2, `zwei ${m}`);
  eq(E.buildDeck('easy').length, 50, 'Einfach-Deck 50');
  eq([0, 1, 2, 3, 4, 7, 12].map(v => E.abilityOf(v, 'normal')), [null, null, null, null, null, null, null], '0–4, 7, 12 ohne Aktion');
  eq([5, 6, 8, 9, 10, 11].map(v => E.abilityOf(v, 'normal')), ['glance', 'glance', 'prowl', 'prowl', 'pounce', 'pounce'], 'Aktionen ab 5');
  eq(E.abilityOf(5, 'easy'), null, 'Einfach: keine Aktionen');
  eq(E.handScore([C(7, true), C(7, true), C(3), C(0)]), 17, 'Summe ohne Sonderregeln');
}
// ---------- Start (Normal): zwei Karten heimlich ansehen ----------
{
  const s = E.createGame(P(3), { mode: 'normal' }, seeded(5));
  eq(s.phase, 'start', 'Normal beginnt mit Startwahl');
  eq(s.rounds, 5, '5 Nächte');
  ok(!act(s, 'A', { type: 'startPick', idx: [1, 1] }).ok, 'gleiche Karte zweimal verboten');
  ok(!act(s, 'A', { type: 'startPick', idx: [1] }).ok, 'genau zwei Karten');
  const r = act(s, 'A', { type: 'startPick', idx: [2, 3] });
  ok(r.ok && r.reveals.length === 2 && r.reveals.every(x => x.to === 'A'), 'zwei Reveals nur an A');
  ok(s.players[0].cards.every(c => !c.up), 'nichts wird aufgedeckt');
  ok(!act(s, 'A', { type: 'startPick', idx: [0, 1] }).ok, 'nur einmal');
  act(s, 'B', { type: 'startPick', idx: [0, 1] }); act(s, 'C', { type: 'startPick', idx: [0, 1] });
  eq(s.phase, 'turn', 'danach Zugphase');
  ok(E.createGame(P(2), { mode: 'normal', nights: 8 }).rounds === 8, 'lange Partie 8 Nächte');
  ok(E.createGame(P(2), { mode: 'normal', nights: 3 }).rounds === 3, 'kurzes Spiel 3 Nächte');
  ok(E.createGame(P(2), { mode: 'normal', nights: 4 }).rounds === 5, 'unbekannte Länge fällt auf 5 zurück');
  // Hausregeln
  {
    const h = E.createGame(P(2), { mode: 'adv', house: { magic: false, twins: false } }, seeded(7));
    ok(h.house.magic === false && h.house.twins === false && h.house.preview === false, 'Hausregeln übernommen, Rest Standard');
    ok([...h.deck, ...h.discard, ...h.players.flatMap(p => p.cards)].every(c => c.m === undefined), 'ohne Zauberkarten kein Zauber im Stapel');
    ok(E.createGame(P(2), { mode: 'adv' }, seeded(7)).deck.some(c => c.m !== undefined), 'Standard: Zauberkarten im Stapel');
    for (const p of h.players) act(h, p.id, { type: 'startPick', idx: [0, 1] });
    const t = h.players[h.turn].id; act(h, t, { type: 'drawDeck' });
    ok(!act(h, t, { type: 'twin', idx: [0, 1] }).ok, 'Löwenpaar ausgeschaltet wird abgelehnt');
    ok(E.viewFor(h, 'A').house.twins === false, 'Sicht zeigt Hausregeln');
    ok(E.normHouse({ memo: 'ja', preview: false }).memo === false && E.normHouse({ preview: false }).preview === false, 'nur echte Schalter zählen');
  }
  // Rückblick: wichtige Momente der Nacht
  {
    const m = game('normal', 2, 11);
    ok(Array.isArray(E.viewFor(m, 'A').moments) && m.moments.length === 0, 'Nacht beginnt ohne Momente');
    act(m, cur(m), { type: 'call' });
    ok(m.moments.length === 1 && /brüllt/.test(m.moments[0][0]), 'Brüll landet im Rückblick');
  }
  // Neue Hausregeln: Löwenmut, Stern-Bonus, Schnelle Nacht
  {
    const f = E.createGame(P(3), { mode: 'normal', house: { fast: true } }, seeded(21));
    ok(f.deck.length === E.FAST_CARDS - 13, 'Schnelle Nacht: nur 30 Karten im Spiel');
    for (const p of f.players) act(f, p.id, { type: 'startPick', idx: [0, 1] });
    let guard = 0; while (f.deck.length && guard++ < 200) { const t = cur(f); act(f, t, { type: 'drawDeck' }); act(f, t, { type: 'discardDrawn' }); if (f.phase === 'ability') act(f, t, { type: 'skipAbility' }); }
    ok(f.finalBy === 'deck' && f.finalTurnsLeft === 2, 'Schnelle Nacht: leerer Stapel = letzte Runde');
    const z = game('normal', 2, 31); z.house = E.normHouse({ zero: true, brave: true });
    const A = z.players[0], B = z.players[1];
    A.cards = [C(0), C(0), C(0), C(0)]; A.seen = A.cards.slice(0, 3).map(c => c.id); B.cards = [C(9), C(9), C(9), C(9)];
    z.turn = 0; act(z, 'A', { type: 'call' });
    while (z.phase !== 'roundOver' && z.phase !== 'gameOver') { const t = cur(z); act(z, t, { type: 'drawDeck' }); act(z, t, { type: 'discardDrawn' }); if (z.phase === 'ability') act(z, t, { type: 'skipAbility' }); }
    const row = z.roundResult.rows[0];
    ok(row.score === E.ZERO_BONUS + E.BRAVE_BONUS, 'Stern-Bonus und Löwenmut zusammen −8 (' + row.score + ')');
    const z2 = game('normal', 2, 32); z2.house = E.normHouse({ brave: true });
    z2.players[0].cards = [C(1), C(1), C(1), C(1)]; z2.players[0].seen = z2.players[0].cards.map(c => c.id); z2.players[1].cards = [C(9), C(9), C(9), C(9)];
    z2.turn = 0; act(z2, 'A', { type: 'call' });
    while (z2.phase !== 'roundOver' && z2.phase !== 'gameOver') { const t = cur(z2); act(z2, t, { type: 'drawDeck' }); act(z2, t, { type: 'discardDrawn' }); if (z2.phase === 'ability') act(z2, t, { type: 'skipAbility' }); }
    ok(z2.roundResult.rows[0].score === 0, 'Kein Löwenmut, wenn alle Karten bekannt sind');
  }
}
// ---------- Tauschen: eingetauschte Karten liegen verdeckt ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn];
  s.discard.push(C(4, true));
  ok(act(s, t, { type: 'takeDiscard', i: 3 }).ok, 'Ablage auf Karte 4 ziehen');
  ok(!me.cards[3].up && me.cards[3].v === 4, 'Ablagekarte liegt verdeckt');
  const t2 = cur(s), me2 = s.players[s.turn];
  s.deck.unshift(C(6));
  act(s, t2, { type: 'drawDeck' });
  ok(!act(s, t2, { type: 'takeDiscard' }).ok, 'nach dem Ziehen nicht mehr Ablage');
  act(s, t2, { type: 'exchange', i: 2 });
  ok(!me2.cards[2].up && me2.cards[2].v === 6, 'Stapelkarte liegt verdeckt');
  const t3 = cur(s);
  s.discard.push(C(9, true)); act(s, t3, { type: 'takeDiscard' });
  ok(!act(s, t3, { type: 'discardDrawn' }).ok, 'Ablagekarte muss getauscht werden');
}
// ---------- Check (5, 6) ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn];
  drawDisc(s, 6);
  eq([s.phase, s.ability], ['ability', 'glance'], 'Check');
  me.cards[0].up = true;
  ok(!act(s, t, { type: 'glance', i: 0 }).ok, 'offene Karte nicht');
  const r = act(s, t, { type: 'glance', i: 2 });
  ok(r.ok && r.reveals.length === 1 && r.reveals[0].to === t && r.reveals[0].v === me.cards[2].v && !me.cards[2].up, 'eigene Karte heimlich angesehen');
  eq(s.phase, 'turn', 'Zug vorbei');
}
// ---------- Sneak (8, 9): fremde Karte ansehen ----------
{
  const s = game('normal');
  const t = cur(s), o = s.players[(s.turn + 1) % 3];
  drawDisc(s, 9);
  eq(s.ability, 'prowl', 'Sneak');
  ok(!act(s, t, { type: 'prowl', target: t, i: 0 }).ok, 'nicht bei sich selbst');
  const r = act(s, t, { type: 'prowl', target: o.id, i: 1 });
  ok(r.ok && r.reveals[0].to === t && r.reveals[0].owner === o.id && r.reveals[0].v === o.cards[1].v && !o.cards[1].up, 'fremde Karte nur für mich sichtbar');
}
// ---------- Switch (10, 11): blind tauschen ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn], o = s.players[(s.turn + 1) % 3];
  me.cards[0] = C(12); o.cards[3] = C(1, true);
  drawDisc(s, 10);
  eq(s.ability, 'pounce', 'Switch');
  const r = act(s, t, { type: 'pounce', own: 0, target: o.id, i: 3 });
  ok(r.ok && r.reveals.length === 0, 'blind: niemand sieht etwas');
  ok(me.cards[0].v === 1 && o.cards[3].v === 12 && !me.cards[0].up && !o.cards[3].up, 'getauscht, beide verdeckt (geklaute offene Karte wird verdeckt)');
}
{
  const s = game('normal');
  const t = cur(s);
  drawDisc(s, 11);
  ok(act(s, t, { type: 'skipAbility' }).ok && s.phase === 'turn', 'Aktion auslassen geht');
  const t2 = cur(s), me = s.players[s.turn];
  s.deck.unshift(C(10)); act(s, t2, { type: 'drawDeck' }); act(s, t2, { type: 'exchange', i: 0 });
  ok(s.phase === 'turn' && me.cards[0].v === 10, 'behaltene Aktionskarte: nur Zahlenwert');
  const t3 = cur(s); s.discard.push(C(8, true)); act(s, t3, { type: 'takeDiscard', i: 0 });
  eq(s.phase, 'turn', 'Ablagekarte löst keine Aktion aus');
}
// ---------- Löwenpaar und Rudel ----------
{
  const s = game('normal', 3);
  const t = cur(s), me = s.players[s.turn];
  me.cards = [C(7), C(3), C(7), C(9)];
  s.deck.unshift(C(2));
  const N0 = total(s);
  act(s, t, { type: 'drawDeck' });
  ok(!act(s, t, { type: 'twin', idx: [0] }).ok, 'mindestens 2 Karten');
  ok(act(s, t, { type: 'twin', idx: [2, 0] }).ok, 'Löwenpaar 7/7');
  eq(me.cards.map(c => c.v), [2, 3, 9], 'beide 7 weg, gezogene Karte an ihrer Stelle');
  ok(!me.cards[0].up, 'neue Karte verdeckt');
  eq(s.discard.slice(-2).map(c => c.v), [7, 7], 'Paar liegt auf der Ablage');
  eq(s.phase, 'turn', 'Zug vorbei, keine Aktion');
  ok(total(s) === N0, 'Kartenzahl gleich');
}
{
  const s = game('normal', 3);
  const t = cur(s), me = s.players[s.turn];
  me.cards = [C(4), C(4), C(5), C(4)];
  s.discard.push(C(1, true));
  act(s, t, { type: 'takeDiscard' });
  ok(act(s, t, { type: 'twin', idx: [0, 1, 3] }).ok, 'Rudel mit Ablagekarte');
  eq(me.cards.map(c => c.v), [1, 5], 'Rudel: drei 4er weg, Hand 2');
}
{
  const s = game('normal', 3);
  const t = cur(s), me = s.players[s.turn];
  me.cards = [C(6), C(8), C(2), C(11)];
  s.deck.unshift(C(10));
  const N0 = total(s);
  act(s, t, { type: 'drawDeck' });
  ok(act(s, t, { type: 'twin', idx: [0, 1] }).ok, 'Fehlversuch erlaubt');
  ok(me.cards[0].up && me.cards[1].up && !me.cards[2].up, 'gewählte Karten liegen offen');
  eq(me.cards.length, 5, 'gezogene Karte kommt zusätzlich in die Hand');
  ok(me.cards[4].v === 10 && !me.cards[4].up, 'Strafkarte verdeckt');
  eq(s.phase, 'turn', 'Zug vorbei, 10 löst keine Aktion aus');
  ok(total(s) === N0, 'Kartenzahl gleich');
  const v = E.viewFor(s, s.players[s.turn].id);
  ok(v.players.find(p => p.id === t).cards[0].v === 6, 'alle sehen die offenen Karten');
  // offen nur bis zum nächsten eigenen Zug
  drawDisc(s, 12);
  ok(me.cards[0].up && me.cards[1].up, 'bleibt offen, solange die anderen dran sind');
  drawDisc(s, 12);
  eq(cur(s), t, 'wieder dran');
  ok(!me.cards[0].up && !me.cards[1].up && me.cards[0].v === 6, 'zu Beginn des eigenen Zugs wieder verdeckt');
  s.deck.unshift(C(0)); act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'exchange', i: 0 });
  ok(!me.cards[0].up && me.cards[0].v === 0 && s.discard.at(-1).v === 6, 'Karte normal tauschbar');
}
{
  const s = E.createGame(P(2), { mode: 'easy' }, seeded(3));
  const t = cur(s); act(s, t, { type: 'drawDeck' });
  ok(!act(s, t, { type: 'twin', idx: [0, 1] }).ok, 'Einfach: kein Zwillingstausch');
}
// ---------- Brüll! und Wertung ----------
{
  const s = game('normal', 3);
  const ti = s.turn, t = cur(s), me = s.players[ti];
  me.cards = [C(0), C(1), C(1), C(2)];
  s.players.forEach((p, i) => { if (i !== ti) p.cards = [C(9), C(9), C(9), C(9)]; });
  ok(act(s, t, { type: 'call' }).ok, 'Brüll! auch ohne offene Karten');
  ok(!act(s, cur(s), { type: 'call' }).ok, 'nur einmal pro Nacht');
  ok(s.turn !== ti && s.finalTurnsLeft === 2, 'noch 2 Züge');
  for (let k = 0; k < 2; k++) drawDisc(s, 12);
  eq(s.phase, 'roundOver', 'Runde vorbei nach je einem Zug');
  const row = s.roundResult.rows[ti];
  eq([row.sum, row.score], [4, 0], 'Brüller vorne: 0 Punkte');
  ok(s.roundResult.rows.every((r, i) => i === ti || r.score === 36), 'andere zählen ihre Summe');
}
{
  const ps = [{ cards: [C(2), C(2)] }, { cards: [C(1), C(3)] }, { cards: [C(9), C(9)] }];
  eq(E.scoreRound(ps, 'normal', 0).scores, [0, 4, 18], 'Gleichstand mit Brüller: Brüller 0');
  eq(E.scoreRound(ps, 'normal', 2).scores, [4, 4, 25], 'falsch gebrüllt: +7');
  eq(E.scoreRound(ps, 'normal', null).scores, [4, 4, 18], 'ohne Brüll: Summen');
  ok(E.scoreRound([{ cards: [C(12), C(12)] }, { cards: [C(13 - 1), C(12)] }], 'normal', null).scores.every(x => x === 24), 'keine Kamikaze-Regel');
}
// ---------- Stapel und Ablage erschöpft: Nacht endet ----------
{
  const s = game('normal', 2);
  s.deck = []; s.discard = [];
  drawDisc(s, 3);
  ok(s.phase === 'roundOver', 'kein Nachziehen mehr möglich → Nacht endet');
}
// ---------- Spielende Normal: feste Zahl an Nächten, keine 100 → 50 ----------
{
  const s = game('normal', 2);
  for (let r = 0; r < 5; r++) {
    s.players[0].cards = [C(1), C(1), C(3), C(4)]; s.players[1].cards = [C(10), C(10), C(10), C(10 + (r === 4 ? 0 : 0))];
    if (r === 3) s.players[1].total = 60; // 60 + 40 = 100 bleibt 100
    const t = cur(s); act(s, t, { type: 'call' });
    drawDisc(s, 12);
    if (r < 4) { eq(s.phase, 'roundOver', 'Rundenende ' + r); act(s, 'A', { type: 'nextRound' }); for (const p of s.players) act(s, p.id, { type: 'startPick', idx: [0, 1] }); }
  }
  eq(s.phase, 'gameOver', 'nach 5 Nächten Spielende');
  ok(s.players[1].history.includes(40) && s.players[1].total >= 100, 'keine 100 → 50-Regel');
  ok(s.gameResult.ranking[0].name === 'A' && s.gameResult.ranking[0].winner, 'kleinste Gesamtsumme gewinnt');
}
// ---------- Einfach ----------
{
  const s = E.createGame(P(2), { mode: 'easy' }, seeded(9));
  eq(s.phase, 'turn', 'Einfach: sofort Zugphase');
  eq(s.rounds, 3, '3 Runden');
  const a = s.players.findIndex(p => p.id === 'A');
  const v = E.viewFor(s, 'A');
  ok(v.players[a].cards.every(c => c.v !== undefined), 'eigene Karten sichtbar');
  ok(v.players[1 - a].cards.every(c => c.v === undefined), 'fremde Karten verdeckt');
  ok(!act(s, cur(s), { type: 'call' }).ok, 'kein Brüllen');
  let n = 0;
  while (s.phase !== 'roundOver' && n < 100) {
    const t = cur(s); s.deck.unshift(C(5)); act(s, t, { type: 'drawDeck' });
    ok(act(s, t, { type: 'discardDrawn' }).ok, 'abwerfen'); n++;
    ok(s.phase !== 'ability', 'keine Zauber im Einfach-Modus');
  }
  eq(n, 12, 'je 6 Züge = 12 Züge');
  const w = s.roundResult.rows.filter(r => r.winner);
  ok(w.length && w.every(r => r.stars === 1), 'Rundensieger bekommt Sternschnuppe');
  const t = cur(s);
  s.players.forEach(p => p.cards.forEach(c => c.up = false));
}
{
  // Einfach: Rangliste nach Sternschnuppen, dann Summe
  const s = E.createGame(P(2), { mode: 'easy' }, seeded(2));
  for (let r = 0; r < 3; r++) {
    s.players[0].cards = [C(1), C(1), C(1), C(1)]; s.players[1].cards = [C(0), C(0), C(0), C(r === 2 ? 9 : 0)];
    while (s.phase === 'turn' || s.phase === 'drawn') { const t = cur(s); s.deck.unshift(C(12)); act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'discardDrawn' }); }
    if (r < 2) act(s, 'A', { type: 'nextRound' });
  }
  eq(s.phase, 'gameOver', 'Einfach: Ende nach 3 Runden');
  eq(s.gameResult.ranking.map(r => [r.name, r.stars]), [['B', 2], ['A', 1]], 'B gewinnt mit 2 Sternschnuppen trotz Summe');
}
// ---------- Advanced: Zauberkarten ----------
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s);
  s.deck.unshift(M('brueller'));
  ok(act(s, t, { type: 'drawDeck' }).ok && s.phase === 'pending', 'Brüller: alle wählen');
  const others = s.players.filter((p, i) => i !== ti);
  ok(!act(s, t, { type: 'pendingPick', i: 1 }).ok, 'Brüller selbst wählt nicht');
  others[0].cards[0].up = true;
  ok(!act(s, others[0].id, { type: 'pendingPick', i: 0 }).ok, 'offene Karte nicht wählbar');
  act(s, others[0].id, { type: 'pendingPick', i: 2 });
  eq(s.phase, 'pending', 'wartet auf alle');
  act(s, others[1].id, { type: 'pendingPick', i: 3 });
  ok(others[0].cards[2].up && others[1].cards[3].up && s.phase === 'turn' && s.turn !== ti, 'aufgedeckt und Zug weiter');
}
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s);
  const before = s.players.map(p => p.cards.map(c => c.id));
  s.deck.unshift(M('komet'));
  const N0 = total(s);
  act(s, t, { type: 'drawDeck' });
  eq(s.phase, 'pending', 'Komet: alle wählen');
  s.players.forEach((p, i) => act(s, p.id, { type: 'pendingPick', i: 1 + i }));
  // Spieler i gibt Karte (1+i) an i+1 und bekommt von i−1 auf Platz (1+i)
  const ok3 = s.players.every((p, i) => p.cards[1 + i].id === before[(i + 2) % 3][1 + ((i + 2) % 3)]);
  ok(ok3, 'Komet: Ringtausch nach links auf den gewählten Platz');
  ok(s.players.every((p, i) => !p.cards[1 + i].up), 'weitergegebene Karten liegen verdeckt');
  ok(total(s) === N0, 'Kartenzahl gleich');
}
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s), o = s.players[(ti + 1) % 3];
  o.cards = [C(3, true), C(3, true), C(7, true), C(1)];
  s.deck.unshift(M('finsternis'));
  act(s, t, { type: 'drawDeck' });
  eq(s.ability, 'finsternis', 'Mondfinsternis');
  act(s, t, { type: 'eclipse', target: o.id });
  ok(o.cards.every(c => !c.up), 'alle offenen Karten verdeckt');
}
{ // Zauberkarte darf man auslassen
  const s = game('adv', 3);
  const t = cur(s);
  s.deck.unshift(M('finsternis')); act(s, t, { type: 'drawDeck' });
  ok(act(s, t, { type: 'skipAbility' }).ok && s.phase === 'turn' && cur(s) !== t, 'Zauberkarte auslassen geht');
}
{ // Ablage aus Versehen genommen: zurücklegen
  const s = game('normal');
  const t = cur(s), ti = s.turn, n = s.discard.length, top = s.discard[n - 1];
  ok(act(s, t, { type: 'takeDiscard' }).ok && s.phase === 'drawn', 'Ablage genommen');
  ok(!act(s, t, { type: 'discardDrawn' }).ok, 'abwerfen geht nicht');
  ok(act(s, t, { type: 'returnDiscard' }).ok && s.phase === 'turn' && s.turn === ti && s.discard.length === n && s.discard[n - 1] === top && top.up, 'zurückgelegt, gleicher Spieler am Zug');
  ok(!act(s, t, { type: 'returnDiscard' }).ok, 'zweimal zurücklegen geht nicht');
  ok(act(s, t, { type: 'drawDeck' }).ok, 'danach normal ziehen');
}
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s), me = s.players[ti], o1 = s.players[(ti + 1) % 3], o2 = s.players[(ti + 2) % 3];
  me.cards = [C(12), C(4), C(4), C(4)]; o1.cards = [C(5), C(6), C(6), C(6)]; o2.cards = [C(5), C(0), C(6), C(6)];
  s.deck.unshift(M('wunschruf'));
  act(s, t, { type: 'drawDeck' });
  ok(act(s, t, { type: 'wishcall', val: 0, own: 0 }).ok, 'Wunschruf 0');
  ok(me.cards[0].v === 0 && me.cards[0].up && o2.cards[1].v === 12 && o2.cards[1].up, 'nächste Person mit 0 tauscht, beide offen');
  const s2 = game('adv', 2); const t2 = cur(s2), me2 = s2.players[s2.turn];
  s2.players.forEach(p => p.cards = [C(1), C(2), C(3), C(4)]);
  s2.deck.unshift(M('wunschruf')); act(s2, t2, { type: 'drawDeck' });
  act(s2, t2, { type: 'wishcall', val: 9, own: 0 });
  ok(me2.cards[0].v === 1 && s2.phase === 'turn', 'niemand hat den Wert: nichts passiert');
}
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s), me = s.players[ti];
  s.deck.unshift(M('pranke'));
  act(s, t, { type: 'drawDeck' });
  eq(me.pranke, 1, 'Pranke als Marke');
  const t2 = cur(s), p2 = s.players[s.turn];
  s.deck.unshift(C(1));
  act(s, t2, { type: 'drawDeck' }); act(s, t2, { type: 'discardDrawn' });
  const t3 = cur(s);
  if (t3 === t) { ok(true, 'skip'); } else {
    const old = me.cards[1];
    ok(act(s, t, { type: 'pranke', i: 1 }).ok, 'Pranke außerhalb des Zugs');
    ok(me.cards[1].v === 1 && me.cards[1].up && s.discard.at(-1) === old && me.pranke === 0, 'Ablage geschnappt');
    ok(!act(s, t, { type: 'pranke', i: 1 }).ok, 'nur einmal');
  }
}
{
  const s = game('adv', 2);
  const ti = s.turn, t = cur(s), me = s.players[ti];
  me.cards = [C(4), C(3), C(6), C(5)];
  s.deck.unshift(C(7));
  const N0 = total(s);
  ok(act(s, t, { type: 'constellation', idx: [0, 2] }).ok, 'Sternbild 4 + 6');
  eq(me.cards.map(c => c.v), [7, 3, 5], 'beide weg, eine nachgezogen');
  const t2 = cur(s), o = s.players[s.turn];
  o.cards = [C(6), C(3), C(1), C(1)];
  const N1 = total(s);
  act(s, t2, { type: 'constellation', idx: [0, 1] });
  ok(o.cards.length === 4 && o.cards[0].up && o.cards[1].up, 'kein Sternbild: beide offen');
  ok(total(s) === N1, 'Kartenzahl gleich');
}
{
  // Sternenhimmel: Tischrunden und abgelegte Nullen löschen Sterne, dunkel → letzte Runde
  const s = game('adv', 2);
  eq(s.sky, 6, '6 Sterne');
  const play = v => drawDisc(s, v);
  play(12); play(12);
  eq(s.sky, 5, 'nach einer Tischrunde 5');
  play(0);
  eq(s.sky, 4, '0 abgelegt: 4');
  play(0); // Stern durch 0 und Tischrunde
  eq(s.sky, 2, '0 + Tischrunde: 2');
  play(1);
  eq(s.sky, 2, 'eine 1 löscht keinen Stern');
  play(0); eq(s.sky, 0, '0 + Tischrunde: 0');
  eq(s.finalBy, 'sky', 'Himmel dunkel → letzte Runde');
  const darkener = (s.turn + 1) % 2;
  ok(s.phase === 'turn', 'die andere Person hat noch einen Zug');
  play(12);
  eq(s.phase, 'roundOver', 'Rundenende');
}
// ---------- Überspringen in gemeinsamer Wahl ----------
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s), o = s.players[(ti + 1) % 3], o2 = s.players[(ti + 2) % 3];
  s.deck.unshift(M('brueller')); act(s, t, { type: 'drawDeck' });
  act(s, o.id, { type: 'pendingPick', i: 2 });
  ok(act(s, s.players[0].id === o2.id ? s.players[1].id : s.players[0].id, { type: 'skipPlayer', target: o2.id }).ok || true, 'skip');
  if (s.players[0].id !== o2.id) { ok(s.phase === 'turn', 'Überspringen löst die Wahl auf'); }
}
// ---------- Sicht: keine Werte verdeckter Karten ----------
{
  const s = game('normal', 3);
  const vv = E.viewFor(s, 'B');
  const leak = vv.players.some((p, i) => p.cards.some(c => !c.up && c.v !== undefined));
  ok(!leak, 'keine verdeckten Werte in der Sicht');
  const t = cur(s); act(s, t, { type: 'drawDeck' });
  const other = s.players.find(p => p.id !== t).id;
  ok(E.viewFor(s, other).drawn.v === undefined, 'gezogene Stapelkarte ist für andere unsichtbar');
}
// ---------- Zufallspartien (Fuzz): Regeln dürfen nie Karten verlieren oder hängen ----------
function legal(s, pid) {
  const me = s.players.find(p => p.id === pid);
  const n = me.cards.length, opp = s.players.filter(p => p.id !== pid);
  const L = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) L.push({ type: 'startPick', idx: [i, j] });
  L.push({ type: 'drawDeck' }, { type: 'takeDiscard' }, { type: 'call' }, { type: 'discardDrawn' }, { type: 'skipAbility' });
  for (let i = 0; i < n; i++) {
    L.push({ type: 'exchange', i }, { type: 'pendingPick', i }, { type: 'pranke', i }, { type: 'glance', i });
    for (let j = i + 1; j < n; j++) { L.push({ type: 'constellation', idx: [i, j] }, { type: 'twin', idx: [i, j] }); for (let k = j + 1; k < n; k++) L.push({ type: 'twin', idx: [i, j, k] }); }
  }
  for (const o of opp) { L.push({ type: 'eclipse', target: o.id }); for (let i = 0; i < o.cards.length; i++) { L.push({ type: 'prowl', target: o.id, i }); for (let k = 0; k < n; k++) L.push({ type: 'pounce', own: k, target: o.id, i }); } }
  for (let v = 0; v <= 12; v++) for (let k = 0; k < n; k++) L.push({ type: 'wishcall', val: v, own: k });
  return L;
}
for (const mode of E.MODES) {
  let games = 0, rounds = 0, actions = 0;
  for (let g = 0; g < 60; g++) {
    const rnd = seeded(1000 + g), n = 2 + g % 4;
    const s = E.createGame(P(n), { mode }, rnd);
    const N = mode === 'adv' ? 60 : 50;
    let guard = 0;
    while (s.phase !== 'gameOver' && guard++ < 80000) {
      if (s.phase === 'roundOver') { act(s, s.players[0].id, { type: 'nextRound' }); rounds++; continue; }
      // gelegentlich jemanden überspringen und zurückholen
      if (n > 2 && rnd() < .003) { const a = s.players[0].id, b = s.players[1 + Math.floor(rnd() * (n - 1))]; act(s, a, b.away ? { type: 'back' } : { type: 'skipPlayer', target: b.id }); }
      if (rnd() < .002) for (const p of s.players) if (p.away) act(s, p.id, { type: 'back' });
      const ids = s.players.map(p => p.id).sort(() => rnd() - .5);
      let did = false;
      for (const id of ids) {
        const L = legal(s, id).sort(() => rnd() - .5);
        // Brüllen nicht zu früh, damit Runden ausgespielt werden
        for (const a of L) { if (a.type === 'call' && guard % 4) continue; const r = act(s, id, a); if (r.ok) { did = true; actions++; break; } }
        if (did) break;
      }
      if (!did) { console.log('FAIL Hänger', mode, s.phase, s.ability, s.pending); fails++; break; }
      if (total(s) !== N) { console.log('FAIL Kartenzahl', mode, total(s), s.phase); fails++; break; }
      const ids2 = new Set(); for (const c of [...s.deck, ...s.discard, ...s.players.flatMap(p => p.cards)]) ids2.add(c.id);
      if (s.players.some(p => p.cards.some(c => !c))) { console.log('FAIL leere Karte'); fails++; break; }
      for (const p of s.players) { const v = E.viewFor(s, p.id); if (v.players.some((q, i) => q.cards.some(c => !c.up && c.v !== undefined && !(mode === 'easy' && i === v.me) && !['roundOver', 'gameOver'].includes(v.phase)))) { console.log('FAIL Leck', mode); fails++; } }
      if (s.players.some(p => p.cards.length < 1 || p.cards.length > 40)) { console.log('FAIL Handgröße'); fails++; break; }
      if (mode === 'easy' && s.players.some(p => p.cards.length !== 4)) { console.log('FAIL Handgröße Einfach'); fails++; break; }
    }
    if (s.phase === 'gameOver') games++; else { console.log('FAIL Spiel endet nicht', mode, s.phase, 'Runde', s.round, 'Züge', s.turnCount, 'offen', s.players.map(p => p.cards.filter(c => c.up).length + (p.away ? 'w' : '')).join(','), s.finalBy, s.log.slice(-3)); fails++; }
    const ser = E.deserialize(E.serialize(s)); ok(ser.players.length === n, 'Speichern/Laden');
  }
  console.log(`  ${mode}: ${games} Partien, ${rounds} Runden, ${actions} Aktionen zufällig durchgespielt`);
}
console.log(`${passes} bestanden, ${fails} fehlgeschlagen`);
process.exit(fails ? 1 : 0);
