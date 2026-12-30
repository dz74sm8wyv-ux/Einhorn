// „Insel“: Hinweise wachsen auf iPhones mit Dynamic Island direkt aus der Insel heraus, so wie es iOS selbst macht
// (Build 3, Florestans Wunsch „Dynamic Island besser nutzen“). Ohne Insel (ältere iPhones, Android, Mac, Browser) gibt isle()
// false zurück und der Aufrufer zeigt das gewohnte Banner.
//
// Maße der Insel (iPhone 14 Pro bis 17 Pro, Hochformat; neuere Modelle teils schmaler): 126 × 37 pt, waagerecht mittig, Oberkante ≈ Sicherheitsabstand oben − 48 pt
// (59 → 11 pt, 62 → 14 pt). Das schwarze Feld liegt zuerst genau deckungsgleich auf der echten Insel und federt dann auf.
let probe = null, el = null, hideT = 0, turnOn = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function insetTop() {
  if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none'; document.body.appendChild(probe); }
  return probe.getBoundingClientRect().height;
}
// Insel vorhanden: großer Sicherheitsabstand oben (≥ 51 pt; Kerbe = 44–50 pt), Hochformat, Touch-Gerät mit Handy-Breite
export function hasIsland() {
  try {
    if (localStorage.getItem('ls-isle') === '0') return false;
    return insetTop() >= 51 && innerWidth <= 500 && innerHeight > innerWidth && navigator.maxTouchPoints > 0;
  } catch { return false; }
}
function ensure() {
  if (el) return el;
  el = document.createElement('div'); el.id = 'isle'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<span class="il-ic" aria-hidden="true"></span><span class="il-tx"></span><span class="il-dot" aria-hidden="true"></span>';
  document.body.appendChild(el);
  return el;
}
function place() { ensure().style.setProperty('--it', Math.max(0, insetTop() - 48) + 'px'); }

// Hinweis aus der Insel: Symbol links (erstes Emoji des Textes), Text daneben. kind 'soft' = leiser, 'gold' = eigener Zug.
export function isle(text, kind = '') {
  if (!hasIsland()) return false;
  place();
  // Symbol: Emoji am Anfang des Textes, sonst der Löwe; ein Emoji am Ende fällt weg (die Insel hat links ihr Symbol)
  const m = String(text).match(/^\s*(\p{Extended_Pictographic}\uFE0F?)\s*/u);
  const ic = m ? m[1] : '🦁', tx = (m ? String(text).slice(m[0].length) : String(text)).replace(/\s*\p{Extended_Pictographic}\uFE0F?\s*$/u, '').trim();
  const e = ensure();
  e.querySelector('.il-ic').textContent = ic; e.querySelector('.il-tx').textContent = tx;
  e.className = 'open ' + kind + (turnOn ? ' turn' : '') + (reduced.matches ? ' still' : '');
  clearTimeout(hideT);
  hideT = setTimeout(() => { e.className = (turnOn ? 'compact turn' : '') + (reduced.matches ? ' still' : ''); }, Math.min(3200, 1500 + tx.length * 24));
  return true;
}
// Während du dran bist: kompakte Insel mit Löwe links und goldenem Punkt rechts (wie eine laufende Live-Aktivität)
export function isleTurn(on) {
  on = !!on && hasIsland();
  if (on === turnOn) return;
  turnOn = on;
  if (!on && !el) return;
  place();
  const e = ensure();
  if (e.classList.contains('open')) { e.classList.toggle('turn', on); return; }
  e.querySelector('.il-ic').textContent = '🦁'; e.querySelector('.il-tx').textContent = '';
  e.className = (on ? 'compact turn' : '') + (reduced.matches ? ' still' : '');
}
