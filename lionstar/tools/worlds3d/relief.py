# Loewe als echtes 3D-Relief: Hoehe aus den Normalen der Deck-Figur (Poisson), dazu Normalen + Glanz als Textur
from PIL import Image,ImageFilter;import numpy as np,struct
from scipy import ndimage as nd,sparse as sp;from scipy.sparse.linalg import spsolve
def fig(n):
    a=np.asarray(Image.open(f'/mnt/project-files/lionstar-decks/site/c/{n}.webp').convert('RGBA'));c,q=a[:900,600:],a[900:,600:,:3]
    lab,k=nd.label(c[...,3]>40);sz=nd.sum(lab>0,lab,range(1,k+1));L=nd.binary_dilation(lab==1+int(np.argmax(sz)));ys,xs=np.where(L);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];return c[...,:3][s],(c[...,3]*L)[s],q[s]
rgb,al,no=fig('neon0');gold,ga,_=fig('gold0');H,W=al.shape
n=no.astype('f4')/127.5-1;n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-6
q=3;h,w=H//q,W//q
def ds(x):return x[:h*q,:w*q].reshape(h,q,w,q,-1).mean((1,3)).squeeze()
N=ds(n);M=ds((al>128).astype('f4'))>.55
lab,_=nd.label(M);M=lab==np.argmax(np.bincount(lab.ravel())[1:])+1
nz=np.maximum(N[...,2],.28);p=np.clip(-N[...,0]/nz,-2.6,2.6);g=np.clip(N[...,1]/nz,-2.6,2.6) # dh/dx, dh/dy (y nach unten)
# Kanten an Verdeckungen bremsen
idx=-np.ones((h,w),int);idx[M]=np.arange(M.sum());K=M.sum();R=[];C=[];V=[];b=[];r=0
for dy,dx,G in((0,1,p),(1,0,g)):
    a=M[:h-dy,:w-dx]&M[dy:,dx:];i=idx[:h-dy,:w-dx][a];j=idx[dy:,dx:][a];v=((G[:h-dy,:w-dx]+G[dy:,dx:])/2)[a];m=len(i);wgt=1/(1+.35*np.abs(v))
    R+=[np.arange(r,r+m)]*2;C+=[j,i];V+=[wgt,-wgt];b.append(v*wgt);r+=m
# leichte Kugelform als Vorgabe
yy,xx=np.mgrid[:h,:w];pr=-.35*((xx-w*.5)**2/w+(yy-h*.45)**2/h);e=.02
R.append(np.arange(r,r+K));C.append(np.arange(K));V.append(np.full(K,e));b.append(pr[M]*e)
A=sp.csr_matrix((np.concatenate(V),(np.concatenate(R),np.concatenate(C))),shape=(r+K,K));z=np.full((h,w),np.nan);z[M]=spsolve((A.T@A).tocsc(),A.T@np.concatenate(b));print('tiefe',np.nanmin(z),np.nanmax(z),h,w)
np.savez('relief.npz',z=z,M=M);np.save('n.npy',n);np.save('al.npy',al)
v=(z-np.nanmin(z))/np.ptp(z[M]);Image.fromarray((np.nan_to_num(v)*255).astype('u1')).resize((w*3,h*3)).save('relief.png')
