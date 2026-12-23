import { chromium } from 'playwright';
import fs from 'fs';
const OUT = '/mnt/project-files/lionstar-start/store-bilder';
fs.mkdirSync(OUT + '/mit-text', { recursive: true }); fs.mkdirSync(OUT + '/google', { recursive: true });
const CAP = {
  de: [['Tief spielen.<br>Laut brüllen.', 'Das Löwen-Kartenspiel unter Sternen'], ['Gegen Bots, Freunde<br>oder online', 'Sofort los, auch ohne Internet'], ['Merk dir<br>deine Karten', 'Die kleinste Summe gewinnt'], ['Check, Sneak<br>und Switch', 'Aktionskarten mit Köpfchen'], ['In 60 Sekunden<br>gelernt', 'Einfach, Normal oder Advanced']],
  en: [['Play low.<br>Roar loud.', 'The lion card game under the stars'], ['Bots, friends<br>or online', 'Play instantly, even offline'], ['Remember<br>your cards', 'The lowest total wins'], ['Check, Sneak<br>and Switch', 'Clever action cards'], ['Learn it in<br>60 seconds', 'Easy, Normal or Advanced']],
};
const SHOTS = ['1-start', '2-bots', '3-tisch', '4-gezogen', '5-regeln'], THEME = ['dark', 'dark', 'dark', 'dark', 'dark'];
const DEV = [{ n: 'iphone69', w: 440, h: 956, dpr: 3 }, { n: 'ipad13', w: 1032, h: 1376, dpr: 2 }];
const BG = ['radial-gradient(120% 70% at 50% 0%,#33287a,#161040 55%,#0a0820)', 'radial-gradient(120% 70% at 30% 0%,#2b2266,#120d34 55%,#08061a)', 'radial-gradient(120% 70% at 70% 0%,#3a2a6e,#171042 55%,#0a0820)', 'radial-gradient(120% 70% at 50% 0%,#24205e,#100c30 55%,#07051a)', 'radial-gradient(120% 70% at 40% 0%,#30266f,#150f3c 55%,#0a0820)'];
const b = await chromium.launch();
for (const d of process.env.ONLYFG ? [] : DEV) {
  const p = await b.newPage({ viewport: { width: d.w, height: d.h }, deviceScaleFactor: d.dpr });
  for (const lang of ['de', 'en']) for (let i = 0; i < 5; i++) {
    const img = `/tmpshots/${d.n}-${lang}-${THEME[i]}-${SHOTS[i]}.png`;
    const pad = d.n === 'ipad13' ? .16 : .13;
    await p.goto('http://127.0.0.1:8080/lionstar/index.html?frame');
    await p.setContent(`<html><head><style>@font-face{font-family:F;src:url(http://127.0.0.1:8080/lionstar/fonts/cinzel7.woff2)}@font-face{font-family:F;src:url(http://127.0.0.1:8080/lionstar/fonts/cinzel7-ext.woff2);unicode-range:U+0100-024F}
      body{margin:0;width:${d.w}px;height:${d.h}px;overflow:hidden;background:${BG[i]};font-family:F,sans-serif;color:#fff;text-align:center;position:relative}
      h1{margin:${d.h * .045}px 0 0;font-size:${d.w * (d.n === 'ipad13' ? .068 : .1)}px;line-height:1.12;letter-spacing:.04em;background:linear-gradient(100deg,#c99a3a,#fff0b8 35%,#f3cd6a 55%,#fff0b8 75%,#c9902e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 10px rgba(0,0,0,.5))}
      p{margin:${d.h * .012}px 0 0;font-size:${d.w * (d.n === 'ipad13' ? .03 : .045)}px;color:#e8dcc0;font-family:system-ui,sans-serif;font-weight:600;letter-spacing:.02em}
      .st{position:absolute;inset:0;background-image:radial-gradient(1.4px 1.4px at 12% 8%,#fff,transparent),radial-gradient(1.2px 1.2px at 82% 14%,#fff,transparent),radial-gradient(1.6px 1.6px at 64% 4%,#fff,transparent),radial-gradient(1.2px 1.2px at 30% 18%,#fff,transparent),radial-gradient(1.4px 1.4px at 92% 6%,#fff,transparent);opacity:.8}
      img{position:absolute;left:${d.w * pad / 2}px;top:${d.h * .25}px;width:${d.w * (1 - pad)}px;border-radius:${d.w * .06}px;box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 ${d.w * .008}px #e8b84a,0 0 40px rgba(232,184,74,.25)}</style></head>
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
  const cards = [['gold', 0], ['neon', 5], ['crystal', 8], ['savanna', 11]].map(([d, k]) => `<img src="/lionstar/img/decks/${d}/${k}.webp">`);
  document.documentElement.innerHTML = `<head><style>@font-face{font-family:F;src:url(/lionstar/fonts/cinzel7.woff2)}body{margin:0;width:1024px;height:500px;overflow:hidden;background:radial-gradient(120% 90% at 20% 0%,#33287a,#161040 55%,#0a0820);font-family:F,sans-serif;color:#fff;position:relative}
  .st{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 10% 12%,#fff,transparent),radial-gradient(1.2px 1.2px at 40% 8%,#fff,transparent),radial-gradient(1.5px 1.5px at 55% 20%,#fff,transparent),radial-gradient(1.2px 1.2px at 25% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 92% 10%,#fff,transparent),radial-gradient(1.2px 1.2px at 70% 6%,#fff,transparent)}
  .crest{position:absolute;left:70px;top:60px;width:150px;height:150px}.crest img{width:100%;height:100%;display:block;filter:drop-shadow(0 10px 22px rgba(0,0,0,.45))}
  h1{position:absolute;left:56px;top:222px;margin:0;font-size:84px;letter-spacing:.08em;background:linear-gradient(100deg,#c99a3a,#fff0b8 35%,#f3cd6a 55%,#fff0b8 75%,#c9902e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 14px rgba(0,0,0,.5))}
  p{position:absolute;left:66px;top:335px;margin:0;font-size:26px;letter-spacing:3px;color:#f3e3b0;background:rgba(10,8,30,.6);box-shadow:inset 0 0 0 1px rgba(232,184,74,.6);padding:8px 18px;border-radius:30px;font-family:system-ui;font-weight:800}
  .c{position:absolute;width:150px;top:120px;filter:drop-shadow(0 12px 24px rgba(0,0,0,.45))}.c img{width:100%;height:auto;display:block}</style></head>
  <body><div class="st"></div><div class="crest"><img src="/lionstar/img/logo-gold.webp" style="object-fit:contain"></div><h1>Lionstar</h1><p>${slogan}</p>
  ${cards.map((s, i) => `<div class="c" style="left:${585 + i * 84}px;transform:rotate(${(i - 1.5) * 9}deg) translateY(${Math.abs(i - 1.5) * 18}px)">${s}</div>`).join('')}</body>`;
  await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
}, slogan);
await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/google/titelgrafik-${lg}-1024x500.png` }); await p.close(); }
await b.close();
// google/icon-512.png kommt aus tools/icon.mjs (ohne runde Ecken, Google rundet selbst)
console.log('ok');
