from lib3 import *
V,A_=sys.argv[1:3];w,h,spp=map(int,sys.argv[3:6]);DAY=os.environ.get('DAY')=='1';name=f'B{"d" if DAY else ""}{V}{A_}';wide=A_=='w';R=random.Random(4);s=reset('#0b0a1e',.45)
stone=mat('stone','#1b1928',.0,.32,coat=.55,bump=.38,bs=1.7,bd=.05);metal=mat('metal','#2a2638',.9,.30,bump=.2,bs=3);fl=mat('fl','#050409',.0,.09,coat=1,bump=.05,bs=.9,bd=.03);gold=mat('gold','#f3cf84',.82,.36,emit='#b8782c',es=.03);st_=mat('statue','#efc878',.9,.34,emit='#a86a24',es=.012);ob=mat('ob','#0c0a14',.15,.2,coat=1)
if DAY:   # heller Marmorsaal: Tageslicht, heller Stein, Gold bleibt Gold
    s.world.node_tree.nodes['Background'].inputs[0].default_value=(*lin('#dfe9ff'),1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    def marble(n,a,b,r,sc,coat):
        m=mat(n,a,0,r,coat=coat);t=m.node_tree;N=t.nodes.new;K=t.links.new;g=N('ShaderNodeNewGeometry');q=N('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=9;q.inputs['Distortion'].default_value=2.2;K(g.outputs['Position'],q.inputs['Vector'])
        c=N('ShaderNodeValToRGB');e=c.color_ramp.elements;e[0].position=.40;e[0].color=(*lin(a),1);e[1].position=.60;e[1].color=(*lin(a),1);v=e.new(.50);v.color=(*lin(b),1);v=e.new(.47);v.color=(*lin(a),1);v=e.new(.53);v.color=(*lin(a),1);K(q.outputs[0],c.inputs[0]);K(c.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']);return m
    stone=marble('stone','#f8f4ec','#d8cab0',.30,.30,.5);metal=marble('metal','#f4eee2','#ddceb0',.38,.16,.3);fl=marble('fl','#f3ecdf','#cbb68f',.07,.22,1);ob=mat('ob','#2a5a50',.1,.2,coat=1)
LN=em('ln','#ffc878',3.4,'L');inl=em('inl','#ffc060',.5,'A');ind=em('ind','#9fd0ff' if DAY else '#6f7cff',1.6,'L');RG=em('rg','#ffd08a',9,'R');bead=em('bead','#ffdca0',7,'L')
mesh('floor',[(-60,-24,0),(60,-24,0),(60,160,0),(-60,160,0)],[(0,1,2,3)],fl)
def arch(o=0.):
    a=[(4.3+o,0),(5.0+o,5.0),(4.3+o,11.2+o*.5),(2.2+o*.6,15.6+o),(0,17.2+o*1.15)];return a+[(-x,z) for x,z in a[-2::-1]]
Y0,DY,N=-9.5,5.6,6;YR,ZR,RR=26,8.6,4.35
for k in range(N):
    y=Y0+k*DY;I=arch(0);O=arch(1.5);n=len(I);v=[(x,y,z) for x,z in I]+[(x,y,z) for x,z in O]+[(x,y+1.5,z) for x,z in I]+[(x,y+1.5,z) for x,z in O];f=[]
    for i in range(n-1):f+=[(i,i+1,n+i+1,n+i),(i+1,i,2*n+i,2*n+i+1),(n+i,n+i+1,3*n+i+1,3*n+i),(2*n+i+1,2*n+i,3*n+i,3*n+i+1)]
    bevel(mesh('rib',v,f,stone),.10)
    tube([(x,y-.03,z) for x,z in arch(.95)],.05,gold);tube([(x,y-.03,z) for x,z in arch(1.12)],.02,gold);tube([(x,y-.03,z) for x,z in arch(.28)],.02,gold)
    tube([(x,y+.75,z) for x,z in [(x*.995,z*.998) for x,z in I]],.028,LN)
    # keystone star, joint plates and studs between the two gold bands
    for (x,z) in arch(.62):
        q=[(.34 if i%2==0 else .11) for i in range(8)];mesh('st',[(x+q[i]*math.cos(i*math.pi/4+math.pi/2),y-.05,z+q[i]*math.sin(i*math.pi/4+math.pi/2)) for i in range(8)]+[(x,y-.16,z)],[(i,(i+1)%8,8) for i in range(8)],gold)
    M=arch(.62)
    for i in range(n-1):
        (x0,z0),(x1,z1)=M[i],M[i+1];L=math.hypot(x1-x0,z1-z0);dx,dz=(x1-x0)/L,(z1-z0)/L;c=int(L/.62)
        for j in range(1,c):
            px,pz=x0+dx*j*L/c,z0+dz*j*L/c;a,b_=.17,.09;mesh('dm',[(px+dx*a,y-.03,pz+dz*a),(px-dz*b_,y-.03,pz+dx*b_),(px-dx*a,y-.03,pz-dz*a),(px+dz*b_,y-.03,pz-dx*b_),(px,y-.10,pz)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],gold)
b=Boxes();g2=Boxes()
for sd in(-1,1):
    for k in range(60):
        y=-14+k*1.1;d=R.uniform(0,.9);x=6.6+d;b.add(*(sorted((sd*x,sd*(x+3)))),y,y+1.02,0,R.uniform(15,19))
        if k%2==0:zz=R.uniform(2,11);g2.add(*(sorted((sd*(x-.03),sd*(x+.1)))),y+.42,y+.52,zz,zz+R.uniform(1.4,3.4))
b.make('wall',metal);g2.make('slit',ind)
for x in(.55,2.9):
    for sd in(-1,1):
        r=.018 if x<1 else .030;mesh('in',[(sd*x-r,-20,.004),(sd*x+r,-20,.004),(sd*x+r,19,.004),(sd*x-r,19,.004)],[(0,1,2,3)],LN)
for y in range(-12,19,3):   # engraved floor lozenges between the light rails
    for t in(.98,.80):
        P=[(1.15*t,y,.005),(0,y+1.35*t,.005),(-1.15*t,y,.005),(0,y-1.35*t,.005)];tube(P,.010,inl,True,1)
    for sd in(-1,1):tube([(sd*1.75,y,.005),(sd*2.6,y+.9,.005),(sd*1.75,y+1.8,.005)],.010,inl,False,1)
for i in range(5):
    q=Boxes();q.add(-4.2+i*.3,4.2-i*.3,19+i*1.0,32,0,.45*(i+1));bevel(q.make('st',stone),.04);tube([(-4.2+i*.3,19+i,.45*(i+1)),(4.2-i*.3,19+i,.45*(i+1))],.018,LN)
mesh('back',[(-30,YR+6,0),(30,YR+6,0),(30,YR+6,40),(-30,YR+6,40)],[(0,1,2,3)],metal)
for i in range(72):
    a=i*math.pi/36;ca,sa=math.cos(a),math.sin(a);r0,r1,u=(1.2,6.2,.05) if i%6==0 else (2.6,5.2,.025) if i%2==0 else (3.4,4.6,.02);mesh('ray',[(r0*ca,YR+5.9,ZR+r0*sa),(r1*ca-u*sa,YR+5.9,ZR+r1*sa+u*ca),(r1*ca+u*sa,YR+5.9,ZR+r1*sa-u*ca)],[(0,1,2)],gold)
# frame that holds the live ring: dark torus, gold claws
tor=lambda r,t,m,y=YR+.4:tube([(r*math.cos(a),y,ZR+r*math.sin(a)) for a in np.linspace(0,2*np.pi,200,endpoint=False)],t,m,True)
tor(5.05,.24,ob);tor(5.36,.05,gold);tor(4.74,.04,gold)
for i in range(12):
    a=i*math.pi/6;ca,sa=math.cos(a),math.sin(a);l=1.25 if i%3==0 else .6;u=.16 if i%3==0 else .10;P=[(5.3,u),(5.3+l*.5,u*.62),(5.3+l,0),(5.3+l*.5,-u*.62),(5.3,-u)];mesh('cl',[(r*ca-t*sa,YR+.35,ZR+r*sa+t*ca) for r,t in P]+[((5.3+l*.4)*ca,YR+.05,ZR+(5.3+l*.4)*sa)],[(j,(j+1)%5,5) for j in range(5)],gold)
# lion reliefs on pedestals and braziers along the aisle
FL=[]
for k,y in enumerate((-2.6,8.6)):
    for sd in(-1,1):
        q=Boxes();q.add(sd*3.55-.85,sd*3.55+.85,y+.2,y+1.7,0,1.3);q.add(sd*3.55-.95,sd*3.55+.95,y+.1,y+1.8,1.3,1.5);bevel(q.make('ped',stone),.05);tube([(sd*3.55-.96,y+.08,1.4),(sd*3.55+.96,y+.08,1.4)],.03,gold)
        relief(st_,(sd*3.55,y+.75,3.05),3.1,sd*-.2);tube([(sd*3.55-.5,y+.17,.35),(sd*3.55,y+.17,1.0),(sd*3.55+.5,y+.17,.35)],.02,gold)
for y in(3.0,14.2):
    for sd in(-1,1):
        c=(sd*3.5,y,0);lathe([(.42,0),(.40,.08),(.10,.18),(.07,1.5),(.12,1.62),(.45,1.86),(.62,2.12),(.56,2.12),(.3,1.95)],c,gold);FL.append([sd*3.5,y,2.1])
        l=bpy.data.lights.new('p','POINT');l.energy=0;o=link(bpy.data.objects.new('p',l));e=mesh('co',[(c[0]+.42*math.cos(i*.785),c[1]+.42*math.sin(i*.785),2.05) for i in range(8)],[tuple(range(8))],em('coal','#ff9a3a',14,'R'))
for y in(1.0,11.5):  # ring chandeliers
    for r,z in((1.7,13.6),(1.15,13.1)):
        tube([(r*math.cos(a),y+r*math.sin(a),z) for a in np.linspace(0,2*np.pi,72,endpoint=False)],.045,gold,True)
        for i in range(16 if r>1.5 else 10):a=i*2*math.pi/(16 if r>1.5 else 10);lathe([(.0,.02),(.045,.1),(.05,.22),(0,.36)],(r*math.cos(a),y+r*math.sin(a),z),bead,8)
    for i in range(4):a=i*math.pi/2+.4;tube([(1.7*math.cos(a),y+1.7*math.sin(a),13.6),(0,y,16.5)],.015,gold)
P=[(RR*math.cos(a),YR,ZR+RR*math.sin(a)) for a in np.linspace(0,2*np.pi,200,endpoint=False)];o=tube(P,.10,RG,True)
if V=='home':o.visible_camera=False
area((-3,-8,16),(0,6,3),5,500,'#8f86ff');area((0,20,16.5),(0,20,0),3,900,'#8f86ff',sy=40);area((0,8,15),(0,14,0),2,420,'#ffd9a0')
[area((sd*3.6,Y0+DY*k+3.4,14.5),(sd*5.2,Y0+DY*k+4.6,3),2.2,1300,'#8f90ee') for sd in(-1,1) for k in range(N)]
[area((sd*2.0,Y0+DY*k-3.6,1.2),(sd*5.6,Y0+DY*k+.2,9),2.5,460,'#a39ff0') for sd in(-1,1) for k in range(1,N)]
[area((sd*1.6,y-3.2,3.6),(sd*3.55,y+.7,3),.8,110,c) for y in(-2.6,8.6) for sd,c in((-1,'#ffcf90'),(1,'#ffcf90'))]
area((0,-18,9),(0,0,9),4,900,'#9a94ff');area((0,YR-3,ZR+6),(0,YR,ZR),3,500,'#ffd9a0')
# lamps of the ring: own group
RL=[area((0,YR-1.6,ZR),(0,0,5),7,1500,'#ffa850'),area((0,YR+3,ZR),(0,YR-20,ZR+3),14,1700,'#ff9a40')]
if V=='home':
    if wide:cam((0,-17.5,ZR-1.2),(0,YR,ZR-1.2),62,-.10)
    else:cam((0,-15.5,ZR-1.6),(0,YR,ZR-1.6),46,-.13)
    meta(name,w,h,(0,YR,ZR),None,{'F':sum(FL,[])+[0]})
else:
    TY,TZ=1.0,1.0;top=marble('top','#faf6ee','#dcc9a0',.12,.35,.8) if DAY else mat('top','#07060c',0,.18,coat=.7,bump=.04,bs=2.2,bd=.02);n=200
    def disc(r0,r1,z0,z1,m):
        C=circ(r0,n,0,TY);D=circ(r1,n,0,TY);return mesh('d',[(*p,z0) for p in C]+[(*p,z1) for p in D]+[(0,TY,z1)],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)],m)
    disc(3.2,4.35,0,TZ-.18,metal);disc(4.35,4.35,TZ-.2,TZ-.02,gold);disc(4.27,4.24,TZ-.03,TZ,top)
    for i in range(24):  # gold claws around the rim
        a=i*math.pi/12;ca,sa=math.cos(a),math.sin(a);mesh('c',[(r*ca-t*sa,TY+r*sa+t*ca,z) for r,t,z in((4.36,.10,TZ-.02),(4.36,-.10,TZ-.02),(4.16,0,TZ+.02),(4.46,0,TZ-.34))],[(0,2,1),(0,1,3),(0,3,2),(1,2,3)],gold)
    area((0,2.5,9),(0,TY,TZ),5,260,'#a89cff');area((-5,-3,7),(0,TY,TZ),2.5,190,'#ffc070')
    if wide:cam((0,-12.4,11.6),(0,1.2,.6),40)
    else:cam((0,-10.6,11.4),(0,1.55,.1),44)
    meta(name,w,h,(0,TY,TZ),(0,TY,TZ),{'F':sum(FL,[])+[0]})
EM=[q for q in EM]
if DAY:
    WL={'#8f86ff':'#fff6e6','#8f90ee':'#ffffff','#a39ff0':'#eaf2ff','#9a94ff':'#fff8ec','#a89cff':'#ffffff'}
    for o in s.objects:
        if o.type=='LIGHT' and o.data.type=='AREA' and o not in RL:
            for a,b_ in WL.items():
                if all(abs(p-q)<.01 for p,q in zip(o.data.color,lin(a))):o.data.color=lin(b_);o.data.energy*=1.
GC=bpy.data.collections.new('G')
for o in s.objects:
    if o.type in('MESH','CURVE') and o.data.materials and o.data.materials[0] in(gold,st_):GC.objects.link(o)
def garea(*a,**k):
    o=area(*a,glossy=True,**k);o.light_linking.receiver_collection=GC;return o
for sd in(-1,1):
    for y in(-2.6,8.6):garea((sd*1.2,y-3.4,5.4),(sd*3.55,y+.7,3),1.3,170,'#ffe2b4');garea((sd*5.2,y-1.4,2.2),(sd*3.55,y+.7,3),.9,60,'#8f8cff')
    garea((sd*3.2,-19,13),(sd*3,6,7),5,1500,'#ffe6c0')
if V=='home':garea((0,-6,3),(0,YR,ZR),6,1500,'#ffdca0')
garea((0,YR-9,ZR+9),(0,YR,ZR),4,700,'#fff0d0')
if DAY:
    for o in s.objects:
        if o.type=='LIGHT' and o.data.type=='AREA' and o not in RL:o.data.energy*=.24*(1.6 if o.location.x<-.5 else .55 if o.location.x>.5 else .8)*(.8 if o.light_linking.receiver_collection else 1)
    s.world.node_tree.nodes['Background'].inputs[1].default_value=.30
def go():
    sc=bpy.context.scene;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.cycles.samples=spp;wd=sc.world.node_tree.nodes['Background'];ws=wd.inputs[1].default_value;Ls=[o for o in sc.objects if o.type=='LIGHT' and o.data.type=='AREA'];sc.render.image_settings.media_type='MULTI_LAYER_IMAGE';sc.render.image_settings.file_format='OPEN_EXR_MULTILAYER';sc.render.image_settings.color_depth='16'
    sc.cycles.max_bounces=4
    for g in os.environ.get('G','A,L,R').split(','):
        sc.cycles.samples=spp if g=='A' else max(8,spp*5//8)
        for e,st,q in EM:e.inputs[1].default_value=st if q==g else 0
        for o in Ls:o.hide_render=(g!='R') if o in RL else (g!='A')
        wd.inputs[1].default_value=ws if g=='A' else 0;sc.render.filepath=os.path.abspath(f'r/{name}_{g}.exr');bpy.ops.render.render(write_still=True)
go()
