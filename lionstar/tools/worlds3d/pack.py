# Rohbilder -> Lichtebenen fuer js/world.js:  python pack.py Bhomep ...
from look import *;import os,sys,json,scipy.ndimage as nd
D='../../img/worlds/'
def go(n):
    A,z=rd(f'r/{n}_A.exr');L,_=rd(f'r/{n}_L.exr');Q,_=rd(f'r/{n}_R.exr');H,W=z.shape;M=json.load(open(f'r/{n}.json'));home='home' in n;ax,ay=M['a'];asp=H/W;P=n[-1]=='p';day=n[1]=='d'
    yy=np.linspace(0,1,H,dtype='f4')[:,None];xx=np.linspace(0,1,W,dtype='f4')[None];ref=W if P else W*.42
    if n[0]=='B':
        T=np.exp(-np.maximum(z-8,0)*.005)[...,None];r=np.hypot(xx-ax,(yy-(ay if home else -.1))*asp)*(1 if P else 2.2)
        f=np.exp(-r*4.2)[...,None]*lin('#e8a850')*.16+lin('#2a2470')*.55*np.exp(-r*.7)[...,None]
        if day:f=lin('#fff8ea')*(.62+.35*np.exp(-r*2.2))[...,None];L=L*.42*lin('#fff0d0')/lin('#ffc878');Q=Q*.16
        A=A*T+f*(1-T)*1.;L=L*T;Q=Q*T
    else:
        sky=z>5e3;zz=np.where(sky,1e5,z);T=np.exp(-np.maximum(zz-34,0)*.0050)[...,None];hz=.47 if home else 0.
        if home:
            up=np.clip((hz-yy)/hz,0,1);f=(np.exp(-up*3.0)[...,None]*lin('#7a2a9a')*.60+np.exp(-up*7)[...,None]*lin('#ff5a9a')*.22+lin('#0d0b2a')*.85)*np.ones((H,W,1),'f4')
            G=np.random.default_rng(3);c=sum(nd.zoom(G.random((3*2**o,max(2,int(3*2**o/asp))+1)),(H/(3*2**o),W/(max(2,int(3*2**o/asp))+1)),order=3)[:H,:W]*.55**o for o in range(6));c=(c-c.min())/np.ptp(c)
            f=f*(.50+1.05*np.clip((c-.35)*2.2,0,1)**1.3)[...,None]+lin('#2a60c0')*(np.clip((1-c-.45)*2,0,1)**2*.10*up[...])[...,None]
            st=np.zeros((H,W),'f4');m=G.random((H,W))<.0006*(700/ref);st[m]=G.random(m.sum())**3*3;st=nd.gaussian_filter(st,ref/1000)*4;f=f+(st*up**.6*sky)[...,None]
            # riesiger Mond hinter der Skyline
            R0=.30*ref/W;cx,cy=(.80,.155) if P else (.80,.20);d=np.hypot(xx-cx,(yy-cy)*asp)/(R0*.42);G2=np.clip((1-d)*ref*.02,0,1);tex=.55+.45*c;f=f*(1-G2[...,None])+(lin('#c9a0ff')*.55*tex[...,None]*np.clip(.35+.9*(1-((xx-cx)*.8+(yy-cy)*asp)/(R0*.42)*.5-.3),0,1.2)[...,None])*G2[...,None]+lin('#8a4ae0')*(np.exp(-np.maximum(d-1,0)*2.2)*.16*(1-G2))[...,None]
        else:f=lin('#4a1a70')*.55*np.ones((H,W,1),'f4')
        if day: # Morgenhimmel: Blau oben, Pfirsich am Horizont, Sonne, helle Wolken
            up=np.clip((hz-yy)/max(hz,.01),0,1) if home else 0*yy;f=((lin('#ffb98f')*np.exp(-up*2.6)[...,None]+lin('#ff9fc0')*(.45*np.exp(-(up-.35)**2*14))[...,None]+lin('#6fb2ff')*np.clip(up*1.15,0,1)[...,None])*np.ones((H,W,1),'f4'))*.95
            if home:
                f=f+(np.clip((c-.45)*2.4,0,1)**1.2)[...,None]*np.array([.75,.62,.60])*(.35+.65*up[...])[...,None];d=np.hypot(xx-cx,(yy-cy*1.35)*asp)/(R0*.30);f=f+lin('#fff0cc')*(2.6*np.clip((1-d)*ref*.02,0,1)+.75*np.exp(-np.maximum(d-1,0)*.9))[...,None]
            L=L*.8;Q=Q*.35
        A=np.where(sky[...,None],0,A)*T+f*(1-T);L=L*T;Q=Q*T
    def bl(x,s):w=ref/354;return x+s*(.55*blur(x,2.2*w)+.40*blur(x,8*w)+.18*blur(x,24*w))
    A=bl(A,(.05 if day else .16) if n[0]=='B' else .06 if day else .3);L=bl(L,.55);Q=bl(Q,.30);sz=0;G=np.random.default_rng(1)
    for g,x in(('a',A),('l',L),('r',Q)):
        x=np.maximum(x,0);e=np.sqrt(x/(1+x));im=Image.fromarray((np.clip(e+(G.random(e.shape)-.5)/255,0,1)*255+.5).astype('u1'))
        if g=='r':im=im.resize((W//2,H//2),Image.BOX)
        im.save(D+f'{n.lower()}-{g}.webp',quality=84,method=6);sz+=os.path.getsize(D+f'{n.lower()}-{g}.webp')
    e=np.clip(np.log1p(np.minimum(z,490))/6.2,0,1);e[z>5e3]=1;Image.fromarray((e*255+.5).astype('u1')).resize((W//2,H//2),Image.NEAREST).convert('RGB').save(D+f'{n.lower()}-z.webp',lossless=True,method=6);sz+=os.path.getsize(D+f'{n.lower()}-z.webp')
    p=Image.fromarray(tone(A+L*.8+Q*.9));p.thumbnail((620,620));p.save(D+f'{n.lower()}.webp',quality=72,method=6);print(n,sz//1000,'KB')
    M['s']=[W,H];return M
O={}
for n in sys.argv[1:]:O[n.lower()]=go(n)
import glob
p='../../js/world-data.js';old={}
if os.path.exists(p):old=json.loads(open(p).read().split('= ',1)[1].rstrip(';\n'))
old.update(O);open(p,'w').write('// Kameradaten der gerenderten Szenen (tools/worlds3d/pack.py): a Ankerpunkt, P Kamera, I Tischebene, F Feuer/Hologramme, s Bildgröße\nexport const SCENES = '+json.dumps(old,separators=(',',':'))+';\n')
