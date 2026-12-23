from scene import *
import sys
# Rendert das App-Icon in Blender. Einmalig: pip install bpy==5.3.1 scikit-image scipy pillow (Python 3.13), dann in diesem Ordner:
#   python head.py                                        Loewenkopf formen
#   LENS=77 python render.py card 1024 100                       -> card_p.png  = icon.png
#   MODE=fg LENS=67 SUF=FG python render.py card 1024 80  -> cardFG.png  = vorne.png (freigestellt)
#   MODE=bg LENS=67 SUF=BG python render.py card 1024 8   -> cardBG_p.png = grund.png
# Danach aus lionstar/: node tools/icon.mjs
import os;OUT=os.path.dirname(os.path.abspath(__file__));FAC=int(os.environ.get('FAC','0'));V=sys.argv[1];res=int(sys.argv[2]) if len(sys.argv)>2 else 560;spp=int(sys.argv[3]) if len(sys.argv)>3 else 40
s=reset();world((.02,.015,.05),.6)
cam=((-.9,-7,.35),(0,0,.0),122);ex=0
if V=='onyx':   # black face, golden mane
    g0=mat('g0','#d8801c',1,.27,bump=0);g1=mat('g1','#ffb640',1,.24,bump=0);f=mat('f','#0d0918',0,.40,coat=.25)
    mats=[g0,g1,g1,g1];nose=mat('n','#ffb640',1,.25);bg=('#5b2cc4','#0a0520');iris='#ff7a00';es=2.8
    L=[((-3,-4.5,3),2.6,960,'#fff0d8'),((3.2,1.6,1.8),2,420,'#7a4cff'),((-3.2,1.8,0),1.6,240,'#ffb050'),((2.5,-4,-1.5),2.6,260,'#8a5cff'),((-1,-3,-3.5),2.4,240,'#ff9a50'),((0,-.5,4),1.6,260,'#ffe0b0')]
core='#ffd23a'
if V=='close':  # extreme close-up: black face, anodised violet/magenta mane
    g0=mat('g0','#5a1ae0',1,.26);g1=mat('g1','#a03cff',1,.24);f=mat('f','#0d0918',0,.40,coat=.25)
    mats=[g0,g0,g1,g1];nose=mat('n','#a03cff',1,.25);bg=('#ff4a6a','#5a0a70');iris='#ff7a00';es=2.4
    L=[((-3,-4.5,3),2.4,560,'#ffe0d8'),((3.4,-.4,1.8),2.2,360,'#ff5a4a'),((-3.2,1.8,0),1.8,300,'#ff2e80'),((1.5,-4,-3),2.4,330,'#5a70ff'),((0,-.5,4),1.6,420,'#ff9ad0')]
    cam=((.9,-7,.2),(.33,0,.04),160)
if V=='gold':
    g0=mat('g0','#b8580c',1,.30);g1=mat('g1','#ffa824',1,.25);f=mat('f','#ffbe4a',1,.36);mats=[g0,g0,g1,g1];nose=mat('n','#0c0612',0,.25,coat=1);bg=('#6a2bf0','#0c0526');iris='#20c8ff';core='#c8fbff';es=2.0
    L=[((-3,-4.5,3),2.4,560,'#fff0d8'),((3.2,1.2,1.8),2,520,'#7a3cff'),((-3.2,1.8,0),1.6,240,'#ff5a90'),((2.5,-4,-1.5),2.6,130,'#6a4cff'),((-1,-3,-3.5),2.4,120,'#ff8a40'),((0,-.5,4),1.6,260,'#ffe0b0')]
    cam=((-.9,-7,.35),(0,0,.0),108)
CARD=V=='card'
if CARD:
    g0=mat('g0','#d8801c',1,.27);g1=mat('g1','#ffb640',1,.24);f=mat('f','#ffc050',1,.30);mats=[g0,g1,g1,g1];nose=mat('n','#1a0f08',0,.3,coat=1);bg=('#ff4a78','#4a0a80');iris='#ff7a00';es=1.8
    L=[((-3.4,-2.2,3.2),1.8,680,'#fff0d8'),((-1,-6,-3.5),2,160,'#ffc080'),((3.2,-2,1.8),1.8,150,'#d0a0ff'),((-3.2,1.2,-1),1.6,130,'#ffb060'),((0,-1,4),1.6,260,'#ffe0b0')]
    cam=((0,-7,.0),(.05,0,-.02),82)
s.view_settings.exposure=ex
H=npz('head',f)
if FAC:
    d=H.modifiers.new('d','DECIMATE');d.ratio=FAC/len(H.data.polygons);d.use_symmetry=True;d.symmetry_axis='X';H.data.polygons.foreach_set('use_smooth',[False]*len(H.data.polygons));b=H.modifiers.new('b','BEVEL');b.width=.006;b.segments=2;b.limit_method='ANGLE';b.angle_limit=.15
npz('nose',nose);mane(mats,layers=[(36,.60,.64,.02,.80,.115,.09,.06,.42),(33,.58,.62,-.02,.66,.10,.085,.06,.52),(30,.56,.60,-.08,.50,.09,.08,.05,.58),(27,.54,.57,-.14,.36,.08,.07,.05,.6)] if CARD else None,ears=CARD,part=CARD);tufts(mats[3]);eyes(iris,es,core=core)
for l,sz,p,c in L: area(l,(0,0,0),sz,p,c)
if CARD:
    from mathutils import Matrix,Euler
    lion=[o for o in bpy.context.scene.objects if o.type=='MESH']
    def rr(w,h,r,n=12):
        P=[]
        for cx,cz,a0 in((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)):
            P+=[(cx+r*math.cos(math.radians(a0+90*i/n)),cz+r*math.sin(math.radians(a0+90*i/n))) for i in range(n+1)]
        return P
    def slab(P,y0,y1,m,inner=None,bv=.012):
        import bmesh
        n=len(P);V=[(x,y0,z) for x,z in P]+[(x,y1,z) for x,z in P];F=[]
        if inner:
            V+=[(x,y0,z) for x,z in inner]+[(x,y1,z) for x,z in inner]
            for i in range(n):j=(i+1)%n;F+=[(i,j,2*n+j,2*n+i),(j,i,n+i,n+j),(2*n+i,2*n+j,3*n+j,3*n+i)]
        else:F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[((i+1)%n,i,n+i,n+(i+1)%n) for i in range(n)]
        me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);me.materials.append(m)
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=3;b.limit_method='ANGLE';b.angle_limit=.6;return o
    blk=mat('blk','#0e0a1c',0,.22,coat=1);iv=mat('iv','#f4e6cc',0,.4,coat=.5)
    def card(base,w=.92,h=1.30):
        return [slab(rr(w,h,.15),0,.05,base),slab(rr(w-.07,h-.07,.10),-.012,.01,g1,rr(w-.105,h-.105,.075),.004)]
    def st(x,z,q):
        P=[]
        for i in range(8):a=i*math.pi/4+math.pi/2;R=q if i%2==0 else q*.33;P.append((x+R*math.cos(a),-.008,z+R*math.sin(a)))
        return add('st',np.array(P+[(x,-.045,z)]),np.array([(i,8,(i+1)%8) for i in range(8)]),g1,False)
    a=card(blk)+[st(-.67,1.03,.13),st(.67,-1.03,.13)]
    for o in lion:o.matrix_world=Matrix.Translation((0,-.045,.03))@Matrix.Diagonal((.66,.36,.66,1))@o.matrix_world
    b=card(iv)+[st(-.67,1.03,.13)]
    M1=Matrix.Translation((.24,-.25,-.02))@Euler((math.radians(-6),math.radians(9),math.radians(-16)),'XYZ').to_matrix().to_4x4()
    M2=Matrix.Translation((-.42,.35,.03))@Euler((0,math.radians(-17),math.radians(-10)),'XYZ').to_matrix().to_4x4()
    for o in a+lion:o.matrix_world=M1@o.matrix_world
    for o in b:o.matrix_world=M2@o.matrix_world
MODE=os.environ.get('MODE','')
if MODE=='fg':s.render.film_transparent=True
else:backdrop(*bg)
if MODE=='bg':
    for q in list(s.objects):
        if q.type=='MESH' and not q.name.startswith('Plane'):q.hide_render=True
camera(cam[0],cam[1],float(os.environ.get('LENS',cam[2])))
V+=os.environ.get('SUF','');render(f'{OUT}/{V}.png',res,spp)
if MODE!='fg':post(f'{OUT}/{V}.png',bloom=.35,thr=.8)
