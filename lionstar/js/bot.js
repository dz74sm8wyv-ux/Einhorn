// Bot-Gegner (laufen nur beim Gastgeber, auf dem eigenen Gerät).
// Ein Bot sieht genau das, was ein Mensch an seinem Platz sehen würde: seine Sicht (viewFor)
// und die Karten, die ihm gezeigt wurden (reveals). Gedächtnis: mem.known[cardId] = Wert.
//   cub   = „Junges“  – spielt fröhlich und eher zufällig, vergisst schnell
//   lioness = „Löwin“ – merkt sich ihre Karten, tauscht klug, brüllt bei niedriger Summe
//   king  = „König“   – zählt zusätzlich alle gesehenen Karten, merkt sich fremde Karten und brüllt im richtigen Moment
import { buildDeck, abilityOf } from './engine.js?v=34';

export const LEVELS = ['cub', 'lioness', 'king'];
export const BOT_NAMES = { cub: ['Pip', 'Tami', 'Fips', 'Lulu'], lioness: ['Zuri', 'Ama', 'Lea', 'Kaya'], king: ['Leo', 'Rex', 'Baraka', 'Ari'] };

export let KING_MARGIN = 2, KING_MAX = 10, KING_BLUFF = .45;
export function tuneBluff(b) { KING_BLUFF = b; }
export function tune(m, x) { KING_MARGIN = m; KING_MAX = x; }
export const stats = { judged: 0, forced: 0 };
export function newMem() { return { known: {}, round: 0, dc: 0, seen: [] }; }
export function remember(mem, cardId, v) { if (cardId) mem.known[cardId] = v; }

const R = arr => arr[Math.random() * arr.length | 0];
const val = (mem, c) => c.up || c.mine ? c.v : mem.known[c.id];

// Erwartungswert einer unbekannten Karte: Junges/Löwin schätzen grob, der König zählt Karten
function unknownMean(v, mem, level) {
  if (level !== 'king') return 6;
  const left = {};
  for (const c of buildDeck(v.mode, v.house)) if (c.m === undefined) left[c.v] = (left[c.v] || 0) + 1;
  const take = x => { if (x !== undefined && left[x]) left[x]--; };
  for (const x of mem.seen) take(x);
  for (const p of v.players) for (const c of p.cards) if (c.up) take(c.v);
  for (const id in mem.known) take(mem.known[id]);
  let n = 0, s = 0; for (const k in left) { n += left[k]; s += k * left[k]; }
  return n ? s / n : 6;
}

// Merkt sich Ablagekarten (für das Zählen) und räumt das Gedächtnis zu Rundenbeginn auf
export function observe(v, mem, level) {
  if (mem.round !== v.round) { mem.round = v.round; mem.known = level === 'cub' ? {} : Object.fromEntries(Object.entries(mem.known).filter(([id]) => v.players.some(p => p.cards.some(c => c.id === id)))); mem.seen = []; mem.dc = v.discardCount; }
  if (v.discardCount > mem.dc && v.discardTop && v.discardTop.m === undefined) mem.seen.push(v.discardTop.v);
  else if (v.discardCount === mem.dc - 1) mem.seen.pop(); // jemand hat die oberste Ablagekarte genommen
  else if (v.discardCount < mem.dc) mem.seen = v.discardTop && v.discardTop.m === undefined ? [v.discardTop.v] : []; // neu gemischt
  mem.dc = v.discardCount;
  // Löwin und König merken sich, welche Karte jemand von der Ablage nimmt: sie ist öffentlich und landet in seiner Hand
  if (level !== 'cub' && v.drawn?.from === 'discard' && v.drawn.id && v.drawn.v !== undefined && v.turn !== v.me) mem.known[v.drawn.id] = v.drawn.v;
  // Junges vergisst ab und zu etwas
  if (level === 'cub') for (const id in mem.known) if (Math.random() < .15) delete mem.known[id];
}

function myEstimate(v, mem, level) {
  const mu = unknownMean(v, mem, level);
  return v.players[v.me].cards.reduce((t, c) => t + (val(mem, c) ?? mu), 0);
}
function oppEstimate(v, mem, level, i) {
  const mu = unknownMean(v, mem, level);
  return v.players[i].cards.reduce((t, c) => t + (c.up ? c.v : (level === 'king' && mem.known[c.id] !== undefined ? mem.known[c.id] : mu)), 0);
}
const others = v => v.players.map((p, i) => i).filter(i => i !== v.me && !v.players[i].away);

// schlechteste eigene Karte (höchster bekannter/geschätzter Wert) – Rückgabe {i, ev}
function worstOwn(v, mem, level) {
  const mu = unknownMean(v, mem, level);
  let best = null;
  v.players[v.me].cards.forEach((c, i) => {
    const x = val(mem, c); const ev = x ?? mu + .01; // bei Gleichstand lieber unbekannte Karte ersetzen
    if (!best || ev > best.ev) best = { i, ev, known: x !== undefined };
  });
  return best;
}

// Wann wird gebrüllt?
function wantsCall(v, mem, level) {
  if (v.mode === 'easy' || v.finalBy !== null) return false;
  const me = v.players[v.me];
  const unknown = me.cards.filter(c => val(mem, c) === undefined).length;
  const mine = myEstimate(v, mem, level);
  const turns = me.turns || 0;
  const mu = unknownMean(v, mem, level);
  const r = level === 'cub' ? turns >= 5 && Math.random() < .25
    : turns >= 10 ? 'forced' // irgendwann muss die Nacht enden
    : level === 'lioness' ? (unknown === 0 && mine <= 8) || (unknown <= 1 && mine <= 11 && turns >= 4)
    // König: wenn er sicher genug vorne liegt (Schätzung der anderen aus gezählten und erspähten Karten)
    : (unknown === 0 && mine <= 5) || (turns >= 2 && unknown <= 1 && mine + unknown * 1.5 < Math.min(...others(v).map(i => oppEstimate(v, mem, level, i))) - KING_MARGIN && mine <= KING_MAX)
      // Bluff: ab und zu früh brüllen, wenn die bekannten Karten sehr niedrig sind, auch mit einer unbekannten
      || (turns >= 2 && turns <= 4 && unknown === 1 && mine - mu <= 3 && Math.random() < KING_BLUFF);
  if (r) stats[r === 'forced' ? 'forced' : 'judged']++;
  return !!r;
}

// Liefert die nächste Aktion für den Bot (oder null, wenn er nichts tun muss)
export function decide(v, mem, level) {
  const me = v.players[v.me];
  if (!me || me.away) return null;
  const mu = unknownMean(v, mem, level);

  if (v.phase === 'start' && !me.ready) { const a = [0, 1, 2, 3].slice(0, me.cards.length); a.sort(() => Math.random() - .5); return { type: 'startPick', idx: a.slice(0, 2).sort() }; }

  if (v.phase === 'pending' && v.pending?.need[v.me] && !v.pending.done[v.me]) {
    const down = me.cards.map((c, i) => [c, i]).filter(([c]) => !c.up);
    if (level === 'cub') return { type: 'pendingPick', i: R(down)[1] };
    // Brüller: niedrigste Karte zeigen (schadet am wenigsten); Komet: höchste Karte weitergeben
    const score = ([c]) => val(mem, c) ?? mu;
    down.sort((a, b) => score(a) - score(b));
    return { type: 'pendingPick', i: (v.pending.kind === 'komet' ? down[down.length - 1] : down[0])[1] };
  }

  if (v.turn !== v.me) return null;

  if (v.phase === 'turn') {
    if (wantsCall(v, mem, level)) return { type: 'call' };
    const top = v.discardTop;
    if (top && top.m === undefined) {
      const w = worstOwn(v, mem, level);
      const take = level === 'cub' ? top.v <= 2 && Math.random() < .6 : top.v <= 4 && top.v < w.ev - 1.5;
      if (take) return { type: 'takeDiscard', i: w.i };
    }
    return { type: 'drawDeck' };
  }

  if (v.phase === 'drawn' && v.drawn) {
    const d = v.drawn.v;
    const cards = me.cards;
    // Löwenpaar/Rudel: zwei bekannte gleiche Karten, deren Summe höher ist als die gezogene
    if (v.mode !== 'easy' && level !== 'cub' && v.house?.twins !== false) {
      const groups = {};
      cards.forEach((c, i) => { const x = val(mem, c); if (x !== undefined && !c.up) (groups[x] = groups[x] || []).push(i); });
      for (const x in groups) if (groups[x].length >= 2 && x * groups[x].length > d + 2) return { type: 'twin', idx: groups[x] };
    }
    if (level === 'cub') {
      // im Einfach-Modus sieht auch das Junge seine Karten: dann die höchste ersetzen
      if (d <= 4 || v.drawn.from === 'discard') return { type: 'exchange', i: v.mode === 'easy' ? worstOwn(v, mem, level).i : Math.random() * cards.length | 0 };
      return { type: 'discardDrawn' };
    }
    const w = worstOwn(v, mem, level);
    if (v.drawn.from === 'discard') return { type: 'exchange', i: w.i };
    // Aktionskarte lieber nutzen als behalten, wenn sie nicht gut ist
    const ab = abilityOf(d, v.mode);
    if (d < w.ev - (ab ? (level === 'king' ? 2.5 : 1.5) : .5)) return { type: 'exchange', i: w.i };
    return { type: 'discardDrawn' };
  }

  if (v.phase === 'ability') {
    const ab = v.ability;
    const opp = others(v);
    const downOf = i => v.players[i].cards.map((c, k) => [c, k]).filter(([c]) => !c.up);
    if (ab === 'glance') {
      const unk = downOf(v.me).filter(([c]) => val(mem, c) === undefined);
      const pick = unk.length ? R(unk) : R(downOf(v.me));
      return pick ? { type: 'glance', i: pick[1] } : { type: 'skipAbility' };
    }
    if (ab === 'prowl') {
      if (level === 'cub' && Math.random() < .4) return { type: 'skipAbility' };
      // König: dem Führenden (niedrigste Schätzung) in die Karten schauen
      const tgt = level === 'king' ? opp.filter(i => downOf(i).length).sort((a, b) => oppEstimate(v, mem, level, a) - oppEstimate(v, mem, level, b))[0] : R(opp.filter(i => downOf(i).length));
      if (tgt === undefined) return { type: 'skipAbility' };
      const unk = downOf(tgt).filter(([c]) => mem.known[c.id] === undefined);
      const pick = R(unk.length ? unk : downOf(tgt));
      return { type: 'prowl', target: v.players[tgt].id, i: pick[1] };
    }
    if (ab === 'pounce') {
      const w = worstOwn(v, mem, level);
      if (level === 'cub') return Math.random() < .5 ? { type: 'skipAbility' } : (() => { const t = R(opp); return { type: 'pounce', target: v.players[t].id, own: Math.random() * me.cards.length | 0, i: Math.random() * v.players[t].cards.length | 0 }; })();
      // bekannte niedrige fremde Karte holen, sonst blind nur mit einer hohen eigenen Karte springen
      let best = null;
      for (const t of opp) v.players[t].cards.forEach((c, k) => { const x = c.up ? c.v : mem.known[c.id]; if (x !== undefined && (!best || x < best.x)) best = { t, k, x }; });
      if (best && best.x < w.ev - 1) return { type: 'pounce', target: v.players[best.t].id, own: w.i, i: best.k };
      if (w.ev >= 8) { const t = R(opp); const dn = downOf(t); if (dn.length) return { type: 'pounce', target: v.players[t].id, own: w.i, i: R(dn)[1] }; }
      return { type: 'skipAbility' };
    }
    if (ab === 'wunschruf') { const w = worstOwn(v, mem, level); return { type: 'wishcall', val: level === 'cub' ? R([0, 1, 2]) : 0, own: w.i }; }
    if (ab === 'finsternis') {
      const tgt = opp.slice().sort((a, b) => v.players[b].cards.filter(c => c.up).length - v.players[a].cards.filter(c => c.up).length)[0];
      return { type: 'eclipse', target: v.players[tgt].id };
    }
    return { type: 'skipAbility' };
  }
  return null;
}
