// Lionstar – Spiel-Engine: reine Logik, läuft nur beim Gastgeber (autoritativ).
// Drei Modi: 'easy' (Einfach), 'normal', 'adv' (Advanced). Werte −2 … 12, die −2 ist am besten.

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const MODES = ['easy', 'normal', 'adv'];
export const EASY_TURNS = 6;      // Züge pro Runde im Einfach-Modus
export const EASY_ROUNDS = 3;     // Runden im Einfach-Modus
export const SKY_STARS = 6;       // Sternenhimmel im Advanced-Modus
export const BET = 5;             // Brüll-Wette ±5
export const MAGIC_KEYS = ['wunschruf', 'brueller', 'finsternis', 'komet', 'pranke'];
export const EMOTES = ['😀', '😂', '😍', '😮', '😢', '😡', '👍', '👎', '🔥', '🦁'];

// Zauber der Zahlenkarten (nur Normal und Advanced)
export function abilityOf(v, mode) {
  if (mode === 'easy' || typeof v !== 'number') return null;
  if (v === 5) return 'moon';
  if (v === 8) return 'wish';
  if (v === 11) return 'leap';
  return null;
}

export function buildDeck(mode) {
  const deck = [];
  const add = (v, n) => { for (let i = 0; i < n; i++) deck.push({ id: '', v, up: false }); };
  add(-2, 2); add(-1, 2);
  for (let v = 0; v <= 12; v++) add(v, 4);
  if (mode === 'adv') for (const m of MAGIC_KEYS) for (let i = 0; i < 2; i++) deck.push({ id: '', v: null, m, up: false });
  return deck; // 56 Karten (Advanced 66)
}

// Kryptografisch sicherer Zufall
export const secureRnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
export function shuffle(arr, rnd = secureRnd) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Löwenpaare: zwei offene Karten gleichen Werts (ab 1) zählen zusammen 0. upOf(c) sagt, ob die Karte offen lag.
export function pairedIdx(cards, mode, upOf = c => c.up) {
  const out = new Set();
  if (mode === 'easy') return out;
  const by = new Map();
  cards.forEach((c, i) => { if (upOf(c) && typeof c.v === 'number' && c.v >= 1) { if (!by.has(c.v)) by.set(c.v, []); by.get(c.v).push(i); } });
  for (const list of by.values()) for (let k = 0; k + 1 < list.length; k += 2) { out.add(list[k]); out.add(list[k + 1]); }
  return out;
}
export function handScore(cards, mode, upOf) {
  const pr = pairedIdx(cards, mode, upOf);
  return cards.reduce((s, c, i) => s + (pr.has(i) ? 0 : c.v), 0);
}

const idxOf = (state, pid) => state.players.findIndex(p => p.id === pid);
const active = state => state.players.map((p, i) => i).filter(i => !state.players[i].away);
const err = e => ({ ok: false, error: e });
const fx = (state, o) => { state.fxn = (state.fxn || 0) + 1; state.fx = { n: state.fxn, ...o }; };
const vname = v => v < 0 ? '−' + (-v) : String(v);
function log(state, msg) { state.log.push(msg); if (state.log.length > 40) state.log.shift(); }

function newIds(state) {
  const used = new Set();
  for (const p of state.players) for (const c of p.cards) used.add(c.id);
  for (const c of state.discard) used.add(c.id);
  for (const c of state.deck) { let t; do { t = 'x' + Math.floor(secureRnd() * 2 ** 40).toString(36); } while (used.has(t)); used.add(t); c.id = t; }
}

export function createGame(players, opts = {}, rnd = secureRnd) {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new Error('2–5 Spieler');
  const mode = MODES.includes(opts.mode) ? opts.mode : 'normal';
  const rounds = mode === 'easy' ? EASY_ROUNDS : (opts.nights === 8 ? 8 : 5);
  const state = {
    rnd, mode, rounds,
    players: players.map(p => ({ id: p.id, name: p.name, cards: [], total: 0, stars: 0, history: [], ready: false, turns: 0, pranke: 0 })),
    deck: [], discard: [], turn: 0, startIdx: Math.floor(rnd() * players.length),
    phase: 'lobby', drawn: null, caller: null, finalTurnsLeft: 0, finalBy: null, round: 0,
    log: [], roundResult: null, gameResult: null, seq: 0, sky: 0, turnCount: 0,
    gid: Math.floor(rnd() * 2 ** 40).toString(36) + Date.now().toString(36),
  };
  startRound(state, state.startIdx);
  return state;
}

export function startRound(state, startIdx) {
  state.round += 1;
  state.fx = null;
  state.deck = shuffle(buildDeck(state.mode), state.rnd);
  newIds(state);
  state.discard = [];
  for (const p of state.players) {
    p.cards = state.deck.splice(0, 4);
    p.ready = !!p.away; p.turns = 0; p.pranke = 0;
  }
  // erste Ablagekarte: eine Zahlenkarte (Zauberkarten werden untergemischt)
  let fi = state.deck.findIndex(c => c.m === undefined);
  const first = state.deck.splice(fi, 1)[0];
  first.up = true; first.used = true;
  state.discard.push(first); state.topBy = null;
  state.startIdx = startIdx; state.turn = startIdx;
  state.drawn = null; state.wish2 = null; state.pending = null; state.ability = null;
  state.caller = null; state.finalTurnsLeft = 0; state.finalBy = null;
  state.roundResult = null; state.turnCount = 0;
  state.sky = state.mode === 'adv' ? SKY_STARS : 0;
  if (state.mode === 'easy') {
    state.phase = 'turn';
    if (state.players[state.turn].away) { state.turn = (state.turn + state.players.length - 1) % state.players.length; advance(state); }
    log(state, `Runde ${state.round}: ${state.players[state.turn].name} beginnt.`);
  } else {
    state.phase = 'start';
    log(state, `Nacht ${state.round}: Jeder deckt eine Karte für alle auf und schaut sich eine heimlich an.`);
  }
}

// Gemeinsame Phasen (alle wählen gleichzeitig): Brüller und Komet. pending = { kind, by, need: {pid: true}, picks: {pid: i} }
function openPending(state, kind, by) {
  const need = {};
  for (const i of active(state)) {
    if (kind === 'brueller' && i === by) continue;
    if (state.players[i].cards.some(c => !c.up)) need[state.players[i].id] = true;
  }
  if (kind === 'komet' && Object.keys(need).length < 2) return false;
  if (!Object.keys(need).length) return false;
  state.pending = { kind, by, need, picks: {} };
  state.phase = 'pending';
  return true;
}
function settlePending(state) {
  const pd = state.pending;
  if (Object.keys(pd.need).some(id => pd.picks[id] === undefined)) return false;
  const by = pd.by;
  if (pd.kind === 'brueller') {
    for (const id in pd.picks) { const p = state.players[idxOf(state, id)]; p.cards[pd.picks[id]].up = true; }
    fx(state, { kind: 'brueller', p: by, picks: Object.fromEntries(Object.entries(pd.picks).map(([id, i]) => [idxOf(state, id), i])) });
    log(state, `Alle haben eine Karte aufgedeckt. 🦁`);
  } else {
    // Komet: jeder gibt seine gewählte Karte an den nächsten Teilnehmer im Uhrzeigersinn, sie landet auf dessen gewähltem Platz
    const ring = state.players.map((p, i) => i).filter(i => pd.picks[state.players[i].id] !== undefined);
    const give = ring.map(i => state.players[i].cards[pd.picks[state.players[i].id]]);
    ring.forEach((pi, k) => {
      const from = give[(k - 1 + ring.length) % ring.length];
      from.up = false;
      state.players[pi].cards[pd.picks[state.players[pi].id]] = from;
    });
    fx(state, { kind: 'komet', p: by, ring, picks: ring.map(i => pd.picks[state.players[i].id]) });
    log(state, `Komet! ${ring.length} Karten wandern eine Person weiter. 💫`);
  }
  state.pending = null;
  endTurn(state);
  return true;
}

const isIdx = x => Number.isInteger(x) && x >= 0 && x < 64;
function validAction(a) {
  if (!a || typeof a !== 'object' || typeof a.type !== 'string') return false;
  if ('idx' in a && !(Array.isArray(a.idx) && a.idx.length <= 8 && a.idx.every(isIdx))) return false;
  for (const k of ['i', 'own', 'up', 'peek', 'k']) if (k in a && !isIdx(a[k])) return false;
  if ('target' in a && typeof a.target !== 'string') return false;
  if ('val' in a && !(Number.isInteger(a.val) && a.val >= -2 && a.val <= 12)) return false;
  return true;
}

// Führt eine Aktion aus. Rückgabe: { ok, error?, reveals: [{to, owner, cardId, v}] }
export function applyAction(state, pid, a) {
  if (!validAction(a)) return err('Ungültige Aktion');
  const pi = idxOf(state, pid);
  if (pi < 0) return err('Unbekannter Spieler');
  const me = state.players[pi];
  const reveals = [];
  const name = me.name;
  const adv = state.mode === 'adv', easy = state.mode === 'easy';

  if (a.type === 'emote') {
    if (!Number.isInteger(a.e) || a.e < 0 || a.e >= EMOTES.length) return err('Ungültige Aktion');
    const now = Date.now();
    if (me.emoteAt && now - me.emoteAt < 600) return err('Langsam 🙂');
    me.emoteAt = now;
    state.emoten = (state.emoten || 0) + 1;
    state.emote = { n: state.emoten, p: pi, e: a.e };
    return done(state, reveals);
  }

  // Start: eine Karte für alle aufdecken, eine andere heimlich ansehen
  if (a.type === 'startPick') {
    if (state.phase !== 'start') return err('Nicht jetzt');
    if (me.ready) return err('Schon gewählt');
    if (!isIdx(a.up) || !isIdx(a.peek) || a.up === a.peek || !me.cards[a.up] || !me.cards[a.peek]) return err('Wähle zwei verschiedene Karten');
    me.cards[a.up].up = true;
    const c = me.cards[a.peek];
    reveals.push({ to: pid, owner: pid, cardId: c.id, v: c.v });
    me.ready = true;
    fx(state, { kind: 'startUp', p: pi, i: a.up });
    log(state, `${name} deckt eine ${vname(me.cards[a.up].v)} auf.`);
    if (state.players.every(p => p.ready)) beginTurns(state);
    return done(state, reveals);
  }

  if (a.type === 'back') {
    if (!me.away) return err('Nicht jetzt');
    me.away = false;
    log(state, `${name} spielt wieder mit. 👋`);
    return done(state, reveals);
  }

  if (a.type === 'skipPlayer') {
    if (!['start', 'turn', 'drawn', 'ability', 'choose', 'pending'].includes(state.phase)) return err('Nicht jetzt');
    const ti = idxOf(state, a.target);
    if (ti < 0 || ti === pi) return err('Unbekannter Spieler');
    const t = state.players[ti];
    if (t.away) return err('Wird schon übersprungen');
    if (active(state).length <= 2) return err('Mindestens 2 Spieler müssen weiterspielen');
    t.away = true;
    log(state, `${t.name} wird übersprungen. ⏭`);
    if (state.phase === 'start') {
      t.ready = true;
      if (state.players.every(p => p.ready)) beginTurns(state);
    } else if (state.phase === 'pending') {
      // Wer übersprungen wird, wählt automatisch die erste verdeckte Karte
      if (state.pending.need[t.id] && state.pending.picks[t.id] === undefined) state.pending.picks[t.id] = t.cards.findIndex(c => !c.up);
      settlePending(state);
    } else if (state.turn === ti) {
      for (const c of [state.drawn?.card, ...(state.wish2 || [])]) if (c) toDiscard(state, c, ti);
      state.drawn = null; state.wish2 = null;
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

  // Gemeinsame Wahl (Brüller / Komet): jeder Betroffene wählt eine eigene verdeckte Karte
  if (a.type === 'pendingPick') {
    if (state.phase !== 'pending') return err('Nicht jetzt');
    const pd = state.pending;
    if (!pd.need[pid]) return err('Du bist hier nicht dran');
    if (pd.picks[pid] !== undefined) return err('Schon gewählt');
    const c = me.cards[a.i];
    if (!c || c.up) return err('Wähle eine deiner verdeckten Karten');
    pd.picks[pid] = a.i;
    settlePending(state);
    return done(state, reveals);
  }

  // Löwenpranke: außerhalb des eigenen Zugs die gerade abgelegte Karte gegen eine eigene tauschen
  if (a.type === 'pranke') {
    if (!adv || state.phase !== 'turn' || !me.pranke) return err('Nicht jetzt');
    const top = state.discard[state.discard.length - 1];
    if (!top || top.m !== undefined || state.topBy === null || state.topBy === pi || state.topBy === undefined) return err('Keine frisch abgelegte Karte eines Mitspielers');
    if (pi === state.turn) return err('Die Pranke ist für außerhalb deines Zugs');
    const old = me.cards[a.i];
    if (!old) return err('Wähle eine eigene Karte');
    state.discard.pop();
    top.up = true; me.cards[a.i] = top;
    me.pranke--;
    toDiscard(state, old, pi);
    fx(state, { kind: 'pranke', p: pi, i: a.i });
    log(state, `🐾 ${name} schnappt sich mit der Löwenpranke die ${vname(top.v)} und legt eine ${vname(old.v)} ab.`);
    return done(state, reveals);
  }

  if (pi !== state.turn) return err('Du bist nicht am Zug');

  switch (a.type) {
    case 'drawDeck': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const c = drawOne(state);
      if (!c) return err('Keine Karten mehr im Stapel');
      if (c.m !== undefined) return castMagic(state, pi, c, reveals);
      state.drawn = { card: c, from: 'deck' };
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'deck' });
      log(state, `${name} zieht vom Stapel.`);
      return done(state, reveals);
    }
    case 'takeDiscard': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const top = state.discard[state.discard.length - 1];
      if (!top) return err('Ablage leer');
      if (top.m !== undefined) return err('Zauberkarten kann man nicht von der Ablage nehmen');
      if ('i' in a && !me.cards[a.i]) return err('Wähle eine eigene Karte');
      state.discard.pop(); state.topBy = null;
      state.drawn = { card: top, from: 'discard' };
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'discard' });
      log(state, `${name} nimmt die ${vname(top.v)} von der Ablage.`);
      if ('i' in a) return applyAction(state, pid, { type: 'exchange', i: a.i });
      return done(state, reveals);
    }
    case 'call': {
      if (easy) return err('Im Einfach-Modus endet die Runde von selbst');
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (state.caller !== null || state.finalBy !== null) return err('Die letzte Runde läuft schon');
      if (me.cards.filter(c => c.up).length < 2) return err('Brüllen geht erst mit mindestens 2 offenen Karten');
      state.caller = pi;
      state.finalBy = 'call';
      state.finalTurnsLeft = active(state).length - 1;
      fx(state, { kind: 'call', p: pi });
      log(state, `${name} brüllt! 🦁 Alle anderen haben noch einen Zug.`);
      advance(state);
      return done(state, reveals);
    }
    case 'discardDrawn': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      if (state.drawn.from === 'discard') return err('Karte von der Ablage muss getauscht werden');
      const c = state.drawn.card, from = state.drawn.from;
      state.drawn = null;
      toDiscard(state, c, pi);
      fx(state, { kind: 'discard', p: pi });
      log(state, `${name} wirft eine ${vname(c.v)} ab.`);
      const ab = from === 'deck' ? abilityOf(c.v, state.mode) : null;
      if (ab && canUseAbility(state, pi, ab)) { state.phase = 'ability'; state.ability = ab; return done(state, reveals); }
      endTurn(state);
      return done(state, reveals);
    }
    case 'exchange': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      const old = me.cards[a.i];
      if (!old) return err('Wähle eine eigene Karte');
      const nc = state.drawn.card, from = state.drawn.from;
      // Von der Ablage genommene Karten bleiben offen (Normal/Advanced), vom Stapel gezogene liegen verdeckt
      nc.up = from === 'discard' && !easy;
      me.cards[a.i] = nc;
      state.drawn = null;
      toDiscard(state, old, pi);
      fx(state, { kind: 'exchange', p: pi, i: a.i, from, up: nc.up });
      log(state, `${name} tauscht Karte ${a.i + 1} und legt eine ${vname(old.v)} ab.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'useAbility': {
      // Wunschzauber: 2 Karten ziehen, eine behalten
      if (state.phase !== 'ability' || state.ability !== 'wish') return err('Nicht jetzt');
      const two = [];
      while (two.length < 2) {
        const c = drawOne(state);
        if (!c) break;
        if (c.m !== undefined) { toDiscard(state, c, pi, true); continue; } // Zauberkarten verpuffen beim Wünschen
        two.push(c);
      }
      if (!two.length) { endTurn(state); return done(state, reveals); }
      if (two.length === 1) { state.drawn = { card: two[0], from: 'wish' }; state.phase = 'drawn'; state.ability = null; return done(state, reveals); }
      state.wish2 = two; state.phase = 'choose'; state.ability = null;
      fx(state, { kind: 'wish2', p: pi });
      log(state, `${name} wünscht sich was und zieht 2 Karten. 🌠`);
      return done(state, reveals);
    }
    case 'choose': {
      if (state.phase !== 'choose') return err('Nicht jetzt');
      if (a.k !== 0 && a.k !== 1) return err('Wähle eine der beiden Karten');
      const keep = state.wish2[a.k], drop = state.wish2[1 - a.k];
      state.wish2 = null;
      toDiscard(state, drop, pi);
      state.drawn = { card: keep, from: 'wish' };
      state.phase = 'drawn';
      fx(state, { kind: 'discard', p: pi });
      log(state, `${name} behält eine Karte und legt eine ${vname(drop.v)} ab.`);
      return done(state, reveals);
    }
    case 'moon': {
      if (state.phase !== 'ability' || state.ability !== 'moon') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      const c = state.players[ti]?.cards[a.i];
      if (!c || c.up) return err('Wähle eine verdeckte Karte');
      c.up = true;
      fx(state, { kind: 'moon', p: pi, tp: ti, ti: a.i });
      log(state, `🌙 ${name} deckt bei ${ti === pi ? 'sich selbst' : state.players[ti].name} eine ${vname(c.v)} auf.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'leap': {
      if (state.phase !== 'ability' || state.ability !== 'leap') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi) return err('Wähle einen Mitspieler');
      const other = state.players[ti];
      const mc = me.cards[a.own], oc = other.cards[a.i];
      if (!mc || !oc || !mc.up || !oc.up) return err('Nur offene Karten können springen');
      [me.cards[a.own], other.cards[a.i]] = [oc, mc];
      fx(state, { kind: 'leap', p: pi, own: a.own, tp: ti, ti: a.i });
      log(state, `🐾 ${name} tauscht die offene ${vname(mc.v)} gegen die ${vname(oc.v)} von ${other.name}.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'wishcall': {
      // Wunschruf (Advanced): Wert nennen, nächste Person im Uhrzeigersinn mit diesem Wert gibt die Karte
      if (state.phase !== 'ability' || state.ability !== 'wunschruf') return err('Nicht jetzt');
      if (!('val' in a)) return err('Wähle einen Wert');
      const mine = me.cards[a.own];
      if (!mine) return err('Wähle die Karte, die du hergibst');
      const n = state.players.length;
      let hit = null;
      for (let k = 1; k < n && !hit; k++) {
        const ti = (pi + k) % n; const t = state.players[ti];
        if (t.away) continue;
        const ci = t.cards.findIndex(c => c.v === a.val);
        if (ci >= 0) hit = { ti, ci };
      }
      if (!hit) {
        fx(state, { kind: 'wunschruf', p: pi, val: a.val, miss: true });
        log(state, `🌠 ${name} wünscht sich eine ${vname(a.val)} – niemand hat eine.`);
      } else {
        const t = state.players[hit.ti], got = t.cards[hit.ci];
        t.cards[hit.ci] = mine; me.cards[a.own] = got;
        mine.up = true; got.up = true;
        fx(state, { kind: 'wunschruf', p: pi, val: a.val, own: a.own, tp: hit.ti, ti: hit.ci });
        log(state, `🌠 ${name} wünscht sich eine ${vname(a.val)} und bekommt sie von ${t.name} (gibt eine ${vname(mine.v)}).`);
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'eclipse': {
      if (state.phase !== 'ability' || state.ability !== 'finsternis') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi) return err('Wähle einen Mitspieler');
      const t = state.players[ti];
      const n = t.cards.filter(c => c.up).length;
      for (const c of t.cards) c.up = false;
      fx(state, { kind: 'eclipse', p: pi, tp: ti });
      log(state, `🌑 Mondfinsternis! Bei ${t.name} werden ${n} offene Karten wieder verdeckt.`);
      endTurn(state);
      return done(state, reveals);
    }
    case 'constellation': {
      // Sternbild (Advanced): zwei eigene Karten zeigen; Summe 10 → beide weg, eine nachziehen
      if (!adv || state.phase !== 'turn') return err('Nicht jetzt');
      const idx = [...new Set(a.idx || [])];
      if (idx.length !== 2 || idx.some(i => !me.cards[i])) return err('Wähle genau 2 eigene Karten');
      const [x, y] = idx.sort((p, q) => p - q), cx = me.cards[x], cy = me.cards[y];
      if (cx.v + cy.v === 10) {
        let nc = drawOne(state);
        while (nc && nc.m !== undefined) { toDiscard(state, nc, pi, true); nc = drawOne(state); }
        me.cards.splice(y, 1);
        me.cards[x] = nc || null;
        if (!me.cards[x]) me.cards.splice(x, 1);
        if (nc) nc.up = false;
        toDiscard(state, cx, pi); toDiscard(state, cy, pi);
        fx(state, { kind: 'constellation', p: pi, idx: [x, y], ok: true });
        log(state, `⭐ Sternbild! ${name} legt ${vname(cx.v)} + ${vname(cy.v)} = 10 ab und hat nur noch ${me.cards.length} Karten.`);
      } else {
        cx.up = true; cy.up = true;
        fx(state, { kind: 'constellation', p: pi, idx: [x, y], ok: false });
        log(state, `⭐ ${name} versucht ein Sternbild: ${vname(cx.v)} + ${vname(cy.v)} ist nicht 10 – beide bleiben offen.`);
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'skipAbility': {
      if (state.phase !== 'ability') return err('Nicht jetzt');
      if (['wunschruf', 'finsternis'].includes(state.ability) && canUseAbility(state, pi, state.ability)) return err('Zauberkarten müssen ausgeführt werden');
      log(state, `${name} verzichtet auf den Zauber.`);
      endTurn(state);
      return done(state, reveals);
    }
  }
  return err('Unbekannte Aktion');
}

// Zauberkarte (Advanced) vom Stapel gezogen: sofort ausführen
function castMagic(state, pi, c, reveals) {
  const me = state.players[pi];
  toDiscard(state, c, pi, true);
  fx(state, { kind: 'magic', p: pi, m: c.m });
  const label = { wunschruf: 'Wunschruf', brueller: 'Brüller', finsternis: 'Mondfinsternis', komet: 'Komet', pranke: 'Löwenpranke' }[c.m];
  log(state, `✨ ${me.name} zieht die Zauberkarte ${label}!`);
  if (c.m === 'pranke') { me.pranke++; endTurn(state); return done(state, reveals); }
  if (c.m === 'brueller' || c.m === 'komet') {
    if (!openPending(state, c.m, pi)) { log(state, 'Der Zauber verpufft – keine passenden Karten.'); endTurn(state); }
    return done(state, reveals);
  }
  if (!canUseAbility(state, pi, c.m)) { log(state, 'Der Zauber verpufft.'); endTurn(state); return done(state, reveals); }
  state.phase = 'ability'; state.ability = c.m;
  return done(state, reveals);
}

function canUseAbility(state, pi, ab) {
  const me = state.players[pi];
  const others = state.players.filter((p, i) => i !== pi && !p.away);
  if (ab === 'moon') return state.players.some(p => !p.away && p.cards.some(c => !c.up));
  if (ab === 'leap') return me.cards.some(c => c.up) && others.some(p => p.cards.some(c => c.up));
  if (ab === 'wish') return state.deck.length + state.discard.length > 1;
  if (ab === 'wunschruf') return me.cards.length > 0 && others.length > 0;
  if (ab === 'finsternis') return others.length > 0;
  return true;
}

function drawOne(state) {
  if (!state.deck.length) reshuffle(state);
  return state.deck.shift() || null;
}

// Karte offen auf die Ablage. Im Advanced-Modus löscht jede −2, −1 oder 0 einen Stern.
function toDiscard(state, c, pi) {
  c.up = true;
  state.discard.push(c);
  state.topBy = pi;
  if (state.mode === 'adv' && typeof c.v === 'number' && c.v <= 0 && state.sky > 0) {
    state.sky--;
    log(state, `Ein Stern erlischt (noch ${state.sky}). ✦`);
  }
}
// Nachziehstapel leer: oberste Ablagekarte bleibt, Rest wird gemischt
function reshuffle(state) {
  if (state.discard.length < 2) return;
  const top = state.discard.pop();
  state.deck = shuffle(state.discard.map(c => { c.up = false; c.used = false; return c; }), state.rnd);
  newIds(state);
  state.discard = [top];
  log(state, 'Stapel leer – die Ablage wurde neu gemischt.');
}

// Sternenhimmel dunkel → letzte Runde (alle anderen haben noch einen Zug)
function afterSkyChange(state) {
  if (state.mode !== 'adv' || state.sky > 0 || state.finalBy !== null) return false;
  state.finalBy = 'sky';
  state.finalTurnsLeft = active(state).length - 1;
  fx(state, { kind: 'dark', p: state.turn });
  log(state, 'Der Sternenhimmel ist dunkel – alle anderen haben noch einen Zug. 🌌');
  return true;
}

function endTurn(state) {
  state.ability = null;
  const cur = state.players[state.turn];
  cur.turns++;
  state.turnCount++;
  if (state.mode === 'adv' && state.sky > 0 && state.turnCount % Math.max(1, active(state).length) === 0) {
    state.sky--;
    log(state, `Eine Tischrunde ist vorbei – ein Stern erlischt (noch ${state.sky}). ✦`);
  }
  if (state.finalBy !== null) {
    state.finalTurnsLeft--;
    if (state.finalTurnsLeft <= 0) return endRound(state);
  } else if (afterSkyChange(state)) {
    if (state.finalTurnsLeft <= 0) return endRound(state);
  }
  if (state.mode === 'easy' && active(state).every(i => state.players[i].turns >= EASY_TURNS)) return endRound(state);
  state.phase = 'turn';
  advance(state);
}
function advance(state) {
  const n = state.players.length;
  for (let k = 0; k < n; k++) {
    state.turn = (state.turn + 1) % n;
    const p = state.players[state.turn];
    if (!p.away && !(state.mode === 'easy' && p.turns >= EASY_TURNS)) return;
    if (p.away && state.finalBy !== null && --state.finalTurnsLeft <= 0) return endRound(state);
  }
}
function beginTurns(state) {
  state.phase = 'turn';
  if (state.players[state.turn].away) { state.turn = (state.turn + state.players.length - 1) % state.players.length; advance(state); }
  log(state, `${state.players[state.turn].name} beginnt.`);
}

// Wertung einer Runde. upAt = offen-Status zum Rundenende (vor dem Aufdecken)
export function scoreRound(players, mode, caller) {
  const sums = players.map(p => handScore(p.cards, mode));
  const raw = players.map(p => p.cards.reduce((s, c) => s + c.v, 0));
  const pairs = players.map(p => [...pairedIdx(p.cards, mode)]);
  const scores = sums.slice();
  const notes = players.map(() => []);
  const act = players.map((p, i) => i).filter(i => !players[i].away);
  const min = Math.min(...act.map(i => sums[i]));
  const winners = act.filter(i => sums[i] === min);
  pairs.forEach((pr, i) => { if (pr.length) notes[i].push(`${pr.length / 2} Löwenpaar${pr.length > 2 ? 'e' : ''} = 0`); });
  if (mode !== 'easy' && caller !== null && caller !== undefined) {
    if (winners.length === 1 && winners[0] === caller) { scores[caller] -= BET; notes[caller].push(`Brüll-Wette gewonnen −${BET}`); }
    else { scores[caller] += BET; notes[caller].push(`Brüll-Wette verloren +${BET}`); }
  }
  return { sums, raw, pairs, scores, notes, winners };
}

function endRound(state) {
  const { sums, raw, pairs, scores, notes, winners } = scoreRound(state.players, state.mode, state.caller);
  const rows = state.players.map((p, i) => {
    const before = p.total;
    p.total += scores[i];
    p.history.push(scores[i]);
    if (state.mode === 'easy' && winners.includes(i)) p.stars++;
    return { name: p.name, sum: sums[i], raw: raw[i], pairs: pairs[i], score: scores[i], before, total: p.total, notes: notes[i], winner: winners.includes(i), stars: p.stars, wasUp: p.cards.map(c => !!c.up) };
  });
  for (const p of state.players) for (const c of p.cards) c.shown = true;
  const minTotal = Math.min(...winners.map(i => state.players[i].total));
  const cand = winners.filter(i => state.players[i].total === minTotal);
  const nextStart = cand[Math.floor((state.rnd || secureRnd)() * cand.length)];
  state.roundResult = { rows, caller: state.caller, finalBy: state.finalBy, nextStart };
  state.phase = 'roundOver';
  state.drawn = null; state.pending = null; state.wish2 = null;
  log(state, 'Runde beendet – alle Karten werden aufgedeckt.');
  if (state.round >= state.rounds) {
    const P = state.players;
    const key = i => state.mode === 'easy' ? [-P[i].stars, P[i].total] : [P[i].total, 0];
    const cmp = (x, y) => { const a = key(x), b = key(y); return a[0] - b[0] || a[1] - b[1]; };
    const order = P.map((p, i) => i).sort(cmp);
    const best = order[0], worst = order[order.length - 1];
    state.gameResult = { mode: state.mode, ranking: order.map(i => ({ i, name: P[i].name, total: P[i].total, stars: P[i].stars, winner: cmp(i, best) === 0, loser: cmp(i, worst) === 0 && cmp(worst, best) !== 0 })) };
    state.phase = 'gameOver';
    const ws = state.gameResult.ranking.filter(r => r.winner).map(r => r.name);
    log(state, `Spielende! ${ws.join(' & ')} ${ws.length > 1 ? 'gewinnen' : 'gewinnt'}.`);
  }
}

// Gefilterte Sicht für einen Spieler (verdeckte Werte werden entfernt)
export function viewFor(state, pid) {
  const me = idxOf(state, pid);
  const showAll = state.phase === 'roundOver' || state.phase === 'gameOver';
  const easy = state.mode === 'easy';
  const top = state.discard[state.discard.length - 1];
  const pub = c => ({ id: c.id, up: !!c.up, v: c.v, m: c.m });
  const pd = state.pending;
  return {
    me, mode: state.mode, rounds: state.rounds,
    phase: state.phase, turn: state.turn, round: state.round,
    ability: state.phase === 'ability' ? state.ability : null,
    caller: state.caller, finalBy: state.finalBy,
    finalLeft: state.finalBy !== null ? state.finalTurnsLeft : 0,
    sky: state.sky, skyMax: SKY_STARS, easyTurns: EASY_TURNS,
    deckCount: state.deck.length,
    discardTop: top ? { v: top.v, m: top.m } : null,
    discardCount: state.discard.length,
    topBy: state.topBy ?? null,
    drawn: state.drawn ? (state.turn === me || state.drawn.from === 'discard'
      ? { v: state.drawn.card.v, m: state.drawn.card.m, id: state.drawn.card.id, from: state.drawn.from }
      : { from: state.drawn.from }) : null,
    wish2: state.wish2 ? (state.turn === me ? state.wish2.map(c => ({ v: c.v })) : state.wish2.map(() => ({}))) : null,
    pending: pd ? { kind: pd.kind, by: pd.by, need: state.players.map(p => !!pd.need[p.id]), done: state.players.map(p => pd.picks[p.id] !== undefined) } : null,
    players: state.players.map((p, i) => ({
      id: p.id, name: p.name, total: p.total, stars: p.stars, ready: p.ready, away: !!p.away, history: p.history, turns: p.turns, pranke: p.pranke,
      cards: p.cards.map(c => (c.up || showAll) ? pub(c) : (easy && i === me) ? { id: c.id, up: false, v: c.v, mine: true } : { id: c.id, up: false }),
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

function done(state, reveals) {
  state.seq++;
  return { ok: true, reveals };
}

export function serialize(state) {
  const { rnd, ...rest } = state;
  return JSON.stringify(rest);
}
export function deserialize(json, rnd = Math.random) {
  return { ...JSON.parse(json), rnd };
}
