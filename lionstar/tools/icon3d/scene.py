import bpy,numpy as np,math,sys,random
from mathutils import Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=8;s.cycles.caustics_reflective=False
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True
    return s
def world(col,st):
    b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=(*col,1);b.inputs[1].default_value=st
def add(name,v,f,mat,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata(v.tolist(),[],f.tolist());m.validate()
    if smooth:m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    if mat:m.materials.append(mat)
    return o
def npz(name,mat,file=None):
    d=np.load((file or name)+'.npz');return add(name,d['v'],d['f'][:,::-1],mat)
def lin(h):
    h=h.lstrip('#');return tuple(((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))
def mat(name,col,metal=0,rough=.4,coat=0,emit=None,es=0,trans=0,ior=1.5,sheen=0,bump=0,bscale=60,spec=.5):
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];i=p.inputs
    i['Base Color'].default_value=(*lin(col),1);i['Metallic'].default_value=metal;i['Roughness'].default_value=rough
    i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.06;i['Transmission Weight'].default_value=trans;i['IOR'].default_value=ior
    i['Specular IOR Level'].default_value=spec
    if emit:i['Emission Color'].default_value=(*lin(emit),1);i['Emission Strength'].default_value=es
    if bump:
        t=m.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bscale;n.inputs['Detail'].default_value=6
        b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01
        t.links.new(n.outputs[0],b.inputs['Height']);t.links.new(b.outputs[0],i['Normal'])
        r=t.nodes.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=max(.02,rough-.08);r.inputs['To Max'].default_value=rough+.12
        t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],i['Roughness'])
    return m
def area(loc,target,size,power,col,sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=lin(col);l.size=size;l.shape='DISK'
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);return o
def camera(loc,target,lens):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;return o
def bez(P,n):
    P=np.array(P,float);t=np.linspace(0,1,n)[:,None];u=1-t
    return u**3*P[0]+3*u*u*t*P[1]+3*u*t*t*P[2]+t**3*P[3]
def lock(P,w,thick,grooves=5,seg=34,ring=48,up=(0,-1,0),amp=.26,phase=0):
    """tapered, grooved strand swept along a bezier; flat side faces the camera"""
    c=bez(P,seg);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    N=np.array(up,float)-(T@np.array(up,float))[:,None]*T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;B=np.cross(T,N)
    t=np.linspace(0,1,seg);prof=(t+.10)**.45*(1-t)**.72;prof=prof/prof.max();prof[-1]=0
    a=np.linspace(0,2*np.pi,ring,endpoint=False)
    # lens cross-section with sharp grooves that converge at the tip
    g=1-amp*np.abs(np.sin(a*grooves/1+phase))**.6*np.clip(np.sin(a)+.3,0,1)
    v=c[:,None]+prof[:,None,None]*(np.cos(a)[None,:,None]*w*B[:,None]+(np.sin(a)*g)[None,:,None]*thick*N[:,None])
    v=v.reshape(-1,3);i=np.arange(seg-1)[:,None]*ring;j=np.arange(ring)[None];k=(j+1)%ring
    f=np.stack([i+j,i+k,i+ring+k,i+ring+j],-1).reshape(-1,4);return v,f
def mane(mats,seed=3,layers=None,scale=1.,ears=False,part=False):
    R=random.Random(seed);objs=[]
    #        n  rx  rz   y0   len  width thick back curl
    L=layers or [(38,.62,.66,.34,1.10,.125,.09,.55,.30),(36,.60,.64,.22,.90,.110,.085,.45,.42),(33,.58,.62,.08,.70,.098,.08,.34,.52),(29,.55,.58,-.04,.50,.085,.07,.24,.6)]
    for li,(n,rx,rz,y0,ln,w,th,back,curl0) in enumerate(L):
        V=[];Fc=[];o=0
        half=[]
        for i in range(n):
            a=(i+.5*(li%2))/n*2*np.pi; s=np.sin(a);c=np.cos(a)            # a=0 top
            if li==3 and .30<c<.97 : continue
            if ears and li>=1 and .50<c<.93: continue
            curl=layers[li][8]*min(1,abs(s)/.55) if part else curl0
            j=R.uniform(-1,1);k=R.uniform(.78,1.20)
            dirv=np.array([s,0,c]);side=np.array([c,0,-s])*(1 if s>=0 else -1)  # side bends downwards
            grav=np.array([0,0,-1])
            p0=np.array([rx*s*.86,y0+.02*j,rz*c*.86+.02]);l=ln*k*(1+.16*max(0,-c)+.06*max(0,c))
            p1=p0+dirv*l*.38+np.array([0,-.16,0])
            p2=p0+dirv*l*.74+side*l*curl*(.45+.2*j)+np.array([0,back*.25,0])
            p3=p0+dirv*l*.98+side*l*curl*(1.05+.35*j)+grav*l*.10+np.array([0,back,0])
            v,f=lock([p0,p1,p2,p3],w*R.uniform(.88,1.12),th,grooves=R.choice([4,5,6]),phase=R.uniform(0,3))
            V.append(v*scale);Fc.append(f+o);o+=len(v)
        objs.append(add('mane%d'%li,np.concatenate(V),np.concatenate(Fc),mats[min(li,len(mats)-1)]))
    return objs
def render(path,res=512,spp=64):
    s=bpy.context.scene;s.render.resolution_x=s.render.resolution_y=res;s.cycles.samples=spp;s.render.filepath=path;bpy.ops.render.render(write_still=True)

def eyes(iris='#ffb020',es=2.5,loc=(.262,-.355,.120),r=.128,star=True,white='#120608',core='#ffd23a'):
    """glowing iris with a four-point star pupil; the texture faces -y"""
    n=512;y,x=np.mgrid[-1:1:n*1j,-1:1:n*1j];R=np.hypot(x,y);A=np.arctan2(y,x);c=np.array(lin(iris))
    k=np.clip((.66-R)/.05,0,1);fib=.75+.25*np.sin(A*38+np.sin(A*7)*2)*np.clip(R*2-.3,0,1)
    lidsh=np.clip(1.15-.9*np.clip(y+.05,0,1)*2.2,.25,1.2);g=(np.clip(1.35-R*1.7,.10,2)*fib*k*lidsh)[...,None]*c+((np.clip(.40-R,0,1)*2.2*k*lidsh)[...,None])*np.array(lin(core))
    if star:
        p=(np.abs(x)/.19)**.62+(np.abs(y)/.46)**.62;g*=np.clip((p-1)/.12,0,1)[...,None]
    im=bpy.data.images.new('iris',n,n,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';im.pixels.foreach_set(np.dstack([g,np.ones((n,n))]).astype('f4').ravel());im.pack()
    for sx in(-1,1):
        m=mat('eye',white,0,.05,coat=1);t=m.node_tree;p=t.nodes['Principled BSDF'];tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');ti=t.nodes.new('ShaderNodeTexImage');ti.image=im;ti.extension='CLIP'
        mp.inputs['Rotation'].default_value=(-math.pi/2,0,0);s=1/(2*r);mp.inputs['Scale'].default_value=(s,s,s);mp.inputs['Location'].default_value=(.5,.5,0)
        t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],ti.inputs[0]);t.links.new(ti.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=es
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(sx*loc[0],loc[1],loc[2]));o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth()
def tufts(m,seed=5):
    """short fur strands that frame cheeks, forehead and chin"""
    R=random.Random(seed);V=[];F=[];o=0
    for i in range(46):
        a=i/46*2*np.pi;s,c=np.sin(a),np.cos(a)
        k=R.uniform(.8,1.2);low=max(0,-c)
        if .35<c<.93: continue
        d=np.array([s,0,c]);sd=np.array([c,0,-s])*(1 if s>=0 else -1)
        p0=np.array([.50*s*(1-.12*low),-.10-.18*low,.50*c+.02-.06*low]);l=(.30+.12*low)*k
        v,f=lock([p0,p0+d*l*.35+[0,-.07,0],p0+d*l*.75+sd*l*.25+[0,0,0],p0+d*l+sd*l*(.6+.2*R.uniform(-1,1))+[0,.10,0]],.062*R.uniform(.85,1.2),.045,grooves=3,seg=20,ring=24,phase=R.uniform(0,3))
        V.append(v);F.append(f+o);o+=len(v)
    return add('tufts',np.concatenate(V),np.concatenate(F),m)
def backdrop(c0,c1,y=3.2,z=0,r=2.6,stars=0,seed=1):
    bpy.ops.mesh.primitive_plane_add(size=16,location=(0,y,z),rotation=(math.pi/2,0,0));o=bpy.context.object
    m=bpy.data.materials.new('bg');m.use_nodes=True;t=m.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission')
    tc=t.nodes.new('ShaderNodeTexCoord');g=t.nodes.new('ShaderNodeTexGradient');g.gradient_type='SPHERICAL';mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/r,)*3
    cr=t.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(*lin(c1),1);cr.color_ramp.elements[1].color=(*lin(c0),1);cr.color_ramp.interpolation='EASE'
    t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],g.inputs[0]);t.links.new(g.outputs[1],cr.inputs[0]);t.links.new(cr.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],out.inputs[0]);o.data.materials.append(m);return o

def post(path,bloom=.55,thr=.72,vig=.25,gain=1.0,sat=1.08):
    from PIL import Image,ImageFilter
    im=Image.open(path).convert('RGB');n=im.width;q=im.resize((n//4,n//4),Image.BOX);a=np.asarray(q,'f4')/255
    k=np.clip((a.max(2)-thr)/(1-thr),0,1)[...,None]*np.clip((a.max(2)-a.min(2))*1.6,0.1,1)[...,None]
    hi=Image.fromarray((a*k*255).astype('u1'));g=sum(np.asarray(hi.filter(ImageFilter.GaussianBlur(n/4*b)).resize((n,n),Image.BICUBIC),'f4')*w for b,w in((.012,.5),(.04,.9),(.10,1.1)))/255
    x=np.asarray(im,'f4')/255;x=1-(1-x)*(1-np.clip(g*bloom,0,1));y,z=np.mgrid[-1:1:n*1j,-1:1:n*1j];x=x*(1-vig*np.clip(np.hypot(y,z)-.55,0,1))[...,None]*gain
    l=x.mean(2,keepdims=True);x=np.clip(l+(x-l)*sat,0,1)
    Image.fromarray((x*255+.5).astype('u1')).filter(ImageFilter.UnsharpMask(n/700,40,2)).save(path[:-4]+'_p.png')
