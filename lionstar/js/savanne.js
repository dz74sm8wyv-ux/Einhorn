// Neue Savanne (Thema A): Berg, Löwenfelsen, Bäume, Gras. Reines WebGL 2, alles selbst geschrieben und gezeichnet.
// Leicht und ruhig: Himmel, Wolken und Landschaft werden je Farbe und Größe EINMAL in Bilder gerechnet. Danach bewegt sich pro Bild nur noch:
// zwei Wolkenbilder schieben sich langsam übereinander, das vordere Gras wiegt sich, ein paar Vögel ziehen vorbei. Keine Rechenspitzen, keine Einzelbild-Tiere.
// Am Spieltisch steht das Bild ganz still (und wird leicht weichgezeichnet, css/savanne.css): nichts lenkt ab, nichts kostet Rechenzeit.
// Geht die Grafik verloren, bleibt das zuletzt gezeigte Standbild stehen. Nur ohne WebGL 2 läuft die bisherige Landschaft (landscape.js).
// Hell = Morgen, Dunkel = Abend, zwischen 20 und 6 Uhr Nacht, Girly-Modus = eigene Farben. Vergleich mit früher: localStorage ls-land = 'alt'.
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
float gustAt(vec2 w){float g=vn(w*vec2(.16,.10)+vec2(-time*.34,time*.05));g=smoothstep(.42,.9,g);
 float d=distance(w,gust.xy),r=(time-gust.z)*5.;return g+1.5*exp(-pow((d-r)*.9,2.))*exp(-(time-gust.z)*.7);}
`;
const FS_CLOUD=HEAD+NOISE+`uniform float T,cover,asp;uniform vec2 sun;in vec2 uv;out vec4 o;
float dens(vec2 p){float b=(fbm(p+vec2(fbm(p*.7+T*.01)*.9,0.))-.5)*1.9+.5;return smoothstep(cover,cover+.42,b);}
vec2 pl(vec2 q){return vec2((q.x-.5)*asp,1.)*(1./(q.y+.34))*vec2(4.6,4.2)+vec2(T*.03,T*.008)+3.;}
void main(){vec2 uw=vec2(uv.x*1.3-.15,uv.y);vec2 p=pl(uw),s=pl(vec2(sun.x,max(sun.y,.02)));float d=dens(p);
 vec2 l=normalize(s-p+1e-4);float a=0.;for(int i=1;i<5;i++)a+=dens(p+l*float(i)*.07);
 float lit=exp(-a*.42)*.8+.2*(1.-d);
 o=vec4(d*smoothstep(0.,.12,uv.y),lit,0.,1.);}`;
const VS_FULL=HEAD+`in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,.9999,1);}`;
const FS_SKY=HEAD+NOISE+U+`uniform sampler2D c0,c2;uniform float part;in vec2 uv;out vec4 o;
float ridge(float x,float s){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*(1.-abs(vn(vec2(x,s))*2.-1.));x=x*2.03+3.1;a*=.5;}return r;}
void main(){vec2 uv=part>1.5?vec2(uv.x*1.3-.15,hor+uv.y*(1.-hor)):uv;float y=(uv.y-hor)/(1.-hor);vec2 q=vec2((uv.x-sun.x)*asp,uv.y-hor-sun.y*(1.-hor));float sd=length(q);
 vec3 c=mix(low,mid,smoothstep(0.,.42,y));c=mix(c,top,smoothstep(.3,1.05,y));
 vec4 cl=part>1.5?texture(c0,vec2((uv.x+.15)/1.3,y)):vec4(0.);vec4 F=vec4(0.);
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
 if(part>1.5){float A=cl.r*.92*smoothstep(-.02,.2,y);o=vec4(cc*A,A);return;}c=mix(c,mix(vec3(1.,.99,.93),vec3(.95,.96,1.)*moon,night),mix(smoothstep(.066,.036,sd),disk,night)*(1.-cl.r*mix(.6,.72,night)));
 if(rb>.01){float R=length(vec2((uv.x-mx)*asp,uv.y-hor+.10)),w=(R-.40)/.055;if(w>0.&&w<1.){vec3 bow=.55+.45*cos(6.283*(w*.8+vec3(.62,.28,.95)));c=mix(c,bow,rb*sin(w*3.1416)*.34*mix(1.,.6,night)*(1.-cl.r*.6));}}
 // Berge: ein großer Vulkan mit Schnee und zwei Ketten im Dunst
 float X=uv.x*asp,px=1.5/res.y;
 {vec2 q=vec2((uv.x-mx)*asp/.9+.5,(uv.y-hor)/.24);if(q.x>0.&&q.x<1.&&q.y>=0.&&q.y<1.){vec4 b=texture(c2,vec2(q.x,1.-q.y));if(b.a>.003){b.rgb/=b.a;
  vec3 r=mix(fog,mix(mid,top,.45)*.62,.74)*(.60+.72*b.r);
  vec3 sn=mix(mix(top,mid,.55)*1.02,mix(low,vec3(1.),.62),b.r)*mix(1.04,.80,night);r=mix(r,sn,b.g);
  r=mix(r,fog,pow(1.-clamp(q.y/.62,0.,1.),1.6));F=mix(F,vec4(r,1.),b.a);}}}
 if(uv.y>=hor&&uv.y-hor<.07)for(int k=0;k<2;k++){float K=float(k),x=X*(1.7+K*1.3)+cam*(.004+K*.006)+K*20.,b=(.052-K*.022)*ridge(x*1.4,5.+K*4.)+.008-K*.004;
  float m=smoothstep(px,-px,uv.y-hor-b);vec3 r=mix(fog,mix(mid*.45,gA,.25+K*.35),.34+K*.22);r=mix(r,fog,smoothstep(b,b*.08,uv.y-hor));F=mix(F,vec4(r,1.),m);}
 // Boden bis zum Horizont, gleiche Farben und gleiche Böen wie das Gras
 if(uv.y<hor){float z=1.5*foc/(hor-uv.y)*.5,x=(uv.x-.5)*asp*2.*z/foc+cam;float n=vn(vec2(x*.35,z*.22))*.62+vn(vec2(x*1.3,z*.8))*.38;
  float g=smoothstep(.42,.9,vn(vec2(x,z)*vec2(.16,.10)+vec2(-time*.34,time*.05)));
  vec3 r=mix(gA,gB,.30+.5*n+.22*g);r+=back*exp(-abs(uv.x-sun.x)*asp*2.6)*.22;F=vec4(mix(r,fog,1.-exp(-z*.017)),1.);}
 if(part>.5){o=F;return;}c+=(h2(gl_FragCoord.xy)-.5)/160.;o=vec4(c,1);}`;
// Zusammensetzen: vier fertige Bilder übereinander, dazu Lichtstrahlen, Bodennebel und Tiefe durch leicht versetzte Ebenen. Nur Bildzugriffe und Sinus, alles stufenlos.
const FS_BILD=HEAD+`uniform sampler2D sky,ka,kb,vorn;uniform float hor,ph,al,asp,night,time,mx,bl;uniform vec2 sun,par;uniform vec3 sunC,fog;uniform vec4 loewe;in vec2 uv;out vec4 o;
vec4 wolke(sampler2D k,float p,vec2 q){return texture(k,vec2((q.x-(p-.5)*.26+.15)/1.3,q.y))*(.5-.5*cos(6.28318*p));}
void main(){vec2 qs=(uv-.5)*.985+.5+par*.35;vec3 c=texture(sky,qs).rgb;float y=(qs.y-hor)/(1.-hor);
 if(y>0.){vec4 a=wolke(ka,ph,vec2(qs.x,y));c=c*(1.-a.a)+a.rgb;a=wolke(kb,fract(ph+.5),vec2(qs.x,y));c=c*(1.-a.a)+a.rgb;}
 // Lichtstrahlen aus der Sonne, wandern sehr langsam
 vec2 d=vec2((qs.x-sun.x)*asp,qs.y-hor-sun.y*(1.-hor));float r=length(d),w=atan(d.y,d.x);
 float st=.5+.5*sin(w*9.+time*.05)*sin(w*14.-time*.037+1.3)+.30*sin(w*23.+time*.06)+.22*sin(w*5.-time*.023);st=smoothstep(.35,1.15,st)*smoothstep(.03,.16,r)*exp(-r*2.1);
 vec3 licht=sunC*st*mix(.21,.085,night);
 // Sternschnuppe
 if(night>.5){float n=floor(time/11.),t=fract(time/11.)*11.;if(t<1.1){vec2 a=vec2(fract(n*.618)*.7*asp+.05,.93-fract(n*.37)*.16)+vec2(.34,-.13)*t*.8,b=vec2(uv.x*asp,uv.y)-a,e=normalize(vec2(-.34,.13));float l=dot(b,e),h=length(b-e*clamp(l,0.,.11));c+=vec3(.9,.95,1.)*smoothstep(.0028,0.,h)*(1.-clamp(l/.11,0.,1.))*sin(t/1.1*3.1416);}}
 c+=licht;
 // Vordergrund: Mähne und Baumkronen bewegen sich im Wind
 vec2 qv=(uv-.5)*.97+.5+par;vec2 m=(uv-loewe.xy)/loewe.zw;float f=exp(-dot(m,m)*2.);
 float k=smoothstep(hor+.13,hor+.24,uv.y)*smoothstep(.16,.3,abs(uv.x-mx)*max(1.,asp));
 qv.x+=f*.0042/asp*(sin(uv.y*120.+time*2.1)+.6*sin(uv.y*71.-time*1.4))+k*.0022/asp*(sin(time*.9+uv.y*9.)+.5*sin(time*1.7+uv.x*asp*22.));
 vec4 v=texture(vorn,qv);c=c*(1.-v.a)+v.rgb;c+=licht*.45*v.a;
 // Bodennebel zieht in zwei Schichten über die Ebene
 float h=uv.y-hor,b=smoothstep(-.12,-.035,h)*smoothstep(.075,.0,h);
 if(b>0.){float n=texture(ka,vec2(abs(fract(uv.x*.16*asp+time*.0022)*2.-1.)*.9+.05,.45+h*2.4)).a*.6+texture(kb,vec2(abs(fract(uv.x*.11*asp-time*.0015+.4)*2.-1.)*.9+.05,.5+h*1.8)).a*.6;c=mix(c,fog*1.05,b*n*.55);}
 o=vec4(c,1.)*al;}`;
// Halme: je Instanz ein gebogener Streifen, Biegung wächst zur Spitze (quadratisch)
const VS_GRASS=HEAD+NOISE+U+WIND+`in vec2 v;in vec4 a;in vec4 b;out vec3 col;
void main(){float z=a.y,span=2.3*z*asp/foc+3.;float x=(fract(a.x-cam/span)-.5)*span;vec2 w=vec2(x+cam,z);
 float patchy=vn(w*vec2(.5,.33)+9.);float H=(.34+.5*b.x*b.x+.34*patchy)*mix(1.,1.35,smoothstep(3.,1.5,z));
 float g=gustAt(w),fl=sin(time*(1.1+b.y*.8)+b.y*40.+x*1.3)*(.035+.07*g);
 float t=v.y,bend=(b.z-.5)*.5+.10+.46*g+fl;float wd=max(.011+.010*b.w,1.15*z/(foc*res.y))*(1.-t*.92);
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
const VS_BIRD=HEAD+U+`in vec3 v;in vec4 a;void main(){float e=fract(time*.07+a.w),f=mix(.12,sin(time*(5.+a.w*1.2)+a.w*20.),smoothstep(.0,.12,e)*smoothstep(.62,.45,e));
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
// ---------- Tiere: selbst gezeichnet, mit Gelenken ----------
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
// Zeichnet das stehende Tier in den Atlas, danach Lichtsaum an der Oberkante
const LX=500,PFOTEN=[[79,1],[62,1],[160,1],[174,1]].map(([x])=>LX+(x+4-128)/256*.5*768);
async function atlas(fn,o){const c=document.createElement('canvas');c.width=AW*8;c.height=AH*4;const g=c.getContext('2d'),q=document.createElement('canvas');q.width=AW;q.height=AH;const h=q.getContext('2d');
 for(const i of [16]){h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,AW,AH);if(o.k)h.setTransform(1,0,0,1,0,0);fn(h,i%16,i<16,o);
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
 for(let f=0;f<1;f++){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,GW,GH);const p=f/GF,t=Math.sin(p*2*Math.PI),bob=Math.sin(p*2*Math.PI+1)*.7,hip=[78,206+bob],sh=[134,196-bob];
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
const nacht=()=>{const h=window.__savStunde??new Date().getHours();return h>=20||h<6};
const modus=()=>(has('dk')?nacht()?2:1:0)+(has('rose')?3:0);
const CS=8;
let cv=null,scene=null,building=false,failed=false;

// Bilder und Shader in kleinen Schritten vorbereiten, damit der Start der App nicht stockt
const pause=()=>new Promise(r=>setTimeout(r,0));
async function build(gl){
 const prog=(v,f,at)=>{const P=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(P,o)}
  at.forEach((n,i)=>gl.bindAttribLocation(P,i,n));gl.linkProgram(P);const u={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i);u[n.name]=[gl.getUniformLocation(P,n.name),n.type]}return{P,u}};
 const set=(p,o)=>{for(const k in o){const e=p.u[k];if(!e)continue;const v=o[k];e[1]===gl.FLOAT?gl.uniform1f(e[0],v):e[1]===gl.FLOAT_VEC2?gl.uniform2fv(e[0],v):e[1]===gl.FLOAT_VEC3?gl.uniform3fv(e[0],v):e[1]===gl.FLOAT_VEC4?gl.uniform4fv(e[0],v):gl.uniform1i(e[0],v)}};
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};
 const vao=list=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const [b,i,n,st,off,div] of list){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,off*4);gl.vertexAttribDivisor(i,div)}return a};
 const P={cloud:prog(VS_FULL,FS_CLOUD,['p']),sky:prog(VS_FULL,FS_SKY,['p']),grass:prog(VS_GRASS,FS_COL,['v','a','b']),spr:prog(VS_SPR,FS_SPR,['v']),bild:prog(VS_FULL,FS_BILD,['p']),pt:prog(VS_PT,FS_PT,['a']),bird:prog(VS_BIRD,FS_BIRD,['v','a'])};
 const r=rnd(4711),N=15000,blade=[];for(let i=0;i<4;i++){const t=i/4;blade.push(-1,t,1,t)}blade.push(0,1);
 const zs=[];for(let i=0;i<N;i++){const u=(i+r())/N;zs.push(1/(1/1.25+(1/44-1/1.25)*Math.pow(u,.62)))}
 // vordere Halme (näher als NAH) leben, die ferneren stehen fest im Bild
 const NAH=11,inst=[];let live=0;for(const z of zs){if(z<NAH)live++;inst.push(r(),z,0,0,r(),r(),r(),r())}
 const bi=buf(inst),full=vao([[buf([-1,-1,3,-1,-1,3]),0,2,2,0,0]]),halm=buf(blade),vgs=[0,live].map(o=>vao([[halm,0,2,2,0,0],[bi,1,4,8,o*8,1],[bi,2,4,8,o*8+4,1]])),quad=vao([[buf([0,0,1,0,0,1,1,1]),0,2,2,0,0]]);
 const gras=(ab,n)=>{gl.bindVertexArray(vgs[ab?1:0]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,9,n)};
 const vp=vao([[buf(Array.from({length:4*150},r)),0,4,4,0,0]]);
 const vb=vao([[buf([0,.10,0,-1,0,0,.05,-.17,0, 0,.10,0,1,0,0,-.05,-.17,0, -.12,.0,0,.12,0,0,0,-.5,0]),0,3,3,0,0],[buf([].concat(...Array.from({length:5},(_,i)=>[(i%2?1:-1)*((i+1)>>1)*.16+.6,-((i+1)>>1)*.22+r()*.1,r(),r()]))),1,4,4,0,1]]);
 const tex=(src,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!src);src?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,CS,CS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
 const quellen=[];for(const f of [()=>trees(),()=>giraffes(),()=>atlas(katze,{mane:1}),()=>fels(),()=>berg()]){const c=await f();quellen.push(tex(c,1));c.width=c.height=0;await pause()}
 const [tTree,tGir,tL,tF,tB]=quellen,cam=40;
 // Zielbild; mit Glättung (4 Proben) über einen Zwischenspeicher
 const ziel=(w,h)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h,weg(){gl.deleteFramebuffer(f);gl.deleteTexture(t)}}};
 const tex2=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
 let W=0,H=0,bild=null,alt=null,misch=1,S=MODE[0],gust=[0,0,-99];
 const geo=()=>{const asp=W/H;return{res:[W,H],cam,hor:asp>1?.47:.45,foc:asp>1?1.7:1.75,asp,mx:asp>1?.30:.27}};
 // Einmal rechnen: Himmel, zwei Wolkenbilder, Landschaft mit fernem Gras
 function backen(S){
  const {asp,hor,foc}=geo(),G={...geo(),time:26,gust:[0,0,-99],...S},voll=(z,p)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,z);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(p.P)};
  const teil=(z,part)=>{gl.viewport(0,0,z.w,z.h);set(P.sky,{...G,part,c0:0,c2:2});gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLES,0,3)};
  const sky=ziel(W,H);voll(sky.f,P.sky);tex2(0,tB);tex2(2,tB);teil(sky,0);
  const roh=ziel(640,384),wolken=[20,310].map(T=>{voll(roh.f,P.cloud);gl.viewport(0,0,640,384);set(P.cloud,{T,cover:S.cover,asp,sun:S.sun});gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLES,0,3);
   const w=ziel(640,384);voll(w.f,P.sky);tex2(0,roh.t);tex2(2,tB);teil(w,2);return w});roh.weg();
  const vorn=ziel(W,H),ms=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer(),n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
  gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT16,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);
  voll(ms,P.sky);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);tex2(0,tB);tex2(2,tB);teil(vorn,1);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P.spr.P);gl.bindVertexArray(quad);gl.activeTexture(gl.TEXTURE0);
  const spr=(tx,o)=>{gl.bindTexture(gl.TEXTURE_2D,tx);set(P.spr,{...G,tx:0,...o});gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  // Alles, was steht, von hinten nach vorn
  // Fester Bildaufbau: Berg links, Löwenfelsen und großer Baum rechts, dazwischen freier Himmel. Die Kamera steht.
  const Q=[],hoch=asp<1,wide=z=>2*z*asp/foc,at=(u,z)=>(u-.5)*wide(z);
  const baum=(u,z,h,k,fl)=>{const w=h/.64,a=k/4+.004,b=(k+1)/4-.004;Q.push([z,tTree,{pos:[at(u,z),1,z,w],cell:fl?[b,0,a,1]:[a,0,b,1],sway:1,leaf:1}])};
  baum(hoch?1.13:.97,27,hoch?10.6:10.2,2,1);if(!hoch)baum(.0,27,9.4,0,0);
  // Ferne Akazien nur im Querformat und nur zwischen Berg und Felsen: nichts schneidet den Berg, Kronen berühren sich nicht
  {const z=46,n=1/wide(z);let u=.30+.24/asp+.02;for(let i=0;!hoch&&u<.62;i++){const h=[4.9,4.1,5.3,4.4][i%4];baum(u,z+i%3,h,[1,3,0,2][i%4],i%2);u+=h*1.75*n}}
  const FX=hoch?.80:.74,FZ=22,FB=hoch?6.4:7.6;
  const loewe=[.125,.502,0,.748]; // stehender Löwe im Atlas, gespiegelt
  // Felsen: Unterkante im Gras, Pfoten 2 Bildpunkte tief auf der Kante
  {const x=at(FX,FZ),lw=FB*.50,l=-.12;Q.push([FZ+.05,tF,{pos:[x,.5,FZ+.05,FB],cell:[1,0,0,1],lift:l}]);const kante=l+FB*.5*(1-(KANTE+3)/384);Q.push([FZ,tL,{pos:[x-(LX/768-.5)*FB,.75,FZ,lw],cell:loewe,lift:kante-lw*.75*(192-GY-.6)/192}])}
  // Giraffen an freien Plätzen
  (hoch?[[.12,37,3.7,0],[.36,39,2.5,1]]:[[.105,37,3.7,0],[.155,36,2.4,1],[.885,39,3.7,1]]).forEach(([u,z,w,fl])=>Q.push([z,tGir,{pos:[at(u,z),1.5,z,w],cell:[fl?.124:.001,.002,fl?.001:.124,.498]}]));
  // Lage der Mähne im Bild, für das Wehen
  const lx=at(FX,FZ)-(LX/768-.5)*FB-FB*.11,maehne=[.5+lx/wide(FZ),hor+(FB*.5+FB*.18-1.5)/FZ*foc*.5,FB*.075/wide(FZ),FB*.10/FZ*foc*.5];
  Q.sort((a,b)=>b[0]-a[0]);for(const [,tx,o] of Q)spr(tx,{cell:[0,0,1,1],sway:0,leaf:0,lift:0,...o});
  gl.disable(gl.BLEND);gl.useProgram(P.grass.P);set(P.grass,G);gras(live,N-live);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,vorn.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.deleteFramebuffer(ms);gl.deleteRenderbuffer(rc);gl.deleteRenderbuffer(rd);
  return{sky,wolken,vorn,loewe:maehne,weg(){sky.weg();vorn.weg();wolken.forEach(w=>w.weg())}}}
 const zeig=(b,G,al)=>{// Ebenen gegeneinander versetzt: sehr langsame Kamerafahrt
  tex2(0,b.sky.t);tex2(1,b.wolken[0].t);tex2(2,b.wolken[1].t);tex2(3,b.vorn.t);set(P.bild,{...G,sky:0,ka:1,kb:2,vorn:3,ph:(G.time/80)%1,al,loewe:b.loewe});gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLES,0,3)};
 function draw(time,dt){
  if(!bild)return;misch=Math.min(1,misch+dt/1.4);const e=misch*misch*(3-2*misch);if(misch>=1&&alt){alt.b.weg();alt=null}
  const F=alt?Object.fromEntries(Object.entries(S).map(([k,v])=>[k,Array.isArray(v)?L(alt.S[k],v,e):alt.S[k]+(v-alt.S[k])*e])):S,G={...geo(),time,gust,...F};{const u=.011*Math.sin(time*.045),v=.004*Math.sin(time*.031+1);G.par=[u,v];G.cam=cam+u*22*G.asp/G.foc}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(P.bild.P);
  if(alt){zeig(alt.b,G,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}zeig(bild,G,alt?e:1);gl.disable(gl.BLEND);
  gl.useProgram(P.bird.P);set(P.bird,G);gl.bindVertexArray(vb);gl.drawArraysInstanced(gl.TRIANGLES,0,9,5);
  gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.grass.P);set(P.grass,G);gras(0,live);
  {gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(P.pt.P);set(P.pt,G);gl.bindVertexArray(vp);gl.drawArrays(gl.POINTS,0,44);gl.depthMask(true)}}

 return{draw,
  // neue Größe oder Farbe: einmal rechnen; bei Farbwechsel weich überblenden
  setze(w,h,m,weich){const neu=w!==W||h!==H;if(!neu&&S===MODE[m]&&bild)return;
   if(alt){alt.b.weg();alt=null}if(neu){W=cv.width=w;H=cv.height=h}
   const vor=bild,VS=S;S=MODE[m];bild=backen(S);if(vor&&weich&&!neu){alt={b:vor,S:VS};misch=0}else{vor?.weg();misch=1}},
  // Böe von einem Bildschirmpunkt aus (0 bis 1), z. B. beim Tippen ins Gras oder beim Brüllen
  boe(x,y,t){const {asp,hor,foc}=geo(),z=Math.min(30,Math.max(1.5,.75*foc/Math.max(.02,hor-1+y)));gust=[(x-.5)*2*asp*z/foc+cam,z,t]}}}

let raf=0,last=0,uhr=26,tempo=1,fc=0,ft=0,lahm=0,starr=false,spiel=false,m0=-1,gw=0,gh=0,versuche=0,tid=0,merkAb=0;
// Höhe je Breite nur vergrößern: die eingeblendete Tastatur darf das Bild nicht neu rechnen oder verschieben
function flaeche(){const w=innerWidth,h=Math.max(innerHeight,document.getElementById('scene')?.clientHeight||0);if(w!==gw){gw=w;gh=h}else gh=Math.max(gh,h);cv.style.width=gw+'px';cv.style.height=gh+'px';poster.style.cssText=`width:${gw}px;height:${gh}px`;const d=Math.min(devicePixelRatio||1,2);return[Math.round(gw*d),Math.round(gh*d)]}
// Standbild unter der Zeichenfläche: bleibt sichtbar, falls das Gerät die Grafik zurücknimmt
const poster=document.createElement('canvas');poster.id='savp';
const merken=()=>{poster.width=Math.round(cv.width/2);poster.height=Math.round(cv.height/2);poster.getContext('2d').drawImage(cv,0,0,poster.width,poster.height)};
function richten(weich){const m=modus(),[w,h]=flaeche();if(m===m0&&w===cv.width&&h===cv.height)return false;scene.setze(w,h,m,weich&&m0>=0);m0=m;root.classList.toggle('savnacht',m%3===2);return true}
function frame(n){raf=0;if(!scene||!has('savanne')||document.hidden){last=0;return}
 const g=!!document.querySelector('#app .table'),steht=still()||starr;
 if(g!==spiel){spiel=g;root.classList.toggle('savspiel',g);if(!g){tempo=0;ft=0}}
 // Am Tisch und bei „Akku sparen“ oder „Weniger Bewegung“: ein Bild, dann Ruhe
 if(g||steht){last=0;const neu=richten(false);scene.draw(steht&&!g?26:uhr,9);if(neu)merken();return}
 if(richten(true)){merkAb=n+1600;ft=0}
 const dt=last?Math.min(.05,(n-last)/1000):1/60;last=n;tempo=Math.min(1,tempo+dt/1.5);uhr+=dt*tempo;scene.draw(uhr,dt);if(merkAb&&n>merkAb){merkAb=0;merken()}
 raf=requestAnimationFrame(frame);
 // Sehr altes Gerät: lieber ein ruhiges Standbild als Ruckeln
 fc++;if(!ft){ft=n;fc=0}else if(n-ft>2000){const f=fc*1000/(n-ft);window.__savFps=Math.round(f);fc=0;ft=n;if(f<22&&!window.__savKeep){if(++lahm>1)starr=true}else lahm=0}}
const kick=()=>{if(!raf&&scene)raf=requestAnimationFrame(frame)};
function pruefen(){
 const an=wanted()&&!failed;
 if(an&&!scene&&versuche<4)return void starten();
 if(an!==has('savanne'))root.classList.toggle('savanne',an);
 kick()}
// Die App tauscht beim Wechsel zwischen Startseite und Tisch nur Inhalte aus, deshalb hier mitlesen
const blick=()=>{if(scene&&has('savanne')&&!!document.querySelector('#app .table')!==spiel)kick()};
async function starten(){
 if(building)return;building=true;versuche++;
 try{
  if(!cv){const c=cv=document.createElement('canvas');cv.id='sav';const land=document.getElementById('land');if(!poster.isConnected)land.after(poster);poster.after(cv);
   cv.addEventListener('webglcontextlost',e=>{e.preventDefault();scene=null;c.style.opacity=0;setTimeout(()=>{if(cv===c&&!scene){c.remove();cv=null;building=false;pruefen()}},2500)}) // Standbild bleibt, danach neuer Versuch
  }
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'default'});if(!gl)throw Error('kein WebGL 2');
  const c=cv,s=await build(gl);if(gl.isContextLost()||cv!==c)throw Error('Grafik verloren');scene=s;m0=-1;richten(false);scene.draw(uhr,9);merken();
 }catch(e){scene=null;if(!has('savanne'))failed=true;console.warn('Savanne:',e.message)}
 building=false;pruefen()}
export function initSavanne(){
 if(!document.getElementById('land'))return;
 new MutationObserver(pruefen).observe(root,{attributes:true,attributeFilter:['class']});
 new MutationObserver(blick).observe(document.getElementById('app'),{childList:true});
 addEventListener('resize',()=>{clearTimeout(tid);tid=setTimeout(kick,180)});document.addEventListener('visibilitychange',()=>{if(!document.hidden){versuche=Math.min(versuche,1);pruefen()}});reduced.addEventListener?.('change',kick);
 // Tippen neben die Knöpfe: eine Böe läuft durchs Gras
 addEventListener('pointerdown',e=>{if(raf&&scene&&!e.target.closest?.('button,input,a,label,#modal,.panel'))scene.boe(e.clientX/innerWidth,e.clientY/innerHeight,uhr)},{passive:true});
 window.lsSavRoar=()=>{if(raf&&scene)scene.boe(.7,.62,uhr)}; // Brüllen: Böe vom Löwenfelsen aus
 window.__sav=(t,m,w,h)=>{raf&&cancelAnimationFrame(raf);raf=-1;scene.setze(w||cv.width,h||cv.height,m,false);scene.draw(t,9);return cv}; // für Bilder in Tests
 window.lsSavSnap=()=>{if(!has('savanne'))return null;if(!scene)return poster.width>1?poster:null;scene.draw(uhr,9);return cv};
 pruefen()}
