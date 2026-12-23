import bpy,math,random,sys,os,numpy as np
from mathutils import Vector
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
def reset(amb='#05040c',st=1):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU'
    s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=5;s.cycles.transparent_max_bounces=16
    s.cycles.caustics_reflective=False;s.cycles.sample_clamp_indirect=6;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03
    s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*lin(amb),1);b.inputs[1].default_value=st
    s.view_layers[0].use_pass_z=True;return s
def link(o):bpy.context.scene.collection.objects.link(o);return o
def mat(n,col,metal=0,rough=.4,coat=0,emit=None,es=0,bump=0,bs=20,bd=.02):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=(*lin(col),1);i['Metallic'].default_value=metal;i['Roughness'].default_value=rough;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.05
    if emit:i['Emission Color'].default_value=(*lin(emit),1);i['Emission Strength'].default_value=es
    if bump:
        t=m.node_tree;q=t.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=bs;q.inputs['Detail'].default_value=5;g=t.nodes.new('ShaderNodeNewGeometry');t.links.new(g.outputs['Position'],q.inputs['Vector'])
        b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=bd;t.links.new(q.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],i['Normal'])
        r=t.nodes.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.35;r.inputs['From Max'].default_value=.65;r.inputs['To Min'].default_value=rough*.5;r.inputs['To Max'].default_value=rough*1.6;t.links.new(q.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],i['Roughness'])
    return m
EM=[]
def em(n,col,st,grp='L'):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*lin(col),1);e.inputs[1].default_value=st;t.links.new(e.outputs[0],o.inputs[0]);EM.append((e,st,grp));return m
def mesh(n,v,f,m,smooth=False):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,q)) for q in f]);me.validate();o=link(bpy.data.objects.new(n,me))
    if m:me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def bevel(o,w,s=2):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';b.angle_limit=.5;return o
class Boxes:
    F=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    def __init__(s):s.v=[];s.f=[]
    def add(s,x0,x1,y0,y1,z0,z1):
        k=len(s.v);s.v+=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)];s.f+=[tuple(k+i for i in q) for q in s.F]
    def make(s,n,m):return mesh(n,s.v,s.f,m)
def tube(P,r,m,cyc=False,res=4):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=res;s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=cyc
    for i,p in enumerate(P):s.points[i].co=(*p,1)
    c.materials.append(m);return link(bpy.data.objects.new('t',c))
def flat(P,Q,z,m):
    """ring strip between two closed polylines on plane z"""
    n=len(P);return mesh('s',[(*p,z) for p in P]+[(*p,z) for p in Q],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m)
def circ(r,n=160,cx=0,cy=0,a0=0):return [(cx+r*math.cos(a0+2*math.pi*i/n),cy+r*math.sin(a0+2*math.pi*i/n)) for i in range(n)]
def area(loc,target,size,power,col,sy=None,glossy=False):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=lin(col);l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_glossy=glossy;return o
def cam(loc,target,lens,shift=0):
    c=bpy.data.cameras.new('c');c.lens=lens;c.sensor_fit='VERTICAL';c.sensor_height=36;c.shift_y=shift;c.clip_end=2000;o=link(bpy.data.objects.new('c',c));o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def billboard(arr,x,y,z,h,st,grp,add=False):
    """arr HxWx4 linear rgba"""
    H,W=arr.shape[:2];im=bpy.data.images.new('bb',W,H,alpha=True,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';im.alpha_mode='CHANNEL_PACKED';im.pixels.foreach_set(arr[::-1].astype('f4').ravel());im.pack()
    w=h*W/H;o=mesh('bb',[(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],[(0,1,2,3)],None);u=o.data.uv_layers.new();[setattr(u.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    m=bpy.data.materials.new('bb');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;ou=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');ti=N('ShaderNodeTexImage');ti.image=im;tr=N('ShaderNodeBsdfTransparent');e.inputs[1].default_value=st;t.links.new(ti.outputs[0],e.inputs[0])
    if add:q=N('ShaderNodeAddShader');t.links.new(e.outputs[0],q.inputs[0]);t.links.new(tr.outputs[0],q.inputs[1])
    else:q=N('ShaderNodeMixShader');t.links.new(ti.outputs[1],q.inputs[0]);t.links.new(tr.outputs[0],q.inputs[1]);t.links.new(e.outputs[0],q.inputs[2])
    t.links.new(q.outputs[0],ou.inputs[0]);o.data.materials.append(m);EM.append((e,st,grp));return o
def shoot(name,w,h,spp,groups):
    """one render per light group; 'A' = base incl. lamps/world, others = only that emission"""
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=spp;wd=s.world.node_tree.nodes['Background'];ws=wd.inputs[1].default_value;L=[o for o in s.objects if o.type=='LIGHT']
    s.render.image_settings.media_type='MULTI_LAYER_IMAGE';s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='16'
    for g in groups:
        for e,st,q in EM:e.inputs[1].default_value=st if q==g else 0
        for o in L:o.hide_render=g!='A'
        wd.inputs[1].default_value=ws if g=='A' else 0
        s.render.filepath=os.path.abspath(f'r/{name}_{g}.exr');bpy.ops.render.render(write_still=True)
import json
from PIL import Image as PI
def imgtex(path,name='im'):
    a=np.asarray(PI.open(path).convert('RGBA'),'f4')/255;c=a[...,:3];c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);a=np.dstack([c,a[...,3]]);H,W=a.shape[:2];i=bpy.data.images.new(name,W,H,alpha=True,float_buffer=True);i.colorspace_settings.name='Linear Rec.709';i.pixels.foreach_set(a[::-1].astype('f4').ravel());i.pack();return i,W/H
def screen(path,c,w,rot,st,grp='L'):
    """glowing display showing a picture, centre c, width w, rotation about z"""
    i,a=imgtex(path);h=w/a;ca,sa=math.cos(rot),math.sin(rot);P=[(c[0]+x*ca,c[1]+x*sa,c[2]+z) for x,z in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
    o=mesh('scr',P,[(0,1,2,3)],None);u=o.data.uv_layers.new();[setattr(u.data[k],'uv',q) for k,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    m=bpy.data.materials.new('scr');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;ou=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');ti=N('ShaderNodeTexImage');ti.image=i;e.inputs[1].default_value=st;t.links.new(ti.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],ou.inputs[0]);o.data.materials.append(m);EM.append((e,st,grp));return h
def relief(m,c,h,rot,depth=1.5):
    d=np.load('relief.npz');z=d['z'][::2,::2];M=d['M'][::2,::2];H,W=z.shape;s=h/H;ca,sa=math.cos(rot),math.sin(rot);idx=-np.ones((H,W),int);idx[M]=np.arange(M.sum());ys,xs=np.where(M);zz=z[M];zz=(zz-np.nanpercentile(zz,2))*depth*s/2
    X=(xs-W/2)*s;Z=(H/2-ys)*s;V=np.stack([c[0]+X*ca+zz*sa,c[1]+X*sa-zz*ca,c[2]+Z],1);a=M[:-1,:-1]&M[1:,:-1]&M[:-1,1:]&M[1:,1:];F=np.stack([idx[:-1,:-1][a],idx[1:,:-1][a],idx[1:,1:][a],idx[:-1,1:][a]],1);
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]);E.sort(1);u,n=np.unique(E,axis=0,return_counts=True);B=u[n==1]  # Randtreppen glaetten
    for _ in range(14):
        S=np.zeros_like(V);C=np.zeros(len(V));np.add.at(S,B[:,0],V[B[:,1]]);np.add.at(S,B[:,1],V[B[:,0]]);np.add.at(C,B[:,0],1);np.add.at(C,B[:,1],1);k=C>=2;V[k]=.5*V[k]+.5*S[k]/C[k,None]
    return mesh('rel',V,F,m,True)
def lathe(P,c,m,n=28):
    v=[(c[0]+r*math.cos(2*math.pi*i/n),c[1]+r*math.sin(2*math.pi*i/n),c[2]+z) for r,z in P for i in range(n)];f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(P)-1) for i in range(n)];return mesh('la',v,f,m,True)
def meta(name,w,h,anchor,plane=None,extra=None):
    """camera for the live shader: world -> plate uv (y down), homography of the table plane"""
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;bpy.context.view_layer.update();c=s.camera;dg=bpy.context.evaluated_depsgraph_get()
    P=np.array(c.calc_matrix_camera(dg,x=w,y=h))@np.array(c.matrix_world.inverted())
    uv=lambda p:(lambda q:[round(float((q[0]/q[3]+1)/2),4),round(float((1-q[1]/q[3])/2),4)])(P@np.array([*p,1.]))
    d={'a':uv(anchor),'P':[round(float(x),5) for x in P.T.ravel()],'eye':[round(float(x),3) for x in c.matrix_world.translation]}
    if plane:
        cx,cy,cz=plane;T=np.array([[1,0,cx],[0,1,cy],[0,0,cz],[0,0,1.]]);H3=(P@T)[[0,1,3]];H3=np.array([[.5,0,.5],[0,-.5,.5],[0,0,1]])@H3;I=np.linalg.inv(H3);I/=np.abs(I).max();d['I']=[round(float(x),6) for x in I.T.ravel()]
    d.update({k:(uv(v) if len(v)==3 else v) for k,v in (extra or {}).items()});json.dump(d,open(f'r/{name}.json','w'))
