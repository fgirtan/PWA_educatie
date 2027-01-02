# rend.py specie.npz iesire.png az el latime W H probe [transparent]
import bpy,sys,numpy as np,math,json
from mathutils import Vector
a=sys.argv;d=np.load(a[1],allow_pickle=True);v,f=d['v'],d['f'];sp=json.loads(str(d['mat']));bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mesh(n,v,f,sm=True):
    m=bpy.data.meshes.new(n);m.from_pydata(v.tolist(),[],f.tolist());m.polygons.foreach_set('use_smooth',[sm]*len(m.polygons));o=bpy.data.objects.new(n,m);S.collection.objects.link(o);return o
o=mesh('corp',v,f)
def at(n,x,t='FLOAT'):
    A=o.data.attributes.new(n,t,'POINT');A.data.foreach_set('value' if t=='FLOAT' else 'vector',np.asarray(x,'f4').ravel())
at('rest',d['rest'] if 'rest' in d else v,'FLOAT_VECTOR')
for k in('corn','gura','tint','umbra','model','fin','pana','rnd'):at(k,d[k] if k in d else np.zeros(len(v)))
m=bpy.data.materials.new('p');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];o.data.materials.append(m)
def nd(t,**k):
    n=N.new('ShaderNode'+t)
    for q,w in k.items():
        if hasattr(n,q):setattr(n,q,w)
        else:n.inputs[q].default_value=w
    return n
def A(n,o='Fac'):x=nd('Attribute',attribute_name=n);return x.outputs[o]
R=A('rest','Vector')
def noise(sc,det=5,rg=.55,dist=0):x=nd('TexNoise',Scale=sc,Detail=det,Roughness=rg,Distortion=dist);L.new(R,x.inputs['Vector']);return x.outputs['Fac']
def voro(sc,feat='DISTANCE_TO_EDGE'):
    x=nd('TexVoronoi',feature=feat,Scale=sc);w=nd('VectorMath',operation='ADD');nz=nd('TexNoise',Scale=sc*.35);L.new(R,nz.inputs['Vector']);sc2=nd('VectorMath',operation='SCALE',Scale=.35/sc);L.new(nz.outputs['Color'],sc2.inputs[0]);L.new(R,w.inputs[0]);L.new(sc2.outputs[0],w.inputs[1]);L.new(w.outputs[0],x.inputs['Vector']);return x.outputs['Distance'],x
def ma(op,x,y,c=False):
    n=nd('Math',operation=op,use_clamp=c)
    for i,q in enumerate((x,y)):
        if isinstance(q,(int,float)):n.inputs[i].default_value=q
        else:L.new(q,n.inputs[i])
    return n.outputs[0]
def rmp(x,p0,p1):n=nd('MapRange',clamp=True);n.interpolation_type='SMOOTHSTEP';n.inputs[1].default_value=p0;n.inputs[2].default_value=p1;L.new(x,n.inputs[0]);return n.outputs[0]
def mix(fc,c1,c2,bt='MIX'):
    n=nd('Mix',data_type='RGBA',blend_type=bt)
    if isinstance(fc,(int,float)):n.inputs[0].default_value=fc
    else:L.new(fc,n.inputs[0])
    for i,c in((6,c1),(7,c2)):
        if isinstance(c,(tuple,list)):n.inputs[i].default_value=(*c[:3],1)
        else:L.new(c,n.inputs[i])
    return n.outputs[2]
C=sp['col'];big,fin_=sp['solz']
E1,_=voro(big);E2,_=voro(fin_);e1=rmp(E1,0.,.16);e2=rmp(E2,0.,.2)
# culoare: spate inchis, burta deschisa, pete, praf
c=mix(A('umbra'),C['burta'],C['spate']);c=mix(ma('MULTIPLY',rmp(noise(sp.get('pete',2.2),6,.6,.6),.50,.60),sp.get('kpete',.55)),c,C['pata']);c=mix(rmp(noise(9,8,.7),.3,.75),mix(.35,c,(.02,.015,.01)),c)
c=mix(ma('MULTIPLY',A('model'),1.),c,C['model'])
if sp.get('dungi'):
    wv=nd('TexWave',wave_type='BANDS',bands_direction='X',Scale=sp['dungi'],Distortion=11.,Detail=4.);wv.inputs['Detail Scale'].default_value=.9;wv.inputs['Detail Roughness'].default_value=.62;st=nd('Mapping');st.inputs['Scale'].default_value=(1,.35,.35);L.new(R,st.inputs[0]);L.new(st.outputs[0],wv.inputs['Vector'])
    c=mix(ma('MULTIPLY',ma('MULTIPLY',rmp(wv.outputs['Fac'],.50,.74),ma('MULTIPLY',A('tint'),rmp(noise(1.1,3),.34,.56))),sp.get('kdungi',.85)),c,C['tint'])
else:c=mix(A('tint'),c,C['tint'])
c=mix(ma('MULTIPLY',ma('SUBTRACT',1.,e1),.45),c,mix(.7,c,(.015,.01,.008)))
c=mix(ma('MULTIPLY',ma('SUBTRACT',1.,e2),.28),c,mix(.7,c,(.015,.01,.008)))
c=mix(ma('MULTIPLY',A('pana'),ma('MULTIPLY',A('rnd'),.55)),c,mix(.62,c,(.006,.004,.003)));ho=mix(rmp(noise(14,6,.6,1.),.3,.7),C['corn1'],C['corn2']);c=mix(A('corn'),c,ho);c=mix(A('gura'),c,C['gura']);L.new(c,P.inputs['Base Color'])
rg=ma('ADD',ma('MULTIPLY',noise(20,4),.22),sp.get('rug',.50));rg=ma('SUBTRACT',rg,ma('MULTIPLY',A('corn'),.22));rg=ma('SUBTRACT',rg,ma('MULTIPLY',A('gura'),.3));L.new(rg,P.inputs['Roughness']);P.inputs['Specular IOR Level'].default_value=.45
P.inputs['Subsurface Weight'].default_value=.06;P.inputs['Subsurface Radius'].default_value=(.05,.02,.01);P.inputs['Subsurface Scale'].default_value=.3
# relief: solzi, cute
pi=ma('SUBTRACT',1.,ma('MAXIMUM',A('corn'),A('pana')));kf=ma('SUBTRACT',1.,ma('MULTIPLY',A('fin'),.75))
w=nd('TexWave',wave_type='BANDS',Scale=sp.get('cute',5.),Distortion=9.,Detail=4.);w.inputs['Detail Scale'].default_value=1.6;L.new(R,w.inputs['Vector'])
H=ma('ADD',ma('MULTIPLY',ma('MULTIPLY',e1,sp['rel'][0]),kf),ma('MULTIPLY',e2,sp['rel'][1]));H=ma('ADD',H,ma('MULTIPLY',w.outputs['Fac'],sp['rel'][2]));H=ma('ADD',H,ma('MULTIPLY',noise(6,8,.65),sp['rel'][3]));H=ma('MULTIPLY',H,pi);H=ma('ADD',H,ma('MULTIPLY',ma('MULTIPLY',noise(26,5,.6,2.),.006),A('corn')))
b=nd('Bump',Strength=1.,Distance=1.);L.new(H,b.inputs['Height']);L.new(b.outputs[0],P.inputs['Normal'])
def simpl(n,c,r=.5,**k):
    q=bpy.data.materials.new(n);q.use_nodes=True;p=q.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r
    for i,j in k.items():p.inputs[i].default_value=j
    return q
PIESE=[]
# ochi: sclera inchisa + iris + cornee
for e in d['ochi']:
    e=np.array(e,float);p=Vector(e[:3]);dr=Vector(e[3:6]).normalized();r=float(e[6])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=48,radius=r,location=p);q=bpy.context.object;q.rotation_euler=dr.to_track_quat('Z','Y').to_euler();bpy.ops.object.shade_smooth()
    M=simpl('ochi',(.02,.01,.005),.03,**{'Coat Weight':1.,'Coat Roughness':.0});n=M.node_tree;tc=n.nodes.new('ShaderNodeTexCoord');sx=n.nodes.new('ShaderNodeSeparateXYZ');cr=n.nodes.new('ShaderNodeValToRGB');n.links.new(tc.outputs['Object'],sx.inputs[0]);dv=n.nodes.new('ShaderNodeMath');dv.operation='DIVIDE';dv.inputs[1].default_value=r;n.links.new(sx.outputs[2],dv.inputs[0]);n.links.new(dv.outputs[0],cr.inputs[0])
    el=cr.color_ramp.elements;el[0].position=.0;el[0].color=(.03,.015,.01,1);el[1].position=.965;el[1].color=(.002,.002,.002,1)
    for po,co in((.66,(.05,.02,.01,1)),(.70,(*sp['iris'],1)),(.90,tuple(x*.55 for x in sp['iris'])+(1,)),(.945,(.004,.003,.003,1))):z=el.new(po);z.color=co
    n.links.new(cr.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);q.data.materials.append(M);PIESE.append((q,'cap'))
# gheare / unghii: con rotunjit curbat
if 'ung' in d and len(d['ung']):
    M=simpl('ung',sp.get('ungc',(.07,.055,.045)),.35)
    for iu,u in enumerate(d['ung']):
        p,dr,r,l=Vector(u[:3]),Vector(u[3:6]).normalized(),u[6],u[7];cu=u[8];V=[];Fc=[];nr,ns=14,18;up=Vector((0,0,1));sd=dr.cross(up).normalized();up=sd.cross(dr)
        for i in range(nr+1):
            t=i/nr;cc=p+dr*(l*t)-up*(cu*l*t*t);rr=r*max(1-t**1.6,.03)
            for j in range(ns):
                an=2*math.pi*j/ns;V.append(cc+sd*(math.cos(an)*rr*(1 if l<r*1.6 else .72))+up*(math.sin(an)*rr*(.8 if l<r*1.6 else 1)))
        for i in range(nr):
            for j in range(ns):Fc.append((i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j))
        q=mesh('u',np.array([list(x) for x in V]),np.array(Fc));q.data.materials.append(M);PIESE.append((q,str(d['ub'][iu])))
if 'dinti' in d and len(d['dinti']):
    M=simpl('dinte',(.62,.50,.34),.28,**{'Subsurface Weight':.15,'Subsurface Scale':.02})
    for u in d['dinti']:
        p,dr,bk,r,l=Vector(u[:3]),Vector(u[3:6]).normalized(),Vector(u[6:9]).normalized(),u[9],u[10];sd=dr.cross(bk).normalized();V=[];Fc=[];nr,ns=10,12
        for i in range(nr+1):
            t=i/nr;cc=p+dr*(l*t)+bk*(l*.22*t*t);rr=r*max((1-t**2.2),.04)
            for j in range(ns):an=2*math.pi*j/ns;V.append(cc+sd*math.cos(an)*rr*.72+bk*math.sin(an)*rr)
        for i in range(nr):
            for j in range(ns):Fc.append((i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j))
        q=mesh('t',np.array([list(x) for x in V]),np.array(Fc));q.data.materials.append(M);PIESE.append((q,'cap'))
az,el=math.radians(float(a[3])),math.radians(float(a[4]));W_,H_=int(a[6]),int(a[7]);tr=len(a)>9 and a[9]=='t'
lo,hi=v.min(0),v.max(0);cn=(lo+hi)/2
if len(a)>10:cn=np.array([float(x) for x in a[10].split(',')])
u=Vector((math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),math.sin(el)));cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;sz=float(a[5])
if tr:cd.type='ORTHO';cd.ortho_scale=sz;k.location=Vector(cn)+u*60;cd.clip_end=500
else:cd.lens=70;k.location=Vector(cn)+u*(sz*70/36);cd.dof.use_dof=False
k.rotation_euler=u.to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;bg=n.nodes['Background'];E=n.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load(sp.get('hdr'));mp=n.nodes.new('ShaderNodeMapping');tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Generated'],mp.inputs[0]);mp.inputs['Rotation'].default_value[2]=math.radians(sp.get('rothdr',0));n.links.new(mp.outputs[0],E.inputs[0]);n.links.new(E.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=sp.get('khdr',.8)
s=bpy.data.lights.new('s','SUN');s.energy=sp.get('soare',3.6);s.angle=.03;s.color=(1,.93,.82);so=bpy.data.objects.new('s',s);side=Vector((u.x,u.y,0)).normalized();so.rotation_euler=((side*.42+Vector((.12,0,1.25))) if tr else (side*.75+Vector((.55,0,1.25)))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
if sp.get('apa'):
    s.color=(.72,.93,1.);s.energy=5.6;n.links.remove(bg.inputs[0].links[0]);bg.inputs[0].default_value=(.16,.36,.50,1);bg.inputs[1].default_value=1.35
if not tr:
    bpy.ops.mesh.primitive_plane_add(size=400);g=bpy.context.object;M=simpl('sol',(.20,.15,.10),.95);n=M.node_tree;t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.2;t.inputs['Detail'].default_value=12;t.inputs['Roughness'].default_value=.7;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],t.inputs['Vector']);r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.09,.07,.04,1);r.color_ramp.elements[1].color=(.34,.27,.17,1);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.65;n.links.new(t.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']);b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.12;n.links.new(t.outputs[0],b.inputs['Height']);n.links.new(b.outputs[0],n.nodes['Principled BSDF'].inputs['Normal']);g.data.materials.append(M)
else:
    S.render.film_transparent=True
    if not (sp.get('apa') or sp.get('aer')):bpy.ops.mesh.primitive_plane_add(size=200);bpy.context.object.is_shadow_catcher=True
S.render.engine='CYCLES';S.cycles.samples=int(a[8]);S.cycles.use_denoising=True;S.cycles.use_adaptive_sampling=True;S.render.resolution_x=W_;S.render.resolution_y=H_;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=sp.get('exp',0.);S.render.image_settings.file_format='PNG';S.render.filepath=a[2]
if 'anim' not in a:bpy.ops.render.render(write_still=True)
else:
    import mers;mers.fa(bpy,S,o,PIESE,d,a,Vector)
