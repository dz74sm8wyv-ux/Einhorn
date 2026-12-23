import bpy,bmesh,math,random,os,sys,warnings,numpy as np
warnings.filterwarnings('ignore')
from mathutils import Vector,Matrix,Euler
W=os.environ.get('DECKS_W',os.path.dirname(os.path.abspath(__file__))+'/');D2=math.radians
def lin(h):
    if not isinstance(h,str): return tuple(h)
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
def reset(world='#101018',st=.5,look='Khronos PBR Neutral',exp=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU'
    c.use_denoising=True;c.use_adaptive_sampling=True;c.adaptive_threshold=.045;c.adaptive_min_samples=12;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.transmission_bounces=6;c.glossy_bounces=3;c.diffuse_bounces=2;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    s.render.use_persistent_data=True
    s.view_settings.view_transform=look;s.view_settings.exposure=exp
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*lin(world),1);b.inputs[1].default_value=st
    cam=bpy.data.cameras.new('c');cam.sensor_fit='VERTICAL';o=bpy.data.objects.new('c',cam);s.collection.objects.link(o);s.camera=o
    o.location=(0,0,11);cam.angle_y=2*math.atan(1.5/11);return s
def link(o):bpy.context.scene.collection.objects.link(o);return o
_m={}
def mat(name,col,metal=0,rough=.4,coat=0,emit=None,es=0,trans=0,ior=1.5,bump=0,bscale=60,foil=None,tex=None,etex=None,sss=0,thin=0,anis=0):
    """Principled; foil = Schiller-Maske (0..1) für den Karten-Shader"""
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=(*lin(col),1);i['Metallic'].default_value=metal;i['Roughness'].default_value=rough
    i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.07;i['Transmission Weight'].default_value=trans;i['IOR'].default_value=ior
    if thin:i['Thin Film Thickness'].default_value=thin;i['Thin Film IOR'].default_value=1.6
    if sss:i['Subsurface Weight'].default_value=sss;i['Subsurface Radius'].default_value=(.1,.07,.05)
    if emit:i['Emission Color'].default_value=(*lin(emit),1);i['Emission Strength'].default_value=es
    if tex is not None or etex is not None:
        im=img(tex if tex is not None else etex);n=t.nodes.new('ShaderNodeTexImage');n.image=im;n.extension='EXTEND'
        g=t.nodes.new('ShaderNodeNewGeometry');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,1/3,1);mp.inputs['Location'].default_value=(.5,.5,0)
        t.links.new(g.outputs['Position'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs[0]);
        if tex is not None:t.links.new(n.outputs[0],i['Base Color'])
        if etex is not None:t.links.new(n.outputs[0],i['Emission Color']);i['Emission Strength'].default_value=es or 1
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bscale;n.inputs['Detail'].default_value=5
        b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01
        t.links.new(n.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],i['Normal'])
    m['foil']=foil if foil is not None else (1. if metal>.5 or trans>.5 else .35);return m
def img(a):
    h,w=a.shape[:2];im=bpy.data.images.new('t',w,h,float_buffer=True);im.colorspace_settings.name='Linear Rec.709'
    im.pixels.foreach_set(np.dstack([a[::-1,:,:3],np.ones((h,w))]).astype('f4').ravel());im.pack();return im
def area(loc,size,power,col,target=(0,0,0),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=lin(col);l.size=size;l.shape='DISK'
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return link(o)
def point(loc,power,col,r=.03):
    l=bpy.data.lights.new('p','POINT');l.energy=power;l.color=lin(col);l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=loc;return link(o)
def mesh(name,v,f,m,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,q)) for q in f]);o=bpy.data.objects.new(name,me);me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return link(o)
def curve(polys,z0,h,m,bevel=.01,name='c',res=2,smooth=False):
    """gefüllte 2D-Form(en) mit Dicke und Fase; polys = Liste von Punktlisten (Löcher erlaubt)"""
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(h/2-bevel,0.0005);c.bevel_depth=bevel;c.bevel_resolution=res;c.offset=-bevel
    for P in polys:
        s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new(name,c);o.location=(0,0,z0+h/2);c.materials.append(m);return link(o)
def tube(P,r,m,cyc=False,z=None,res=6):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=cyc;c.use_fill_caps=True
    for i,p in enumerate(P):s.points[i].co=(p[0],p[1],p[2] if len(p)>2 else z,1)
    c.materials.append(m);o=link(bpy.data.objects.new('t',c));s.use_smooth=True;return o
def rr(w,h,r,n=10,cx=0,cy=0):
    P=[]
    for x,y,a in((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)):P+=[(cx+x+r*math.cos(D2(a+90*i/n)),cy+y+r*math.sin(D2(a+90*i/n))) for i in range(n+1)]
    return P
def ring(P,Q,z,h,m,b=.008):return curve([P,Q],z,h,m,b)
def circ(r,n=96,cx=0,cy=0):return [(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def starp(R,r,n=4,cx=0,cy=0,rot=90):
    return [(cx+(R if i%2==0 else r)*math.cos(D2(rot+180*i/n)),cy+(R if i%2==0 else r)*math.sin(D2(rot+180*i/n))) for i in range(2*n)]
def star3(cx,cy,z,R,r,h,m,n=4,rot=90):
    P=starp(R,r,n,cx,cy,rot);return mesh('star',[(x,y,z) for x,y in P]+[(cx,cy,z+h),(cx,cy,z-h*.3)],[(i,(i+1)%(2*n),2*n) for i in range(2*n)]+[((i+1)%(2*n),i,2*n+1) for i in range(2*n)],m)
_f={}
def text(s,x,y,z,size,h,m,font,bevel=.008,align='CENTER',space=1,rot=0,off=0):
    c=bpy.data.curves.new('txt','FONT');c.body=s;c.font=bpy.data.fonts.load(W+'fonts/'+font,check_existing=True);c.size=size;c.align_x=align;c.align_y='CENTER';c.space_character=space
    if 'cinzel' in font and size<.3:bevel=.003
    c.extrude=max(h/2-bevel,.001);c.bevel_depth=bevel;c.bevel_resolution=2;c.offset=off;c.materials.append(m);o=link(bpy.data.objects.new('txt',c));o.location=(x,y,z+h/2);o.rotation_euler=(0,0,rot);
    # optisch mittig setzen: über die Box statt über die Grundlinie
    bpy.context.view_layer.update();bb=np.array([v[:] for v in o.bound_box]);cx,cy=(bb.min(0)+bb.max(0))[:2]/2;ca,sa=math.cos(rot),math.sin(rot)
    if align=='CENTER':o.location.x-=ca*cx-sa*cy;o.location.y-=sa*cx+ca*cy
    return o
_b=None
def bust(m,scale=3.6,loc=(0,0,0),rot=(0,0,0),flat=1.,base=False,bumpk=1.,bright=None):
    """Löwenbüste (Poly Haven „Lion Head“, CC0) ohne Sockel; flat<1 = Relief. rot in Grad um Kartenachsen"""
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=W+'glr/assets/meshes/lion_head/lion_head_1k.gltf')
    o=[o for o in set(bpy.data.objects)-before if o.type=='MESH'][0]
    if not base:
        bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();seen=set();kill=[]
        for v0 in bm.verts:
            if v0 in seen:continue
            st=[v0];seen.add(v0);comp=[]
            while st:
                v=st.pop();comp.append(v)
                for e in v.link_edges:
                    u=e.other_vert(v)
                    if u not in seen:seen.add(u);st.append(u)
            zs=[v.co.z for v in comp]
            if max(zs)<.07:kill+=comp
        bmesh.ops.delete(bm,geom=kill,context='VERTS');bm.to_mesh(o.data);bm.free()
    src=o.data.materials[0];nimg=None
    for n in src.node_tree.nodes:
        if n.type=='TEX_IMAGE' and 'nor' in n.image.name:nimg=n.image
    m=m.copy();t=m.node_tree;ti=t.nodes.new('ShaderNodeTexImage');ti.image=nimg;nimg.colorspace_settings.name='Non-Color';nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=bumpk
    t.links.new(ti.outputs[0],nm.inputs['Color']);t.links.new(nm.outputs[0],t.nodes['Principled BSDF'].inputs['Normal']);m['nimg']=nimg.name
    if bright:  # Vertiefungen dunkel abtönen (Patina) über Umgebungsverdeckung
        ao=t.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.28;ao.samples=6
        cr=t.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(*lin(bright),1);cr.color_ramp.elements[0].position=.25;cr.color_ramp.elements[1].position=.75;cr.color_ramp.elements[1].color=t.nodes['Principled BSDF'].inputs['Base Color'].default_value
        t.links.new(ao.outputs['AO'],cr.inputs[0]);t.links.new(cr.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    o.data.materials.clear();o.data.materials.append(m)
    c=Vector((0,0,.245))  # Mitte der Büste
    R=Euler([D2(a) for a in rot],'XYZ').to_matrix().to_4x4()
    o.parent=None;o.matrix_world=Matrix.Translation(loc)@Matrix.Diagonal((scale,scale,scale*flat,1))@R@Matrix.Rotation(-math.pi/2,4,'X')@Matrix.Translation(-c)
    return o
def svg(name,cx,cy,h,flip=False):
    """Pfad aus Pinhead (CC0) als Polygone, Höhe h, unten auf cy"""
    from svgpathtools import parse_path;import re,subprocess
    d=re.findall(r' d="([^"]+)"',subprocess.run(['git','-C',W+'ph','show',f'HEAD:icons/{name}.svg'],capture_output=True,text=True).stdout)
    L=[]
    for p in d:
        for s in parse_path(p).continuous_subpaths():
            pts=[]
            for g in s:
                k=1 if type(g).__name__=='Line' else 10
                pts+=[g.point(i/k) for i in range(k)]
            L.append([(z.real,-z.imag) for z in pts])
    A=np.concatenate([np.array(p) for p in L]);lo,hi=A.min(0),A.max(0);s=h/(hi[1]-lo[1]);mx=(lo[0]+hi[0])/2
    return [[(cx+(x-mx)*s*(-1 if flip else 1),cy+(y-lo[1])*s) for x,y in p] for p in L]
def grp(objs,M):
    bpy.context.view_layer.update()
    for o in objs:o.matrix_world=M@o.matrix_world
    return objs
def TR(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1):return Matrix.Translation((x,y,z))@Euler((D2(rx),D2(ry),D2(rz)),'XYZ').to_matrix().to_4x4()@Matrix.Scale(s,4)
def fbm(h,w,seed=0,oct=6,base=3,asp=1.5,gain=.5):
    from scipy.ndimage import zoom
    R=np.random.default_rng(seed);o=np.zeros((h,w));a=1;n=0
    for k in range(oct):
        f=base*2**k;g=R.random((int(f*asp)+4,f+4));z=zoom(g,(h/(g.shape[0]-3),w/(g.shape[1]-3)),order=3 if f*8<w*4 else 1)[:h,:w];o+=a*z;n+=a;a*=gain
    return o/n
# ---- Ausgabe: BG (Karte + Schatten der Figur), FG (Figur mit Alpha), dazu Normalen + Schillermaske
def normalmat(foil,nimg=None):
    k=(round(foil,2),nimg)
    m=bpy.data.materials.new('nrm');m.use_nodes=True;t=m.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission')
    if nimg:ti=t.nodes.new('ShaderNodeTexImage');ti.image=bpy.data.images[nimg];g=t.nodes.new('ShaderNodeNormalMap');t.links.new(ti.outputs[0],g.inputs['Color']);so=g.outputs[0]
    else:g=t.nodes.new('ShaderNodeNewGeometry');so=g.outputs['Normal']
    sp=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(so,sp.inputs[0]);co=t.nodes.new('ShaderNodeCombineXYZ')
    for i in(0,1):
        a=t.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=.5;a.inputs[2].default_value=.5;t.links.new(sp.outputs[i],a.inputs[0]);t.links.new(a.outputs[0],co.inputs[i])
    co.inputs[2].default_value=foil;t.links.new(co.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],out.inputs[0]);return m
def shoot(name,fg,hidden=(),spp=48,w=500,only=None,normals=True):
    """fg = Objekte der vorderen Ebene"""
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=int(w*1.5);s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    geo=[o for o in s.objects if o.type in('MESH','CURVE','FONT')];fs=set(fg);bg=[o for o in geo if o not in fs]
    def go(path,vis,transp,n,dn):
        for o in geo:o.visible_camera=o in vis
        s.render.film_transparent=transp;s.cycles.samples=n;s.cycles.use_denoising=dn;s.render.filepath=path;bpy.ops.render.render(write_still=True)
    P=W+'r/'+name
    if only!='fg':go(P+'_bg.png',set(bg),False,int(spp*.7),True)
    if fg and only!='bg':go(P+'_fg.png',fs,True,spp,True)
    if normals:
        vt=s.view_settings.view_transform;ex=s.view_settings.exposure;s.view_settings.view_transform='Raw';s.view_settings.exposure=0;s.cycles.use_denoising=False
        cache={}
        for o in geo:
            for sl in o.material_slots:
                m=sl.material;k=(round(m.get('foil',.4),2),m.get('nimg'))
                if k not in cache:cache[k]=normalmat(*k)
                sl.material=cache[k]
        for o in s.objects:
            if o.type=='LIGHT':o.hide_render=True
        go(P+'_bn.png',set(bg),False,6,False)
        if fg:go(P+'_fn.png',fs,True,6,False)
        s.view_settings.view_transform=vt;s.view_settings.exposure=ex
def comp(name):
    from PIL import Image
    a=Image.open(W+f'r/{name}_bg.png').convert('RGBA')
    if os.path.exists(W+f'r/{name}_fg.png'):a.alpha_composite(Image.open(W+f'r/{name}_fg.png').convert('RGBA'))
    a.convert('RGB').save(W+f'r/{name}.png');return a
def env(boxes,top='#2a2430',bot='#0a0810',st=1.):
    """Studio-Umgebung: Softboxen (Richtung, Winkelgröße x/y, Farbe, Stärke, Drehung) für schöne Spiegelungen im Metall"""
    h,w=256,512;v,u=np.mgrid[0:h,0:w];el=((h-1-v+.5)/h-.5)*np.pi;az=-((u+.5)/w-.5)*2*np.pi
    d=np.stack([np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)],-1)
    k=np.clip(d[...,1]*.5+.5,0,1)[...,None];a=np.array(lin(top))*k+np.array(lin(bot))*(1-k)
    for dr,sx,sy,c,p,ro in boxes:
        f=np.array(dr,float);f/=np.linalg.norm(f);r=np.cross([0,1,0] if abs(f[1])<.95 else [1,0,0],f);r/=np.linalg.norm(r);t=np.cross(f,r);cr,sr=math.cos(D2(ro)),math.sin(D2(ro))
        z=d@f;x=(d@r)/np.maximum(z,1e-3);y=(d@t)/np.maximum(z,1e-3);x,y=cr*x+sr*y,-sr*x+cr*y
        q=np.clip((1-np.maximum(np.abs(x)/sx,np.abs(y)/sy))/.22,0,1);q=q*q*(3-2*q)*(z>0)*(.75+.25*np.clip(y/sy,-1,1));a=a+q[...,None]*np.array(lin(c))*p
    im=img(a);wt=bpy.context.scene.world.node_tree;n=wt.nodes.new('ShaderNodeTexEnvironment');n.image=im;b=wt.nodes['Background'];wt.links.new(n.outputs[0],b.inputs[0]);b.inputs[1].default_value=st
    # Spiegelungen in glatten, zur Kamera zeigenden Flächen bleiben ruhig
def lava(seed=1,c=('#3a0500','#ff3c00','#ffd060'),sc=5):
    f=fbm(450,300,seed,5,sc);f=np.clip((f-.3)/.4,0,1)[...,None];a,b,d=(np.array(lin(x)) for x in c);return np.where(f<.5,a+(b-a)*f*2,b+(d-b)*(f*2-1))
