import look as K,sys,numpy as np
from PIL import Image
I=[]
for n in sys.argv[2:]:
    a=0
    for g in 'ALR':
        try:x,z=K.rd(f'r/{n}_{g}.exr');a=a+x
        except Exception:pass
    im=Image.fromarray(K.tone(a));im=im.resize((int(im.width*900/im.height),900));I.append(np.asarray(im))
Image.fromarray(np.concatenate(I,1)).save(sys.argv[1])
