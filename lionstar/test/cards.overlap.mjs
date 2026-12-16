// Prüft alle Kartenvorderseiten: berührt ein deckendes Motiv-Element die Eckzahlen oder das Namensband/Aktionswort?
// Start: node test/cards.overlap.mjs  (braucht den Testserver auf :8080 aus dem Repo-Wurzelordner)
import { chromium } from 'playwright';
const URL = process.env.URL || 'http://127.0.0.1:8080/lionstar/index.html';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 600 } });
await p.goto(URL.replace('index.html', 'manifest.webmanifest'));
await p.setContent('<html><body style="margin:0"><div id="w" style="width:200px;height:300px;position:relative"></div></body></html>');
const res = await p.evaluate(async base => {
  const m = await import(base + 'js/cards.js');
  const w = document.getElementById('w'), out = [];
  const R = el => el.getBoundingClientRect();
  const hit = (a, b, pad = 1) => a.left < b.right - pad && a.right > b.left + pad && a.top < b.bottom - pad && a.bottom > b.top + pad;
  const opq = el => { let o = 1; for (let e = el; e && e.tagName !== 'svg'; e = e.parentElement) o *= +(e.getAttribute('opacity') ?? 1); return o; };
  for (const st of ['A', 'B', 'C']) for (let v = 0; v <= 12; v++) for (let k = 0; k < 4; k++) {
    m.setCardStyle(st); w.innerHTML = m.face(v, k);
    const cn = [...w.querySelectorAll('.cn text')].map(R), lb = [...w.querySelectorAll('.lb text, .lb path')].map(R);
    const leaves = sel => [...w.querySelectorAll(sel + ' :is(path,circle,ellipse,rect,text,polygon,line)')].filter(e => !e.closest('defs') && opq(e) >= .5 && e.getAttribute('fill') !== 'none' || e.getAttribute?.('stroke') && opq(e) >= .5 && !e.closest('defs'));
    for (const e of leaves('.mo')) { const r = R(e); if (r.width * r.height > 26000) continue;
      cn.forEach((c, i) => hit(r, c) && out.push(`${st} ${v}/${k} Motiv <${e.tagName}> berührt Eckzahl ${i ? 'unten' : 'oben'}`));
      if (lb.some(l => hit(r, l, 2))) out.push(`${st} ${v}/${k} Motiv <${e.tagName} ${(e.getAttribute('d') || '').slice(0, 24)}> berührt Band/Aktionswort`); }
    for (const e of leaves('.sc')) { const r = R(e); if (r.width > 60) continue; cn.forEach((c, i) => hit(r, c) && out.push(`${st} ${v}/${k} Landschaft <${e.tagName}> berührt Eckzahl ${i ? 'unten' : 'oben'}`)); }
  }
  return [...new Set(out)];
}, URL.replace('index.html', ''));
console.log(res.join('\n') || 'keine Überschneidungen');
console.log(res.length, 'Funde');
await b.close(); process.exit(res.length ? 1 : 0);
