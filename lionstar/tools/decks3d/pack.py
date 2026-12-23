# (Atlas nur für die Werte 0-12, nur die werden groß gezeigt)
# Rohbilder -> Spielbilder: kleine Karte 320x480 (img/decks) und schlanker Atlas 960x1080 (img/holo): Karte | Figur je 480x720, darunter ihre Normalen in halber Höhe
import sys,os,re;from PIL import Image,ImageDraw,ImageFilter;import numpy as np
W=os.environ.get('DECKS_W',os.path.dirname(os.path.abspath(__file__))+'/');OUT=sys.argv[1].rstrip('/')+'/'
BL={'gold':.10,'crystal':.18,'marble':.10,'neon':.85,'savanna':.35}  # Leuchten je Deck
def glow(im,k,keep=None):
    n=im.width;a=np.asarray(im.convert('RGB'),'f4')/255;m=np.clip((a.max(2)-.62)/.38,0,1)*np.clip((a.max(2)-a.min(2))*2.2,.05,1);h=Image.fromarray((a*m[...,None]*255).astype('u1')).resize((n//4,im.height//4),Image.BOX)
    g=sum(np.asarray(h.filter(ImageFilter.GaussianBlur(n/4*b)).resize(im.size,Image.BICUBIC),'f4')*w for b,w in((.012,.6),(.035,.9),(.09,.9)))/255*k
    return np.clip(1-(1-a)*(1-np.clip(g,0,1)),0,1),g
def bl(x,r):return np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),'f4')/255
def rs(a,s):return np.asarray(Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize(s,Image.LANCZOS),'f4')/255
for f in sys.argv[2:]:
    d,v=f.split(':');p=W+'r/'+d+v;bg=Image.open(p+'_bg.png').convert('RGB');fg=Image.open(p+'_fg.png').convert('RGBA');w,h=bg.size;assert w==600,f
    whole=bg.convert('RGBA');whole.alpha_composite(fg);_,g=glow(whole.convert('RGB'),BL[d])
    B=np.asarray(bg,'f4')/255;B=1-(1-B)*(1-np.clip(g,0,1));F=np.asarray(fg,'f4')/255;Fc=1-(1-F[...,:3])*(1-np.clip(g*(.55 if d=='neon' else .3),0,1));al=F[...,3:]
    def fill(c):
        o=c*al;num,den=bl(o,4),bl(np.repeat(al,3,2),4);e=np.where(den>.02,num/np.maximum(den,.02),0);return np.where(al>.98,c,np.where(al>.02,np.clip(c*al+e*(1-al),0,1),e))
    Fc=fill(Fc);bn=np.asarray(Image.open(p+'_bn.png').convert('RGB'),'f4')/255;fn=np.asarray(Image.open(p+'_fn.png').convert('RGB'),'f4')/255;fn=np.where(al>.02,fill(fn),[.5,.5,0])
    A=np.ones((1080,960,4),'f4');A[:720,:480,:3]=rs(B,(480,720));A[:720,480:,:3]=rs(Fc,(480,720));A[:720,480:,3]=np.maximum(rs(np.repeat(al,3,2),(480,720))[...,0],1/255);A[720:,:480,:3]=rs(bn,(480,360));A[720:,480:,:3]=rs(fn,(480,360))
    for s in('decks/','holo/'):os.makedirs(OUT+s+d,exist_ok=True)
    if v.isdigit():Image.fromarray((A*255+.5).astype('u1'),'RGBA').save(OUT+f'holo/{d}/{v}.webp',quality=74,alpha_quality=80,method=6,exact=True)
    S=B*(1-al)+Fc*al;S=Image.fromarray((S*255+.5).astype('u1')).resize((320,480),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,50,2)).convert('RGBA');m=Image.new('L',(1280,1920),0);ImageDraw.Draw(m).rounded_rectangle((0,0,1279,1919),154,fill=255);S.putalpha(m.resize((320,480),Image.LANCZOS));S.save(OUT+f'decks/{d}/{v}.webp',quality=82,method=6)
    print(f,os.path.getsize(OUT+f'decks/{d}/{v}.webp')//1000)
