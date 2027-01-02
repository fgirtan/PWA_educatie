# ob.py <reteta.txt> <latime> <mostre> [k n] : nume | glb | azimut | ridicare | optiuni (fara=nod,nod; rug=.5; met=; inv) -> out/<nume>.png + json
import bpy,sys,math,json,glob,os,numpy as np
from mathutils import Vector
R,W,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);K,N=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (0,1)
def gas(g):
    l=sorted(glob.glob(f'../npm/*/package/glb/{g}.glb')+glob.glob(f'../npm/*/package/glb/{g}-*.glb')+glob.glob(g));return l[0] if l else None
L=[l.split('#')[0].strip() for l in open(R)];L=[l for l in L if l][K::N]
for l in L:
    P=[x.strip() for x in l.split('|')]+['']*5;nm,g=P[0],P[1];az,el=float(P[2] or 30),float(P[3] or 12);op=dict((x.split('=')+['1'])[:2] for x in P[4].split(';') if x);f=gas(g)
    if os.path.exists(f'out/{nm}.json') and '-f' not in sys.argv:continue
    if not f:print('LIPSA',nm,g);continue
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f)
    for o in list(bpy.data.objects):
        if any(x and x.lower() in o.name.lower() for x in op.get('fara','').split(',')):bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update();M=[o for o in S.objects if o.type=='MESH']
    if 'noduri' in op:print(nm,[o.name for o in S.objects][:80])
    V=np.concatenate([np.array([o.matrix_world@v.co for v in o.data.vertices]) for o in M if len(o.data.vertices)])
    for o in M:
        try:
            if 'bev' in op:b=o.modifiers.new('b','BEVEL');b.width=float(op['bev'])*np.ptp(V,0).max();b.segments=3;b.limit_method='ANGLE'
        except Exception:pass
    for m in bpy.data.materials:
        if not m.use_nodes:continue
        b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if not b:continue
        if 'rug' in op and not b.inputs['Roughness'].is_linked:b.inputs['Roughness'].default_value=float(op['rug'])
        # micro-relief si usoara variatie de culoare: material real, nu plastic neted
        nt=m.node_tree
        if not b.inputs['Normal'].is_linked and b.inputs['Alpha'].default_value>.95:
            t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=float(op.get('gran','60'))/max(np.ptp(V,0).max(),1e-6);t.inputs['Detail'].default_value=8;c=nt.nodes.new('ShaderNodeTexCoord');geo=nt.nodes.new('ShaderNodeNewGeometry');nt.links.new(geo.outputs['Position'],t.inputs['Vector']);u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=float(op.get('bump','.12'));u.inputs['Distance'].default_value=.006*np.ptp(V,0).max();nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
            if not b.inputs['Base Color'].is_linked:
                col=list(b.inputs['Base Color'].default_value);x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=[q*.82 for q in col[:3]]+[1];x.inputs[7].default_value=[min(1,q*1.12) for q in col[:3]]+[1];nt.links.new(t.outputs[0],x.inputs[0]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
    lo,hi=V.min(0),V.max(0);ct=(lo+hi)/2;a,e=math.radians(az),math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    q=d.to_track_quat('Z','Y');cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=q.to_euler();RM=np.array(q.to_matrix())
    U=(V-ct)@RM;l2,h2=U.min(0),U.max(0);w,h=(h2-l2)[:2];mg=1.03;c.location=Vector(ct+RM@np.array([(l2[0]+h2[0])/2,(l2[1]+h2[1])/2,h2[2]+np.ptp(V)*2]));cd.clip_end=1e5;cd.ortho_scale=max(w,h)*mg
    r=S.render;r.resolution_x=int(W*(w/max(w,h)));r.resolution_y=int(W*(h/max(w,h)));
    if w*mg<h*mg:pass
    sz=np.ptp(V,0).max();wl=bpy.data.worlds.new('w');S.world=wl;wl.use_nodes=True;wn=wl.node_tree;bg=wn.nodes['Background'];sk=wn.nodes.new('ShaderNodeTexGradient');tc=wn.nodes.new('ShaderNodeTexCoord');mp=wn.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,math.pi/2,0);rp=wn.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].color=(.22,.20,.17,1);rp.color_ramp.elements[1].color=(.80,.88,1,1);sx=wn.nodes.new('ShaderNodeSeparateXYZ');mr=wn.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=.8;wn.links.new(tc.outputs['Generated'],sx.inputs[0]);wn.links.new(sx.outputs[2],mr.inputs[0]);wn.links.new(mr.outputs[0],rp.inputs[0]);wn.links.new(rp.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=float(op.get('amb','.75'))
    for E_,dr,an in((3.6,(-.55,-.15,.9),.06),(1.1,(.9,.1,.35),.5)):
        s=bpy.data.lights.new('s','SUN');s.energy=E_;s.angle=an;so=bpy.data.objects.new('s',s);vd=RM@np.array([dr[0],dr[2],.75]) ;so.rotation_euler=Vector(vd).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
    r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;r.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(op.get('exp','.25'));r.image_settings.color_mode='RGBA';r.filepath=f'out/{nm}.png';bpy.ops.render.render(write_still=True)
    json.dump({'w':r.resolution_x,'h':r.resolution_y},open(f'out/{nm}.json','w'));print('gata',nm,r.resolution_x,r.resolution_y)
