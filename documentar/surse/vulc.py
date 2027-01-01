import bpy,numpy as np,math,mathutils,sys,os
from scipy import ndimage as nd
a,b,step,res,smp=map(int,sys.argv[1:6]); NF=48
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
rng=np.random.default_rng(4)
def fbm2(nx,ny,per,oct=6,seed=1,ridge=False):
    r=np.random.default_rng(seed); o=np.zeros((ny,nx)); amp=1
    for k in range(oct):
        g=r.standard_normal((max(2,int(ny/per))+3,max(2,int(nx/per))+3)); z=nd.zoom(g,(ny/(g.shape[0]-2.01),nx/(g.shape[1]-2.01)),order=3)[:ny,:nx]; o+=amp*(1-2*np.abs(z) if ridge else z); amp*=.5; per=max(2,per/2)
    return o/1.6
X0,X1=-8,8; NX=1300
def H(x,y):
    r=np.hypot(x,y); h=2.55*np.exp(-r*.62)-.10*np.exp(-(r/.5)**2); return h-.42*np.clip(1-(r/.26)**2,0,1)
def obj(n,v,nx,ny,flip,attrs={}):
    i=np.arange(nx*ny).reshape(ny,nx); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    if flip:q=q[:,::-1]
    m=bpy.data.meshes.new(n); m.vertices.add(len(v)); m.vertices.foreach_set('co',v.astype(np.float32).ravel()); m.loops.add(q.size); m.loops.foreach_set('vertex_index',q.ravel().astype(np.int32)); m.polygons.add(len(q)); m.polygons.foreach_set('loop_start',np.arange(0,q.size,4)); m.update(); m.polygons.foreach_set('use_smooth',np.ones(len(q),bool))
    for k,c in attrs.items(): at=m.attributes.new(k,'FLOAT_COLOR','POINT'); at.data.foreach_set('color',c.astype(np.float32).ravel())
    o=bpy.data.objects.new(n,m); s.collection.objects.link(o); return o
xs=np.linspace(X0,X1,NX)
# teren (jumatatea din spate)
NY=520; ys=np.linspace(0,9,NY)**1.25/9**.25; Xg,Yg=np.meshgrid(xs,ys); ang=np.arctan2(Yg,Xg); rr=np.hypot(Xg,Yg)
rid=nd.map_coordinates(fbm2(900,300,60,5,7,True),[np.clip(rr*26,0,299),(ang/np.pi*880)%899],order=1)
bump=fbm2(NX,NY,90,7,3)*.07+fbm2(NX,NY,30,6,9,True)*.03+rid*.11*np.clip(rr*1.4-.3,0,1)*np.exp(-rr*.35)
Z=H(Xg,Yg)+bump*np.clip(rr*3,0.1,1); top=Z[0]
ter=obj('ter',np.c_[Xg.ravel(),Yg.ravel(),Z.ravel()],NX,NY,False)
# fata taiata
NZ=700; B=-5.2; t=np.linspace(0,1,NZ)[:,None]; Zf=B+t*(top-B)[None]; Xf=np.repeat(xs[None],NZ,0)
wob=fbm2(NX,NZ,160,5,11)*.10
depth=(H(Xf,0)*np.exp(-np.clip(-Zf,0,9)*1.1)-Zf)+wob
lay=np.sin(depth*17+fbm2(NX,NZ,120,4,5)*1.5); band=np.floor(depth*5.2+.3*np.sin(depth*9)); h=np.sin(band*127.1)*43758.5; tone=h-np.floor(h)
ch=(Xf/1.75)**2+((Zf+2.25)/.72)**2+fbm2(NX,NZ,110,5,21)*.17
chm=np.clip((1-ch)*6+.5,0,1); cw=.085+.05*np.clip(-Zf-1,0,1)+.06*np.clip((Zf-1.75)*2,0,1); cx=.05*np.sin(Zf*2.3)+fbm2(NX,NZ,70,4,33)*.022
cod=np.clip((cw-np.abs(Xf-cx))*40+.5,0,1)*(Zf>-2.2)*(Zf<2.6); crack=np.zeros_like(Xf)
mg=np.maximum(chm,cod); rel=(tone-.5)*.05+lay*.010+fbm2(NX,NZ,14,5,41)*.014+fbm2(NX,NZ,60,5,43,True)*.02
Yf=-rel*np.clip((top-Zf)*6,0,1)+.24*np.clip((1-ch)*1.5,0,1)**.6+.07*cod
glow=np.exp(-np.clip(ch-1,0,9)*1.3)
obj('cut',np.c_[Xf.ravel(),Yf.ravel(),Zf.ravel()],NX,NZ,False,{'a':np.stack([tone,np.clip(Zf*1.5+.5+fbm2(NX,NZ,80,5,51)*.6,0,1),mg,glow],-1).reshape(-1,4)})
def mat(n):
    M=bpy.data.materials.new(n); M.use_nodes=True; M.node_tree.nodes.clear(); return M,M.node_tree.nodes,M.node_tree.links
def ramp(N,L,f,cs):
    r=N.new('ShaderNodeValToRGB'); L.new(f,r.inputs[0]); e=r.color_ramp.elements
    while len(e)<len(cs): e.new(.5)
    for q,(p,c) in zip(e,cs): q.position=p;q.color=(*c,1)
    return r.outputs[0]
def noise(N,L,co,sc,d=8): n=N.new('ShaderNodeTexNoise'); L.new(co,n.inputs['Vector']); n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=.62; return n.outputs[0]
def M2(N,L,op,x,y):
    n=N.new('ShaderNodeMath');n.operation=op
    for i,v in enumerate((x,y)):
        if hasattr(v,'node'):L.new(v,n.inputs[i])
        else:n.inputs[i].default_value=v
    return n.outputs[0]
def mixc(N,L,f,x,y,bt='MIX'):
    n=N.new('ShaderNodeMix');n.data_type='RGBA';n.blend_type=bt
    if hasattr(f,'node'):L.new(f,n.inputs[0])
    else:n.inputs[0].default_value=f
    for i,v in((6,x),(7,y)):
        if hasattr(v,'node'):L.new(v,n.inputs[i])
        else:n.inputs[i].default_value=(*v,1)
    return n.outputs[2]
# roca
M,N,L=mat('cut'); co=N.new('ShaderNodeTexCoord').outputs['Object']; A=N.new('ShaderNodeAttribute');A.attribute_name='a';sp=N.new('ShaderNodeSeparateColor');L.new(A.outputs['Color'],sp.inputs[0]); tn,up,mm=sp.outputs; gl=A.outputs['Alpha']; xyz=N.new('ShaderNodeSeparateXYZ');L.new(co,xyz.inputs[0])
n1=noise(N,L,co,7);n2=noise(N,L,co,38)
cone=ramp(N,L,tn,[(0,(.045,.040,.040)),(.3,(.24,.12,.07)),(.55,(.07,.062,.06)),(.8,(.34,.19,.11)),(1,(.10,.09,.085))]); crust=ramp(N,L,tn,[(0,(.13,.10,.08)),(.35,(.34,.24,.16)),(.6,(.16,.14,.13)),(.85,(.44,.31,.20)),(1,(.19,.15,.13))])
c=mixc(N,L,up,crust,cone); c=mixc(N,L,.75,c,ramp(N,L,n1,[(.25,(.45,.45,.45)),(.75,(1.5,1.45,1.4))]),'MULTIPLY'); c=mixc(N,L,.6,c,ramp(N,L,n2,[(.3,(.5,.5,.5)),(.7,(1.4,1.4,1.4))]),'MULTIPLY')
P=N.new('ShaderNodeBsdfPrincipled');L.new(c,P.inputs['Base Color']);P.inputs['Roughness'].default_value=.85;bp=N.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.03;L.new(n2,bp.inputs['Height']);L.new(bp.outputs[0],P.inputs['Normal'])
lev=N.new('ShaderNodeValue'); z=M2(N,L,'ADD',xyz.outputs[2],M2(N,L,'MULTIPLY',M2(N,L,'SUBTRACT',n1,.5),.12)); below=M2(N,L,'LESS_THAN',z,lev.outputs[0])
mp=N.new('ShaderNodeMapping');L.new(co,mp.inputs[0]);dn=noise(N,L,mp.outputs[0],3.2,7)
ec=ramp(N,L,dn,[(.30,(.30,.012,.001)),(.45,(.95,.09,.005)),(.58,(1,.30,.03)),(.72,(1,.62,.17))]); E=N.new('ShaderNodeEmission');L.new(ec,E.inputs[0]);E.inputs[1].default_value=5.5
dark=N.new('ShaderNodeBsdfDiffuse');dark.inputs[0].default_value=(.012,.008,.007,1);ms=N.new('ShaderNodeMixShader');L.new(below,ms.inputs[0]);L.new(dark.outputs[0],ms.inputs[1]);L.new(E.outputs[0],ms.inputs[2])
# roca incinsa langa magma
Eh=N.new('ShaderNodeEmission');Eh.inputs[0].default_value=(1,.10,.01,1);L.new(M2(N,L,'MULTIPLY',M2(N,L,'POWER',gl,9),.35),Eh.inputs[1]);ad=N.new('ShaderNodeAddShader');L.new(P.outputs[0],ad.inputs[0]);L.new(Eh.outputs[0],ad.inputs[1])
mx=N.new('ShaderNodeMixShader');L.new(mm,mx.inputs[0]);L.new(ad.outputs[0],mx.inputs[1]);L.new(ms.outputs[0],mx.inputs[2]);O=N.new('ShaderNodeOutputMaterial');L.new(mx.outputs[0],O.inputs[0]);bpy.data.objects['cut'].data.materials.append(M)
# panta
M,N,L=mat('ter');co=N.new('ShaderNodeTexCoord').outputs['Object'];n1=noise(N,L,co,2.5);n2=noise(N,L,co,26);c=ramp(N,L,n1,[(.3,(.028,.026,.027)),(.5,(.075,.058,.050)),(.7,(.12,.085,.068))]);c=mixc(N,L,.7,c,ramp(N,L,n2,[(.3,(.5,.5,.5)),(.7,(1.5,1.5,1.5))]),'MULTIPLY');P=N.new('ShaderNodeBsdfPrincipled');L.new(c,P.inputs['Base Color']);P.inputs['Roughness'].default_value=.95;bp=N.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.06;L.new(n2,bp.inputs['Height']);L.new(bp.outputs[0],P.inputs['Normal']);O=N.new('ShaderNodeOutputMaterial');L.new(P.outputs[0],O.inputs[0]);bpy.data.objects['ter'].data.materials.append(M)
# cer de amurg
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;tc=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sx.inputs[0]);cs=ramp(N,L,sx.outputs[2],[(.0,(.55,.24,.12)),(.035,(.26,.17,.20)),(.11,(.055,.085,.19)),(.4,(.012,.026,.08))]);L.new(cs,N['Background'].inputs[0]);N['Background'].inputs[1].default_value=.8
def area(loc,e,sz,col,tgt=(0,0,0)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(mathutils.Vector(tgt)-o.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
area((-9,-9,6),900,5,(1,.80,.62));area((9,4,6),700,4,(1,.55,.32));area((-3,-14,1),420,9,(.75,.82,1))
pl=bpy.data.lights.new('p','POINT');pl.color=(1,.28,.06);pl.shadow_soft_size=.12;po=bpy.data.objects.new('p',pl);po.location=(0,.12,2.25);s.collection.objects.link(po)
c=bpy.data.cameras.new('c');c.lens=42;co=bpy.data.objects.new('c',c);co.location=(-1.9,-13.2,1.1);co.rotation_euler=(mathutils.Vector((-1.9,0,-.38))-co.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(co);s.camera=co
s.render.engine='CYCLES';s.cycles.samples=smp;s.cycles.use_denoising=True;s.cycles.max_bounces=3;s.render.resolution_x=res;s.render.resolution_y=res*9//16;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.use_persistent_data=True
for f in range(a,b,step):
    p=f/(NF-1);p=p*p*(3-2*p);lev.outputs[0].default_value=(-1.42 if f==0 else 2.16);mp.inputs['Location'].default_value=(0,0,0);pl.energy=70 if f else 0;E.inputs[1].default_value=1.55
    s.render.filepath=os.path.abspath(f'vf/{f:03d}.png');bpy.ops.render.render(write_still=True)
