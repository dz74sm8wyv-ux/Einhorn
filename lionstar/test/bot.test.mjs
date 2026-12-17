// Simuliert viele Partien nur mit Bots: Spiele müssen immer enden, König soll öfter gewinnen als Junges.
import * as E from '../js/engine.js';
import * as B from '../js/bot.js';
let games = 0, stuck = 0, bad = 0, awardGames = 0, withAwards = 0, badAw = 0;
const wins = { cub: 0, lioness: 0, king: 0 }, plays = { cub: 0, lioness: 0, king: 0 };
for (const mode of ['easy', 'normal', 'adv']) for (let g = 0; g < 120; g++) {
  const n = 2 + g % 4;
  const lv = Array.from({ length: n }, (_, i) => B.LEVELS[(i + g) % 3]);
  const seats = lv.map((l, i) => ({ id: 'b' + i, name: 'B' + i, l, mem: B.newMem() }));
  const st = E.createGame(seats.map(s => ({ id: s.id, name: s.name })), { mode, nights: 5 });
  let steps = 0;
  while (st.phase !== 'gameOver' && steps < 20000) {
    steps++;
    if (st.phase === 'roundOver') { E.applyAction(st, 'b0', { type: 'nextRound' }); continue; }
    let acted = false;
    const views = seats.map(s => { const v = E.viewFor(st, s.id); B.observe(v, s.mem, s.l); return v; });
    for (const [j, s] of seats.entries()) {
      const a = B.decide(views[j], s.mem, s.l); if (!a) continue;
      const r = E.applyAction(st, s.id, a);
      if (!r.ok) { bad++; if (bad < 6) console.log('ungültig', mode, s.l, JSON.stringify(a), r.error, st.phase, st.ability); const fb = st.phase === 'drawn' ? { type: 'discardDrawn' } : st.phase === 'ability' ? { type: 'skipAbility' } : { type: 'drawDeck' }; E.applyAction(st, s.id, fb); }
      else for (const rv of r.reveals) B.remember(seats.find(x => x.id === rv.to).mem, rv.cardId, rv.v);
      acted = true; break;
    }
    if (!acted) { stuck++; console.log('hängt', mode, st.phase, st.ability); break; }
  }
  if (st.phase !== 'gameOver') { stuck++; continue; }
  games++;
  if (mode !== 'easy') { awardGames++; if ((st.gameResult.awards || []).length) withAwards++; for (const a of st.gameResult.awards || []) if (!E.AWARDS.find(d => d.k === a.k) || !a.is.length) badAw++; }
  st.gameResult.ranking.forEach(r => { const l = seats[r.i].l; plays[l]++; if (r.winner) wins[l]++; });
}
console.log('Brüllen aus Einschätzung', B.stats.judged, 'erzwungen', B.stats.forced);
console.log('Partien', games, 'hängen', stuck, 'ungültige Züge', bad);
for (const l of B.LEVELS) console.log(l, 'Siegquote', (100 * wins[l] / plays[l]).toFixed(1) + '%');
console.log('Auszeichnungen in', withAwards, 'von', awardGames, 'Partien');
if (stuck || games < 360 || badAw || withAwards < awardGames) process.exit(1);
if (!(wins.king / plays.king > wins.cub / plays.cub)) { console.log('König nicht stärker als Junges'); process.exit(1); }
console.log('ok');
