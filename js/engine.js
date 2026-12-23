// Spiel-Engine: reine Logik, läuft nur beim Gastgeber (autoritativ).
// Regeln nach der offiziellen deutschen Spielanleitung (Smiling Monster Games, 2016).

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const GAME_LIMIT = 100;

export function abilityOf(v) {
  if (v === 7 || v === 8) return 'peek';
  if (v === 9 || v === 10) return 'spy';
  if (v === 11 || v === 12) return 'swap';
  return null;
}

export function buildDeck() {
  const deck = [];
  let id = 0;
  const add = (v, n) => { for (let i = 0; i < n; i++) deck.push({ id: 'c' + (id++), v, k: i, up: false }); };
  add(0, 2);
  for (let v = 1; v <= 12; v++) add(v, 4);
  add(13, 2);
  return deck; // 52 Karten
}

// Kryptografisch sicherer Zufall: Mischreihenfolge und Karten-IDs lassen sich nicht vorhersagen
export const secureRnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
export function shuffle(arr, rnd = secureRnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isKamikaze(cards) {
  if (cards.length !== 4) return false;
  const vs = cards.map(c => c.v).sort((a, b) => a - b);
  return vs[0] === 12 && vs[1] === 12 && vs[2] === 13 && vs[3] === 13;
}

export const handSum = cards => cards.reduce((s, c) => s + c.v, 0);

function newIds(state) {
  const used = new Set();
  for (const p of state.players) for (const c of p.cards) used.add(c.id);
  for (const c of state.discard) used.add(c.id);
  for (const c of state.deck) { let t; do { t = 'x' + Math.floor(secureRnd() * 2 ** 40).toString(36); } while (used.has(t)); used.add(t); c.id = t; }
}
export function createGame(players, rnd = secureRnd) {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new Error('2–5 Spieler');
  const state = {
    rnd,
    players: players.map(p => ({ id: p.id, name: p.name, cards: [], total: 0, resetUsed: false, peeked: false, history: [] })),
    deck: [], discard: [], turn: 0, startIdx: Math.floor(rnd() * players.length),
    phase: 'lobby', drawn: null, caller: null, finalTurnsLeft: 0, round: 0,
    log: [], roundResult: null, gameResult: null, seq: 0,
    gid: Math.floor(rnd() * 2 ** 40).toString(36) + Date.now().toString(36),
  };
  startRound(state, state.startIdx);
  return state;
}

function log(state, msg) {
  state.log.push(msg);
  if (state.log.length > 40) state.log.shift();
}

export function startRound(state, startIdx) {
  state.round += 1;
  state.fx = null;
  state.deck = shuffle(buildDeck(), state.rnd);
  // Karten-IDs zufällig und undurchsichtig, damit verdeckte Karten nichts über ihren Wert verraten
  newIds(state);
  state.discard = [];
  for (const p of state.players) {
    p.cards = state.deck.splice(0, 4);
    p.peeked = !!p.away; // übersprungene Spieler werden nicht abgewartet
  }
  const first = state.deck.shift();
  first.up = true;
  first.used = true; // Fähigkeit dieser Karte gilt nicht
  state.discard.push(first);
  state.startIdx = startIdx;
  state.turn = startIdx;
  state.phase = 'peek';
  state.drawn = null;
  state.caller = null;
  state.finalTurnsLeft = 0;
  state.roundResult = null;
  log(state, `Runde ${state.round}: Jeder sieht sich 2 eigene Karten an.`);
}

const idxOf = (state, pid) => state.players.findIndex(p => p.id === pid);
// Öffentlich sichtbarer Effekt der letzten Aktion (für Animationen bei allen Spielern)
const fx = (state, o) => { state.fxn = (state.fxn || 0) + 1; state.fx = { n: state.fxn, ...o }; };
// neue Reaktionen nur hinten anhängen (die Nummern werden übertragen)
export const EMOTES = ['😀', '😂', '😍', '😮', '😢', '😡', '👍', '👎', '🔥', '🦄',
  '😱', '🙀', '😨', '😳', '🫣', '🤯',      // entsetzt
  '🥰', '😘', '🫶', '💖', '🤗', '🥺',      // süß & verliebt
  '🥳', '🤩', '🎉', '🙌', '💃', '😆',      // Freude
  '😏', '🤔', '🙈', '😴', '🍀', '👑'];
const err = e => ({ ok: false, error: e });

// Führt eine Aktion aus. Rückgabe: { ok, error?, reveals: [{to, cardId, v, owner}] }
const isIdx = x => Number.isInteger(x) && x >= 0 && x < 64;
function validAction(a) {
  if (!a || typeof a !== 'object' || typeof a.type !== 'string') return false;
  if ('idx' in a && !(Array.isArray(a.idx) && a.idx.length <= 64 && a.idx.every(isIdx))) return false;
  if ('i' in a && !isIdx(a.i)) return false;
  if ('own' in a && !isIdx(a.own)) return false;
  if ('target' in a && typeof a.target !== 'string') return false;
  return true;
}

export function applyAction(state, pid, a) {
  if (!validAction(a)) return err('Ungültige Aktion');
  if (['initPeek', 'exchange'].includes(a.type) && !Array.isArray(a.idx)) return err('Ungültige Aktion');
  if (['peek', 'spy'].includes(a.type) && !isIdx(a.i)) return err('Ungültige Aktion');
  if (a.type === 'swap' && !(isIdx(a.i) && isIdx(a.own))) return err('Ungültige Aktion');
  const pi = idxOf(state, pid);
  if (pi < 0) return err('Unbekannter Spieler');
  const me = state.players[pi];
  const reveals = [];
  const name = me.name;

  if (a.type === 'emote') {
    if (!Number.isInteger(a.e) || a.e < 0 || a.e >= EMOTES.length) return err('Ungültige Aktion');
    const now = Date.now();
    if (me.emoteAt && now - me.emoteAt < 600) return err('Langsam 🙂');
    me.emoteAt = now;
    state.emoten = (state.emoten || 0) + 1;
    state.emote = { n: state.emoten, p: pi, e: a.e };
    return done(state, reveals);
  }

  if (a.type === 'initPeek') {
    if (state.phase !== 'peek') return err('Nicht jetzt');
    if (me.peeked) return err('Schon angesehen');
    const idx = [...new Set(a.idx)];
    if (idx.length !== 2 || idx.some(i => !me.cards[i])) return err('Wähle genau 2 Karten');
    for (const i of idx) reveals.push({ to: pid, owner: pid, cardId: me.cards[i].id, v: me.cards[i].v, k: me.cards[i].k });
    me.peeked = true;
    log(state, `${name} hat sich 2 Karten angesehen.`);
    if (state.players.every(p => p.peeked)) beginTurns(state);
    return done(state, reveals);
  }

  // Wieder mitspielen nach dem Überspringen
  if (a.type === 'back') {
    if (!me.away) return err('Nicht jetzt');
    me.away = false;
    log(state, `${name} spielt wieder mit. 👋`);
    return done(state, reveals);
  }

  // Gastgeber überspringt einen Spieler, der das Spiel verlassen hat (Berechtigung prüft net.js)
  if (a.type === 'skipPlayer') {
    if (!['peek', 'turn', 'drawn', 'ability'].includes(state.phase)) return err('Nicht jetzt');
    const ti = idxOf(state, a.target);
    if (ti < 0 || ti === pi) return err('Unbekannter Spieler');
    const t = state.players[ti];
    if (t.away) return err('Wird schon übersprungen');
    if (state.players.filter(p => !p.away).length <= 2) return err('Mindestens 2 Spieler müssen weiterspielen');
    t.away = true;
    log(state, `${t.name} wird übersprungen. ⏭`);
    if (state.phase === 'peek') {
      t.peeked = true;
      if (state.players.every(p => p.peeked)) beginTurns(state);
    } else if (state.turn === ti) {
      // eine gezogene Karte landet offen auf der Ablage, ihre Aktion verfällt
      if (state.drawn) { const c = state.drawn.card; c.up = true; c.used = true; state.discard.push(c); state.drawn = null; }
      fx(state, { kind: 'skip', p: ti });
      endTurn(state);
    }
    return done(state, reveals);
  }

  if (state.phase === 'roundOver' && a.type === 'nextRound') {
    startRound(state, state.roundResult.nextStart);
    return done(state, reveals);
  }

  if (me.away) return err('Du wirst gerade übersprungen');
  if (pi !== state.turn) return err('Du bist nicht am Zug');

  switch (a.type) {
    case 'drawDeck': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (!state.deck.length) reshuffle(state);
      if (!state.deck.length) return err('Keine Karten mehr im Stapel');
      const c = state.deck.shift();
      state.drawn = { card: c, from: 'deck' };
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'deck' });
      log(state, `${name} zieht vom Stapel.`);
      return done(state, reveals);
    }
    case 'takeDiscard': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (!state.discard.length) return err('Ablage leer');
      if (a.idx && (!a.idx.length || a.idx.some(i => !me.cards[i]))) return err('Wähle eigene Karten');
      const c = state.discard.pop();
      state.drawn = { card: c, from: 'discard' };
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'discard' });
      log(state, `${name} nimmt die ${c.v} von der Ablage.`);
      if (a.idx) return applyAction(state, pid, { type: 'exchange', idx: a.idx }); // Ablage direkt auf eigene Karte gezogen
      return done(state, reveals);
    }
    case 'useDiscard': {
      // Hausregel: unbenutzte Aktionskarte oben auf der Ablage statt eines normalen Zugs nutzen
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const top = state.discard[state.discard.length - 1];
      const ab = top && abilityOf(top.v);
      if (!ab || top.used) return err('Diese Karte hat keine nutzbare Aktion');
      top.used = true;
      state.phase = 'ability'; state.ability = ab;
      fx(state, { kind: 'useDiscard', p: pi });
      log(state, `${name} nutzt die ${top.v} von der Ablage.`);
      return done(state, reveals);
    }
    case 'call': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (state.caller !== null) return err('Es wurde schon „Einhorn“ gerufen');
      state.caller = pi;
      fx(state, { kind: 'call', p: pi });
      state.finalTurnsLeft = state.players.length - 1;
      log(state, `${name} ruft EINHORN! 🦄 Alle anderen haben noch einen Zug.`);
      state.turn = pi;
      advance(state);
      return done(state, reveals);
    }
    case 'discardDrawn': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      if (state.drawn.from !== 'deck') return err('Karte von der Ablage muss getauscht werden');
      const c = state.drawn.card;
      c.up = true; c.used = true; // Aktion wird jetzt genutzt; beim Überspringen wieder frei (skipAbility)
      state.discard.push(c);
      state.drawn = null;
      fx(state, { kind: 'discard', p: pi });
      const ab = abilityOf(c.v);
      log(state, `${name} wirft eine ${c.v} ab.`);
      if (ab) { state.phase = 'ability'; state.ability = ab; state.abFree = true; return done(state, reveals); }
      endTurn(state);
      return done(state, reveals);
    }
    case 'exchange': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      const idx = [...new Set(a.idx)].sort((x, y) => x - y);
      if (!idx.length || idx.some(i => !me.cards[i])) return err('Wähle eigene Karten');
      const nc = state.drawn.card;
      const from = state.drawn.from;
      nc.up = false; // neue Karte liegt immer verdeckt in der Auslage (auch von der Ablage)
      state.drawn = null;
      if (idx.length === 1) {
        const old = me.cards[idx[0]];
        old.up = true;
        me.cards[idx[0]] = nc;
        state.discard.push(old);
        fx(state, { kind: 'exchange', p: pi, idx, from, ok: true });
        log(state, `${name} tauscht Karte ${idx[0] + 1} und wirft eine ${old.v} ab.`);
      } else {
        const sel = idx.map(i => me.cards[i]);
        const match = sel.every(c => c.v === sel[0].v);
        if (match) {
          for (const c of sel) { c.up = true; state.discard.push(c); }
          const keep = me.cards.filter((c, i) => !idx.includes(i) || i === idx[0]);
          keep[keep.indexOf(me.cards[idx[0]])] = nc;
          me.cards = keep;
          fx(state, { kind: 'exchange', p: pi, idx, from, ok: true, set: true });
          log(state, `${name} legt Zwillinge ab: ${sel.length}× ${sel[0].v} – nur noch ${me.cards.length} Karten.`);
        } else {
          // Keine Zwillinge (Hausregel): Karten wieder verdecken, die gezogene Karte kommt zusätzlich verdeckt auf die Hand
          for (const c of sel) c.up = false;
          nc.up = false;
          me.cards.push(nc);
          fx(state, { kind: 'exchange', p: pi, idx, from, ok: false, set: true, add: me.cards.length - 1 });
          log(state, `${name}: keine Zwillinge (${sel.map(c => c.v).join(', ')}) – Karten wieder verdeckt, die gezogene Karte kommt dazu (jetzt ${me.cards.length} Karten).`);
        }
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'peek': {
      if (state.phase !== 'ability' || state.ability !== 'peek') return err('Nicht jetzt');
      const c = me.cards[a.i];
      if (!c) return err('Wähle eine eigene Karte');
      reveals.push({ to: pid, owner: pid, cardId: c.id, v: c.v, k: c.k });
      fx(state, { kind: 'peek', p: pi, i: a.i });
      log(state, `${name} sieht sich die eigene Karte ${a.i + 1} an.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'spy': {
      if (state.phase !== 'ability' || state.ability !== 'spy') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi) return err('Wähle einen Mitspieler');
      const c = state.players[ti].cards[a.i];
      if (!c) return err('Wähle eine Karte');
      reveals.push({ to: pid, owner: a.target, cardId: c.id, v: c.v, k: c.k });
      fx(state, { kind: 'spy', p: pi, tp: ti, ti: a.i });
      log(state, `${name} späht bei ${state.players[ti].name} (Karte ${a.i + 1}).`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'swap': {
      if (state.phase !== 'ability' || state.ability !== 'swap') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi) return err('Wähle einen Mitspieler');
      const other = state.players[ti];
      if (!me.cards[a.own] || !other.cards[a.i]) return err('Ungültige Karte');
      [me.cards[a.own], other.cards[a.i]] = [other.cards[a.i], me.cards[a.own]];
      fx(state, { kind: 'swap', p: pi, own: a.own, tp: ti, ti: a.i });
      log(state, `${name} tauscht blind die eigene Karte ${a.own + 1} mit Karte ${a.i + 1} von ${other.name}.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'skipAbility': {
      if (state.phase !== 'ability') return err('Nicht jetzt');
      // Hausregel: übersprungene Aktion bleibt für den Nächsten auf der Ablage nutzbar
      const top = state.discard[state.discard.length - 1];
      if (state.abFree && top && abilityOf(top.v) === state.ability) top.used = false;
      log(state, `${name} verzichtet auf die Fähigkeit – die Karte bleibt für die anderen nutzbar.`);
      endTurn(state);
      return done(state, reveals);
    }
  }
  return err('Unbekannte Aktion');
}

function done(state, reveals) {
  state.seq++;
  return { ok: true, reveals };
}

// Nachziehstapel leer: oberste Ablagekarte bleibt liegen, der Rest wird gemischt und wird neuer Stapel
function reshuffle(state) {
  if (state.discard.length < 2) return;
  const top = state.discard.pop();
  state.deck = shuffle(state.discard.map(c => { c.up = false; c.used = false; return c; }), state.rnd);
  // neue IDs: sonst ließen sich Karten wiedererkennen, deren Wert man auf der Ablage gesehen hat
  newIds(state);
  state.discard = [top];
  log(state, 'Stapel leer – die Ablage wurde neu gemischt.');
}

function endTurn(state) {
  state.ability = null; state.abFree = false;
  if (state.caller !== null) {
    state.finalTurnsLeft--;
    if (state.finalTurnsLeft <= 0) return endRound(state);
  }
  state.phase = 'turn';
  advance(state);
}
// Zum nächsten Spieler, übersprungene auslassen (deren letzter Zug nach „Einhorn“ zählt als gespielt)
function advance(state) {
  const n = state.players.length;
  for (let k = 0; k < n; k++) {
    state.turn = (state.turn + 1) % n;
    if (!state.players[state.turn].away) return;
    if (state.caller !== null && --state.finalTurnsLeft <= 0) return endRound(state);
  }
}
function beginTurns(state) {
  state.phase = 'turn';
  if (state.players[state.turn].away) { state.turn = (state.turn + state.players.length - 1) % state.players.length; advance(state); }
  log(state, `${state.players[state.turn].name} beginnt.`);
}

export function scoreRound(players, caller) {
  const sums = players.map(p => handSum(p.cards));
  const kami = players.findIndex(p => !p.away && isKamikaze(p.cards));
  const scores = sums.slice();
  const notes = players.map(() => []);
  let winners;
  if (kami >= 0) {
    // Kamikaze: 0 Punkte für ihn, 50 für alle anderen – unabhängig davon, wer angesagt hat
    for (let i = 0; i < players.length; i++) scores[i] = i === kami ? 0 : 50;
    notes[kami].push('Kamikaze! Alle anderen 50');
    winners = [kami];
  } else {
    // übersprungene Spieler behalten ihre Kartensumme, können die Runde aber nicht gewinnen
    const active = sums.map((v, i) => i).filter(i => !players[i].away);
    const min = Math.min(...active.map(i => sums[i]));
    const tied = active.filter(i => sums[i] === min);
    if (caller !== null && tied.includes(caller)) winners = [caller]; // Ansager im Gleichstand gewinnt allein
    else winners = tied;
    for (const i of winners) { scores[i] = 0; notes[i].push('Kleinste Summe → 0'); }
    if (caller !== null && !winners.includes(caller)) { scores[caller] = sums[caller] + 5; notes[caller].push('Einhorn ohne kleinste Summe +5'); }
  }
  return { sums, scores, notes, kami, winners };
}

function endRound(state) {
  for (const p of state.players) for (const c of p.cards) c.up = true;
  const { sums, scores, notes, winners } = scoreRound(state.players, state.caller);
  const rows = state.players.map((p, i) => {
    const before = p.total;
    let after = p.total + scores[i];
    if (after === GAME_LIMIT) { after = 50; notes[i].push('Genau 100 → 50'); }
    p.total = after;
    p.history.push(scores[i]);
    return { name: p.name, sum: sums[i], score: scores[i], before, total: after, notes: notes[i], winner: winners.includes(i) };
  });
  // Nächster Startspieler: Rundengewinner; bei mehreren der mit dem kleinsten Gesamtstand; dann Zufall
  const minTotal = Math.min(...winners.map(i => state.players[i].total));
  const cand = winners.filter(i => state.players[i].total === minTotal);
  const nextStart = cand[Math.floor((state.rnd || secureRnd)() * cand.length)];
  state.roundResult = { rows, caller: state.caller, nextStart };
  state.phase = 'roundOver';
  log(state, 'Runde beendet – Karten werden aufgedeckt.');
  if (state.players.some(p => p.total > GAME_LIMIT)) {
    const order = state.players.map((p, i) => i).sort((a, b) => state.players[a].total - state.players[b].total);
    const best = state.players[order[0]].total;
    const worst = state.players[order[order.length - 1]].total;
    state.gameResult = { ranking: order.map(i => ({ i, name: state.players[i].name, total: state.players[i].total, winner: state.players[i].total === best, loser: state.players[i].total === worst && worst !== best })) };
    state.phase = 'gameOver';
    const names = state.gameResult.ranking.filter(r => r.winner).map(r => r.name).join(' & ');
    log(state, `Spielende! ${names} ${state.gameResult.ranking.filter(r => r.winner).length > 1 ? 'gewinnen' : 'gewinnt'}.`);
  }
}

// Gefilterte Sicht für einen Spieler (verdeckte Werte werden entfernt)
export function viewFor(state, pid) {
  const me = idxOf(state, pid);
  const showAll = state.phase === 'roundOver' || state.phase === 'gameOver';
  return {
    me,
    phase: state.phase,
    turn: state.turn,
    round: state.round,
    ability: state.phase === 'ability' ? state.ability : null,
    caller: state.caller,
    finalLeft: state.caller !== null ? state.finalTurnsLeft : 0,
    deckCount: state.deck.length,
    discardTop: state.discard.length ? state.discard[state.discard.length - 1].v : null,
    discardTopK: state.discard.length ? state.discard[state.discard.length - 1].k : null,
    discardCount: state.discard.length,
    discardUsable: !!(state.discard.length && abilityOf(state.discard[state.discard.length - 1].v) && !state.discard[state.discard.length - 1].used),
    drawn: state.drawn ? (state.turn === me || state.drawn.from === 'discard'
      ? { v: state.drawn.card.v, k: state.drawn.card.k, id: state.drawn.card.id, from: state.drawn.from }
      : { from: state.drawn.from }) : null,
    players: state.players.map(p => ({
      id: p.id, name: p.name, total: p.total, peeked: p.peeked, away: !!p.away, resetUsed: p.resetUsed, history: p.history,
      cards: p.cards.map(c => (c.up || showAll) ? { id: c.id, up: c.up, v: c.v, k: c.k } : { id: c.id, up: false }),
    })),
    log: state.log.slice(-8),
    roundResult: state.roundResult,
    gameResult: state.gameResult,
    seq: state.seq,
    gid: state.gid,
    fx: state.fx || null,
    emote: state.emote || null,
  };
}

export function serialize(state) {
  const { rnd, ...rest } = state;
  return JSON.stringify(rest);
}
export function deserialize(json, rnd = Math.random) {
  return { ...JSON.parse(json), rnd };
}
