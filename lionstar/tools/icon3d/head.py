# Lion head sculpt: signed distance field -> mesh. x right, f forward, z up
import numpy as np
from skimage import measure
from scipy.ndimage import gaussian_filter
H=.0095
xs=np.arange(-.0095*2,1.0,H);fs=np.arange(-.75,1.25,H);zs=np.arange(-1.1,1.1,H)
X,F,Z=np.meshgrid(xs,fs,zs,indexing='ij');X=X.astype('f4');F=F.astype('f4');Z=Z.astype('f4')
def ell(c,r,rot=None):
    p=[X-c[0],F-c[1],Z-c[2]]
    if rot is not None:
        a,b,g=rot  # rotation in x-z plane (a), f-z plane (b), x-f plane (g)
        ca,sa=np.cos(a),np.sin(a);p=[ca*p[0]+sa*p[2],p[1],-sa*p[0]+ca*p[2]]
        cb,sb=np.cos(b),np.sin(b);p=[p[0],cb*p[1]+sb*p[2],-sb*p[1]+cb*p[2]]
        cg,sg=np.cos(g),np.sin(g);p=[cg*p[0]+sg*p[1],-sg*p[0]+cg*p[1],p[2]]
    q=np.sqrt((p[0]/r[0])**2+(p[1]/r[1])**2+(p[2]/r[2])**2);q2=np.sqrt((p[0]/r[0]**2)**2+(p[1]/r[1]**2)**2+(p[2]/r[2]**2)**2)+1e-6
    return q*(q-1)/q2
def cap(a,b,ra,rb,sx=1.):
    a,b=np.array(a,'f4'),np.array(b,'f4');d=b-a;L=(d**2).sum()
    t=np.clip(((X-a[0])*d[0]+(F-a[1])*d[1]+(Z-a[2])*d[2])/L,0,1)
    return np.sqrt(((X-a[0]-t*d[0])/sx)**2+(F-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
def U(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def S(a,b,k):h=np.clip(.5-.5*(a+b)/k,0,1);return a+(-b-a)*h+k*h*(1-h)

def smax(a,b,k):return -U(-a,-b,k)
E=(.262,.355,.120)
d=ell((0,.02,.20),(.555,.56,.53))
d=U(d,ell((.29,.12,-.16),(.27,.40,.40)),.12)
d=U(d,cap((.31,.42,-.03),(.46,.18,-.14),.10,.13),.10)        # cheekbone
d=U(d,cap((.10,.60,-.20),(.36,.28,-.42),.15,.13),.10)        # jaw flank
# nose bridge: tapered wedge with a flat top plane, widening to the nose
t=np.clip((.42-Z)/.60,0,1)
br=smax(np.abs(X)-(.122+.062*t),F-(.585+.330*t**1.15),.045); br=smax(br,-Z-.20,.06);br=smax(br,F-(.76-.66*Z),.10);br=smax(br,Z-.50,.16); br=smax(br,-(F-.2),.05)
d=U(d,br,.045)
d=S(d,ell((.27,.62,.115),(.165,.17,.105),(.42,0,0)),.05)       # orbit
d=U(d,ell(E,(.150,.150,.135)),.030)                          # lids
# brow: heavy plane falling to the inside
d=U(d,cap((.085,.615,.180),(.37,.455,.345),.064,.066),.045);d=U(d,cap((.36,.435,.330),(.47,.18,.34),.060,.045),.12)
d=U(d,cap((.08,.46,.38),(.32,.26,.50),.10,.10),.20)
# almond opening
a=.50;ex=(X-E[0])*np.cos(a)+(Z-E[2])*np.sin(a);ez=-(X-E[0])*np.sin(a)+(Z-E[2])*np.cos(a)
al=np.maximum(np.sqrt(ex**2+(ez+.166)**2)-.194,np.sqrt(ex**2+(ez-.128)**2)-.186);al=np.maximum(al,-(F-.36))
d=S(d,al,.012)
# muzzle: two pads that run into the flanks
d=U(d,ell((.150,.66,-.320),(.215,.270,.160),(0,0,.25)),.06)
d=U(d,cap((.16,.70,-.33),(.34,.40,-.38),.14,.13),.07)
d=U(d,ell((0,.36,-.50),(.36,.36,.19)),.07);d=U(d,ell((0,.60,-.575),(.170,.205,.120)),.06)              # chin
d=U(d,cap((0,.46,-.60),(0,.40,-.74),.14,.06),.09)
d=S(d,cap((0,.66,.36),(0,.46,.74),.020,.02),.09)              # forehead
d=S(d,cap((0,1.0,-.29),(0,.95,-.42),.014,.014),.025)          # philtrum
for a_,b_ in (((0,.955,-.420),(.12,.885,-.478)),((.12,.885,-.478),(.25,.73,-.510)),((.25,.73,-.510),(.34,.60,-.560))): d=S(d,cap(a_,b_,.020,.022),.022)
d=S(d,cap((.185,.70,-.02),(.215,.84,-.17),.010,.022),.05)
ear=ell((.50,.10,.58),(.175,.085,.190),(-.5,0,0)); ear=S(ear,ell((.505,.19,.57),(.112,.085,.128),(-.5,0,0)),.03); d=U(d,ear,.05)
def mesh(d,sig=.8):
    d=gaussian_filter(d,sig)
    v,f,_,_=measure.marching_cubes(d,0);v=v*H+[xs[0],fs[0],zs[0]]
    return v,f
def mirror(d):
    # field is sampled from x=-2H; build the full symmetric field
    return np.concatenate([d[:2:-1],d[2:]],0)
def export(name,d,sig=.8):
    full=mirror(d);full=gaussian_filter(full,sig);v,f,_,_=measure.marching_cubes(full,0)
    v=v*H;v[:,0]-=(d.shape[0]-3)*H;v+=[0,fs[0],zs[0]]
    np.savez(name,v=np.stack([v[:,0],-v[:,1],v[:,2]],1).astype('f4'),f=f);print(name,len(v),np.ptp(v,0))
export('head.npz',d)
# nose leather
n=cap((0,.925,-.125),(.150,.865,-.110),.058,.052); n=U(n,cap((.075,.93,-.165),(0,.950,-.285),.062,.028),.04)
n=S(n,ell((.112,.955,-.172),(.042,.07,.024),(.5,0,0)),.012);n=S(n,cap((0,1.01,-.15),(0,1.0,-.30),.008,.010),.02)
export('nose.npz',n,.6)
