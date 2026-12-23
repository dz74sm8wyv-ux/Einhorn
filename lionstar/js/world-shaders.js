// Shader der Themen B und C (WebGL 1). Erklärung des Aufbaus: world.js.
const COMMON = `precision highp float;uniform float uT,uAsp,uPA,uCity,uHome,uDay,uBurst,uRoar,uFade,uPx;uniform vec4 uMap;uniform vec2 uTilt,uAnchor;uniform vec3 uEye;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
vec3 tone(vec3 c){float m=max(c.r,max(c.g,c.b))+1e-5;float t=1.-exp(-m*1.25);vec3 k=c/m*t;k=mix(k,k*k*(1.9-.9*k),.55);k=mix(k,vec3(t),clamp(m-1.6,0.,4.)/7.);return pow(clamp(k,0.,1.),vec3(.4545));}
`;
const PROJ = `attribute vec3 p;attribute vec2 q;uniform mat4 uP;
vec4 toScreen(vec4 c){vec2 u=vec2(c.x/c.w*.5+.5,.5-c.y/c.w*.5);float z=log(1.+max(c.w,0.))/6.2;u-=uTilt*(.5-z)*.018;vec2 s=(u-uMap.xy)/uMap.zw;return vec4((s.x*2.-1.)*c.w,(1.-s.y*2.)*c.w,c.z,c.w);}
`;
export const VS_PLATE = `attribute vec2 p;varying vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
export const FS_PLATE = COMMON + `varying vec2 s;uniform sampler2D uA,uL,uR,uZ;uniform mat3 uI;uniform vec4 uPulse[4];
vec3 de(vec3 e){e*=e;return e/(1.004-e);}
float dots(vec2 q,float n,vec2 vel,float size,float dens){q=vec2(q.x,q.y*uAsp)*n+vel*uT;vec2 i=floor(q),f=fract(q)-.5;float a=h1(i+9.),b=h1(i+a);vec2 o=(vec2(a,b)-.5)*.7;return step(1.-dens,b)*(.5+.5*sin(uT*(1.2+a*2.5)+a*40.))*smoothstep(size,0.,length(f-o));}
float beam(vec2 q,vec2 o,float a,float w){vec2 d=q-o,k=vec2(sin(a),-cos(a));float t=dot(d,k),x=abs(d.x*k.y-d.y*k.x);return t>0.?smoothstep(w*(t+.05),0.,x)*exp(-t*1.3):0.;}
float ringL(float r,float R,float w){return smoothstep(w,0.,abs(r-R));}
void main(){
 vec2 u=uMap.xy+s*uMap.zw;float z0=texture2D(uZ,u).r;vec2 v=u+uTilt*(.5-z0)*.018;
 float zz=texture2D(uZ,v).r,dist=exp(zz*6.2)-1.;bool B=uCity<.5,home=uHome>.5;
 vec2 tq=vec2(9.);if(!home){vec3 h=uI*vec3(v,1.);tq=h.xy/h.z;}float tr=length(tq);
 vec3 a=de(texture2D(uA,v).rgb),l=de(texture2D(uL,v).rgb),g=de(texture2D(uR,v).rgb),c;float lum=max(a.r,max(a.g,a.b));
 vec2 q=vec2(v.x-uAnchor.x,(v.y-uAnchor.y)*uPA);
 // Lichtwellen aus dem Spiel und beim Brüllen
 float wave=0.;for(int i=0;i<4;i++){vec4 p=uPulse[i];if(p.z<2.6){vec2 d=(v-p.xy)*vec2(1.,uPA*(home?1.:1.35));float rr=length(d)-p.z*.62;wave+=p.w*exp(-rr*rr*900.)*exp(-p.z*1.5)*smoothstep(0.,.06,p.z);}}
 if(B){
  float f1=.90+.07*sin(uT*7.3+v.x*9.)+.05*sin(uT*13.1)+uBurst*1.1;
  float pu=pow(fract(dist*.030-uT*.16),9.)*2.8+.60+wave*7.+uBurst*1.5;
  c=a+l*pu+g*f1;
  if(home){ // Lichtbahn gleitet über Säulen und Statuen, Strahlen fallen von oben durch den Dunst
   float sw=(v.x+v.y*.35)-(-.5+mod(uT*.17,2.6));c+=a*vec3(1.2,1.,.75)*exp(-sw*sw*70.)*1.3*(1.-uDay*.75)*smoothstep(.02,.5,lum);
   vec2 o=vec2(q.x,q.y+.62);float an=atan(o.x,o.y);float ry=ns(vec2(an*15.+uT*.10,uT*.13))*ns(vec2(an*31.-uT*.17,3.));c+=vec3(1.,.70,.36)*(1.-uDay*.4)*ry*exp(-length(o)*1.9)*.26*smoothstep(.35,.62,zz);
   float mist=ns(vec2(v.x*3.2-uT*.10,v.y*8.+uT*.03))*ns(vec2(v.x*7.+uT*.13,v.y*15.));c+=mix(vec3(.34,.27,.62),vec3(.5,.45,.36),uDay)*mist*smoothstep(uAnchor.y+.12,uAnchor.y+.34,v.y)*smoothstep(uAnchor.y+.62,uAnchor.y+.36,v.y)*.16*smoothstep(.35,.55,zz);
  }else if(tr<4.24&&dist<40.){ // gravierte Kreise: drehen sich gegenläufig, Licht läuft in den Rillen um
   float an=atan(tq.y,tq.x),w=.020;vec3 au=vec3(1.,.66,.27);float k=0.;
   float a1=an+uT*.05,a2=an-uT*.035;float t60=abs(fract(a1*30./3.14159)-.5);
   k+=ringL(tr,3.92,w)*(.35+1.6*pow(.5+.5*cos(an-uT*.7),14.));k+=ringL(tr,3.60,w*.8)*.4;
   k+=smoothstep(.10,.03,.5-t60)*step(3.64,tr)*step(tr,3.88)*(mod(floor(a1*30./3.14159+.5),5.)<.5?1.:.45)*.7;
   float sg=6.28318/8.,aa=mod(a2+sg*.5,sg)-sg*.5;vec2 st=tr*vec2(cos(aa),abs(sin(aa)));vec2 A=vec2(3.5,0.),C=1.75*vec2(cos(sg*.5),sin(sg*.5));vec2 ab=C-A;float h=clamp(dot(st-A,ab)/dot(ab,ab),0.,1.);float sd=length(st-A-ab*h);
   k+=smoothstep(.030,.004,sd)*(.42+1.5*pow(.5+.5*cos(an+uT*.55),10.));k+=smoothstep(.02,.004,st.y)*step(1.0,tr)*step(tr,3.5)*.22;
   k+=ringL(tr,1.62,w)*(.4+1.2*pow(.5+.5*cos(an*3.+uT*.9),8.))+ringL(tr,1.48,w*.7)*.3;
   float a8=mod(a1*2.+.3927,.7854)-.3927;k+=smoothstep(.055,.02,length(tr*.5*vec2(cos(a8),sin(a8))*vec2(1.,1.)-vec2(.775,0.)))*.5;
   c=mix(c,mix(c,vec3(.60,.32,.07),clamp(k,0.,1.)),uDay*smoothstep(4.24,4.05,tr));c+=au*k*(1.-uDay*.75)*(.50+wave*9.+uBurst*2.)*smoothstep(4.24,4.05,tr);c+=au*wave*.55;
  }
  float d=dots(v*vec2(1.,uPA/uAsp),7.,vec2(.05,.30),.05,.34)+dots(v*vec2(1.,uPA/uAsp),4.,vec2(-.04,.18),.035,.42)*1.3+dots(v*vec2(1.,uPA/uAsp)+.3,13.,vec2(.03,.42),.08,.22)*.6;c+=vec3(1.,.70,.32)*d*(home?.8:.40)*(1.+uBurst*2.);
 }else{
  float side=l.r>l.b?-1.:1.,f=fract(-dist*.045*side+uT*.8),da=smoothstep(0.,.55,f)*smoothstep(1.,.82,f);
  // Leuchtreklamen: jede Fläche hat ihren eigenen Takt, einzelne flackern
  float hb=ns(v*vec2(9.,9.*uPA)+zz*40.),fk=1.-.45*smoothstep(.62,.80,hb)*smoothstep(.62,.70,ns(vec2(uT*8.,floor(uT*.5))))+.20*sin(uT*1.1+hb*30.);
  c=a+l*(fk*(.40+1.0*da)+wave*5.+uBurst*1.6)+g*(1.05+.16*sin(uT*2.1)+.10*sin(uT*17.)*step(.9,h1(vec2(floor(uT*6.),1.)))+uBurst*1.6);
  // Fenster gehen an und aus
  vec2 w=floor(v*vec2(120.,120.*uPA));float tw=h1(w+floor(uT*.6+h1(w)*7.));c-=a*.55*(1.-uDay)*step(.93,tw)*step(zz,.95)*smoothstep(.25,.6,lum)*smoothstep(.10,.01,max(l.r,l.b));
  if(home){float sky=smoothstep(.985,.999,zz);vec2 k=vec2(v.x-.5,v.y*uPA);float yy=(uAnchor.y+.30)*uPA;
   float b=beam(k,vec2(-.34,yy),.30*sin(uT*.32)-.12,.055)+beam(k,vec2(.38,yy),.30*sin(uT*.27+2.)+.10,.055)+beam(k,vec2(.05,yy),.5*sin(uT*.19+4.),.03)*.6;c+=mix(vec3(.75,.2,.7),vec3(.15,.55,.95),v.x)*b*.30*sky*(1.-uDay);
   float cl=ns(vec2(v.x*2.6+uT*.030,v.y*7.))*ns(vec2(v.x*6.-uT*.045,v.y*13.+4.));c+=mix(vec3(.65,.14,.55),vec3(.12,.30,.75),v.x)*cl*.34*(1.-uDay*.7)*smoothstep(.60,.95,zz)*smoothstep(0.,uAnchor.y+.2,v.y);
  }else if(tr<5.1&&dist<60.){ // Sechseck-Platten: Lichtwellen laufen hindurch, einzelne Platten leuchten auf
   float R=.34;vec2 p=tq/R;vec2 hx=vec2(2./3.*p.x,-1./3.*p.x+.57735*p.y);vec3 cb=vec3(hx.x,-hx.x-hx.y,hx.y),r=floor(cb+.5),e=abs(r-cb);if(e.x>e.y&&e.x>e.z)r.x=-r.y-r.z;else if(e.y<=e.z)r.z=-r.x-r.y;vec2 id=r.xz;
   vec2 ce=R*vec2(1.5*id.x,1.7320508*(id.y+id.x*.5));vec2 o=abs(tq-ce)/R;float ed=max(o.y*1.1547,o.x+o.y*.57735);ed=max(o.y/.8660,(o.x*.8660+o.y*.5)/.8660);
   float rc=length(ce),hh=h1(id+.5),wv=pow(.5+.5*sin(rc*1.7-uT*1.5),9.),bk=pow(.5+.5*sin(uT*(.5+hh)+hh*50.),34.);vec3 col=mix(vec3(1.,.15,.62),vec3(.10,.75,1.),smoothstep(-3.5,3.5,ce.x+sin(uT*.4)*2.));
   float edge=smoothstep(.80,.93,ed)*smoothstep(1.02,.95,ed),in_=smoothstep(.93,.2,ed);
   float an=atan(tq.y,tq.x);c+=col*(edge*(.10+.70*wv+1.1*bk+wave*9.+uBurst)+in_*(.05*wv+.32*bk+wave*2.6+uBurst*.3))*smoothstep(5.1,4.7,tr);
   c+=col*ringL(tr,4.55,.03)*(.2+2.2*pow(.5+.5*cos(an-uT*1.1),20.)+2.2*pow(.5+.5*cos(an+3.14-uT*1.1),20.));
  }
  // feiner Regen
  vec2 rq=vec2(v.x*46.+v.y*3.,v.y*uPA*2.1-uT*1.9);float rc=floor(rq.x),rf=fract(rq.y+h1(vec2(rc,3.))*7.);c+=vec3(.45,.60,1.)*smoothstep(.45,.5,.5-abs(fract(rq.x)-.5))*smoothstep(.0,.10,rf)*smoothstep(.13,.10,rf)*step(.55,h1(vec2(rc,floor(rq.y+h1(vec2(rc,3.))*7.))))*(home?.16:.09)*(1.-uDay);
  c+=mix(vec3(1.,.3,.7),vec3(.2,.8,1.),v.x)*dots(v*vec2(1.,uPA/uAsp),9.,vec2(0.,.35),.045,.22)*.5;
 }
 gl_FragColor=vec4(tone(c)*uFade+(h1(s*917.+fract(uT))-.5)/255.,1.);}`;

// ---------- Löwe: Relief-Modell, B aus Gold, C als Hologramm ----------
export const VS_LION = COMMON + PROJ + `uniform vec2 uRot;uniform vec4 uC;varying vec2 t;varying vec3 o,wp;
void main(){t=q;o=p;vec3 a=p;float cy=cos(uRot.x),sy=sin(uRot.x),cp=cos(uRot.y),sp=sin(uRot.y);a.yz=vec2(cp*a.y-sp*a.z,sp*a.y+cp*a.z);a.xz=vec2(cy*a.x+sy*a.z,-sy*a.x+cy*a.z);wp=vec3(uC.x+a.x*uC.w,uC.y-a.z*uC.w,uC.z+a.y*uC.w);gl_Position=toScreen(uP*vec4(wp,1.));}`;
export const FS_LION = COMMON + `uniform sampler2D uN;uniform vec2 uRot;uniform float uIn;uniform vec4 uC;varying vec2 t;varying vec3 o,wp;
float lo(vec3 r,vec3 d,float p){return pow(max(dot(r,normalize(d)),0.),p);}
vec3 env(vec3 r){ // dunkle Halle: große weiche Lampe links oben, helle Kante davon, kühle Kante rechts, Feuer von unten
 vec3 c=vec3(.030,.026,.040)+vec3(.05,.045,.07)*smoothstep(-.2,.9,r.y);
 c+=vec3(1.,.93,.80)*(lo(r,vec3(-.55,.62,.62),3.5)*.62+lo(r,vec3(-.50,.66,.60),22.)*1.5+lo(r,vec3(-.62,.42,.70),90.)*1.6);
 c+=vec3(1.,.95,.86)*(lo(r,vec3(.45,.55,.72),9.)*.34+lo(r,vec3(.40,.50,.78),70.)*.9);
 c+=vec3(.55,.55,1.)*lo(r,vec3(.90,.25,.05),6.)*.55;
 c+=vec3(1.,.55,.22)*(lo(r,vec3(.70,-.60,.35),5.)*(.42+.08*sin(uT*8.))+lo(r,vec3(-.75,-.60,.30),6.)*.30);
 c+=vec3(1.,.80,.50)*lo(r,vec3(0.,.1,-1.),3.)*.8;return c;}
void main(){vec4 m=texture2D(uN,t);if(m.a<.35)discard;vec2 n2=(m.rg*255.-128.)/127.;vec3 n=normalize(vec3(n2*1.08,sqrt(max(.06,1.-dot(n2,n2)))));
 float cy=cos(uRot.x),sy=sin(uRot.x),cp=cos(uRot.y),sp=sin(uRot.y);n.yz=vec2(cp*n.y-sp*n.z,sp*n.y+cp*n.z);n.xz=vec2(cy*n.x+sy*n.z,-sy*n.x+cy*n.z);
 vec3 V=normalize(vec3(uEye.x-wp.x,uEye.z-wp.z,wp.y-uEye.y));float fr=pow(1.-max(dot(n,V),0.),3.),cav=m.b;vec3 c;float al=smoothstep(.35,.75,m.a);
 vec2 e1=(t-vec2(.410,.352))*vec2(.777,1.),e2=(t-vec2(.662,.349))*vec2(.777,1.);float ey=exp(-dot(e1,e1)*5200.)+exp(-dot(e2,e2)*5200.),eg=exp(-dot(e1,e1)*420.)+exp(-dot(e2,e2)*420.);
 if(uCity<.5){vec3 r=reflect(-V,n);r.xy+=(ns(t*160.)-.5)*.05;vec3 al2=mix(vec3(.74,.47,.17),vec3(1.,.79,.42),smoothstep(.40,.62,cav));al2=mix(al2,vec3(1.,.92,.75),fr*.6);
  float ao=smoothstep(.20,.58,cav);c=(env(normalize(r))*.8+env(n)*.45+uDay*(vec3(.10,.09,.07)+.24*smoothstep(-.3,.9,n.y)+.45*pow(max(r.y,0.),4.)))*al2*mix(.05,1.9,ao)*mix(vec3(1.08,1.,.80),vec3(1.10,1.02,.62),uDay);
  float sw=(o.x+o.y*.45)-(-.8+mod(uT*.32,2.6));c+=al2*exp(-sw*sw*190.)*1.3*ao*max(n.z,0.);
  c+=vec3(1.,.55,.15)*(ey*(1.3+5.*uBurst)+eg*(.10+1.6*uBurst));c*=1.12+uBurst*.5;float ap=smoothstep(0.,1.1,uIn);gl_FragColor=vec4(tone(c),al*ap);
 }else{ // Hologramm: Rasterzeilen, Kanten leuchten, Drahtgitter wandert durch, gelegentlich Bildstörung
  float gx=gl_FragCoord.y,sc=.62+.38*sin(gx*1.25+uT*5.);float key=max(dot(n,normalize(vec3(-.5,.55,.6))),0.),rim=max(dot(n,normalize(vec3(.8,.1,.15))),0.),ao=smoothstep(.22,.62,cav);
  vec3 A=mix(vec3(.10,.62,1.),vec3(1.,.16,.66),smoothstep(-.32,.32,o.x+.10*sin(uT*.6)+o.y*.3));
  float ed=pow(1.-max(dot(n,V),0.),1.6);c=A*(.02+key*key*key*.55*ao+ed*1.25*ao+rim*rim*.55*ao)+mix(A,vec3(.8,1.,1.),.7)*(pow(key,14.)*ao*1.1+pow(ed,3.)*.8);c+=A*smoothstep(.54,.86,cav)*1.5;
  float sw=pow(.5+.5*sin(o.y*5.+uT*1.3),26.);vec2 gq=abs(fract(vec2(o.x,o.y)*34.)-.5);float wi=smoothstep(.40,.48,max(gq.x,gq.y));c+=mix(A,vec3(.6,1.,1.),.5)*wi*sw*1.3;c+=A*sw*.45;
  float gt=step(.90,h1(vec2(floor(uT*5.),2.))),rw=h1(vec2(floor(o.y*30.),floor(uT*16.)));c*=1.-gt*step(.72,rw)*.75;c+=vec3(.2,1.,1.)*gt*step(.96,rw)*.22;
  c+=vec3(.6,1.,1.)*(ey*(1.8+4.*uBurst)+eg*(.12+1.2*uBurst));
  float b=o.y+.5,k=clamp(uIn*.85,0.,1.4)-.1,ma=smoothstep(k,k-.05,b);c=c*ma+vec3(.5,1.,1.)*exp(-pow((b-k)*34.,2.))*step(k,1.05)*1.3; // baut sich von unten auf
  c*=sc*(.94+.06*sin(uT*21.))*(1.12+uBurst);float ft=smoothstep(-.52,-.30,o.y);vec3 k3=tone(c*1.7);gl_FragColor=vec4(k3*k3*(1.7-.7*k3)*al*ft,al*ft*ma*.72);
 }}`;

// ---------- Lichtobjekte ----------
export const VS_SPR = COMMON + PROJ + `attribute vec3 c;attribute vec2 k;varying vec2 t,kk;varying vec3 cc;varying float w;void main(){t=q;kk=k;cc=c;vec4 r=uP*vec4(p,1.);w=r.w;gl_Position=toScreen(r);}`;
export const FS_SPR = COMMON + `uniform sampler2D uH,uZ;uniform vec2 uRes;varying vec2 t,kk;varying vec3 cc;varying float w;
float seg(float a,float n,float d){return step(d,fract(a*n/6.28318));}
void main(){vec2 s=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes,u=uMap.xy+s*uMap.zw;float z=texture2D(uZ,u+uTilt*(.5-log(1.+w)/6.2)*.018).r,d=exp(z*6.2)-1.;float vis=smoothstep(w*.93,w*.985,d);if(z>.99)vis=1.;if(vis<=0.)discard;
 vec2 p=t*2.-1.;float r=length(p),k=kk.x;vec3 c=vec3(0.);
 if(k<1.5){ // Lichtring hinter dem Löwen
  float a=atan(p.y,p.x),R=.60,x=r-R;float fl=.93+.05*sin(uT*2.3)+.03*sin(uT*7.1)+uBurst*.9;
  c+=vec3(1.,.88,.66)*smoothstep(.013,.006,abs(x))*2.3*fl;c+=cc*(1.-uDay*.75)*(exp(-abs(x)*22.)*.50+exp(-abs(x)*7.)*.15)*fl*smoothstep(1.,.80,r);
  c+=cc*smoothstep(.006,.002,abs(r-.70))*seg(a+uT*.14,9.,.34)*seg(a-uT*.05,2.,.18)*1.5;c+=cc*smoothstep(.013,.009,abs(r-.735))*seg(a-uT*.10,72.,.62)*.75*smoothstep(-.3,.5,sin(a*2.+uT*.3));
  c+=cc*smoothstep(.004,.001,abs(r-.52))*seg(a-uT*.20,5.,.5)*1.2;float hd=pow(.5+.5*cos(a-uT*.9),60.)+pow(.5+.5*cos(a+uT*.62+2.),90.);c+=vec3(1.,.95,.85)*exp(-x*x*2600.)*hd*4.;
  float ry=ns(vec2(a*7.+uT*.12,uT*.2))*ns(vec2(a*17.-uT*.2,1.));c+=cc*(1.-uDay*.7)*ry*exp(-abs(x)*5.)*smoothstep(1.,.7,r)*.40*(1.+uBurst*2.);
  float br=uRoar*.55;c+=cc*exp(-pow((r-.25-br)*22.,2.))*exp(-uRoar*1.9)*2.2;
 }else if(k<2.5){float g=exp(-r*r*18.)*2.4+exp(-r*4.)*.5;c=mix(cc,vec3(1.),exp(-r*r*40.)*.7)*g*kk.y*smoothstep(1.,.7,r);}
 else if(k<3.5){ // Flamme
  vec2 q=vec2(p.x,t.y);float y=1.-q.y;y=1.-t.y;q=vec2(p.x,y);float n=ns(vec2(q.x*2.6+kk.y,q.y*3.2-uT*2.7))*.6+ns(vec2(q.x*6.-kk.y,q.y*7.-uT*4.6))*.4;float wd=.62*pow(1.-q.y,.75)*smoothstep(-.05,.18,q.y);float x=abs(q.x+(n-.5)*.85*q.y);
  float f=smoothstep(wd,wd*.10,x+n*.25*q.y)*smoothstep(1.,.45,q.y+n*.42);c=mix(vec3(1.,.20,.03),vec3(1.,.66,.20),f)*f*1.6+vec3(1.,.9,.6)*pow(f,5.)*1.6;}
 else if(k<4.5){c=cc*exp(-r*r*5.)*kk.y*smoothstep(1.,.6,r);}
 else if(k<5.5){ // schwebendes Hologramm aus dem Bilderbogen
  float gt=step(.93,h1(vec2(floor(uT*5.+kk.y),7.)));vec2 q=t;q.x+=gt*(h1(vec2(floor(q.y*22.),floor(uT*15.)))-.5)*.16;if(q.x<0.||q.x>1.)discard;vec2 cell=vec2(mod(kk.y,4.),floor(kk.y/4.+.01));vec2 uv=(cell+clamp(q,.004,.996))/vec2(4.,2.);
  float i=texture2D(uH,uv).r,ab=texture2D(uH,(cell+clamp(q+vec2(.012,0.),.004,.996))/vec2(4.,2.)).r;float sc=.62+.38*sin(t.y*150.+uT*6.),sw=pow(.5+.5*sin(t.y*5.+uT*1.7),12.);c=(cc*i*1.5+cc.zxy*ab*.35+vec3(i*i*i)*.7)*sc*(1.+sw*.9)*(.93+.07*sin(uT*19.+kk.y));}
 else if(k<6.5){float y=1.-t.y,x=abs(p.x)/mix(.16,1.,y);float st=.65+.35*sin(p.x/mix(.16,1.,y)*22.+uT*1.4);c=cc*smoothstep(1.,.2,x)*pow(1.-y,1.5)*st*.38;}
 else if(k<7.5){float y=kk.y>0.?1.-t.y:t.y;float x=abs(p.x);c=cc*(smoothstep(.55,.1,abs(x-.5))*exp(-pow((y-.90)*13.,2.))*4.2+smoothstep(1.,.2,x)*pow(y,2.2)*.42*step(y,.93));}
 else if(k<8.5){c=cc*pow(t.x,3.)*exp(-p.y*p.y*9.)*.8;}
 else{float a=atan(p.y,p.x)+uT*kk.y;c=cc*(smoothstep(.030,.010,abs(r-.93))*1.7*seg(a,6.,.22)+smoothstep(.06,.02,abs(r-.82))*seg(a*-1.,60.,.6)*.7+exp(-abs(r-.93)*14.)*.32*smoothstep(1.,.97,r));}
 gl_FragColor=vec4((1.-exp(-c*1.1))*vis*uFade,1.);}`;
