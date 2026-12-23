// Lionstar – Übersetzungen. Quelltexte sind Deutsch; jede weitere Sprache ist eine Datei in i18n/<code>.js,
// die deutsche Texte (mit Platzhaltern wie {n}) auf die Übersetzung abbildet. Fehlt ein Eintrag, bleibt Deutsch.
// Neue Sprache: Datei i18n/<code>.js anlegen, hier in DICTS und LANGS eintragen, in sw.js zur Offline-Liste; test/i18n.test.mjs prüft den Rest.
import EN from '../i18n/en.js?v=38';
import FR from '../i18n/fr.js?v=38';
import ES from '../i18n/es.js?v=38';
import TR from '../i18n/tr.js?v=38';

export const DICTS = { en: EN, fr: FR, es: ES, tr: TR };
export const LANGS = { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', tr: 'Türkçe' };
const KEY = 'ls-lang';
function detect() {
  const saved = localStorage.getItem(KEY);
  if (saved && LANGS[saved]) return saved;
  const nav = (navigator.languages || [navigator.language || 'en']).map(l => String(l).slice(0, 2).toLowerCase());
  return nav.find(l => LANGS[l]) || 'en';
}
let lang = detect();
document.documentElement.lang = lang;
export const getLang = () => lang;
export function setLang(l) { if (!LANGS[l]) return; lang = l; localStorage.setItem(KEY, l); document.documentElement.lang = l; }
export function T(s, p) {
  let t = lang === 'de' ? s : (DICTS[lang]?.strings[s] ?? s);
  if (p) t = String(t).replace(/\{(\w+)\}/g, (m, k) => (p[k] ?? m));
  return t;
}
T.rules = () => DICTS[lang]?.rules || null;
T.missing = l => (DICTS[l] ? Object.keys(DICTS[l].strings) : []);
