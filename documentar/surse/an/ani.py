# ani.py <model> <actiune> <cadre> <latime px> [k=v ...]  -> out/<nume>_NN.png + json. Blana = particule (fire reale)
import bpy,sys,os,math,json,glob
import numpy as np
from mathutils import Matrix,Vector
name,act,N,W=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);K=dict(a.split('=') for a in sys.argv[5:])
f=lambda k,d:type(d)(K.get(k,d))
tip=f('tip','blana');az=f('az',74.);el=f('el',5.);sub=f('sub',2);fur=f('fur',.035);cnt=f('n',150000);sam=f('s',16);rough=f('r',.75);iese=K.get('o',name);apa=f('apa',0);bump=f('b',.25);only=K.get('cadru');wob=f('wob',.012)
base=os.path.dirname(os.path.abspath(__file__));src=(glob.glob(f'{base}/../npm/fac/package/glb/{name}-base.glb')+glob.glob(f'{base}/../npm/pengcut-models-*/package/glb/{name}-base.glb')+glob.glob(f'{base}/../npm/pengcut-models-*/package/glb/{name}-*.glb')+glob.glob(f'{base}/../npm/*/package/glb/{name}.glb')+[name])[0]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if 'cosphere' in o.name:bpy.data.objects.remove(o,do_unlink=True)
M=[o for o in bpy.data.objects if o.type=='MESH'];arm=next((o for o in bpy.data.objects if o.type=='ARMATURE'),None)
A=next((a for a in bpy.data.actions if a.name.split('_')[0]==act or a.name==act),None)
if arm and A:
    arm.animation_data_create()
    for t in list(arm.animation_data.nla_tracks):arm.animation_data.nla_tracks.remove(t)
    arm.animation_data.action=A
    if A.slots:arm.animation_data.action_slot=A.slots[0]
    f0,f1=A.frame_range
else:f0=f1=1
def nod(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():
        if a[0]=='i':n.inputs[int(a[1:])].default_value=b
        else:setattr(n,a,b)
    return n
import bmesh
for m in M:
    me=m.data;ca=me.color_attributes
    if ca:   # culoare pe colturi -> media pe varfurile sudate, apoi o usoara amestecare intre vecini
        c=ca[0];dom=c.domain;arr=np.zeros(len(c.data)*4,'f4');c.data.foreach_get('color',arr);arr=arr.reshape(-1,4)
        if dom=='CORNER':
            li=np.zeros(len(me.loops),'i4');me.loops.foreach_get('vertex_index',li);v=np.zeros((len(me.vertices),4));n=np.zeros(len(me.vertices));np.add.at(v,li,arr);np.add.at(n,li,1);v/=np.maximum(n,1)[:,None]
        else:v=arr
        co=np.zeros(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);q=np.round(co/ (np.ptp(co,0).max()*2e-5)).astype('i8');_,ix=np.unique(q,axis=0,return_inverse=True);ix=ix.ravel();k=ix.max()+1
        vc=np.zeros((k,4));cn=np.zeros(k);np.add.at(vc,ix,v);np.add.at(cn,ix,1);v=(vc/cn[:,None])[ix]
        if dom=='CORNER':cl=arr;av=v[li]
        else:
            li=np.zeros(len(me.loops),'i4');me.loops.foreach_get('vertex_index',li);cl=arr[li];av=v[li]
        df=np.abs(np.sqrt(np.clip(cl[:,:3],0,1))-np.sqrt(np.clip(av[:,:3],0,1))).max(1);wg=np.clip((df-f('k0',.07))/.06,0,1)[:,None];cl=cl*wg+av*(1-wg)
        if K.get('cul'):   # corectie de culoare pentru specia din modul: expresie pe r,g,b
            e_=dict(r=cl[:,0].copy(),g=cl[:,1].copy(),b=cl[:,2].copy(),np=np);e_['l']=cl[:,:3].mean(1);co_=np.zeros(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co_);co_=co_.reshape(-1,3);co_=((co_-co_.min(0))/np.ptp(co_,0))[li];e_.update(x=co_[:,0],y=co_[:,1],z=co_[:,2],abs=np.abs);q_=eval(K['cul'],e_);cl[:,0],cl[:,1],cl[:,2]=[np.broadcast_to(x,len(cl)) for x in q_]
        for c in list(ca):ca.remove(c)
        a=me.color_attributes.new('Cc','FLOAT_COLOR','CORNER');a.data.foreach_set('color',np.clip(cl,0,1).astype('f4').ravel());me.color_attributes.active_color=a
    if arm is not None or ca:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=max(m.dimensions)*2e-5);bm.to_mesh(me);bm.free()
        try:me.normals_split_custom_set([(0,0,0)]*len(me.loops))
        except Exception:pass
        if ca:
            li=np.zeros(len(me.loops),'i4');me.loops.foreach_get('vertex_index',li);cq=np.zeros(len(me.loops)*4,'f4');me.color_attributes['Cc'].data.foreach_get('color',cq);cq=cq.reshape(-1,4);col=np.ones((len(me.vertices),4));np.minimum.at(col,li,cq)
            co=np.zeros(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);nx=(co-co.min(0))/np.maximum(np.ptp(co,0),1e-6)
            import scipy.sparse as sp_;from scipy.sparse.csgraph import connected_components as cc_
            ed=np.zeros(len(me.edges)*2,'i4');me.edges.foreach_get('vertices',ed);ed=ed.reshape(-1,2);nv=len(co);_,lb=cc_(sp_.coo_matrix((np.ones(len(ed)),(ed[:,0],ed[:,1])),(nv,nv)),directed=False);cm=np.bincount(lb)[lb]/nv
            env=dict(x=nx[:,0],y=nx[:,1],z=nx[:,2],r=col[:,0],g=col[:,1],b=col[:,2],c=cm,np=np,abs=abs);env['l']=col[:,:3].mean(1)
            pl=np.ones(nv)
            for ex in K.get('fara','c<.02').split(';'):pl[eval(ex,env)]=0
            lg=np.broadcast_to(np.asarray(eval(K.get('lung','1'),env),float),nv)*pl
            if f('info',0):print('INFO',nv,'comp',sorted(np.bincount(lb))[::-1][:12],'dim',np.ptp(co,0).round(2));[print('  comp',i,np.bincount(lb)[i],nx[lb==i].mean(0).round(2),col[lb==i].mean(0).round(2)[:3]) for i in np.argsort(-np.bincount(lb))[:16]]
            for nm,ar in(('des',pl),('lun',lg)):me.attributes.new(nm,'FLOAT','POINT').data.foreach_set('value',ar.astype('f4'))
        if sub:
            s=m.modifiers.new('sub','SUBSURF');s.levels=s.render_levels=sub
    for p in me.polygons:p.use_smooth=True
root=bpy.data.objects.new('root',None);S.collection.objects.link(root)
for o in bpy.data.objects:
    if o.parent is None and o is not root:o.parent=root
root.rotation_euler=(0,0,math.radians(az));S.frame_set(int(f0));bpy.context.view_layer.update()
MI=K.get('misc');RE0={}
def misca(i):   # miscare simpla pentru sculpturile fara schelet
    if not MI:return
    p=2*math.pi*i/N
    for m in M:
        me=m.data
        if m.name not in RE0:q=np.zeros(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',q);RE0[m.name]=q.reshape(-1,3)
        v=RE0[m.name].copy();X=-v[:,1];x=v[:,0];z=v[:,2];l_=np.ptp(X);u=(X-X.min())/l_;h=(z-z.min())/np.ptp(z);S_=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1));am=f('amp',1.)
        if MI=='sta':
            b_=S_(.25,.6,h);v[:,0]=x*(1+.018*am*math.sin(p)*b_);v[:,2]=z+.006*am*l_*math.sin(p)*b_+.018*am*l_*math.sin(p+.8)*S_(.66,1,u)*S_(.35,.6,h);v[:,0]+=.03*am*l_*math.sin(p)*S_(.16,0,u)*(h>.2)
        elif MI=='inot':s_=1-u;v[:,2]=z+am*.07*l_*(np.sin(p-3.2*s_)*(.12+s_**2))
        elif MI=='unda':s_=1-u;v[:,0]=x+am*.07*l_*(np.sin(p-3.6*s_)*(.12+s_**2))
        elif MI=='zbor':a=np.abs(x)/np.abs(x).max();v[:,2]=z+am*.22*np.abs(x).max()*a**1.4*np.sin(p-a*.9)
        elif MI=='sarpe':k_=S_(.35,1,h);v[:,0]=x+am*.05*l_*math.sin(p)*k_;v[:,1]-=am*.03*l_*math.sin(2*p)*k_
        elif MI=='puls':a=S_(.35,.0,h if f('vert',1) else u);r_=1+am*.10*math.sin(p)*a;v[:,0]=x*r_;v[:,2 if not f('vert',1) else 1]*=r_
        me.vertices.foreach_set('co',v.astype('f4').ravel());me.update()
def lim(fr,i=0):
    misca(i)
    S.frame_set(int(fr),subframe=fr-int(fr));dg=bpy.context.evaluated_depsgraph_get();P=[]
    for m in M:
        e=m.evaluated_get(dg);d=e.to_mesh();v=np.zeros(len(d.vertices)*3,'f4');d.vertices.foreach_get('co',v);w=np.array(e.matrix_world);P.append(v.reshape(-1,3)@w[:3,:3].T+w[:3,3]);e.to_mesh_clear()
    return np.concatenate(P)
T=[f0+(f1-f0)*i/N for i in range(N)] if N>1 else [f0]
cam=Matrix.Rotation(math.radians(90-el),4,'X');Ci=np.array(cam)[:3,:3].T
B=[lim(T[i],i) for i in range(0,N,max(1,N//8))];ext=max(np.ptp(b,0).max() for b in B);L=ext
Q=np.concatenate([b@Ci.T for b in B]);zmin=min(b[:,2].min() for b in B)
pad=ext*.03+(fur*ext*.5 if tip=='blana' else 0);lo=Q.min(0)-pad;hi=Q.max(0)+pad;w,h=hi[0]-lo[0],hi[1]-lo[1]
# material
for mt in bpy.data.materials:
    if not any('Cc' in m.data.color_attributes for m in M):continue
    mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();L_=nt.links.new
    out=nod(nt,'ShaderNodeOutputMaterial');bs=nod(nt,'ShaderNodeBsdfPrincipled');at=nod(nt,'ShaderNodeAttribute',attribute_name='Cc');tc=nod(nt,'ShaderNodeTexCoord')
    n1=nod(nt,'ShaderNodeTexNoise',i2=f('sc',5.)/ext,i3=6.);L_(tc.outputs['Object'],n1.inputs[0]);n2=nod(nt,'ShaderNodeTexNoise',i2=f('sf',60.)/ext,i3=4.);L_(tc.outputs['Object'],n2.inputs[0])
    hs=nod(nt,'ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=f('sat',1.05)
    mr=nod(nt,'ShaderNodeMapRange',i1=.3,i2=.7,i3=f('v0',.72),i4=f('v1',1.18));L_(n1.outputs[0],mr.inputs[0]);mr2=nod(nt,'ShaderNodeMapRange',i1=.3,i2=.7,i3=.85,i4=1.12);L_(n2.outputs[0],mr2.inputs[0])
    mu=nod(nt,'ShaderNodeMath',operation='MULTIPLY');L_(mr.outputs[0],mu.inputs[0]);L_(mr2.outputs[0],mu.inputs[1]);L_(mu.outputs[0],hs.inputs['Value']);L_(at.outputs[0],hs.inputs['Color'])
    bs.inputs['Roughness'].default_value=rough;L_(hs.outputs[0],bs.inputs['Base Color'])
    if tip!='blana':
        if tip=='solzi':vo=nod(nt,'ShaderNodeTexVoronoi',i2=f('sz',70.)/ext);L_(tc.outputs['Object'],vo.inputs[0]);hh=vo.outputs[0]
        else:hh=n2.outputs[0]
        bm=nod(nt,'ShaderNodeBump',i0=bump,i1=ext*.01);L_(hh,bm.inputs['Height']);L_(bm.outputs[0],bs.inputs['Normal'])
        bs.inputs['Subsurface Weight'].default_value=f('sss',.08);bs.inputs['Subsurface Radius'].default_value=(ext*.02,ext*.01,ext*.006)
    if f('alfa',1.)<1:bs.inputs['Alpha'].default_value=f('alfa',1.)
    L_(bs.outputs[0],out.inputs[0])
# --- blana: fiecare fir e o fasie subtire asezata pe piele; directia se tine minte in reperul triunghiului, deci urmeaza miscarea
FUR=[]
def date(m):
    e=m.evaluated_get(bpy.context.evaluated_depsgraph_get());d=e.to_mesh();d.calc_loop_triangles();v=np.zeros(len(d.vertices)*3,'f4');d.vertices.foreach_get('co',v);w=np.array(e.matrix_world);v=v.reshape(-1,3)@w[:3,:3].T+w[:3,3]
    t=np.zeros(len(d.loop_triangles)*3,'i4');d.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3);r=[v,t]
    tl=np.zeros(len(t)*3,'i4');d.loop_triangles.foreach_get('loops',tl);tl=tl.reshape(-1,3);n=np.zeros(len(d.vertices)*3,'f4');d.vertices.foreach_get('normal',n);n=n.reshape(-1,3)@w[:3,:3].T;r.append(n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None])
    def at(k,c):
        a=d.attributes.get(k)
        if a is None:return None
        q=np.zeros(len(a.data)*c,'f4');a.data.foreach_get('color' if c==4 else 'value',q);return q.reshape(-1,c)
    cc=at('Cc',4);r+=[cc[tl] if cc is not None else None,at('des',1),at('lun',1)];e.to_mesh_clear();return r
def rep(v,t):
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]];e1=b-a;n=np.cross(e1,c-a);n/=np.maximum(np.linalg.norm(n,axis=1),1e-12)[:,None];e1=e1/np.maximum(np.linalg.norm(e1,axis=1),1e-12)[:,None];return e1,np.cross(n,e1),n
if tip=='blana' and fur>0:
    rg=np.random.default_rng(4);ps_=arm.data.pose_position if arm else None;Rz=np.array(Matrix.Rotation(math.radians(az),3,'Z'))
    for m in M:
        v,t,n,cc,de,lu=date(m)
        if cc is None:continue
        ar=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1)*(de[t,0].min(1)>.6);k=rg.choice(len(t),cnt,p=ar/ar.sum());u=rg.random((cnt,2));u=np.where(u.sum(1,keepdims=True)>1,1-u,u);bc=np.c_[1-u.sum(1),u]
        tk=t[k];nn=(n[tk]*bc[...,None]).sum(1);ln=(lu[tk,0]*bc).sum(1);C=(cc[k][:,:,:3]*bc[...,None]).sum(1)
        pie=Rz@np.array([float(q) for q in K.get('pie','0,1,-.45').split(',')]);d=pie[None]-nn*(nn@pie)[:,None];d/=np.maximum(np.linalg.norm(d,axis=1),.25)[:,None]
        d=d+nn*f('sus',.35)+rg.normal(0,f('dez',.16),(cnt,3));d/=np.linalg.norm(d,axis=1)[:,None]
        e1,e2,e3=rep(v,tk);D=np.stack([(d*e1).sum(1),(d*e2).sum(1),(d*e3).sum(1)],1)
        # pete naturale + variatie pe fir
        ph=rg.random((6,3))*9;wn=sum(np.sin((v[tk]*bc[...,None]).sum(1)@(rg.normal(0,1,3)*f('sc',5.)*(1+a)/ext)+ph[a,0]) for a in range(6))/6;val=(1+f('pete',.16)*wn)*rg.normal(1,f('varf',.13),cnt)
        C=C*np.clip(val,.4,1.7)[:,None];L_=ln*fur*ext*rg.uniform(.6,1.15,cnt)
        me=bpy.data.meshes.new('fur');q=np.arange(cnt)*5;F4=np.stack([q,q+1,q+3,q+2],1);F3=np.stack([q+2,q+3,q+4],1)
        me.vertices.add(cnt*5);me.loops.add(cnt*7);me.polygons.add(cnt*2);me.loops.foreach_set('vertex_index',np.c_[F4,F3].ravel());st=np.stack([np.arange(cnt)*7,np.arange(cnt)*7+4],1).ravel();me.polygons.foreach_set('loop_start',st);me.update()
        a=me.color_attributes.new('Cf','FLOAT_COLOR','POINT');g_=np.array([.62,.62,.92,.92,1.15]);a.data.foreach_set('color',np.concatenate([C[:,None]*g_[None,:,None],np.ones((cnt,5,1))],2).astype('f4').ravel());me.attributes.new('nn','FLOAT_VECTOR','POINT')
        mt=bpy.data.materials.new('fir');mt.use_nodes=True;nt=mt.node_tree;bs=nt.nodes['Principled BSDF'];x=nod(nt,'ShaderNodeAttribute',attribute_name='Cf');hs=nod(nt,'ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=f('sat',1.05);nt.links.new(x.outputs[0],hs.inputs['Color']);nt.links.new(hs.outputs[0],bs.inputs['Base Color']);y=nod(nt,'ShaderNodeAttribute',attribute_name='nn');nt.links.new(y.outputs['Vector'],bs.inputs['Normal']);bs.inputs['Roughness'].default_value=f('rf',.55);bs.inputs['Specular IOR Level'].default_value=.35;me.materials.append(mt)
        o=bpy.data.objects.new('fur',me);S.collection.objects.link(o);FUR.append((m,o,k,bc,D,L_))
OC=[]
if K.get('ochi') and arm:
    m=max(M,key=lambda q:len(q.data.vertices));arm.data.pose_position='REST';bpy.context.view_layer.update();v,t,n,cc,de,lu=date(m);Rb=np.array(Matrix.Rotation(-math.radians(az),3,'Z'));vo=v@Rb.T;nv_=(vo-vo.min(0))/np.ptp(vo,0);arm.data.pose_position='POSE'
    px,py,pz,pr=map(float,K['ochi'].split(','));ce=nv_[t].mean(1)
    for sg in(1,-1):
        g=np.array([.5+sg*px,py,pz]);w_=np.ptp(vo,0);kk=int(np.argmin((((ce-g)*w_)**2).sum(1)));bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=pr*ext);o=bpy.context.object
        for p in o.data.polygons:p.use_smooth=True
        mt=bpy.data.materials.new('och');mt.use_nodes=True;b_=mt.node_tree.nodes['Principled BSDF'];b_.inputs['Base Color'].default_value=tuple(float(q) for q in K.get('iris','.012,.008,.005').split(','))+(1,);b_.inputs['Roughness'].default_value=.06;b_.inputs['Coat Weight'].default_value=1;o.data.materials.append(mt);OC.append((m,o,kk,pr*ext))
if K.get('oc'):   # ochi pe sculpturi: inainte,lateral,sus,raza[,lateral0] in unitatile sculpturii
    q_=list(map(float,K['oc'].split(',')));m=M[0];v,t,n,cc,de,lu=date(m);Rb=np.array(Matrix.Rotation(-math.radians(az),3,'Z'));ce=(v@Rb.T)[t].mean(1)
    for sg in(1,-1):
        g=np.array([(q_[4] if len(q_)>4 else 0)+sg*q_[1],-q_[0],q_[2]]);kk=int(np.argmin(((ce-g)**2).sum(1)))
        for rr,cl_,ie in(((q_[3]*1.25,tuple(map(float,K['iris'].split(','))),-.35),(q_[3]*.72,(.004,.004,.004),.45)) if 'iris' in K else ((q_[3],(.01,.007,.005),0),)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=rr);o=bpy.context.object
            for p in o.data.polygons:p.use_smooth=True
            mt=bpy.data.materials.new('och');mt.use_nodes=True;b_=mt.node_tree.nodes['Principled BSDF'];b_.inputs['Base Color'].default_value=cl_+(1,);b_.inputs['Roughness'].default_value=.06;b_.inputs['Coat Weight'].default_value=1;o.data.materials.append(mt);OC.append((m,o,kk,q_[3],ie))
def blana():
    for m,o,kk,r_,*ie in OC:
        v,t,n,*_=date(m);q=t[kk];o.location=(v[q].mean(0)+n[q].mean(0)*r_*(ie[0]-f('adanc',0.) if ie else f('iesit',.1))).tolist()
    vw=Ci[2]
    bpy.context.view_layer.update()
    for m,o,k,bc,D,L_ in FUR:
        v,t,n,*_=date(m);tk=t[k];p=(v[tk]*bc[...,None]).sum(1);nn=(n[tk]*bc[...,None]).sum(1);e1,e2,e3=rep(v,tk);d=e1*D[:,:1]+e2*D[:,1:2]+e3*D[:,2:]
        w=np.cross(d,vw);w/=np.maximum(np.linalg.norm(w,axis=1),1e-6)[:,None];w=w*(ext*.0011*f('fir',1.));l=L_[:,None];g=np.array([0,0,-.16])*l
        P=np.stack([p-w,p+w,p+d*l*.55-w*.8+g*.3,p+d*l*.55+w*.8+g*.3,p+d*l+g-nn*l*.12],1);me=o.data;me.vertices.foreach_set('co',P.astype('f4').ravel());N_=nn+d*.25;N_/=np.linalg.norm(N_,axis=1)[:,None];me.attributes['nn'].data.foreach_set('vector',np.repeat(N_,5,0).astype('f4').ravel());me.update()
S.render.engine='CYCLES';S.cycles.samples=sam;S.cycles.use_denoising=True
try:S.cycles.denoiser='OPENIMAGEDENOISE'
except Exception:pass
S.render.film_transparent=True;S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=f('expo',.35)
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;nt=wd.node_tree;bg=nt.nodes['Background']
if apa:bg.inputs[0].default_value=(.10,.34,.5,1);bg.inputs[1].default_value=.9
else:
    g=nod(nt,'ShaderNodeTexGradient');tc=nod(nt,'ShaderNodeTexCoord');sp=nod(nt,'ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Generated'],sp.inputs[0]);cr=nod(nt,'ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.45;cr.color_ramp.elements[0].color=(.22,.18,.12,1);cr.color_ramp.elements[1].position=.55;cr.color_ramp.elements[1].color=(.55,.68,.85,1);ma=nod(nt,'ShaderNodeMapRange',i1=-1.,i2=1.);nt.links.new(sp.outputs[2],ma.inputs[0]);nt.links.new(ma.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.75
l=bpy.data.lights.new('s','SUN');l.energy=f('soare',4.2);l.angle=.02;l.color=(.75,.95,1) if apa else (1,.94,.84);lo_=bpy.data.objects.new('s',l);lo_.rotation_euler=(math.radians(42),math.radians(24 if not apa else 8),math.radians(-18));S.collection.objects.link(lo_)
if f('umbra',0):   # planul care prinde umbra
    bpy.ops.mesh.primitive_plane_add(size=ext*8,location=(0,0,zmin));p=bpy.context.object;p.is_shadow_catcher=True
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=max(w,h);co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co
cen=np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,hi[2]+ext*3]);co.matrix_world=Matrix.Translation(Vector((Ci.T@cen).tolist()))@cam;cd.clip_end=ext*20;cd.clip_start=ext*.01
S.render.resolution_x=W;S.render.resolution_y=max(2,int(round(W*h/w/2))*2);S.render.resolution_percentage=100
g=Ci@np.array([0,0,zmin]);json.dump({'w':W,'h':S.render.resolution_y,'n':N,'T':round((f1-f0)/S.render.fps,3),'px':round(float((g[0]-lo[0])/w),4),'py':round(float((hi[1]-g[1])/h),4),'dur':f('dur',3.) if MI else round((f1-f0)/S.render.fps,3),'L':round(float(w),3),'H':round(float(h),3)},open(f'{base}/out/{iese}.json','w'))
for i,t in enumerate(T):
    if only is not None and i!=int(only):continue
    S.frame_set(int(t),subframe=t-int(t));misca(i);S.render.filepath=f'{base}/out/{iese}_{i:02d}.png' ;blana();bpy.ops.render.render(write_still=True)
