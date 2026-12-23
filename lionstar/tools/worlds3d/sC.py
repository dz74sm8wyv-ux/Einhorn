from lib3 import *
V,A_=sys.argv[1:3];w,h,spp=map(int,sys.argv[3:6]);DAY=os.environ.get('DAY')=='1';name=f'C{"d" if DAY else ""}{V}{A_}';wide=A_=='w';R=random.Random(11);s=reset('#1a0f3a',.55)
if DAY:   # Stadt am Morgen: helle Tuerme, Sonne von links, rosa Himmel
    b0=s.world.node_tree.nodes['Background'];b0.inputs[0].default_value=(*lin('#cfdcff'),1);b0.inputs[1].default_value=.5
def city(name,base,cols,dens,es,sx=.42,sz=.62,fx=.62,fz=.5,grp='A'):
    if DAY:base={'c1':'#eef0f8','c2':'#d3e4f6','c3':'#f6dfe8'}[name];es*=.45
    m=mat(name,base,.15 if DAY else .55,.22,coat=.6 if DAY else .4);t=m.node_tree;N=t.nodes.new;K=t.links.new;p=t.nodes['Principled BSDF']
    g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');K(g.outputs['Position'],sp.inputs[0])
    def M(op,a,b=None):
        q=N('ShaderNodeMath');q.operation=op
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):q.inputs[i].default_value=v
            else:K(v,q.inputs[i])
        return q.outputs[0]
    u=M('DIVIDE',M('ADD',sp.outputs[0],sp.outputs[1]),sx);z=M('DIVIDE',sp.outputs[2],sz)
    c=N('ShaderNodeCombineXYZ');K(M('FLOOR',u),c.inputs[0]);K(M('FLOOR',z),c.inputs[1]);wn=N('ShaderNodeTexWhiteNoise');wn.noise_dimensions='3D';K(c.outputs[0],wn.inputs[0])
    c2=N('ShaderNodeCombineXYZ');K(M('FLOOR',M('DIVIDE',u,7.)),c2.inputs[0]);K(M('FLOOR',M('DIVIDE',z,5.)),c2.inputs[1]);wn2=N('ShaderNodeTexWhiteNoise');K(c2.outputs[0],wn2.inputs[0])
    on=M('LESS_THAN',wn.outputs[0],M('MULTIPLY',wn2.outputs[0],dens));win=M('MULTIPLY',M('LESS_THAN',M('FRACT',u),fx),M('LESS_THAN',M('FRACT',z),fz))
    nz=N('ShaderNodeSeparateXYZ');K(g.outputs['Normal'],nz.inputs[0]);side=M('LESS_THAN',M('ABSOLUTE',nz.outputs[2]),.5)
    st=M('MULTIPLY',M('MULTIPLY',on,win),M('MULTIPLY',side,M('MULTIPLY',M('ADD',wn.outputs[0],.25),1.)))
    r=N('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';e=r.color_ramp.elements;e[0].color=(*lin(cols[0]),1);e[1].position=1/len(cols);e[1].color=(*lin(cols[1]),1)
    for i,k in enumerate(cols[2:],2):q=e.new(i/len(cols));q.color=(*lin(k),1)
    K(wn2.outputs[0],r.inputs[0]);K(r.outputs[0],p.inputs['Emission Color'])
    ml=N('ShaderNodeMath');ml.operation='MULTIPLY';K(st,ml.inputs[0]);ml.inputs[1].default_value=es;K(ml.outputs[0],p.inputs['Emission Strength'])
    EM.append((ml,es,grp));return m
C1=city('c1','#0c0a1c',['#ffc890','#6fd8ff','#ff7ad0','#ffb070'],.62,6,.20,.34,.6,.5);C2=city('c2','#0a0c20',['#59c8ff','#8f7bff','#5fe8ff','#ffc890'],.62,5,.95,.30,.9,.38);C3=city('c3','#140a20',['#ff5fb8','#ff9a70','#b070ff','#ffb090'],.6,5,.16,.62,.55,.7)
cy=em('cy','#28c8ff',9,'L');mg=em('mg','#ff2f9e',9,'L');vi=em('vi','#7a4cff',7,'A');cyA=em('cyA','#35d0ff',4,'A');mgA=em('mgA','#ff3fa8',4,'A');red=em('red','#ff3050',14,'A')
road=mat('road','#b9bfd6' if DAY else '#07060e',.1,.12,coat=1,bump=.12,bs=.5,bd=.05);dark=mat('dark','#fbfbff' if DAY else '#0b0a16',.1 if DAY else .7,.28)
mesh('ground',[(-300,-60,0),(300,-60,0),(300,700,0),(-300,700,0)],[(0,1,2,3)],road)
B={0:Boxes(),1:Boxes(),2:Boxes()};D=Boxes()
def tower(x,y,wx,wy,hh,c):
    B[c].add(x-wx/2,x+wx/2,y-wy/2,y+wy/2,0,hh)
    if R.random()<.6:k=R.uniform(.45,.75);h2=hh*R.uniform(1.08,1.28);B[c].add(x-wx/2*k,x+wx/2*k,y-wy/2*k,y+wy/2*k,hh,h2)
    else:h2=hh
    D.add(x-wx/2-.12,x+wx/2+.12,y-wy/2-.12,y+wy/2+.12,hh,hh+.35)
    for _ in range(R.randint(1,3)):
        a,b_=R.uniform(-.35,.25)*wx,R.uniform(-.35,.25)*wy;u=R.uniform(.4,1.1);D.add(x+a,x+a+u,y+b_,y+b_+u,hh,hh+R.uniform(.5,1.4))
    if R.random()<.5:
        for zz in range(3,int(hh),R.choice([4,6,9])):D.add(x-wx/2-.1,x+wx/2+.1,y-wy/2-.1,y+wy/2+.1,zz,zz+.14)
    if R.random()<.35:
        for u in np.linspace(-.5,.5,R.choice([4,5,7])):D.add(x+u*wx-.05,x+u*wx+.05,y-wy/2-.22,y-wy/2,0,hh)
    if h2>17 and R.random()<.45:ics=[(x-wx/2,y-wy/2,hh+.4),(x+wx/2,y-wy/2,hh+.4)];[mesh('rd',[(a,b_,c),(a+.2,b_,c),(a+.2,b_,c+.2),(a,b_,c+.2)],[(0,1,2,3)],red) for a,b_,c in ics]
    if h2>26 and R.random()<.7:D.add(x-.08,x+.08,y-.08,y+.08,h2,h2+R.uniform(3,8));
    r=R.random()
    if r<.33:
        m=R.choice([vi,cyA,mgA]);sg=1 if x<0 else -1
        ex=x+sg*wx/2;tube([(ex,y-wy/2-.05,hh*.12),(ex,y-wy/2-.05,hh)],.07,m)
        if R.random()<.5:tube([(x-wx/2,y-wy/2-.05,hh),(x+wx/2,y-wy/2-.05,hh)],.07,m)
    elif r<.45:
        m=R.choice([cyA,mgA,vi]);zz=hh*R.uniform(.5,.8);wq=wx*.5;q=[(x-wq/2,zz),(x+wq/2,zz),(x+wq/2,zz+3.4),(x-wq/2,zz+3.4)];tube([(a,y-wy/2-.12,b) for a,b in q],.06,m,True)
AV=5.0
for row in range(46):
    y=6+row*7.5
    for sd in(-1,1):
        x=AV+.6
        while x<30+row*3.2:
            wx=R.uniform(3.6,6.5);far=min(1,row/30);near=max(0,1-x/40)
            hh=R.uniform(7,17)+far*R.uniform(4,30)*(.5+near)+(R.random()<.10)*R.uniform(8,20)
            if row<4:hh*=.55
            tower(sd*(x+wx/2),y+R.uniform(-.6,.6),wx,R.uniform(4,6.2),hh,R.choice([0,0,1,1,2]));x+=wx+R.uniform(.5,1.6)
for i,m in enumerate((C1,C2,C3)):B[i].make('b%d'%i,m)
D.make('d',dark)

IM='../../img/decks/neon/'
FX=[]
def board(k,c,wd,rot,st=2.0):
    h_=screen(IM+f'{k}.webp',c,wd,rot,st);m=R.choice([cyA,mgA,vi]);ca,sa=math.cos(rot),math.sin(rot);a,b_=wd/2+.12,h_/2+.12
    tube([(c[0]+x*ca+.03*sa,c[1]+x*sa-.03*ca,c[2]+z) for x,z in((-a,-b_),(a,-b_),(a,b_),(-a,b_))],.05,m,True)
    q=.25;v=[(c[0]+x*ca-y*sa,c[1]+x*sa+y*ca,c[2]+z) for y in(.02,q) for x,z in((-a,-b_),(a,-b_),(a,b_),(-a,b_))];mesh('bk',v,Boxes.F and [(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],dark)
# lane markers glow softly; cars are drawn live
for i,x in enumerate((-3.4,-2.3,-1.2,1.2,2.3,3.4)):tube([(x,-30,.12),(x,420,.12)],.028,mg if x<0 else cy)
# elevated rail and sky bridges across the avenue
for y,z in((30,9.5),(58,14.5),(112,17)):
    q=Boxes();q.add(-6.5,6.5,y,y+1.3,z,z+1.5);q.make('bridge',C2);q=Boxes();q.add(-6.6,6.6,y-.06,y+1.36,z-.18,z);q.add(-6.6,6.6,y-.06,y+1.36,z+1.5,z+1.66);q.make('br',dark);tube([(-6.5,y-.1,z-.08),(6.5,y-.1,z-.08)],.05,cyA);tube([(-6.5,y-.1,z+1.6),(6.5,y-.1,z+1.6)],.035,mgA)
q=Boxes()
for y in range(-20,200,9):q.add(-5.35,-4.85,y,y+.5,0,5.6)
q.add(-5.6,-4.6,-30,300,5.6,6.0);q.make('rail',dark);tube([(-4.58,-30,5.8),(-4.58,300,5.8)],.045,cy)
# beam pads for free-standing holograms on roofs
hub=[]
H_=[]
def pad(x,y,z,r,m):
    lathe([(r,0),(r*1.05,.12),(r*.7,.3),(0,.3)],(x,y,z),dark,24);tube([(x+r*.8*math.cos(a),y+r*.8*math.sin(a),z+.34) for a in np.linspace(0,2*np.pi,40,endpoint=False)],.05,m,True)

lamp=lambda *a,**k:area(*a,**k)
lamp((0,-20,60),(0,40,0),40,14000,'#7a5cff');lamp((-60,60,50),(0,60,5),40,16000,'#ff4aa8');lamp((60,60,50),(0,60,5),40,16000,'#2fb8ff')
LY=74;hr=em('hr','#7fe0ff',10,'R');hr2=em('hr2','#ff6ac0',10,'R')
for z0,z1,r0,r1 in((0,17,4.2,3.6),(17,18.2,3.6,5.8),(18.2,20,5.8,6.2),(20,20.6,6.2,4.6)):
    v=[(r0*math.cos(a*math.pi/4+.39),LY+r0*math.sin(a*math.pi/4+.39),z0) for a in range(8)]+[(r1*math.cos(a*math.pi/4+.39),LY+r1*math.sin(a*math.pi/4+.39),z1) for a in range(8)];mesh('hub',v,[(i,(i+1)%8,8+(i+1)%8,8+i) for i in range(8)]+[tuple(range(8,16))],C2 if z1==17 else dark)
for r,z,m in((6.22,20,cyA),(5.2,20.7,hr),(3.4,20.8,hr2)):tube([(r*math.cos(a),LY+r*math.sin(a),z) for a in np.linspace(0,2*np.pi,48,endpoint=False)],.12,m,True)
# light that the big hologram throws on the city
RL=[area((-9,LY-4,42),(-14,LY-30,6),16,16000,'#ff4fae'),area((9,LY-4,42),(14,LY-30,6),16,16000,'#38c4ff')]
if V=='home':
    B_=[('0',(-6.9,20.4,15.2),4.2,.42),('back',(7.2,23.5,14.0),4.0,-.42),('3',(6.6,46,17.6),4.4,-.3),('12',(-6.7,50,18.4),4.4,.3)]
    if wide:B_+=[('6',(-17,26,15),5,.3),('4',(18,30,16.5),5,-.3),('9',(-26,44,20),6,.3),('1',(28,46,20),6,-.3)]
    for b_ in B_:board(*b_)
    for i,(x,y,z,k,sz) in enumerate([(-8.6,33,20.5,0,5.2),(8.8,36,21.5,4,5.6),(-10.5,66,27,1,7.5),(11,64,28.5,3,7.0)]+([(-23,38,24,2,7),(24,40,25,6,7),(-36,62,32,4,9),(37,60,33,5,9)] if wide else [])):
        q=Boxes();q.add(x-1.6,x+1.6,y-1.4,y+1.4,0,z-3.4*sz/5.4);q.make('pt',C1);pad(x,y,z-3.4*sz/5.4,1.3,cyA if i%2 else mgA);H_+=[x,y,z,k,sz]
    if wide:cam((0,-26,20.5),(0,60,20.5),40,-.02)
    else:cam((0,-22,20.0),(0,60,20.0),36,-.04)
    meta(name,w,h,(0,LY,41.5),None,{'F':H_+[0]})
else:
    # landing platform high above the avenue
    Z=30.;hexm=mat('hex','#f1f2fb' if DAY else '#0a0914',.35 if not DAY else .05,.20,coat=1,bump=.08,bs=3,bd=.01);TY=-14
    q=Boxes();r=.34
    V_=[];F_=[]
    for j in range(-26,27):
        for i in range(-22,23):
            x=i*r*1.5;y=j*r*math.sqrt(3)+(i%2)*r*math.sqrt(3)/2
            if x*x+y*y>5.05**2:continue
            zz=Z+R.choice([0,0,0,.008,-.012,.016]);k=len(V_);rr=r*.955
            P=[(x+rr*math.cos(a*math.pi/3),TY+y+rr*math.sin(a*math.pi/3)) for a in range(6)];V_+=[(*p,zz) for p in P]+[(*p,zz-.12) for p in P];F_+=[tuple(range(k,k+6))]+[(k+a,k+6+a,k+6+(a+1)%6,k+(a+1)%6) for a in range(6)]
    bevel(mesh('hexes',V_,F_,hexm),.012)
    n=180
    # light under the tiles shines through the gaps, magenta left to cyan right
    under=bpy.data.materials.new('u');under.use_nodes=True;t=under.node_tree;t.nodes.clear();N=t.nodes.new;K=t.links.new;o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');g=N('ShaderNodeNewGeometry');sp=N('ShaderNodeSeparateXYZ');mr=N('ShaderNodeMapRange');mr.inputs[1].default_value=-4.2;mr.inputs[2].default_value=4.2;cr=N('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(*lin('#ff2f9e'),1);cr.color_ramp.elements[1].color=(*lin('#22c0ff'),1);mm=cr.color_ramp.elements.new(.5);mm.color=(*lin('#5a30ff'),1)
    K(g.outputs['Position'],sp.inputs[0]);K(sp.outputs[0],mr.inputs[0]);K(mr.outputs[0],cr.inputs[0]);K(cr.outputs[0],e.inputs[0]);K(e.outputs[0],o.inputs[0]);e.inputs[1].default_value=2.6;EM.append((e,2.6,'L'))
    c=circ(5.1,n,0,TY);mesh('un',[(*p,Z-.10) for p in c],[tuple(range(n))],under)
    def ring(r,t,z,m):flat(circ(r-t,n,0,TY),circ(r+t,n,0,TY),z,m)
    q=mesh('rim',[(*p,Z-.3) for p in circ(5.1,n,0,TY)]+[(*p,Z+.10) for p in circ(5.1,n,0,TY)]+[(*p,Z+.10) for p in circ(5.45,n,0,TY)]+[(*p,Z-.9) for p in circ(5.45,n,0,TY)],[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(3) for i in range(n)],dark)
    rim2=under.copy();tube([(*p,Z+.12) for p in circ(5.28,n,0,TY)],.035,rim2,True);e2=[x for x in rim2.node_tree.nodes if x.type=='EMISSION'][0];e2.inputs[1].default_value=9;EM.append((e2,9,'A'))
    r3=rim2.copy();e3=[x for x in r3.node_tree.nodes if x.type=='EMISSION'][0];EM.append((e3,6,'L'));ring(3.0,.020,Z+.024,r3);ring(2.86,.007,Z+.024,r3)
    def poly(R0,r0,k,a0,t):
        P=[((R0 if i%2==0 else r0)*math.cos(a0+i*math.pi/k),TY+(R0 if i%2==0 else r0)*math.sin(a0+i*math.pi/k)) for i in range(2*k)];flat(P,[(x*(1-t),TY+(y-TY)*(1-t)) for x,y in P],Z+.024,r3)
    poly(2.75,1.2,4,math.pi/2,.012);poly(1.95,1.25,4,math.pi/4,.014)
    lamp((-7,TY-1,Z+6),(0,TY,Z),3,260,'#ff5ab0');lamp((7,TY-1,Z+6),(0,TY,Z),3,260,'#3ac0ff');lamp((0,TY+3,Z+9),(0,TY,Z),4,220,'#b0a0ff')
    for i in range(8):   # projector pylons around the rim
        a=i*math.pi/4+math.pi/8;c=(5.75*math.cos(a),TY+5.75*math.sin(a),Z-.35);lathe([(.34,0),(.38,.25),(.22,.4),(.2,.95),(.3,1.05),(.12,1.12),(0,1.12)],c,dark,16);tube([(c[0]+.24*math.cos(t),c[1]+.24*math.sin(t),c[2]+1.1) for t in np.linspace(0,2*np.pi,20,endpoint=False)],.03,cyA if math.cos(a)>0 else mgA,True)
    for b_ in(('0',(-7.6,10,17),6,.3),('back',(7.6,12,18),6,-.3)):board(*b_)
    for x,y,z,k,sz in((-6.6,4,33,4,4.6),(6.8,5,33.5,0,4.6))+(((-13,2,33,1,5),(13,3,33,3,5)) if wide else ()):q=Boxes();q.add(x-1.3,x+1.3,y-1.3,y+1.3,0,z-3.2);q.make('pt',C1);pad(x,y,z-3.2,1.1,cyA if x>0 else mgA);H_+=[x,y,z,k,sz]
    if wide:cam((0,TY-16.5,Z+12.6),(0,TY+.6,Z),36)
    else:cam((0,TY-13.6,Z+12.2),(0,TY+.9,Z-.4),40)
    meta(name,w,h,(0,TY,Z),(0,TY,Z+.02),{'F':H_+[0]})
if DAY:
    for o in s.objects:
        if o.type=='LIGHT' and o not in RL:o.data.energy*=.35;o.data.color=[.5+.5*c for c in o.data.color]
    l=bpy.data.lights.new('sun','SUN');l.energy=5.5;l.angle=.03;l.color=lin('#ffdcb8');o=link(bpy.data.objects.new('sun',l));o.rotation_euler=(Vector((.75,.75,-.62))).to_track_quat('-Z','Y').to_euler();SUN=o
EM=[q for q in EM]
def go():
    sc=bpy.context.scene;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.cycles.samples=spp;wd=sc.world.node_tree.nodes['Background'];ws=wd.inputs[1].default_value;Ls=[o for o in sc.objects if o.type=='LIGHT' and o.data.type=='AREA'];sc.render.image_settings.media_type='MULTI_LAYER_IMAGE';sc.render.image_settings.file_format='OPEN_EXR_MULTILAYER';sc.render.image_settings.color_depth='16'
    sc.cycles.max_bounces=4
    for g in os.environ.get('G','A,L,R').split(','):
        sc.cycles.samples=spp if g=='A' else max(8,spp*5//8)
        for e,st,q in EM:e.inputs[1].default_value=st if q==g else 0
        if DAY:SUN.hide_render=g!='A'
        for o in Ls:o.hide_render=(g!='R') if o in RL else (g!='A')
        wd.inputs[1].default_value=ws if g=='A' else 0;sc.render.filepath=os.path.abspath(f'r/{name}_{g}.exr');bpy.ops.render.render(write_still=True)
go()
