// Schiller auf der groß gezeigten Karte: eigener Shader (WebGL 1) mit zwei Ebenen, wanderndem Licht über Normalen, Folienglanz und Partikeln je Deck.
// Selbst geschrieben, kein Fremdcode. Es gibt nur eine WebGL-Fläche für alles; am Spieltisch selbst läuft nichts davon, dort liegen fertige Bilder.
import { DECKS, getDeck, holoImg } from './cards.js?v=42';

const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
varying vec2 u;uniform sampler2D T;uniform vec2 t;uniform float s,foil,back,flash;uniform int k;
#define PI 3.14159265
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+1.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0,4,2),6.)-3.)-1.,0.,1.);}
// Atlas: oben Karte und Figur (je 480×720), darunter ihre Normalen in halber Höhe
vec4 at(vec2 q,vec2 c){q=clamp(q,.004,.996);return texture2D(T,vec2((q.x+c.x)*.5,c.y<.5?q.y*.6667:.6667+q.y*.3333));}
// Studiolicht: weiches Fenster oben links, Streifen rechts, wandert mit der Neigung
float win(vec3 r,vec3 d,float a,float b){float z=max(dot(r,d),0.);return smoothstep(a,b,z);}
vec3 light(vec3 n,vec3 tint){vec3 v=normalize(vec3((u-.5)*vec2(.35,-.5),1.));v=normalize(v+vec3(t.x*.55,t.y*.55,0.));
 vec3 r=reflect(-v,n);float a=win(r,normalize(vec3(-.45,.55,.8)),.90,.995),b=win(r,normalize(vec3(.65,.1,.75)),.93,.99),c=win(r,normalize(vec3(.1,-.7,.7)),.92,.99);
 return vec3(1.,.96,.9)*a*1.1+tint*b*.8+tint.zyx*c*.35;}
// Punkte, die in einer Ebene treiben und funkeln
float dots(vec2 q,float n,vec2 vel,float size,float dens){q=q*vec2(n,n*1.5)+vel*s;vec2 i=floor(q),f=fract(q)-.5;vec2 o=(h2(i)-.5)*.7;float a=h1(i+9.);
 float tw=.5+.5*sin(s*(1.5+a*3.)+a*40.);return step(1.-dens,a)*tw*smoothstep(size,0.,length(f-o));}
float glint(vec2 q,float n,vec2 tilt){q*=vec2(n,n*1.5);vec2 i=floor(q);vec2 g=h2(i)*2.-1.;return pow(max(0.,1.-length(g-tilt*1.6)*1.15),12.);}
void main(){
 vec2 c=u-.5;vec2 e=vec2(t.x,-t.y);
 vec2 ub=c*.985+.5+e*.0065,uf=c*.992+.5-e*.0125;
 vec4 B=at(ub,vec2(0,0)),nb=at(ub,vec2(0,1));vec4 F=at(uf,vec2(1,0)),nf=at(uf,vec2(1,1));
 float A=F.a;vec3 col=B.rgb;
 vec3 tint=k==0?vec3(1.,.72,.35):k==1?vec3(.7,.6,1.):k==2?vec3(1.,.85,.6):k==3?vec3(1.,.25,.75):vec3(1.,.65,.3);
 // --- Hintergrund-Leben je Deck
 float w=1.-A;
 if(k==0){float f=fb(ub*vec2(3.,4.5)+vec2(s*.03,-s*.06));float hot=smoothstep(.35,.9,B.r)*(1.-smoothstep(.55,.9,B.b));col+=B.rgb*hot*(.25*sin(s*1.3+f*12.));}
 if(k==1){vec2 q=ub-.5;float f=fb(ub*vec2(2.,3.)+vec2(s*.035,s*.02)+e*.12);float g=fb(ub*vec2(3.,4.)-vec2(s*.05,0.)+f);float lum=dot(B.rgb,vec3(.3,.5,.2));
  col*=.86+.5*f;col+=hue(f*.9+g*.5+dot(e,vec2(.35,.25))+ub.y*.3)*smoothstep(.35,.75,g)*.20*foil*(.5+lum)*(1.-smoothstep(.35,.9,lum));
  float tw=dots(ub+e*.02,26.,vec2(0.),.16,.30)+dots(ub+e*.05,13.,vec2(.02,.01),.09,.35)*1.3;col+=vec3(.85,.92,1.)*tw*.9;}
 if(k==2){float g=smoothstep(.25,.0,abs(nb.b-1.)*2.);float sw=pow(.5+.5*sin((ub.x+ub.y*1.4)*5.-s*1.1+t.x*3.),14.);col+=vec3(1.,.8,.4)*g*sw*.5;}
 if(k==3){float sat=max(max(B.r,B.g),B.b)-min(min(B.r,B.g),B.b);float lum=max(max(B.r,B.g),B.b);float neon=smoothstep(.45,.95,lum)*smoothstep(.15,.4,sat);
  float run=pow(.5+.5*sin(atan(ub.y-.5,ub.x-.5)*2.-s*1.6),6.);float fl=step(.985,h1(vec2(floor(s*14.),3.)))*.35;col*=1.+neon*(run*.55-fl);
  float ring=length((ub-vec2(.5,.46))*vec2(1.,1.5));col+=mix(vec3(1.,.15,.6),vec3(.1,.8,1.),ub.x)*(1.-smoothstep(.0,.3,lum))*.22*pow(.5+.5*sin(ring*26.-s*2.2),10.);}
 if(k==4){float lum=dot(B.rgb,vec3(.33));col*=1.+.07*sin(s*.8)*smoothstep(.55,.95,lum);
  float haze=fb(vec2(ub.x*2.-s*.04,ub.y*7.));col+=tint*haze*.10*smoothstep(.35,.7,ub.y)*(1.-smoothstep(.75,.95,ub.y))*(.4+B.r);
  float m=fract(s*.11);vec2 d=vec2(1.2-m*7.,.05+m*2.2)-ub*vec2(1.,1.5);float ln=smoothstep(.012,0.,abs(d.y*.94+d.x*.32))*smoothstep(.0,.03,-d.x)*smoothstep(.28,.0,-d.x);col+=vec3(1.,.95,.8)*ln*step(m,.2)*.9*(1.-smoothstep(.22,.45,lum))*(1.-smoothstep(.2,.4,ub.y));}
 // Licht auf der Karte
 vec3 N=vec3((nb.rg-.5)*2.,0.);N.z=sqrt(max(.05,1.-dot(N.xy,N.xy)));vec3 L=light(N,tint);col+=L*nb.b*(.10+.75*dot(B.rgb,vec3(.4)))*(length(N.xy)>.12?1.:.35);
 // Schwebeteilchen zwischen Karte und Figur
 vec3 dust=vec3(0.);
 if(k==0)dust=vec3(1.,.75,.35)*(dots(u-e*.03,11.,vec2(.05,.35),.075,.32)+dots(u-e*.06,6.,vec2(-.04,.22),.05,.4)*1.3);
 if(k==2)dust=vec3(1.,.82,.45)*dots(u-e*.04,9.,vec2(.05,.15),.05,.28)*.9;
 if(k==3)dust=mix(vec3(1.,.3,.7),vec3(.2,.85,1.),u.x)*(dots(u-e*.05,10.,vec2(0.,.6),.05,.35));
 if(k==4)dust=vec3(1.,.9,.45)*(dots(u-e*.05,9.,vec2(.12*sin(s*.3),.10),.10,.34)*smoothstep(.35,.75,u.y)*1.3);
 col+=dust;
 // --- Figur
 if(A>.004){vec3 f=F.rgb;vec3 M=vec3((nf.rg-.5)*2.,0.);M.z=sqrt(max(.03,1.-dot(M.xy,M.xy)));vec3 l=light(M,tint);float lum=dot(f,vec3(.35,.45,.2));
  f*=1.+.10*(dot(M.xy,e*vec2(-1.,1.))) ;f+=l*nf.b*(.12+.62*lum)*(length(M.xy)>.10?.85:.22);
  float fr=pow(1.-M.z,2.2);vec3 ir=hue(M.x*.45+M.y*.35+dot(t,vec2(.55,.45))+u.y*.4+(k==1?s*.04:0.));
  f+=ir*nf.b*(k==1?.34:k==3?.22:.07)*foil*(.25+fr)*(.35+lum);
  col=mix(col,f,A);}
 // --- Folie: Schillerband und Glitzer, nur wenn die Karte gekippt wird
 float til=clamp(length(t)*1.5,0.,1.);float mask=mix(nb.b,nf.b,A);float bp=dot(u*vec2(1.,1.4),vec2(.8,.6))*1.6+dot(t,vec2(.9,-.7));
 float band=pow(.5+.5*sin(bp*6.5),3.);vec3 rb=hue(bp*1.15+fb(u*5.)*.15);float lum=dot(col,vec3(.33));
 float amt=(k==1?.34:k==2?.14:k==3?.24:k==0?.16:.16)*foil*til;vec3 fo=rb*band*(.35+.65*mask);if(k==0||k==2)fo=mix(fo,vec3(1.,.8,.45)*band,.6);
 col=1.-(1.-col)*(1.-fo*amt*(.25+lum));
 float gl=glint(u,k==1?170.:230.,t)*mask*(k==1?1.1:.6)*foil*(.25+til);col+=mix(vec3(1.),rb,.4)*gl*(.2+lum);
 // Glanzstreifen beim Aufdecken
 float fx=(u.x+u.y*.5)*1.1-flash*2.4+.4;col+=vec3(1.,.97,.9)*exp(-fx*fx*60.)*.5*step(.001,flash)*(1.-flash);
 // runde Ecken
 vec2 q=abs(c)*vec2(2.,3.)-vec2(1.,1.5)+.17;float d=length(max(q,0.))-.17;float a=smoothstep(.008,-.004,d);
 gl_FragColor=vec4(clamp(col,0.,1.)*a,a);}`;

let gl = null, U = null, dead = false;
const tex = new Map(); // die letzten Karten bleiben im Grafikspeicher
function setup() {
  if (gl || dead) return !dead;
  const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  if (!g) { dead = true; return false; }
  try {
    const sh = (ty, src) => { const o = g.createShader(ty); g.shaderSource(o, src); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const l = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    U = {}; for (const n of ['T', 't', 's', 'foil', 'k', 'flash']) U[n] = g.getUniformLocation(p, n);
  } catch (e) { console.warn('Schiller aus:', e.message); dead = true; return false; }
  // Grafikspeicher vom System entzogen: beim nächsten Mal neu aufbauen
  cv.addEventListener('webglcontextlost', () => { gl = null; tex.clear(); });
  gl = g; return true;
}
function load(url) {
  if (tex.has(url)) { const v = tex.get(url); tex.delete(url); tex.set(url, v); return v; }
  const g = gl, pr = new Promise((ok, no) => {
    const i = new Image(); i.onerror = no;
    i.onload = () => { if (g !== gl) return no(); const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i);
      for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); ok(t); };
    i.src = url;
  });
  tex.set(url, pr); pr.catch(() => tex.delete(url));
  if (tex.size > 4) { const [k0, v] = tex.entries().next().value; tex.delete(k0); v.then(t => g.deleteTexture(t), () => {}); }
  return pr;
}
const isValue = key => /^\d+$/.test(key); // Zauberkarten haben keinen Wert und werden nur als fertiges Bild gezeigt
// Schon beim Ansehen vorladen, damit der Schiller sofort startet
export const holoReady = key => { if (isValue(key) && setup()) load(holoImg(key, getDeck())).catch(() => {}); };

// items: [{ el, key }]. Legt über jede Karte eine Zeichenfläche. Ohne WebGL oder ohne Datei bleibt einfach das fertige Bild stehen.
export function holoCards(items) {
  items = items.filter(x => isValue(x.key)); if (!items.length || !setup()) return;
  const k = DECKS.findIndex(d => d[0] === getDeck()), t0 = performance.now();
  const cards = items.map(({ el, key }) => {
    const o = { el, tx: null, at: 0, x: 0, y: 0, px: 0, py: 0, held: false };
    load(holoImg(key, getDeck())).then(t => { o.tx = t; o.at = performance.now(); }).catch(() => {});
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); o.held = true; o.px = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); o.py = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); });
    for (const n of ['pointerleave', 'pointerup', 'pointercancel']) el.addEventListener(n, () => { o.held = false; });
    return o;
  });
  const frame = now => {
    if (!gl || !cards.some(o => o.el.isConnected)) return;
    const s = (now - t0) / 1000, g = gl;
    for (const o of cards) {
      if (!o.tx || !o.el.isConnected) continue;
      const ax = o.held ? o.px : Math.sin(s * 1.1) * .62, ay = o.held ? o.py : Math.cos(s * .8) * .4; // ohne Finger wiegt sich die Karte von selbst
      o.x += (ax - o.x) * .12; o.y += (ay - o.y) * .12;
      if (!o.cv) { const w = Math.min(480, Math.round(o.el.clientWidth * Math.min(devicePixelRatio || 1, 3))); o.cv = document.createElement('canvas'); o.cv.className = 'holo'; o.cv.width = w; o.cv.height = Math.round(w * 1.5); o.c2 = o.cv.getContext('2d'); }
      const { width: w, height: h } = o.cv; if (g.canvas.width !== w || g.canvas.height !== h) { g.canvas.width = w; g.canvas.height = h; }
      g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bindTexture(g.TEXTURE_2D, o.tx);
      g.uniform1i(U.T, 0); g.uniform2f(U.t, o.x, o.y); g.uniform1f(U.s, s); g.uniform1f(U.foil, 1); g.uniform1i(U.k, k); g.uniform1f(U.flash, Math.min(1, (now - o.at) / 900)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      o.c2.clearRect(0, 0, w, h); o.c2.drawImage(g.canvas, 0, 0);
      o.el.style.setProperty('--rx', (o.x * 11).toFixed(2) + 'deg'); o.el.style.setProperty('--ry', (-o.y * 9).toFixed(2) + 'deg');
      if (!o.cv.isConnected) { o.el.classList.add('holoon'); (o.el.querySelector('.card') || o.el).append(o.cv); }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
