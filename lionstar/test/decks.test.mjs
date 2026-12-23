// Prüft die Kartenbilder: Jedes Deck hat Rückseite, Werte 0 bis 12 und fünf Zauberkarten in der richtigen Größe, dazu für jeden Wert die Ebenen für den Schiller.
import { readFileSync, existsSync } from 'node:fs';
import { DECKS, MAGIC, DECK_DEFAULT, isDeck, cardKey, cardMarkup } from '../js/cards.js';
const root = new URL('../img/', import.meta.url), bad = []; let n = 0, bytes = 0;
const check = (path, w, h) => {
  const f = new URL(path, root); n++;
  if (!existsSync(f)) return bad.push(path + ' fehlt');
  const b = readFileSync(f); bytes += b.length;
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 12, 16) !== 'VP8X') return bad.push(path + ' ist kein WebP mit Transparenz');
  const W = b.readUIntLE(24, 3) + 1, H = b.readUIntLE(27, 3) + 1; if (W !== w || H !== h) bad.push(`${path} ist ${W}×${H} statt ${w}×${h}`);
};
const values = Array.from({ length: 13 }, (_, i) => i);
for (const [d] of DECKS) {
  for (const k of ['back', ...values, ...Object.keys(MAGIC)]) check(`decks/${d}/${k}.webp`, 320, 480);
  for (const k of values) check(`holo/${d}/${k}.webp`, 960, 1080);
}
if (!isDeck(DECK_DEFAULT)) bad.push('Standarddeck gibt es nicht');
for (const old of ['A', 'B', 'C', 'auto', 'DN', null]) if (isDeck(old)) bad.push(`altes Deck ${old} gilt noch als gültig`);
if (cardKey(null) !== 'back' || cardKey({}) !== 'back' || cardKey({ v: 0 }) !== 0 || cardKey({ m: 'komet' }) !== 'komet' || !cardMarkup({ v: 0 }).includes(`/${DECK_DEFAULT}/0.webp`)) bad.push('Zuordnung Karte zu Bild stimmt nicht');
console.log(bad.join('\n') || 'alle da'); console.log(`${n} Kartenbilder in ${DECKS.length} Decks geprüft (${(bytes / 1e6).toFixed(1)} MB), ${bad.length} Fehler`);
process.exit(bad.length ? 1 : 0);
