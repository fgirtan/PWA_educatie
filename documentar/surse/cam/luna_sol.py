
# luna_sol.py latime mostre : suprafata Lunii (cratere, praf, dealuri) cu cer transparent; orizont: Pamantul vazut de pe orbita
import bpy,sys,math,numpy as np
from scipy.ndimage import gaussian_filter as gf
W,SM=int(sys.argv[1]),int(sys.argv[2])
def sc():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,1,1);return S,w.node_tree.nodes['Background']
def gata(S,f,w,h):
    r=S.render;r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;r.film_transparent=True;r.resolution_x=w;r.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.image_settings.color_mode='RGBA';r.filepath=f;bpy.ops.render.render(write_still=True);print('gata',f)
def soare(S,rot,e,ang=.5):
    L=bpy.data.lights.new('s','SUN');L.energy=e;L.angle=math.radians(ang);o=bpy.data.objects.new('s',L);o.rotation_euler=rot;S.collection.objects.link(o)
def sol():
    S,bg=sc();bg.inputs[1].default_value=.03;rg=np.random.default_rng(11)
    nx,ny=1500,1400;u=np.linspace(-1,1,nx);d=6*(900/6)**np.linspace(0,1,ny);X=u[None]*(d[:,None]*1.25+4);Y=np.repeat(d[:,None],nx,1)
    fr=lambda X,Y,f,sd:sum(np.sin(X*f*a+Y*f*b+c)*w for a,b,c,w in zip(*[np.random.default_rng(sd).normal(0,1,14) for _ in range(2)],np.random.default_rng(sd+1).uniform(0,6.3,14),np.full(14,.27)))
    Z=.10*fr(X,Y,.35,1)+.35*fr(X,Y,.08,3)+1.1*fr(X,Y,.02,5)*np.clip(d[:,None]/80,0,1);hl=np.clip((d[:,None]-260)/420,0,1);Z+=hl**1.5*(30+34*np.abs(fr(X,Y,.006,7))+8*fr(X,Y,.022,9))
    def cr(x,y,r,k=1):
        q=np.hypot(X-x,Y-y)/r;m=q<2.6;t=q[m];z=np.where(t<1,-.20*(1-t**2.4)+.045,.045*np.exp(-((t-1)/.42)**1.2));Z[m]+=z*r*k
    for i in range(1500):
        y=6.5*(700/6.5)**rg.random();x=rg.uniform(-1,1)*(y*1.25+4);r=min(y*.16,max(.05,.06*rg.pareto(1.7)*(1+y*.03)+.05+.003*y));cr(x,y,r,rg.uniform(.45,1))
    for x,y,r in((-5.5,15,2.0),(6.8,19,2.6),(1.5,42,5),(-22,48,6),(30,70,9),(-5,10.3,.75),(3.4,9.6,.9)):cr(x,y,r,.85)
    V=np.stack([X,Y,Z],-1).reshape(-1,3);i=np.arange(ny-1)[:,None]*nx;j=np.arange(nx-1)[None];F=np.stack([i+j,i+j+1,i+nx+j+1,i+nx+j],-1).reshape(-1,4)
    me=bpy.data.meshes.new('t');me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(len(F))*4);me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.update();me.validate()
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.35;n.inputs['Detail'].default_value=12;x=nt.nodes.new('ShaderNodeValToRGB');x.color_ramp.elements[0].color=(.115,.110,.105,1);x.color_ramp.elements[1].color=(.25,.243,.232,1);x.color_ramp.elements[0].position=.3;x.color_ramp.elements[1].position=.75;nt.links.new(tc.outputs['Object'],n.inputs['Vector']);nt.links.new(n.outputs[0],x.inputs[0]);nt.links.new(x.outputs[0],b.inputs['Base Color'])
    n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=7;n2.inputs['Detail'].default_value=10;bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.05;nt.links.new(tc.outputs['Object'],n2.inputs['Vector']);nt.links.new(n2.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal']);me.materials.append(m)
    o=bpy.data.objects.new('t',me);S.collection.objects.link(o)
    st=bpy.data.materials.new('r');st.use_nodes=True;st.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.17,.165,.155,1);st.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
    from mathutils import noise,Vector
    import bmesh
    for q in range(240):
        y=7*(90/7)**rg.random();x=rg.uniform(-1,1)*(y*1.2+3);r=(.03+.012*rg.pareto(1.6))*(1+.03*y);r=min(r,.5);iy=int(np.clip(np.log(y/6)/np.log(150)*(ny-1),0,ny-1));ix=int((x/(d[iy]*1.25+4)+1)/2*(nx-1));bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1);sd=rg.uniform(0,99)
        for v in bm.verts:v.co*=r*(1+.5*noise.fractal(v.co*1.3+Vector((sd,0,0)),1,2,4));v.co.z*=.7
        k=bpy.data.meshes.new('p');bm.to_mesh(k);k.materials.append(st);oo=bpy.data.objects.new('p',k);oo.location=(x,y,Z[iy,ix]+r*.2);S.collection.objects.link(oo)
    soare(S,(math.radians(68),0,math.radians(-62)),9.0)
    cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;c.location=(0,0,2.6);c.rotation_euler=(math.radians(90-7.5),0,0);cd.lens=26;cd.clip_end=5000;gata(S,'luna_sol.png',W,int(W*.38))
def oriz():
    S,bg=sc();bg.inputs[1].default_value=0;P='/home/user/pwa_educatie/documentar/p/'
    bpy.ops.mesh.primitive_uv_sphere_add(segments=512,ring_count=256,radius=10,rotation=(math.radians(-35),math.radians(0),math.radians(0)));o=bpy.context.object;[setattr(q,'use_smooth',True) for q in o.data.polygons]
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];im=nt.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(P+'zi.webp');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(.285,0,0);tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['UV'],mp.inputs[0]);nt.links.new(mp.outputs[0],im.inputs[0])
    nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.55;nz.inputs['Detail'].default_value=14;nz.inputs['Roughness'].default_value=.62;nz.inputs['Distortion'].default_value=1.1;r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.54;r.color_ramp.elements[1].position=.72;mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(tc.outputs['Object'],nz.inputs['Vector']);nt.links.new(nz.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],mx.inputs[0]);nt.links.new(im.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(.85,.87,.9,1)
    lw=nt.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.22;m2=nt.nodes.new('ShaderNodeMix');m2.data_type='RGBA';nt.links.new(lw.outputs['Facing'],m2.inputs[0]);nt.links.new(mx.outputs[2],m2.inputs[6]);m2.inputs[7].default_value=(.28,.52,.95,1);nt.links.new(m2.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75;o.data.materials.append(m)
    soare(S,(math.radians(38),math.radians(-22),0),4.2);cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;c.location=(0,-7.2,10.6);c.rotation_euler=(math.radians(68),0,0);cd.lens=24;gata(S,'orizont.png',W,int(W*.38))
for q in sys.argv[3:]:dict(sol=sol,oriz=oriz)[q]()
