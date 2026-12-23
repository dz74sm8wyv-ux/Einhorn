// Lionstar – Spiel-Engine: reine Logik, läuft nur beim Gastgeber (autoritativ).
// Drei Modi: 'easy' (Einfach), 'normal', 'adv' (Advanced). Werte 0 … 12, die 0 ist am besten.

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const MODES = ['easy', 'normal', 'adv'];
export const EASY_TURNS = 6;      // Züge pro Runde im Einfach-Modus
export const EASY_ROUNDS = 3;     // Runden im Einfach-Modus
export const SKY_STARS = 6;       // Sternenhimmel im Advanced-Modus
export const PENALTY = 7;         // falsch gebrüllt: +7
export const MAGIC_KEYS = ['wunschruf', 'brueller', 'finsternis', 'komet', 'pranke'];
// Reaktionen, nach Stimmung gruppiert: Freude, Liebe & süß, entsetzt, Sonstiges
export const EMOTE_GROUPS = [
  ['😀', '😂', '🥳', '🤩', '😎', '👏', '🙌', '🔥'],
  ['😍', '🥰', '😘', '🤗', '💖', '🥺', '😻', '🦁'],
  ['😮', '😱', '🙀', '😨', '🫣', '🤯', '😬', '🙈'],
  ['🤔', '😏', '😴', '😢', '😡', '👍', '👎', '🌠'],
  ['🦄', '🌈', '🍀', '🎉', '🤠', '🧐', '🫶', '💤'], // Plus-Paket
]
export const EMOTES = EMOTE_GROUPS.flat();

// Aktionen der Zahlenkarten (nur Normal und Advanced), nur beim Abwerfen einer frisch gezogenen Stapelkarte
export function abilityOf(v, mode) {
  if (mode === 'easy' || typeof v !== 'number') return null;
  if (v === 5 || v === 6) return 'glance';   // Check: eigene Karte ansehen
  if (v === 8 || v === 9) return 'prowl';    // Sneak: fremde Karte ansehen
  if (v === 10 || v === 11) return 'pounce'; // Switch: blind tauschen
  return null;
}

export function buildDeck(mode, house = HOUSE_DEFAULT) {
  const deck = [];
  const add = (v, n) => { for (let i = 0; i < n; i++) deck.push({ id: '', v, k: i, up: false }); }; // k: Motiv-Variante 0..3
  add(0, 2);
  for (let v = 1; v <= 12; v++) add(v, 4);
  if (mode === 'adv' && house.magic !== false) for (const m of MAGIC_KEYS) for (let i = 0; i < 2; i++) deck.push({ id: '', v: null, m, up: false });
  return deck; // 50 Karten (Advanced 60)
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

export function handScore(cards) { return cards.reduce((t, c) => t + c.v, 0); }

const idxOf = (state, pid) => state.players.findIndex(p => p.id === pid);
const active = state => state.players.map((p, i) => i).filter(i => !state.players[i].away);
const err = e => ({ ok: false, error: e });
const fx = (state, o) => { state.fxn = (state.fxn || 0) + 1; state.fx = { n: state.fxn, ...o }; };
const vname = v => String(v);
// Spielmeldungen als Vorlage + Werte: jedes Gerät übersetzt sie selbst (i18n)
function log(state, msg, p) { state.log.push(p ? [msg, p] : [msg]); if (state.log.length > 40) state.log.shift(); }
// Wichtige Momente der Nacht (für den Rückblick): nur öffentliche Ereignisse, die schon im Protokoll stehen
function keep(state) { (state.moments ||= []).push(state.log[state.log.length - 1]); if (state.moments.length > 12) state.moments.shift(); }
// Hausregeln: vor dem Spiel für alle gleich einstellbar
//   twins   Löwenpaar/Rudel erlaubt (Normal/Advanced)
//   magic   Zauberkarten im Stapel (nur Advanced)
//   memo    Gedächtnisstütze: gesehene eigene Karten zeigen ihren Wert klein in der Ecke (nur für einen selbst)
//   preview Brüll-Vorschau vor dem Brüllen
//   brave   Löwenmut: wer mit mindestens einer nie gesehenen eigenen Karte brüllt und gewinnt, bekommt −3
//   zero    Stern-Bonus: Nachtsumme genau 0 gibt −5
//   fast    Schnelle Nacht: nur 30 Karten im Spiel; ist der Stapel leer, haben alle anderen noch einen Zug
export const HOUSE_DEFAULT = { twins: true, magic: true, memo: false, preview: false, brave: false, zero: false, fast: false };
export const BRAVE_BONUS = -3, ZERO_BONUS = -5, FAST_CARDS = 30;
export function normHouse(h) { const o = { ...HOUSE_DEFAULT }; for (const k in o) if (typeof h?.[k] === 'boolean') o[k] = h[k]; return o; }

function newIds(state) {
  const used = new Set();
  for (const p of state.players) for (const c of p.cards) used.add(c.id);
  for (const c of state.discard) used.add(c.id);
  for (const c of state.deck) { let t; do { t = 'x' + Math.floor(secureRnd() * 2 ** 40).toString(36); } while (used.has(t)); used.add(t); c.id = t; }
}

export function createGame(players, opts = {}, rnd = secureRnd) {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new Error('2–5 Spieler');
  const mode = MODES.includes(opts.mode) ? opts.mode : 'normal';
  const rounds = mode === 'easy' ? EASY_ROUNDS : ([3, 8].includes(opts.nights) ? opts.nights : 5);
  const state = {
    rnd, mode, rounds, house: normHouse(opts.house),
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
  state.deck = shuffle(buildDeck(state.mode, state.house), state.rnd);
  state.moments = [];
  newIds(state);
  state.discard = [];
  for (const p of state.players) {
    p.cards = state.deck.splice(0, 4);
    p.ready = !!p.away; p.turns = 0; p.pranke = 0; p.seen = [];
  }
  if (state.house?.fast && state.mode !== 'easy') state.deck = state.deck.slice(0, Math.max(8, FAST_CARDS - 4 * state.players.length));
  // erste Ablagekarte: eine Zahlenkarte (Zauberkarten werden untergemischt)
  let fi = state.deck.findIndex(c => c.m === undefined);
  const first = state.deck.splice(fi, 1)[0];
  first.up = true; first.used = true;
  state.discard.push(first); state.topBy = null;
  state.startIdx = startIdx; state.turn = startIdx;
  state.drawn = null; state.pending = null; state.ability = null;
  state.caller = null; state.finalTurnsLeft = 0; state.finalBy = null;
  state.roundResult = null; state.turnCount = 0;
  state.sky = state.mode === 'adv' ? SKY_STARS : 0;
  if (state.mode === 'easy') {
    state.phase = 'turn';
    if (state.players[state.turn].away) { state.turn = (state.turn + state.players.length - 1) % state.players.length; advance(state); }
    log(state, 'Runde {p0}: {p1} beginnt.', { p0: state.round, p1: state.players[state.turn].name });
  } else {
    state.phase = 'start';
    log(state, 'Nacht {p0}: Jede Person schaut sich heimlich zwei eigene Karten an.', { p0: state.round });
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
    log(state, 'Alle haben eine Karte aufgedeckt. 🦁');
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
    log(state, 'Komet! {p0} Karten wandern eine Person weiter. 💫', { p0: ring.length }); keep(state);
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
  if ('val' in a && !(Number.isInteger(a.val) && a.val >= 0 && a.val <= 12)) return false;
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

  // Start: zwei eigene Karten heimlich ansehen
  if (a.type === 'startPick') {
    if (state.phase !== 'start') return err('Nicht jetzt');
    if (me.ready) return err('Schon gewählt');
    const idx = a.idx || [];
    if (idx.length !== 2 || idx[0] === idx[1] || !me.cards[idx[0]] || !me.cards[idx[1]]) return err('Wähle zwei verschiedene Karten');
    for (const i of idx) { const c = me.cards[i]; reveals.push({ to: pid, owner: pid, cardId: c.id, v: c.v, k: c.k, m: c.m }); }
    me.ready = true;
    fx(state, { kind: 'startPeek', p: pi, idx });
    log(state, '{p0} hat sich zwei Karten angesehen.', { p0: name });
    if (state.players.every(p => p.ready)) beginTurns(state);
    return done(state, reveals);
  }

  if (a.type === 'back') {
    if (!me.away) return err('Nicht jetzt');
    me.away = false;
    log(state, '{p0} spielt wieder mit. 👋', { p0: name });
    return done(state, reveals);
  }

  if (a.type === 'skipPlayer') {
    if (!['start', 'turn', 'drawn', 'ability', 'pending'].includes(state.phase)) return err('Nicht jetzt');
    const ti = idxOf(state, a.target);
    if (ti < 0 || ti === pi) return err('Unbekannter Spieler');
    const t = state.players[ti];
    if (t.away) return err('Wird schon übersprungen');
    if (active(state).length <= 2) return err('Mindestens 2 Spieler müssen weiterspielen');
    t.away = true;
    log(state, '{p0} wird übersprungen. ⏭', { p0: t.name });
    if (state.phase === 'start') {
      t.ready = true;
      if (state.players.every(p => p.ready)) beginTurns(state);
    } else if (state.phase === 'pending') {
      // Wer übersprungen wird, wählt automatisch die erste verdeckte Karte
      if (state.pending.need[t.id] && state.pending.picks[t.id] === undefined) state.pending.picks[t.id] = t.cards.findIndex(c => !c.up);
      settlePending(state);
    } else if (state.turn === ti) {
      if (state.drawn) toDiscard(state, state.drawn.card, ti);
      state.drawn = null;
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
    if (pi === state.turn) return err('Die Paw ist für außerhalb deines Zugs');
    const old = me.cards[a.i];
    if (!old) return err('Wähle eine eigene Karte');
    state.discard.pop();
    top.up = true; me.cards[a.i] = top;
    me.pranke--;
    toDiscard(state, old, pi);
    fx(state, { kind: 'pranke', p: pi, i: a.i });
    log(state, '🐾 {p0} schnappt sich mit der Paw die {p1} und legt eine {p2} ab.', { p0: name, p1: vname(top.v), p2: vname(old.v) }); keep(state);
    return done(state, reveals);
  }

  if (pi !== state.turn) return err('Du bist nicht am Zug');

  switch (a.type) {
    case 'drawDeck': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const c = drawOne(state);
      if (!c) return err('Keine Karten mehr im Stapel');
      if (c.m !== undefined) return castMagic(state, pi, c, reveals);
      if (c.v <= 1) aw(me, 'lucky');
      state.drawn = { card: c, from: 'deck' };
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'deck' });
      log(state, '{p0} zieht vom Stapel.', { p0: name });
      return done(state, reveals);
    }
    case 'takeDiscard': {
      if (state.phase !== 'turn') return err('Nicht jetzt');
      const top = state.discard[state.discard.length - 1];
      if (!top) return err('Ablage leer');
      if (top.m !== undefined) return err('Zauberkarten kann man nicht von der Ablage nehmen');
      if ('i' in a && !me.cards[a.i]) return err('Wähle eine eigene Karte');
      state.drawn = { card: top, from: 'discard', topBy: state.topBy };
      state.discard.pop(); state.topBy = null;
      state.phase = 'drawn';
      fx(state, { kind: 'draw', p: pi, from: 'discard' });
      log(state, '{p0} nimmt die {p1} von der Ablage.', { p0: name, p1: vname(top.v) });
      if ('i' in a) return applyAction(state, pid, { type: 'exchange', i: a.i });
      return done(state, reveals);
    }
    case 'call': {
      if (easy) return err('Im Einfach-Modus endet die Runde von selbst');
      if (state.phase !== 'turn') return err('Nicht jetzt');
      if (state.caller !== null || state.finalBy !== null) return err('Die letzte Runde läuft schon');
      state.caller = pi; state.callTurns = me.turns || 0;
      state.finalBy = 'call';
      state.finalTurnsLeft = state.players.length - 1; // jeder andere Platz kommt noch einmal dran; Abwesende verbrauchen ihren Zug in advance()
      fx(state, { kind: 'call', p: pi });
      log(state, '{p0} brüllt! 🦁 Alle anderen haben noch einen Zug.', { p0: name }); keep(state);
      advance(state);
      return done(state, reveals);
    }
    case 'discardDrawn': {
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      if (state.drawn.from === 'discard') return err('Karte von der Ablage muss getauscht oder zurückgelegt werden');
      const c = state.drawn.card, from = state.drawn.from;
      state.drawn = null;
      toDiscard(state, c, pi);
      fx(state, { kind: 'discard', p: pi });
      log(state, '{p0} wirft eine {p1} ab.', { p0: name, p1: vname(c.v) });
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
      nc.up = false; // eingetauschte Karten liegen immer verdeckt
      me.cards[a.i] = nc; (me.seen ||= []).push(nc.id); // die gezogene Karte hat man gesehen
      state.drawn = null;
      toDiscard(state, old, pi);
      fx(state, { kind: 'exchange', p: pi, i: a.i, from, up: nc.up });
      log(state, '{p0} tauscht Karte {p1} und legt eine {p2} ab.', { p0: name, p1: a.i + 1, p2: vname(old.v) });
      endTurn(state);
      return done(state, reveals);
    }
    case 'twin': {
      // Löwenpaar (2) / Rudel (3+): gleiche eigene Karten gemeinsam gegen die gezogene Karte tauschen
      if (easy) return err('Im Einfach-Modus gibt es keinen Zwillingstausch');
      if (state.house && !state.house.twins) return err('Löwenpaar ist in diesem Spiel ausgeschaltet');
      if (state.phase !== 'drawn') return err('Nicht jetzt');
      const idx = [...new Set(a.idx || [])].sort((x, y) => x - y);
      if (idx.length < 2 || idx.some(i => !me.cards[i])) return err('Wähle mindestens 2 eigene Karten');
      const nc = state.drawn.card, from = state.drawn.from;
      state.drawn = null; (me.seen ||= []).push(nc.id);
      const vals = idx.map(i => me.cards[i].v);
      const ok = vals.every(v => v === vals[0]);
            nc.up = false;
      if (ok) {
        const gone = idx.map(i => me.cards[i]);
        for (let k = idx.length - 1; k >= 1; k--) me.cards.splice(idx[k], 1);
        me.cards[idx[0]] = nc;
        for (const c of gone) toDiscard(state, c, pi);
        fx(state, { kind: 'twin', p: pi, idx, ok: true, from, v: vals[0] }); aw(me, 'twin');
        log(state, idx.length === 2 ? '🦁 Löwenpaar! {n} legt {k}× die {v} ab und hat nur noch {c} Karten.' : '🦁 Rudel! {n} legt {k}× die {v} ab und hat nur noch {c} Karten.', { n: name, k: idx.length, v: vname(vals[0]), c: me.cards.length }); keep(state);
      } else {
        for (const i of idx) me.cards[i].up = true;
        me.twOpen = idx.map(i => me.cards[i].id); // bleiben nur offen, bis die Person wieder dran ist
        me.cards.push(nc);
        fx(state, { kind: 'twin', p: pi, idx, ok: false, from, add: me.cards.length - 1 });
        log(state, idx.length === 2 ? '{n} versucht ein Löwenpaar: {v} – nicht gleich. Die Karten bleiben bis zum nächsten Zug offen, die gezogene Karte kommt dazu.' : '{n} versucht ein Rudel: {v} – nicht gleich. Die Karten bleiben bis zum nächsten Zug offen, die gezogene Karte kommt dazu.', { n: name, v: vals.map(vname).join(', ') }); keep(state);
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'glance': {
      if (state.phase !== 'ability' || state.ability !== 'glance') return err('Nicht jetzt');
      const c = me.cards[a.i];
      if (!c || c.up) return err('Wähle eine deiner verdeckten Karten');
      reveals.push({ to: pid, owner: pid, cardId: c.id, v: c.v, k: c.k, m: c.m });
      fx(state, { kind: 'glance', p: pi, i: a.i });
      log(state, '🌙 {p0} schaut sich eine eigene Karte an.', { p0: name });
      endTurn(state);
      return done(state, reveals);
    }
    case 'prowl': {
      if (state.phase !== 'ability' || state.ability !== 'prowl') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi || state.players[ti].away) return err('Wähle einen Mitspieler');
      const c = state.players[ti].cards[a.i];
      if (!c || c.up) return err('Wähle eine verdeckte Karte');
      reveals.push({ to: pid, owner: a.target, cardId: c.id, v: c.v, k: c.k, m: c.m });
      fx(state, { kind: 'prowl', p: pi, tp: ti, ti: a.i }); aw(me, 'sneak');
      log(state, '🐾 {p0} schleicht sich an und schaut eine Karte von {p1} an.', { p0: name, p1: state.players[ti].name });
      endTurn(state);
      return done(state, reveals);
    }
    case 'pounce': {
      if (state.phase !== 'ability' || state.ability !== 'pounce') return err('Nicht jetzt');
      const ti = idxOf(state, a.target);
      if (ti < 0 || ti === pi || state.players[ti].away) return err('Wähle einen Mitspieler');
      const other = state.players[ti];
      const mc = me.cards[a.own], oc = other.cards[a.i];
      if (!mc || !oc) return err('Wähle eine eigene und eine fremde Karte');
      [me.cards[a.own], other.cards[a.i]] = [oc, mc];
      mc.up = false; oc.up = false; // geklaute oder weggegebene Karten liegen danach verdeckt
      fx(state, { kind: 'pounce', p: pi, own: a.own, tp: ti, ti: a.i }); aw(me, 'switch');
      log(state, '🦁 {p0} springt und tauscht blind eine Karte mit {p1}.', { p0: name, p1: other.name }); keep(state);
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
        log(state, '🌠 {p0} wünscht sich eine {p1} – niemand hat eine.', { p0: name, p1: vname(a.val) }); keep(state);
      } else {
        const t = state.players[hit.ti], got = t.cards[hit.ci];
        t.cards[hit.ci] = mine; me.cards[a.own] = got;
        mine.up = true; got.up = true;
        fx(state, { kind: 'wunschruf', p: pi, val: a.val, own: a.own, tp: hit.ti, ti: hit.ci });
        log(state, '🌠 {p0} wünscht sich eine {p1} und bekommt sie von {p2} (gibt eine {p3}).', { p0: name, p1: vname(a.val), p2: t.name, p3: vname(mine.v) }); keep(state);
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
      log(state, '🌑 Eclipse! Bei {p0} werden {p1} offene Karten wieder verdeckt.', { p0: t.name, p1: n }); keep(state);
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
        log(state, '⭐ Sternbild! {p0} legt {p1} + {p2} = 10 ab und hat nur noch {p3} Karten.', { p0: name, p1: vname(cx.v), p2: vname(cy.v), p3: me.cards.length }); keep(state);
      } else {
        cx.up = true; cy.up = true;
        fx(state, { kind: 'constellation', p: pi, idx: [x, y], ok: false });
        log(state, '⭐ {p0} versucht ein Sternbild: {p1} + {p2} ist nicht 10 – beide bleiben offen.', { p0: name, p1: vname(cx.v), p2: vname(cy.v) }); keep(state);
      }
      endTurn(state);
      return done(state, reveals);
    }
    case 'returnDiscard': { // aus Versehen von der Ablage genommen: offen zurücklegen, Zug beginnt neu
      if (state.phase !== 'drawn' || state.drawn.from !== 'discard') return err('Nicht jetzt');
      const c = state.drawn.card;
      state.discard.push(c); state.topBy = state.drawn.topBy ?? null;
      state.drawn = null; state.phase = 'turn';
      fx(state, { kind: 'discard', p: pi });
      log(state, '{p0} legt die {p1} zurück auf die Ablage.', { p0: name, p1: vname(c.v) });
      return done(state, reveals);
    }
    case 'skipAbility': { // jede Aktion und jede Zauberkarte darf man auslassen
      if (state.phase !== 'ability') return err('Nicht jetzt');
      log(state, '{p0} verzichtet auf die Aktion.', { p0: name });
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
  const label = { wunschruf: 'Wishcall', brueller: 'Roar', finsternis: 'Eclipse', komet: 'Comet', pranke: 'Paw' }[c.m];
  log(state, '✨ {p0} zieht die Zauberkarte {p1}!', { p0: me.name, p1: label }); keep(state);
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
  if (ab === 'glance') return me.cards.some(c => !c.up);
  if (ab === 'prowl') return others.some(p => p.cards.some(c => !c.up));
  if (ab === 'pounce') return me.cards.length > 0 && others.some(p => p.cards.length > 0);
  if (ab === 'wunschruf') return me.cards.length > 0 && others.length > 0;
  if (ab === 'finsternis') return others.length > 0;
  return true;
}

function drawOne(state) {
  if (!state.deck.length) reshuffle(state);
  return state.deck.shift() || null;
}

// Karte offen auf die Ablage. Im Advanced-Modus löscht jede abgelegte 0 einen Stern.
function toDiscard(state, c, pi) {
  c.up = true;
  state.discard.push(c);
  state.topBy = pi;
  if (state.mode === 'adv' && c.v === 0 && state.sky > 0) {
    state.sky--;
    log(state, 'Ein Stern erlischt (noch {p0}). ✦', { p0: state.sky });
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
  state.finalTurnsLeft = state.players.length - 1;
  fx(state, { kind: 'dark', p: state.turn });
  log(state, 'Der Sternenhimmel ist dunkel – alle anderen haben noch einen Zug. 🌌'); keep(state);
  return true;
}

function endTurn(state) {
  state.ability = null;
  const cur = state.players[state.turn];
  cur.turns++;
  state.turnCount++;
  if (state.mode === 'adv' && state.sky > 0 && state.turnCount % Math.max(1, active(state).length) === 0) {
    state.sky--;
    log(state, 'Eine Tischrunde ist vorbei – ein Stern erlischt (noch {p0}). ✦', { p0: state.sky });
  }
  if (state.finalBy !== null) {
    state.finalTurnsLeft--;
    if (state.finalTurnsLeft <= 0) return endRound(state);
  } else if (afterSkyChange(state)) {
    if (state.finalTurnsLeft <= 0) return endRound(state);
  }
  if (state.mode === 'easy' && active(state).every(i => state.players[i].turns >= EASY_TURNS)) return endRound(state);
  // Schnelle Nacht: leerer Stapel läutet die letzte Runde ein
  if (state.house?.fast && state.mode !== 'easy' && !state.deck.length && state.finalBy === null) {
    state.finalBy = 'deck'; state.finalTurnsLeft = active(state).length - 1;
    log(state, 'Der Stapel ist leer – alle anderen haben noch einen Zug.'); keep(state);
    if (state.finalTurnsLeft <= 0) return endRound(state);
  }
  // Stapel leer und nichts zum Mischen (z. B. viele Fehlversuche): die Nacht endet
  if (!state.deck.length && state.discard.length < 2) { log(state, 'Keine Karten mehr zum Ziehen – die Nacht endet.'); return endRound(state); }
  state.phase = 'turn';
  advance(state);
}
function advance(state) {
  const n = state.players.length;
  for (let k = 0; k < n; k++) {
    state.turn = (state.turn + 1) % n;
    const p = state.players[state.turn];
    if (p.twOpen?.length) { // misslungenes Löwenpaar/Rudel: zu Beginn des nächsten eigenen Zugs wieder verdeckt
      for (const c of p.cards) if (p.twOpen.includes(c.id)) c.up = false;
      p.twOpen = [];
    }
    if (!p.away && !(state.mode === 'easy' && p.turns >= EASY_TURNS)) return;
    if (p.away && state.finalBy !== null && --state.finalTurnsLeft <= 0) return endRound(state);
  }
}
function beginTurns(state) {
  state.phase = 'turn';
  if (state.players[state.turn].away) { state.turn = (state.turn + state.players.length - 1) % state.players.length; advance(state); }
  log(state, '{p0} beginnt.', { p0: state.players[state.turn].name });
}

// Wertung einer Runde: jede Person ihre Summe; wer gebrüllt hat: kleinste Summe (auch gleichauf) = 0, sonst Summe +7
export function scoreRound(players, mode, caller) {
  const sums = players.map(p => handScore(p.cards));
  const raw = sums.slice();
  const pairs = players.map(() => []);
  const scores = sums.slice();
  const notes = players.map(() => []);
  const act = players.map((p, i) => i).filter(i => !players[i].away);
  const min = Math.min(...act.map(i => sums[i]));
  const winners = act.filter(i => sums[i] === min);
  if (mode !== 'easy' && caller !== null && caller !== undefined) {
    if (winners.includes(caller)) { scores[caller] = 0; notes[caller].push('Brüll! geglückt = 0'); }
    else { scores[caller] += PENALTY; notes[caller].push(`Brüll! daneben +${PENALTY}`); }
  }
  return { sums, raw, pairs, scores, notes, winners };
}

// Auszeichnungen am Spielende: kleine Zähler pro Person über das ganze Spiel
function aw(p, k, n = 1) { const A = p.aw || (p.aw = {}); A[k] = (A[k] || 0) + n; }
export const AWARDS = [
  { k: 'roar', ic: '📣', n: 'Mutigster Brüll', low: true },   // erfolgreich gebrüllt nach den wenigsten eigenen Zügen
  { k: 'switch', ic: '🔄', n: 'Meister-Switch' },
  { k: 'lucky', ic: '🍀', n: 'Glückspilz' },                  // die meisten 0 und 1 vom Stapel gezogen
  { k: 'night', ic: '🌙', n: 'Tiefste Nacht', low: true },
  { k: 'twin', ic: '💞', n: 'Paar-Profi' },
  { k: 'sneak', ic: '🐾', n: 'Spürnase' },
];
function awards(P) {
  const out = [];
  for (const d of AWARDS) {
    const vals = P.map(p => p.away ? undefined : p.aw?.[d.k]).map(v => (v === undefined || (!d.low && v <= 0)) ? null : v);
    const ok = vals.filter(v => v !== null); if (!ok.length) continue;
    const best = d.low ? Math.min(...ok) : Math.max(...ok);
    const is = vals.map((v, i) => v === best ? i : -1).filter(i => i >= 0);
    if (d.k === 'night' && is.length === P.length) continue; // alle gleich: keine Auszeichnung
    out.push({ k: d.k, is, val: best });
  }
  return out.slice(0, 4);
}
function endRound(state) {
  const { sums, raw, pairs, scores, notes, winners } = scoreRound(state.players, state.mode, state.caller);
  const H = state.house || HOUSE_DEFAULT;
  if (state.mode !== 'easy') state.players.forEach((p, i) => {
    if (p.away) return;
    if (H.zero && sums[i] === 0) { scores[i] += ZERO_BONUS; notes[i].push(`Stern-Bonus ${ZERO_BONUS}`); }
    if (H.brave && state.caller === i && winners.includes(i) && p.cards.some(c => !c.up && !(p.seen || []).includes(c.id))) { scores[i] += BRAVE_BONUS; notes[i].push(`Löwenmut ${BRAVE_BONUS}`); }
  });
  state.players.forEach((p, i) => {
    if (p.away) return;
    const A = p.aw || (p.aw = {});
    if (A.night === undefined || scores[i] < A.night) A.night = scores[i];
    if (state.caller === i && winners.includes(i) && (A.roar === undefined || state.callTurns < A.roar)) A.roar = state.callTurns;
  });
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
  state.drawn = null; state.pending = null;
  log(state, 'Runde beendet – alle Karten werden aufgedeckt.');
  if (state.round >= state.rounds) {
    const P = state.players;
    const key = i => state.mode === 'easy' ? [-P[i].stars, P[i].total] : [P[i].total, 0];
    const cmp = (x, y) => { const a = key(x), b = key(y); return a[0] - b[0] || a[1] - b[1]; };
    const order = P.map((p, i) => i).sort(cmp);
    const best = order[0], worst = order[order.length - 1];
    state.gameResult = { mode: state.mode, ranking: order.map(i => ({ i, name: P[i].name, total: P[i].total, stars: P[i].stars, winner: cmp(i, best) === 0, loser: cmp(i, worst) === 0 && cmp(worst, best) !== 0 })) };
    state.gameResult.awards = awards(P);
    state.phase = 'gameOver';
    const ws = state.gameResult.ranking.filter(r => r.winner).map(r => r.name);
    log(state, ws.length > 1 ? 'Spielende! {w} gewinnen.' : 'Spielende! {w} gewinnt.', { w: ws.join(' & ') });
  }
}

// Gefilterte Sicht für einen Spieler (verdeckte Werte werden entfernt)
export function viewFor(state, pid) {
  const me = idxOf(state, pid);
  const showAll = state.phase === 'roundOver' || state.phase === 'gameOver';
  const easy = state.mode === 'easy';
  const top = state.discard[state.discard.length - 1];
  const pub = c => ({ id: c.id, up: !!c.up, v: c.v, m: c.m, k: c.k });
  const pd = state.pending;
  return {
    me, mode: state.mode, rounds: state.rounds, house: state.house || HOUSE_DEFAULT, moments: state.moments || [],
    phase: state.phase, turn: state.turn, round: state.round,
    ability: state.phase === 'ability' ? state.ability : null,
    caller: state.caller, finalBy: state.finalBy,
    finalLeft: state.finalBy !== null ? state.finalTurnsLeft : 0,
    sky: state.sky, skyMax: SKY_STARS, easyTurns: EASY_TURNS,
    deckCount: state.deck.length,
    discardTop: top ? { v: top.v, m: top.m, k: top.k } : null,
    discardCount: state.discard.length,
    topBy: state.topBy ?? null,
    drawn: state.drawn ? (state.turn === me || state.drawn.from === 'discard'
      ? { v: state.drawn.card.v, m: state.drawn.card.m, k: state.drawn.card.k, id: state.drawn.card.id, from: state.drawn.from }
      : { from: state.drawn.from }) : null,
    pending: pd ? { kind: pd.kind, by: pd.by, need: state.players.map(p => !!pd.need[p.id]), done: state.players.map(p => pd.picks[p.id] !== undefined) } : null,
    players: state.players.map((p, i) => ({
      id: p.id, name: p.name, total: p.total, stars: p.stars, ready: p.ready, away: !!p.away, history: p.history, turns: p.turns, pranke: p.pranke,
      cards: p.cards.map(c => (c.up || showAll) ? pub(c) : (easy && i === me) ? { id: c.id, up: false, v: c.v, k: c.k, mine: true } : { id: c.id, up: false }),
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
  for (const r of reveals) if (r.to === r.owner) { const p = state.players.find(x => x.id === r.owner); if (p && !(p.seen ||= []).includes(r.cardId)) p.seen.push(r.cardId); }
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
