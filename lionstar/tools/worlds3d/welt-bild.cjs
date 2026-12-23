// node cv.cjs <b|c> <WxHxD> <out> <t1,t2..> [roar]  -> nur die Welt (ohne Oberfläche), feste Zeitpunkte
const {chromium}=require('playwright');const fs=require('fs');const [,,W,S,O,T='6',R]=process.argv;const [w,h,s]=S.split('x').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:s});
await c.addInitScript(x=>{sessionStorage.setItem('ls-intro','1');localStorage.setItem('ls-known','1');localStorage.setItem('ls-news','9999');localStorage.setItem('ls-world',x);window.TS_BROKERS=window.TS_BROKERS||0},W);
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8080/lionstar/index.html');await p.waitForFunction(()=>window.__world?.ready(),null,{timeout:60000});
await p.evaluate(()=>__world.hold(1));for(const t of T.split(',')){const d=await p.evaluate(([t,r])=>{if(r)__world.roarAt(t-r);const c=__world.step(+t);return c.toDataURL('image/jpeg',.92)},[t,+R||0]);fs.writeFileSync(`${O}_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'))}await b.close()})()
