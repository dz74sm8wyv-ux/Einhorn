# Hologramm-Vorlagen aus den Deck-Figuren: ein Kanal, 4x2 Zellen
from PIL import Image,ImageFilter;import numpy as np;from scipy import ndimage as nd
def f(d,i):
    a=np.asarray(Image.open(f'/mnt/project-files/lionstar-decks/site/c/{d}{i}.webp' if 0 else f'../../img/holo/{d}/{i}.webp').convert('RGBA')).copy();h,w=a.shape[0]//2,a.shape[1]//2;c=a[:h,w:]
    m=c[...,3]>30;m[:int(h*.28),:int(w*.36)]=False;m[:int(h*(.45 if i==12 else .17)),:int(w*.44)]=False;m[int(h*(.92 if i in(5,4) else 1.)):]=False;ys,xs=np.where(m);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];A=(c[...,3]*m)[s]/255.;L=c[...,:3][s].astype('f4')/255
    return L,A
cells=[('gold',3),('crystal',3),('neon',3),('marble',1),('neon',4),('gold',5),('neon',12),('savanna',3)];O=np.zeros((512,1024),'f4')
for k,(d,i) in enumerate(cells):
    L,A=f(d,i)
    if (d,i)==('savanna',3):
        lab,n=nd.label(A>.3);A=A*(lab==1+np.argmax(nd.sum(A>.3,lab,range(1,n+1))));ys,xs=np.where(A>.3);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];A=A[s];L=L[s]*0+.35
    l=L.max(2)*.65+L.mean(2)*.35;l=np.clip((l-np.percentile(l[A>.5],3))/(np.percentile(l[A>.5],97)-np.percentile(l[A>.5],3)+1e-3),0,1);e=np.hypot(nd.sobel(A,0),nd.sobel(A,1));v=np.clip((.10+.75*l**1.3)*A+np.clip(e*.5,0,1),0,1)
    im=Image.fromarray((v*255).astype('u1'));z=232/max(im.size);im=im.resize((max(1,round(im.width*z)),max(1,round(im.height*z))),Image.LANCZOS);x=(k%4)*256+(256-im.width)//2;y=(k//4)*256+(256-im.height)//2;O[y:y+im.height,x:x+im.width]=np.asarray(im)
D='../../img/worlds/';import os;os.makedirs(D,exist_ok=True);Image.fromarray(O.astype('u1')).convert('RGB').save(D+'holo.webp',quality=82,method=6)
# Loewe: Normalen (RG), Mulden (B), Maske (A); Hoehe klein und getrennt
n=np.load('n.npy');al=np.load('al.npy').astype('f4')/255;r=np.load('relief.npz');z=r['z'];M=r['M'];H,W=al.shape
zf=np.where(M,z,np.nan);ix=nd.distance_transform_edt(~M,return_distances=False,return_indices=True);zf=z[tuple(ix)];cav=nd.gaussian_filter(zf,4)-zf;cav=np.clip(.5-cav*.22,0,1);cav=np.asarray(Image.fromarray(cav.astype('f4')).resize((W,H),Image.BICUBIC))
A=np.dstack([n[...,0]*.5+.5,n[...,1]*.5+.5,cav,al]);ii=nd.distance_transform_edt(al<.5,return_distances=False,return_indices=True);A[...,:3]=A[...,:3][tuple(ii)]
Image.fromarray((np.clip(A,0,1)*255+.5).astype('u1')).save(D+'lion.webp',quality=93,method=6,exact=True)
lo,hi=np.percentile(zf[M],1),zf[M].max();print('hoehe/breite',(hi-lo)/z.shape[1],W/H,[os.path.getsize(D+x) for x in os.listdir(D)])
Image.fromarray((np.clip((zf-lo)/(hi-lo),0,1)*255+.5).astype('u1')).resize((96,120),Image.BICUBIC).convert('RGB').save(D+'lion-h.webp',lossless=True)
b=Image.new('RGB',(1024,1100));b.paste(Image.open(D+'holo.webp'),(0,0));q=Image.open(D+'lion.webp');b.paste(q.convert('RGB'),(0,512));b.paste(q.getchannel('B'),(510,512));b.save('o.png')
