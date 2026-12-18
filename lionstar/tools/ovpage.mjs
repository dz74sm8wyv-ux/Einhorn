import fs from 'fs';
const C = JSON.parse(fs.readFileSync('/tmp/ov.json'));
const font = fs.readFileSync('fonts/cinzel7.woff2').toString('base64');
// [id, Gruppe, Name, Beschreibung, Empfehlung S|P, Bilder-Key]
const I = [
 ['A','Vorderseiten','A Gravur & Gold (hell)','Kupferstich-Löwe auf Elfenbein, Standard im hellen Modus.','S','A'],
 ['B','Vorderseiten','B Gravur & Gold (Nacht)','Dieselbe Gravur auf Nachtblau, Standard im dunklen Modus.','S','B'],
 ['C','Vorderseiten','C Savannen-Gemälde','Gemalte Savanne mit goldenem Himmelslöwen.','S','C'],
 ['D','Vorderseiten','D Seide & Gold (hell)','Ruhig, viel Weißraum, feine Goldlinien.','P','D'],
 ['DN','Vorderseiten','D Seide & Gold (Nacht)','Dieselbe Idee in Dunkelblau.','P','DN'],
 ['E','Vorderseiten','E Nachtfolie','Sternbild auf Folie, die Sterne zeigen den Wert.','P','E'],
 ['F','Vorderseiten','F Art déco','Strenge Goldornamente im 20er-Jahre-Stil.','P','F'],
 ['G','Vorderseiten','G Abendhimmel','Sonnenuntergang bis Sternennacht, ruhig und edel (neue Symbole).','P','G'],
 ['R1','Rückseiten','R1 Banknote','Guilloche-Muster wie auf einem Geldschein.','S','R1'],
 ['R2','Rückseiten','R2 Art déco','Fächer und Strahlen in Gold.','S','R2'],
 ['R3','Rückseiten','R3 Sternbild-Gravur','Sternbild Löwe, graviert.','S','R3'],
 ['R4','Rückseiten','R4 Elfenbein hell','Helles Elfenbein mit Goldrahmen.','S','R4'],
 ['R5','Rückseiten','R5 Monogramm','Lionstar-Monogramm im Rapport.','S','R5'],
 ['R6','Rückseiten','R6 Sternenkompass','Kompassrose aus Sternen.','S','R6'],
 ['R7','Rückseiten','R7 Seidenstreifen','Feine Seidenstreifen.','S','R7'],
 ['SIG','Rückseiten','Signatur-Rückseite','Deine Initialen auf deinen Karten.','P','SIG'],
 ['m-easy','Spielmodi','Einfach','Für Kinder und Großeltern: eigene Karten sichtbar, Sterne.','S'],
 ['m-normal','Spielmodi','Normal','Das Familienspiel mit Check, Sneak und Switch.','S'],
 ['m-adv','Spielmodi','Advanced','Zauberkarten, Sternbild und Sternenhimmel.','S'],
 ['m-bots','Spielmodi','Gegen Bots (Junges, Löwin, König)','Drei Stärken, auch ohne Internet.','S'],
 ['m-friends','Spielmodi','Mit Freunden','Raum erstellen oder beitreten, QR-Einladung.','S'],
 ['m-online','Spielmodi','Online','Gegen Spieler aus aller Welt mit Zufallsnamen.','S'],
 ['m-nights','Spielmodi','Spiellänge 3, 5 oder 8 Nächte','Kurz, normal oder lang.','S'],
 ['m-timer','Spielmodi','Zug-Timer online (30 oder 60 s)','Hält Online-Spiele flott.','S'],
 ['m-weekly','Spielmodi','Wochen-Challenge','Gleiche Karten für alle, beste Punktzahl der Woche.','S'],
 ['m-evening','Spielmodi','Spieleabend-Turnier','3 oder 5 Spiele mit Platzierungspunkten und Pokal.','S'],
 ['m-practice','Spielmodi','Übungsrätsel','Kleine Aufgaben zum Lernen.','S'],
 ['m-watch','Spielmodi','Zuschauen','Laufendem Spiel als Zuschauer beitreten.','S'],
 ['h-twins','Hausregeln','Löwenpaar und Rudel','Gleiche Karten gemeinsam tauschen (Kernregel).','S'],
 ['h-magic','Hausregeln','Zauberkarten an/aus','Für Advanced.','S'],
 ['h-memo','Hausregeln','Merkhilfe','Zeigt unter deinen Karten, was du gesehen hast.','S'],
 ['h-preview','Hausregeln','Brüll-Vorschau','Vor dem Brüllen die eigene Summe einschätzen.','S'],
 ['h-brave','Hausregeln','Löwenmut','−3 Punkte für mutiges Brüllen.','P'],
 ['h-zero','Hausregeln','Stern-Bonus','−5 Punkte, wenn deine Summe 0 ist.','P'],
 ['h-fast','Hausregeln','Schnelle Nacht','Kleines Deck mit 30 Karten.','P'],
 ['h-sets','Hausregeln','Eigene Hausregel-Sets','Bis zu 3 Sets speichern.','P'],
 ['x-anim','Extras','Animierte Rückseiten','Lichtschimmer über verdeckten Karten.','P'],
 ['x-holo','Extras','Holo-Karten','Glanz beim Neigen des Geräts.','P'],
 ['x-roar','Extras','Brüll-Effekte','Gold, Sternenregen, Feuermähne.','P'],
 ['x-voice','Extras','Mehr Löwenstimmen','Vier Stimmen für deinen Brüll.','P'],
 ['x-table','Extras','Tische','Spielfilz, Holz, Samt.','P'],
 ['x-frame','Extras','Profilrahmen','Gold, Regenbogen, Sterne, Mitternacht.','P'],
 ['x-pet','Extras','Begleiter am Tisch','Dein Tier sitzt neben deinen Karten.','P'],
 ['x-win','Extras','Sieg-Animationen','Feuerwerk, Löwenparade, Sternschnuppen.','P'],
 ['x-emote','Extras','Emote-Paket','8 zusätzliche Reaktionen.','P'],
 ['x-stats','Extras','Große Statistik','Siegquote, Brüll-Erfolg und mehr.','P'],
 ['x-rivals','Extras','Rivalen-Bilanz','Deine Bilanz gegen Freunde.','P'],
 ['x-cups','Extras','Pokal-Vitrine','Gewonnene Spieleabende im Profil.','P'],
 ['x-music','Extras','Musik-Pakete','Savanne, Sternennacht, Lagerfeuer.','P'],
 ['x-world','Extras','Hintergrund-Welten','Immer Tag, Abend oder Nacht.','P'],
 ['x-early','Extras','Früher Zugang','Neue Funktionen zuerst.','P'],
 ['x-badges','Extras','Abzeichen, Tagesaufgabe, Löwen-Rang','Motivation für alle.','S'],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const groups = [...new Set(I.map(x => x[1]))];
const row = ([id, , n, d, rec, img]) => `<div class="it" data-id="${id}" data-rec="${rec}">${img ? `<div class="cards ${img.startsWith('R') || img === 'SIG' ? 'back' : ''}">${C[img].map(s => `<div class="c">${s}</div>`).join('')}</div>` : ''}<div class="tx"><b>${esc(n)}</b><small>${esc(d)}</small></div><div class="sw"><button data-v="S">Standard</button><button data-v="P">⭐ Plus</button></div></div>`;
const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lionstar – Standard oder Plus</title>
<style>@font-face{font-family:Cinzel;font-weight:700;src:url(data:font/woff2;base64,${font}) format('woff2')}
:root{--bg:#f7f1e6;--ink:#2a2140;--mut:#6b6280;--gold:#b88a2e;--card:#fffdf8;--line:#e6dcc8;--s:#2f7d5b;--p:#8a5cd6}
@media (prefers-color-scheme:dark){:root{--bg:#141127;--ink:#efe8ff;--mut:#a59cc0;--card:#1e1a36;--line:#332c55;--s:#5ac595;--p:#b38cff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,sans-serif}
header{padding:28px 20px 8px;max-width:1100px;margin:auto}h1{font-family:Cinzel,Georgia,serif;margin:0 0 6px;font-size:28px}header p{margin:4px 0;color:var(--mut);max-width:760px}
main{max-width:1100px;margin:auto;padding:0 20px 140px}h2{font-family:Cinzel,Georgia,serif;font-size:19px;margin:30px 0 10px;border-bottom:1px solid var(--line);padding-bottom:6px;display:flex;justify-content:space-between;align-items:baseline}h2 small{font:13px system-ui;color:var(--mut)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.it{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
.cards{display:flex;gap:6px}.cards .c{flex:1;min-width:0}.cards.back .c{max-width:110px}.cards svg{width:100%;height:auto;display:block;border-radius:8px}
.tx b{display:block}.tx small{color:var(--mut)}.sw{display:flex;gap:6px;margin-top:auto}.sw button{flex:1;padding:9px;border-radius:10px;border:1.5px solid var(--line);background:transparent;color:var(--ink);font:600 14px system-ui;cursor:pointer}
.it[data-c=S] [data-v=S]{background:var(--s);border-color:var(--s);color:#fff}.it[data-c=P] [data-v=P]{background:var(--p);border-color:var(--p);color:#fff}.it[data-c=P]{border-color:var(--p)}
.rec{font-size:12px;color:var(--mut)}footer{position:fixed;left:0;right:0;bottom:0;background:var(--card);border-top:1px solid var(--line);padding:12px 20px}footer .in{max-width:1100px;margin:auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
#sum{flex:1;min-width:200px;color:var(--mut)}footer button{padding:11px 18px;border-radius:12px;border:0;background:var(--gold);color:#fff;font:700 15px system-ui;cursor:pointer}footer .sec{background:transparent;color:var(--ink);border:1.5px solid var(--line)}
textarea{width:100%;height:90px;margin-top:8px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:8px;font:13px system-ui;display:none}</style></head><body>
<header><h1>Lionstar: Standard oder Plus?</h1><p>In Version 1.0 ist alles kostenlos. Hier legst du fest, was ab Version 1.1 alle bekommen (<b style="color:var(--s)">Standard</b>) und was zu <b style="color:var(--p)">Lionstar Plus</b> gehört. Vorausgewählt ist meine Empfehlung: Spielmodi für alle, Verschönerungen in Plus.</p><p>Tippe pro Eintrag auf Standard oder Plus. Unten kannst du die Auswahl kopieren und mir schicken.</p></header>
<main>${groups.map(g => { const L = I.filter(x => x[1] === g); return `<h2>${g}<small>${L.length} Einträge</small></h2><div class="grid">${L.map(row).join('')}</div>`; }).join('')}</main>
<footer><div class="in"><span id="sum"></span><button class="sec" id="reset">Empfehlung</button><button id="copy">Auswahl kopieren</button></div><textarea id="out" readonly></textarea></footer>
<script>
const K='ls-auswahl-11',st=(()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return{}}})();
const its=[...document.querySelectorAll('.it')];
const paint=()=>{its.forEach(e=>e.dataset.c=st[e.dataset.id]||e.dataset.rec);const s=its.filter(e=>e.dataset.c==='S').length;document.getElementById('sum').textContent=s+' Standard · '+(its.length-s)+' Plus';};
its.forEach(e=>e.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{st[e.dataset.id]=b.dataset.v;try{localStorage.setItem(K,JSON.stringify(st))}catch{}paint();}));
document.getElementById('reset').onclick=()=>{for(const k in st)delete st[k];try{localStorage.removeItem(K)}catch{}paint();};
const name=e=>e.querySelector('b').textContent;
document.getElementById('copy').onclick=async()=>{const S=its.filter(e=>e.dataset.c==='S').map(name),P=its.filter(e=>e.dataset.c==='P').map(name);
const t='Lionstar 1.1 Auswahl – Standard: '+S.join(', ')+' · Plus: '+P.join(', ');const o=document.getElementById('out');o.value=t;o.style.display='block';o.select();
try{await navigator.clipboard.writeText(t);document.getElementById('copy').textContent='Kopiert ✓'}catch{document.getElementById('copy').textContent='Text unten markiert'}};
paint();
</script></body></html>`;
fs.writeFileSync('/mnt/project-files/lionstar-auswahl/standard-oder-plus.html', html);
console.log(html.length);
