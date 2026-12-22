// Lionstar Plus (1,99 €, einmalig): nur Verschönerungen, nie spielentscheidend.
// Gekauft wird später ausschließlich im App Store / Play Store. Bis dahin ist Plus gesperrt;
// zum Ausprobieren gibt es eine Vorschau (7× auf die Versionsnummer unter „Info“ tippen).
import { T } from './i18n.js?v=36';

// Version 1.0: alle Extras für alle kostenlos. Für 1.1 auf false setzen (dann gilt nur der Kauf bzw. die Vorschau).
export const FREE_ALL = true;
const ls = (k, d) => { try { const x = JSON.parse(localStorage.getItem(k) || 'null'); return x ?? d; } catch { return d; } };
export const isPlus = () => FREE_ALL || localStorage.getItem('ls-plus') === '1';
export function setPlus(on) { if (on) localStorage.setItem('ls-plus', '1'); else localStorage.removeItem('ls-plus'); applyPlus(); }

// Gewählte Extras (nur auf diesem Gerät)
export const PX_DEFAULT = { anim: !FREE_ALL, holo: !FREE_ALL, // dauerhafte Glanz-Animationen kosten auf iPhones spürbar Leistung: in der Gratis-Version erst auf Wunsch
   roar: 'gold', voice: 'proud', deck: 'auto', frame: 'gold', win: 'fireworks', music: 'savanna', world: 'auto', sign: !FREE_ALL, pet: true, table: 'none' };
export const px = () => ({ ...PX_DEFAULT, ...ls('ls-px', {}) });
export function setPx(k, v) { const p = px(); p[k] = v; localStorage.setItem('ls-px', JSON.stringify(p)); applyPlus(); }

// Was andere am Tisch sehen dürfen (geht mit dem Profil an die Mitspieler): Rahmen, Brüll-Effekt, Stimme, Sieg-Animation
export function pubPx() {
  if (!isPlus()) return null;
  const p = px();
  return { frame: p.frame, roar: p.roar, voice: p.voice, win: p.win };
}

export const OPTS = {
  voice: [['proud', '🦁', 'Stolzer Ruf'], ['deep', '🌋', 'Tiefer König'], ['young', '🐾', 'Junger Löwe'], ['echo', '⛰️', 'Echo im Tal']],
  roar: [['gold', '✨', 'Goldener Brüll'], ['star', '🌠', 'Sternenregen'], ['flame', '🔥', 'Feuermähne']],
  frame: [['none', '○', 'Kein Rahmen'], ['gold', '🟡', 'Gold'], ['rainbow', '🌈', 'Regenbogen'], ['stars', '⭐', 'Sterne'], ['night', '🌙', 'Mitternacht']],
  win: [['fireworks', '🎆', 'Feuerwerk'], ['parade', '🦁', 'Löwenparade'], ['stars', '🌠', 'Sternschnuppen']],
  deck: [['auto', '🃏', 'Wie eingestellt'], ['D', '🌿', 'Seide (hell)'], ['DN', '🌌', 'Seide (Nacht)'], ['E', '✨', 'Nachtfolie'], ['F', '🏛️', 'Art déco'], ['G', '🌅', 'Abendhimmel']],
  music: [['savanna', '🌾', 'Savanne'], ['night', '🌙', 'Sternennacht'], ['camp', '🔥', 'Lagerfeuer']],
  table: [['none', '▫️', 'Ohne'], ['felt', '🟩', 'Spielfilz'], ['wood', '🪵', 'Holz'], ['velvet', '🟪', 'Samt']],
  world: [['auto', '🔄', 'Tag und Nacht'], ['day', '☀️', 'Immer Tag'], ['dusk', '🌅', 'Immer Abend'], ['night', '🌙', 'Immer Nacht']],
};
export const VOICE_RATE = { proud: 1, deep: .8, young: 1.28, echo: 1 };

// Liste für die Plus-Seite (Reihenfolge wie in der Ideenliste)
export const PERKS = [
  ['🎴', 'Animierte Rückseiten', 'Ein sanfter Lichtschimmer wandert über deine verdeckten Karten.', 'anim'],
  ['🌈', 'Holo-Karten', 'Aufgedeckte Karten glänzen wie Sammelkarten, wenn du das Gerät bewegst.', 'holo'],
  ['✨', 'Goldener Brüll', 'Dein Brüll bekommt einen eigenen Effekt, den alle am Tisch sehen.', 'roar'],
  ['🦁', 'Mehr Löwenstimmen', 'Vier Stimmen für deinen Brüll.', 'voice'],
  ['🪵', 'Tische', 'Spielfilz, Holz oder Samt unter den Karten.', 'table'],
  ['🃏', 'Exklusive Kartendecks', 'Fünf zusätzliche Designs: Seide hell und Nacht, Nachtfolie, Art déco, Abendhimmel.', 'deck'],
  ['🖼️', 'Profilrahmen', 'Gold, Regenbogen, Sterne oder Mitternacht um deinen Avatar.', 'frame'],
  ['🐶', 'Begleiter am Tisch', 'Dein Begleiter sitzt im Spiel neben deinen Karten.', 'pet'],
  ['🎆', 'Sieg-Animationen', 'Feuerwerk, Löwenparade oder Sternschnuppen, wenn du gewinnst.', 'win'],
  ['😺', 'Emote-Paket', '8 zusätzliche Reaktionen.', null],
  ['📊', 'Große Statistik', 'Siegquote, Brüll-Erfolg, beste Nacht und mehr.', null],
  ['⚔️', 'Rivalen-Bilanz', 'Deine Bilanz gegen jeden, mit dem du oft spielst.', null],
  ['🏆', 'Pokal-Vitrine', 'Gewonnene Spieleabende bleiben in deinem Profil.', null],
  ['📝', 'Eigene Hausregel-Sets', 'Bis zu 3 Sets speichern und mit einem Tipp wählen.', null],
  ['🎵', 'Musik-Pakete', 'Savanne, Sternennacht und Lagerfeuer.', 'music'],
  ['🏞️', 'Hintergrund-Welten', 'Immer Tag, immer Abend oder immer Sternennacht.', 'world'],
  ['✍️', 'Signatur-Rückseite', 'Deine Initialen auf deinen Karten.', 'sign'],
  ['🚀', 'Früher Zugang', 'Neue Funktionen zuerst ausprobieren.', null],
];

// Extras auf die Seite anwenden (CSS-Klassen an <html>)
export function applyPlus() {
  const on = isPlus(), p = px(), h = document.documentElement.classList;
  h.toggle('px-anim', on && p.anim);
  h.toggle('px-holo', on && p.holo);
  for (const t of ['felt', 'wood', 'velvet']) h.toggle('px-t-' + t, on && p.table === t);
  const w = on ? p.world : 'auto'; window.lionstarWeltWunsch = w; if (!h.contains('dk')) window.lionstarWelt?.(w);
}

// Holo-Glanz folgt der Neigung des Geräts oder dem Mauszeiger (nur mit Plus)
let holoBound = false;
export function bindHolo() {
  if (holoBound) return; holoBound = true;
  const set = (x, y) => { const s = document.documentElement.style; s.setProperty('--hx', (50 + x * 50).toFixed(1) + '%'); s.setProperty('--hy', (50 + y * 50).toFixed(1) + '%'); };
  addEventListener('pointermove', e => { if (document.documentElement.classList.contains('px-holo')) set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
  addEventListener('deviceorientation', e => { if (document.documentElement.classList.contains('px-holo') && e.gamma != null) set(Math.max(-1, Math.min(1, e.gamma / 35)), Math.max(-1, Math.min(1, (e.beta - 40) / 35))); }, { passive: true });
}

// Rivalen-Bilanz und Pokale werden immer mitgezählt, angezeigt nur mit Plus
export function noteRivals(v) {
  if (!v?.gameResult || v.watch) return;
  const r = ls('ls-rivals', {}), me = v.gameResult.ranking.find(x => x.i === v.me); if (!me) return;
  for (const x of v.gameResult.ranking) {
    if (x.i === v.me || v.profs?.[x.i]?.bot) continue;
    const k = x.name.slice(0, 16), o = r[k] || (r[k] = { w: 0, l: 0, av: v.profs?.[x.i]?.av ?? 0 });
    if (me.total < x.total || (me.winner && !x.winner)) o.w++; else if (me.total > x.total) o.l++;
    o.t = Date.now();
  }
  const keys = Object.keys(r).sort((a, b) => (r[b].t || 0) - (r[a].t || 0)).slice(0, 20);
  localStorage.setItem('ls-rivals', JSON.stringify(Object.fromEntries(keys.map(k => [k, r[k]]))));
}
export const rivals = () => ls('ls-rivals', {});
export function noteCup(v) {
  const e = v?.series?.eve; if (!e?.done || v.watch) return;
  const top = Math.max(...e.pts); if (e.pts[v.me] !== top) return;
  const cups = ls('ls-cups', []), id = v.gid; if (cups.some(c => c.id === id)) return;
  cups.unshift({ id, t: Date.now(), n: e.n, with: v.players.filter((p, i) => i !== v.me).map(p => p.name).slice(0, 4) });
  localStorage.setItem('ls-cups', JSON.stringify(cups.slice(0, 30)));
}
export const cups = () => ls('ls-cups', []);

// Eigene Hausregel-Sets
export const houseSets = () => ls('ls-hsets', []);
export function saveHouseSet(name, house) { const s = houseSets().filter(x => x.name !== name); s.unshift({ name: String(name).slice(0, 20), house }); localStorage.setItem('ls-hsets', JSON.stringify(s.slice(0, 3))); }
export function dropHouseSet(i) { const s = houseSets(); s.splice(i, 1); localStorage.setItem('ls-hsets', JSON.stringify(s)); }

export const PLUS_EMOTES = ['🦄', '🌈', '🍀', '🎉', '🤠', '🧐', '🫶', '💤'];
export { T };
