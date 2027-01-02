from lib import *
ACT={5:'check',6:'check',8:'sneak',9:'sneak',10:'switch',11:'switch'};MAG={'wunschruf':'WISHCALL','brueller':'ROAR','finsternis':'ECLIPSE','komet':'COMET','pranke':'PAW'};NEW=(1,2,4,7,*MAG);MC='#c99bff';ACOL={'check':'#3fb0ff','sneak':'#ffc61a','switch':'#ff7a2a'}
R=random.Random
def base(m):return curve([rr(1.02,1.52,.05)],-.06,.06,m,.004)
def nums(v,m,plaque,font,size=.58,z=.42,h=.05,px=.70,py=1.155,edge=None,space=.9,w=None,off=0,hh=.232):
    """Eckzahlen auf Plakette, oben links und gespiegelt unten rechts – immer vor dem Motiv"""
    t=str(v) if not isinstance(v,str) else '*';o=[];w=w or (.305 if len(t)>1 else .19)
    for r in(0,math.pi):
        x,y=(-px,py) if r==0 else (px,-py)
        if len(t)>1:x+=.115*(1 if r==0 else -1)
        if plaque:o.append(curve([rr(w,hh,.07,8,x,y)],z-.07,.035,plaque,.006))
        if edge:o.append(ring(rr(w,hh,.07,8,x,y),rr(w-.010,hh-.010,.061,8,x,y),z-.045,.02,edge,.003))
        if isinstance(v,str):o+=[star3(x,y,z-.01,.17,.034,.05,m),star3(x,y,z-.01,.085,.022,.035,m,rot=45)];continue
        o.append(text(t,x,y,z-.02,size,h,m,font,.006,space=space,rot=r,off=off))
        if v in(6,9):o.append(curve([rr(.085,.008,.007,4,x,y-(.209 if r==0 else -.209))],z-.02,.04,m,.004))
    return o
BCOL={'check':'#2a9dff','sneak':'#ffdc1a','switch':'#e07c10'}
def band(word,m,plaque,edge,font,z=.50,size=.25,y=-.735,h=.135,space=1.16):
    """Erkennungszeichen aller Karten mit Aktion: farbiges Band von Rand zu Rand mit dunkler Schrift, Rahmen in derselben Farbe, rundes Siegel oben rechts"""
    k=word.lower();c=BCOL.get(k,'#b070ff');en=mat('band',c,.05,.22,coat=.7,emit=c,es=(.45 if 'exo' in font else .04) if k=='switch' else .34,foil=.8);dk=mat('bdk','#0a0812',0,.7,foil=.15)
    o=[curve([[(-.945,y+h),(.945,y+h),(.945,y-h),(-.945,y-h)]],z-.07,.04,en,.004)]
    for s_ in(1,-1):o+=[curve([[(-.945,y+s_*h+.011),(.945,y+s_*h+.011),(.945,y+s_*h-.011),(-.945,y+s_*h-.011)]],z-.035,.022,edge,.003),curve([[(-.945,y+s_*(h-.030)+.0035),(.945,y+s_*(h-.030)+.0035),(.945,y+s_*(h-.030)-.0035),(-.945,y+s_*(h-.030)-.0035)]],z-.032,.006,dk,.001)]
    size=min(size,1.62/(len(word)*.80)) if len(word)>6 else size
    o.append(text(word.upper(),0,y,z-.03,size,.035,dk,font,.002,space=space,off=.004))
    for sx in(1,-1):o.append(star3(sx*.80,y,z-.03,.062,.017,.02,dk))
    o.append(ring(rr(.944,1.444,.117),rr(.902,1.402,.084),z-.10,.045,en,.006))
    return o+seal(k,en,dk,edge,z)
def seal(k,en,dk,edge,z,x=.705,y=1.175,r=.172):
    """Siegel: Auge (Check), Maske (Sneak), zwei Pfeile (Switch), Funkelstern (Zauberkarte)"""
    o=[curve([circ(r,72,x,y)],z-.07,.05,en,.008),ring(circ(r+.016,72,x,y),circ(r-.006,72,x,y),z-.05,.05,edge,.005)];zz=z-.018;A=lambda P:[(x+a*r/.17,y+b*r/.17) for a,b in P]
    lens=lambda w,h,cx=0,cy=0,n=24:[(cx-w+2*w*i/n,cy+h*math.sin(math.pi*i/n)) for i in range(n+1)]+[(cx+w-2*w*i/n,cy-h*math.sin(math.pi*i/n)) for i in range(1,n)]
    if k=='check':o+=[curve([A(lens(.125,.082)),A(lens(.098,.056))],zz,.02,dk,.002),curve([A(circ(.040,32))],zz,.02,dk,.002)]
    elif k=='sneak':
        P=[(-.128,.045),(-.07,.066),(0,.040),(.07,.066),(.128,.045),(.118,-.02),(.075,-.062),(.030,-.045),(0,-.012),(-.030,-.045),(-.075,-.062),(-.118,-.02)]
        Q=[];n=len(P)
        for i in range(n):  # Kanten runden (Catmull-Rom)
            a,b,c_,d=(np.array(P[(i+q)%n]) for q in(-1,0,1,2))
            for t in np.linspace(0,1,8,endpoint=False):Q.append(tuple(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3)))
        o.append(curve([A(Q),A(lens(.031,.017,-.062,.006)),A(lens(.031,.017,.062,.006))],zz,.02,dk,.0015))
    elif k=='switch':
        for s_ in(1,-1):o.append(curve([A([(s_*a,s_*b) for a,b in((-.105,.022),(.040,.022),(.040,-.008),(.118,.044),(.040,.096),(.040,.066),(-.105,.066))])],zz,.02,dk,.002))
    else:o+=[star3(x,y,zz,.125*r/.17,.032*r/.17,.02,dk)]
    return o
def slabcard(w,h,m,edge,face=None,t=.028,r=.055):
    o=[curve([rr(w,h,r,8)],0,t,m,.006),ring(rr(w-.022,h-.022,r-.012,8),rr(w-.032,h-.032,r-.02,8),t-.01,.014,edge,.003)]
    if face:o.append(star3(0,0,t,.2,.042,.04,face))
    return o
def eye(lid,iris,pupil,s=1.,look=0,white=None,r=.36):
    """Löwenauge: Lider als dicke Mandel, Iris-Kugel, senkrechte Sternpupille"""
    def alm(a,b,n=48,_=0):
        P=[]
        for i in range(2*n):
            t=2*math.pi*i/(2*n);x=a*math.copysign(abs(math.cos(t))**1.0,math.cos(t));y=b*math.sin(t)*(1-(abs(math.cos(t))**5))**.8*(1 if math.sin(t)>0 else .82)
            P.append((x,y+.10*(x/a)**3))
        return P
    o=[]
    for a,b,q,z in((.86,.46,(.795,.395),0),(.785,.385,(.755,.355),.05)):o.append(ring(alm(a,b),alm(*q),z,.07,lid,.014))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=r);e=bpy.context.object;bpy.ops.object.shade_smooth();e.scale=(1,1,.5);e.location=(look*.26,.03,-.10);e.data.materials.append(iris);o.append(e)
    A_=alm(.80,.43);o.append(mesh('sc',[(x,y,-.10) for x,y in A_]+[(0,.03,-.10)],[(i,(i+1)%len(A_),len(A_)) for i in range(len(A_))],white or pupil))
    p=curve([starp(.27,.038,4,look*.26,.03)],r*.5-.115,.03,pupil,.004);o.append(p);return o
def irismat(c0,c1,c2,es=.0,foil=.9):
    n=512;y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j];Q=np.hypot(x,y);A=np.arctan2(y,x);f=.55+.45*np.sin(A*46+3*np.sin(A*9)+Q*9)*np.clip(Q*2-.2,0,1);k=np.clip(Q/.9,0,1)[...,None]
    c=(np.array(lin(c0))*(1-k)+np.array(lin(c1))*k)*f[...,None]+np.array(lin(c2))*np.exp(-((Q-.42)/.09)**2)[...,None]*.7;c*=np.clip((1.0-Q)/.10,.04,1)[...,None]
    m=mat('iris','#ffffff',0,.08,coat=1,foil=foil);t=m.node_tree;ti=t.nodes.new('ShaderNodeTexImage');ti.image=img(c);tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/.72,)*3;mp.inputs['Location'].default_value=(.5,.5,0)
    p=t.nodes['Principled BSDF'];t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],ti.inputs[0]);t.links.new(ti.outputs[0],p.inputs['Base Color']);t.links.new(ti.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=es;return m
def arrows(m,r=.80,w=.032,z=.3,h=.05,cy=0):
    """zwei Pfeilbögen als Tauschkreis"""
    o=[]
    for k in(0,180):
        A=[D2(k+a) for a in np.linspace(28,142,30)];out=[((r+w)*math.cos(a),cy+(r+w)*math.sin(a)) for a in A];inn=[((r-w)*math.cos(a),cy+(r-w)*math.sin(a)) for a in A[::-1]]
        a=A[-1];tip=(r*math.cos(a+.36),cy+r*math.sin(a+.36));o.append(curve([out+[((r+w*3.7)*math.cos(a),cy+(r+w*3.7)*math.sin(a)),tip,((r-w*3.7)*math.cos(a),cy+(r-w*3.7)*math.sin(a))]+inn],z,h,m,.010))
    return o
def gash(P0,P1,w,bend=.12,n=40,seed=1,jit=.018):
    r=R(seed);P0,P1=np.array(P0,float),np.array(P1,float);d=P1-P0;q=np.array([-d[1],d[0]])/np.hypot(*d);a=[];b=[]
    for i in range(n+1):
        t=i/n;c=P0+d*t+q*bend*math.sin(math.pi*t);k=w*math.sin(math.pi*t**.8)**.7;a.append(tuple(c+q*(k+r.uniform(0,jit))));b.append(tuple(c-q*(k+r.uniform(0,jit))))
    return a+b[::-1]
def drop(w,h,lean,x=0,y=0,n=60):
    L=[];R_=[]
    for i in range(n+1):
        t=i/n;c=x+lean*math.sin(math.pi*t*1.15)*t;k=w*math.sin(math.pi*min(1,t**.62))**.8*(1-t)**.25 if t<1 else 0;L.append((c-k,y+h*t));R_.append((c+k,y+h*t))
    return L[1:]+R_[::-1][1:-1]
def pads(m,cl,out=None,z=.18,cy=0):
    o=[]
    for i,(x,y,a,b,ro) in enumerate(((-.53,.22,.145,.21,22),(-.20,.56,.15,.225,7),(.20,.56,.15,.225,-7),(.53,.22,.145,.21,-22))):
        y+=cy;bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1);q=bpy.context.object;bpy.ops.object.shade_smooth();q.data.materials.append(m);q.scale=(a*.84,b*.92,.13);q.location=(x,y,z);q.rotation_euler=(0,0,D2(ro));o.append(q)
        sx=math.sin(D2(-ro));o.append(curve([[(x+sx*(b+.02)-.024,y+b*.84),(x+sx*(b+.02)+.024,y+b*.84),(x+sx*(b+.24),y+b+.22)]],z-.01,.05,cl,.012))
        if out:
            t=tube([(math.cos(q_)*(a+.05),math.sin(q_)*(b+.05),0) for q_ in np.linspace(0,2*np.pi,60)[:-1]],.008,out,True);t.location=(x,y,z-.05);t.rotation_euler=(0,0,D2(ro));o.append(t)
    bp=[(.36*(1+.13*math.cos(3*q+math.pi/2)+.03*math.cos(2*q))*1.08*math.cos(q),cy-.30+.40*(1+.13*math.cos(3*q+math.pi/2)+.03*math.cos(2*q))*.86*math.sin(q)) for q in np.linspace(0,2*np.pi,91)[:-1]]
    o.append(curve([bp],z-.18,.36,m,.16,res=12));return o
def extra(v,L,L2,S,E,E2,lion,lb,F,CO,tubes=None,cy=.05):
    """Motive der übrigen Werte und der Zauberkarten; Material kommt vom Deck"""
    if v in(1,'wunschruf','komet'):L_,L2_=lit(L),lit(L2)
    if v==1:
        o=[star3(0,cy,.16,.88,.115,.15,L_),star3(0,cy,.14,.47,.085,.12,L2_,rot=45)]
        for i in range(12):a=D2(15+30*i);o.append(star3(.62*math.cos(a),cy+.62*math.sin(a),.12,.05,.012,.025,E))
        if tubes:o+=[tube([(x,y,.10) for x,y in starp(1.0,.22,4,0,cy)],.008,tubes[0],True),tube([(x,y,.08) for x,y in starp(.64,.20,4,0,cy,45)],.007,tubes[1],True)]
        return o
    if v==2:return [bust(lion,3.2,(-.33,cy+.26,.10),(4,34,0),.75,bumpk=.6,bright=lb),bust(lion,3.2,(.29,cy-.20,.42),(4,-34,0),.75,bumpk=.6,bright=lb)]
    if v==4:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=.40,location=(0,cy,.42));p=bpy.context.object;bpy.ops.object.shade_smooth();p.data.materials.append(S);o=[p]
        for a,b,m in((.60,.665,L),(.69,.725,L2),(.80,.812,E)):
            n=128;V=[];Fc=[]
            for i in range(n):t=2*math.pi*i/n;V+=[(a*math.cos(t),a*math.sin(t),0),(b*math.cos(t),b*math.sin(t),0)]
            Fc=[(2*i,2*i+1,2*((i+1)%n)+1,2*((i+1)%n)) for i in range(n)];q=mesh('rg',V,Fc,m,True);k=q.modifiers.new('s','SOLIDIFY');k.thickness=.010;o+=grp([q],TR(0,cy,.42,rx=-68,ry=20,rz=0))
        for x,y,q in((-.50,.52,.065),(.55,-.50,.045)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=q,location=(x,cy+y,.3));t=bpy.context.object;bpy.ops.object.shade_smooth();t.data.materials.append(L2);o.append(t)
        return o
    if v==7:
        o=[]
        fl_=lambda i,e,h:mat('fl%d'%i,'#000000',0,.35,coat=.5,etex=flametex(*F,cy-.5,h,i+2),es=e,foil=.6)
        M_=[fl_(0,1.0,1.25),fl_(1,1.2,1.7),fl_(2,1.4,2.4)]
        for w,h,l,x,y,z,m in((.30,1.45,.16,.02,-.52,.10,0),(.20,1.08,-.26,-.22,-.50,.08,0),(.20,1.16,.24,.24,-.50,.09,0),(.15,.74,-.20,-.40,-.48,.12,0),(.15,.70,.22,.40,-.48,.12,0),(.21,1.02,-.16,.05,-.50,.20,1),(.14,.72,.16,-.19,-.48,.19,1),(.14,.68,-.14,.23,-.48,.19,1),(.12,.62,.10,.0,-.48,.29,2),(.08,.40,-.08,-.13,-.46,.27,2),(.08,.38,.08,.15,-.46,.27,2)):o.append(curve([drop(w*.82,h,l,x*.92,cy+y)],z,.06,M_[m],.03,res=4))
        for ro,z in((20,.30),(-20,.40)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.048,depth=1.12,location=(0,cy-.56,z),rotation=(0,D2(90),0));q=bpy.context.object;bpy.ops.object.shade_smooth_by_angle();q.data.materials.append(L2);bv=q.modifiers.new('b','BEVEL');bv.width=.02;bv.segments=3;bpy.context.view_layer.update();q.matrix_world=Matrix.Translation((0,cy-.56,z))@Matrix.Rotation(D2(ro),4,'Z')@Matrix.Rotation(D2(90),4,'Y');o.append(q)
        return o
    if v=='wunschruf':
        o=[star3(.26,cy+.42,.30,.46,.070,.12,L_),star3(.26,cy+.42,.28,.24,.05,.09,L2_,rot=45)]
        for k,(dx,dy,w) in enumerate(((-.05,.05,.030),(.05,-.07,.022),(-.15,.16,.015))):
            P=[];n=40;p0=np.array([.20+dx,cy+.34+dy]);p1=np.array([-.72+dx*1.5,cy-.52+dy*1.2]);d=p1-p0;q=np.array([-d[1],d[0]])/np.hypot(*d);a=[];b=[]
            for i in range(n+1):t=i/n;c=p0+d*t+q*.16*math.sin(math.pi*t);h=w*(1-t)**.8;a.append(tuple(c+q*h));b.append(tuple(c-q*h))
            o.append(curve([a+b[::-1][1:]],.14+.03*k,.035,(E,L,E2)[k],.006))
        return o+[star3(x,cy+y,.16,q,q*.3,q*.5,L) for x,y,q in((-.5,.5,.09),(.55,-.22,.08),(-.18,.72,.06))]
    if v=='brueller':
        o=[bust(lion,3.35,(0,cy+.13,.26),(8,0,0),.75,bumpk=.6,bright=lb)]
        for i in range(3):
            for s_ in(1,-1):q=.66+.115*i;o.append(tube([(s_*q*math.cos(D2(a)),cy+.13+q*1.12*math.sin(D2(a)),.10) for a in np.linspace(-34-3*i,34+3*i,30)],.012-.002*i,(E,lit(L,.5),lit(L,.5))[i]))
        return o
    if v=='finsternis':
        o=[glowplane(1.0,corona(*CO),0,cy+.12,.05,1.15),curve([circ(.517,cy=cy+.12)],.08,.04,L,.008)]
        bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=.5,location=(0,cy+.12,.12));q=bpy.context.object;q.scale=(1,1,.5);bpy.ops.object.shade_smooth();q.data.materials.append(S);return o+[q]
    if v=='komet':
        return grp(arrows(tubes[0] if tubes else lit(L,.45) if lb=="#1a0a50" else L),TR(0,cy+.12,.0,s=.94))+[star3(0,cy+.12,.26,.46,.070,.12,L_),star3(0,cy+.12,.24,.25,.05,.09,E,rot=45)]
    if v=='pranke':return pads(L,L2,tubes[0] if tubes else None,cy=cy+.08)
def lit(m,e=.22,ro=.4):
    m=m.copy();i=m.node_tree.nodes['Principled BSDF'].inputs;i['Roughness'].default_value=ro;i['Emission Color'].default_value=i['Base Color'].default_value;i['Emission Strength'].default_value=e;return m
def glowplane(sz,T,x,y,z,st=1.):
    """Leuchtfläche mit echtem Alpha, damit das Leuchten in der Figurenebene erhalten bleibt"""
    m=bpy.data.materials.new('glow');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;fac=np.clip(T.max(-1),0,1);col=T/np.maximum(T.max(-1,keepdims=True),1e-4)
    o_=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');tr=N('ShaderNodeBsdfTransparent');mx=N('ShaderNodeMixShader');ti=N('ShaderNodeTexImage');ti.image=img(col);tf=N('ShaderNodeTexImage');tf.image=img(np.repeat(fac[...,None],3,-1));tc=N('ShaderNodeTexCoord');ti.extension=tf.extension='CLIP'
    for a,b in((tc.outputs['Generated'],ti.inputs[0]),(tc.outputs['Generated'],tf.inputs[0]),(ti.outputs[0],e.inputs[0]),(tf.outputs[0],mx.inputs[0]),(tr.outputs[0],mx.inputs[1]),(e.outputs[0],mx.inputs[2]),(mx.outputs[0],o_.inputs[0])):t.links.new(a,b)
    e.inputs[1].default_value=st;m['foil']=.5;return mesh('gp',[(x-sz,y-sz,z),(x+sz,y-sz,z),(x+sz,y+sz,z),(x-sz,y+sz,z)],[(0,1,2,3)],m)
def corona(c0,c1,r0=.5,sz=1.0,seed=3):
    n=600;y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j];q=np.hypot(x,y)*sz;A=np.arctan2(y,x);f=sum(np.sin(A*k+seed*k+2*np.sin(A*(k//3)))/k**.5 for k in(5,9,14,23,37,61))/2.2;f=np.clip(.55+.45*f,0,1.6)
    d=np.clip(q-r0,0,9);g=np.exp(-d/(.05+.16*f))*(q>r0-.03)*np.clip((sz*.98-q)/.2,0,1);return g[...,None]**4*np.array(lin(c1))*1.1+(g*(.4+f*.8))[...,None]*np.array(lin(c0))*1.6
def flametex(a,b,c,y0,h,seed=2):
    H,W_=600,400;Y=(1-np.arange(H)/H)*3-1.5;t=np.clip((Y-y0)/h,0,1)[:,None]*np.ones((1,W_));t=np.clip(t+(fbm(H,W_,seed,4,4)-.5)*.45,0,1)[...,None];A,B,C=(np.array(lin(x)) for x in(c,b,a));return np.where(t<.45,A+(B-A)*t/.45,B+(C-B)*(t-.45)/.55)
def magband(v,plaque,edge,font,size,space=1.1,es=.6):return band(MAG[v],None,plaque,edge,font)
# ================= 1 SCHWARZGOLD =================
def gold(v):
    if v=='back':return goldback()
    reset();env([((-.7,.75,.8),.42,.7,'#fff3e0',9,20),((.95,.1,.55),.18,1.0,'#ffc890',6,0),((0,-1,.5),.9,.16,'#ff9a50',3,0),((.3,.9,.1),.5,.2,'#b9a0ff',5,0),((-.25,.1,1),.10,.5,'#fff3e0',1.2,25)],'#3a2c20','#120a08')
    N=mat('N','#ffe6b0',.35,.28,coat=1,emit='#ffd68a',es=.45,foil=.7)
    lack=mat('lack','#07060c',0,.16,coat=1,foil=.25);G=mat('G','#f7b548',1,.24,foil=1);Gb=mat('Gb','#ffc35c',1,.36,foil=1);G2=mat('G2','#c9741c',1,.32,foil=.9);eng=mat('eng','#6b4312',1,.38,foil=.8)
    base(lack)
    ring(rr(.957,1.457,.128),rr(.944,1.444,.118),0,.05,G);ring(rr(.918,1.418,.10),rr(.913,1.413,.097),0,.03,G2,.003)
    # Guilloche: feines graviertes Goldgeflecht im Lack
    k=None
    for i in range(26):
        a=i*math.pi/13;P=[];
        for j in range(90):
            t=j/89;q=t*1.62;b=a+.55*math.sin(t*5.2)*(1 if i%2 else -1);x,y=q*math.cos(b),q*math.sin(b)+.0
            if abs(x)<.87 and abs(y)<1.37:P.append((x,y,.002))
        if len(P)>3:tube(P,.0035,eng,res=1)
    for r_ in(.98,1.02,1.2):
        P=[(r_*math.cos(a),r_*math.sin(a),.002) for a in np.linspace(0,2*np.pi,160)]
        seg=[]
        for p in P:
            if abs(p[0])<.87:seg.append(p)
            else:
                if len(seg)>3:tube(seg,.005,G2,res=1)
                seg=[]
        if len(seg)>3:tube(seg,.005,G2,res=1)
    for sx,sy in((1,1),(-1,-1)):star3(.76*sx,1.25*sy,.0,.12,.035,.06,G)
    area((-3,3.4,4.5),1.6,240,'#fff0da');area((3.5,-1,2),1.6,70,'#ff9a50')
    blk=mat('blk','#0b0911',0,.25,coat=.8,foil=.2);kind=ACT.get(v);fg=[]
    if v==0:fg=[bust(Gb,4.55,(0,.0,.30),(6,-8,0),.75,bumpk=.6,bright='#2e0e02')];fg+=[star3(0,1.12,.55,.2,.05,.1,G)]
    elif v==3:   # Krone
        fg=crown(G,G2,mat('rub','#d0103a',0,.05,coat=1,trans=.4,foil=1))
    elif v==12:
        lv=mat('lava','#000000',0,.5,etex=lava(3),es=2.2,foil=.6)
        for i,(a,b,w) in enumerate((((-.60,.92),(-.18,-.98),.050),((-.14,1.05),(.24,-1.08),.066),((.30,1.0),(.66,-.80),.050))):
            g=gash(a,b,w,.13,seed=i+4);curve([g],.0,.012,lv,.001);g2=gash(a,b,w+.017,.13,seed=i+4);ring(g2,g,.0,.04,G2 if i!=1 else G,.005);point(((a[0]+b[0])/2,(a[1]+b[1])/2,.35),3,'#ff8a2a')
    elif v in NEW:
        gl=mat('gl','#ffb020',0,.3,coat=1,emit='#ff9a18',es=1.2,foil=1);em=mat('em','#b01038',.2,.12,coat=1,foil=1)
        fg=extra(v,G,G2,mat('on','#0a0812',.2,.12,coat=1,foil=.6) if v!=4 else em,gl,em,Gb,'#2e0e02',('#8a0c04', '#ff6a0c', '#ffe07a'),('#ff8a14', '#ffe0a0'))
        if v in MAG:fg+=magband(v,blk,G,'cinzel-latin-700.ttf',.17)
    else:
        c=ACOL[kind];en=mat('en',c,.3,.12,coat=1,foil=1)
        ring(circ(.872,cy=.13),circ(.854,cy=.13),.0,.05,G);ring(circ(.838,cy=.13),circ(.822,cy=.13),.0,.035,en,.004)
        if kind=='check':fg=grp(eye(G,irismat('#ffe9a0','#1e8bff','#bfe8ff',.35),blk),TR(0,.12,.22,s=.94))
        elif kind=='sneak':
            a=grp(slabcard(.36,.54,blk,G,en),TR(.40,.14,.15,ry=16,rz=-12));fg=a+grp(eye(G,irismat('#fff2b0','#ffb300','#fff6cc',.35),blk,look=1),TR(-.24,.12,.42,s=.66))
        else:
            fg=grp(slabcard(.36,.54,blk,G,en),TR(-.24,.20,.12,rz=14,ry=10))+grp(slabcard(.36,.54,mat('iv','#f1dfc0',0,.35,coat=.6),G,en),TR(.24,.12,.24,rz=-14,ry=-10))+grp(arrows(G),TR(0,.18,-.10,s=.90))
        fg+=band(kind,None,blk,G,'cinzel-latin-700.ttf')
    fg+=nums(v,N,blk,'cinzel-latin-700.ttf',edge=G,z=.55)
    return fg
def crown(G,G2,gem):
    n=120;o=[];V=[];F=[];r=.62
    for i in range(n):
        a=2*np.pi*i/n;p=abs(((i/n*8)%1)-.5)*2;h=.36+.42*(p**1.7);k=1+.16*h
        V+=[(r*np.cos(a),0,r*np.sin(a)),(r*k*np.cos(a),h,r*k*np.sin(a))]
    F=[(2*i,2*((i+1)%n),2*((i+1)%n)+1,2*i+1) for i in range(n)];c=mesh('cr',V,F,G,True);s=c.modifiers.new('s','SOLIDIFY');s.thickness=.022;o.append(c)
    for y,rr_,m in((0,.026,G2),(.17,.017,G)):o.append(tube([((r+.015)*(1+.16*y)*np.cos(a),y,(r+.015)*(1+.16*y)*np.sin(a)) for a in np.linspace(0,2*np.pi,100)[:-1]],rr_,m,True))
    for i in range(8):
        a=2*np.pi*i/8;k=1+.16*.78
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.040,location=(r*k*np.cos(a),.82,r*k*np.sin(a)));q=bpy.context.object;bpy.ops.object.shade_smooth();q.data.materials.append(G);o.append(q)
    for i in range(16):
        a=2*np.pi*(i+.5)/16;bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.036,location=((r+.03)*np.cos(a),.09,(r+.05)*np.sin(a)));q=bpy.context.object;q.data.materials.append(gem);o.append(q)
    return grp(o,TR(0,-.38,.75,rx=24,ry=11,rz=-7,s=.96))

BACK=dict(bg=('#36dcc8','#0c9ea6','#0a5c90','#0b2c6c'),ray='#b8fff0',k=.14,p=('#ff6248','#ffcf58'),c='#0b2450',q=('#ff6248','#ffcf58'),med='#0a0810',rim=1)
def enamel(C,ray,rays=24,k=.30):
    H,W_=900,600;y,x=np.mgrid[1.5:-1.5:H*1j,-1:1:W_*1j];x=x*1.0;q=np.hypot(x,y);t=np.clip((q-.3)/1.35,0,1)+(fbm(H,W_,5,4,3)-.5)*.10;t=np.clip(t,0,1)*3
    L=np.array([lin(c) for c in C]);i=np.clip(t.astype(int),0,2);f=(t-i)[...,None];f=f*f*(3-2*f);a=L[i]*(1-f)+L[i+1]*f
    s=np.sin(np.arctan2(y,x)*rays);m=np.clip(s*q*9+.5,0,1)*np.clip(1.25-q*.62,0,1);return a*(1-k*m[...,None])+np.array(lin(ray))*k*m[...,None]
def leaf(a,r0,r1,w,n=18):
    L=[];R_=[];c,s=math.cos(a),math.sin(a)
    for i in range(n+1):
        t=i/n;k=w*math.sin(math.pi*t**.72);r=r0+(r1-r0)*t;L.append((r*c-k*s,r*s+k*c));R_.append((r*c+k*s,r*s-k*c))
    return L+R_[::-1][1:-1]
def goldback(P=BACK):
    """Rückseite Schwarzgold (seit Build 5): goldener Löwe in einer Sonne aus Schmelzblättern auf Türkis, schwarzer Lackrand wie vorn"""
    reset();env([((-.7,.75,.8),.42,.7,'#fff3e0',9,20),((.95,.1,.55),.18,1.0,'#ffd8a0',6,0),((0,-1,.5),.9,.2,'#ffb070',3,0),((.3,.9,.1),.5,.2,'#c9b8ff',5,0),((-.25,.1,1),.10,.5,'#fff3e0',1.2,25)],'#6a5a48','#2a1c14')
    G=mat('G','#ffc458',1,.22,foil=1);G2=mat('G2','#e89a34',1,.3,foil=.9);Gb=mat('Gb','#ffc860',1,.34,foil=1)
    Gs=mat('Gs','#ffd070',.8,.35,emit='#ffb030',es=.35,foil=1);en=lambda c,e=.16:mat('e'+c,c,.1,.16,coat=1,emit=c,es=e,foil=.8)
    T=enamel(P['bg'],P['ray'],k=P.get('k',.3));e=mat('feld','#808080',0,.3,coat=1,tex=T,foil=.5) if not P.get('rim') else mat('feld','#808080',0,.35,coat=.35,tex=T,foil=.5)
    n=e.node_tree;p=n.nodes['Principled BSDF'];tx=[q for q in n.nodes if q.type=='TEX_IMAGE'][0];n.links.new(tx.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.30 if P.get('rim') else .42
    area((-3,3.4,4.5),1.6,200,'#fff0da');area((3.5,-1,2),1.6,60,'#ffc080')
    lack=mat('lack','#07060c',0,.16,coat=1,foil=.25)
    if P.get('rim'):base(lack);curve([rr(.945,1.445,.113)],-.03,.034,e,.002)
    else:base(e)
    # Guilloche: hauchfeines Goldgeflecht
    if P.get('rim'):
        # Wellenkränze und feine Bögen statt dunkler Mondsicheln
        def arcs(f,r,m):
            seg=[]
            for j in range(721):
                t=2*math.pi*j/720;q=f(t);x,y=q*math.cos(t),q*math.sin(t);ok=abs(x)<.9 and abs(y)<1.4 and math.hypot(.905-abs(x),1.405-abs(y))>.41 and not(q>1.1 and abs(x)<.30)
                if ok:seg.append((x,y,.006))
                if (not ok or j==720) and seg:
                    if len(seg)>3:tube(seg,r,m,res=1)
                    seg=[]
        for h in(0,math.pi):arcs(lambda t:.95+.045*math.sin(24*t+h),.0034,G)
        arcs(lambda t:.885,.0045,G);arcs(lambda t:1.015,.0045,G)
        for h in(0,math.pi):arcs(lambda t:1.24+.05*math.sin(36*t+h),.0030,G)
        arcs(lambda t:1.31,.0038,G)
    ring(rr(.965,1.465,.125),rr(.945,1.445,.113),0,.05,G);ring(rr(.915,1.415,.095),rr(.908,1.408,.091),0,.03,G,.002)
    # Strahlen: feine Goldlinien, wechselnd lang mit Perle am Ende
    for i in range(48):
        a=2*math.pi*(i+.5)/48;r0=.60;c,s=math.cos(a),math.sin(a);r1=min((.88/abs(c)),(1.38/abs(s)),(1.02 if i%2 else 1.9))
        tube([(r0*c,r0*s,.008),(r1*c,r1*s,.008)],.004 if i%2 else .0055,G)
        if i%2 and r1>1.0:curve([circ(.014,16,r1*c,r1*s)],.0,.03,G,.005)
    # Ecken: Viertelfächer aus Schmelz
    ce=en(P['c']);qa,qb=(en(c) for c in P.get('q',P['p']));pa,pb=en(P['p'][0]),en(P['p'][1])
    for sx in(1,-1):
        for sy in(1,-1):
            X,Y=.905*sx,1.405*sy;A=math.pi/2*{(1,1):2,(-1,1):3,(-1,-1):0,(1,-1):1}[(sx,sy)]
            arc=lambda r,n=24:[(X+r*math.cos(A+math.pi/2*i/n),Y+r*math.sin(A+math.pi/2*i/n)) for i in range(n+1)]
            curve([arc(.40)+[(X,Y)]],.006,.02,ce,.003)
            for r,w in((.40,.009),(.30,.005),(.17,.006)):tube([(*q,.032) for q in arc(r)],w,G)
            for j in range(5):
                a=A+math.pi/2*(j+.5)/5;L=[(X+x,Y+y) for x,y in leaf(a,.17,.375,.030)];curve([L],.02,.03,qb if j%2==0 else qa,.005);tube([(*q,.036) for q in L],.0035,G,True,res=2)
            ring(arc(.11)+[(X,Y)],[(X+(x-X)*.6+.02*-sx,Y+(y-Y)*.6+.02*-sy) for x,y in arc(.11)+[(X,Y)]],.01,.03,G,.003)
    # Mähnensonne: drei Blattkränze
    for n_,r0,r1,w,m,z,o in((24,.40,.80,.050,pa,.03,0),(24,.40,.70,.046,pb,.07,.5),(24,.38,.585,.040,G,.12,0)):
        for i in range(n_):
            L=leaf(2*math.pi*(i+o)/n_,r0,r1,w);curve([L],z,.035,m,.008)
            if m is not G:tube([(*q,z+.036) for q in L],.0045,G,True,res=2)
    curve([circ(.47)],.10,.08,en(P['med'],.15),.01);ring(circ(.485),circ(.455),.12,.09,G,.01);ring(circ(.43),circ(.424),.16,.03,G,.002)
    for i in range(32):
        a=2*math.pi*i/32;curve([circ(.010,12,.4425*math.cos(a),.4425*math.sin(a))],.17,.03,G,.004)
    fg=[bust(Gb,(2.36 if P.get('rim') else 2.55),(-.02,.0,.34),(6,-8,0),.75,bumpk=.6,bright='#3a1606')]
    for s_ in(1,-1):
        fg+=[star3(0,1.14*s_,.03,.17,.045,.08,Gs),star3(0,1.14*s_,.02,.09,.03,.05,Gs,rot=45)]
        for sx in(1,-1):fg+=[star3(.20*sx,1.24*s_,.02,.055,.016,.03,Gs),star3(.27*sx,1.06*s_,.02,.04,.012,.03,Gs)]
    return fg
ART={}
def actions(kind,L,L2,en,irs,pup,cA,cB,edge,star,z0=.0,cy=.12):
    """gemeinsame Bildsprache: Auge | Auge + fremde Karte | zwei Karten im Tauschkreis"""
    if kind=='check':return grp(eye(L,irs,pup),TR(0,cy,z0+.22,s=.94))
    if kind=='sneak':return grp(slabcard(.36,.54,cA,edge,star),TR(.40,cy+.02,z0+.15,ry=16,rz=-12))+grp(eye(L,irs,pup,look=1),TR(-.24,cy,z0+.42,s=.66))
    return grp(slabcard(.36,.54,cA,edge,star),TR(-.24,cy+.08,z0+.12,rz=14,ry=10))+grp(slabcard(.36,.54,cB,edge,star),TR(.24,cy,z0+.24,rz=-14,ry=-10))+grp(arrows(L),TR(0,cy+.06,z0-.10,s=.90))
IR={'check':('#ffe9a0','#1e8bff','#bfe8ff'),'sneak':('#fff2b0','#ffb300','#fff6cc'),'switch':('#ffd0a0','#ff6a1a','#ffe0c0')}
# ================= 2 STERNENKRISTALL =================
def nebula(seed,pal,stars=700,dark=.5):
    h,w=1050,700;a=fbm(h,w,seed,6,2);b=fbm(h,w,seed+9,6,3);c=fbm(h,w,seed+5,5,2)
    from scipy.ndimage import map_coordinates,gaussian_filter
    y,x=np.mgrid[0:h,0:w];q=map_coordinates(b,[y+(a-.5)*420,x+(c-.5)*420],order=1,mode='reflect');q2=map_coordinates(a,[y+(q-.5)*300,x+(b-.5)*300],order=1,mode='reflect')
    n=lambda z:(z-z.min())/np.ptp(z);q,q2,c=n(q),n(q2),n(c);C=[np.array(lin(k)) for k in pal]
    o=C[0]*1.0+C[1]*(np.clip(q-.38,0,1)**1.4*2.6)[...,None]+C[2]*(np.clip(q2-.5,0,1)**1.6*4.5)[...,None]+C[3]*(np.clip(q*q2-.38,0,1)**1.5*9)[...,None]
    o*=(.35+.9*np.clip(1.25-np.hypot((x-w/2)/w*1.7,(y-h/2)/h*1.5),0,1))[...,None]
    R_=np.random.default_rng(seed);s=np.zeros((h,w))
    s[R_.integers(0,h,stars),R_.integers(0,w,stars)]=R_.random(stars)**4*9+.6;s=gaussian_filter(s,.8)*2.2
    t=np.zeros((h,w))
    for _ in range(14):
        cx,cy,L_,k=R_.integers(20,w-20),R_.integers(20,h-20),R_.uniform(6,20),R_.uniform(.8,2);dx,dy=np.abs(x-cx),np.abs(y-cy);t+=k*(np.exp(-dx/L_-dy/1.0)+np.exp(-dy/L_-dx/1.0)+np.exp(-(dx**2+dy**2)/9))
    return o+(s+t)[...,None]*np.array([.9,.95,1.])
def crystal(v):
    pal={0:('#070420','#5a1ec8','#e0409a','#ffd0a0'),3:('#030a24','#0f5fd0','#20c8c8','#c0fff0'),6:('#04061f','#1450d8','#3fb0ff','#e0f4ff'),9:('#120816','#8a3a10','#ffb020','#fff0b0'),11:('#14051a','#a02060','#ff7030','#ffe0b0'),12:('#020108','#2a0a50','#701830','#ff9040'),1:('#04062a','#2a3ad8','#8a5aff','#fff0c8'),2:('#12042a','#8a20b0','#ff5080','#ffd8b0'),4:('#030a1e','#0a7a8a','#5a50e0','#c8fff0'),5:('#04061f','#2040c8','#40a0e8','#e0f4ff'),7:('#120410','#7a1430','#ff5a20','#ffe0a0'),8:('#120816','#6a4a10','#e8a020','#fff0b0'),10:('#14051a','#7a2070','#ff6030','#ffe0b0')}.get(v,('#070420','#5a1ec8','#2090d0','#d0f0ff'))
    reset();env([((-.6,.8,.7),.35,.7,'#ffffff',7,15),((.9,.2,.6),.2,1,'#a070ff',6,0),((-.95,-.2,.5),.2,1,'#40d0ff',5,0),((.2,-1,.4),.8,.2,'#ff60b0',5,0),((.4,.9,.3),.5,.15,'#ffe0a0',5,0)],'#2a2060','#100830')
    NT=nebula(11+(v if isinstance(v,int) else 40+(len(v) if v!='back' else 0)),pal)
    if v=='back':NT=(NT+NT[::-1,::-1])*.75
    neb=mat('neb','#000000',0,.35,coat=0,etex=NT,es=.75,foil=.75);base(neb)
    chr_=mat('chr','#e6e4ff',1,.16,thin=420,foil=1);ch2=mat('ch2','#b8b0f0',1,.25,thin=300,foil=1);blk=mat('blk','#0a0820',.3,.18,coat=1,foil=.4);num=mat('num','#ffffff',0,.3,emit='#ffffff',es=.8,foil=.5)
    ring(rr(.957,1.457,.128),rr(.946,1.446,.119),0,.05,chr_);k=R(v if isinstance(v,int) else 3)
    area((-3,3,4),1.8,170,'#ffffff');area((3,-2,3),1.6,80,'#8a60ff')
    kind=ACT.get(v);fg=[]
    if v=='back':
        stl=mat('stl','#e8e6ff',.3,.3,emit='#c8d8ff',es=.7,foil=1);chr_=stl;L=[[46,118],[62,96],[82,102],[92,80],[80,58],[62,54],[100,126],[140,118],[160,140],[150,96]];E=[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,7],[7,8],[7,9],[9,3]]
        for s_ in(1,-1):
            P=[(s_*(x-104)/92,s_*(.98-(y-54)/92*1.0-.02)) for x,y in L]
            for a,b in E:fg.append(tube([(*P[a],.10),(*P[b],.10)],.0055,stl))
            for i,(x,y) in enumerate(P):fg.append(star3(x,y,.10,.075 if i%3 else .12,.02,.05,chr_))
        ring(circ(.30),circ(.287),0,.06,chr_,.004);ring(circ(.36),circ(.353),0,.04,ch2,.002);fg.append(star3(0,0,.12,.27,.04,.10,chr_));fg.append(star3(0,0,.10,.16,.05,.10,ch2,rot=45));return fg
    if v==0:
        l=mat('l','#e6e2ff',1,.33,thin=460,foil=1);fg=[bust(l,4.55,(0,.02,.30),(6,8,0),.75,bumpk=.6,bright='#1a0a50')]
        for r_,tl in((.98,68),(1.06,74)):fg+=grp([tube([(r_*math.cos(a),r_*math.sin(a),0) for a in np.linspace(0,2*np.pi,140)[:-1]],.007,chr_,True)],TR(0,-.05,.35,rx=-tl,ry=14))
    elif v==3:
        g=mat('gl','#a8f4ff',0,.03,trans=1,ior=1.45,foil=1);g2=mat('gl2','#c9a8ff',0,.03,trans=1,ior=1.45,foil=1);core=mat('core','#40e0ff',0,.5,emit='#48dcff',es=1.6)
        for i,(x,y,h,r_,rz,rx) in enumerate(((0,-.55,1.5,.15,0,8),(-.26,-.5,1.08,.105,24,4),(.27,-.5,1.18,.112,-21,6),(-.44,-.45,.74,.078,46,10),(.46,-.46,.78,.085,-44,10),(.10,-.55,.85,.085,-9,34),(-.13,-.55,.75,.078,12,38))):
            n=6;V=[(r_*.75*math.cos(a),0,r_*.75*math.sin(a)) for a in np.arange(n)*np.pi/3]+[(r_*math.cos(a),h*.70*(1+.05*math.sin(j*2.1)),r_*math.sin(a)) for j,a in enumerate(np.arange(n)*np.pi/3)]+[(k.uniform(-.03,.03),h,0),(0,-.06,0)]
            F=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]+[(n+j,n+(j+1)%n,2*n) for j in range(n)]+[((j+1)%n,j,2*n+1) for j in range(n)]
            c=mesh('x',V,F,(g,g2)[i%2]);b=c.modifiers.new('b','BEVEL');b.width=.008;b.segments=2;fg+=grp([c],TR(x,y,.45,rx=rx,ry=17*i,rz=rz))
            point((x*.6,y+.35,.42),1.6,'#50e0ff' if i%2==0 else '#c070ff')
        fg+=grp([tube([(.8*math.cos(a),.8*math.sin(a),0) for a in np.linspace(0,2*np.pi,140)[:-1]],.007,chr_,True)],TR(0,-.42,.45,rx=-74))
    elif v==12:
        h=600;y,x=np.mgrid[-1:1:h*1j,-1:1:h*1j];r_=np.hypot(x,y);A=np.arctan2(y,x);sp=fbm(h,h,4,5,4,1.);q=np.clip((r_-.42)/.05,0,1)*np.clip((1-r_)/.4,0,1)**1.4*(.45+1.1*np.sin(A*2+9*np.log(r_+.05)+sp*5)**2*sp*1.6+.4*np.sin(r_*90)**2)*(1+.9*np.cos(A-.3))
        T=q[...,None]**1.0*(np.array(lin('#ff5a10'))*2.2)+np.clip(q-.45,0,9)[...,None]*np.array(lin('#ffd9a0'))*3+np.exp(-((r_-.43)/.02)**2)[...,None]*3
        def disc(sz,strn):
            m=bpy.data.materials.new('disc');m.use_nodes=True;t=m.node_tree;t.nodes.clear();o_=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');tr=t.nodes.new('ShaderNodeBsdfTransparent');mx=t.nodes.new('ShaderNodeAddShader');ti=t.nodes.new('ShaderNodeTexImage');ti.image=img(T);ti.extension='CLIP';tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Generated'],ti.inputs[0]);t.links.new(ti.outputs[0],e.inputs[0]);e.inputs[1].default_value=strn;t.links.new(e.outputs[0],mx.inputs[0]);t.links.new(tr.outputs[0],mx.inputs[1]);t.links.new(mx.outputs[0],o_.inputs[0]);m['foil']=.9
            return mesh('d',[(-sz,-sz,0),(sz,-sz,0),(sz,sz,0),(-sz,sz,0)],[(0,1,2,3)],m)
        d=disc(1.30,1.1);bpy.context.view_layer.update();d.matrix_world=TR(0,.03,.45,rx=-68,ry=-16)@d.matrix_world
        d2=disc(.80,.55);bpy.context.view_layer.update();d2.matrix_world=TR(0,.03,.25,rx=8)@d2.matrix_world
        bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=.34,location=(0,.03,.45));q=bpy.context.object;bpy.ops.object.shade_smooth();q.data.materials.append(mat('void','#000000',0,.9,foil=0));q.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=0
        fg=[q]
    elif v in NEW:
        l=mat('l','#e6e2ff',1,.33,thin=460,foil=1);e1=mat('e1','#ffffff',0,.3,emit='#d8ecff',es=1.0,foil=1);e2=mat('e2','#ff70c8',0,.3,emit='#ff60c0',es=.8,foil=1);sp=mat('sp','#5a48d8',.55,.24,coat=1,thin=380,foil=1) if v==4 else mat('sp','#060312',.2,.1,coat=1,foil=.6)
        fg=extra(v,l if v==1 else chr_,mat('l2','#a8d8ff',1,.3,thin=520,foil=1),sp,e1,e2,l,'#1a0a50',('#5a14d8', '#ff3aa0', '#ffe0b0'),('#b060ff', '#d8f0ff'))
        if v in MAG:fg+=magband(v,blk,chr_,'outfit-latin-500.ttf',.16,1.25,.55)
    else:
        c=ACOL[kind];en=mat('en',c,.4,.12,coat=1,emit=c,es=.25,foil=1)
        ring(circ(.876,cy=.13),circ(.864,cy=.13),.0,.04,chr_);ring(circ(.79,cy=.13),circ(.774,cy=.13),.0,.035,en,.004)
        for j in range(24):a=j*math.pi/12;star3(.828*math.cos(a),.13+.828*math.sin(a),.02,.03,.012,.02,chr_)
        for a in(40,215):bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.042,location=(.87*math.cos(D2(a)),.13+.865*math.sin(D2(a)),.06));q=bpy.context.object;bpy.ops.object.shade_smooth();q.data.materials.append(en)
        fg=actions(kind,chr_,ch2,en,irismat(*IR[kind],.4),mat('pu','#05030f',0,.2,coat=1),mat('ca','#1a1450',.5,.15,coat=1,thin=350,foil=1),mat('cb','#e8e4ff',.6,.2,coat=1,thin=420,foil=1),chr_,en)
        fg+=band(kind,None,blk,chr_,'outfit-latin-500.ttf')
    return fg+nums(v,num,blk,'outfit-latin-500.ttf',edge=chr_,z=.55,size=.55,space=1.06)
# ================= 3 MARMOR & SMARAGD =================
def marbletex(seed,c0='#f3f0ea',c1='#7d7f88',gold=True):
    h,w=1050,700;a=fbm(h,w,seed,7,2,gain=.55);b=fbm(h,w,seed+3,6,2);n=lambda z:(z-z.min())/np.ptp(z);a,b=n(a),n(b)
    v=np.exp(-np.abs(a-.5)/.016)*b*1.3+np.exp(-np.abs(b-.46)/.03)*.35*a+np.clip(b-.55,0,1)*.5
    o=np.array(lin(c0))*(1-np.clip(v,0,1))[...,None]+np.array(lin(c1))*np.clip(v,0,1)[...,None];g=np.exp(-(np.abs(n(fbm(h,w,seed+8,6,2,gain=.52))-.52)/.0035)**2)*(b>.42);return o,g*1.
def malachite(seed):
    h,w=900,600;a=fbm(h,w,seed,4,2,gain=.35);k=.5+.5*np.sin(a*95);k=k*.7+.3*(.5+.5*np.sin(a*260));C0,C1,C2=(np.array(lin(x)) for x in('#02251c','#0a6a4c','#35b487'));return C0+(C1-C0)*np.clip(k*1.5,0,1)[...,None]+(C2-C1)*np.clip(k*1.6-.95,0,1)[...,None]
def leafwreath(m,r=.74,cy=.0,z=.12,n=15,m2=None,am=142):
    o=[]
    for s_ in(1,-1):
        o.append(tube([(s_*r*math.sin(D2(a)),cy-r*math.cos(D2(a)),z) for a in range(4,am+14,4)],.009,m))
        for i in range(n):
            a=D2(12+i*am/(n-1))
            for q in(-1,1):
                L_=.24-.05*i/n;x,y=s_*r*math.sin(a),cy-r*math.cos(a);d=math.atan2(math.sin(a),math.cos(a))+0;tx,ty=s_*math.cos(a),math.sin(a);ang=math.atan2(ty,tx)+s_*q*D2(34)*(1);V=[];F=[]
                for j in range(9):
                    t=j/8;wd=.036*math.sin(math.pi*t**.85)**.9;V+=[(L_*t,-wd,.0),(L_*t,0,.03*math.sin(math.pi*t)+.02*t),(L_*t,wd,.0)]
                for j in range(8):F+=[(3*j,3*j+3,3*j+4,3*j+1),(3*j+1,3*j+4,3*j+5,3*j+2)]
                l=mesh('lf',V,F,m2 if m2 and i%4==3 else m,True);b=l.modifiers.new('s','SOLIDIFY');b.thickness=.012;l.matrix_world=Matrix.Translation((x,y,z+.02+.02*(q>0)))@Matrix.Rotation(ang,4,'Z')@Matrix.Rotation(q*s_*.35,4,'X');o.append(l)
    return o
def marble(v):
    reset();env([((-.6,.8,.8),.6,.8,'#fff8ee',4.2,15),((.9,.1,.6),.25,1,'#ffe2b8',3,0),((0,-1,.6),.9,.2,'#cfe8ff',1.4,0),((.2,.2,1),1.2,1.2,'#ffffff',.3,0)],'#6a6a72','#3a3632')
    s=v if isinstance(v,int) else 30+(len(v) if v!='back' else 0);M,g=marbletex(s+2,*(('#0c0c10','#b8b4b0') if v==12 else ()));gl=np.array(lin('#d79a2e'))
    mm=mat('mar','#ffffff',0,.12,coat=1,tex=M*(1-g[...,None])+gl*g[...,None],foil=.3);G=mat('G','#f0b64a',1,.22,foil=1);G2=mat('G2','#c98a2a',1,.3,foil=1);ma=mat('mal','#ffffff',0,.1,coat=1,tex=malachite(s+1),foil=.35);dk=mat('dk','#04261c',0,.2,coat=1,foil=.4)
    area((-3.2,3.0,3.0),1.2,140,'#fff0dc');area((3,-2,3),2,14,'#ffd9a0');kind=ACT.get(v);base(ma)
    def arch(w_,y0,y1,n=40):return [(-w_,y0),(w_,y0)]+[(w_*math.cos(a),y1+w_*1.0*math.sin(a)) for a in np.linspace(0,math.pi,n)]
    if v=='back':
        hole=rr(.70,1.20,.10);curve([rr(1.02,1.52,.05),hole],0,.12,mm,.02);ring(hole,rr(.688,1.188,.092),.0,.07,G,.004);Gs=mat('Gs','#ffc45a',.85,.4,emit='#ff9a20',es=.2,foil=1);fg=[star3(0,0,.12,.36,.060,.10,Gs),star3(0,0,.10,.19,.04,.07,Gs,rot=45)]
        for s_ in(1,-1):
            fg+=grp(leafwreath(G,.50,.0,.08,7,am=66),TR(0,0,0,rz=0 if s_>0 else 180))
            fg.append(star3(0,.86*s_,.06,.17,.05,.08,Gs));fg+=[star3(x*s_,.92*s_,.04,.08,.024,.04,Gs) for x in(-.3,.3)]
        return fg
    if v==12:
        # zerbrochene Platte: Bruchstücke mit Goldadern
        from scipy.spatial import Voronoi
        r=R(7);pts=[(.05,.08)]+[(r.gauss(0,.34),r.gauss(.05,.5)) for _ in range(9)]+[(r.uniform(-1,1),r.uniform(-1.5,1.5)) for _ in range(13)];p=np.array(pts);q=np.concatenate([p]+[p*[sx,sy]+[ox,oy] for sx,sy,ox,oy in((-1,1,2.04,0),(-1,1,-2.04,0),(1,-1,0,3.04),(1,-1,0,-3.04))]);vo=Voronoi(q)
        lv=mat('lv','#000000',0,.4,etex=lava(5,('#3a1a00','#d08a10','#fff0b0'),4),es=1.8,foil=1);curve([rr(1.0,1.5,.05)],.0,.01,lv,.001);fg=[]
        for i in range(len(p)):
            P=vo.vertices[vo.regions[vo.point_region[i]]];c=P.mean(0);d=np.linalg.norm(p[i]-[.05,.05]);P=c+(P-c)*(1-min(.02/np.linalg.norm(P-c,axis=1).mean(),.2)*.8);o=curve([[tuple(x-c) for x in P]],-.05,.1,mm,.012);k=max(0,1-d/1.0)
            o.location=(c[0],c[1],.06+.10*k*r.random());o.rotation_euler=(r.uniform(-.22,.22)*k,r.uniform(-.22,.22)*k,r.uniform(-.12,.12)*k)
        ring(rr(.957,1.457,.128),rr(.944,1.444,.118),.1,.05,G)
        Gs=mat('Gs','#ffc45a',.85,.4,emit='#ff9a20',es=.2,foil=1);fg=grp([star3(0,0,0,.40,.066,.11,Gs)],TR(.05,.05,.40,rz=12))
        return fg+nums(v,mat('n','#fff0cc',.2,.25,coat=1,emit='#ffe3a8',es=.4),mm,'bodoni-moda-latin-600.ttf',edge=G,z=.55,size=.58,off=.002,space=1.02)
    kind=kind or(v in MAG and 'm') or None;hole=arch(.80,-1.18,.42) if not kind else circ(.80,cy=.13);curve([rr(1.02,1.52,.05),hole],0,.12,mm,.02)
    ring(hole,[(x*.980,(y-.13)*.980+.13) if kind else (x*.980,-.40+(y+.40)*.984) for x,y in hole],.0,.08,G,.005)
    ring(rr(.957,1.457,.128),rr(.946,1.446,.119),.1,.04,G)
    if v==0:
        st=mat('st','#f6f1ea',0,.32,coat=.35,sss=.05,foil=.3);fg=[bust(st,4.5,(0,.0,.30),(5,-9,0),.75,bumpk=.9,bright='#4a2c1c')];fg.append(star3(0,1.10,.4,.17,.045,.1,G))
    elif v==3:fg=leafwreath(G,.60,.0,.2,14,G2);st=mat('st','#f6f1ea',0,.3,coat=.4,sss=.1,foil=.3);fg+=[star3(0,.30,.25,.21,.06,.13,st),star3(-.21,-.12,.25,.21,.06,.13,st),star3(.21,-.12,.25,.21,.06,.13,st)]
    elif v in NEW:
        st=mat('st','#f6f1ea',0,.32,coat=.35,sss=.05,foil=.3);gl=mat('gl','#ffc040',.2,.3,coat=1,emit='#ffa820',es=.8,foil=1);wh=mat('wh','#f6f1ea',0,.25,coat=.6,foil=.4)
        fg=extra(v,G,wh if v in(1,4,'pranke','komet') else G2,mat('sph','#ffffff',0,.12,coat=1,tex=marbletex(4)[0],foil=.3) if v==4 else mat('on','#0a0c0e',.1,.12,coat=1,foil=.5),gl,wh,st,'#4a2c1c',('#a83a08', '#ffa020', '#fff0b0'),('#ffa428', '#fff0c0'),cy=.02)
        if v in MAG:fg+=magband(v,dk,G,'bodoni-moda-latin-600.ttf',.18)
    else:
        c=ACOL[kind];en=mat('en',c,.2,.12,coat=1,foil=1);ring(circ(.765,cy=.13),circ(.748,cy=.13),.0,.04,en,.004)
        fg=actions(kind,G,G2,en,irismat(*IR[kind],.25),mat('pu','#06120e',0,.2,coat=1),dk,mm,G,en,.05)
        fg+=band(kind,None,dk,G,'bodoni-moda-latin-600.ttf')
    return fg+nums(v,mat('n','#0a2a1e',0,.2,coat=1),mm,'bodoni-moda-latin-600.ttf',edge=G,z=.55,size=.58,off=.002,space=1.02)
def bolt(z,m,z0=.10,t=.12,rise=.11):
    """geschliffener Blitz: jede Kante läuft schräg auf einen Grat zu"""
    P=np.array(z);n=len(P);A=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n));sg=1 if A>0 else -1;Q=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];u=(b-a)/np.linalg.norm(b-a);w=(c-b)/np.linalg.norm(c-b);n1=np.array([-u[1],u[0]])*sg;n2=np.array([-w[1],w[0]])*sg;q=(n1+n2)/max(1+n1@n2,.35);Q.append(b+q*.07)
    V=[(x,y,z0) for x,y in P]+[(x,y,z0+t) for x,y in P]+[(x,y,z0+t+rise) for x,y in Q];F=[]
    for i in range(n):j=(i+1)%n;F+=[(i,j,n+j,n+i),(n+i,n+j,2*n+j,2*n+i)]
    F.append(tuple(range(2*n,3*n)));o=mesh('bolt',V,F,m);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
# ================= 4 NEON-NACHT =================
def neon(v):
    A,B={0:('#ff2a9a','#18d0ff'),3:('#ff2a9a','#18d0ff'),6:('#2a8cff','#30e0ff'),9:('#ffb400','#ff3a80'),11:('#ff6a1a','#ff2a9a'),12:('#a040ff','#ff2040'),1:('#ffd040','#ff3a90'),2:('#ff3a70','#ffb030'),4:('#20e0b0','#7a50ff'),5:('#2a6cff','#30e0ff'),7:('#ff5a1a','#ffc030'),8:('#ffb400','#ff3a80'),10:('#ff6a1a','#ff2a9a'),**{k:('#b060ff','#ff40c0') for k in MAG}}.get(v,('#ff2a9a','#18d0ff'))
    reset(st=1);env([((-1,.25,.35),.25,1.2,A,9,0),((1,.25,.35),.25,1.2,B,9,0),((0,1,.5),.5,.12,'#ffffff',5,0),((0,-1,.4),.7,.12,'#6a30ff',5,0),((-.3,.5,1),.08,.4,'#ffffff',2.0,20),((.25,-.35,1),.5,.12,A,1.6,-25)],'#1a1430','#0a0818')
    bk=mat('bk','#08070f',.2,.24,coat=1,foil=.4);base(bk);chrm=mat('chrm','#c8c6dc',1,.18,foil=1);dc=mat('dc','#3a3848',1,.22,foil=1);TA=mat('ta',A,0,.5,emit=A,es=2.6,foil=.2);TB=mat('tb',B,0,.5,emit=B,es=2.6,foil=.2);TW=mat('tw','#ffffff',0,.4,emit='#ffffff',es=1.25,foil=.2);W_=mat('wh','#ffffff',0,.4,emit='#ffffff',es=1.0,foil=.2)
    # Wabenrelief
    hx=mat('hx','#12101e',.6,.3,coat=.6,foil=.6);k=R(5)
    for i in range(-7,8):
        for j in range(-9,10):
            x=i*.156;y=j*.18+(.09 if i%2 else 0)
            if abs(x)<.9 and abs(y)<1.40:curve([[(x+.092*math.cos(q*math.pi/3),y+.092*math.sin(q*math.pi/3)) for q in range(6)]],k.uniform(-.03,.03),.05,hx,.008,res=1)
    P=rr(.945,1.445,.12,14);n=len(P);h=n//2
    tube([(x,y,.09) for x,y in P[n//8:n//8+h-1]],.008,TA);tube([(x,y,.09) for x,y in (P+P)[n//8+h:n//8+n-1]],.008,TB)
    kind=ACT.get(v);fg=[]
    if v=='back':
        for r_,m,ro in((.80,TA,0),(.62,TB,45),(.44,TA,0),(.26,TB,45)):fg.append(tube([(x,y*1.25,.14) for x,y in starp(r_,r_*.5,4,rot=90+ro)],.007,m,True))
        fg.append(star3(0,0,.12,.2,.05,.14,chrm))
        for s_ in(1,-1):
            for i in range(3):tube([(-.30+.12*i,s_*(1.14+.06*i),.08),(0,s_*(1.26+.06*i-.12*0),.08),(.30-.12*i,s_*(1.14+.06*i),.08)],.006,TA if s_>0 else TB)
        return fg
    if v==0:
        ln=mat('ln','#8a88a0',1,.25,foil=1);fg=[bust(ln,4.55,(0,.0,.34),(6,9,0),.75,bumpk=.6,bright='#0a0818')]
        tube([(.88*math.cos(a),.05+.88*math.sin(a),.12) for a in np.linspace(D2(95),D2(265),60)],.010,TA);tube([(.88*math.cos(a),.05+.88*math.sin(a),.12) for a in np.linspace(D2(-85),D2(85),60)],.010,TB)
        area((-3.2,.6,1.2),1.6,120,A);area((3.2,.6,1.2),1.6,120,B)
    elif v==3:   # Pranke
        def pad(x,y,a,b,ro,m):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(chrm);o.scale=(a*.84,b*.92,.13);o.location=(x,y,.18);o.rotation_euler=(0,0,D2(ro))
            t=tube([(1.0*math.cos(q)*(a+.05),math.sin(q)*(b+.05),0) for q in np.linspace(0,2*np.pi,60)[:-1]],.008,m,True);t.location=(x,y,.13);t.rotation_euler=(0,0,D2(ro));return [o,t]
        for x,y,a,b,ro,m in((-.53,.22,.145,.21,22,TA),(-.20,.56,.15,.225,7,TA),(.20,.56,.15,.225,-7,TB),(.53,.22,.145,.21,-22,TB)):
            fg+=pad(x,y,a,b,ro,m);cl=[(x+math.sin(D2(-ro))*(b+.02)-.022,y+b*.86),(x+math.sin(D2(-ro))*(b+.02)+.022,y+b*.86),(x+math.sin(D2(-ro))*(b+.22),y+b+.20)];fg.append(curve([cl],.17,.06,chrm,.018))
        bp=[];
        for i in range(90):
            q=2*math.pi*i/90;rad=.36*(1+.13*math.cos(3*q+math.pi/2*1)+.03*math.cos(2*q));bp.append((rad*1.08*math.cos(q),-.34+rad*.86*math.sin(q)))
        o=curve([bp],.0,.36,chrm,.16,res=12);fg.append(o);c=np.mean(bp,0);fg.append(tube([(c[0]+(x-c[0])*1.16,c[1]+(y-c[1])*1.17,.13) for x,y in bp],.008,TA,True))
    elif v==12:
        z=[(.16,1.02),(-.40,-.02),(-.06,-.02),(-.26,-.98),(.42,.20),(.06,.20),(.36,1.02)];c=np.array([.04,.09]);sp=[(.27,.98,.30),(-.02,.12,.42),(.13,.06,.42),(-.24,-.90,.22)];fg=[bolt(z,chrm)];fg.append(tube([(c[0]+(x-c[0])*1.22,c[1]+(y-c[1])*1.10,.10) for x,y in z],.009,TA,True))
        r=R(4)
        for sx in(1,-1):
            x,y=.5*sx,.75*sx;Q=[(x,y,.1)]
            for i in range(9):x+=r.uniform(-.13,.13)+.01*sx;y-=.15*sx;Q.append((max(-.8,min(.8,x)),y,.1))
            fg.append(tube(Q,.005,TB))
    elif v in NEW:
        ln=mat('ln','#8a88a0',1,.25,foil=1);area((-3.2,.6,1.2),1.6,60,A);area((3.2,.6,1.2),1.6,60,B)
        fg=extra(v,chrm,mat('c2','#8a88a0',1,.25,foil=1),dc if v==4 else mat('on','#040308',.2,.12,coat=1,foil=.6),TA,TB,ln,'#0a0818',('#d8102a', '#ff7a10', '#fff08a'),('#ff2a9a', '#40d8ff'),(TA,TB))
        if v in MAG:fg+=magband(v,bk,dc,'exo-2-latin-600.ttf',.175,1.18,1.2)
    else:
        c=ACOL[kind];en=mat('en',c,0,.4,emit=c,es=1.6,foil=.4)
        ring(circ(.88,cy=.13),circ(.862,cy=.13),.0,.05,dc,.006);tube([(.76*math.cos(a),.13+.76*math.sin(a),.09) for a in np.linspace(0,2*np.pi,100)[:-1]],.009,mat('tc',c,0,.5,emit=c,es=2.6,foil=.2),True)
        fg=actions(kind,chrm,dc,en,irismat(*IR[kind],.6),mat('pu','#030208',0,.2,coat=1),mat('ca','#15121f',.6,.2,coat=1,foil=.8),mat('cb','#d8d6ea',.8,.2,coat=1,foil=1),en,en)
        fg+=band(kind,None,bk,dc,'exo-2-latin-600.ttf')
    return fg+nums(v,W_,bk,'exo-2-latin-600.ttf',edge=mat('ne',A,0,.5,emit=A,es=2.2,foil=.2),z=.55,size=.60,space=1.04)
# ================= 5 SAVANNEN-DIORAMA =================
def skytex(cols,seed=1,stars=0,clouds=.25):
    h,w=1050,700;t=np.linspace(0,1,h)[:,None,None];C=np.array([lin(c) for c in cols]);p=np.linspace(0,1,len(cols));o=np.stack([np.interp(t[:,0,0],p,C[:,i]) for i in range(3)],-1)[:,None]*np.ones((1,w,1))
    from scipy.ndimage import zoom,gaussian_filter
    f=fbm(h,w,seed,6,1,asp=6.,gain=.55);k=np.clip((f-.52)/.2,0,1)[...,None]*clouds;o=o*(1-k)+k*np.array(lin(cols[-1]))*1.15
    if stars:
        r=np.random.default_rng(seed);s=np.zeros((h,w));yy=(r.random(stars)**1.5*h*.7).astype(int);s[yy,r.integers(0,w,stars)]=r.random(stars)**3*9+.8;o=o+gaussian_filter(s,.8)[...,None]*2.2
    return o
def ridge(seed,y,amp,m,z,rough=5,h=.05,x0=None):
    r=np.random.default_rng(seed);n=240;x=np.linspace(-1.05,1.05,n);f=sum(amp/2**k*np.interp(np.linspace(0,2*2**k,n),np.arange(2*2**k+2),r.random(2*2**k+2)-.5) for k in range(rough));from_=y+f
    curve([[(-1.05,-1.55)]+[(a,b) for a,b in zip(x,from_)]+[(1.05,-1.55)]],z,h,m,.004,res=1);return lambda q:np.interp(q,x,from_)
def acacia(x,y,s,m,z,seed=0,h=.03):
    r=R(seed);o=[]
    def limb(a,b,w0,w1,bend):
        a,b=np.array(a),np.array(b);d=b-a;q=np.array([-d[1],d[0]]);P=[a+d*t+q*bend*math.sin(math.pi*t) for t in np.linspace(0,1,12)];L=[];Rr=[]
        for i,p in enumerate(P):
            w=(w0+(w1-w0)*i/11)*s;n=q/np.hypot(*q);L.append(tuple(p+n*w));Rr.append(tuple(p-n*w))
        o.append(curve([L+Rr[::-1]],z,h,m,.002,res=1))
    j=(x+.03*s,y+.42*s);limb((x,y-.02),j,.035,.022,.08);tops=[]
    for i in range(6):
        t=(x+(-.46+.185*i+r.uniform(-.03,.03))*s,y+(.78+r.uniform(-.05,.05)-abs(i-2.5)*.03)*s);limb(j,t,.017,.006,r.uniform(-.15,.15));tops.append(t)
    for i,t in enumerate(tops+[(x-.2*s,y+.86*s),(x+.18*s,y+.87*s),(x,y+.9*s)]):
        n=54;w,hh=r.uniform(.20,.29)*s,r.uniform(.045,.07)*s;P=[]
        for a in range(n):
            q=2*math.pi*a/n;k=1+r.uniform(-.16,.16);P.append((t[0]+w*k*math.cos(q),t[1]+hh*k*math.sin(q)*(1.3 if math.sin(q)>0 else .7)))
        o.append(curve([P],z+.004*i,h,m,.002,res=1))
    return o
def grass(m,z,y=-1.5,n=150,hh=.45,seed=1,gap=None):
    r=R(seed);o=[];V=[];F=[]
    for i in range(n):
        x=r.uniform(-1.02,1.02);h=hh*r.uniform(.45,1.1);b=r.uniform(-.22,.22)*h*2;w=r.uniform(.006,.014);k=len(V);zz=z+r.uniform(0,.05)
        for j in range(7):
            t=j/6;c=x+b*t*t;V+=[(c-w*(1-t),y+h*t,zz),(c+w*(1-t),y+h*t,zz)]
        F+=[(k+2*j,k+2*j+1,k+2*j+3,k+2*j+2) for j in range(6)]
        if r.random()<.22:
            c=x+b;P0=len(V);V+=[(c-.012,y+h-.05,zz+.01),(c+.010,y+h-.05,zz+.01),(c+b*.1+.014,y+h+.03,zz+.01),(c+b*.18,y+h+.10,zz+.01),(c+b*.1-.012,y+h+.02,zz+.01)];F.append(tuple(range(P0,P0+5)))
    return mesh('gr',V,F,m)
def savanna(v):
    SK={0:(('#3a1450','#a02a5a','#ff6a2a','#ffc04a'),'#fff0b0','#ffb040',0),3:(('#050a2a','#12265e','#2f5f9a','#8ab8d0'),'#fffbe6','#9ac8ff',420),6:(('#041a3a','#0a4a80','#2a90b8','#a0e0e0'),'#d8f6ff','#60c0ff',160),9:(('#140a20','#4a2410','#b86a10','#ffd060'),'#fff0b0','#ffc040',120),11:(('#2a0a3a','#8a1a4a','#f05a2a','#ffb060'),'#ffe0b0','#ff8a40',0),12:(('#07080f','#1a1c30','#3c3550','#7a5a60'),'#a0a8d0','#8a90ff',0),1:(('#0a0a34','#3a2a80','#b05a98','#ffb090'),'#fff4d8','#c0a0ff',260),2:(('#2a1a60','#c0506a','#ff9a50','#ffe0a0'),'#fff6d0','#ffc070',0),4:(('#40102a','#b03030','#ff7a20','#ffd050'),'#ffe890','#ffa030',0),5:(('#052038','#106a80','#3ab0a8','#b8f0d8'),'#e8fff0','#70e0e0',120),7:(('#04061c','#0c1238','#2a2458','#7a3a50'),'#c8d4ff','#ff9040',420),8:(('#1c0e10','#5a3414','#c88420','#ffe080'),'#fff4c0','#ffd050',60),10:(('#30081c','#a02a30','#ff6a28','#ffc070'),'#ffe8c0','#ff9a40',0),**{k:(('#080420','#2a1660','#7a3aa0','#f090b0'),'#f4e0ff','#c080ff',360) for k in MAG}}
    cols,sunc,lc,ns=SK.get(v,(('#1a1040','#6a2050','#e0602a','#ffc060'),'#fff0b0','#ffb040',0))
    reset();env([((-.7,.75,.8),.42,.7,'#fff0d0',7,20),((.95,.1,.5),.2,1.0,cols[3],5,0),((-.95,0,.4),.2,1.0,cols[2],4,0),((0,-1,.5),.9,.16,cols[2],2,0),((.3,.3,1),.8,.8,cols[1],.8,0)],cols[1],cols[0]);s=v if isinstance(v,int) else 50+len(v);SKT=skytex(cols,s+3,ns,.35 if v!=12 else .8)
    if v=='back':
        N_=skytex(('#050a2a','#12265e','#2f5f9a','#8ab8d0'),9,420,.3);D_=skytex(('#3a1450','#a02a5a','#ff6a2a','#ffc04a'),4,0,.35);SKT=np.concatenate([D_[:1050:2],N_[:1050:2][::-1,::-1]])
    sky=mat('sky','#000000',0,.6,etex=SKT,es=.9,foil=.55);curve([rr(1.02,1.52,.05)],-.30,.02,sky,.002)
    mix=lambda a,b,t:tuple(np.array(lin(a))*(1-t)+np.array(lin(b))*t);P=lambda i:mat('p%d'%i,(lambda c:c)(mix(cols[2],'#0a0612',(.35,.58,.78,.92)[i])),0,.75,bump=.25,bscale=90,foil=.12)
    G=mat('G','#f5bb55',1,.24,foil=1);ink=mat('ink','#0b0713',0,.5,coat=.4,foil=.15);num=mat('num','#fff3d8',0,.35,emit='#ffeccb',es=.7,foil=.3);kind=ACT.get(v)
    area((-1.5,2.8,2.2),1.2,70,lc,(0,-.3,0));area((2,1.5,3),2,32,'#ffffff')
    def disc(r_,y,x=0,z=-.24,es=1.5,rings=3):
        curve([circ(r_,cx=x,cy=y)],z,.03,mat('sun',sunc,0,.5,emit=sunc,es=es,foil=.8),.006)
        for i in range(rings):
            q=r_+.10*(i+1)+.03*i*i;c=mix(cols[2],cols[3],.75-.2*i);curve([circ(q,cx=x,cy=y)],z-.018*(i+1),.012,mat('halo',c,0,.7,emit=c,es=.55-.12*i,foil=.6),.003)
    if v=='back':
        def half(objs_before,s_):
            new=[o for o in bpy.data.objects if o not in objs_before and o.type in('CURVE','MESH')]
            if s_<0:grp(new,TR(rz=180))
        for s_ in(1,-1):
            b=set(bpy.data.objects);cb=('#ff6a2a','#2f6aa8')[s_<0];P=lambda i:mat('q',mix(cb,'#0a0612',(.35,.58,.78,.92)[i]),0,.75,foil=.12)
            f=ridge(3,-.02+.55*0-.0,.10,P(1),-.20) if 0 else None
            curve([circ(.42,cy=.66)],-.24,.03,mat('sun','#fff0b0' if s_>0 else '#dfeaff',0,.5,emit='#ffd880' if s_>0 else '#bcd4ff',es=1.3,foil=.8),.006)
            for i,(y,m) in enumerate(((.42,P(0)),(.28,P(1)),(.14,P(2)))):
                r=np.random.default_rng(4+i);x=np.linspace(-1.05,1.05,160);fz=y+sum(.10/2**k*np.interp(np.linspace(0,3*2**k,160),np.arange(3*2**k+2),r.random(3*2**k+2)-.5) for k in range(4));curve([[(-1.05,0)]+list(zip(x,fz))+[(1.05,0)]],-.20+.07*i,.05,m,.004)
            acacia(-.50,.36,.62,P(3),-.07,3);acacia(.62,.22,.42,P(3),0,8);[curve(svg('lion',.12,.215,.26,flip=False),.0,.04,P(3),.003)]
            half(b,s_)
        fg=[ring(circ(.24),circ(.229),.06,.04,G,.004),star3(0,0,.12,.2,.036,.06,mat('Gs','#ffc45a',.85,.4,emit='#ff9a20',es=.25,foil=1)),curve([circ(.22)],.04,.04,ink,.005)];ring(rr(.957,1.457,.128),rr(.946,1.446,.119),.05,.05,G);tube([(-.945,0,.06),(.945,0,.06)],.006,G);return fg
    frame=ring(rr(.957,1.457,.128),rr(.946,1.446,.119),.30,.05,G);fg=[frame]
    if v==0:
        disc(.78,.18);ridge(2,-.55,.22,P(0),-.20);f=ridge(5,-.78,.16,P(1),-.13);acacia(-.74,f(-.74),.62,P(2),-.12,4);acacia(.78,f(.78),.5,P(2),-.12,6)
        br=mat('br','#ffc050',1,.34,foil=.95);fg.append(bust(br,4.2,(0,.02,.20),(4,-12,0),.7,bumpk=.7,bright='#240a10'));area((0,1.8,-.1),1.5,60,'#ffb050',(0,0,.3));fg+=[grass(P(3),.40,-1.5,190,.62,3)]
    elif v==3:
        disc(.66,.20,.05,es=1.0);ridge(8,-.05,.25,P(0),-.20);f=ridge(9,-.32,.14,P(1),-.13);acacia(-.62,f(-.62),.95,P(3),-.10,2);acacia(-.88,f(-.88),.55,P(2),-.12,5)
        g=lambda x:-.62;rk=curve([[(-1.05,-1.55),(-1.05,-.92),(-.8,-.78),(-.52,-.44),(-.46,-.36),(-.2,-.33),(.44,-.30),(.56,-.36),(.52,-.44),(.66,-.70),(.92,-.88),(1.05,-1.0),(1.05,-1.55)]],.0,.10,P(3),.02);fg.append(curve(svg('lion',-.0,-.33,.66),.12,.06,P(3),.012));fg.append(grass(P(3),.38,-1.5,170,.5,8))
        fg.append(curve(svg('giraffe',.80,float(f(.8))-.03,.36),-.06,.02,P(2),.002))
    elif v==12:
        for i,(x,y,k) in enumerate(((-.5,.95,.42),(.0,1.05,.5),(.5,.93,.44),(-.75,.75,.3),(.78,.72,.32),(-.25,.72,.33),(.28,.74,.35))):
            r=R(i);Q=[]
            for a in range(120):q=2*math.pi*a/120;bb=k*(1+.16*abs(math.sin(q*3.5+i)))*(1 if math.sin(q)>0 else .8);Q.append((x+bb*math.cos(q)*1.15,y+bb*math.sin(q)*.52))
            curve([Q],-.235+.024*i,.03,mat('cl',mix('#59567a','#1a1a2c',.15+.06*i),0,.8,bump=.2,foil=.2),.012)
        blt=mat('blt','#fff2c0',0,.4,emit='#ffe9a0',es=3.4,foil=.8);bz=[(.10,.66),(-.17,.0),(.02,.03),(-.16,-.66),(.23,.17),(.045,.14),(.24,.66)];fg.append(curve([bz],.16,.05,blt,.012));fg.append(ring([(.03+(x-.03)*1.13,(y-.05)*1.045+.05) for x,y in bz],bz,.13,.04,G,.003));point((0,0,.5),9,'#ffe0a0')
        ridge(2,-.42,.22,P(0),-.10);f=ridge(5,-.66,.16,P(1),-.05);acacia(-.62,f(-.62),.8,P(2),-.02,4);acacia(.62,f(.62),.62,P(2),-.02,6);fg.append(grass(P(3),.38,-1.5,220,.62,3))
    elif v==4:
        disc(.62,-.02,.0,es=1.3);ridge(2,-.40,.18,P(0),-.20);f=ridge(5,-.62,.10,P(1),-.13);acacia(.62,f(.62),1.05,P(3),-.09,4);acacia(-.86,f(-.86),.6,P(2),-.11,7)
        g=ridge(7,-.74,.05,P(3),-.02);fg+=[curve(svg('elephant',-.22,float(g(-.22))-.02,.62),.10,.06,P(3),.010),curve(svg('elephant',.30,float(g(.3))-.02,.34),.06,.05,P(3),.006),curve(svg('giraffe',-.74,float(g(-.74))-.02,.62),.02,.04,P(3),.004),grass(P(3),.38,-1.5,170,.55,4)]
    elif v in NEW:
        disc(.80,.13,es=.75 if v!=7 else .25,rings=2);ridge(2,-.38,.22,P(0),-.20);f=ridge(5,-.60,.16,P(1),-.13);acacia(-.76,f(-.76),.55,P(2),-.10,4);acacia(.76,f(.76),.6,P(2),-.10,6)
        br=mat('br','#ffc050',1,.34,foil=.95);gl=mat('gl','#ffc040',0,.3,coat=1,emit='#ffa820',es=.9,foil=1);e2=mat('e2','#ff7a50',0,.3,coat=1,emit='#ff6a40',es=.6,foil=.9)
        fg+=extra(v,G,mat('c2','#c98a2a',1,.3,foil=1) if v!=7 else mat('lg','#3a1c10',0,.7,bump=.4),mat('on','#0a0610',.1,.15,coat=1,foil=.5),gl,e2,br,'#240a10',('#b01a06', '#ff8210', '#ffee90'),('#ff7a30', '#ffe8b0'));fg.append(grass(P(3),.36,-1.5,170,.5,sum(map(ord,str(v)))))
        if v==7:point((0,-.2,.8),10,'#ff8a30')
        if v in MAG:fg+=magband(v,ink,G,'marcellus-latin-400.ttf',.17)
    else:
        c=ACOL[kind];disc(.80,.13,es=.55,rings=2);ridge(2,-.38,.22,P(0),-.20);f=ridge(5,-.60,.16,P(1),-.13);acacia(-.76,f(-.76),.55,P(2),-.10,4);acacia(.76,f(.76),.6,P(2),-.10,6);en=mat('en',c,.2,.15,coat=1,emit=c,es=.35,foil=1)
        ring(circ(.858,cy=.13),circ(.843,cy=.13),-.02,.04,G);ring(circ(.826,cy=.13),circ(.812,cy=.13),-.02,.03,en,.004)
        fg+=actions(kind,G,G,en,irismat(*IR[kind],.4),mat('pu','#0a0508',0,.2,coat=1),ink,mat('cb','#f3e4c8',0,.4,coat=.5),G,en,.05)
        fg+=band(kind,None,ink,G,'marcellus-latin-400.ttf');fg.append(grass(P(3),.30,-1.52,170,.52,v))
    return fg+nums(v,num,ink,'marcellus-latin-400.ttf',edge=G,z=.55,size=.58,off=.006)
DECKS=dict(gold=gold,crystal=crystal,marble=marble,neon=neon,savanna=savanna)
