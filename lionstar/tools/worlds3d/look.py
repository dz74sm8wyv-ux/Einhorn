import OpenEXR,numpy as np,sys
from PIL import Image,ImageFilter
def rd(f):
    d={}
    for p in OpenEXR.File(f).parts:
        for k,v in p.channels.items():d[k]=v.pixels
    rgb=next(v for k,v in d.items() if 'Combined' in k);z=next((v for k,v in d.items() if 'Depth' in k or k.endswith('.Z')),None)
    if z is not None and z.ndim==3:z=z[...,0]
    return np.asarray(rgb,'f4')[...,:3],(np.asarray(z,'f4') if z is not None else None)
def lin(h):h=h.lstrip('#');return np.array([((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4))],'f4')
def blur(a,s):
    H,W=a.shape[:2];q=max(1,int(s/3));b=[]
    for i in range(a.shape[2] if a.ndim==3 else 1):
        im=Image.fromarray(a[...,i] if a.ndim==3 else a,'F').resize((max(2,W//q),max(2,H//q)),Image.BOX).filter(ImageFilter.GaussianBlur(s/q)) if 0 else None
    import scipy.ndimage as nd
    x=a[:H//q*q,:W//q*q].reshape(H//q,q,W//q,q,-1).mean((1,3));x=nd.gaussian_filter(x,(s/q,s/q,0),mode='nearest');x=nd.zoom(x,(H/x.shape[0],W/x.shape[1],1),order=1);return x.reshape(a.shape)
def layers(n):
    """fogged, bloomed linear layers A,L,(H), depth 0..1"""
    A,z=rd(f'r/{n}_A.exr');L,_=rd(f'r/{n}_L.exr');H,W=z.shape;D={}
    yy=np.linspace(0,1,H,dtype='f4')[:,None];xx=np.linspace(-1,1,W,dtype='f4')[None];asp=H/W
    if n[0]=='B':
        k=.0045 if n=='Bhome' else .006;T=np.exp(-np.maximum(z-8,0)*k)[...,None];cy=.428 if n=='Bhome' else -.04
        r=np.hypot(xx,(yy-cy)*2*asp);g=np.exp(-r*2.3)[...,None]*lin('#e8a850')*.30+lin('#2a2470')*.75*np.exp(-r*.35)[...,None]
        A=A*T+g*(1-T);L=L*T
    else:
        sky=z>5e3;zz=np.where(sky,1e5,z);T=np.exp(-np.maximum(zz-30,0)*.0052)[...,None]
        hz=.545 if n=='Chome' else .0
        up=np.clip((hz-yy)/hz,0,1) if hz else np.zeros_like(yy);f=(np.exp(-up*3.2)[...,None]*lin('#7a2a9a')*.62+np.exp(-up*7)[...,None]*lin('#ff5a9a')*.20+lin('#0c0a26')*.8)*np.ones((H,W,1),'f4')
        if hz:
            R=np.random.default_rng(3);import scipy.ndimage as nd;c=sum(nd.zoom(R.random((3*2**o,2*2**o+1)),(H/(3*2**o),W/(2*2**o+1)),order=3)[:H,:W]*.55**o for o in range(6));c=(c-c.min())/np.ptp(c)
            f*=(.55+.95*np.clip((c-.35)*2.2,0,1)**1.3)[...,None]
            st=np.zeros((H,W),'f4');m=R.random((H,W))<.0005*(700/W);st[m]=R.random(m.sum())**3*3;st=nd.gaussian_filter(st,W/1100)*4;f+=(st*up**.6*sky)[...,None]
        A=np.where(sky[...,None],0,A)*T+f*(1-T);L=L*T
    def bl(x,s):
        w=W/354;return x+s*(.55*blur(x,2.2*w)+.40*blur(x,8*w)+.18*blur(x,24*w))
    D['A']=bl(A,.16 if n[0]=='B' else .3);D['L']=bl(L,.55)
    try:
        X,_=rd(f'r/{n}_H.exr');D['H']=bl(X,.45)
    except Exception:pass
    D['z']=z;return D
def tone(a,e=1.):
    a=np.maximum(a*e,0);m=a.max(2,keepdims=True)+1e-6;t=1-np.exp(-m*1.25);c=a/m*t;c=c*c*(1.9-.9*c)*.55+c*.45;c=c+(np.clip(m-1.6,0,4)/7)*(t-c);return (np.clip(c,0,1)**(1/2.2)*255+.5).astype('u1')
G={'A':1,'L':.8,'H':1.1}
if __name__=='__main__':
    ims=[]
    for n in sys.argv[1:]:
        d=layers(n);ims.append(tone(sum(d[g]*G[g] for g in 'ALH' if g in d)))
    Image.fromarray(np.concatenate(ims,1)).save('look.png')
