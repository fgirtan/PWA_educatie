def lumina(cer='sky',k=.95,en=4.6,d=(-.55,-.62,.62),c=(1,.93,.82),ang=.03,col=None):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree
    if cer:E=N.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/l/%s.hdr'%cer);N.links.new(E.outputs[0],N.nodes['Background'].inputs[0])
    elif col:N.nodes['Background'].inputs[0].default_value=(*col,1)
    N.nodes['Background'].inputs[1].default_value=k
    if en:s=bpy.data.lights.new('s','SUN');s.energy=en;s.angle=ang;s.color=c;so=bpy.data.objects.new('s',s);so.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
def punct(p,en,c=(1,.55,.2),r=.15):l=bpy.data.lights.new('p','POINT');l.energy=en;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=p;S.collection.objects.link(o);return o
def arie(p,t,en,w,c=(1,1,1)):l=bpy.data.lights.new('a','AREA');l.energy=en;l.color=c;l.size=w;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o);return o
def camera(p,t,lens=45,dof=0):
    cd=bpy.data.cameras.new('c');cd.lens=lens;o=bpy.data.objects.new('c',cd);o.location=p;o.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o);S.camera=o;cd.clip_end=5000;cd.clip_start=.05;return o
def rend(f,w,h,sm,tr=True,exp=.25):
    R=S.render;R.engine='CYCLES';S.cycles.samples=sm;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=10;R.film_transparent=tr;R.resolution_x=w;R.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=exp;R.image_settings.color_mode='RGBA';R.filepath=f;bpy.ops.render.render(write_still=True)
