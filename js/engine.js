// Spiel-Engine: reine Logik, läuft nur beim Gastgeber (autoritativ).
// Regeln nach offizieller 2. Edition + Verlags-FAQ.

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
  const add = (v, n) => { for (let i = 0; i < n; i++) deck.push({ id: 'c' + (id++), v, up: false }); };
  add(0, 2);
  for (let v = 1; v <= 12; v++) add(v, 4);
  add(13, 2);
  return deck; // 52 Karten
}

export function shuffle(arr, rnd = Math.random) {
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

export function createGame(players, rnd = Math.random) {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new Error('2–5 Spieler');
  const state = {
    rnd,
    players: players.map(p => ({ id: p.id, name: p.name, cards: [], total: 0, resetUsed: false, peeked: false, history: [] })),
    deck: [], discard: [], turn: 0, startIdx: Math.floor(rnd() * players.length),
    phase: 'lobby', drawn: null, caller: null, finalTurnsLeft: 0, round: 0,
    log: [], roundResult: null, gameResult: null, seq: 0,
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
  state.deck = shuffle(buildDeck(), state.rnd);
  state.discard = [];
  for (const p of state.players) {
    p.cards = state.deck.splice(0, 4);
    p.peeked = false;
  }
  const first = state.deck.shift();
  first.up = true;
  state.discard.push(first); // Fähigkeit dieser Karte gilt nicht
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

  if (a.type === 'initPeek') {
    if (state.phase !== 'peek') return err('Nicht jetzt');
    if (me.peeked) return err('Schon angesehen');
    const idx = [...new Set(a.idx)];
    if (idx.length !== 2 || idx.some(i => !me.cards[i])) return err('Wähle genau 2 Karten');
    for (const i of idx) reveals.push({ to: pid, owner: pid, cardId: me.cards[i].id, v: me.cards[i].v });
    me.peeked = true;
    log(state, `${name} hat sich 2 Karten angesehen.`);
    if (state.players.every(p => p.peeked)) {
      state.phase = 'turn';
      log(state, `${state.players[state.turn].name} beginnt.`);
    }
    return done(state, reveals);
  }

  if (state.phase === 'roundOver' && a.type === 'nextRound') {
    startRound(state, state.roundResult.nextStart);
    return done(state, reveals);
  }

  if (pi !== state.turn) return err('Du bist nicht am Zug');

  switch (a.type) {
    case 'drawDeck': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const c = state.deck.shift();
      state.drawn = { card: c, from: 'deck' };
      state.phase = 'drawn';
      log(state, `${name} zieht vom Stapel.`);
      return done(state, reveals);
    }
    case 'takeDiscard': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (!state.discard.length) return err('Ablage leer');
      const c = state.discard.pop();
      state.drawn = { card: c, from: 'discard' };
      state.phase = 'drawn';
      log(state, `${name} nimmt die ${c.v} von der Ablage.`);
      return done(state, reveals);
    }
    case 'call': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (state.caller !== null) return err('Es wurde schon „Stopp“ gerufen');
      if (!state.deck.length) return err('Stapel leer');
      state.caller = pi;
      state.finalTurnsLeft = state.players.length - 1;
      log(state, `${name} ruft STOPP! Alle anderen haben noch einen Zug.`);
      state.turn = (pi + 1) % state.players.length;
      return done(state, reveals);
    }
    case 'discardDrawn': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      if (state.drawn.from !== 'deck') return err('Karte von der Ablage muss getauscht werden');
      const c = state.drawn.card;
      c.up = true;
      state.discard.push(c);
      state.drawn = null;
      const ab = abilityOf(c.v);
      log(state, `${name} wirft eine ${c.v} ab.`);
      if (ab) { state.phase = 'ability'; state.ability = ab; return done(state, reveals); }
      endTurn(state);
      return done(state, reveals);
    }
    case 'exchange': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      const idx = [...new Set(a.idx)].sort((x, y) => x - y);
      if (!idx.length || idx.some(i => !me.cards[i])) return err('Wähle eigene Karten');
      const nc = state.drawn.card;
      nc.up = state.drawn.from === 'discard';
      state.drawn = null;
      if (idx.length === 1) {
        const old = me.cards[idx[0]];
        old.up = true;
        me.cards[idx[0]] = nc;
        state.discard.push(old);
        log(state, `${name} tauscht Karte ${idx[0] + 1} und wirft eine ${old.v} ab.`);
      } else {
        const sel = idx.map(i => me.cards[i]);
        const match = sel.every(c => c.v === sel[0].v);
        if (match) {
          for (const c of sel) { c.up = true; state.discard.push(c); }
          const keep = me.cards.filter((c, i) => !idx.includes(i) || i === idx[0]);
          keep[keep.indexOf(me.cards[idx[0]])] = nc;
          me.cards = keep;
          log(state, `${name} tauscht ${sel.length}× die ${sel[0].v} gegen 1 Karte.`);
        } else {
          for (const c of sel) c.up = true;
          me.cards.push(nc);
          let extra = '';
          if (idx.length >= 3 && state.deck.length) {
            const pen = state.deck.shift();
            pen.up = false;
            me.cards.push(pen);
            extra = ' und eine Strafkarte';
          }
          log(state, `${name}: Mehrfachtausch fehlgeschlagen (${sel.map(c => c.v).join(', ')}). Bekommt die Karte dazu${extra}.`);
        }
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'peek': {
      if (state.phase !== 'ability' || state.ability !== 'peek') return err('Nicht jetzt');
      const c = me.cards[a.i];
      if (!c || c.up) return err('Wähle eine eigene verdeckte Karte');
      reveals.push({ to: pid, owner: pid, cardId: c.id, v: c.v });
      log(state, `${name} sieht sich die eigene Karte ${a.i + 1} an.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'spy': {
      if (state.phase !== 'ability' || state.ability !== 'spy') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi) return err('Wähle einen Mitspieler');
      const c = state.players[ti].cards[a.i];
      if (!c || c.up) return err('Wähle eine verdeckte Karte');
      reveals.push({ to: pid, owner: a.target, cardId: c.id, v: c.v });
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
      log(state, `${name} tauscht blind die eigene Karte ${a.own + 1} mit Karte ${a.i + 1} von ${other.name}.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'skipAbility': {
      if (state.phase !== 'ability') return err('Nicht jetzt');
      log(state, `${name} verzichtet auf die Fähigkeit.`);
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

function endTurn(state) {
  state.ability = null;
  const n = state.players.length;
  if (state.deck.length === 0) {
    log(state, 'Der Stapel ist leer – die Runde endet.');
    return endRound(state);
  }
  if (state.caller !== null) {
    state.finalTurnsLeft--;
    if (state.finalTurnsLeft <= 0) return endRound(state);
  }
  state.turn = (state.turn + 1) % n;
  state.phase = 'turn';
}

export function scoreRound(players, caller) {
  const sums = players.map(p => handSum(p.cards));
  const kami = players.findIndex(p => isKamikaze(p.cards));
  const scores = sums.slice();
  const notes = players.map(() => []);
  if (kami >= 0) {
    for (let i = 0; i < players.length; i++) scores[i] = i === kami ? 0 : 50;
    notes[kami].push('Kamikaze');
    if (caller !== null && caller !== kami) { scores[caller] += 10; notes[caller].push('Stopp ohne Tiefstwert +10'); }
  } else if (caller !== null) {
    const minOthers = Math.min(...sums.filter((_, i) => i !== caller));
    if (sums[caller] <= minOthers) { scores[caller] = 0; notes[caller].push('Stopp mit Tiefstwert → 0'); }
    else { scores[caller] = sums[caller] + 10; notes[caller].push('Stopp ohne Tiefstwert +10'); }
  }
  return { sums, scores, notes, kami };
}

function endRound(state) {
  const n = state.players.length;
  for (const p of state.players) for (const c of p.cards) c.up = true;
  const { sums, scores, notes } = scoreRound(state.players, state.caller);
  const rows = state.players.map((p, i) => {
    const before = p.total;
    let after = before + scores[i];
    if (after === GAME_LIMIT && !p.resetUsed) { after = 50; p.resetUsed = true; notes[i].push('Genau 100 → 50'); }
    p.total = after;
    p.history.push(scores[i]);
    return { name: p.name, sum: sums[i], score: scores[i], total: after, notes: notes[i] };
  });
  // Nächster Startspieler: niedrigste Rundenwertung; Gleichstand -> nächster ab bisherigem Startspieler im Uhrzeigersinn
  const minScore = Math.min(...scores);
  let nextStart = state.startIdx;
  for (let k = 0; k < n; k++) {
    const i = (state.startIdx + k) % n;
    if (scores[i] === minScore) { nextStart = i; break; }
  }
  state.roundResult = { rows, caller: state.caller, nextStart };
  state.phase = 'roundOver';
  log(state, 'Runde beendet – Karten werden aufgedeckt.');
  if (state.players.some(p => p.total > GAME_LIMIT)) {
    const order = state.players.map((p, i) => i).sort((a, b) =>
      state.players[a].total - state.players[b].total || scores[a] - scores[b]);
    state.gameResult = { ranking: order.map(i => ({ name: state.players[i].name, total: state.players[i].total })) };
    state.phase = 'gameOver';
    log(state, `Spielende! ${state.players[order[0]].name} gewinnt.`);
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
    deckCount: state.deck.length,
    discardTop: state.discard.length ? state.discard[state.discard.length - 1].v : null,
    discardCount: state.discard.length,
    drawn: state.drawn ? (state.turn === me || state.drawn.from === 'discard'
      ? { v: state.drawn.card.v, id: state.drawn.card.id, from: state.drawn.from }
      : { from: state.drawn.from }) : null,
    players: state.players.map(p => ({
      id: p.id, name: p.name, total: p.total, peeked: p.peeked, resetUsed: p.resetUsed, history: p.history,
      cards: p.cards.map(c => (c.up || showAll) ? { id: c.id, up: c.up, v: c.v } : { id: c.id, up: false }),
    })),
    log: state.log.slice(-8),
    roundResult: state.roundResult,
    gameResult: state.gameResult,
    seq: state.seq,
  };
}

export function serialize(state) {
  const { rnd, ...rest } = state;
  return JSON.stringify(rest);
}
export function deserialize(json, rnd = Math.random) {
  return { ...JSON.parse(json), rnd };
}
