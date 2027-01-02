# nor.py <i> <latime> <mostre>: nor cumulus volumetric, sprite transparent
import bpy,sys,math,numpy as np
from mathutils import Vector
i,W,SM=map(int,sys.argv[1:4]);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;rg=np.random.default_rng(20+i)
B=[[(-.95,.10,.36),(-.45,.28,.52),(.15,.45,.62),(.72,.22,.46),(1.1,.08,.28),(.3,.1,.5),(-.2,.05,.5)],[(-1.0,.06,.30),(-.55,.20,.45),(0,.34,.5),(.5,.30,.52),(1.0,.1,.36),(.2,.05,.5)],[(-.8,.12,.40),(-.2,.42,.58),(.42,.2,.48),(.95,.06,.32),(0,.05,.5)]][i]
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.4));o=bpy.context.object;o.scale=(3.4,1.9,2.0);m=bpy.data.materials.new('n');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.remove(N['Principled BSDF']);g=N.new('ShaderNodeNewGeometry');pos=g.outputs['Position']
def M(op,a,b=None):
    q=N.new('ShaderNodeMath');q.operation=op
    for k,v in enumerate((a,b)):
        if v is None:continue
        if isinstance(v,(int,float)):q.inputs[k].default_value=v
        else:L.new(v,q.inputs[k])
    return q.outputs[0]
def no(sc,det):t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=det;t.inputs['Roughness'].default_value=.60;a=N.new('ShaderNodeVectorMath');a.operation='ADD';a.inputs[1].default_value=(i*7.3,3,1);L.new(pos,a.inputs[0]);L.new(a.outputs[0],t.inputs['Vector']);return t.outputs[0]
d=None
for x,z,r in B:
    v=N.new('ShaderNodeVectorMath');v.operation='DISTANCE';v.inputs[1].default_value=(x,(rg.random()-.5)*.35,z);L.new(pos,v.inputs[0]);q=M('SUBTRACT',v.outputs['Value'],r)
    if d is None:d=q
    else:s=N.new('ShaderNodeMath');s.operation='SMOOTH_MIN';s.inputs[2].default_value=.10;L.new(d,s.inputs[0]);L.new(q,s.inputs[1]);d=s.outputs[0]
d=M('ADD',d,M('MULTIPLY',M('SUBTRACT',no(2.6,9),.5),-.85));sp=N.new('ShaderNodeSeparateXYZ');L.new(pos,sp.inputs[0]);base=M('SUBTRACT',-.14,sp.outputs[2]);base=M('ADD',base,M('MULTIPLY',M('SUBTRACT',no(3.5,5),.5),.25));d=M('MAXIMUM',d,base)
r=N.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=.02;r.inputs[2].default_value=-.07;r.inputs[3].default_value=0;r.inputs[4].default_value=34;L.new(d,r.inputs[0]);V=N.new('ShaderNodeVolumeScatter');V.inputs['Color'].default_value=(.995,.995,.995,1);V.inputs['Anisotropy'].default_value=.25;L.new(r.outputs[0],V.inputs['Density']);L.new(V.outputs[0],N['Material Output'].inputs['Volume']);o.data.materials.append(m)
cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;cd.type='ORTHO';cd.ortho_scale=3.3;k.location=(0,-10,.42);k.rotation_euler=(math.pi/2,0,0)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.52,.66,.88,1);b.inputs[1].default_value=.9
s=bpy.data.lights.new('s','SUN');s.energy=11;s.angle=.02;s.color=(1,.96,.90);so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.5,-.55,.95)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
R=S.render;R.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=12;S.cycles.volume_bounces=10
try:S.cycles.volume_step_rate=1.5;S.cycles.volume_biased=True
except Exception:pass
R.film_transparent=True;R.resolution_x=W;R.resolution_y=int(W*.60);S.view_settings.view_transform='AgX';S.view_settings.exposure=.5;R.image_settings.color_mode='RGBA';R.filepath=f'out/nor{i}.png';bpy.ops.render.render(write_still=True);print('gata nor',i)
