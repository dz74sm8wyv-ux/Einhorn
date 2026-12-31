// Neue Savanne (Thema A): Gras aus einzelnen Halmen, Berg, Löwenfelsen, ziehende Tiere. Reines WebGL 2, alles selbst geschrieben und gezeichnet.
// Ohne WebGL 2 oder bei Verlust der Grafik übernimmt die bisherige Landschaft (landscape.js). Abschalten zum Vergleich: localStorage ls-land = 'alt'.
// Hell = Morgen, Dunkel = Abend und im Wechsel Nacht, Girly-Modus = eigene Farben. „Akku sparen“ und „Weniger Bewegung“ zeigen ein stehendes Bild.
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
const HEAD='#version 300 es\nprecision highp float;\n';
const U=`uniform vec2 res;uniform float time,cam,hor,foc,night;uniform vec2 sun;uniform vec3 top,mid,low,sunC,fog,gA,gB,back;uniform vec3 gust;uniform float asp,bl,mx,rb;
`;
// Wind: große, langsam wandernde Böen plus feines Zittern. Eine Funktion für Gras und Bäume, damit alles zusammen schwingt.
const WIND=`
float gustAt(vec2 w){float g=vn(w*vec2(.16,.10)+vec2(-time*.55,time*.08));g=smoothstep(.42,.9,g);
 float d=distance(w,gust.xy),r=(time-gust.z)*5.;return g+1.5*exp(-pow((d-r)*.9,2.))*exp(-(time-gust.z)*.7);}
`;
const FS_CLOUD=HEAD+NOISE+`uniform float T,cover,asp;uniform vec2 sun;in vec2 uv;out vec4 o;
float dens(vec2 p){float b=(fbm(p+vec2(fbm(p*.7+T*.01)*.9,0.))-.5)*1.9+.5;return smoothstep(cover,cover+.42,b);}
vec2 pl(vec2 q){return vec2((q.x-.5)*asp,1.)*(1./(q.y+.34))*vec2(4.6,4.2)+vec2(T*.03,T*.008)+3.;}
void main(){vec2 p=pl(uv),s=pl(vec2(sun.x,max(sun.y,.02)));float d=dens(p);
 vec2 l=normalize(s-p+1e-4);float a=0.;for(int i=1;i<5;i++)a+=dens(p+l*float(i)*.07);
 float lit=exp(-a*.42)*.8+.2*(1.-d);
 float r=0.;for(int i=1;i<9;i++){vec2 q=mix(uv,sun,float(i)/9.);r+=1.-dens(pl(q));}
 o=vec4(d*smoothstep(0.,.12,uv.y),lit,r/8.,1.);}`;
const VS_FULL=HEAD+`in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,.9999,1);}`;
const FS_SKY=HEAD+NOISE+U+`uniform sampler2D c0,c1,c2;uniform float mixC;in vec2 uv;out vec4 o;
float ridge(float x,float s){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*(1.-abs(vn(vec2(x,s))*2.-1.));x=x*2.03+3.1;a*=.5;}return r;}
void main(){float y=(uv.y-hor)/(1.-hor);vec2 q=vec2((uv.x-sun.x)*asp,uv.y-hor-sun.y*(1.-hor));float sd=length(q);
 vec3 c=mix(low,mid,smoothstep(0.,.42,y));c=mix(c,top,smoothstep(.3,1.05,y));
 vec4 cl=mix(texture(c0,vec2(uv.x,y)),texture(c1,vec2(uv.x,y)),mixC);
 {float e=(uv.x-mx)*asp/.19;cl.r*=1.-.8*exp(-e*e)*smoothstep(.62,.3,y);}
 // Sterne
 if(night>.01){vec2 g=vec2(uv.x*asp,uv.y)*46.;vec2 i=floor(g);float h=h2(i);vec2 f=fract(g)-.5-(vec2(h2(i+3.),h2(i+7.))-.5)*.7;
  float s=step(.72,h)*smoothstep(.09*h,.0,length(f))*(.6+.4*sin(time*(1.+h*2.)+h*60.));c+=s*night*smoothstep(0.,.3,y)*(1.-cl.r);}
 float disk=smoothstep(.052,.049,sd);
 float moon=disk>0.&&night>.01?disk*(.82+.18*fbm(q*38.+4.)):disk;
 c+=sunC*(exp(-sd*4.2)*mix(.34,.20,night)+exp(-sd*15.)*mix(.6,.35,night));
  // Wolken: Schatten, Licht und heller Rand gegen die Sonne
 vec3 sh=mix(mix(mid,top,.42)*.98,low,.16),lt=mix(sunC*1.02,vec3(1.),.22)*mix(1.,.42,night);
 vec3 cc=mix(sh,lt,cl.g);cc+=sunC*pow(cl.g,3.)*exp(-sd*3.4)*(1.-cl.r*.6)*.8;
 c=mix(c,cc,cl.r*.92*smoothstep(-.02,.2,y));c=mix(c,mix(vec3(1.,.97,.86),vec3(.95,.96,1.)*moon,night),mix(smoothstep(.066,.036,sd),disk,night)*(1.-cl.r*mix(.6,.72,night)));
 c+=sunC*pow(cl.b,2.)*exp(-sd*2.3)*.20*(1.-night*.6);
 if(rb>.01){float R=length(vec2((uv.x-mx)*asp,uv.y-hor+.10)),w=(R-.40)/.055;if(w>0.&&w<1.){vec3 bow=.55+.45*cos(6.283*(w*.8+vec3(.62,.28,.95)));c=mix(c,bow,rb*sin(w*3.1416)*.34*mix(1.,.6,night)*(1.-cl.r*.6));}}
 // Berge: ein großer Vulkan mit Schnee und zwei Ketten im Dunst
 float X=uv.x*asp,px=1.5/res.y;
 {vec2 q=vec2((uv.x-mx)*asp/.9+.5,(uv.y-hor)/.24);if(q.x>0.&&q.x<1.&&q.y>=0.&&q.y<1.){vec4 b=texture(c2,vec2(q.x,1.-q.y));if(b.a>.003){b.rgb/=b.a;
  vec3 r=mix(fog,mix(mid,top,.45)*.62,.74)*(.60+.72*b.r);
  vec3 sn=mix(mix(top,mid,.55)*1.02,mix(low,vec3(1.),.62),b.r)*mix(1.04,.80,night);r=mix(r,sn,b.g);
  r=mix(r,fog,pow(1.-clamp(q.y/.62,0.,1.),1.6));c=mix(c,r,b.a);}}}
 if(uv.y>=hor&&uv.y-hor<.07)for(int k=0;k<2;k++){float K=float(k),x=X*(1.7+K*1.3)+cam*(.004+K*.006)+K*20.,b=(.052-K*.022)*ridge(x*1.4,5.+K*4.)+.008-K*.004;
  float m=smoothstep(px,-px,uv.y-hor-b);vec3 r=mix(fog,mix(mid*.45,gA,.25+K*.35),.34+K*.22);r=mix(r,fog,smoothstep(b,b*.08,uv.y-hor));c=mix(c,r,m);}
 // Boden bis zum Horizont, gleiche Farben und gleiche Böen wie das Gras
 if(uv.y<hor){float z=1.5*foc/(hor-uv.y)*.5,x=(uv.x-.5)*asp*2.*z/foc+cam;float n=vn(vec2(x*.35,z*.22))*.62+vn(vec2(x*1.3,z*.8))*.38;
  float g=smoothstep(.42,.9,vn(vec2(x,z)*vec2(.16,.10)+vec2(-time*.55,time*.08)));
  vec3 r=mix(gA,gB,.30+.5*n+.22*g);r+=back*exp(-abs(uv.x-sun.x)*asp*2.6)*.22;c=mix(r,fog,1.-exp(-z*.017));}
 c+=(h2(gl_FragCoord.xy+fract(time))-.5)/160.;o=vec4(c,1);}`;
// Halme: je Instanz ein gebogener Streifen, Biegung wächst zur Spitze (quadratisch)
const VS_GRASS=HEAD+NOISE+U+WIND+`in vec2 v;in vec4 a;in vec4 b;out vec3 col;
void main(){float z=a.y,span=2.3*z*asp/foc+3.;float x=(fract(a.x-cam/span)-.5)*span;vec2 w=vec2(x+cam,z);
 float patchy=vn(w*vec2(.5,.33)+9.);float H=(.34+.5*b.x*b.x+.34*patchy)*mix(1.,1.35,smoothstep(3.,1.5,z));
 float g=gustAt(w),fl=sin(time*(2.2+b.y*1.8)+b.y*40.+x*1.3)*(.05+.10*g);
 float t=v.y,bend=(b.z-.5)*.5+.10+.62*g+fl;float wd=max(.011+.010*b.w,1.15*z/(foc*res.y))*(1.-t*.92);
 vec3 P=vec3(x+H*bend*t*t+v.x*wd,H*(t-.32*bend*bend*t*t),z);
 float sx=P.x/z*foc/asp,sy=(P.y-1.5)/z*foc;
 gl_Position=vec4(sx,(hor*2.-1.)+sy,z/80.,1.);
 float sunX=exp(-abs(sx*.5+.5-sun.x)*asp*2.2);
 vec3 base=mix(gA*.30,mix(gA,gB,.25+.6*b.w),pow(t,.8));base*=mix(1.,.62,smoothstep(3.6,1.4,z));base=mix(base,gB*1.12,g*t*.45);
 base+=back*pow(t,2.2)*(.07+.55*sunX)*(.6+.5*b.y);
 if(b.w>.93&&t>.7)base=mix(base,mix(vec3(1.,.93,.74),sunC,.4)*mix(1.,.35,night),.75);
 col=mix(base,fog,(1.-exp(-z*.017)));}`;
const FS_COL=HEAD+`in vec3 col;out vec4 o;void main(){o=vec4(col,1);}`;
// Bäume und Giraffen: Schattenrisse mit Licht von hinten
const VS_SPR=HEAD+NOISE+U+WIND+`in vec2 v;uniform vec4 pos;uniform vec4 cell;uniform float sway,lift;out vec2 t;out float z;out float sx;
void main(){z=pos.z;float g=gustAt(vec2(pos.x+cam,z));float bx=pos.x+(v.x-.5)*pos.w+sway*v.y*v.y*(.10*g+.02*sin(time*1.1+pos.x));
 float hh=pos.w*pos.y;sx=bx/z*foc/asp;gl_Position=vec4(sx,(hor*2.-1.)+(v.y*hh+lift-1.5)/z*foc,z/80.,1.);
 t=vec2(mix(cell.x,cell.z,v.x),mix(cell.y,cell.w,1.-v.y));}`;
const FS_SPR=HEAD+U+`uniform sampler2D tx;uniform float leaf;in vec2 t;in float z;in float sx;out vec4 o;
void main(){vec4 s=texture(tx,t);if(s.a<.35)discard;float l=s.r/s.a;float near=exp(-abs(sx*.5+.5-sun.x)*asp*1.8);
 vec3 c=mix(gA*.26+top*.05,mix(gA,back,.45)*.95,l*(.58+.6*near));float lf=leaf*bl*(s.g/s.a);c=mix(c,mix(vec3(.72,.26,.50),vec3(1.,.80,.90),smoothstep(.05,.8,l))*mix(1.,.55,night),lf);c=mix(c,fog,1.-exp(-z*.0135));o=vec4(c,smoothstep(.35,.65,s.a));}`;
const VS_PT=HEAD+U+`in vec4 a;out float al,rot;void main(){float z=1.6+a.y*9.;float x=(fract(a.x+time*.006*(1.+a.w)-cam/(3.*z))-.5)*3.*z*asp;
 float y=.25+a.z*1.5+.18*sin(time*.6*(1.+a.w)+a.x*50.);x+=.25*sin(time*.5+a.w*40.);
 gl_Position=vec4(x/z*foc/asp,(hor*2.-1.)+(y-1.5)/z*foc,z/80.,1.);gl_PointSize=mix(mix(3.,15.,night),32.,bl)*res.y/844./z*mix(2.,2.6,a.w);
 al=mix(.35+.35*sin(time*1.3+a.w*30.),pow(max(0.,sin(time*(.7+a.w)+a.x*90.)),3.),night);rot=time*(1.+a.w*2.)+a.x*30.;}`;
const FS_PT=HEAD+U+`in float al,rot;out vec4 o;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q);float g=exp(-d*d*4.)-.02;vec3 c=mix(sunC,vec3(.95,1.,.45),night)*g*al;q=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*q;q.y*=1.6+1.2*abs(sin(rot*.7));float m=smoothstep(.62,.45,length(q));o=mix(vec4(c,0.),vec4(mix(vec3(1.,.62,.80),vec3(1.,.88,.94),q.x*.5+.5)*mix(1.,.75,night)*m,m),bl);}`;
const VS_BIRD=HEAD+U+`in vec3 v;in vec4 a;void main(){float f=sin(time*(6.5+a.w*2.)+a.w*20.)*step(.25,fract(time*.09+a.w));
 float s=(.013+.006*a.z);float x=fract(a.x*.22+time*.012+.1)*1.5-.25,y=hor+(1.-hor)*(.405+.05*a.y+.012*sin(time*.3+a.x*3.));
 vec2 p=vec2((x+v.x*s/asp*(1.-.25*abs(f)*abs(v.x)))*2.-1.,(y+v.y*s+abs(v.x)*(.15+.75*f)*s*.7)*2.-1.);gl_Position=vec4(p,.99,1.);}`;
const FS_BIRD=HEAD+U+`out vec4 o;void main(){o=vec4(mix(top*.28,fog,.12),1.);}`;

const L=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),X=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const MODE=[
 {top:'#3f7fc4',mid:'#8dbbe0',low:'#f3e0c0',sunC:'#ffe6b0',fog:'#e9e2cf',gA:'#5f7031',gB:'#b9b45e',back:'#e8dc84',sun:[.72,.50],night:0,cover:.42,bl:0,rb:0},
 {top:'#3d3d80',mid:'#cf7f78',low:'#ffc978',sunC:'#ffc070',fog:'#eda868',gA:'#6b4a1e',gB:'#d39a3e',back:'#ffb648',sun:[.64,.16],night:0,cover:.37,bl:0,rb:0},
 {top:'#0a0d2c',mid:'#1c2760',low:'#4a5596',sunC:'#b8c8ff',fog:'#33407c',gA:'#131c38',gB:'#3b4d70',back:'#7f95c8',sun:[.86,.78],night:1,cover:.44,bl:0,rb:0},
 {top:'#8fa8f0',mid:'#f2b4dc',low:'#ffe9e0',sunC:'#ffdfe6',fog:'#fbd9e4',gA:'#b0588a',gB:'#f0a8c8',back:'#ffe0ec',sun:[1.22,.62],night:0,cover:.40,bl:1,rb:1},
 {top:'#7a4fb0',mid:'#ee7fb0',low:'#ffc8a8',sunC:'#ffc2b0',fog:'#f6a3b8',gA:'#8c3a70',gB:'#e883ae',back:'#ffb8c0',sun:[.64,.16],night:0,cover:.37,bl:1,rb:0},
 {top:'#1c0a35',mid:'#5a2272',low:'#a8569a',sunC:'#ffd0ee',fog:'#6e3682',gA:'#3a1546',gB:'#8a4a86',back:'#e79ad0',sun:[.86,.78],night:1,cover:.44,bl:1,rb:0}
].map(m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,typeof v==='string'?X(v):v])));

// ---------- Zeichnungen für Akazien und Giraffen ----------
function rnd(s){return()=>(s=(s*16807)%2147483647)/2147483647}
async function trees(){const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d');
 for(let k=0;k<4;k++){await pause();const r=rnd(k*977+31),ox=k*512;g.save();g.beginPath();g.rect(ox,0,512,512);g.clip();g.translate(ox+256*.24,512*.24);g.scale(.76,.76);const tips=[];g.lineCap='round';
  const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l,m=(r()-.5)*l*.3;g.strokeStyle=d>3?'#2a0000':'#1c0000';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+x2)/2+m,(y+y2)/2,x2,y2);g.stroke();
   if(!d||y2<150){tips.push([x2,Math.max(96,y2)]);return}const n=d>2?2+(r()>.6):2;for(let i=0;i<n;i++){const sp=(i-(n-1)/2)*(.62+r()*.3)+(r()-.5)*.2;let na=a+sp;na=na*.93+(-Math.PI/2)*.07;br(x2,y2,na,l*(.70+r()*.12),w*.64,d-1)}};
  const lean=(r()-.5)*.3;br(256-lean*40,512,-Math.PI/2+lean,120+r()*25,17,5);
  // flaches Schirmdach aus vielen kleinen Blättern: oben hell (Licht), unten dunkel
  const pads=tips.sort((p,q)=>q[1]-p[1]).map(([x,y])=>[x,y,44+r()*40,11+r()*9]);
  for(const [x,y,rx,ry] of pads)for(let i=0;i<330;i++){const a=r()*6.283,q=Math.sqrt(r()),px=x+Math.cos(a)*rx*q,py=y+Math.sin(a)*ry*q*(Math.sin(a)>0?.55:1.1)-4,l=Math.max(0,Math.min(1,.45-(py-y)/ry*.5+(r()-.5)*.35)),v=20+l*l*225|0;
   g.fillStyle=`rgb(${v},255,0)`;g.beginPath();g.ellipse(px,py,1.3+r()*1.6,.8+r()*.8,r()*3,0,7);g.fill()}
  g.restore()}
 return c}
// ---------- Tiere: selbst gezeichnet, mit Gelenken; je 16 Bilder Schritt und 16 Bilder Stand ----------
const AW=256,AH=192,GY=186;
const ik=(ax,ay,bx,by,l1,l2,dir)=>{const dx=bx-ax,dy=by-ay,d=Math.min(Math.hypot(dx,dy),(l1+l2)*.999),a=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),b=Math.atan2(dy,dx)+a*dir;return[ax+Math.cos(b)*l1,ay+Math.sin(b)*l1]};
const limb=(g,P,w)=>{for(let i=0;i<P.length-1;i++){const [a,b]=P[i],[c,d]=P[i+1],r=w[i],s=w[i+1],n=Math.atan2(d-b,c-a)+Math.PI/2,x=Math.cos(n),y=Math.sin(n);g.beginPath();g.moveTo(a+x*r,b+y*r);g.lineTo(c+x*s,d+y*s);g.arc(c,d,s,n,n+Math.PI,true);g.lineTo(a-x*r,b-y*r);g.arc(a,b,r,n+Math.PI,n+2*Math.PI,true);g.fill()}};
const blob=(g,P)=>{const n=P.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.beginPath();g.moveTo(...m(P[n-1],P[0]));for(let i=0;i<n;i++)g.quadraticCurveTo(...P[i],...m(P[i],P[(i+1)%n]));g.closePath()};
const DUTY=.64;
// Fußweg: am Boden gleichmäßig nach hinten, dann angehoben nach vorn. Dadurch rutschen die Füße nicht.
const step=(p,s,l)=>{p=((p%1)+1)%1;if(p<DUTY)return[s-2*s*p/DUTY,0,0];const q=(p-DUTY)/(1-DUTY),e=q*q*(3-2*q);return[-s+2*s*e,-Math.sin(q*Math.PI)*l,Math.sin(q*Math.PI)]};
const gray=v=>`rgb(${v|0},${v|0},${v|0})`;
function katze(g,f,walk,o){ // o: mane, k = Größe der Beine/Kopf bei Jungtieren
 const p=f/16,s=walk?21:0,bob=walk?Math.sin(p*4*Math.PI)*1.3:Math.sin(p*2*Math.PI)*.8,hip=[70,106+bob*.6],sh=[164,108-bob*.6];
 const hind=(ph,c,dx)=>{const [x,y,q]=walk?step(ph,s,11):[dx,0,0],F=[hip[0]+x-2,GY-4+y],A=[F[0]-9-q*7,F[1]-21+q*3],K=ik(hip[0]+4,hip[1],A[0],A[1],34,36,-1);g.fillStyle=gray(c);limb(g,[[hip[0]-1,hip[1]-2],K,A,F],[19,10.5,5.6,5]);g.beginPath();g.ellipse(F[0]+5,F[1]+.6,9,4,0,0,7);g.fill()};
 const front=(ph,c,dx)=>{const [x,y,q]=walk?step(ph,s,10):[dx,0,0],F=[sh[0]+x+3,GY-4+y],A=[F[0]-2-q*6,F[1]-15+q*2],K=ik(sh[0],sh[1],A[0],A[1],33,31,1);g.fillStyle=gray(c);limb(g,[sh,K,A,F],[15,9,6,5.6]);g.beginPath();g.ellipse(F[0]+5,F[1]+.6,9,4,0,0,7);g.fill()};
 hind(p+.5,20,11);front(p+.75,20,-9);
 // Schwanz mit Quaste
 const t=Math.sin(p*2*Math.PI),tx=26+t*5,ty=146-Math.abs(t)*5;g.strokeStyle=gray(34);g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(56,94+bob);g.bezierCurveTo(34,96,38,124,tx,ty);g.stroke();g.fillStyle=gray(20);g.beginPath();g.ellipse(tx-3,ty+7,5,10,.5+t*.2,0,7);g.fill();
 // Rumpf
 g.fillStyle=gray(40);blob(g,[[50,96+bob],[58,83+bob],[86,82+bob*.7],[118,89],[150,80-bob*.5],[178,78-bob],[190,100],[184,130],[160,138],[122,131],[92,125],[62,130],[48,114]]);g.fill();
 // Muskeln: weiche helle und dunkle Flächen
 const soft=(x,y,rx,ry,v,a)=>{g.save();g.globalCompositeOperation='source-atop';g.translate(x,y);g.scale(rx,ry);const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,`rgba(${v},${v},${v},${a})`);r.addColorStop(1,`rgba(${v},${v},${v},0)`);g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()};
 soft(72,96,26,20,120,.5);soft(120,96,40,12,120,.45);soft(160,94,22,20,120,.5);soft(112,128,46,12,8,.7);
 hind(p,42,-6);front(p+.25,42,7);soft(74,108,16,22,105,.4);soft(164,108,12,20,105,.4);
 // Kopf
 const hy=(o.mane?0:4)+(walk?Math.sin(p*4*Math.PI+1)*1.6:t*1.2),k=o.k||1;g.save();g.translate(200,82+hy);g.scale(k,k);
 const hals=()=>{g.fillStyle=gray(40);blob(g,[[-46,-4],[-24,-15],[0,-16],[12,2],[6,22],[-10,44],[-44,46]]);g.fill()};if(!o.mane)hals();
 if(o.mane){const r=rnd(99),w=walk?Math.sin(p*2*Math.PI)*3:t*4;g.fillStyle=gray(20);blob(g,[[2,-30],[-20,-32],[-44,-20],[-56,4],[-50,34],[-34,58],[-12,62],[6,44],[16,22],[14,-10]]);g.fill();
  g.lineCap='round';for(let i=0;i<420;i++){const a=r()*6.283,q=Math.sqrt(r()),x=-19+Math.cos(a)*q*34,y=13+Math.sin(a)*q*44,ax=x+4,ay=y+8-22,l=(12+r()*12)*(y<4?.55:1),n=Math.atan2(ay+18,ax-6),hell=Math.max(0,-Math.sin(a))*q,v=14+r()*34+hell*110;g.strokeStyle=gray(v);g.lineWidth=.9+r()*1.5;g.beginPath();g.moveTo(x,y);const ex=x+Math.cos(n)*l-4+w*q,ey=y+Math.sin(n)*l+5;g.quadraticCurveTo((x+ex)/2+2,(y+ey)/2-3,ex,ey);g.stroke()}}
 // Ohr, Schädel, Schnauze
 g.fillStyle=gray(30);g.beginPath();if(o.mane)g.ellipse(-4,-19,6,7.5,-.35,0,7);else{g.moveTo(-12,-9);g.quadraticCurveTo(-13,-22,-6,-22);g.quadraticCurveTo(1,-20,3,-13)}g.fill();
 g.fillStyle=gray(46);blob(g,o.mane?[[-10,-12],[2,-20],[13,-17],[20,-8],[33,-4],[37,3],[34,12],[22,16],[8,18],[-6,12]]:[[-14,-10],[-2,-17],[9,-17],[17,-11],[29,-8],[36,-3],[36,10],[29,17],[14,18],[0,20],[-12,14]]);g.fill();
 g.fillStyle=gray(22);blob(g,[[10,13],[24,14],[32,13],[30,20],[20,23],[8,20]]);g.fill();
 const gl=g.createLinearGradient(0,-20,0,8);gl.addColorStop(0,'rgba(150,150,150,.6)');gl.addColorStop(1,'rgba(150,150,150,0)');g.fillStyle=gl;blob(g,[[-6,-12],[3,-18],[13,-15],[20,-6],[32,-2],[24,4],[8,4]]);g.fill();
 g.fillStyle=gray(6);g.beginPath();g.ellipse(35.5,-.5,3,2.6,.4,0,7);g.fill();g.beginPath();g.ellipse(15,-7,2.4,1.5,.35,0,7);g.fill();g.strokeStyle=gray(8);g.lineWidth=1.1;g.beginPath();g.moveTo(35,3);g.quadraticCurveTo(31,11,20,12);g.stroke();
 g.restore()}
function zebra(g,f,walk,o){const p=f/16,s=walk?21:0,bob=walk?Math.sin(p*4*Math.PI)*1.2:0,hip=[72,104+bob*.5],sh=[158,106-bob*.5],gr=o.graze,t=Math.sin(p*2*Math.PI);
 const leg=(b,ph,c,dx)=>{const H=b?hip:sh,[x,y,q]=walk?step(ph,s,12):[dx,0,0],F=[H[0]+x+(b?-4:2),GY-3+y],A=[F[0]-(b?6:1)-q*8,F[1]-(b?26:22)+q*4],K=ik(H[0],H[1],A[0],A[1],b?30:32,b?32:30,b?-1:1);g.fillStyle=gray(c);limb(g,[H,K,A,F],b?[15,7.5,4.2,3.6]:[11,6.4,4.2,3.6]);g.fillStyle=gray(8);g.beginPath();g.moveTo(F[0]-4,F[1]-3);g.lineTo(F[0]+4,F[1]-3);g.lineTo(F[0]+6,F[1]+3);g.lineTo(F[0]-4,F[1]+3);g.fill();
  g.strokeStyle=gray(16);g.lineWidth=2;for(let i=1;i<7;i++){const u=i/7,X=K[0]+(A[0]-K[0])*u,Y=K[1]+(A[1]-K[1])*u;g.beginPath();g.moveTo(X-5+u,Y-1);g.lineTo(X+5-u,Y+1);g.stroke()}};
 leg(1,p+.5,60,9);leg(0,p+.75,60,-8);
 g.strokeStyle=gray(24);g.lineCap='round';g.lineWidth=3;g.beginPath();g.moveTo(54,92);g.quadraticCurveTo(42,104,44+t*4,128);g.stroke();g.lineWidth=6;g.beginPath();g.moveTo(44+t*3,124);g.lineTo(43+t*5,142);g.stroke();
 leg(1,p,120,-5);leg(0,p+.25,120,5);
 const N=gr?[[150,92],[172,82],[196,112],[214,146],[204,154],[184,134],[164,124],[150,118]]:[[148,88],[172,66],[194,38+bob],[208,42+bob],[200,70],[184,104],[166,122],[148,118]];
 const B=[[50,98],[58,84],[84,80],[116,86],[150,82],[176,86],[180,110],[164,130],[120,136],[84,130],[56,124]];
 const hx=gr?206:202,hy=gr?146+t:42+bob,ha=gr?1.15:.62;
 const body=()=>{blob(g,B);g.fill();blob(g,N);g.fill()};g.fillStyle=gray(150);body();
 g.save();const P=new Path2D();g.globalCompositeOperation='source-atop';g.strokeStyle=gray(14);
 for(let i=0;i<9;i++){const x=88+i*9.5;g.lineWidth=4.4-(i%2)*.6;g.beginPath();g.moveTo(x+2,76);g.quadraticCurveTo(x-6+i*.5,104,x+4,126);g.stroke()}
 for(let i=0;i<6;i++){g.lineWidth=4.6;g.beginPath();g.moveTo(80-i*2,78+i*6);g.quadraticCurveTo(64-i*2,92+i*8,46,96+i*9);g.stroke()}
 for(let i=0;i<9;i++){const u=i/8,a=gr?[156+u*50,80+u*62]:[158+u*38,82-u*44+bob*u],b=gr?[152+u*42,120+u*34]:[178+u*30,116-u*66+bob*u];g.lineWidth=4;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
 const l=g.createLinearGradient(0,78,0,136);l.addColorStop(0,'rgba(255,255,255,.18)');l.addColorStop(.45,'rgba(0,0,0,.05)');l.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=l;g.fillRect(40,60,142,80);g.restore();
 // Mähne, Kopf
 g.strokeStyle=gray(28);g.lineWidth=2.4;for(let i=0;i<22;i++){const u=i/21,x=gr?160+u*44:160+u*36,y=gr?83+u*50:80-u*46+bob*u;g.beginPath();g.moveTo(x,y);g.lineTo(x+(gr?6:-6),y-8);g.stroke()}
 g.save();g.translate(hx,hy);g.rotate(ha);g.fillStyle=gray(24);g.beginPath();g.ellipse(-7,-10,3.4,8.5,-.5,0,7);g.fill();g.fillStyle=gray(130);blob(g,[[-14,-6],[0,-10],[20,-6],[36,-5],[42,1],[38,8],[22,8],[4,12],[-12,10]]);g.fill();g.save();g.globalCompositeOperation='source-atop';g.strokeStyle=gray(18);g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(-4+i*5,-10);g.lineTo(-6+i*5.5,4+i*.6);g.stroke()}g.fillStyle=gray(10);g.fillRect(31,-10,16,22);g.restore();g.beginPath();g.arc(7,-3,1.9,0,7);g.fillStyle=gray(4);g.fill();g.restore()}
// Zeichnet ein Tier in den Atlas: unten Schritt, oben Stand; danach Lichtsaum an der Oberkante
const LX=500,PFOTEN=[[79,1],[62,1],[160,1],[174,1]].map(([x])=>LX+(x+4-128)/256*.5*768);
async function atlas(fn,o){const c=document.createElement('canvas');c.width=AW*8;c.height=AH*4;const g=c.getContext('2d'),q=document.createElement('canvas');q.width=AW;q.height=AH;const h=q.getContext('2d');
 for(let i=0;i<32;i++){if(i%8===7)await pause();h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,AW,AH);if(o.k)h.setTransform(1,0,0,1,0,0);fn(h,i%16,i<16,o);
  const x=i%8*AW,y=(i>>3)*AH;g.save();g.beginPath();g.rect(x,y,AW,AH);g.clip();g.drawImage(q,x,y);
  h.globalCompositeOperation='source-in';h.fillStyle='#fff';h.fillRect(0,0,AW,AH);h.globalCompositeOperation='destination-out';h.drawImage(g.canvas,x,y,AW,AH,-1.6,2.6,AW,AH);g.globalAlpha=.8;g.drawImage(q,x,y);g.restore()}
 return c}
// Berg: einmal beim Start berechnet. R = Licht, G = Schnee, A = Umriss. Grate laufen vom Gipfel nach unten.
async function berg(){const w=1024,h=274,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),I=g.createImageData(w,h),D=I.data,
 R0=rnd(77),P=Array.from({length:4096},R0),V=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(m,n)=>P[((m*37+n*151)%4096+4096)%4096];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b},
 ri=(x,y)=>{let s=0,a=.5;for(let o=0;o<5;o++){s+=a*(1-Math.abs(V(x,y)*2-1));x=x*2.03+17;y=y*1.7+9;a*=.5}return s},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 const top=Array.from({length:w},(_,i)=>{const x=(i/w-.5)*.9,a=Math.max(0,Math.abs(x+.004)-.030);return (.181+.006*Math.cos((x+.012)*52)*ss(.075,.02,Math.abs(x)))*Math.exp(-Math.pow(a*8.2,1.08))*(1-ss(.36,.45,Math.abs(x)))+.0055*(V(x*60+40,3)-.5)+.004*(V(x*170+90,8)-.5)*ss(.0,.06,.2-a)});
 for(let j=0;j<h;j++){if(j%24===23)await pause();for(let i=0;i<w;i++){const x=(i/w-.5)*.9,y=(1-(j+.5)/h)*.24,d=top[i]-y,A=Math.max(0,Math.min(1,d/.0009+.5)),k=(j*w+i)*4;if(!A)continue;
  const wd=.05+(.19-Math.min(.185,y))*1.5,u=x/wd*3.4+V(x*22,y*26)*.5,f=t=>ri(t+20,y*9),e=.05,lit=Math.max(0,Math.min(1,.52+(f(u-e)-f(u+e))*2.3+x*.7)),r=f(u);
  const sn=ss(.112,.120,y+(r-.62)*.075+(V(x*120,y*160)-.5)*.010);D[k]=lit*255;D[k+1]=sn*255;D[k+3]=A*255}}
 g.putImageData(I,0,0);return c}
const KANTE=74; // Höhe der ebenen Felskante im Bild
function fels(){const c=document.createElement('canvas');c.width=768;c.height=384;const g=c.getContext('2d'),r=rnd(5),poly=(P,f)=>{g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=f;g.fill()};
 const O=[[24,384],[40,330],[74,306],[96,250],[150,226],[178,172],[232,150],[262,104],[300,84],[330,KANTE],[640,KANTE],[668,KANTE+8],[684,KANTE+26],[664,KANTE+46],[610,146],[596,196],[628,236],[640,290],[694,316],[726,350],[738,384]];
 const l=g.createLinearGradient(0,70,0,384);l.addColorStop(0,'#5c5c5c');l.addColorStop(.35,'#343434');l.addColorStop(1,'#141414');poly(O,l);g.globalCompositeOperation='source-atop';
 // Schichten und Brüche: große Flächen, nach links dunkler, nach rechts heller
 [[[300,84],[640,74],[684,100],[664,120],[470,132],[318,122]],[[178,172],[262,104],[318,122],[300,190],[220,214]],[[318,122],[470,132],[452,216],[340,226],[300,190]],[[470,132],[664,120],[610,146],[596,196],[540,226],[452,216]],[[96,250],[220,214],[300,190],[340,226],[318,318],[180,330]],[[340,226],[452,216],[540,226],[520,330],[400,350],[318,318]],[[540,226],[596,196],[628,236],[640,290],[694,316],[600,360],[520,330]]].forEach((P,i)=>{const v=[104,46,64,34,42,54,30][i];poly(P,`rgba(${v},${v},${v},.62)`)});
 for(let i=0;i<900;i++){const x=r()*768,y=70+r()*314,w=4+r()*26;g.fillStyle=`rgba(${r()>.5?'165,165,165':'0,0,0'},${.03+r()*.08})`;g.beginPath();g.ellipse(x,y,w,1+r()*4,-.12+r()*.3,0,7);g.fill()}
 g.lineJoin=g.lineCap='round';const riss=(P,w,f)=>{g.strokeStyle=f;g.lineWidth=w;g.beginPath();P.forEach(p=>g.lineTo(...p));g.stroke()};
 [[[318,122],[300,190],[340,226],[318,318],[330,384]],[[470,132],[452,216],[540,226],[520,330],[540,384]],[[318,122],[470,132],[664,120]],[[96,250],[220,214],[300,190]],[[340,226],[452,216]],[[180,330],[318,318],[400,350],[520,330]]].forEach(P=>{riss(P,3.4,'rgba(0,0,0,.5)');riss(P.map(([x,y])=>[x+1.5,y+3]),1.3,'rgba(200,200,200,.28)')});
 riss(O.slice(5,13),7,'rgba(255,255,255,.62)');
 // Unterkante als Grasrand ausgefranst, damit der Fels im Gras steckt
 g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(let i=0;i<330;i++){const x=i*2.35+r()*3,l=8+r()*r()*46,b=(r()-.35)*16;g.beginPath();g.moveTo(x-2.6,386);g.quadraticCurveTo(x-1,386-l*.6,x+b,384-l);g.quadraticCurveTo(x+2,386-l*.5,x+2.6,386);g.fill()}
 g.globalCompositeOperation='source-atop';
 // Schatten der Pfoten auf der Kante (Lage passt zum stehenden Löwen)
 PFOTEN.forEach(x=>{const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(x,KANTE+7);g.scale(26,8);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()});return c}
const GF=16,GW=256,GH=384;
function giraffes(){const c=document.createElement('canvas');c.width=GW*8;c.height=GH*2;const G=c.getContext('2d'),q=document.createElement('canvas');q.width=GW;q.height=GH;const g=q.getContext('2d');
 for(let f=0;f<GF;f++){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,GW,GH);const p=f/GF,t=Math.sin(p*2*Math.PI),bob=Math.sin(p*2*Math.PI+1)*.7,hip=[78,206+bob],sh=[134,196-bob];
  const leg=(b,ph,v)=>{const H=b?hip:sh,[x,y,l]=[ph,0,0],F=[H[0]+x+(b?-6:4),376+y],A=[F[0]-(b?4:0)-l*9,F[1]-(b?74:78)+l*7],K=ik(H[0],H[1],A[0],A[1],b?52:54,b?52:50,b?-1:1);g.fillStyle=gray(v);limb(g,[H,K,A,[F[0],F[1]-6]],b?[21,10,5.6,4]:[17,9,5.8,4]);g.fillStyle=gray(v*.3);g.beginPath();g.moveTo(F[0]-5,F[1]-9);g.lineTo(F[0]+4,F[1]-9);g.lineTo(F[0]+8,F[1]);g.lineTo(F[0]-5,F[1]);g.fill()};
  leg(1,13,58);leg(0,-10,58);
  g.strokeStyle=gray(40);g.lineCap='round';g.lineWidth=3.4;g.beginPath();g.moveTo(58,188);g.quadraticCurveTo(44,206,47+t*4,244);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(47+t*4,242);g.lineTo(46+t*6,264);g.stroke();
  leg(1,-7,128);leg(0,5,128);
  const hx=202+t*3,hy=48+bob-t*1.6;g.fillStyle=gray(138);
  blob(g,[[52,196],[62,176],[92,166],[122,150],[146,148],[162,176],[158,208],[136,226],[100,226],[66,220]]);g.fill();
  g.beginPath();g.moveTo(112,160);g.bezierCurveTo(146,140,168,92,hx-10,hy-2);g.lineTo(hx+8,hy+12);g.bezierCurveTo(186,112,176,164,158,204);g.closePath();g.fill();
  // Fellmuster: unregelmäßige dunkle Felder mit hellen Fugen, Kopf und Unterbeine bleiben hell
  g.globalCompositeOperation='source-atop';const r=rnd(321);g.fillStyle=gray(46);
  for(let j=0;j<17;j++)for(let i=0;i<13;i++){const z=10.5+j*.45,x=40+i*13+(j%2)*6.5+(r()-.5)*4,y=54+j*13.2+(r()-.5)*4,m=5.6+Math.min(1,j/12)*1.5,ph=r()*6;if(y>262||y<70&&x>190){for(let n=0;n<6;n++)r();continue}g.beginPath();for(let n=0;n<6;n++){const a=ph+n*1.047,k=m*(.86+r()*.3);g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}g.closePath();g.fill()}
  let l=g.createLinearGradient(0,150,0,250);l.addColorStop(0,'rgba(0,0,0,0)');l.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=l;g.fillRect(40,140,150,110);g.globalCompositeOperation='source-over';
  g.strokeStyle=gray(44);g.lineWidth=4;g.beginPath();g.moveTo(118,154);g.bezierCurveTo(146,136,166,92,hx-11,hy-3);g.stroke();
  g.save();g.translate(hx,hy);g.rotate(.42);g.strokeStyle=gray(60);g.lineWidth=3.4;g.beginPath();g.moveTo(-4,-6);g.lineTo(-10,-20);g.moveTo(2,-7);g.lineTo(-2,-21);g.stroke();g.fillStyle=gray(26);for(const [a,b] of [[-10,-21],[-2,-22]]){g.beginPath();g.arc(a,b,3,0,7);g.fill()}
  g.fillStyle=gray(92);g.beginPath();g.ellipse(-15,-5,10,4,.25,0,7);g.fill();g.fillStyle=gray(124);blob(g,[[-13,-8],[0,-10],[14,-5],[32,-2],[37,4],[33,10],[16,10],[2,13],[-12,10]]);g.fill();g.fillStyle=gray(58);g.beginPath();g.ellipse(33,4,5,5.5,0,0,7);g.fill();g.fillStyle=gray(8);g.beginPath();g.arc(5,-3,2.2,0,7);g.fill();g.restore();
  const x=f%8*GW,y=(f>>3)*GH;G.globalAlpha=1;G.drawImage(q,x,y);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,GW,GH);g.globalCompositeOperation='destination-out';g.drawImage(c,x,y,GW,GH,-2,3,GW,GH);G.globalAlpha=.7;G.drawImage(q,x,y)}
 return c}


const root=document.documentElement,has=c=>root.classList.contains(c);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>reduced.matches||has('eco')||has('calm');
const wanted=()=>localStorage.getItem('ls-land')!=='alt'&&!has('world');
const modus=()=>(has('dk')?has('night')?2:1:0)+(has('rose')?3:0);
const CS=384,CAPS=[2,1.6,1.25,1];
let cv=null,scene=null,building=false,failed=false;

// Bilder und Shader in kleinen Schritten vorbereiten, damit der Start der App nicht stockt
const pause=()=>new Promise(r=>setTimeout(r,0));
async function build(gl){
 const prog=(v,f,at)=>{const P=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(P,o)}
  at.forEach((n,i)=>gl.bindAttribLocation(P,i,n));gl.linkProgram(P);const u={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i);u[n.name]=[gl.getUniformLocation(P,n.name),n.type]}return{P,u}};
 const set=(p,o)=>{for(const k in o){const e=p.u[k];if(!e)continue;const v=o[k];e[1]===gl.FLOAT?gl.uniform1f(e[0],v):e[1]===gl.FLOAT_VEC2?gl.uniform2fv(e[0],v):e[1]===gl.FLOAT_VEC3?gl.uniform3fv(e[0],v):e[1]===gl.FLOAT_VEC4?gl.uniform4fv(e[0],v):gl.uniform1i(e[0],v)}};
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};
 const vao=list=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const [b,i,n,st,off,div] of list){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,off*4);gl.vertexAttribDivisor(i,div)}return a};
 const P={cloud:prog(VS_FULL,FS_CLOUD,['p']),sky:prog(VS_FULL,FS_SKY,['p']),grass:prog(VS_GRASS,FS_COL,['v','a','b']),spr:prog(VS_SPR,FS_SPR,['v']),pt:prog(VS_PT,FS_PT,['a']),bird:prog(VS_BIRD,FS_BIRD,['v','a'])};
 const r=rnd(4711),N=15000,blade=[];for(let i=0;i<4;i++){const t=i/4;blade.push(-1,t,1,t)}blade.push(0,1);
 const zs=[];for(let i=0;i<N;i++){const u=(i+r())/N;zs.push(1/(1/1.25+(1/44-1/1.25)*Math.pow(u,.62)))}
 const inst=[];for(let j=0;j<N;j++){const i=j<9000?(j/3|0)*5+j%3:((j-9000)/2|0)*5+3+(j-9000)%2;/* die ersten 9000 Halme decken allein schon die ganze Fläche */inst.push(r(),zs[i],0,0,r(),r(),r(),r());}
 const bi=buf(inst),full=vao([[buf([-1,-1,3,-1,-1,3]),0,2,2,0,0]]),vg=vao([[buf(blade),0,2,2,0,0],[bi,1,4,8,0,1],[bi,2,4,8,4,1]]),quad=vao([[buf([0,0,1,0,0,1,1,1]),0,2,2,0,0]]);
 const vp=vao([[buf(Array.from({length:4*150},r)),0,4,4,0,0]]);
 const vb=vao([[buf([0,.10,0,-1,0,0,.05,-.17,0, 0,.10,0,1,0,0,-.05,-.17,0, -.12,.0,0,.12,0,0,0,-.5,0]),0,3,3,0,0],[buf([].concat(...Array.from({length:9},(_,i)=>[(i%2?1:-1)*((i+1)>>1)*.16+.6,-((i+1)>>1)*.22+r()*.1,r(),r()]))),1,4,4,0,1]]);
 const tex=(src,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!src);src?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,CS,CS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 const quellen=[];for(const f of [()=>trees(),()=>giraffes(),()=>atlas(katze,{mane:1}),()=>atlas(katze,{}),()=>atlas(katze,{k:1.22}),()=>atlas(zebra,{}),()=>fels(),()=>berg()]){const c=await f();quellen.push(tex(c,1));c.width=c.height=0;await pause()}
 const [tTree,tGir,tL,tW,tC,tZ,tF,tB]=quellen,ct=[0,1].map(()=>{const t=tex(null),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,k:-9}});
 const STEP=1.5,fahrt=t=>40+.7*Math.sin(t*.11);
 let W=0,H=0,cam=40,goal=modus(),S={...MODE[goal]},gust=[0,0,-99],halme=N;
 function cloud(slot,k,asp){if(slot.k===k)return;slot.k=k;gl.bindFramebuffer(gl.FRAMEBUFFER,slot.f);gl.viewport(0,0,CS,CS);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(P.cloud.P);set(P.cloud,{T:k*STEP,cover:S.cover,asp,sun:S.sun});gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLES,0,3)}
 function draw(time){
  const m=MODE[goal];for(const k in S)S[k]=Array.isArray(S[k])?L(S[k],m[k],.035):S[k]+(m[k]-S[k])*.035;
  const asp=W/H,hor=asp>1?.47:.45,foc=asp>1?1.7:1.75,k=Math.floor(time/STEP);
  const moving=Math.abs(S.cover-m.cover)>.0008||Math.abs(S.sun[1]-m.sun[1])>.002;if(moving)for(const s of ct)s.k=-9;
  if(ct[1].k===k)ct.reverse();cloud(ct[0],k,asp);cloud(ct[1],k+1,asp);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);
  const G={res:[W,H],time,cam,hor,foc,asp,gust,mx:asp>1?.30:.27,...S};
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ct[0].t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ct[1].t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tB);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(P.sky.P);set(P.sky,{...G,c0:0,c1:1,c2:2,mixC:time/STEP-k});gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(P.bird.P);set(P.bird,G);gl.bindVertexArray(vb);gl.drawArraysInstanced(gl.TRIANGLES,0,9,9);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(P.spr.P);gl.bindVertexArray(quad);gl.activeTexture(gl.TEXTURE0);
  const spr=(tx,o)=>{gl.bindTexture(gl.TEXTURE_2D,tx);set(P.spr,{...G,tx:0,...o});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  // Alles, was steht oder läuft, von hinten nach vorn
  // Fester Bildaufbau: Berg links, Löwenfelsen und großer Baum rechts, dazwischen freier Himmel. Die Kamera pendelt nur leicht.
  const Q=[],hoch=asp<1,wide=z=>2*z*asp/foc,at=(u,z)=>(u-.5)*wide(z)-(cam-40);
  const baum=(u,z,h,k,fl)=>{const w=h/.64,a=k/4+.004,b=(k+1)/4-.004;Q.push([z,tTree,{pos:[at(u,z),1,z,w],cell:fl?[b,0,a,1]:[a,0,b,1],sway:1,leaf:1}])};
  baum(hoch?1.13:.97,27,hoch?10.6:10.2,2,1);if(!hoch)baum(.0,27,9.4,0,0);
  // Ferne Akazien nur im Querformat und nur zwischen Berg und Felsen: nichts schneidet den Berg, Kronen berühren sich nicht
  {const z=46,n=1/wide(z);let u=.30+.24/asp+.02;for(let i=0;!hoch&&u<.62;i++){const h=[4.9,4.1,5.3,4.4][i%4];baum(u,z+i%3,h,[1,3,0,2][i%4],i%2);u+=h*1.75*n}}
  const FX=hoch?.80:.74,FZ=22,FB=hoch?6.4:7.6;
  const cell=(i,flip)=>{const a=(i%8)/8,b=a+1/8,y=(i>>3)/4;return[flip?b:a,y+.002,flip?a:b,y+.248]};
  // Schrittlänge = Weg: ein voller Schritt sind 42/DUTY Bildpunkte im Atlas
  const geh=(tx,x,z,w,v,off,flip)=>{const cyc=42/DUTY/AW*w,f=Math.floor((((v*time/cyc+off)%1)+1)%1*16);Q.push([z,tx,{pos:[x,.75,z,w],cell:cell(f,flip)}])};
  const steh=(tx,x,z,w,off,flip,y)=>Q.push([z,tx,{pos:[x,.75,z,w],cell:cell(16+Math.floor((time*.32+off)%1*16),flip),lift:y||0}]);
  // Felsen: Unterkante im Gras, Pfoten 2 Bildpunkte tief auf der Kante
  {const x=at(FX,FZ),lw=FB*.50,l=-.12;Q.push([FZ+.05,tF,{pos:[x,.5,FZ+.05,FB],cell:[1,0,0,1],lift:l}]);const kante=l+FB*.5*(1-(KANTE+3)/384);steh(tL,x-(LX/768-.5)*FB,FZ,lw,.2,true,kante-lw*.75*(192-GY-.6)/192)}
  // Rudel und Zebraherde ziehen nacheinander durchs Bild, nie gleichzeitig
  {const v=.95,w=.8,A=(wide(14)+15)/v,B=(wide(30)+16)/w,T=(time-12)%(A+B),d=cam-40;
   if(T<A)[[tL,0,13.4,4.5],[tW,-4.9,14.3,3.9],[tC,-8,13.2,2.1],[tC,-10.2,13.9,1.9]].forEach(([tx,dx,z,b],i)=>geh(tx,dx+v*T-wide(14)/2-2.5-d,z,b,v,i*.37,false));
   else[[0,29,4.3],[5,31,4.5],[9.6,29.5,4.2]].forEach(([dx,z,b],i)=>geh(tZ,dx-w*(T-A)+wide(30)/2+3-d,z,b,w,i*.29,true))}
  // Giraffen stehen ruhig an freien Plätzen, Hals und Schwanz bewegen sich
  (hoch?[[.12,37,3.7,0],[.36,39,2.5,1]]:[[.105,37,3.7,0],[.155,36,2.4,1],[.885,39,3.7,1]]).forEach(([u,z,w,fl],i)=>{const f=Math.floor((time*.17+i*.37)%1*GF),a=f%8/8+.001,b=a+.123;Q.push([z,tGir,{pos:[at(u,z),1.5,z,w],cell:[fl?b:a,(f>>3)/2+.002,fl?a:b,(f>>3)/2+.498]}])});
  Q.sort((a,b)=>b[0]-a[0]);for(const [,tx,o] of Q)spr(tx,{cell:[0,0,1,1],sway:0,leaf:0,lift:0,...o});
  gl.disable(gl.BLEND);gl.useProgram(P.grass.P);set(P.grass,G);gl.bindVertexArray(vg);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,9,halme);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(P.pt.P);set(P.pt,G);gl.bindVertexArray(vp);gl.drawArrays(gl.POINTS,0,150);gl.depthMask(true)}

 return{draw(t){cam=fahrt(t);draw(t)},
  size(w,h){W=cv.width=w;H=cv.height=h},
  mode(i,hart){goal=i;if(hart){S={...MODE[i]};ct.forEach(s=>s.k=-9)}},
  weniger(){halme=9000},
  // Böe von einem Bildschirmpunkt aus (0 bis 1), z. B. beim Tippen ins Gras oder beim Brüllen
  boe(x,y,t){const asp=W/H,hor=asp>1?.47:.45,foc=asp>1?1.7:1.75,z=Math.min(30,Math.max(1.5,.75*foc/Math.max(.02,hor-1+y)));gust=[(x-.5)*2*asp*z/foc+cam,z,t]}}}

let raf=0,last=0,uhr=20,stufe=0,fc=0,ft=0,lahm=0,muede=0,spiel=false,alt=-1;
const flaeche=()=>[innerWidth,Math.max(innerHeight,cv.parentElement?.clientHeight||0)];
function size(){if(!scene)return;const [w,h]=flaeche(),d=Math.min(devicePixelRatio||1,spiel?1:CAPS[stufe]);scene.size(Math.round(w*d),Math.round(h*d))}
function frame(n){raf=0;if(!scene||!has('savanne')||document.hidden){last=0;return}
 const g=!!document.querySelector('#app .table');if(g!==spiel){spiel=g;size();ft=0}
 const m=modus();if(m!==alt){scene.mode(m,alt<0||still());alt=m}
 if(still()){last=0;scene.draw(26);return} // stehendes Bild, neu nur bei Größe oder Farbwechsel
 raf=requestAnimationFrame(frame);
 // Im Spiel reichen 30 Bilder/s und einfache Auflösung: der Tisch liegt darüber, das schont Akku und Karten-Animationen
 if(last&&n-last<(spiel?1000/30:1000/60)-2)return;
 uhr+=last?Math.min(.05,(n-last)/1000):0;last=n;scene.draw(uhr);
 fc++;if(!ft){ft=n;fc=0}else if(n-ft>1500){const f=fc*1000/(n-ft);window.__savFps=Math.round(f);fc=0;ft=n;
  // zu langsam: erst die Auflösung, dann die Halme verringern
  if(f<(spiel?24:46)){if(++lahm>1){lahm=0;if(!spiel&&stufe<CAPS.length-1){stufe++;size()}else if(++muede<3)scene.weniger();else aufgeben()}}else lahm=0}}
// Bleibt es trotz kleinster Stufe zu langsam (ältere Geräte), übernimmt für diese Sitzung die bisherige Landschaft
function aufgeben(){if(window.__savKeep)return;failed=true;window.__savFallback=1;pruefen();window.lsLandKick?.()}
const kick=()=>{if(!raf&&scene)raf=requestAnimationFrame(frame)};
function pruefen(){
 const an=wanted()&&!failed;
 if(an&&!scene)return void starten();
 if(an!==has('savanne')){root.classList.toggle('savanne',an);alt=-1;if(an)size()}
 kick()}
async function starten(){
 if(building)return;building=true;
 try{
  if(!cv){cv=document.createElement('canvas');cv.id='sav';document.getElementById('land').after(cv);
   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();scene=null;failed=true;pruefen()}); // bisherige Landschaft springt ein
   cv.addEventListener('webglcontextrestored',()=>{failed=false;pruefen()})}
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)throw Error('kein WebGL 2');
  const s=await build(gl);if(gl.isContextLost())throw Error('Grafik verloren');scene=s;
 }catch(e){failed=true;scene=null;console.warn('Savanne:',e.message)}
 building=false;pruefen()}
export function initSavanne(){
 if(!document.getElementById('land'))return;
 new MutationObserver(pruefen).observe(root,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',()=>{size();kick()});document.addEventListener('visibilitychange',kick);reduced.addEventListener?.('change',kick);
 // Tippen neben die Knöpfe: eine Böe läuft durchs Gras
 addEventListener('pointerdown',e=>{if(scene&&has('savanne')&&!spiel&&!still()&&!e.target.closest?.('button,input,a,label,#modal,.panel'))scene.boe(e.clientX/innerWidth,e.clientY/innerHeight,uhr)},{passive:true});
 window.lsSavRoar=()=>{if(scene&&has('savanne')&&!still())scene.boe(.7,.62,uhr)}; // Brüllen: Böe vom Löwenfelsen aus
 window.lsSavSnap=()=>{if(!scene||!has('savanne'))return null;scene.draw(still()?26:uhr);return cv};
 window.__sav=(t,m)=>{if(m!==undefined)scene.mode(m,true);scene.draw(t)}; // für Bilder in Tests
 pruefen()}
