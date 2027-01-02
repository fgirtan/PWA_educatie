import bpy,math,sys,numpy as np
from mathutils import Vector,Matrix,noise
W,H,SM,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];rg=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;HAZE=(.62,.70,.78)
def mat(n,c,r=.8,c2=None,sc=3.,tr=0,bump=0,hz=1300.):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];P.inputs['Roughness'].default_value=r;P.inputs['Base Color'].default_value=(*c,1);P.inputs['Specular IOR Level'].default_value=.25
    if c2:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=10;t.inputs['Roughness'].default_value=.68;g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],t.inputs['Vector']);q=N.new('ShaderNodeValToRGB');q.color_ramp.elements[0].color=(*c,1);q.color_ramp.elements[1].color=(*c2,1);q.color_ramp.elements[0].position=.36;q.color_ramp.elements[1].position=.64;L.new(t.outputs[0],q.inputs[0]);L.new(q.outputs[0],P.inputs['Base Color'])
        if bump:b=N.new('ShaderNodeBump');b.inputs['Distance'].default_value=bump;L.new(t.outputs[0],b.inputs['Height']);L.new(b.outputs[0],P.inputs['Normal'])
    if tr:P.inputs['Transmission Weight'].default_value=0;P.inputs['Subsurface Weight'].default_value=.25;P.inputs['Subsurface Scale'].default_value=.05
    E=N.new('ShaderNodeEmission');E.inputs[0].default_value=(*HAZE,1);E.inputs[1].default_value=.95;cd=N.new('ShaderNodeCameraData');d=N.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=-hz;L.new(cd.outputs['View Distance'],d.inputs[0]);e=N.new('ShaderNodeMath');e.operation='EXPONENT';L.new(d.outputs[0],e.inputs[0]);x=N.new('ShaderNodeMixShader');L.new(e.outputs[0],x.inputs[0]);L.new(E.outputs[0],x.inputs[1]);L.new(P.outputs[0],x.inputs[2]);L.new(x.outputs[0],N['Material Output'].inputs[0]);return m
def obj(n,V,F,m,link=True,sm=False):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]);me.materials.append(m)
    if sm:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me)
    if link:S.collection.objects.link(o)
    return o
def h(x,y):
    d=max(y,0);return (noise.fractal(Vector((x*.012,y*.012,1.)),1.,2.,4)*min(d/60,1)*5+noise.fractal(Vector((x*.15,y*.15,4.)),1.,2.,4)*.12)
# sol
nx,ny=420,420;ys=np.r_[np.linspace(-14,60,230),np.geomspace(60.5,900,190)];V=[];F=[]
for j,y in enumerate(ys):
    for i in range(nx):x=(i/(nx-1)-.5)*(50+max(y,0)*2.4);V.append((x,y,h(x,y)))
for j in range(len(ys)-1):
    for i in range(nx-1):a=j*nx+i;F.append((a,a+1,a+nx+1,a+nx))
obj('sol',V,F,mat('sol',(.050,.060,.016),.95,(.20,.14,.065),1.6,bump=.16),sm=True)
# munti si vulcan
V=[];F=[];mx,my=360,90
for j in range(my):
    for i in range(mx):
        x=(i/(mx-1)-.5)*3600;y=900+j/(my-1)*900;r=math.hypot(x+430,(y-1400));vz=max(0,1-r/560)**1.55*430;vz-=max(0,1-r/60)*70
        rd=noise.hetero_terrain(Vector((x*.0035,y*.0035,0)),.9,2.1,7,.7)*58;gul=abs(noise.fractal(Vector((math.atan2(y-1400,x+430)*4.5,r*.002,2)),1.,2.,5))*60*min(1,max(0,1-r/560)*2.2)*min(1,r/130)
        V.append((x,y,max(-5,rd*math.sin(math.pi*min(1,j/(my-1)*1.0))+vz-gul-10)))
for j in range(my-1):
    for i in range(mx-1):a=j*mx+i;F.append((a,a+1,a+mx+1,a+mx))
obj('munti',V,F,mat('munti',(.055,.07,.04),.95,(.16,.13,.10),.012,hz=3600.),sm=True)
# frunza de feriga (penata)
def frond(L,w,seg=16,dr=.9,rise=.9):
    V=[];F=[];c=[]
    for i in range(seg+1):
        t=i/seg;c.append(Vector((L*t*math.cos(rise*(1-t*dr)),0,L*t*math.sin(rise*(1-t*1.15*dr)))))
    for i in range(1,seg):
        t=i/seg;ww=w*math.sin(math.pi*min(1,t*.82+.16))**.8
        for s in(1,-1):
            p=c[i];d=(c[i+1]-c[i-1]).normalized();q=p+Vector((d.x*ww*.35,s*ww,d.z*ww*.35-ww*.28));b=len(V);hw=d*(L/seg*.40);V+= [p-hw,p+hw,q+hw*.15,q-hw*.15];F.append((b,b+1,b+2,b+3))
    return V,F
def clump(n,k,L,w,m,rise=(.5,1.2),trunk=0,tm=None):
    V=[];F=[]
    for i in range(k):
        v,f=frond(L*(.7+.5*rg.random()),w,rise=rise[0]+(rise[1]-rise[0])*rg.random());R=Matrix.Rotation(i/k*6.283+rg.random()*.5,3,'Z');b=len(V);V+=[R@x+Vector((0,0,trunk)) for x in v];F+=[tuple(b+z for z in g) for g in f]
    o=obj(n,V,F,m,False)
    if trunk:
        V=[];F=[]
        for j in range(15):
            for a in range(10):r=.17*(1+.12*(j%2))*(1.25-.35*j/14);V.append((r*math.cos(a*.6283),r*math.sin(a*.6283),trunk*j/14))
        for j in range(14):
            for a in range(10):F.append((j*10+a,j*10+(a+1)%10,j*10+10+(a+1)%10,j*10+10+a))
        t=obj(n+'t',V,F,tm,False);return [o,t]
    return [o]
gf=mat('feriga',(.045,.10,.016),.55,(.10,.15,.03),1.2,tr=1);gf2=mat('feriga2',(.10,.115,.025),.6,(.17,.14,.045),1.,tr=1);gp=mat('palm',(.035,.085,.02),.45,(.07,.12,.03),.8,tr=1);tr=mat('trunchi',(.05,.035,.022),.95,(.11,.08,.05),6.);ac=mat('ace',(.012,.032,.012),.7,(.03,.055,.018),.6)
C1=[clump(f'f{i}',13,.85,.15,gf,(.55,1.25)) for i in range(4)]+[clump(f'g{i}',11,.65,.11,gf2,(.4,1.2)) for i in range(2)]
C2=[clump(f'p{i}',20,2.1,.36,gp,(.45,1.35),trunk=[1.1,2.6,3.6][i],tm=tr) for i in range(3)]
def conifer(n,HT,R):
    V=[];F=[]
    for i in range(int(HT*26)):
        t=rg.random()**.8;z=HT*(.16+.84*t);l=R*(1-t)**.75*(.55+.6*rg.random())+.25;a=rg.random()*6.283;u=Vector((math.cos(a),math.sin(a),0));v=Vector((-u.y,u.x,0));dz=-.22*l
        for k in range(5):
            s0,s1=k/5,(k+1)/5;p=u*(l*s0)+Vector((0,0,z+dz*s0*s0+.25*l*s0*.6));q=u*(l*s1)+Vector((0,0,z+dz*s1*s1+.25*l*s1*.6));ww=.34*l*(1-s0)**.6*.5+.08;j=(rg.random()-.5)*.25;b=len(V);V+=[p-v*ww,p+v*ww,q+v*ww*.55+Vector((0,0,-.12-j)),q-v*ww*.55+Vector((0,0,-.12+j))];F.append((b,b+1,b+2,b+3))
    o=obj(n,V,F,ac,False);V=[];F=[]
    for j in range(2):
        for a in range(8):r=(.30,.05)[j]*HT/18;V.append((r*math.cos(a*.7854),r*math.sin(a*.7854),HT*.97*j))
    for a in range(8):F.append((a,(a+1)%8,8+(a+1)%8,8+a))
    return [o,obj(n+'t',V,F,tr,False)]
C3=[conifer(f'c{i}',[17,22,26,14][i],[3.4,3.9,4.3,3.][i]) for i in range(4)]
def pune(C,x,y,s):
    M=Matrix.Translation((x,y,h(x,y)-.03))@Matrix.Rotation(rg.random()*6.283,4,'Z')@Matrix.Scale(s,4)
    for o in C:i=bpy.data.objects.new('i',o.data);i.matrix_world=M;S.collection.objects.link(i)
X=lambda y:(rg.random()-.5)*(16+y*2.1)
for _ in range(8500):
    y=-6.5+rg.random()**1.9*75;x=X(max(y+8,0))
    if noise.noise(Vector((x*.12,y*.12,7)))>(-.2 if y>9 else .0):pune(C1[rg.integers(6)],x,y,.55+.7*rg.random())
for _ in range(90):
    y=14+rg.random()**1.5*110;x=X(y)
    if y<32 and abs(x)<11:continue
    pune(C2[rg.integers(3)],x,y,.8+.6*rg.random())
for _ in range(1500):
    y=55+rg.random()**1.3*520;x=X(y)
    if y<120 and abs(x)<y*.28:continue
    if noise.noise(Vector((x*.012,y*.012,3)))>-.12:pune(C3[rg.integers(4)],x,y,.75+.5*rg.random())
# camera: orizontul la 41% de sus, solul la picioarele animalului la ~0.71
cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;k.location=(0,-16,2.5);k.rotation_euler=(math.pi/2,0,0);cd.lens=30;cd.clip_end=6000;cd.shift_y=-(.5-float(sys.argv[5]) if len(sys.argv)>5 else .0)*H/W
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background'];E=n.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/l/sky.hdr');n.links.new(E.outputs[0],bg.inputs[0])
# cer vizibil: gradient + nori fini
lp=n.nodes.new('ShaderNodeLightPath');b2=n.nodes.new('ShaderNodeBackground');mx_=n.nodes.new('ShaderNodeMixShader');tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');n.links.new(tc.outputs['Generated'],sp.inputs[0]);g=n.nodes.new('ShaderNodeValToRGB');n.links.new(sp.outputs[2],g.inputs[0]);e=g.color_ramp.elements;e[0].position=0;e[0].color=(.66,.72,.78,1);e[1].position=.55;e[1].color=(.13,.30,.60,1);z=e.new(.12);z.color=(.47,.60,.75,1)
mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.1,1.1,4.2);n.links.new(tc.outputs['Generated'],mp.inputs[0]);no=n.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=2.3;no.inputs['Detail'].default_value=12;no.inputs['Roughness'].default_value=.60;no.inputs['Distortion'].default_value=.35;n.links.new(mp.outputs[0],no.inputs['Vector']);mr=n.nodes.new('ShaderNodeMapRange');mr.interpolation_type='SMOOTHSTEP';mr.inputs[1].default_value=.50;mr.inputs[2].default_value=.72;mr.inputs[4].default_value=.85;n.links.new(no.outputs[0],mr.inputs[0]);mi=n.nodes.new('ShaderNodeMix');mi.data_type='RGBA';n.links.new(mr.outputs[0],mi.inputs[0]);n.links.new(g.outputs[0],mi.inputs[6]);mi.inputs[7].default_value=(.90,.88,.86,1);n.links.new(mi.outputs[2],b2.inputs[0]);n.links.new(lp.outputs['Is Camera Ray'],mx_.inputs[0]);n.links.new(bg.outputs[0],mx_.inputs[1]);n.links.new(b2.outputs[0],mx_.inputs[2]);n.links.new(mx_.outputs[0],n.nodes['World Output'].inputs[0]);bg.inputs[1].default_value=.9;b2.inputs[1].default_value=1.
s=bpy.data.lights.new('s','SUN');s.energy=5.6;s.angle=.02;s.color=(1,.92,.80);so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((.45,-.55,.85)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.0;S.render.filepath=out;bpy.ops.render.render(write_still=True)
