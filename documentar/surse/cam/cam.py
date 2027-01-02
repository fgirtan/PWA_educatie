# cam.py <latime> <mostre> nume... : camere goale (perete + podea) ca fundal
import bpy,sys,math,numpy as np
W,SM=int(sys.argv[1]),int(sys.argv[2])
def M(c,r=.6,c2=None,bump=0,sc=8,coat=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Coat Weight'].default_value=coat
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs['Vector'])
    if c2:
        mp.inputs['Scale'].default_value=(.35,6,6);x=n.new('ShaderNodeValToRGB');x.color_ramp.elements[0].color=(*c,1);x.color_ramp.elements[1].color=(*c2,1);x.color_ramp.elements[0].position=.35;x.color_ramp.elements[1].position=.68;l.new(t.outputs[0],x.inputs[0]);l.new(x.outputs[0],b.inputs['Base Color'])
    if bump:
        u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.01;l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    return m
def cub(s,loc,m,bev=.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;o.data.materials.append(m);return o
def camera(fel):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;rg=np.random.default_rng(5)
    if fel=='baie':
        ms=[M((.74+d,.82+d,.84+d),.12,coat=.6) for d in(-.03,0,.03)];cub((20,.1,10),(0,.12,5),M((.45,.5,.52),.9))
        for i in range(-20,21):
            for j in range(16):cub((.485,.08,.485),(i*.5+.25,.03,j*.5+.25),ms[rg.integers(3)],.015)
        fl=[M((.42+d,.47+d,.5+d),.2,coat=.4) for d in(-.03,0,.03)]
        for i in range(-12,13):
            for j in range(8):cub((.88,.88,.08),(i*.9,-j*.9-.45,-.04),fl[rg.integers(3)],.012)
    else:
        p={'camera':(.60,.68,.74),'copil':(.78,.66,.50)}[fel];cub((20,.1,10),(0,.1,5),M(p,.9,bump=.12,sc=60));cub((20,.10,.42),(0,.03,.21),M((.85,.84,.80),.4),.03)
        ms=[M(tuple(np.array((.40,.215,.10))*k),.38,tuple(np.array((.27,.135,.06))*k),.12,3,.25) for k in(.85,1,1.12,1.25)]
        for j in range(26):
            x=-11+rg.random()*3
            while x<11:
                L=2.2+rg.random()*2;cub((L-.012,.288,.06),(x+L/2,-.15-j*.3,-.03),ms[rg.integers(4)],.006);x+=L
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c;c.location=(0,-10,2.3);c.rotation_euler=(math.radians(90),0,0);c.data.lens=30;c.data.shift_y=-.035
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.35
    L=bpy.data.lights.new('s','SUN');L.energy=1.9;L.angle=.11;L.color=(1,.90,.74);o=bpy.data.objects.new('s',L);o.rotation_euler=(math.radians(52),0,math.radians(-48));S.collection.objects.link(o)
    for x in np.arange(-26,10,3.1):   # cercevele de fereastra: lumina cade in patrate
        cub((1.1,.1,14),(x,-9,7),M((.5,.5,.5)))
    for z in(3.0,8.5,12):cub((60,.1,.7),(0,-9,z),M((.5,.5,.5)))
    for z in S.objects:
        if z.type=='MESH' and abs(z.location.y+9)<.01:z.visible_camera=False
    L=bpy.data.lights.new('a','AREA');L.energy=500;L.size=9;o=bpy.data.objects.new('a',L);o.location=(3,-7,8);o.rotation_euler=(math.radians(35),0,0);S.collection.objects.link(o)
    r=S.render;r.resolution_x=W;r.resolution_y=W*9//16;r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.filepath=f'{fel}.png';bpy.ops.render.render(write_still=True);print('gata',fel)
for f in sys.argv[3:]:camera(f)
