import bpy,sys,glob
import os
for p in [q for q in glob.glob('../npm/munim-maps-vehicles/package/glb/*heli*')]:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=p);bpy.context.view_layer.update();print(p)
    for o in bpy.context.scene.objects:
        if o.type=='MESH':
            V=[o.matrix_world@v.co for v in o.data.vertices];print(o.name,[m.name for m in o.data.materials],[round(min(v[i] for v in V),2) for i in range(3)],[round(max(v[i] for v in V),2) for i in range(3)])
