import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Deck
const d = E.buildDeck(); assert.equal(d.length, 52);
const cnt = v => d.filter(c => c.v === v).length;
assert.equal(cnt(0), 2); assert.equal(cnt(13), 2); for (let v = 1; v <= 12; v++) assert.equal(cnt(v), 4);

// Scoring
const P = arr => ({ cards: arr.map(v => ({ v })) });
// Anleitung: kleinste Summe -> 0; Ansager nicht kleinste -> Summe + 5
let r = E.scoreRound([P([1,2]), P([0,3]), P([5])], 0); assert.deepEqual(r.scores, [0, 3, 5]); // Gleichstand mit Ansager -> nur Ansager 0
r = E.scoreRound([P([5]), P([1])], 0); assert.deepEqual(r.scores, [10, 0]);
r = E.scoreRound([P([9]), P([2]), P([2])], 0); assert.deepEqual(r.scores, [14, 0, 0]); // Gleichstand ohne Ansager -> alle 0
r = E.scoreRound([P([12,12,13,13]), P([1]), P([2])], null); assert.deepEqual(r.scores, [0, 50, 50]);
r = E.scoreRound([P([12,12,13,13]), P([1]), P([2])], 1); assert.deepEqual(r.scores, [0, 50, 50]); // unabhängig vom Ansager
r = E.scoreRound([P([3]), P([4])], null); assert.deepEqual(r.scores, [0, 4]);

// Full flow
const s = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'}], rnd);
assert.equal(s.phase, 'peek'); assert.equal(s.deck.length, 52 - 12 - 1);
assert.equal(E.applyAction(s, 'a', {type:'initPeek', idx:[0,0]}).ok, false);
let res = E.applyAction(s, 'a', {type:'initPeek', idx:[0,1]}); assert.equal(res.reveals.length, 2);
E.applyAction(s, 'b', {type:'initPeek', idx:[2,3]}); E.applyAction(s, 'c', {type:'initPeek', idx:[0,3]});
assert.equal(s.phase, 'turn');
const cur = () => s.players[s.turn].id;
// view hides cards
const v = E.viewFor(s, 'a'); assert.ok(v.players.every(p => p.cards.every(c => c.v === undefined)));
// draw + single exchange
let t = cur(); E.applyAction(s, t, {type:'drawDeck'});
assert.equal(E.viewFor(s, t === 'a' ? 'b' : 'a').drawn.v, undefined);
const drawnId = s.drawn.card.id; const old = s.players[s.turn].cards[0];
E.applyAction(s, t, {type:'exchange', idx:[0]});
const tp = s.players.find(p => p.id === t);
assert.equal(tp.cards[0].id, drawnId); assert.equal(tp.cards[0].up, false); assert.equal(s.discard.at(-1), old);
// Ablage nehmen: muss getauscht werden, liegt dann verdeckt
t = cur(); E.applyAction(s, t, {type:'takeDiscard'});
assert.equal(E.applyAction(s, t, {type:'discardDrawn'}).ok, false);
E.applyAction(s, t, {type:'exchange', idx:[1]});
assert.equal(s.players.find(p=>p.id===t).cards[1].up, false);
// forced multi exchange success
t = cur(); let pl = s.players[s.turn];
pl.cards[0].v = 5; pl.cards[2].v = 5; E.applyAction(s, t, {type:'drawDeck'});
E.applyAction(s, t, {type:'exchange', idx:[0,2]}); assert.equal(pl.cards.length, 3); assert.equal(s.discard.at(-1).v, 5);
// keine Zwillinge: Karten wieder verdeckt, gezogene Karte kommt zusätzlich verdeckt auf die Hand
t = cur(); pl = s.players[s.turn]; pl.cards[0].v=1; pl.cards[1].v=2; pl.cards[2].v=3;
E.applyAction(s, t, {type:'drawDeck'}); const dId = s.drawn.card.id; E.applyAction(s, t, {type:'exchange', idx:[0,1,2]});
assert.equal(pl.cards.length, 5); assert.ok(pl.cards.every(c => !c.up)); assert.equal(pl.cards.at(-1).id, dId); assert.notEqual(s.discard.at(-1)?.id, dId);
// ability: force a 9 on top of deck
t = cur(); s.deck[0].v = 9; E.applyAction(s, t, {type:'drawDeck'}); E.applyAction(s, t, {type:'discardDrawn'});
assert.equal(s.phase, 'ability');
const other = s.players.find(p => p.id !== t);
const fi = other.cards.findIndex(c => !c.up);
res = E.applyAction(s, t, {type:'spy', target: other.id, i: fi}); assert.equal(res.reveals[0].to, t);
// swap
t = cur(); s.deck[0].v = 11; E.applyAction(s, t, {type:'drawDeck'}); E.applyAction(s, t, {type:'discardDrawn'});
pl = s.players[s.turn]; const o2 = s.players[(s.turn+1)%3]; const a1 = pl.cards[0], b1 = o2.cards[1];
E.applyAction(s, t, {type:'swap', own:0, target:o2.id, i:1}); assert.equal(pl.cards[0], b1); assert.equal(o2.cards[1], a1);
// call
const callerIdx = s.turn; t = cur(); E.applyAction(s, t, {type:'call'}); assert.equal(s.caller, callerIdx);
assert.equal(E.applyAction(s, cur(), {type:'call'}).ok, false);
for (let k = 0; k < 2; k++) { const u = cur(); E.applyAction(s, u, {type:'drawDeck'}); E.applyAction(s, u, {type:'exchange', idx:[0]}); }
assert.equal(s.phase, 'roundOver'); console.log(s.roundResult.rows);
const nx = s.roundResult.nextStart; E.applyAction(s, 'a', {type:'nextRound'}); assert.equal(s.round, 2); assert.equal(s.turn, nx);

// Stapel leer -> Ablage wird neu gemischt
const k = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'}], rnd); k.players.forEach(p=>p.peeked=true); k.phase='turn'; k.turn=0;
k.discard.push(...k.deck.splice(0)); const top = k.discard.at(-1);
assert.equal(E.applyAction(k, 'a', {type:'drawDeck'}).ok, true); assert.equal(k.discard.length, 1); assert.equal(k.discard[0], top); assert.ok(k.deck.length > 0);
// genau 100 -> 50 (jedes Mal), Spielende ab 101, Gleichstand: alle gewinnen
const g = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'}], rnd);
g.players[0].total = 90; g.players[1].total = 95; g.players[2].total = 40; g.players.forEach(p=>p.peeked=true); g.phase='turn';
g.players[0].cards = [10,0,0,0].map((v,i)=>({id:'x'+i,v,up:false})); g.players[1].cards=[6,0,0,0].map((v,i)=>({id:'y'+i,v,up:false})); g.players[2].cards=[5,5,0,0].map((v,i)=>({id:'z'+i,v,up:false}));
g.turn = 0; E.applyAction(g, 'a', {type:'call'});
for (const id of ['b','c']) { E.applyAction(g, id, {type:'drawDeck'}); g.drawn.card.v = 13; E.applyAction(g, id, {type:'discardDrawn'}); if (g.phase==='ability') E.applyAction(g, id, {type:'skipAbility'}); }
// Summen: A 10, B 6, C 10 -> B gewinnt (0); A Ansager +5 = 15 -> 105; C 10 -> 50
assert.deepEqual(g.roundResult.rows.map(r=>r.score), [15, 0, 10]);
assert.equal(g.players[2].total, 50); assert.equal(g.phase, 'gameOver');
assert.equal(g.roundResult.nextStart, 1);
assert.deepEqual(g.gameResult.ranking.filter(r=>r.winner).map(r=>r.name).sort(), ['C']);
// serialize roundtrip
const g2 = E.deserialize(E.serialize(g)); assert.equal(g2.players[2].total, 50);

// random fuzz: many games complete
for (let n = 2; n <= 5; n++) for (let rep = 0; rep < 50; rep++) {
  const ids = [...Array(n)].map((_, i) => ({ id: 'p'+i, name: 'P'+i }));
  const st = E.createGame(ids, rnd); let steps = 0;
  while (st.phase !== 'gameOver' && steps++ < 200000) {
    if (st.phase === 'peek') { st.players.forEach(p => E.applyAction(st, p.id, {type:'initPeek', idx:[0,1]})); continue; }
    if (st.phase === 'roundOver') { E.applyAction(st, 'p0', {type:'nextRound'}); continue; }
    const id = st.players[st.turn].id, me = st.players[st.turn]; const x = rnd();
    let ok;
    if (st.phase === 'turn') ok = E.applyAction(st, id, x < 0.05 ? {type:'call'} : x < 0.3 ? {type:'takeDiscard'} : {type:'drawDeck'});
    else if (st.phase === 'drawn') ok = (st.drawn.from === 'deck' && x < 0.4) ? E.applyAction(st, id, {type:'discardDrawn'})
      : E.applyAction(st, id, {type:'exchange', idx: x < 0.8 ? [Math.floor(rnd()*me.cards.length)] : [0, me.cards.length-1]});
    else if (st.phase === 'ability') ok = E.applyAction(st, id, {type:'skipAbility'});
    if (!ok.ok && !['Es wurde schon „Einhorn“ gerufen','Ablage leer'].includes(ok.error)) throw new Error(ok.error + ' ' + st.phase);
    const total = st.deck.length + st.discard.length + st.players.reduce((s,p)=>s+p.cards.length,0) + (st.drawn?1:0);
    if (st.phase !== 'roundOver' && st.phase !== 'gameOver') assert.equal(total, 52);
  }
  assert.equal(st.phase, 'gameOver');
}
// Manipulierte Eingaben
const m = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'}], rnd);
for (const bad of [null, 'x', {type:'initPeek', idx:'01'}, {type:'initPeek', idx:[0,'1']}, {type:'initPeek', idx:[0,1.5]}, {type:'spy', i:-1, target:'b'}, {type:'swap', own:'0', i:0, target:'b'}, {type:'exchange'}])
  assert.equal(E.applyAction(m, 'a', bad).ok, false);
assert.equal(E.applyAction(m, 'zz', {type:'drawDeck'}).ok, false);
// Ablage direkt tauschen (Wischgeste)
const d2 = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'}], rnd); d2.players.forEach(p=>p.peeked=true); d2.phase='turn'; d2.turn=0;
const topId = d2.discard.at(-1).id; const oldId = d2.players[0].cards[2].id;
assert.equal(E.applyAction(d2, 'a', {type:'takeDiscard', idx:[2]}).ok, true);
assert.equal(d2.players[0].cards[2].id, topId); assert.equal(d2.discard.at(-1).id, oldId); assert.equal(d2.turn, 1);
assert.equal(E.applyAction(d2, 'b', {type:'takeDiscard', idx:[9]}).ok, false); assert.equal(d2.phase, 'turn');
console.log('ALL OK');

// Verdeckte Karten dürfen über ihre ID nichts verraten; jede Karte hat ihr Exemplar k
{
  const g2 = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'}], Math.random);
  const all = [...g2.deck, ...g2.discard, ...g2.players.flatMap(p => p.cards)];
  assert.equal(all.length, 52);
  assert.ok(all.every(c => /^x[0-9a-z]+$/.test(c.id)), 'IDs undurchsichtig');
  assert.equal(new Set(all.map(c => c.id)).size, 52);
  assert.equal(new Set(all.map(c => c.v + '.' + c.k)).size, 52, 'jede Karte einzigartig');
  const vw = E.viewFor(g2, 'a');
  assert.ok(vw.players[1].cards.every(c => c.v === undefined && c.k === undefined));
  console.log('IDs/Exemplare OK');
}

// Zwillinge, Effekte, Emojis
{
  const g = E.createGame([{id:'a',name:'A'},{id:'b',name:'B'}], Math.random);
  g.players.forEach(p => p.peeked = true); g.phase = 'turn'; g.turn = 0;
  const me = g.players[0];
  me.cards[0].v = 5; me.cards[1].v = 5; me.cards[2].v = 5;
  assert.ok(E.applyAction(g, 'a', { type: 'drawDeck' }).ok);
  assert.equal(g.fx.kind, 'draw');
  assert.ok(E.applyAction(g, 'a', { type: 'exchange', idx: [0, 1, 2] }).ok);
  assert.equal(me.cards.length, 2, 'Drillinge → nur noch 2 Karten');
  assert.ok(g.fx.kind === 'exchange' && g.fx.set && g.fx.ok);
  const vw = E.viewFor(g, 'b'); assert.equal(vw.fx.kind, 'exchange'); assert.equal(vw.fx.v, undefined);
  assert.ok(E.applyAction(g, 'b', { type: 'emote', e: 3 }).ok);
  assert.equal(E.viewFor(g, 'a').emote.e, 3);
  assert.ok(!E.applyAction(g, 'b', { type: 'emote', e: 3 }).ok, 'Spam-Schutz');
  assert.ok(!E.applyAction(g, 'a', { type: 'emote', e: 99 }).ok);
  console.log('Zwillinge/Effekte/Emojis OK');
}

// Sicherheit: nach dem Neumischen haben die Karten neue IDs (sonst wären auf der Ablage gesehene Werte wiedererkennbar)
{
  const s = E.createGame([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
  E.startRound(s, 0);
  const seen = new Set(s.deck.map(c => c.id));
  s.discard.push(...s.deck.splice(0, s.deck.length - 1));
  const before = new Set(s.discard.map(c => c.id));
  // Stapel leer ziehen, damit neu gemischt wird
  s.deck.length = 0; s.phase = 'turn';
  const t = s.players[s.turn].id;
  const r = E.applyAction(s, t, { type: 'drawDeck' });
  if (!r.ok) throw new Error('drawDeck nach leerem Stapel: ' + r.error);
  const reused = s.deck.filter(c => before.has(c.id)).length;
  if (reused) throw new Error(reused + ' Karten-IDs nach dem Mischen wiederverwendet');
  console.log('Neue IDs nach dem Mischen OK');
}

// Hausregel: unbenutzte Aktionskarte von der Ablage nutzen, danach verbraucht
{
  const s = E.createGame([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
  E.startRound(s, 0); s.phase = 'turn';
  const t = s.players[s.turn].id;
  if (E.viewFor(s, t).discardUsable) throw new Error('Startkarte der Ablage darf nicht nutzbar sein');
  s.discard.push({ id: 'zz', v: 9, k: 0, up: true }); // aus einer Hand getauschte Spy-Karte
  if (!E.viewFor(s, t).discardUsable) throw new Error('Spy auf der Ablage sollte nutzbar sein');
  let r = E.applyAction(s, t, { type: 'useDiscard' });
  if (!r.ok || s.phase !== 'ability' || s.ability !== 'spy') throw new Error('useDiscard: ' + (r.error || s.phase));
  E.applyAction(s, t, { type: 'skipAbility' });
  const t2 = s.players[s.turn].id;
  r = E.applyAction(s, t2, { type: 'useDiscard' });
  if (r.ok) throw new Error('verbrauchte Karte durfte erneut genutzt werden');
  // Gezogene Aktionskarte abgeworfen, Aktion übersprungen: der Nächste darf sie nutzen
  const t3 = s.players[s.turn].id;
  s.deck.unshift({ id: 'yy', v: 11, k: 0, up: false });
  E.applyAction(s, t3, { type: 'drawDeck' }); E.applyAction(s, t3, { type: 'discardDrawn' });
  if (s.phase !== 'ability') throw new Error('Swap-Aktion nach Abwerfen erwartet');
  E.applyAction(s, t3, { type: 'skipAbility' });
  const t4 = s.players[s.turn].id;
  if (!E.viewFor(s, t4).discardUsable) throw new Error('übersprungene Aktion sollte für den Nächsten nutzbar sein');
  r = E.applyAction(s, t4, { type: 'useDiscard' });
  if (!r.ok || s.ability !== 'swap') throw new Error('useDiscard nach Überspringen: ' + r.error);
  console.log('Hausregel Aktion von der Ablage OK');
}

// Spieler überspringen
{
  const st = E.createGame([{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }], () => 0);
  st.turn = 0; st.startIdx = 0;
  assert.equal(E.applyAction(st, 'a', { type: 'initPeek', idx: [0, 1] }).ok, true);
  assert.equal(E.applyAction(st, 'a', { type: 'skipPlayer', target: 'b' }).ok, true);
  assert.equal(E.applyAction(st, 'c', { type: 'initPeek', idx: [0, 1] }).ok, true);
  assert.equal(st.phase, 'turn'); assert.equal(st.turn, 0);
  // A zieht und wirft ab -> B wird übersprungen, C ist dran
  E.applyAction(st, 'a', { type: 'drawDeck' });
  if (st.phase === 'drawn') E.applyAction(st, 'a', { type: 'discardDrawn' });
  if (st.phase === 'ability') E.applyAction(st, 'a', { type: 'skipAbility' });
  assert.equal(st.turn, 2);
  assert.equal(E.applyAction(st, 'b', { type: 'drawDeck' }).ok, false);
  // nicht unter 2 aktive Spieler
  assert.equal(E.applyAction(st, 'a', { type: 'skipPlayer', target: 'c' }).ok, false);
  // C ruft Einhorn: nur A hat noch einen Zug, B zählt als gespielt
  assert.equal(E.applyAction(st, 'c', { type: 'call' }).ok, true);
  assert.equal(st.turn, 0);
  E.applyAction(st, 'a', { type: 'drawDeck' });
  if (st.phase === 'drawn') E.applyAction(st, 'a', { type: 'discardDrawn' });
  if (st.phase === 'ability') E.applyAction(st, 'a', { type: 'skipAbility' });
  assert.equal(st.phase, 'roundOver');
  assert.equal(st.roundResult.rows[1].winner, false);
  // B kommt zurück
  assert.equal(E.applyAction(st, 'b', { type: 'back' }).ok, true);
  assert.equal(st.players[1].away, false);
  // Überspringen, während der Spieler am Zug ist und schon gezogen hat
  E.applyAction(st, 'a', { type: 'nextRound' });
  for (const id of ['a', 'b', 'c']) E.applyAction(st, id, { type: 'initPeek', idx: [0, 1] });
  const cur = st.turn, id = st.players[cur].id, host = st.players[(cur + 1) % 3].id;
  E.applyAction(st, id, { type: 'drawDeck' });
  const d = st.discard.length;
  assert.equal(E.applyAction(st, host, { type: 'skipPlayer', target: id }).ok, true);
  assert.equal(st.discard.length, d + 1); assert.equal(st.drawn, null);
  assert.notEqual(st.turn, cur); assert.equal(st.phase, 'turn');
  console.log('Spieler überspringen OK');
}
