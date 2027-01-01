// Ende-zu-Ende-Test: N Spieler in Headless-Chromium über lokale MQTT-Broker, bedient
// ausschließlich über die Oberfläche (Klicks, Wischregler), bis das Spiel vorbei ist.
// Aufruf: MODE=easy|normal|adv [N=3] [NIGHTS=5] [MOTION=1] [SHOTS=/tmp/ls] node test/e2e.mjs
// Voraussetzung: ws://127.0.0.1:9001 und :9002 (aedes) sowie statischer Server auf :8080.
import { chromium } from 'playwright';

const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/';
const MODE = process.env.MODE || 'normal';
const N = +(process.env.N || 3);
const NIGHTS = +(process.env.NIGHTS || 5);
const SHOTS = process.env.SHOTS || '';
const MOTION = process.env.MOTION === '1';
const SEED = +(process.env.SEED || 7);
let s = SEED; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);

const browser = await chromium.launch();
const names = ['Anna', 'Ben', 'Cleo', 'Dora', 'Emil'].slice(0, N);
const pages = [], errors = [], warn = []; let warnN = 0;
for (const n of names) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: MOTION ? 'no-preference' : 'reduce' });
  await ctx.addInitScript(([l, relay, CLAW_ON, world]) => { if (world) localStorage.setItem('ls-world', world[0]); if (world?.[1] === 'd') localStorage.setItem('ls-theme', 'light'); if (CLAW_ON) window.__claw = 1; window.TS_BROKERS = ['ws://127.0.0.1:9001', 'ws://127.0.0.1:9002']; if (relay) window.LS_RELAY_URL = relay; localStorage.setItem('ls-lang', l); sessionStorage.setItem('ls-intro', '1'); localStorage.setItem('ls-known', '1'); }, [process.env.UILANG || 'de', process.env.RELAY || '', !!process.env.CLAW, process.env.WORLD || '']);
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(`${n} PAGEERROR ${e.message}`));
  p.on('console', m => { if (m.type() === 'error') errors.push(`${n} console ${m.text()}`); });
  p.nm = n; pages.push(p);
}
const LG = process.env.UILANG || 'de', DICT = LG === 'de' ? null : (await import(`../i18n/${LG}.js`)).default;
const MODE_NAME = { easy: DICT?.strings['Einfach'] || 'Einfach', normal: 'Normal', adv: 'Advanced' };
const [h] = pages;
const st = p => p.evaluate(() => { const x = window.__ls?.(); if (!x || !x.view) return null; const v = x.view;
  return { v, modalKind: x.modalKind, uiMode: x.uiMode, sel: x.sel, wishVal: x.wishVal,
    modal: !document.getElementById('modal').classList.contains('hidden'),
    has: Object.fromEntries(['[data-act="drawDeck"]', '[data-act="takeDiscard"]:not([disabled])', '[data-act="discardDrawn"]', '[data-act="exchange"]', '[data-act="skipAbility"]',
      '[data-act="pranke"]', '[data-act="constel"]', '[data-act="constelGo"]', '[data-slide]', '[data-act="nextRound"]', '[data-tp]', '[data-wv]', '[data-eclipse]',
      '[data-act2]'].map(q => [q, !!document.querySelector(q)])) }; });
const click = async (p, q) => { try { await p.click(q, { timeout: 4000 }); } catch (e) { console.log('KLICK', p.nm, q, String(e.message).split('\n').slice(0, 6).join(' | ').slice(0, 400)); throw e; } };
const swipeCall = async p => {
  const k = await (await p.$('[data-slide] .knob')).boundingBox(), sl = await (await p.$('[data-slide]')).boundingBox();
  await p.mouse.move(k.x + k.width / 2, k.y + k.height / 2); await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(k.x + k.width / 2 + (sl.x + sl.width - k.x - k.width) * i / 10, k.y + k.height / 2);
  await p.mouse.up(); await p.waitForTimeout(500); // Wischen = Brüllen, ohne zweites Fenster
};
// Tippen auf den Regler erklärt das Wischen; im Fenster geht Brüllen auch per Knopf (Barrierefreiheit)
// Build 5: Tippen auf den Regler erklärt nur (Verstanden); Brüllen per Tastatur/VoiceOver bestätigt mit Knopf
const tapCall = async p => { await click(p, '[data-slide] .slt'); await p.waitForSelector('.modal [data-m="close"]', { timeout: 4000 }); if (await p.$('#mok')) throw new Error('Tippen zeigt Brüll-Knopf'); await click(p, '.modal [data-m="close"]'); await p.focus('[data-slide]'); await p.keyboard.press('Enter'); await p.waitForSelector('#mok', { timeout: 4000 }); await click(p, '#mok'); };
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` }); };

// ---------- Lobby ----------
await h.goto(URL);
await h.evaluate(() => document.getElementById('p-play')?.click()); await h.fill('#nm', names[0]); await h.click('#p-fr');
await h.click(`[data-fmode="${MODE}"]`); await h.click('#create');
await h.waitForFunction(() => /^[A-Z0-9]{5}$/.test(document.querySelector('.code')?.textContent || ''), null, { timeout: 20000 });
const code = await h.textContent('.code');
if (MODE !== 'easy') { await h.click('details.lmore summary'); await h.click(`[data-nights="${NIGHTS}"]`); }
for (const p of pages.slice(1)) { await p.goto(URL + '?r=' + code); await p.fill('#nm', p.nm); await p.click('#joinpre'); }
const BOTS = (process.env.BOTS || '').split(',').filter(Boolean);
for (const b of BOTS) await h.click(`[data-addbot="${b}"]`);
await h.waitForFunction(n => document.querySelectorAll('.plist li').length === n, N + BOTS.length, { timeout: 30000 });
await pages[1].waitForSelector(`.lmode:has-text("${MODE_NAME[MODE]}")`, { timeout: 10000 });
await shot(h, '01-lobby');
await h.click('#start');
for (const p of pages) await p.waitForFunction(() => window.__ls?.()?.view, null, { timeout: 20000 });

// ---------- Spielschleife ----------
const fx = new Map(); const bump = k => fx.set(k, (fx.get(k) || 0) + 1);
const seenSeq = new Map();
let steps = 0, idle = 0, rounds = 0, shots = new Set(), done = false;
const t0 = Date.now();
while (!done && steps < 6000) {
  steps++;
  let acted = false;
  for (const p of pages) {
    const S = await st(p); if (!S) continue;
    const v = S.v, me = v.players[v.me], my = v.turn === v.me;
    if (v.fx && seenSeq.get(p.nm) !== v.seq) { seenSeq.set(p.nm, v.seq); if (p === h) bump(v.fx.kind + (v.fx.m ? ':' + v.fx.m : '')); }
    if (v.phase === 'gameOver') { if (p === h) { if (!shots.has('end')) { shots.add('end'); await p.waitForTimeout(600); await shot(p, '09-ende'); } done = pages.length && true; } continue; }
    // Modale Fenster
    if (S.modal) {
      if (S.modalKind === 'reveal') { await click(p, '.mbox').catch(() => {}); acted = true; continue; }
      if (S.modalKind === 'round') {
        if (p === h && S.has['[data-act2]']) { if (!shots.has('r' + v.round)) { shots.add('r' + v.round); await shot(p, `08-wertung-${v.round}`); } rounds++; await click(p, '[data-act2]'); }
        else await click(p, '[data-m="close"]').catch(() => {});
        acted = true; continue;
      }
      await click(p, '[data-m="close"]').catch(() => {}); acted = true; continue;
    }
    const n0 = await p.evaluate(() => window.__ls().viewN);
    let sent = false;
    try {
      if (v.phase === 'start') {
        if (!me.ready) { await click(p, '[data-own="0"]'); await click(p, '[data-own="2"]'); bump('ui:startPick'); acted = true; }
      } else if (v.phase === 'pending') {
        if (v.pending.need[v.me] && !v.pending.done[v.me]) { const i = me.cards.findIndex(c => !c.up); bump('ui:pendingPick'); await click(p, `[data-own="${i}"]`); acted = true; }
      } else if (v.phase === 'roundOver') {
        if (p === h && S.has['[data-act="nextRound"]']) { rounds++; await click(p, '[data-act="nextRound"]'); acted = true; }
      } else if (v.phase === 'turn' && !my) {
        if (S.has['[data-act="pranke"]'] && rnd() < .6) { bump('ui:pranke'); await click(p, '[data-act="pranke"]'); await click(p, '[data-own="0"]'); acted = true; }
      } else if (v.phase === 'turn' && my) {
        if (!shots.has('turn')) { shots.add('turn'); await shot(p, '03-zug'); }
        const up = me.cards.filter(c => c.up).length;
        const pair = () => { for (let a = 0; a < me.cards.length; a++) for (let b = a + 1; b < me.cards.length; b++) { const x = me.cards[a], y = me.cards[b];
          if ((x.up || x.mine) && (y.up || y.mine) && x.v !== undefined && y.v !== undefined && x.v + y.v === 10) return [a, b]; } return null; };
        const cp = S.has['[data-act="constel"]'] ? pair() : null;
        if (cp) {
          bump('ui:constel'); await click(p, '[data-act="constel"]'); await click(p, `[data-own="${cp[0]}"]`); await click(p, `[data-own="${cp[1]}"]`);
          if (!shots.has('constel')) { shots.add('constel'); await shot(p, '06-sternbild'); }
          await click(p, '[data-act="constelGo"]');
        } else if (S.has['[data-slide]'] && me.turns >= 3 && rnd() < (v.mode === 'normal' ? .12 : .07)) { bump('ui:call'); await (rnd() < .5 ? swipeCall(p) : tapCall(p)); }
        else if (S.has['[data-act="takeDiscard"]:not([disabled])'] && rnd() < .3) { bump('ui:takeDiscard'); await click(p, '[data-act="takeDiscard"]'); }
        else { bump('ui:drawDeck'); await click(p, '[data-act="drawDeck"]'); }
        acted = true;
      } else if (v.phase === 'drawn' && my) {
        const vals = me.cards.map(c => c.up || c.mine ? c.v : undefined);
        let tw = null; for (let a = 0; a < vals.length && !tw; a++) for (let b = a + 1; b < vals.length; b++) if (vals[a] !== undefined && vals[a] === vals[b]) { tw = [a, b]; break; }
        if (!tw && rnd() < .06 && me.cards.length >= 2) tw = [0, 1]; // ab und zu ein mutiger Versuch
        if (tw && await p.$('[data-act="twin"]')) {
          bump('ui:twin'); await click(p, '[data-act="twin"]'); for (const i of tw) await click(p, `[data-own="${i}"]`);
          if (!shots.has('twin')) { shots.add('twin'); await shot(p, '05-loewenpaar'); }
          await click(p, '[data-act="twinGo"]');
        } else if (S.has['[data-act="discardDrawn"]'] && rnd() < .5) { bump('ui:discardDrawn'); await click(p, '[data-act="discardDrawn"]'); }
        else { const i = Math.floor(rnd() * me.cards.length); await click(p, `[data-own="${i}"]`); await click(p, '[data-act="exchange"]'); bump('ui:exchange'); }
        acted = true;
      } else if (v.phase === 'ability' && my) {
        const ab = v.ability;
        if (!shots.has('ab-' + ab)) { shots.add('ab-' + ab); await p.waitForTimeout(MOTION ? 1500 : 200); await shot(p, '04-zauber-' + ab); }
        if (S.has['[data-act="skipAbility"]'] && rnd() < .15) { bump('ui:skip-' + ab); await click(p, '[data-act="skipAbility"]'); }
        else if (ab === 'glance') { bump('ui:glance'); await click(p, `[data-own="${me.cards.findIndex(c => !c.up)}"]`); }
        else if (ab === 'prowl') { bump('ui:prowl'); await click(p, '[data-tp]'); }
        else if (ab === 'pounce') {
          if (S.sel.length !== 1) await click(p, `[data-own="${Math.floor(rnd() * me.cards.length)}"]`);
          bump('ui:pounce'); await click(p, '[data-tp]');
        } else if (ab === 'wunschruf') {
          if (S.wishVal === null) await click(p, `[data-wv="${[0, 1, 2, 3][Math.floor(rnd() * 4)]}"]`);
          bump('ui:wunschruf'); await click(p, `[data-own="${Math.floor(rnd() * me.cards.length)}"]`);
        } else if (ab === 'finsternis') { bump('ui:finsternis'); await click(p, '[data-eclipse]'); }
        acted = true;
      }
    } catch (e) {
      const q = (e.message.match(/locator\('([^']+)'\)/) || [])[1];
      const now = await p.evaluate(q => { const x = window.__ls(); return { ph: x.view.phase, turn: x.view.turn, me: x.view.me, n: q ? document.querySelectorAll(q).length : -1, modal: x.modalKind,
        top: q && document.querySelector(q) ? (() => { const r = document.querySelector(q).getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return el ? el.className || el.tagName : null; })() : null }; }, q).catch(() => ({}));
      warnN++; if (warn.length < 40) warn.push(`${p.nm} ${v.phase}/${v.ability} sel=${q} vorher-dran=${my} jetzt=${JSON.stringify(now)}`);
    }
    // auf die Antwort des Gastgebers warten, damit der Bot nicht auf eine veraltete Sicht klickt
    if (acted) await p.waitForFunction(n => window.__ls().viewN > n, n0, { timeout: 2500 }).catch(() => {});
  }
  if (!acted) { idle++; await h.waitForTimeout(120); if (idle > 250) { errors.push('Stillstand'); break; } } else idle = 0;
}
const sec = ((Date.now() - t0) / 1000).toFixed(0);
const end = await st(h);
const res = end?.v.gameResult;
// Alle Geräte müssen dasselbe Endergebnis sehen
const others = await Promise.all(pages.slice(1).map(p => st(p)));
const same = others.every(o => o && o.v.phase === 'gameOver' && JSON.stringify(o.v.gameResult) === JSON.stringify(res));
console.log(`MODE=${MODE} N=${N} ${done ? 'fertig' : 'NICHT fertig'} nach ${steps} Schritten, ${sec}s, Runden ${end?.v.round}, gleiches Ergebnis überall: ${same}`);
console.log('Rangliste:', res?.ranking.map(r => `${r.name} ${r.total}P${r.stars ? ' ' + r.stars + '★' : ''}${r.winner ? ' (Sieg)' : ''}`).join(', '));
console.log('Abgedeckt:', [...fx.entries()].sort().map(([k, n]) => `${k}=${n}`).join(' '));
if (LG !== 'de') { // sichtbarer Text übersetzt? (deutsche Reste melden)
  for (const p of pages) { const tx = await p.evaluate(() => document.body.innerText);
    const de = tx.split('\n').filter(l => /\b(und|der|die|das|nicht|Runde|Karte|Karten|Spieler|zieht|Gesamt|Punkte)\b/.test(l));
    if (de.length) errors.push(`${p.nm} deutscher Text: ${de.slice(0, 5).join(' | ')}`); }
}
const errs = errors.filter(e => !/favicon|ERR_CONNECTION_REFUSED/.test(e));
console.log(`Klick-Warnungen: ${warnN}`); warn.slice(0, 12).forEach(w => console.log('  ' + w));
console.log(errs.length ? 'FEHLER:\n' + [...new Set(errs)].slice(0, 30).join('\n') : 'Keine Fehler.');
await browser.close();
process.exit(done && same && !errs.length ? 0 : 1);
