// Öffentliche Info-Seite (Link für App Store / Google Play): info.html?t=dsg|imp|agb|lic&lang=de|en
import { legalHTML } from './legal.js?v=34';
const q = new URLSearchParams(location.search);
const lang = q.get('lang') || (/^de/i.test(navigator.language) ? 'de' : 'en');
document.documentElement.lang = lang;
const show = t => {
  document.getElementById('c').innerHTML = legalHTML(lang, t);
  document.querySelectorAll('[data-ltab]').forEach(b => b.onclick = () => { history.replaceState(null, '', `?t=${b.dataset.ltab}&lang=${lang}`); show(b.dataset.ltab); });
};
show(['imp', 'dsg', 'agb', 'lic'].includes(q.get('t')) ? q.get('t') : 'imp');
