// Prüft, dass jeder übersetzbare deutsche Text in jeder Sprache eine Fassung hat
import { readFileSync } from 'node:fs';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
globalThis.document ??= { documentElement: {} };
const { DICTS } = await import('../js/i18n.js');
const en = DICTS.en;
const dir = new URL('../js/', import.meta.url);
const app = readFileSync(new URL('app.js', dir), 'utf8');
const eng = readFileSync(new URL('engine.js', dir), 'utf8');
const net = readFileSync(new URL('net.js', dir), 'utf8');
const ext = readFileSync(new URL('extras.js', dir), 'utf8');
const exp = readFileSync(new URL('explain.js', dir), 'utf8');
const crw = readFileSync(new URL('crownshow.js', dir), 'utf8');
const keys = new Set();
const grab = (src, re) => { for (const m of src.matchAll(re)) { const k = m[1].replace(/\\'/g, "'"); if (/^[a-z]*$/.test(k) || !/[A-Za-zÄÖÜäöüß]/.test(k)) continue; keys.add(k); } };
grab(app, /\bT\('((?:[^'\\]|\\.)*)'/g);
grab(ext, /\bT\('((?:[^'\\]|\\.)*)'/g);
grab(exp, /\bT\('((?:[^'\\]|\\.)*)'/g);
grab(exp, /\bcap\('((?:[^'\\]|\\.)*)'/g);
grab(exp, /\bstep\(\d, '((?:[^'\\]|\\.)*)'/g);
grab(exp, /\b(?:n|p): '((?:[^'\\]|\\.)*)'/g);
grab(exp, /\bh: '((?:[^'\\]|\\.)*)'/g);
grab(crw, /\bT\('((?:[^'\\]|\\.)*)'/g);
grab(ext, /\b(?:name|how|t|h|p|glance|prowl|pounce): '((?:[^'\\]|\\.)*)'/g);
grab(ext, /return (?:v\.mode === 'easy' \? )?'((?:[^'\\]|\\.)*)'/g);
grab(app, /\b(?:cub|lioness|king): '((?:[^'\\]|\\.)*)'/g);
grab(eng, /\berr\('((?:[^'\\]|\\.)*)'\)/g);
grab(eng, /\blog\(state, '((?:[^'\\]|\\.)*)'/g);
grab(eng, /\? '((?:[^'\\]|\\.)*)' : '(?:[^'\\]|\\.)*', \{/g);
grab(eng, /\? '(?:[^'\\]|\\.)*' : '((?:[^'\\]|\\.)*)', \{/g);
grab(net, /\b(?:status|error|fatal)\w*\(['"]((?:[^'"\\]|\\.)*)['"]/g);
// Maßgeblich sind alle Texte aus dem Code und alle, die Englisch schon hat
for (const k of Object.keys(en.strings)) keys.add(k);
const ph = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join(), tags = s => (s.match(/<[^>]+>/g) || []).join();
let bad = 0;
for (const [l, d] of Object.entries(DICTS)) {
  const out = (w, k) => { bad++; console.log(l, w, JSON.stringify(k)); };
  for (const k of keys) {
    const t = d.strings[k];
    if (!t) out('FEHLT', k); else if (ph(k) !== ph(t)) out('PLATZHALTER', k); else if (tags(k) !== tags(t)) out('HTML', k);
  }
  for (const k of ['base', 'easy', 'normal', 'adv']) {
    if (!d.rules?.[k]) out('REGELN FEHLEN', k); else if (tags(d.rules[k]) !== tags(en.rules[k])) out('REGELN HTML', k);
  }
}
console.log(`${keys.size} Texte in ${Object.keys(DICTS).length} Sprachen geprüft, ${bad} Fehler`);
if (bad) process.exit(1);
