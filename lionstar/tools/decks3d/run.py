import sys,time
from decks import *
w=int(sys.argv[1]);spp=int(sys.argv[2]);nrm=sys.argv[3]=='1'
for a in sys.argv[4:]:
    d,v=a.split(':');t=time.time();fg=DECKS[d](int(v) if v.isdigit() else v);shoot(f'{d}{v}',fg,spp=spp,w=w,normals=nrm);comp(f'{d}{v}');print('OK',a,round(time.time()-t,1),flush=True)
