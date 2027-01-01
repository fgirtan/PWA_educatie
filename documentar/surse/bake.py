import sys,os; sys.path.insert(0,'.'); from mat import *
n=sys.argv[1]; RES=int(sys.argv[2]) if len(sys.argv)>2 else 2048; reset(); M,c,ro=material(); T=M.node_tree
hi=mesh(n); hi.data.materials.append(M); bpy.context.view_layer.objects.active=hi; hi.select_set(True); bpy.ops.object.modifier_apply(modifier='s')
lo=hi.copy(); lo.data=hi.data.copy(); lo.name='lo'; bpy.context.scene.collection.objects.link(lo); hi.select_set(False); lo.select_set(True); bpy.context.view_layer.objects.active=lo
d=lo.modifiers.new('d','DECIMATE'); d.ratio=85000/len(lo.data.polygons); bpy.ops.object.modifier_apply(modifier='d'); print('tris',len(lo.data.polygons),flush=True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70),island_margin=.0015,area_weight=.4); bpy.ops.object.mode_set(mode='OBJECT')
L=bpy.data.materials.new('L'); L.use_nodes=True; lo.data.materials.clear(); lo.data.materials.append(L); t=L.node_tree.nodes.new('ShaderNodeTexImage'); L.node_tree.nodes.active=t
s=bpy.context.scene; s.render.engine='CYCLES'; s.render.bake.use_selected_to_active=True; s.render.bake.cage_extrusion=.03; s.render.bake.max_ray_distance=.08; s.render.bake.margin=8; hi.select_set(True)
w=bpy.data.worlds.new('w'); s.world=w
out=next(x for x in T.nodes if x.type=='OUTPUT_MATERIAL'); P=next(x for x in T.nodes if x.type=='BSDF_PRINCIPLED')
def bake(kind,name,res,samp,lin,**k):
    im=bpy.data.images.new(name,res,res,float_buffer=False); im.colorspace_settings.name='Non-Color' if lin else 'sRGB'; t.image=im; s.cycles.samples=samp; bpy.ops.object.bake(type=kind,**k); im.filepath_raw=os.path.abspath(f'bk_{n}_{name}.png'); im.file_format='PNG'; im.save(); print(name,flush=True)
bake('NORMAL','nor',RES,2,True,normal_space='OBJECT',normal_r='POS_X',normal_g='POS_Z',normal_b='NEG_Y')
E=T.nodes.new('ShaderNodeEmission'); T.links.new(c,E.inputs[0]); T.links.new(E.outputs[0],out.inputs[0]); bake('EMIT','col',RES,4,False)
T.links.new(ro,E.inputs[0]); bake('EMIT','rou',RES//2,2,True)
T.links.new(P.outputs[0],out.inputs[0]); w.light_settings.distance=.9; bake('AO','ao',RES//2,24,True)
me=lo.data; me.calc_loop_triangles(); nl=len(me.loops); v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); li=np.empty(nl,np.int32); me.loops.foreach_get('vertex_index',li); uv=np.empty(nl*2,np.float32); me.uv_layers.active.data.foreach_get('uv',uv); vn=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('normal',vn)
v=v.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]; vn=vn.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]; uv=uv.reshape(-1,2); K=np.c_[li,np.round(uv*65535)].astype(np.int64); u,inv=np.unique(K,axis=0,return_inverse=True)
np.savez(f'lo_{n}.npz',v=v[u[:,0]],n=vn[u[:,0]],uv=u[:,1:],i=inv.reshape(-1)); print('verts',len(u))
