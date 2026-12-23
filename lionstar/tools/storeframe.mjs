import { chromium } from 'playwright';
import fs from 'fs';
const OUT = '/mnt/project-files/lionstar-start/store-bilder';
fs.mkdirSync(OUT + '/mit-text', { recursive: true }); fs.mkdirSync(OUT + '/google', { recursive: true });
const CAP = {
  de: [['Tief spielen.<br>Laut brüllen.', 'Das Löwen-Kartenspiel für alle'], ['Gegen Bots, Freunde<br>oder online', 'Sofort los, auch ohne Internet'], ['Merk dir<br>deine Karten', 'Die kleinste Summe gewinnt'], ['Check, Sneak<br>und Switch', 'Aktionskarten mit Köpfchen'], ['In 60 Sekunden<br>gelernt', 'Einfach, Normal oder Advanced']],
  en: [['Play low.<br>Roar loud.', 'The lion card game for everyone'], ['Bots, friends<br>or online', 'Play instantly, even offline'], ['Remember<br>your cards', 'The lowest total wins'], ['Check, Sneak<br>and Switch', 'Clever action cards'], ['Learn it in<br>60 seconds', 'Easy, Normal or Advanced']],
};
const SHOTS = ['1-start', '2-bots', '3-tisch', '4-gezogen', '5-regeln'], THEME = ['light', 'light', 'light', 'dark', 'light'];
const DEV = [{ n: 'iphone69', w: 440, h: 956, dpr: 3 }, { n: 'ipad13', w: 1032, h: 1376, dpr: 2 }];
const BG = ['linear-gradient(170deg,#3a2a6e,#8a4f9e 55%,#f2a070)', 'linear-gradient(170deg,#1b1f4d,#4b3a8a 60%,#c77aa8)', 'linear-gradient(170deg,#432b72,#a0558f 55%,#f6b27a)', 'linear-gradient(170deg,#0f1238,#2c2a6e 60%,#6b4aa0)', 'linear-gradient(170deg,#3a2a6e,#7a5aa8 55%,#e6a07a)'];
const b = await chromium.launch();
for (const d of process.env.ONLYFG ? [] : DEV) {
  const p = await b.newPage({ viewport: { width: d.w, height: d.h }, deviceScaleFactor: d.dpr });
  for (const lang of ['de', 'en']) for (let i = 0; i < 5; i++) {
    const img = `/tmpshots/${d.n}-${lang}-${THEME[i]}-${SHOTS[i]}.png`;
    const pad = d.n === 'ipad13' ? .16 : .13;
    await p.goto('http://127.0.0.1:8080/lionstar/index.html?frame');
    await p.setContent(`<html><head><style>@font-face{font-family:F;src:url(http://127.0.0.1:8080/lionstar/fonts/fred7.ttf)}
      body{margin:0;width:${d.w}px;height:${d.h}px;overflow:hidden;background:${BG[i]};font-family:F,sans-serif;color:#fff;text-align:center;position:relative}
      h1{margin:${d.h * .045}px 0 0;font-size:${d.w * (d.n === 'ipad13' ? .068 : .1)}px;line-height:1.08;text-shadow:0 3px 14px rgba(0,0,0,.35);letter-spacing:.5px}
      p{margin:${d.h * .012}px 0 0;font-size:${d.w * (d.n === 'ipad13' ? .03 : .045)}px;opacity:.92;font-family:system-ui,sans-serif;font-weight:600}
      .st{position:absolute;inset:0;background-image:radial-gradient(1.4px 1.4px at 12% 8%,#fff,transparent),radial-gradient(1.2px 1.2px at 82% 14%,#fff,transparent),radial-gradient(1.6px 1.6px at 64% 4%,#fff,transparent),radial-gradient(1.2px 1.2px at 30% 18%,#fff,transparent),radial-gradient(1.4px 1.4px at 92% 6%,#fff,transparent);opacity:.8}
      img{position:absolute;left:${d.w * pad / 2}px;top:${d.h * .25}px;width:${d.w * (1 - pad)}px;border-radius:${d.w * .06}px;box-shadow:0 20px 60px rgba(0,0,0,.45),0 0 0 ${d.w * .012}px rgba(255,255,255,.85)}</style></head>
      <body><div class="st"></div><h1>${CAP[lang][i][0]}</h1><p>${CAP[lang][i][1]}</p><img src="http://127.0.0.1:8080${img}"></body></html>`);
    await p.waitForFunction(() => document.fonts.ready.then(() => [...document.images].every(x => x.complete)));
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/mit-text/${d.n}-${lang}-${i + 1}.png` });
  }
  await p.close();
}
// Google-Titelgrafik 1024×500
for (const [lg, slogan] of [['de', 'TIEF SPIELEN ✦ LAUT BRÜLLEN'], ['en', 'PLAY LOW ✦ ROAR LOUD']]) {
const p = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
await p.goto('http://127.0.0.1:8080/lionstar/index.html?frame');
await p.evaluate(async slogan => {
  const cs = await import('/lionstar/js/cardstyles.js?v=37'); const c = await import('/lionstar/js/cards.js?v=37');
  const cards = [cs.STYLES3.G(0, 0), cs.faceStyled('C', 5, 1), cs.STYLES3.G(8, 1), cs.faceStyled('A', 10, 2)];
  document.documentElement.innerHTML = `<head><style>@font-face{font-family:F;src:url(/lionstar/fonts/fred7.ttf)}body{margin:0;width:1024px;height:500px;overflow:hidden;background:linear-gradient(160deg,#1b1f4d,#4b3a8a 55%,#e08a8a);font-family:F,sans-serif;color:#fff;position:relative}
  .st{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 10% 12%,#fff,transparent),radial-gradient(1.2px 1.2px at 40% 8%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 20%,#fff,transparent),radial-gradient(1.2px 1.2px at 25% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 92% 10%,#fff,transparent),radial-gradient(1.2px 1.2px at 70% 6%,#fff,transparent)}
  .crest{position:absolute;left:70px;top:60px;width:150px;height:150px}.crest img{width:100%;height:100%;display:block;filter:drop-shadow(0 10px 22px rgba(0,0,0,.45))}
  h1{position:absolute;left:60px;top:215px;margin:0;font-size:96px;text-shadow:0 4px 18px rgba(0,0,0,.35)}
  p{position:absolute;left:66px;top:335px;margin:0;font-size:26px;letter-spacing:3px;background:rgba(20,16,50,.55);padding:8px 18px;border-radius:30px;font-family:system-ui;font-weight:800}
  .c{position:absolute;width:150px;top:120px;filter:drop-shadow(0 12px 24px rgba(0,0,0,.45))}.c svg{width:100%;height:auto;display:block}</style></head>
  <body><div class="st"></div><div class="crest"><img src="/lionstar/icons/icon-512.png"></div><h1>Lionstar</h1><p>${slogan}</p>
  ${cards.map((s, i) => `<div class="c" style="left:${585 + i * 84}px;transform:rotate(${(i - 1.5) * 9}deg) translateY(${Math.abs(i - 1.5) * 18}px)">${s}</div>`).join('')}</body>`;
  await document.fonts.ready;
}, slogan);
await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/google/titelgrafik-${lg}-1024x500.png` }); await p.close(); }
await b.close();
// google/icon-512.png kommt aus tools/icon.mjs (ohne runde Ecken, Google rundet selbst)
console.log('ok');
