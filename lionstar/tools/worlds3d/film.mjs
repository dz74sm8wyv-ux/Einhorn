// Bildgenaues Filmen der ganzen Seite: Uhr der Seite, CSS-Animationen und Welt werden je Bild gemeinsam weitergestellt.
// node film.mjs <b|c> <WxHxD> <out.mp4> <szene home|table|claw|switch> <sekunden> [fps]
import {createRequire} from 'module';const {chromium}=createRequire(import.meta.url)('playwright');import {spawnSync} from 'child_process';import fs from 'fs';
const [,,W,S,OUT,SC,SEC,FPS='30']=process.argv,[w,h,d]=S.split('x').map(Number),fps=+FPS,dt=1000/fps;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:true,locale:'de-DE'});
await c.addInitScript(([x,n])=>{window.TS_BROKERS=['ws://127.0.0.1:9001'];window.__noLane=1;sessionStorage.setItem('ls-intro','1');const T=(k,v)=>localStorage.getItem(k)===null&&localStorage.setItem(k,v);T('ls-known','1');T('ls-lang','de');T('ls-name','Nova');T('ls-botn','3');T('ls-mode','normal');T('ls-news','9999');T('ls-world',x[0]);if(x.length>1)T('ls-theme','light');T('ls-tips','0');window.__claw=1;},[W]);
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.clock.install({time:new Date('2026-12-23T20:00:00')});await p.goto('http://127.0.0.1:8080/lionstar/index.html');await p.clock.pauseAt(new Date('2026-12-23T21:00:00'));
const run=async ms=>{for(let t=0;t<ms;t+=100){await p.clock.runFor(100);await new Promise(r=>setTimeout(r,15))}};
await run(1500);for(let i=0;i<60&&!(await p.evaluate(()=>window.__world?.ready?.()??true));i++){await run(200);await new Promise(r=>setTimeout(r,200))}
let steps={};
if(SC=='table'||SC=='claw'){await p.evaluate(()=>window.__world.hold(1));await p.click('#p-bot');await run(700);await p.click('#bgo');await run(3500);await p.click('[data-own="0"]');await run(300);await p.click('[data-own="2"]');for(let i=0;i<150&&!(await p.$('[data-act="drawDeck"]'));i++)await run(300);await run(SC=='claw'?6500:1200);await p.evaluate(()=>window.__world.hold(0));for(let i=0;i<40&&!(await p.evaluate(()=>window.__world.ready()));i++){await run(200)}}
if(SC=='home')steps={2.4:()=>p.click('#roar')};
if(SC=='table')steps={.8:()=>p.click('[data-act="drawDeck"]'),3.0:()=>p.click('[data-own="1"]')};
if(SC=='claw')await p.evaluate(async()=>{const {clawShow}=await import('/lionstar/js/clawshow.js?v=42');const {crownShow}=await import('/lionstar/js/crownshow.js?v=42');const {cardMarkup}=await import('/lionstar/js/cards.js?v=42');
 const v0=window.__ls().view,vals=[[3,0,5,2],[7,12,4,9],[1,6,6,8],[10,2,11,5]],v=structuredClone(v0);v.players.forEach((P,i)=>{P.cards=P.cards.map((x,k)=>x?{v:vals[i][k],up:true}:x)});
 document.querySelectorAll('.card[data-p][data-c]').forEach(el=>{const x=vals[+el.dataset.p]?.[+el.dataset.c];if(x===undefined)return;el.classList.remove('back');el.classList.add('face');el.innerHTML=cardMarkup({v:x})});
 {const a=document.getElementById('app'),cl=a.cloneNode(true);a.id='appLive';a.style.display='none';a.parentNode.insertBefore(cl,a)}const st=document.createElement('style');st.textContent='.banner,.flyer,#fx>*{display:none!important}';document.head.append(st);
 const sums=v.players.map(P=>P.cards.reduce((a,x)=>a+(x?.v??0),0)),best=Math.min(...sums);v.roundResult={caller:0,rows:v.players.map((P,i)=>({name:P.name,sum:sums[i],pairs:[],score:sums[i]===best?0:sums[i],total:30+i*9+(sums[i]===best?0:sums[i]),winner:sums[i]===best}))};
 v.gameResult={mode:'normal',ranking:v.players.map((P,i)=>({i,name:P.name,total:v.roundResult.rows[i].total,winner:i===0})).sort((a,b)=>a.total-b.total)};const av=['🦁','🐯','🦉','🐻'],hap=Object.assign(()=>{},{seq:()=>null});
 window.__go=()=>clawShow(v,{names:v.players.map(P=>P.name),avatars:av,sfx:()=>{},haptic:hap,easy:false}).then(()=>crownShow(v,{avatars:av}))});
if(SC=='claw'){await run(200);steps={.4:()=>p.evaluate(()=>{window.__go()})}}
const TMP=fs.mkdtempSync('/tmp/film-');
const N=Math.round(SEC*fps);const t0=Date.now();
for(let i=0;i<N;i++){const s=i/fps;for(const k in steps)if(s>=+k){const f=steps[k];delete steps[k];await f()}
 await p.clock.runFor(dt);await p.evaluate(dt=>{const M=window.__an??=new WeakMap();for(const a of document.getAnimations()){let t=M.get(a);if(t===undefined){t=0;try{a.pause()}catch{}}else t+=dt*(a.playbackRate||1);M.set(a,t);try{const e=a.effect?.getComputedTiming().endTime;if(e!==Infinity&&t>=e)a.finish();else a.currentTime=t}catch{}}},dt);
 const im=await p.screenshot({type:'jpeg',quality:93,animations:'allow'});fs.writeFileSync(`${TMP}/${String(i).padStart(5,'0')}.jpg`,im);if(i%60==0)console.log(OUT,i,N,Date.now()-t0);if(process.env.STILL&&process.env.STILL.split(',').includes(String(Math.round(s*10)/10)))fs.writeFileSync(`${OUT}_${s.toFixed(1)}.jpg`,im)}
await b.close();spawnSync('ffmpeg',['-y','-loglevel','error','-r',String(fps),'-i',`${TMP}/%05d.jpg`,'-vf','crop=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium','-movflags','+faststart',OUT],{stdio:'inherit'});fs.rmSync(TMP,{recursive:true});console.log('OK',OUT)
