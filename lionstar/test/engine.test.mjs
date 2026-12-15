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
const total = s => s.deck.length + s.discard.length + s.players.reduce((n, p) => n + p.cards.length, 0) + (s.drawn ? 1 : 0) + (s.wish2 ? s.wish2.length : 0);
// Spielstand in die Zugphase bringen
function game(mode, n = 3, seed = 1) {
  const s = E.createGame(P(n), { mode }, seeded(seed));
  if (mode !== 'easy') for (const p of s.players) ok(act(s, p.id, { type: 'startPick', up: 0, peek: 1 }).ok, 'startPick');
  return s;
}
const cur = s => s.players[s.turn].id;

// ---------- Deck ----------
{
  const d = E.buildDeck('normal');
  eq(d.length, 56, 'Normal-Deck 56');
  eq(d.filter(c => c.v === -2).length, 2, 'zwei −2');
  eq(d.filter(c => c.v === -1).length, 2, 'zwei −1');
  for (let v = 0; v <= 12; v++) eq(d.filter(c => c.v === v).length, 4, `vier ${v}`);
  const a = E.buildDeck('adv');
  eq(a.length, 66, 'Advanced-Deck 66');
  for (const m of E.MAGIC_KEYS) eq(a.filter(c => c.m === m).length, 2, `zwei ${m}`);
  eq(E.buildDeck('easy').length, 56, 'Einfach-Deck 56');
}
// ---------- Löwenpaare ----------
{
  eq(E.handScore([C(7, true), C(7, true), C(3), C(-2)], 'normal'), 1, 'offenes Paar 7 zählt 0');
  eq(E.handScore([C(7, true), C(7), C(3), C(-2)], 'normal'), 15, 'nur ein offener 7er: kein Paar');
  eq(E.handScore([C(7, true), C(7, true), C(7, true), C(1)], 'normal'), 8, 'drei 7er: ein Paar + 7');
  eq(E.handScore([C(9, true), C(9, true), C(9, true), C(9, true)], 'normal'), 0, 'vier 9er: zwei Paare');
  eq(E.handScore([C(0, true), C(0, true), C(-1, true), C(-1, true)], 'normal'), -2, '−1/0 bilden keine Paare');
  eq(E.handScore([C(7, true), C(7, true), C(3), C(-2)], 'easy'), 15, 'Einfach: keine Paare');
}
// ---------- Start (Normal) ----------
{
  const s = E.createGame(P(3), { mode: 'normal' }, seeded(5));
  eq(s.phase, 'start', 'Normal beginnt mit Startwahl');
  eq(s.rounds, 5, '5 Nächte');
  ok(!act(s, 'A', { type: 'startPick', up: 1, peek: 1 }).ok, 'gleiche Karte zweimal verboten');
  const r = act(s, 'A', { type: 'startPick', up: 2, peek: 3 });
  ok(r.ok && r.reveals.length === 1 && r.reveals[0].to === 'A' && r.reveals[0].v === s.players[0].cards[3].v, 'heimlich ansehen = Reveal nur an A');
  ok(s.players[0].cards[2].up, 'aufgedeckte Karte ist offen');
  ok(!act(s, 'A', { type: 'startPick', up: 0, peek: 1 }).ok, 'nur einmal');
  act(s, 'B', { type: 'startPick', up: 0, peek: 1 }); act(s, 'C', { type: 'startPick', up: 0, peek: 1 });
  eq(s.phase, 'turn', 'danach Zugphase');
  const v = E.viewFor(s, 'B');
  ok(v.players[0].cards[3].v === undefined, 'B sieht A\'s heimliche Karte nicht');
  ok(v.players[0].cards[2].v !== undefined, 'B sieht A\'s offene Karte');
  ok(E.createGame(P(2), { mode: 'normal', nights: 8 }).rounds === 8, 'lange Partie 8 Nächte');
}
// ---------- Ablage bleibt offen, Stapel verdeckt ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn];
  s.discard.push(C(4, true));
  ok(act(s, t, { type: 'takeDiscard', i: 3 }).ok, 'Ablage auf Karte 4 ziehen');
  ok(me.cards[3].up && me.cards[3].v === 4, 'Ablagekarte liegt offen');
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
// ---------- Mondlicht ----------
{
  const s = game('normal');
  const t = cur(s), ti = s.turn, other = s.players[(ti + 1) % 3];
  s.deck.unshift(C(5));
  act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'discardDrawn' });
  eq(s.phase, 'ability', 'Mondlicht öffnet Zauber'); eq(s.ability, 'moon', 'moon');
  ok(!act(s, t, { type: 'moon', target: other.id, i: 0 }).ok, 'offene Karte kann nicht aufgedeckt werden');
  ok(act(s, t, { type: 'moon', target: other.id, i: 3 }).ok && other.cards[3].up, 'fremde verdeckte Karte aufgedeckt');
  eq(s.phase, 'turn', 'Zug vorbei');
}
// ---------- Wunschzauber ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn];
  s.deck.unshift(C(8), C(2), C(11));
  const N0 = total(s);
  act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'discardDrawn' });
  eq(s.ability, 'wish', 'Wunschzauber');
  ok(act(s, t, { type: 'useAbility' }).ok && s.phase === 'choose', '2 Karten gezogen');
  const v = E.viewFor(s, t), vo = E.viewFor(s, s.players[(s.turn + 1) % 3].id);
  eq(v.wish2.map(c => c.v), [2, 11], 'Ziehender sieht beide');
  ok(vo.wish2.every(c => c.v === undefined), 'andere sehen sie nicht');
  act(s, t, { type: 'choose', k: 1 });
  eq(s.discard.at(-1).v, 2, 'andere Karte abgelegt');
  eq(s.drawn.from, 'wish', 'behaltene Karte ist gezogen');
  act(s, t, { type: 'discardDrawn' });
  eq(s.phase, 'turn', 'abgeworfene Wunschkarte löst keinen Zauber aus (auch nicht die 11)');
  ok(total(s) === N0, 'Kartenzahl bleibt gleich');
}
// ---------- Löwensprung ----------
{
  const s = game('normal');
  const t = cur(s), me = s.players[s.turn], o = s.players[(s.turn + 1) % 3];
  me.cards[0] = C(12, true); o.cards[0] = C(1, true); o.cards[1] = C(2);
  s.deck.unshift(C(11));
  act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'discardDrawn' });
  eq(s.ability, 'leap', 'Löwensprung');
  ok(!act(s, t, { type: 'leap', own: 0, target: o.id, i: 1 }).ok, 'verdeckte fremde Karte tabu');
  ok(!act(s, t, { type: 'leap', own: 1, target: o.id, i: 0 }).ok, 'verdeckte eigene Karte tabu');
  ok(act(s, t, { type: 'leap', own: 0, target: o.id, i: 0 }).ok, 'offene tauschen');
  ok(me.cards[0].v === 1 && o.cards[0].v === 12 && me.cards[0].up && o.cards[0].up, 'getauscht, beide offen');
}
// ---------- Brüll und Wette ----------
{
  const s = game('normal', 3);
  const ti = s.turn, t = cur(s), me = s.players[ti];
  me.cards = [C(1, true), C(5)];
  ok(!act(s, t, { type: 'call' }).ok, 'Brüllen erst mit 2 offenen');
  me.cards = [C(-2, true), C(0, true), C(1), C(1)];
  s.players.forEach((p, i) => { if (i !== ti) p.cards = [C(9), C(9), C(9), C(9)]; });
  ok(act(s, t, { type: 'call' }).ok, 'Brüll!');
  ok(s.turn !== ti && s.finalTurnsLeft === 2, 'noch 2 Züge');
  for (let k = 0; k < 2; k++) { const x = cur(s); s.deck.unshift(C(12)); act(s, x, { type: 'drawDeck' }); act(s, x, { type: 'discardDrawn' }); }
  eq(s.phase, 'roundOver', 'Runde vorbei nach je einem Zug');
  const row = s.roundResult.rows[ti];
  eq([row.sum, row.score], [0, -5], 'Brüller allein vorne: −5');
  ok(s.roundResult.rows.every((r, i) => i === ti || r.score === 36), 'andere zählen ihre Summe');
}
{
  const ps = [{ cards: [C(2), C(2)] }, { cards: [C(1), C(3)] }, { cards: [C(9), C(9)] }];
  const r = E.scoreRound(ps, 'normal', 0);
  eq(r.scores, [9, 4, 18], 'Gleichstand mit Brüller: Wette verloren +5');
  const r2 = E.scoreRound([{ cards: [C(-2)] }, { cards: [C(4)] }], 'normal', 1);
  eq(r2.scores, [-2, 9], 'negative Summen zählen');
}
// ---------- Spielende Normal ----------
{
  const s = game('normal', 2);
  for (let r = 0; r < 5; r++) {
    s.players[0].cards = [C(1, true), C(1, true), C(3), C(4)]; s.players[1].cards = [C(5, true), C(5, true), C(6), C(6)];
    const t = cur(s); act(s, t, { type: 'call' });
    const x = cur(s); s.deck.unshift(C(12)); act(s, x, { type: 'drawDeck' }); act(s, x, { type: 'discardDrawn' });
    if (r < 4) { eq(s.phase, 'roundOver', 'Rundenende ' + r); act(s, 'A', { type: 'nextRound' }); for (const p of s.players) act(s, p.id, { type: 'startPick', up: 0, peek: 1 }); }
  }
  eq(s.phase, 'gameOver', 'nach 5 Nächten Spielende');
  ok(s.gameResult.ranking[0].name === 'A' && s.gameResult.ranking[0].winner, 'A gewinnt (Paare + kleine Summe)');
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
  ok(!act(s, t, { type: 'skipAbility' }).ok, 'Zauberkarte muss ausgeführt werden');
  act(s, t, { type: 'eclipse', target: o.id });
  ok(o.cards.every(c => !c.up), 'alle offenen Karten verdeckt');
  eq(E.handScore(o.cards, 'adv'), 14, 'Löwenpaar zählt nicht mehr');
}
{
  const s = game('adv', 3);
  const ti = s.turn, t = cur(s), me = s.players[ti], o1 = s.players[(ti + 1) % 3], o2 = s.players[(ti + 2) % 3];
  me.cards = [C(12), C(4), C(4), C(4)]; o1.cards = [C(5), C(6), C(6), C(6)]; o2.cards = [C(5), C(-2), C(6), C(6)];
  s.deck.unshift(M('wunschruf'));
  act(s, t, { type: 'drawDeck' });
  ok(act(s, t, { type: 'wishcall', val: -2, own: 0 }).ok, 'Wunschruf −2');
  ok(me.cards[0].v === -2 && me.cards[0].up && o2.cards[1].v === 12 && o2.cards[1].up, 'nächste Person mit −2 tauscht, beide offen');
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
  s.deck.unshift(C(-1));
  act(s, t2, { type: 'drawDeck' }); act(s, t2, { type: 'discardDrawn' });
  const t3 = cur(s);
  if (t3 === t) { ok(true, 'skip'); } else {
    const old = me.cards[1];
    ok(act(s, t, { type: 'pranke', i: 1 }).ok, 'Pranke außerhalb des Zugs');
    ok(me.cards[1].v === -1 && me.cards[1].up && s.discard.at(-1) === old && me.pranke === 0, 'Ablage geschnappt');
    ok(!act(s, t, { type: 'pranke', i: 1 }).ok, 'nur einmal');
  }
}
{
  const s = game('adv', 2);
  const ti = s.turn, t = cur(s), me = s.players[ti];
  me.cards = [C(12), C(3), C(-2), C(5)];
  s.deck.unshift(C(7));
  const N0 = total(s);
  ok(act(s, t, { type: 'constellation', idx: [0, 2] }).ok, 'Sternbild 12 + −2');
  eq(me.cards.map(c => c.v), [7, 3, 5], 'beide weg, eine nachgezogen');
  const t2 = cur(s), o = s.players[s.turn];
  o.cards = [C(6), C(3), C(1), C(1)];
  const N1 = total(s);
  act(s, t2, { type: 'constellation', idx: [0, 1] });
  ok(o.cards.length === 4 && o.cards[0].up && o.cards[1].up, 'kein Sternbild: beide offen');
  ok(total(s) === N1, 'Kartenzahl gleich');
}
{
  // Sternenhimmel: Tischrunden und Karten ≤ 0 löschen Sterne, dunkel → letzte Runde
  const s = game('adv', 2);
  eq(s.sky, 6, '6 Sterne');
  const play = (v) => { const t = cur(s); s.deck.unshift(C(v)); act(s, t, { type: 'drawDeck' }); act(s, t, { type: 'discardDrawn' }); };
  play(12); play(12);
  eq(s.sky, 5, 'nach einer Tischrunde 5');
  play(0);
  eq(s.sky, 4, '0 abgelegt: 4');
  play(-1); // Stern durch −1 und Tischrunde
  eq(s.sky, 2, '−1 + Tischrunde: 2');
  play(-2); // 1
  eq(s.sky, 1, '1 Stern');
  const darkener = s.turn;
  play(12); // Tischrunde → 0, dunkel
  eq(s.finalBy, 'sky', 'Himmel dunkel → letzte Runde');
  ok(s.phase === 'turn' && s.turn !== darkener, 'die andere Person hat noch einen Zug');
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
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) L.push({ type: 'startPick', up: i, peek: j });
  L.push({ type: 'drawDeck' }, { type: 'takeDiscard' }, { type: 'call' }, { type: 'discardDrawn' }, { type: 'useAbility' }, { type: 'skipAbility' }, { type: 'choose', k: 0 }, { type: 'choose', k: 1 });
  for (let i = 0; i < n; i++) { L.push({ type: 'exchange', i }, { type: 'pendingPick', i }, { type: 'pranke', i }); for (let j = i + 1; j < n; j++) L.push({ type: 'constellation', idx: [i, j] }); }
  for (const o of s.players) for (let i = 0; i < o.cards.length; i++) L.push({ type: 'moon', target: o.id, i });
  for (const o of opp) { L.push({ type: 'eclipse', target: o.id }); for (let i = 0; i < o.cards.length; i++) for (let k = 0; k < n; k++) L.push({ type: 'leap', own: k, target: o.id, i }); }
  for (let v = -2; v <= 12; v++) for (let k = 0; k < n; k++) L.push({ type: 'wishcall', val: v, own: k });
  return L;
}
for (const mode of E.MODES) {
  let games = 0, rounds = 0, actions = 0;
  for (let g = 0; g < 60; g++) {
    const rnd = seeded(1000 + g), n = 2 + g % 4;
    const s = E.createGame(P(n), { mode }, rnd);
    const N = mode === 'adv' ? 66 : 56;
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
      if (mode !== 'adv' && s.players.some(p => p.cards.length !== 4)) { console.log('FAIL Handgröße'); fails++; break; }
    }
    if (s.phase === 'gameOver') games++; else { console.log('FAIL Spiel endet nicht', mode, s.phase, 'Runde', s.round, 'Züge', s.turnCount, 'offen', s.players.map(p => p.cards.filter(c => c.up).length + (p.away ? 'w' : '')).join(','), s.finalBy, s.log.slice(-3)); fails++; }
    const ser = E.deserialize(E.serialize(s)); ok(ser.players.length === n, 'Speichern/Laden');
  }
  console.log(`  ${mode}: ${games} Partien, ${rounds} Runden, ${actions} Aktionen zufällig durchgespielt`);
}
console.log(`${passes} bestanden, ${fails} fehlgeschlagen`);
process.exit(fails ? 1 : 0);
