import bpy,numpy as np,mathutils,math
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name):
    d=np.load(f'm_{name}.npz'); v=d['v'].astype(np.float32); f=d['f'].astype(np.int32)
    v=np.c_[v[:,0],-v[:,2],v[:,1]]   # y sus -> z sus
    m=bpy.data.meshes.new(name); m.vertices.add(len(v)); m.vertices.foreach_set('co',v.ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel()); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,3)); m.update(); m.validate()
    m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool))
    for k in 'ab':
        a=m.attributes.new(k,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',d[k].astype(np.float32).ravel())
    o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=3
    return o
def material():
    M=bpy.data.materials.new('H'); M.use_nodes=True; T=M.node_tree; N=T.nodes; L=T.links; N.clear()
    def nd(t,**k):
        n=N.new(t)
        for a,b in k.items(): setattr(n,a,b)
        return n
    def val(x): 
        return x
    def ln(a,b): 
        if hasattr(a,'node'): L.new(a,b)
        else: b.default_value=a
    def mix(f,a,b,t='MIX'):
        n=nd('ShaderNodeMix',data_type='RGBA',blend_type=t); ln(f,n.inputs['Factor'] if 'Factor' in n.inputs else n.inputs[0]); 
        for s,x in ((6,a),(7,b)): ln(x if hasattr(x,'node') else (*x,1),n.inputs[s])
        return n.outputs[2]
    def math_(op,a,b=0,c=0,cl=False):
        n=nd('ShaderNodeMath',operation=op,use_clamp=cl); ln(a,n.inputs[0]);ln(b,n.inputs[1]);ln(c,n.inputs[2]); return n.outputs[0]
    def rng(x,a,b,c=0,d=1):
        n=nd('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); ln(x,n.inputs[0])
        for i,q in enumerate((a,b,c,d)): n.inputs[i+1].default_value=q
        return n.outputs[0]
    co=nd('ShaderNodeTexCoord').outputs['Object']
    def noise(s,det=6,r=.55,vec=None,dist=0):
        n=nd('ShaderNodeTexNoise'); ln(vec or co,n.inputs['Vector']); n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=det;n.inputs['Roughness'].default_value=r;n.inputs['Distortion'].default_value=dist; return n.outputs[0]
    A=nd('ShaderNodeAttribute',attribute_name='a');B=nd('ShaderNodeAttribute',attribute_name='b')
    sa=nd('ShaderNodeSeparateColor');L.new(A.outputs['Color'],sa.inputs[0]);sb=nd('ShaderNodeSeparateColor');L.new(B.outputs['Color'],sb.inputs[0])
    ext,cut,fat=sa.outputs; cor=A.outputs['Alpha']; ao,pu,ve=sb.outputs; dhe=B.outputs['Alpha']
    # fibre musculare: zgomot intins pe directia fibrelor (spirala in jurul axei)
    mp=nd('ShaderNodeMapping'); ln(co,mp.inputs[0]); mp.inputs['Rotation'].default_value=(0.5,.75,.35); mp.inputs['Scale'].default_value=(1,9,1.2)
    fib=noise(9,7,.62,mp.outputs[0],.6)
    mot=noise(5,5); fine=noise(60,4)
    musc=mix(rng(fib,.35,.68),(.150,.014,.012),(.400,.052,.036)); musc=mix(rng(mot,.35,.7,0,.55),musc,(.235,.022,.022))
    # capilare
    def veins(s,w):
        n=nd('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); 
        ds=nd('ShaderNodeVectorMath',operation='ADD'); ln(co,ds.inputs[0]); q=nd('ShaderNodeTexNoise'); ln(co,q.inputs['Vector']); q.inputs['Scale'].default_value=s*1.1; q.inputs['Detail'].default_value=3
        sc=nd('ShaderNodeVectorMath',operation='SCALE'); ln(q.outputs['Color'],sc.inputs[0]); sc.inputs['Scale'].default_value=.9/s; ln(sc.outputs[0],ds.inputs[1]); ln(ds.outputs[0],n.inputs['Vector']); n.inputs['Scale'].default_value=s
        return rng(n.outputs[0],0,w,1,0)
    v1=math_('MULTIPLY',veins(5,.035),rng(noise(3),.45,.62)); v2=math_('MULTIPLY',veins(13,.05),rng(noise(6),.42,.6))
    musc=mix(math_('MULTIPLY',v1,.75),musc,(.10,.006,.022)); musc=mix(math_('MULTIPLY',v2,.5),musc,(.42,.02,.02))
    fatc=mix(rng(noise(22),.35,.7),(.60,.33,.13),(.80,.58,.32)); fatc=mix(math_('MULTIPLY',v2,.55),fatc,(.50,.07,.04)); fatc=mix(rng(mot,.45,.75,0,.4),fatc,(.62,.22,.10))
    fm=rng(math_('ADD',fat,math_('MULTIPLY',math_('SUBTRACT',noise(16,8,.68),.5),1.15)),.26,.86)
    c=mix(fm,musc,fatc)
    aoc=mix(rng(noise(8),.3,.7),(.58,.17,.12),(.76,.34,.24)); puc=mix(rng(noise(8),.3,.7),(.40,.13,.17),(.58,.26,.28)); vec=mix(rng(noise(8),.3,.7),(.13,.06,.16),(.24,.12,.23))
    ves=mix(math_('MULTIPLY',v2,.6),aoc,(.42,.03,.02)); away=rng(dhe,.3,1.6)
    c=mix(math_('MULTIPLY',rng(ve,.35,.75),away),c,vec); c=mix(math_('MULTIPLY',rng(pu,.35,.75),away),c,mix(math_('MULTIPLY',v2,.5),puc,(.25,.03,.07))); c=mix(math_('MULTIPLY',rng(ao,.35,.75),away),c,ves)
    c=mix(rng(cor,.25,.8),c,mix(rng(noise(30),.4,.6),(.36,.018,.014),(.52,.05,.035)))
    inn=mix(rng(mot,.3,.7),(.42,.075,.06),(.62,.19,.14)); inn=mix(rng(fib,.45,.7,0,.5),inn,(.72,.34,.26))
    c=mix(rng(ext,.25,.75),inn,c)
    cf=mix(rng(noise(14,7,.65,None,1.2),.35,.68),(.30,.030,.024),(.56,.115,.080)); cf=mix(rng(noise(40,5),.56,.72,0,.5),cf,(.78,.42,.30)); cf=mix(rng(ao,.5,.8),cf,(.80,.50,.38))
    c=mix(rng(cut,.3,.7),c,cf)
    P=nd('ShaderNodeBsdfPrincipled'); L.new(c,P.inputs['Base Color'])
    ro=math_('ADD',rng(fine,.3,.7,.26,.42),math_('MULTIPLY',fm,.05)); ro=math_('ADD',ro,math_('MULTIPLY',cut,.06)); L.new(ro,P.inputs['Roughness'])
    P.inputs['Subsurface Weight'].default_value=.22; P.inputs['Subsurface Radius'].default_value=(1,.25,.12); P.inputs['Subsurface Scale'].default_value=.03
    P.inputs['Coat Weight'].default_value=.55; P.inputs['Coat Roughness'].default_value=.16; P.inputs['Specular IOR Level'].default_value=.5
    h=math_('ADD',math_('MULTIPLY',fib,.6),math_('MULTIPLY',fine,.14)); h=math_('ADD',h,math_('MULTIPLY',noise(22),math_('MULTIPLY',fm,.9))); h=math_('ADD',h,math_('MULTIPLY',v1,.5))
    b=nd('ShaderNodeBump'); b.inputs['Strength'].default_value=.55; b.inputs['Distance'].default_value=.012; L.new(h,b.inputs['Height']); L.new(b.outputs[0],P.inputs['Normal'])
    O=nd('ShaderNodeOutputMaterial'); L.new(P.outputs[0],O.inputs[0]); M['color']=c.node.name; return M,c,ro
def lights(studio=True):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.022,.03,1)
    for loc,e,sz,col in [((-2.5,-3,3),150,1.6,(1,.95,.9)),((3.2,-1.5,1),55,1.4,(.75,.85,1)),((1.5,3,2.5),160,1.2,(1,.85,.75)),((-3,1.5,0),45,1,(1,.5,.4))]:
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=col;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o)
def cam(loc,tgt=(0,0,.12),lens=70):
    s=bpy.context.scene; c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); c.data.lens=lens; c.location=loc; c.rotation_euler=(mathutils.Vector(tgt)-c.location).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(c); s.camera=c
