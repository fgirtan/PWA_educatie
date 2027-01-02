# fac.py <latime> <mostre> nume... : obiecte modelate procedural (strung, bucati netede, materiale fizice) -> out/<nume>.png
import bpy,sys,math,json,bmesh,numpy as np
from mathutils import Vector,noise
W,SM=int(sys.argv[1]),int(sys.argv[2]);NM=sys.argv[3:]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
def mat(c,r=.4,met=0,tr=0,sss=0,c2=None,sc=8,bump=.0,emi=0,ior=1.45,coat=0,fn=None,wave=None,sssr=(1,.3,.1)):
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=met;b.inputs['Transmission Weight'].default_value=tr;b.inputs['IOR'].default_value=ior;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=sssr;b.inputs['Subsurface Scale'].default_value=.06;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emi:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=emi
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if c2 is not None:
        t=nt.nodes.new('ShaderNodeTexWave' if wave else 'ShaderNodeTexNoise')
        t.inputs['Scale'].default_value=sc
        if wave:t.bands_direction=wave;t.inputs['Distortion'].default_value=2.5;t.inputs['Detail'].default_value=3
        else:t.inputs['Detail'].default_value=7;t.inputs['Roughness'].default_value=.6
        nt.links.new(tc.outputs['Object'],t.inputs['Vector']);x=nt.nodes.new('ShaderNodeValToRGB');x.color_ramp.elements[0].position=.35;x.color_ramp.elements[1].position=.68;x.color_ramp.elements[0].color=(*c,1);x.color_ramp.elements[1].color=(*c2,1);nt.links.new(t.outputs['Fac' if 'Fac' in t.outputs else 0],x.inputs[0]);nt.links.new(x.outputs[0],b.inputs['Base Color'])
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc*3;t.inputs['Detail'].default_value=8;u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;nt.links.new(tc.outputs['Object'],t.inputs['Vector']);nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
    return m
def obj(V,F,m,loc=(0,0,0),rot=(0,0,0),sm=True,C=None):
    me=bpy.data.meshes.new('o');me.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]);me.materials.append(m) if m else 0;o=bpy.data.objects.new('o',me);o.location=loc;o.rotation_euler=rot;bpy.context.scene.collection.objects.link(o)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if sm:
        for p in me.polygons:p.use_smooth=True
    return o
def smooth(P,n=8):   # Catmull-Rom printr-un profil
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*((2*Q[i])+(-Q[i-1]+Q[i+1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(-Q[i-1]+3*Q[i]-3*Q[i+1]+Q[i+2])*t**3))
    return np.array(o+[P[-1]])
def strung(P,m,k=96,loc=(0,0,0),rot=(0,0,0),s=True,fn=None,n=8):
    P=smooth(P,n) if s else np.array(P,float);P[:,0]=np.maximum(P[:,0],0);a=np.arange(k)/k*2*np.pi;V=np.stack([P[:,0,None]*np.cos(a),P[:,0,None]*np.sin(a),np.repeat(P[:,1,None],k,1)],-1)
    if fn is not None:V=fn(V,a,P)
    i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);return obj(V.reshape(-1,3),F,m,loc,rot)
def tub(P,R,m,k=16,cap=True):
    P=smooth(P,6);R=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(np.atleast_1d(R))),np.atleast_1d(R)) if np.ndim(R) else np.full(len(P),R);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;u=np.cross(d,[.31,.95,.05]);u/=np.linalg.norm(u,axis=1)[:,None];w=np.cross(d,u);a=np.arange(k)/k*2*np.pi;V=(P[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None])).reshape(-1,3);i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4).tolist()
    if cap:F+=[list(range(k))[::-1],list(range(len(V)-k,len(V)))]
    return obj(V,F,m)
def bila(r,m,loc=(0,0,0),sc=(1,1,1),k=0,f=3,sd=0,sub=5,rot=(0,0,0)):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1)
    for v in b.verts:
        p=v.co.copy();d=noise.fractal(p*f+Vector((sd,0,0)),1,2,5) if k else 0;v.co=Vector((p.x*sc[0],p.y*sc[1],p.z*sc[2]))*r*(1+k*d)
    me=bpy.data.meshes.new('b');b.to_mesh(me);me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('b',me);o.location=loc;o.rotation_euler=rot;bpy.context.scene.collection.objects.link(o);return o
def cutie(s,m,loc=(0,0,0),rot=(0,0,0),bev=.03,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;o.data.materials.append(m);[setattr(p,'use_smooth',True) for p in o.data.polygons];n=o.modifiers.new('n','WEIGHTED_NORMAL');return o
def extr(P,h,m,loc=(0,0,0),rot=(0,0,0),bev=.02):   # contur XZ, grosime pe Y
    P=np.array(P,float);n=len(P);V=np.r_[np.c_[P[:,0],np.full(n,-h/2),P[:,1]],np.c_[P[:,0],np.full(n,h/2),P[:,1]]];F=[list(range(n)),list(range(n,2*n))[::-1]]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)];o=obj(V,F,m,loc,rot,sm=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE';b.angle_limit=.6;o.modifiers.new('n','WEIGHTED_NORMAL');return o
def frunza(m,loc,rot,L=.3,w=.12):
    s=np.linspace(0,1,14);t=np.linspace(-1,1,7);V=[(L*a,w*np.sin(np.pi*a**.8)*b,.10*L*np.sin(a*3)+.05*b*b) for a in s for b in t];F=[[i*7+j,i*7+j+1,i*7+j+8,i*7+j+7] for i in range(13) for j in range(6)];return obj(V,F,m,loc,rot)
STICLA=lambda c=(.95,.99,1),r=.02:mat(c,r,0,1,ior=1.3)
ALB=lambda:mat((.9,.88,.82),.35,sss=.3,sssr=(.9,.8,.7));LEMN=lambda:mat((.12,.06,.025),.8,c2=(.05,.025,.01),sc=20,bump=.5)
CROM=lambda r=.18:mat((.75,.76,.78),r,1);ALAMA=lambda:mat((.86,.58,.22),.25,1);CAUC=lambda c=(.03,.03,.035):mat(c,.65,bump=.1,sc=40)
G={}
def mar():
    def fn(V,a,P):
        z=V[...,2];V[...,0]*=1+.035*np.cos(5*a)*np.clip(-z*1.3,0,1);V[...,1]*=1+.035*np.cos(5*a)*np.clip(-z*1.3,0,1);V[...,2]+=.02*np.cos(a*2+1);return V
    strung([(.001,-.74),(.16,-.82),(.42,-.80),(.74,-.48),(.93,.05),(.90,.48),(.62,.74),(.30,.74),(.10,.60),(.001,.52)],mat((.50,.012,.012),.22,c2=(.72,.16,.03),sc=2.2,coat=.5,sss=.06),fn=fn);tub([(0,0,.5),(.03,0,.78),(.10,0,1.04)],[.035,.028,.045],LEMN());frunza(mat((.07,.22,.03),.4,c2=(.12,.32,.05),sc=9),(.05,0,.84),(.2,-.45,.3),.55,.17)
def lapte():
    G_=[(.001,0),(.36,0),(.42,.05),(.42,1.05),(.40,1.20),(.24,1.48),(.20,1.60),(.20,1.78),(.235,1.80),(.235,1.90)];strung(G_,STICLA(),s=True,n=6);strung([(.001,.03),(.34,.03),(.39,.08),(.39,1.04),(.36,1.19),(.24,1.40),(.001,1.41)],mat((.93,.92,.88),.3,sss=.4,sssr=(.9,.85,.8)),n=6);strung([(.001,1.97),(.20,1.97),(.25,1.93),(.255,1.80),(.235,1.80)],mat((.02,.10,.42),.3,.6),s=False);strung([(.424,.35),(.428,.36),(.428,.86),(.424,.87)],mat((.05,.18,.52),.5),s=False)
def branza():
    P=[(-1,0),(1,0),(1,.62),(.95,.66),(-1,.12)];e=extr([(-1,0),(1,0),(1,.72),(-1,.10)],.95,mat((.86,.55,.10),.42,sss=.35,sssr=(1,.6,.2),c2=(.92,.64,.16),sc=3,bump=.06),bev=.03);rg=np.random.default_rng(4);cu=[]
    for x,z,r,y in((-.35,.16,.10,-.48),(.15,.28,.15,-.48),(.55,.22,.09,-.48),(.72,.52,.11,-.48),(.35,.50,.07,-.48),(-.05,.10,.06,-.48),(.10,.46,.13,-.1),(.6,.62,.15,.1),(-.45,.27,.10,.1),(1,.3,.14,0)):
        o=bila(r,mat((.8,.5,.1)),(x,y,z),sub=4);cu.append(o)
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in cu];bpy.context.view_layer.objects.active=cu[0];bpy.ops.object.join();c=bpy.context.object;b=e.modifiers.new('g','BOOLEAN');b.operation='DIFFERENCE';b.object=c;b.solver='EXACT';c.hide_render=True;c['ascuns']=1
def oua():
    def ou(x,c,c2):strung([(.001,0),(.20,.04),(.37,.25),(.41,.50),(.34,.82),(.18,1.05),(.001,1.12)],mat(c,.45,c2=c2,sc=30,sss=.15,bump=.03),loc=(x,0,.14))
    m=mat((.42,.40,.36),.95,c2=(.52,.50,.45),sc=30,bump=.6)
    for x in(-.5,.5):strung([(.30,.0),(.50,.02),(.53,.38),(.46,.40),(.38,.18),(.001,.10)],m,loc=(x,0,0))
    ou(-.5,(.80,.72,.60),(.86,.80,.70));ou(.5,(.60,.33,.18),(.70,.42,.25))
def gem():
    strung([(.001,0),(.40,0),(.46,.05),(.47,.80),(.42,.95),(.38,1.0),(.38,1.05)],STICLA(),n=6);strung([(.001,.03),(.38,.03),(.43,.08),(.435,.78),(.39,.90),(.001,.90)],mat((.42,.008,.015),.15,0,.35,c2=(.22,.0,.01),sc=6,sss=.2),n=6);strung([(.40,1.0),(.43,1.0),(.43,1.20),(.40,1.24),(.001,1.24)],mat((.75,.03,.03),.3,c2=(.85,.82,.78),sc=14,wave='X'),s=False);strung([(.474,.22),(.478,.23),(.478,.66),(.474,.67)],mat((.88,.84,.74),.7),s=False)
def pepene():
    a=np.linspace(-math.pi*.94,-math.pi*.06,40);A=lambda r:[(r*math.cos(t),r*math.sin(t)) for t in a];extr(A(1),.42,mat((.02,.11,.02),.3,c2=(.10,.28,.05),sc=5,wave='X'),bev=.02);extr(A(.945),.43,mat((.70,.80,.50),.5),bev=.01);extr(A(.89),.44,mat((.80,.045,.05),.38,c2=(.90,.14,.11),sc=12,bump=.25,sss=.2),bev=.02);rg=np.random.default_rng(2)
    for i in range(13):
        t=-2.75+2.35*((i+.5)/13);r=.50+.20*(i%2);bila(.042,mat((.012,.008,.006),.2,coat=1),(r*math.cos(t),-.222,r*math.sin(t)),(.62,.35,1),sub=3,rot=(0,-t+math.pi/2,0))
def suc():
    cutie((.70,.48,1.05),mat((.90,.38,.03),.35,c2=(.92,.45,.05),sc=3,coat=.3),(0,0,.525),bev=.015);cutie((.705,.485,.30),mat((.93,.90,.84),.4,coat=.3),(0,0,.25),bev=.015);strung([(.001,0),(.20,0),(.235,.01),(.235,.03)],mat((.93,.42,.03),.4),loc=(0,-.245,.70),rot=(math.pi/2,0,0),s=False)
    for i in range(9):t=i/9*6.283;extr([(.03,0),(.19,-.055),(.205,0),(.19,.055)],.02,mat((.98,.62,.12),.4),loc=(0,-.28,.70),rot=(0,t,0),bev=.006)
    tub([(.18,.02,1.0),(.20,.02,1.38),(.26,.02,1.47),(.46,.02,1.53)],.030,mat((.92,.92,.95),.3,c2=(.85,.1,.1),sc=6,wave='Z'),k=20)
def inghetata():
    def fn(V,a,P):
        V[...,:2]*=(1+.025*np.cos(18*a))[None,:,None];return V
    strung([(.001,0),(.32,0),(.35,.03),(.50,.74),(.54,.76),(.54,.80),(.50,.80)],mat((.86,.18,.30),.5,c2=(.95,.90,.85),sc=1.0),fn=fn,k=144,s=False)
    for x,y,z,c,c2,s in((-.25,-.05,.92,(.92,.50,.55),(.98,.70,.70),1),(.25,-.03,.92,(.95,.86,.62),(.98,.93,.78),5),(0,.02,1.28,(.20,.085,.035),(.30,.14,.07),9)):bila(.34,mat(c,.55,c2=c2,sc=7,sss=.3,bump=.5),(x,y,z),(1,1,.92),.05,3.2,s)
    tub([(.20,.1,1.3),(.42,.1,1.85)],.06,mat((.60,.32,.10),.7,c2=(.75,.45,.18),sc=14,wave='Z'),k=20)
def morcov():
    def fn(V,a,P):
        for i,z in enumerate(P[:,1]):V[i,:,0]+=.06*math.sin(z*1.3);V[i,:,:2]*=1+.02*noise.noise(Vector((z*9,0,0)))-.03*max(0,noise.noise(Vector((z*23,5,0))))
        return V
    o=strung([(.001,-1.5),(.03,-1.3),(.10,-.8),(.19,-.1),(.27,.45),(.28,.62),(.20,.74),(.06,.74),(.001,.70)],mat((.82,.20,.015),.42,c2=(.95,.36,.05),sc=5,bump=.18,sss=.2),fn=fn,n=14);rg=np.random.default_rng(3);g=mat((.05,.20,.02),.5,c2=(.12,.34,.05),sc=6)
    for i in range(11):
        a=rg.random()*6.28;L=.6+.5*rg.random();d=np.array([math.cos(a)*.35,math.sin(a)*.3,1]);P=[np.array([.05*math.cos(a),.05*math.sin(a),.68])+d*L*t+np.array([math.cos(a),0,0])*.25*t*t for t in np.linspace(0,1,5)];tub(P,[.022,.008],g,8)
        for t in np.linspace(.35,1,8):
            p=np.array([.05*math.cos(a),.05*math.sin(a),.68])+d*L*t+np.array([math.cos(a),0,0])*.25*t*t
            for s in(-1,1):frunza(g,p,(rg.random(),-.5-rg.random()*.5,a+s*1.0),.17,.035)
    for o in list(bpy.context.scene.objects):o.matrix_world=__import__('mathutils').Matrix.Rotation(1.25,4,'Y')@o.matrix_world
def lamaie():strung([(.001,-1.05),(.10,-1.0),(.22,-.88),(.60,-.55),(.74,0),(.60,.55),(.22,.88),(.12,1.0),(.001,1.03)],mat((.90,.68,.03),.35,c2=(.95,.78,.10),sc=3,bump=.55,sss=.15),rot=(0,1.1,0))
def lamaie2():
    strung([(.001,0),(.72,0),(.76,.03),(.76,.17),(.72,.20),(.001,.20)],mat((.92,.72,.04),.4,bump=.3),s=False,rot=(math.pi/2,0,0));strung([(.001,.0),(.70,.0)],mat((.95,.93,.78),.5),s=False,loc=(0,-.203,0),rot=(math.pi/2,0,0))
    for i in range(9):a=i/9*6.283;tt=np.linspace(-.27,.27,9);extr([(.07,0)]+[(.63*math.cos(t),.63*math.sin(t)) for t in tt],.02,mat((.93,.80,.18),.15,0,.3,c2=(.97,.90,.45),sc=12,sss=.2),loc=(0,-.207,0),rot=(0,a,0),bev=.012)
def pizza():
    a=np.linspace(-.38,.38,24);R=2.0;extr([(0,0)]+[(R*math.sin(t),R*math.cos(t)) for t in a],.10,mat((.80,.52,.24),.75,bump=.4),bev=.03);extr([(0,.10)]+[(R*.93*math.sin(t*.96),R*.93*math.cos(t*.96)) for t in a],.03,mat((.88,.58,.14),.35,c2=(.80,.22,.05),sc=4,bump=.6,sss=.2),loc=(0,-.06,0),bev=.012);tub([(R*math.sin(t),-.05,R*math.cos(t)) for t in a[::3]],.13,mat((.62,.33,.11),.7,c2=(.80,.52,.22),sc=5,bump=.5),24)
    for x,z in((0,.75),(-.25,1.3),(.28,1.42),(.02,1.68)):strung([(.001,.05),(.13,.045),(.165,.02),(.17,0)],mat((.55,.045,.02),.35,c2=(.72,.16,.06),sc=14,bump=.3),loc=(x,-.075,z),rot=(math.pi/2,0,0))
    for x,z in((-.1,1.02),(.12,1.12),(-.38,1.66)):frunza(mat((.04,.17,.02),.4),(x,-.10,z),(math.pi/2,x*6,0),.2,.06)
def cactus():
    strung([(.001,0),(.34,0),(.36,.03),(.46,.52),(.53,.53),(.54,.70),(.47,.70),(.45,.62),(.001,.62)],mat((.52,.17,.07),.8,c2=(.62,.24,.11),sc=8,bump=.2),s=False);strung([(.001,.63),(.46,.63)],mat((.10,.06,.035),.95,bump=.8),s=False);n=14
    def fn(V,a,P):V[...,:2]*=(1+.11*np.cos(n*a))[None,:,None];return V
    K=[(.001,.60),(.32,.62),(.42,.95),(.42,1.35),(.30,1.66),(.12,1.76),(.001,1.75)];strung(K,mat((.05,.20,.05),.5,c2=(.09,.28,.08),sc=6),fn=fn,k=168);S=smooth(K,8);t=mat((.90,.84,.66),.4);rg=np.random.default_rng(1);V=[];F=[]
    for i in range(n):
        a=i/n*6.283
        for z in np.arange(.72,1.66,.10):
            r=np.interp(z,S[:,1],S[:,0])*1.11
            for j in range(5):
                d=np.array([math.cos(a),math.sin(a),.2])+rg.normal(0,.45,3);d/=np.linalg.norm(d);p=np.array([r*math.cos(a),r*math.sin(a),z]);u=np.cross(d,[0,.1,1]);u/=np.linalg.norm(u);w=np.cross(d,u);b=len(V);V+=[p+u*.006,p-u*.003+w*.005,p-u*.003-w*.005,p+d*.13];F+=[[b,b+1,b+3],[b+1,b+2,b+3],[b+2,b,b+3]]
    obj(V,F,t,sm=False);pk=mat((.90,.15,.35),.5,c2=(.98,.45,.60),sc=5,sss=.3)
    for i in range(14):frunza(pk,(0,0,1.74),(0,-.9+.3*(i%2),i*2.4),.24,.05)
def cana(c=(.80,.10,.07)):
    m=mat(c,.15,coat=1);strung([(.001,0),(.34,0),(.38,.04),(.40,.9),(.38,.93),(.355,.9),(.34,.12),(.001,.08)],m,n=6);tub([(.38,0,.75),(.62,0,.74),(.68,0,.48),(.58,0,.26),(.37,0,.22)],.05,m,20);strung([(.001,.80),(.352,.80)],mat((.16,.065,.02),.1,coat=.5),s=False)
def rosie():
    def fn(V,a,P):V[...,:2]*=(1+.03*np.cos(6*a))[None,:,None];return V
    strung([(.001,-.66),(.3,-.68),(.72,-.45),(.92,.0),(.84,.42),(.5,.62),(.2,.58),(.001,.50)],mat((.70,.018,.01),.12,coat=.8,sss=.15),fn=fn);tub([(0,0,.5),(.02,0,.72)],.04,mat((.10,.25,.04),.6));[frunza(mat((.08,.25,.03),.5),(0,0,.58),(0,-.12,i*1.257),.42,.06) for i in range(5)]
def covrig():
    t=np.linspace(0,1,40);P=[(.62*math.sin(2*math.pi*1.0*(x-.5)*1.32)*(1-.0*x),.10*math.cos(x*9.4),.55*math.cos((x-.5)*2*math.pi*1.32)*(1)-.1) for x in t];tub(P,[.07,.13,.15,.15,.13,.07],mat((.30,.11,.03),.22,c2=(.46,.20,.06),sc=4,coat=.7,bump=.05),24)
def bec(on=0):
    strung([(.001,1.66),(.25,1.63),(.50,1.42),(.58,1.10),(.50,.80),(.30,.52),(.245,.36),(.245,.30)],STICLA((1,1,1),.0) if not on else mat((1,.80,.42),.3,emi=2.2));f=mat((1,.62,.25),.4,emi=12) if on else CROM()
    if not on:tub([(-.14,0,1.05),(-.09,0,1.12),(-.04,0,1.04),(.01,0,1.12),(.06,0,1.04),(.11,0,1.12),(.15,0,1.05)],.012,f,8);tub([(-.05,0,.35),(-.14,0,1.05)],.012,CROM(),8);tub([(.05,0,.35),(.15,0,1.05)],.012,CROM(),8);strung([(.001,.75),(.06,.70),(.07,.45),(.12,.32)],STICLA())
    P=[(.25,.34)]
    for i in range(5):z=.30-i*.07;P+=[(.25,z),(.225,z-.035)]
    strung(P+[(.20,-.03),(.10,-.09),(.09,-.13),(.001,-.14)],ALAMA() if on else CROM(.28),n=5)
def baterie():
    strung([(.001,0),(.40,0),(.43,.03),(.43,1.28)],mat((.02,.02,.022),.25,coat=.6),s=False);strung([(.43,1.28),(.43,1.72),(.40,1.76),(.001,1.76)],mat((.72,.34,.10),.22,.9),s=False);strung([(.001,1.90),(.13,1.90),(.15,1.88),(.15,1.75)],CROM(),s=False);strung([(.30,1.765),(.33,1.775),(.36,1.765)],CROM(),s=False)
    for r,l in((0,.16),(math.pi/2,.16)):cutie((l,.012,.035),mat((.92,.92,.92),.4),(0,-.425,1.05),(0,r,0),.004)
    cutie((.16,.012,.035),mat((.92,.92,.92),.4),(0,-.425,.22),bev=.004)
def lumanare():
    w=mat((.88,.82,.68),.4,sss=.6,sssr=(1,.6,.3));strung([(.001,0),(.20,0),(.21,.03),(.205,1.15),(.21,1.24),(.18,1.25),(.10,1.20),(.001,1.18)],w,n=5);strung([(.001,-.02),(.42,-.02),(.46,.05),(.43,.05),(.38,.01),(.001,.01)],ALAMA(),s=False);tub([(0,0,1.17),(.01,0,1.30),(.03,0,1.36)],.014,mat((.02,.015,.012),.9),8)
    for a,z in((-.9,.35),(-1.9,.5),(-2.5,.25)):tub([(.20*math.cos(a),.20*math.sin(a),1.22),(.215*math.cos(a),.215*math.sin(a),1.22-z*.6),(.21*math.cos(a),.21*math.sin(a),1.22-z)],[.018,.022,.034],w,10)
def balon(c=(.72,.02,.03)):
    strung([(.001,1.95),(.35,1.87),(.66,1.55),(.74,1.16),(.60,.70),(.30,.34),(.07,.14),(.05,.10)],mat(c,.08,0,.25,coat=1,sss=.2));strung([(.05,.11),(.045,.08),(.10,.0),(.085,-.01),(.03,.06)],mat(c,.25),s=False)
def minge():
    bila(1,mat((.85,.85,.83),.35,coat=.4,bump=.05,sc=30),sub=6);ph=(1+5**.5)/2;V=[np.array(v,float)/np.linalg.norm(v) for v in[(0,a,b*ph) for a in(-1,1) for b in(-1,1)]+[(a,b*ph,0) for a in(-1,1) for b in(-1,1)]+[(b*ph,0,a) for a in(-1,1) for b in(-1,1)]];k=mat((.015,.015,.018),.35,coat=.4)
    q=Vector((.3,-1,.35)).normalized()
    for v in V:
        v=Vector(v);v.rotate(__import__('mathutils').Euler((.35,.2,.4)));n=v;u=n.cross(Vector((.2,.5,.8))).normalized();w=n.cross(u);P=[(n+(u*math.cos(t)+w*math.sin(t))*.36).normalized()*1.004 for t in np.arange(5)/5*6.283];bm=bmesh.new();vs=[bm.verts.new(p) for p in P];bm.faces.new(vs);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=6,use_grid_fill=True);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=2,use_grid_fill=True)
        for x in bm.verts:x.co=x.co.normalized()*1.006
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('p');bm.to_mesh(me);me.materials.append(k);o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o)
def dinte(molar=1):
    e=mat((.90,.87,.78),.14,sss=.4,sssr=(.9,.8,.6),coat=.8,c2=(.93,.91,.85),sc=2)
def acadea():
    strung([(.001,.14),(.30,.13),(.52,.07),(.58,0),(.52,-.07),(.30,-.13),(.001,-.14)],mat((.85,.05,.12),.08,coat=1,c2=(.96,.88,.86),sc=2.2,wave='X'),rot=(math.pi/2,0,0));tub([(0,0,-.5),(0,0,-1.9)],.04,mat((.92,.90,.86),.5))
T=dict(mar=(mar,15,14),lapte=(lapte,0,5),branza=(branza,18,20),oua=(oua,0,12),gem=(gem,0,8),pepene=(pepene,8,8),suc=(suc,24,10),inghetata=(inghetata,0,8),morcov=(morcov,0,6),lamaie=(lamaie,0,10),lamaie2=(lamaie2,14,8),pizza=(pizza,10,10),cactus=(cactus,0,12),cana=(cana,10,16),rosie=(rosie,0,16),covrig=(covrig,0,8),bec=(bec,0,4),bec1=(lambda:bec(1),0,4),baterie=(baterie,0,8),lumanare=(lumanare,0,8),balon=(balon,0,0),minge=(minge,0,0),acadea=(acadea,12,0))
def _per(P,r,m,k=6):return tub(P,[r,r*.5],m,k)
def _bact(c,c2,flag=6,peri=90,L=1.0,sd=1):   # bacil gram negativ (ca E. coli): perete rugos, cili, flageli helicoidali
    rg=np.random.default_rng(sd);p=[(.001,-L-.5),(.22,-L-.46),(.40,-L-.28),(.5,-L),(.505,0),(.5,L),(.40,L+.28),(.22,L+.46),(.001,L+.5)]
    def fn(V,a,P):
        for i in range(V.shape[0]):
            for j in range(V.shape[1]):
                v=Vector(V[i,j]);d=noise.fractal(v*3+Vector((sd,0,0)),1,2,6);V[i,j]*=np.array([1+.10*d,1+.10*d,1+.01*d])
        V[...,0]+=.10*(V[...,2]/1.5)**2;return V
    strung(p,mat(c,.38,c2=c2,sc=5,bump=.8,sss=.25,sssr=(.6,.8,.5),coat=.25),fn=fn,k=120,n=12,rot=(0,math.pi/2,0))
    f=mat(c2,.5)
    for i in range(peri):
        z=(rg.random()*2-1)*(L+.3);a=rg.random()*6.283;r=.48*math.sqrt(max(.05,1-max(0,(abs(z)-L)/.5)**2));d=np.array([z*.15 if abs(z)>L else (rg.random()-.5)*.5,math.cos(a),math.sin(a)]);b=np.array([z,r*math.cos(a),r*math.sin(a)]);b[2]-=.10*(z/1.5)**2;l=.22+.25*rg.random();_per([b,b+d*l*.5+rg.normal(0,.03,3),b+d*l+rg.normal(0,.07,3)],.011,f,5)
    for i in range(flag):
        a=rg.random()*6.283;t=np.linspace(0,1,26);l=2.0+.8*rg.random();y0=(rg.random()-.5)*.6;z0=(rg.random()-.5)*.6;_per(np.stack([-L-.35-l*t,y0*(1+t)+.13*np.sin(t*17+a)*np.minimum(1,t*4),z0*(1+t)+.13*np.cos(t*17+a)*np.minimum(1,t*4)],1),.022,f,7)
def bacil():_bact((.10,.34,.10),(.22,.50,.16))
def bacil2():_bact((.05,.26,.42),(.14,.42,.55),flag=3,peri=60,L=.62,sd=7)
def coci():   # stafilococi: ciorchine
    rg=np.random.default_rng(3);P=[np.zeros(3)]
    while len(P)<15:
        q=P[rg.integers(len(P))]+(lambda d:d/np.linalg.norm(d)*.93)(rg.normal(0,1,3)*[1,.5,.9])
        if all(np.linalg.norm(q-p)>.88 for p in P) and np.linalg.norm(q)<1.9:P.append(q)
    m=mat((.62,.34,.04),.35,c2=(.80,.52,.10),sc=4,bump=.5,sss=.25,coat=.3)
    for i,p in enumerate(P):bila(.5,m,tuple(p),k=.03,f=3,sd=i,sub=4)
def virus(c=(.24,.10,.42),c2=(.36,.18,.56),sp=(.62,.14,.20)):   # tip coronavirus: invelis + spiculi in forma de maciuca
    bila(1,mat(c,.45,c2=c2,sc=5,bump=.8,sss=.2,coat=.2),k=.05,f=5,sub=5);m=mat(sp,.4,c2=(.80,.30,.22),sc=8,bump=.4,coat=.2);N=64
    for i in range(N):
        y=1-2*(i+.5)/N;a=i*2.39996;r=math.sqrt(1-y*y);d=Vector((r*math.cos(a),r*math.sin(a),y));q=d.to_track_quat('Z','Y').to_euler();strung([(.001,.0),(.045,.0),(.040,.20),(.085,.27),(.135,.34),(.13,.42),(.07,.47),(.001,.46)],m,loc=tuple(d*.96),rot=tuple(q),k=18,n=4)
def virus2():   # hepatita A: capsida icosaedrica, fara invelis
    m=mat((.55,.26,.04),.42,c2=(.74,.42,.08),sc=3,bump=.4,coat=.25);b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=3,radius=1);V=[v.co.copy() for v in b.verts];b.free();bila(.93,mat((.30,.13,.03),.6),sub=4)
    for v in V:bila(.155,m,tuple(v),k=.06,f=4,sub=3)
def vierme():   # oxiur: fus subtire, coada ascutita, inele fine
    t=np.linspace(0,1,40);P=np.stack([t*7,0*t,0*t],1);R=.17*np.clip(np.minimum((t+.01)/.10,1),0,1)**.5*np.clip((1-t)/.55,0,1)**.55
    o=tub(P,np.maximum(R,.006),mat((.86,.80,.68),.32,c2=(.93,.89,.80),sc=3,sss=.5,sssr=(.9,.6,.45),coat=.5,bump=.1),k=28)
    i=tub(P[5:30]+[0,-.0,0],np.maximum(R[5:30]*.45,.005),mat((.70,.50,.34),.5),k=12);i.location=(0,-.09,.01)
def ou():   # ou de oxiur: turtit pe o parte, coaja groasa, larva inauntru
    V=bila(1,mat((.86,.88,.80),.12,0,.85,ior=1.25),sc=(1,.6,.55),sub=5);bila(.86,mat((.74,.66,.48),.5,c2=(.84,.78,.62),sc=6,sss=.5),sc=(1,.5,.5),sub=4)
    t=np.linspace(0,1,16);tub(np.stack([-.5+1.0*t,-.44+0*t,.16*np.sin(t*9)],1),[.10,.13,.10,.04],mat((.58,.44,.26),.5,sss=.3))
def neutro():   # neutrofil: suprafata cutata, nucleu cu lobi vizibil prin citoplasma
    me=bila(1,mat((.80,.78,.90),.34,c2=(.90,.88,.96),sc=4,sss=.0,coat=.35,bump=.35),sub=6)
    for v in me.data.vertices:
        p=v.co.normalized();r=abs(noise.fractal(p*2.6,1,2,5));q=noise.fractal(p*6+Vector((3,0,0)),.9,2,4);v.co=p*(1+.16*(1-min(1,r*3))+.05*q)
    nt=me.data.materials[0].node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=.34
    bila(.86,mat((.72,.68,.84),.6,c2=(.80,.77,.90),sc=14),sub=4,k=.02)
    n=mat((.26,.10,.44),.45,c2=(.36,.18,.56),sc=5,bump=.5,coat=.2);L=[(-.42,-.90,.20),(.02,-.98,.40),(.46,-.88,.10),(.20,-.95,-.36)]
    for i,p in enumerate(L):bila(.33,n,p,(1,.45,.9),k=.06,f=3,sd=i,sub=4)
    for a_,b_ in zip(L,L[1:]):tub([a_,tuple((np.array(a_)+b_)/2+np.array([0,-.06,0])),b_],[.07,.05,.07],n,12)
    g=mat((.70,.40,.62),.5);rg=np.random.default_rng(2)
    for i in range(70):
        d=rg.normal(0,1,3);d/=np.linalg.norm(d);d[1]=-abs(d[1]);bila(.022,g,tuple(d*.9),sub=2)
def _rbc(t):   # globula rosie: disc biconcav
    P=[(.001,-.13),(.25,-.155),(.55,-.27),(.80,-.29),(.95,-.18),(1,0),(.95,.18),(.80,.29),(.55,.27),(.25,.155),(.001,.13)];o=strung(P,mat((.44,.012,.014),.30,c2=(.56,.03,.025),sc=3,sss=.12,coat=.35,bump=.04),k=120,n=10);o.rotation_euler=(math.pi/2+.16+t*.9,0,0)
for _i in range(5):G['rbc%d'%_i]=(lambda t:lambda:_rbc(t))(_i/4*math.pi/2)
def tromb():   # trombocit activat: disc turtit cu prelungiri
    rg=np.random.default_rng(5);m=mat((.78,.55,.20),.42,c2=(.88,.68,.34),sc=5,bump=.5,sss=.2,coat=.2);bila(.62,m,sc=(1,.62,.85),k=.16,f=2.4,sd=2)
    for i in range(11):
        a=i/11*6.283+rg.random()*.3;l=.45+.45*rg.random();d=np.array([math.cos(a),(rg.random()-.7)*.4,math.sin(a)*.9]);_per([d*.45,d*(.55+l*.5)+rg.normal(0,.05,3),d*(.55+l)+rg.normal(0,.09,3)],.075,m,10)
def anticorp():   # imunoglobulina: doua brate Fab + Fc, lobi de proteina
    H=mat((.10,.36,.60),.4,c2=(.20,.50,.72),sc=6,bump=.6,coat=.2);Lm=mat((.75,.45,.10),.4,c2=(.88,.62,.22),sc=6,bump=.6,coat=.2)
    for s in(-1,1):
        bila(.26,H,(s*.16,0,-.95),(.75,.8,1.2),k=.12,f=4,sd=s+3);bila(.26,H,(s*.17,0,-.45),(.75,.8,1.2),k=.12,f=4,sd=s+5);tub([(s*.16,0,-.3),(s*.12,0,-.05),(s*.28,0,.18)],.06,H,10)
        for j,(u,v) in enumerate(((.42,.34),(.78,.78))):bila(.25,H,(s*u,0,v),(.85,.8,1.1),k=.12,f=4,sd=j+7,rot=(0,s*.7,0));bila(.22,Lm,(s*(u+.30),.02,v-.26),(.85,.8,1.1),k=.12,f=4,sd=j+11,rot=(0,s*.7,0))

def piatra(sd,c=(.20,.19,.175),c2=(.34,.32,.29),sc=(1.35,.9,.72),fl=-.28):   # bolovan: zgomot in trepte (fete sparte) + zgomot fin
    o=bila(1,mat(c,.88,c2=c2,sc=2.6,bump=.9),sub=7)
    for v in o.data.vertices:
        p=v.co.normalized();d=0
        for k in range(9):
            n=noise.random_unit_vector() if False else Vector((math.sin(k*2.4+sd),math.cos(k*3.9+sd*1.7),math.sin(k*5.1+sd*.6))).normalized();q=p.dot(n);d=max(d,0) ;r=.80+.10*math.sin(k*1.9+sd)
            if q>0:d=max(d,1-r/q if q>r else 0)
        f=(1-d)*(1+.07*noise.fractal(p*2.2+Vector((sd,0,0)),1,2,6)+.015*noise.fractal(p*11+Vector((0,sd,0)),.8,2,4));v.co=Vector((p.x*sc[0],p.y*sc[1],max(fl,p.z*sc[2]*1.0)))*f
def ciuperca():
    P=mat((.84,.78,.66),.6,c2=(.90,.86,.76),sc=12,sss=.2)
    for x,y,k,a in((0,0,1,0),(.62,.1,.68,.1),(-.5,-.15,.5,-.12)):
        strung([(.001,0),(.13,.0),(.12,.2),(.085,.55),(.09,.85),(.001,.9)],P,loc=(x,y,0),rot=(0,a,0)).scale=(k,k,k);q=strung([(.06,.78),(.38,.74),(.46,.78),(.42,.92),(.27,1.08),(.10,1.14),(.001,1.15)],mat((.46,.02,.012),.25,c2=(.56,.06,.02),sc=3,coat=.5,sss=.1),loc=(x,y,0),rot=(0,a,0));q.scale=(k,k,k)
        rg=np.random.default_rng(int(x*10)+9)
        for i in range(16):
            b=rg.random()*6.28;r=.40*math.sqrt(rg.random());z=1.15-.9*r*r*1.35-.02;v=Vector((r*math.cos(b),r*math.sin(b),z));v.rotate(__import__('mathutils').Euler((0,a,0)));bila(.028*k,P,tuple(v*k+Vector((x,y,0))),(1,1,.5),sub=2)

def saguaro():   # Carnegiea gigantea: coloana cu coaste, brate ridicate, areole cu spini
    g=mat((.050,.125,.040),.55,c2=(.085,.18,.060),sc=3,bump=.25);sp=mat((.62,.55,.42),.7);rg=np.random.default_rng(2);N=18
    def col(P,R):
        P=smooth(P,14);n=len(P);t=np.linspace(0,1,n);r=R*np.clip(np.minimum(1,np.sqrt(np.maximum(0,(1-t)*n*.05/ R/ .9))),.02,1);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];k=N*8;a=np.arange(k)/k*2*np.pi;u=np.cross(d,[0,1,.01]);u/=np.linalg.norm(u,axis=1)[:,None];w=np.cross(d,u);rr=(.86+.14*np.abs(np.cos(a*N/2))**.7);V=P[:,None]+(r[:,None]*rr)[...,None]*(np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None]);i=np.arange(n-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);obj(V.reshape(-1,3),F.tolist()+[list(range((n-1)*k,n*k))],g)
        SV=[];SF=[]
        for q in range(2,n-1,2):
            for c in range(N):
                b=c/N*2*math.pi;h=np.cos(b)*u[q]+np.sin(b)*w[q]
                if h[1]>.15:continue
                p=P[q]+h*r[q]*1.0
                for z in range(5):
                    e=p+(h+rg.normal(0,.55,3))*.045;s_=np.cross(h,d[q])*.0022;m=len(SV);SV+=[p-s_,p+s_,e];SF.append([m,m+1,m+2])
        obj(SV,SF,sp,sm=False)
    col([(0,0,0),(.01,0,.8),(0,0,1.8),(.02,0,2.9)],.20);col([(.12,0,1.15),(.42,0,1.12),(.60,0,1.28),(.62,0,1.7),(.61,0,2.2)],.135);col([(-.12,0,1.45),(-.40,0,1.42),(-.55,0,1.58),(-.57,0,1.9),(-.56,0,2.45)],.130);col([(0,-.1,1.7),(.10,-.38,1.72),(.14,-.46,1.9),(.13,-.45,2.25)],.105)

def glb(cale,rot=0):
    from mathutils import Matrix
    bpy.ops.import_scene.gltf(filepath='../npm/'+cale);bpy.context.view_layer.update()
    for o in list(bpy.context.scene.objects):
        if o.parent is None:o.matrix_world=Matrix.Rotation(math.radians(rot),4,'Z')@o.matrix_world
    for m in bpy.data.materials:
        if m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED' and not n.inputs['Metallic'].is_linked:n.inputs['Roughness'].default_value=min(n.inputs['Roughness'].default_value,.55)
MV='munim-maps-vehicles/package/glb/'
def fereastra(x,z,w,h,y,aprins=0,obl=(.16,.28,.24)):
    lm=mat((.80,.78,.72),.45,bump=.05);st=mat((.05,.08,.11),.04,0,0,coat=1,c2=(.11,.16,.20),sc=1.2) if not aprins else mat((1,.72,.36),.3,emi=1.6*aprins);cutie((w+.14,.09,h+.14),lm,(x,y,z),bev=.015);cutie((w,.10,h),st,(x,y-.01,z),bev=.004)
    cutie((.045,.13,h),lm,(x,y-.01,z),bev=.008);cutie((w,.13,.045),lm,(x,y-.01,z+h*.16),bev=.008);cutie((w+.26,.22,.06),mat((.50,.47,.42),.7,bump=.2),(x,y-.06,z-h/2-.08),bev=.012)
    if obl is None:return
    for s_ in(-1,1):
        X=x+s_*(w*.75+.10);m=mat(obl,.6,bump=.1);cutie((w*.5,.05,h+.06),m,(X,y-.05,z),bev=.01)
        for k in range(11):cutie((w*.42,.05,h*.055),m,(X,y-.075,z-h*.44+k*h*.088),(.5,0,0),bev=.006,seg=2)
def casa(aprins=0,tigla=(.34,.085,.040),zapada=0,mare=0):
    dz=.95 if mare else 0
    rg=np.random.default_rng(4);zid=mat((.72,.62,.44),.85,c2=(.78,.69,.52),sc=2,bump=.35);cutie((5.0,3.6,2.9+dz),zid,(0,0,1.75+dz/2),bev=.02);cutie((5.16,3.76,.42),mat((.24,.22,.20),.85,c2=(.36,.34,.31),sc=7,bump=.9),(0,0,.21),bev=.03)
    a=math.radians(38);L=2.45;r0=mat(tigla,.62,c2=tuple(min(1,c*1.55) for c in tigla),sc=1.6,bump=.3);V=[];F=[]
    for s_ in(-1,1):   # tigle olane: randuri suprapuse, usor neregulate
        for i in range(13):
            for j in range(34):
                X=-2.88+j*.1745;u=i/13*L*1.06;jx=rg.normal(0,.004);jz=rg.normal(0,.005);n=len(V)
                for q,(du,lift) in enumerate(((0,.035),(.225,.0))):
                    for k in range(7):t=k/6;ang=math.pi*t;dx=(t-.5)*.172;h=.048*math.sin(ang)+lift*.9+.02+jz;d=u+du;V.append((X+dx+jx,s_*(-2.15+d*math.cos(a)) -s_*h*math.sin(a),2.96+dz+d*math.sin(a)+h*math.cos(a)))
                F+=[[n+k,n+k+1,n+k+8,n+k+7] for k in range(6)]+[[n+k for k in range(7)]]
    obj(V,F,r0);obj([(-2.9,-2.15,2.95+dz),(2.9,-2.15,2.95+dz),(2.9,0,4.63+dz),(-2.9,0,4.63+dz),(2.9,2.15,2.95+dz),(-2.9,2.15,2.95+dz)],[[0,1,2,3],[3,2,4,5],[0,3,5],[1,4,2]],mat((.18,.05,.03),.8),sm=False)
    for j in range(20):strung([(.001,-.16),(.085,-.16),(.075,.16),(.001,.16)],r0,k=20,loc=(-2.78+j*.293,0,4.66+dz),rot=(0,math.pi/2,0),s=False)
    lm=mat((.66,.64,.60),.5);tub([(-2.9,-2.24,2.90+dz),(0,-2.24,2.885+dz),(2.9,-2.24,2.90+dz)],.065,mat((.30,.13,.07),.4,.6),14);tub([(2.72,-2.2,2.86+dz),(2.60,-1.92,2.66+dz),(2.58,-1.88,2.5+dz),(2.58,-1.88,.2)],.045,mat((.30,.13,.07),.4,.6),12);cutie((5.7,.05,.20),lm,(0,-2.14,2.84+dz),bev=.01)
    cutie((.52,.52,1.5),mat((.30,.10,.06),.85,c2=(.42,.17,.10),sc=9,bump=.8),(1.55,.35,4.75+dz),bev=.015);cutie((.64,.64,.10),mat((.45,.43,.40),.8,bump=.3),(1.55,.35,5.5+dz),bev=.02)
    if mare:fereastra(-.9,2.45,1.95,1.55,-1.83,aprins*.35,None)
    else:
        fereastra(-1.62,1.72,.84,1.10,-1.83,aprins);fereastra(1.62,1.72,.84,1.10,-1.83,aprins)
    X=1.35 if mare else 0
    us=mat((.16,.07,.03),.45,c2=(.24,.11,.05),sc=6,bump=.25,wave='X',coat=.3);cutie((1.08,.10,2.16),lm,(X,-1.82,1.46),bev=.02);cutie((.92,.10,2.02),us,(X,-1.85,1.43),bev=.012)
    for z,h in((1.0,.62),(1.78,.62)):
        for s_ in(-1,1):cutie((.32,.05,h),us,(X+s_*.20,-1.905,z),bev=.02)
    bila(.045,mat((.75,.55,.22),.2,1),(X+.36,-1.96,1.38),sub=3)
    for k in range(3):cutie((1.5+.3*(2-k),.9-.25*k,.14),mat((.40,.38,.35),.85,c2=(.5,.48,.44),sc=6,bump=.5),(X,-2.1+.1*k,.07+.14*k),bev=.02)
    for x in((-2.1,-1.4,-.5,.2) if mare else (-2.0,-1.2,1.2,2.0)):   # tufe la baza zidului
        bila(.34,mat((.035,.11,.02),.85,c2=(.09,.22,.05),sc=9,bump=1),(x+rg.normal(0,.06),-2.15,.28),(1,.7,.85),k=.35,f=5,sd=int(x*9),sub=6)
    if zapada:
        zp=mat((.86,.90,.96),.55,bump=.15,sc=14);rg=np.random.default_rng(9);V=[];F=[];n=90;m=26
        for i in range(m+1):
            for j in range(n+1):
                X_=-2.95+5.9*j/n;u=i/m;d=u*2.2;e=min(1,u*9,(1-abs(2*j/n-1))*16);h=.06+.13*e**.5+.03*math.sin(j*.23)*math.sin(i*.5+j*.07);d=d-.10*(1-min(1,u*6))*(1+.6*math.sin(j*.9)*math.sin(j*.31));V.append((X_,-2.17+d*math.cos(a)*1.0-h*math.sin(a)*.6,2.99+dz+d*math.sin(a)*.985+h))
        for i in range(m):
            for j in range(n):q=i*(n+1)+j;F.append([q,q+1,q+n+2,q+n+1])
        obj(V,F,zp);bila(.34,zp,(1.55,.35,5.52),(1.0,1.0,.3),k=.05,f=3,sub=5)
        for x in(-2.0,-1.2,1.2,2.0):bila(.33,zp,(x,-2.15,.42),(1,.72,.62),k=.08,f=3,sub=5)
        for x in(-1.62,1.62):cutie((1.1,.24,.07),zp,(x,-1.9,1.13),bev=.03)
def apollo():   # modul de comanda + serviciu, culcat (botul spre +x)
    al=mat((.60,.61,.63),.30,1,c2=(.70,.71,.73),sc=3,bump=.05);R=(0,math.pi/2,0)
    strung([(.001,-2.4),(.98,-2.4),(1.0,-2.36),(1.0,1.40),(.98,1.44),(.001,1.44)],al,s=False,rot=R);strung([(.99,1.44),(1.0,1.55),(.97,1.63),(.60,2.45),(.30,2.95),(.20,3.05),(.001,3.07)],mat((.66,.67,.70),.16,1,c2=(.76,.77,.80),sc=2),n=8,rot=R)
    strung([(.30,-2.4),(.34,-2.75),(.48,-3.2),(.66,-3.75),(.80,-4.35),(.78,-4.35),(.62,-3.75),(.42,-3.2),(.26,-2.7)],mat((.16,.14,.13),.35,.8,c2=(.26,.22,.18),sc=3),rot=R);strung([(.16,3.0),(.16,3.25),(.10,3.36),(.001,3.38)],al,rot=R)
    dk=mat((.10,.10,.11),.5);W_=mat((.80,.80,.78),.5)
    for k in range(8):
        a=k/8*6.283+.3;cutie((3.6,.012,.012),dk,(-.5,math.cos(a)*1.0,math.sin(a)*1.0),(a,0,0),bev=.002)
    for a in(-math.pi/2-.55,-math.pi/2+1.0,math.pi/2):   # motorase de orientare
        y,z=math.cos(a),math.sin(a);cutie((.42,.16,.34),W_,(.75,y*1.06,z*1.06),(a,0,0),bev=.02)
        for d in((1,0),(-1,0),(0,1),(0,-1)):strung([(.02,0),(.03,.05),(.075,.20),(.07,.20),(.02,.05)],dk,k=24,loc=(.75+d[0]*.20,y*1.14-z*d[1]*.16,z*1.14+y*d[1]*.16),rot=(0,d[0]*math.pi/2,0) if d[0] else (0 if d[1]*y*0==0 and z>.5 else math.pi*(d[1]<0),0,0))
    for z,y in((.45,-.80),(.10,-.90)):cutie((.20,.03,.15),mat((.02,.03,.05),.05,coat=1),(2.02,y*.92,z),(0,.0,0),bev=.03)
    cutie((.9,.02,.55),W_,(-1.0,-.985,.10),(-.1,0,0),bev=.01);tub([(-2.3,-.7,-.72),(-2.5,-.9,-1.2),(-2.5,-.95,-1.5)],.035,al,10)
    for dx,dy in((-.2,0),(.2,0),(0,-.2),(0,.2)):strung([(.01,0),(.10,.03),(.17,.09)],W_,k=28,loc=(-2.5+dx,-.95+dy,-1.55),rot=(math.pi/2+.4,0,0))
def modul_lunar():
    au=mat((.62,.34,.06),.28,1,c2=(.86,.56,.14),sc=5,bump=1);ng=mat((.05,.05,.055),.6,bump=.3);al=mat((.52,.53,.55),.42,.9,c2=(.64,.65,.67),sc=4,bump=.15);P=lambda r,a0=math.pi/8:[(r*math.cos(a0+k*math.pi/4),r*math.sin(a0+k*math.pi/4)) for k in range(8)]
    def prism(r,z0,z1,m,r2=None):
        A=P(r);B=P(r2 or r);V=[(x,y,z0) for x,y in A]+[(x,y,z1) for x,y in B];o=obj(V,[list(range(8))[::-1],list(range(8,16))]+[[i,(i+1)%8,8+(i+1)%8,8+i] for i in range(8)],m,sm=False);b=o.modifiers.new('b','BEVEL');b.width=.04;b.segments=3;su=o.modifiers.new('s','SUBSURF');su.subdivision_type='SIMPLE';su.levels=su.render_levels=5
        t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.22;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.07 if m is au else .02
    prism(2.15,1.25,2.95,au);prism(1.25,3.0,3.15,ng)
    strung([(.20,1.25),(.35,1.0),(.62,.62),(.76,.42),(.74,.42),(.3,1.0)],ng)
    for k in range(4):
        a=k*math.pi/2+math.pi/4+.18;c,s_=math.cos(a),math.sin(a);p=lambda r,z,w=0:(r*c-w*s_,r*s_+w*c,z);tub([p(2.1,2.75),p(3.05,1.5),p(3.75,.25)],.10,au,14);tub([p(2.0,1.35,.5),p(3.3,1.05)],.05,au,10);tub([p(2.0,1.35,-.5),p(3.3,1.05)],.05,au,10);strung([(.001,.0),(.42,.03),(.50,.10),(.48,.12),(.001,.10)],au,k=40,loc=p(3.78,.0))
        if k!=0:tub([p(3.9,.05),p(3.95,-.45)],.018,al,8)
    # etajul de urcare: cabina cilindrica, fete tesite, trapa, ferestre triunghiulare
    strung([(.001,-1.15),(1.15,-1.15),(1.18,-1.1),(1.18,1.0),(1.1,1.08),(.001,1.1)],al,s=False,loc=(0,0,4.2),rot=(math.pi/2,0,0));cutie((2.5,1.3,1.5),ng,(0,.45,4.1),bev=.16);cutie((1.0,.25,1.35),al,(0,-1.25,4.0),bev=.10)
    cutie((.72,.08,.78),mat((.62,.62,.60),.5),(0,-1.42,3.68),bev=.05)
    for x in(-1,1):
        extr([(x*.28,.0),(x*.86,.05),(x*.40,.52)],.10,mat((.015,.02,.03),.04,coat=1),loc=(0,-1.22,4.28),rot=(-.12,0,0));bila(.62,au,(x*1.45,.15,3.85),(.95,1,1.05),k=.04,f=5,sub=5)
        for y in(-1.15,1.35):
            cutie((.22,.22,.26),al,(x*1.62,y,4.55),bev=.03)
            for d in(-1,1):strung([(.02,0),(.035,.05),(.10,.22),(.09,.22),(.02,.05)],ng,k=20,loc=(x*1.62,y,4.55+d*.12),rot=(0 if d>0 else math.pi,0,0))
    strung([(.34,5.2),(.36,5.5),(.30,5.55),(.001,5.55)],al);tub([(.7,-.3,5.1),(.95,-.5,5.7)],.03,al,8);strung([(.01,0),(.20,.05),(.36,.18),(.35,.19),(.18,.07)],mat((.8,.8,.78),.45),k=40,loc=(.98,-.55,5.75),rot=(.9,.4,0))
    for k in range(9):cutie((.50,.05,.04),al,(0,-2.4-k*.12,2.8-k*.28),bev=.01)
    for x in(-.25,.25):tub([(x,-2.35,2.95),(x,-3.42,.45)],.03,al,8)
def baterie_perete():
    al=mat((.82,.83,.84),.32,coat=.5);cutie((1.5,.32,2.3),al,(0,0,1.25),bev=.11,seg=8);cutie((1.36,.02,.012),mat((.3,.32,.34),.5),(0,-.162,2.02),bev=.003);cutie((.05,.03,1.1),mat((.10,.85,.42),.3,emi=2.2),(-.60,-.155,1.15),bev=.012);tub([(.4,.0,2.4),(.4,0,2.75),(.4,.1,3.0)],.05,mat((.1,.1,.11),.5),12);cutie((1.7,.5,.12),mat((.33,.32,.30),.8,bump=.3),(0,0,.06),bev=.02)
def monitor():
    pl=mat((.56,.53,.45),.5,bump=.06,sc=60,c2=(.60,.57,.49));cutie((3.2,1.9,2.5),pl,(0,.9,1.95),bev=.16,seg=8);cutie((2.75,.3,2.05),mat((.36,.34,.29),.5),(0,-.02,2.0),bev=.10,seg=6);cutie((2.50,.22,1.84),mat((.012,.022,.022),.06,coat=1),(0,-.10,2.0),bev=.16,seg=10);cutie((1.5,1.3,.30),pl,(0,.9,.58),bev=.06);cutie((3.6,2.0,.42),pl,(0,.9,.21),bev=.07)
    bila(.035,mat((.1,.9,.3),.3,emi=3),(1.36,-.08,.90),sub=3);tp=mat((.66,.63,.55),.45)
    cutie((3.3,1.15,.16),pl,(0,-1.35,.10),(-.06,0,0),bev=.05)
    for r in range(5):
        for k in range(15):
            w=.185 if not(r==4 and 4<=k<=9) else .2;cutie((w,.17,.10),tp,(-1.44+k*.206,-1.78+r*.215,.21+r*.013),(-.06,0,0),bev=.022,seg=2)

def luna():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=256,ring_count=128,radius=1);o=bpy.context.object;bpy.ops.object.shade_smooth();m=bpy.data.materials.new('l');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;t=n.new('ShaderNodeTexImage');from PIL import Image;Image.open('/home/user/pwa_educatie/documentar/p/moon.webp').convert('RGB').save('/tmp/claude-0/s/434669723484/scratchpad/ob/moon.png');t.image=bpy.data.images.load('/tmp/claude-0/s/434669723484/scratchpad/ob/moon.png');b=n['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    l.new(t.outputs[0],b.inputs['Base Color']);u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.03;l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal']);o.data.materials.append(m);o.rotation_euler=(0,0,math.pi/2*LUNA_ROT)
LUNA_ROT=3

def burj():   # turn in Y cu trepte (Burj Khalifa), sticla si otel
    gl=mat((.16,.22,.28),.14,.55,c2=(.22,.29,.36),sc=.6);ot=mat((.62,.66,.70),.25,1);rg=np.random.default_rng(2)
    for k in range(3):
        a=k*2.094+.52;c,s_=math.cos(a),math.sin(a)
        for j in range(5):
            d=.95-.17*j;h=2.2+1.35*j+.45*k
            strung([(.001,0),(.30,0),(.30,h),(.001,h)],gl,k=28,loc=(c*d,s_*d,0),s=False)
            for q in np.arange(.12,h,.14):strung([(.302,q),(.312,q),(.312,q+.022),(.302,q+.022)],ot,k=28,loc=(c*d,s_*d,0),s=False)
            strung([(.001,h),(.22,h),(.2,h+.05),(.001,h+.05)],ot,k=24,loc=(c*d,s_*d,0),s=False)
    for r,h0,h1 in((.36,0,9.6),(.24,9.6,11.2),(.14,11.2,12.6),(.07,12.6,14.2)):strung([(.001,h0),(r,h0),(r,h1),(.001,h1)],gl,k=28,s=False);[strung([(r+.002,q),(r+.012,q),(r+.012,q+.025),(r+.002,q+.025)],ot,k=28,s=False) for q in np.arange(h0+.1,h1,.16)]
    strung([(.035,14.2),(.002,16.2)],ot,k=16)

def tobogan():
    R=mat((.62,.05,.035),.3,coat=.5);G=mat((.85,.47,.04),.28,coat=.6);M=CROM(.35)
    for y in(-.42,.42):
        tub([(-1.55,y,0),(-1.25,y,2.5),(-1.18,y,3.35)],.05,R,12);tub([(-.45,y,0),(-.5,y,2.5),(-.45,y,3.35),(-.8,y,3.5),(-1.18,y,3.35)],.05,R,12)
    for k in range(9):z=.25+k*.27;x=-1.55+.30*z/2.5;cutie((.16,.84,.045),M,(x,0,z),bev=.015)
    cutie((.85,.9,.07),R,(-.83,0,2.5),bev=.02)
    P=smooth([(-.5,2.56),(-.1,2.35),(.9,1.35),(1.8,.55),(2.5,.33),(3.0,.33)],14);n=len(P);sec=[(-.44,.30),(-.46,.33),(-.49,.30),(-.47,-.04),(0,-.07),(.47,-.04),(.49,.30),(.46,.33),(.44,.30),(.40,.04),(0,.0),(-.40,.04)];m_=len(sec);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]
    V=[(P[i,0]-d[i,1]*h,y,P[i,1]+d[i,0]*h) for i in range(n) for y,h in sec];F=[[i*m_+j,i*m_+(j+1)%m_,(i+1)*m_+(j+1)%m_,(i+1)*m_+j] for i in range(n-1) for j in range(m_)]+[list(range(m_)),list(range((n-1)*m_,n*m_))];obj(V,F,G)
    for y in(-.4,.4):tub([(1.5,y,.72),(1.5,y,0)],.045,R,10);tub([(2.7,y,.28),(2.7,y,0)],.045,R,10)
def _panza(P0,nx,ny,fz,m,th=.06):
    V=[fz(i/(nx-1),j/(ny-1)) for i in range(nx) for j in range(ny)];F=[[i*ny+j,i*ny+j+1,(i+1)*ny+j+1,(i+1)*ny+j] for i in range(nx-1) for j in range(ny-1)];o=obj(V,F,m);q=o.modifiers.new('s','SOLIDIFY');q.thickness=th;return o
def pat():
    L=mat((.30,.15,.065),.45,c2=(.20,.095,.04),sc=3,coat=.3,wave='X');A=mat((.85,.85,.83),.85,bump=.12,sc=14)
    cutie((.14,2.1,2.1),L,(-2.6,0,1.05),bev=.05);cutie((.14,2.1,1.25),L,(2.6,0,.62),bev=.05);cutie((5.2,.1,.42),L,(0,-.98,.55),bev=.03);cutie((5.0,1.9,.5),A,(0,0,.95),bev=.14,seg=8)
    bila(1,A,(-1.85,0,1.42),(.55,.80,.24),k=.10,f=1.6,sd=4)
    def f(u,v):
        x=-1.15+3.7*u;y=-1.12+2.24*v;b=noise.fractal(Vector((x*.9,y*1.2,3)),1,2,4);e=max(0,abs(y)-.93);corp=.52*math.exp(-(y/.55)**2)*(.95-.42*u)+.16*math.exp(-((u-.92)/.07)**2)*math.exp(-(y/.3)**2)
        return (x+.04*b,(1 if y>0 else -1)*min(abs(y),1.02+.03*b),1.24+corp+.055*b-(e*3.4))
    _panza(0,120,70,f,mat((.07,.20,.42),.9,bump=.15,sc=30,c2=(.09,.24,.47)))
    def g(u,v):x,y,z=f(.0+u*.10,v);return(x-.05,y*1.01,z+.05)
    _panza(0,20,70,g,A)
def usa():
    L=mat((.33,.17,.075),.4,c2=(.24,.115,.05),sc=3,coat=.35,wave='X');R=mat((.80,.78,.73),.5)
    cutie((2.1,.10,4.3),L,(0,0,2.15),bev=.02)
    for z,h in((3.05,1.9),(1.05,1.3)):cutie((1.5,.06,h),L,(0,-.05,z),bev=.05);cutie((1.25,.07,h-.28),L,(0,-.07,z),bev=.07)
    for x in(-1.16,1.16):cutie((.22,.2,4.5),R,(x,0,2.25),bev=.03)
    cutie((2.56,.24,.26),R,(0,-.01,4.46),bev=.03);a=ALAMA();cutie((.16,.03,.62),a,(-.85,-.07,2.0),bev=.03);tub([(-.85,-.08,2.1),(-.85,-.26,2.1)],.045,a,16);tub([(-.85,-.26,2.1),(-.60,-.28,2.105),(-.38,-.27,2.08)],[.048,.05,.04],a,16)
def galeata():
    r=mat((.72,.04,.03),.28,coat=.5,sss=.1);strung([(.001,0),(.52,0),(.56,.03),(.72,1.1),(.78,1.13),(.78,1.18),(.70,1.18),(.50,.1),(.001,.1)],r,s=False);strung([(.001,1.12),(.35,1.18),(.69,1.08)],mat((.62,.47,.27),.95,c2=(.50,.36,.19),sc=18,bump=.6));tub([(-.76,0,1.12),(-.6,-.35,1.55),(0,-.5,1.8),(.6,-.35,1.55),(.76,0,1.12)],.035,mat((.9,.75,.1),.35),12)
    g=mat((.06,.30,.55),.3,coat=.5);tub([(.25,.1,1.1),(.55,.1,1.9)],.055,g,14);cutie((.20,.09,.30),g,(.60,.1,2.0),(0,.36,0),bev=.05)
def robinet():
    c=CROM(.08);strung([(.001,0),(.34,0),(.34,.05),(.20,.09),(.17,.2),(.17,1.0),(.001,1.0)],c,s=False);tub([(0,0,.9),(0,0,1.9),(.18,0,2.35),(.65,0,2.5),(1.1,0,2.35),(1.22,0,2.0)],.12,c,28);strung([(.001,0),(.15,0),(.15,.16),(.13,.16),(.001,.05)],c,loc=(1.22,0,1.88),s=False);tub([(0,-.15,.7),(0,-.42,.75),(-.05,-.75,.95)],[.06,.055,.045],c,18)
def chiuveta():
    a=mat((.86,.87,.87),.10,coat=1)
    strung([(.001,-.75),(.5,-.74),(1.15,-.55),(1.62,-.12),(1.72,.02),(1.86,.07),(1.95,.02),(1.90,-.15),(1.6,-.65),(1.0,-.95),(.001,-1.0)],a,k=160,fn=lambda V,an,P:V*np.array([1.5,.72,1]));strung([(.001,.0),(.16,.0),(.19,.02),(.12,.03),(.001,.01)],CROM(),loc=(0,0,-.74))
def pahar():
    def al(c,a,r):m=mat(c,r,coat=1);m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=a;return m
    strung([(.001,0),(.34,0),(.36,.03),(.44,1.25),(.43,1.27),(.415,1.25),(.345,.10),(.001,.09)],al((.80,.88,.93),.28,.02),s=False);strung([(.001,.095),(.340,.105),(.400,.90)],al((.35,.62,.80),.34,.05),s=False);strung([(.001,.90),(.400,.90),(.402,.915),(.001,.905)],al((.60,.80,.90),.55,.03),s=False);tub([(.44*math.cos(a),.44*math.sin(a),1.255) for a in np.linspace(0,6.283,60)],.012,al((.9,.95,1),.8,.05),8)
def masinuta():
    r=mat((.03,.28,.52),.2,coat=.8);P=[(-1.1,.28),(1.12,.28),(1.15,.55),(1.0,.68),(.5,.74),(.18,1.12),(-.55,1.14),(-.85,.76),(-1.12,.70)];extr(P,.95,r,bev=.09);extr([(.40,.74),(.14,1.04),(-.14,1.05),(-.14,.74)],.99,mat((.03,.04,.05),.08,coat=1),bev=.03);extr([(-.22,.74),(-.22,1.05),(-.5,1.05),(-.72,.76)],.99,mat((.03,.04,.05),.08,coat=1),bev=.03)
    for x in(-.68,.66):
        for y in(-.46,.46):strung([(.001,-.1),(.20,-.1),(.27,-.07),(.27,.07),(.20,.1),(.001,.1)],CAUC(),loc=(x,y,.27),rot=(math.pi/2,0,0),k=48);strung([(.001,-.13),(.11,-.12),(.15,-.10)],mat((.85,.68,.08),.3),loc=(x,y+(.0 if y<0 else .24),.27),rot=(-math.pi/2 if y>0 else math.pi/2,0,0) if 0 else (-math.pi/2,0,0),k=32)
    bila(.07,mat((.95,.9,.6),.2),(1.12,-.28,.56),sub=3);pass
def monede():
    rg=np.random.default_rng(3);A=mat((.72,.50,.17),.3,1,bump=.08,sc=40);B=mat((.62,.62,.62),.28,1,bump=.08,sc=40)
    def mo(m,l,r=(0,0,0),R=.5):
        strung([(.001,.0),(R,.0),(R+.01,.02),(R+.01,.08),(R,.10),(R*.92,.10),(R*.90,.085),(.001,.085)],m,loc=l,rot=r,s=False,k=120);strung([(R*.55,.085),(R*.56,.095),(R*.6,.095),(R*.61,.085)],m,loc=l,rot=r,s=False)
    for k in range(6):mo(A if k%3 else B,(rg.normal(0,.04),rg.normal(0,.04),k*.102))
    for k in range(3):mo(B if k%2 else A,(.95+rg.normal(0,.04),-.1,k*.102),R=.42)
    mo(A,(.35,-.85,.02),(.15,.05,0));mo(B,(-.75,-.55,.42),(1.15,.1,-.4),.45)
def bat():
    L=mat((.20,.12,.06),.9,c2=(.10,.055,.025),sc=14,bump=.8);tub([(-1.6,0,0),(-.7,.05,.10),(.2,-.03,.05),(1.0,.04,.16),(1.7,0,.12)],[.10,.085,.075,.055,.03],L,18);tub([(.1,0,.07),(.4,-.15,.35),(.65,-.2,.45)],[.05,.035,.02],L,12);tub([(-.6,0,.1),(-.4,.1,.3)],[.05,.03],L,12)
def sapun():
    strung([(.001,0),(.95,0),(1.15,.10),(1.18,.16),(1.12,.14),(.9,.06),(.001,.06)],mat((.86,.87,.87),.12,coat=1),fn=lambda V,a,P:V*np.array([1.2,.8,1]));cutie((1.25,.78,.36),mat((.80,.86,.62),.35,sss=.5,sssr=(.8,.9,.5),coat=.2),(0,0,.26),bev=.15,seg=10)
    for k in range(26):
        a=k*2.4;r=.35+.5*((k*7)%11)/11;bila(.05+.05*((k*5)%7)/7,STICLA((1,1,1),.0),(math.cos(a)*r*1.1,math.sin(a)*r*.6-.1,.40+.04*(k%3)),sub=3)
def intestin():   # tub deschis pe lungime: pliurile circulare si vilozitatile din interior
    nx,na=900,260;x=np.linspace(-8,8,nx);a=np.linspace(-1.75,1.75,na);X,A=np.meshgrid(x,a,indexing='ij');cz=.35*np.sin(X*.42)
    w=X*2.6+.55*np.sin(A*1.7+X*.35)+.35*np.sin(A*3.1-X*.8);f=np.abs(np.sin(w*.72))**.55;N=np.array([noise.fractal(Vector((u*1.3,v*3,1)),1,2,3) for u in x for v in a[::4]]).reshape(nx,-1);N=np.repeat(N,4,1)[:,:na];V2=np.random.default_rng(1).normal(0,1,(nx,na));from scipy.ndimage import gaussian_filter as gf;V2=gf(V2,1.5)*3.2
    r=2.0-.34*f*np.cos(A*.55)**2-.07*N-.035*V2;V=np.stack([X,r*np.cos(A),r*np.sin(A)+cz],-1).reshape(-1,3);i=np.arange(nx-1)[:,None]*na;j=np.arange(na-1)[None];F=np.stack([i+j,i+j+1,i+na+j+1,i+na+j],-1).reshape(-1,4)
    obj(V,F,mat((.62,.22,.19),.28,c2=(.74,.34,.28),sc=2.2,sss=.35,coat=.45,bump=.1))
    for sg in(-1,1):
        an=1.75*sg;tub([(u,2.1*math.cos(an),2.13*math.sin(an)+.35*math.sin(u*.42)+.02*math.sin(u*5)) for u in np.linspace(-8,8,40)],.20,mat((.66,.26,.20),.3,c2=(.78,.42,.33),sc=3,sss=.3,coat=.4),20)
        tub([(u,2.22*math.cos(an)-.14,2.0*math.sin(an)+.35*math.sin(u*.42)+.10*math.sin(u*1.3+sg)) for u in np.linspace(-8,8,40)],.035,mat((.35,.02,.03),.3,coat=.5),10)
def deget():   # varf de deget cu unghia, vazut de sus
    P=mat((.64,.36,.24),.45,sss=.45,sssr=(1,.35,.2),c2=(.70,.41,.29),sc=5,bump=.06,coat=.05);n=90;k=72;V=[]
    for i in range(n):
        u=i/(n-1);z=3.2*u;w=(1.0-.06*math.exp(-((z-1.0)/.3)**2))*(1 if z<2.35 else math.sqrt(max(0,1-((z-2.35)/.86)**2.1)))
        for j in range(k):
            a=j/k*2*math.pi;x=math.cos(a)*w;y=math.sin(a)*w*.82;pl=.03*math.exp(-((z-.9)/.16)**2)*abs(math.sin(z*22));V.append((x,y+(pl if y<0 else 0),z))
    F=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)];obj(V,F,P)
    def ung(u,v,d=0,lg=1):
        q_=1-min(1,v/.34);x=(u*2-1)*.66*(.45+.55*math.sqrt(max(0,1-q_**2.2)))*(1-.06*max(0,v-.7)/.3);z=1.72+v*1.52*lg;w=max(0,1-(abs(x)/.70)**5);lim=1.72+1.40+.14*math.sqrt(max(0,1-(x/.7)**2));z=1.72+.16*(1-math.sqrt(max(0,1-(x/.72)**2)))+(lim*lg+(1-lg)*0-1.72)*v
        return(x,-.86*math.sqrt(max(.05,1-(x/1.02)**2))+.02+d+max(0,z-2.75)*.13,z)
    _panza(0,40,40,lambda u,v:ung(u,v),mat((.80,.56,.47),.18,coat=.8,sss=.3),.035);_panza(0,40,8,lambda u,v:(lambda q:(q[0]*.97,q[1]+.05,q[2]-.03))(ung(u,.86+.14*v)),mat((.06,.04,.025),.95,bump=.6),.05)
T.update(tobogan=(tobogan,18,10),pat=(pat,14,16),usa=(usa,0,0),galeata=(galeata,10,12),robinet=(robinet,0,4),chiuveta=(chiuveta,0,22),pahar=(pahar,0,10),masinuta=(masinuta,14,12),monede=(monede,0,24),bat=(bat,0,12),sapun=(sapun,0,24),intestin=(intestin,0,0),deget=(deget,0,4))
def noptiera():
    L=mat((.33,.17,.075),.42,c2=(.23,.11,.05),sc=3,coat=.35,wave='X');cutie((1.5,1.2,.10),L,(0,0,1.45),bev=.03);cutie((1.36,1.1,.95),L,(0,0,.92),bev=.03);cutie((1.22,.05,.40),L,(0,-.56,1.14),bev=.03);cutie((1.22,.05,.40),L,(0,-.56,.68),bev=.03)
    for z in(1.14,.68):bila(.055,ALAMA(),(0,-.62,z),sub=4)
    for x in(-.58,.58):
        for y in(-.42,.42):cutie((.10,.10,.46),L,(x,y,.23),bev=.02)
def scut():
    a=mat((.05,.20,.46),.22,.35,coat=.9);c=CROM(.15);t=np.linspace(0,1,40);R=[(0,1.55)]+[(.05+1.05*x,1.55-.22*math.sin(x*math.pi/2)**2) for x in t[1:]]+[(1.10*math.cos(x*1.45)**.75+.0,1.33-2.75*x**1.25) for x in t[1:]];P=[(x,z) for x,z in R]+[(-x,z) for x,z in R[::-1][1:-1]]
    extr([(x*1.10,z*1.08) for x,z in P],.20,c,(0,.05,0),bev=.05);extr(P,.30,a,(0,-.02,0),bev=.08);w=mat((.85,.86,.86),.25,coat=.8);tub([(-.52,-.22,.10),(-.12,-.24,-.36),(.58,-.22,.72)],.115,w,20)
def fereastra_n():
    A=mat((.80,.79,.75),.4)
    for x in(-1.25,0,1.25):cutie((.14,.16,2.5),A,(x,0,1.25),bev=.03)
    for z in(.05,1.25,2.45):cutie((2.62,.15,.14),A,(0,0,z),bev=.03)
    cutie((2.95,.42,.10),A,(0,-.10,-.06),bev=.03)
T.update(noptiera=(noptiera,10,10),scut=(scut,-12,4),fereastra_n=(fereastra_n,0,0))
def pana():
    a=mat((.90,.91,.93),.6,sss=.3,sssr=(.8,.85,.95));r=mat((.72,.60,.42),.45);AX=[(x,0,.16*math.sin((x+1.6)*.8)) for x in np.linspace(-2.2,1.55,24)];tub(AX,[.045,.04,.03,.012],r,12);rg=np.random.default_rng(5);f=lambda x:.16*math.sin((x+1.6)*.8)
    for sd in(-1,1):
        N=250
        for i in range(N):
            x=-1.25+2.75*i/N;q_=(x+1.25)/2.75;L=(.16+.50*math.sin(math.pi*min(1,q_*1.08+.06))**.7)*(.95 if sd>0 else .72)*(1-.55*max(0,q_-.8)/.2);ja=(rg.random()<.06)*.16;t=np.linspace(0,1,7)
            P=[(x+L*(.75+ja)*u**1.15,-.02*math.sin(u*3)+rg.normal(0,.004),f(x)+sd*(L*.95*u-.10*u*u)) for u in t];tub(P,[.0125,.012,.010,.003],a,5,cap=False)
    for i in range(46):
        x=-1.55+.34*rg.random();u=rg.uniform(-1,1);tub([(x,0,f(x)),(x+.10,-.1*rg.random(),f(x)+.13*u),(x+.16+.1*rg.random(),-.12,f(x)+.26*u)],[.006,.005,.002],a,5,cap=False)
def gheata():
    o=cutie((1.3,1.3,1.25),mat((.70,.89,1),.05,0,.92,ior=1.31,coat=.6),(0,0,.66),bev=.16,seg=10);b=mat((.96,.98,1),.5,0,.3)
    rg=np.random.default_rng(2)
    for i in range(70):
        d=rg.normal(0,1,3);d/=np.linalg.norm(d);r=.40*rg.random()**.5;bila(.012+.03*rg.random()**2,b,(d[0]*r,d[1]*r,.66+d[2]*r),sub=2)
    strung([(.001,0),(.90,0),(.97,.02),(.94,.035),(.8,.04),(.001,.04)],mat((.62,.84,.97),.03,0,.9,ior=1.33),fn=lambda V,a,P:V*np.stack([1+.10*np.cos(3*a+1),1+.10*np.cos(3*a+1),np.ones_like(a)],-1)[None])
def toba():
    R=mat((.45,.02,.02),.2,coat=1);strung([(1,0),(1.02,.05),(1.02,1.30),(1,1.35)],R,s=False);strung([(.001,1.36),(.97,1.36),(1.0,1.34)],mat((.86,.82,.72),.55,sss=.2,bump=.03),s=False)
    for z in(.06,1.30):strung([(1.0,z-.09),(1.09,z-.09),(1.10,z+.09),(1.0,z+.09)],mat((.80,.55,.17),.28,coat=.6),s=False)
    for i in range(8):
        a=i*math.pi/4+.2;c,s_=math.cos(a),math.sin(a);tub([(1.06*c,1.06*s_,.14),(1.06*c,1.06*s_,1.24)],.022,CROM(),10);cutie((.13,.10,.26),CROM(),(1.07*c,1.07*s_,.68),(0,0,a+math.pi/2),bev=.03)
def bat_toba():
    L=mat((.60,.38,.18),.4,c2=(.50,.29,.12),sc=4,coat=.4,wave='X');strung([(.001,0),(.05,.0),(.062,.08),(.062,1.5),(.045,2.1),(.03,2.28),(.055,2.36),(.055,2.46),(.001,2.54)],L)
def periuta():
    r=mat((.62,.035,.03),.22,coat=.8);g=mat((.80,.80,.78),.5,sss=.2)
    b=extr([(-1.05,-.10),(-.98,-.16),(0,-.16),(.35,-.10),(1.0,-.10),(1.4,-.20),(2.6,-.24),(4.1,-.17),(4.3,-.06),(4.3,.05),(4.1,.14),(2.6,.20),(1.5,.15),(1.0,.05),(.35,.03),(0,.04),(-.98,.04),(-1.05,-.02)],.34,r,bev=.07)
    extr([(1.75,.10),(2.6,.16),(3.9,.11),(3.95,.17),(2.6,.245),(1.72,.20)],.22,mat((.85,.83,.78),.55,bump=.1),bev=.03)
    for i in range(6):cutie((.05,.24,.05),mat((.62,.60,.56),.6),(2.0+i*.34,0,.235-.012*abs(i-2)),bev=.02)
    rg=np.random.default_rng(1);A=mat((.90,.92,.93),.45,sss=.3);B=mat((.05,.42,.62),.45,sss=.3)
    for i in range(11):
        for j in range(4):
            for k in range(9):
                an=k*2.4;q=.030*math.sqrt(k/8);x=-.90+i*.085+q*math.cos(an);y=-.115+j*.077+q*math.sin(an);h=.44+(.07 if i in(0,1,9,10) else 0)+rg.normal(0,.006);tub([(x,y,.0),(x+rg.normal(0,.004),y,h)],.0085,B if i%3==1 else A,6)
def bomboana():
    def fn(V,a,P):
        t=V[...,2];c,s_=np.cos(t*.9),np.sin(t*.9);x,y=V[...,0].copy(),V[...,1].copy();V[...,0]=x*c-y*s_;V[...,1]=x*s_+y*c;return V
    R=mat((.62,.02,.05),.12,coat=1);A_=mat((.90,.87,.82),.12,coat=1);k=180;P=smooth([(.02,-1.05),(.30,-1.0),(.66,-.75),(.82,-.35),(.86,0),(.82,.35),(.66,.75),(.30,1.0),(.02,1.05)],12);a=np.arange(k)/k*2*np.pi;V=np.stack([P[:,0,None]*np.cos(a),P[:,0,None]*np.sin(a),np.repeat(P[:,1,None],k,1)],-1);V=fn(V,a,P)
    i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);o=obj(V.reshape(-1,3),F,R,rot=(0,math.pi/2,0));o.data.materials.append(A_)
    for q_,p in enumerate(o.data.polygons):p.material_index=((q_%k)//15)%2
    C=mat((.80,.10,.14),.15,0,.35,coat=1)
    for sd in(-1,1):
        n,m=30,120;V=[]
        for i in range(n):
            u=i/(n-1)
            for j in range(m):
                b=j/m*2*math.pi;r=.13+.62*u**.85;V.append((sd*(1.0+.85*u+.09*u*math.cos(b*11+i*.05)),r*math.cos(b)*.55+.07*u*math.cos(b*13),r*math.sin(b)))
        o=obj(V,[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(n-1) for j in range(m)],C);o.modifiers.new('s','SOLIDIFY').thickness=.015;strung([(.15,-.05),(.18,0),(.15,.05)],mat((.80,.62,.2),.3,.6),loc=(sd*1.02,0,0),rot=(0,math.pi/2,0))
T.update(pana=(pana,0,0),gheata=(gheata,28,16),toba=(toba,0,16),bat_toba=(bat_toba,0,0),periuta=(periuta,0,8),bomboana=(bomboana,0,8))
def planeta(f,emi=0,tilt=3):
    m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];im=nt.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/p/'+f+'.webp');nt.links.new(im.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;b.inputs['Specular IOR Level'].default_value=.1
    if emi:nt.links.new(im.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emi
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=1,rotation=(0,math.radians(tilt),math.radians(200)));o=bpy.context.object;o.data.materials.append(m);[setattr(q,'use_smooth',True) for q in o.data.polygons]
def furnica():
    C=mat((.16,.035,.012),.28,c2=(.24,.06,.02),sc=5,bump=.10,coat=.45,sss=.08);G=mat((.07,.018,.010),.25,c2=(.12,.03,.014),sc=4,bump=.08,coat=.5);O=mat((.004,.004,.004),.12,coat=1);rg=np.random.default_rng(3)
    # cap, torace (3 segmente), petiol, gaster cu inele
    bila(1,C,(1.60,0,.98),(.44,.43,.40),k=.02,rot=(0,.35,0));bila(1,C,(.78,0,.98),(.42,.27,.30),k=.03);bila(1,C,(.38,0,.90),(.36,.24,.24),k=.03);bila(1,C,(.02,0,.80),(.30,.20,.22),k=.03);bila(1,C,(-.34,0,.72),(.10,.12,.20));tub([(-.2,0,.72),(-.34,0,.68),(-.56,0,.74)],[.09,.06,.10],C,14);tub([(1.1,0,1.0),(1.25,0,1.0)],[.13,.12],C,14)
    def fn(V,a,P):
        return V
    n=90;P=[(0.001,0)]+[(.62*math.sin(math.pi*min(1,u)**.85)**.72*(1-.025*(abs(((u*5.2)%1)-.0)<.05)),u*1.75) for u in np.linspace(.02,.98,n)]+[(.001,1.77)];strung(P,G,s=False,loc=(-.50,0,.72),rot=(0,-math.pi/2+.10,0))
    for i in range(420):
        u=rg.uniform(.08,.95);a=rg.uniform(0,2*math.pi);r=.62*math.sin(math.pi*u**.85)**.72;x=-.50-u*1.75*math.cos(.1);z=.72+u*1.75*math.sin(.1)*1;p_=np.array([x,r*math.cos(a),z+r*math.sin(a)]);d=np.array([-.5,math.cos(a),math.sin(a)]);tub([p_,p_+d*.05,p_+d*.085],[.005,.004,.001],mat((.45,.25,.10),.4) if i==0 else bpy.data.materials[-1],4,cap=False)
    for sd in(-1,1):
        bila(.085,O,(1.72,sd*.37,1.10),(1,.55,1.15))
        tub([(1.86,sd*.20,.82),(2.08,sd*.26,.74),(2.20,sd*.14,.70),(2.22,sd*.02,.69)],[.09,.075,.05,.018],C,12)
        for k in range(4):tub([(2.12+.03*k,sd*(.20-.045*k),.715),(2.155+.03*k,sd*(.14-.045*k),.70)],[.018,.004],G,6)
        # antena cu cot: scapul lung, apoi 11 articole
        e=(2.02,sd*.62,1.62);tub([(1.86,sd*.15,1.12),(1.92,sd*.38,1.36),e],[.032,.03,.036],C,10);q=np.array(e)
        for k in range(11):
            d=np.array([.135,sd*.02,-.030-.012*k]);tub([q,q+d*.5,q+d*.93],[.026,.036+.001*k,.028],C,8);q=q+d
        for j,(x0,hx,kx,fx,kz) in enumerate(((.82,1.05,1.55,1.95,1.30),(.38,.42,.35,.32,1.36),(.05,-.15,-.85,-1.42,1.42))):
            y0=.18;A_=(x0,sd*y0,.78);B=(hx,sd*.42,.66);K=(kx,sd*.95,kz);T_=(kx+(fx-kx)*.72,sd*1.45,.42);F_=(fx,sd*1.72,.02)
            tub([A_,((A_[0]+B[0])/2,sd*.32,.68),B],[.10,.085,.06],C,12);m_=np.array([(B[0]+K[0])/2,sd*.70,(B[2]+K[2])/2+.06]);tub([B,m_,K],[.055,.085,.048],C,12);tub([K,(np.array(K)+T_)/2+[0,0,.03],T_],[.046,.055,.038],C,10)
            q=np.array(T_)
            for k in range(5):
                e_=np.array(T_)+(np.array(F_)-T_)*((k+1)/5);tub([q,e_],[.030-.003*k,.026-.003*k],C,7);q=e_
            for z_ in(-1,1):tub([F_,(F_[0]+.05*np.sign(fx-kx+.01),F_[1]+z_*.03,.0),(F_[0]+.09*np.sign(fx-kx+.01),F_[1]+z_*.045,.03)],[.012,.009,.002],G,5)
def eiffel():
    M=mat((.155,.085,.045),.55,.35,c2=(.19,.11,.06),sc=3);H=33.0;w=lambda z:6.25*math.exp(-z/8.6)+.42*(1-z/H)+.10;lw=lambda z:max(.0,(2.6*math.exp(-z/10.5)) if z<11.5 else 99)
    L=[]
    def bar(a,b,r):L.append((np.array(a,float),np.array(b,float),r))
    def fata(c00,c10,c01,c11,r,n=1):   # panou cu zabrele in X
        bar(c00,c11,r);bar(c10,c01,r);bar(c00,c10,r)
    zs=list(np.linspace(0,5.4,7))+list(np.linspace(6.0,11.2,7))
    for sx in(-1,1):
        for sy in(-1,1):
            def col(z):
                W=w(z);I=max(W-lw(z),.12*W);return [np.array([sx*a,sy*b,z]) for a,b in((W,W),(I,W),(I,I),(W,I))]
            for i in range(len(zs)-1):
                a=col(zs[i]);b=col(zs[i+1]);
                for k in range(4):
                    bar(a[k],b[k],.11-.03*(zs[i]/12));m0=(a[k]+b[k])/2;m1=(a[(k+1)%4]+b[(k+1)%4])/2;fata(a[k],a[(k+1)%4],m0,m1,.040);fata(m0,m1,b[k],b[(k+1)%4],.040)
    z=11.6
    while z<28.6:
        W=w(z);dz=max(.34,W*.62);z2=min(z+dz,28.7);W2=w(z2);c=[(W,W),(-W,W),(-W,-W),(W,-W)];c2=[(W2,W2),(-W2,W2),(-W2,-W2),(W2,-W2)]
        for k in range(4):
            a=(*c[k],z);b=(*c2[k],z2);a1=(*c[(k+1)%4],z);b1=(*c2[(k+1)%4],z2);bar(a,b,.075-.0012*z);fata(a,a1,b,b1,.032-.0005*z)
            mA=(np.array(a)+a1)/2;mB=(np.array(b)+b1)/2;bar(mA,mB,.03)
        z=z2
    # arcele de la baza
    for ax in(0,1):
        for s_ in(-1,1):
            y=s_*(w(3)*.99);pr=None
            for dd in(0,.45):
                pr=None
                for i in range(41):
                    t=math.pi*i/40;p=[math.cos(t)*(3.65+dd),y,.9+math.sin(t)*(3.75+dd)];p[1]=s_*w(p[2])*.995
                    if ax:p=[p[1],p[0],p[2]]
                    if pr is not None:bar(pr,p,.05)
                    pr=p
            for i in range(41):
                t=math.pi*i/40;q=[[math.cos(t)*(3.65+d),0,.9+math.sin(t)*(3.75+d)] for d in(0,.45)]
                for u in q:u[1]=s_*w(u[2])*.995
                if ax:q=[[u[1],u[0],u[2]] for u in q]
                bar(q[0],q[1],.028)
    V=[];F=[]
    for a,b,r in L:
        d=b-a;l=np.linalg.norm(d)
        if l<1e-6:continue
        d/=l;u=np.cross(d,[.3,.2,.93]);u/=np.linalg.norm(u);v=np.cross(d,u);k=len(V)
        for p in(a,b):V+=[p+r*(x*u+y*v) for x,y in((1,1),(-1,1),(-1,-1),(1,-1))]
        F+=[[k+i,k+(i+1)%4,k+4+(i+1)%4,k+4+i] for i in range(4)]
    obj(V,F,M,sm=False)
    for z,h,e in((5.6,.62,.55),(11.3,.48,.35)):
        W=w(z)+e;cutie((2*W,2*W,.14),M,(0,0,z),bev=.02);cutie((2*W-.3,2*W-.3,h*.55),M,(0,0,z+h*.35),bev=.02);cutie((2*W+.1,2*W+.1,.07),M,(0,0,z+h*.72),bev=.01)
        for i in range(int(W*9)):
            u=-W+2*W*i/int(W*9-1)
            for s_ in(-1,1):cutie((.025,.025,.34),M,(u,s_*(W+.03),z-.20),bev=0);cutie((.025,.025,.34),M,(s_*(W+.03),u,z-.20),bev=0)
    for z,a_,h in((28.9,1.25,.45),(29.4,.95,.5),(29.9,.6,.5)):cutie((a_,a_,h),M,(0,0,z),bev=.05)
    bila(.34,M,(0,0,30.25));tub([(0,0,30.3),(0,0,31.6),(0,0,33)],[.11,.07,.03],M,8)
    for sx in(-1,1):
        for sy in(-1,1):cutie((2.9,2.9,.5),mat((.42,.37,.30),.85,c2=(.50,.45,.37),sc=3,bump=.3),(sx*(w(0)-1.3),sy*(w(0)-1.3),-.1),bev=.05)
T.update(jupiter=(lambda:planeta('jupiter'),0,0),sun=(lambda:planeta('sun',1.6),0,0),furnica=(furnica,32,16),eiffel=(eiffel,24,2))
for _n in('mercury','venus','mars','saturn','uranus','neptune'):T[_n]=((lambda q:lambda:planeta(q))(_n),0,0)
VERDE=lambda c=(.055,.19,.03),c2=(.10,.29,.05),sc=5:mat(c,.42,c2=c2,sc=sc,bump=.12,sss=.12,sssr=(.3,.8,.2),coat=.12)
def foaie_(L,w,m,loc=(0,0,0),rot=(0,0,0),ond=.05,lob=0,cup=.25,jos=.12,mn=None):   # limb de frunza cu nervuri in relief, baza in origine, spre +X, fata spre -Y
    n,k=120,49;V=[]
    for i in range(n):
        u=i/(n-1);W=w*(math.sin(math.pi*u**.72)**.85)*(1+lob*(abs(math.sin(u*math.pi*5.5))-.55))
        for j in range(k):
            v=-1+2*j/(k-1);a=abs(v);ph=(u*9-a*2.4)%1;ner=.030*math.exp(-((ph-.5)/.10)**2)*(1-a)**.3+.055*math.exp(-(a/.05)**2);V.append((L*u+.10*W*a,-(cup*W*a**1.4)-ond*L*.12*math.sin(u*16+v*2)*a+ner*w*1.1,W*v-jos*L*u*u))
    F=[[i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j] for i in range(n-1) for j in range(k-1)];o=obj(V,F,m,loc,rot);d=o.modifiers.new('s','SOLIDIFY');d.thickness=.006*L;tub([(-.02*L,0,0),(.5*L,.01,-jos*L*.25),(.96*L,0,-jos*L*.92)],[.028*w*2,.018*w*2,.004],mn or VERDE((.16,.33,.08),(.20,.38,.10)),8).matrix_world=o.matrix_basis;return o
def frunza_t():   # frunza de rosie: compusa, cu foliole crestate
    M=VERDE();P=VERDE((.13,.28,.06),(.17,.34,.08));ax=lambda u:(3.2*u,0,.35*math.sin(u*2.2)-.25*u*u);tub([ax(u) for u in np.linspace(0,1,12)],[.07,.055,.03],P,12)
    for u,L in((.28,.72),(.50,1.0),(.74,.95)):
        for sd in(-1,1):
            x=ax(u+(.03 if sd>0 else 0));foaie_(L,L*.30,M,x,(0,-sd*math.radians(58 if sd>0 else 62),0),lob=.32,jos=.10*sd,mn=P)
    for u in(.17,.39,.62):
        for sd in(-1,1):foaie_(.28,.10,M,ax(u),(0,-sd*1.15,0),lob=.2,mn=P)
    foaie_(1.25,.44,M,ax(1),(0,.12,0),lob=.34,mn=P)
def floare_t():
    Y=mat((.88,.50,.0),.5,c2=(.92,.60,.01),sc=3,sss=.15,sssr=(1,.6,.1),bump=.05);C=mat((.88,.45,.03),.4,c2=(.92,.58,.06),sc=8,sss=.3);G=VERDE((.09,.24,.05),(.14,.32,.08))
    def pt(L,w,m,a,r0,up):
        n,k=40,15;V=[]
        for i in range(n):
            u=i/(n-1);W=w*math.sin(math.pi*min(1,u*.92+.08)**.62)**.9;rr=r0+L*math.sin(u*1.55)/1.05;y=-.15+up*(u-1.5*u*u)*-1
            for j in range(k):
                v=-1+2*j/(k-1);V.append(tuple(Vector((rr,y-.12*W*v*v+.02*math.exp(-(v/.12)**2),W*v))))
        o=obj(V,[[i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j] for i in range(n-1) for j in range(k-1)],m,(0,0,0),(0,a,0));o.modifiers.new('s','SOLIDIFY').thickness=.012
    for i in range(6):pt(1.05,.20,Y,i*math.pi/3+.2,.12,.42)
    for i in range(6):pt(.80,.10,G,i*math.pi/3+.72,.1,.05)
    strung([(.001,0),(.20,.0),(.235,.14),(.20,.42),(.12,.66),(.05,.76),(.001,.77)],C,rot=(math.pi/2,0,0),loc=(0,-.1,0),fn=lambda V,a,P:V*np.stack([1+.07*np.cos(6*a),1+.07*np.cos(6*a),np.ones_like(a)],-1)[None]);tub([(0,-.8,0),(0,-.98,.0)],[.02,.03],G,8)
def rosie_s():   # rosie taiata, privita din fata: pulpa, loje cu gel, seminte
    R=mat((.62,.035,.015),.2,coat=.8,sss=.2);P=mat((.80,.16,.08),.35,c2=(.86,.26,.15),sc=4,sss=.5,coat=.35,bump=.05);G_=mat((.72,.18,.03),.08,c2=(.70,.30,.05),sc=3,sss=.4,coat=1);S_=mat((.86,.68,.36),.4,sss=.3,coat=.3)
    strung([(1.0,.1),(1.05,.3),(1.05,.50),(1.02,.56),(.96,.57)],R,rot=(math.pi/2,0,0));bila(1.0,R,(0,.05,0),(1,.55,1),sub=6);strung([(.001,0),(.97,0)],P,s=False,rot=(math.pi/2,0,0),loc=(0,-.52,0));cu=bila(.985,P,(0,.05,0),(1,.60,1),sub=6)
    rg=np.random.default_rng(6)
    for i in range(4):
        a=i*math.pi/2+.5;c,s_=math.cos(a),math.sin(a);o=bila(.30,G_,(.54*c,-.50,.54*s_),(1.02,.30,1.12),sub=5,rot=(0,-a,0))
        for k in range(9):
            r=.24*rg.random()**.5;b=rg.uniform(0,6.28);bila(.045,S_,(.54*c+r*math.cos(b),-.585,.54*s_+r*math.sin(b)),(1.3,.5,.85),sub=3,rot=(0,rg.uniform(0,3),0))
def samanta():
    M=mat((.50,.34,.16),.7,c2=(.62,.46,.25),sc=6,bump=.25,sss=.1);b=bila(1,M,(0,0,0),(1.25,.45,.95),k=.03,sub=6);rg=np.random.default_rng(2);P=mat((.72,.58,.36),.6)
    for i in range(500):
        a=rg.uniform(0,2*math.pi);e=math.acos(rg.uniform(-1,1));d=np.array([math.sin(e)*math.cos(a)*1.25,math.sin(e)*math.sin(a)*.45,math.cos(e)*.95]);tub([d*.98,d*1.05+rg.normal(0,.02,3)],[.007,.002],P,4,cap=False)
def floare_soare():
    Y=mat((.88,.40,.0),.5,c2=(.92,.52,.005),sc=3,sss=.35,sssr=(1,.7,.1),bump=.1);B=mat((.045,.022,.010),.8,bump=.3,sc=20);B2=mat((.22,.11,.02),.7);G=VERDE();T_=VERDE((.12,.25,.06),(.16,.32,.09),9);rg=np.random.default_rng(8)
    tub([(0,.28,0),(.03,.30,-1.6),(-.05,.25,-3.2),(0,.25,-4.9)],[.13,.12,.14,.17],T_,18)
    for ring,nr,L,y in((0,21,1.02,-.02),(1,21,.92,-.07)):
        for i in range(nr):
            a=(i+.5*ring)/nr*2*math.pi+rg.normal(0,.03);n,k=24,9;V=[];l=L*rg.uniform(.9,1.08);tw=rg.normal(0,.12)
            for p_ in range(n):
                u=p_/(n-1);W=.17*math.sin(math.pi*min(1,u*.93+.05)**.75)**.8
                for j in range(k):
                    v=-1+2*j/(k-1);V.append((.70+l*u,y-.28*math.sin(u*2)*u**.5+.16*u*u+.05*v*v-.012*math.cos(v*9)+tw*v*.1,W*v))
            obj(V,[[p_*k+j,p_*k+j+1,(p_+1)*k+j+1,(p_+1)*k+j] for p_ in range(n-1) for j in range(k-1)],Y,(0,0,0),(0,a,0)).modifiers.new('s','SOLIDIFY').thickness=.01
    bila(.78,B,(0,.02,0),(1,.22,1),sub=5)
    for i in range(520):
        r=.76*math.sqrt(i/520);a=i*2.39996;bila(.020+.012*(r>.5),B2 if r>.50 else B,(r*math.cos(a),-.165*math.sqrt(max(0,1-(r/.8)**2))-.01,r*math.sin(a)),(1,1.6,1),sub=2)
    for z,sd,L in((-1.5,1,1.5),(-2.1,-1,1.7),(-3.1,1,1.8),(-3.7,-1,1.7)):foaie_(L,L*.34,G,(0,.2,z),(0,-.55 if sd>0 else math.pi+.55,0),jos=.35*sd,lob=.05)
def gard():
    L=mat((.72,.70,.64),.75,c2=(.60,.57,.50),sc=5,bump=.25);
    for z in(.55,1.75):cutie((6.0,.07,.20),L,(0,.09,z),bev=.01)
    for i in range(10):
        x=-2.7+i*.6;h=2.30+.03*((i*7)%3);extr([(-.19,0),(.19,0),(.19,h-.2),(0,h+.05),(-.19,h-.2)],.06,L,(x,0,0),rot=(0,.008*((i*5)%3-1),0),bev=.012)
        for z in(.55,1.75):bila(.022,CROM(.5),(x,-.035,z),sub=2)
def omida():   # omida de fluture monarh, pe frunza de asclepias
    W_=mat((.82,.82,.74),.45,sss=.3);Y=mat((.80,.60,.03),.45,sss=.3);K=mat((.012,.012,.012),.35,coat=.3);n=520;k=40;V=[];X=np.linspace(0,5,n)
    seg=11;f=lambda x:x/5*seg
    for x in X:
        u=x/5;r=.40*(1-.25*(1-min(1,u/.12))**2)*(1-.35*max(0,(u-.86)/.14)**2);r*=1-.07*abs(math.cos(math.pi*f(x)))**6;r*=1.0;fold=.018*math.cos(2*math.pi*f(x)*3);z=.48+.10*math.sin(x*1.5)
        if u<.01 or u>.99:r*=.25
        for j in range(k):
            a=j/k*2*math.pi;V.append((x,(r+fold)*math.cos(a),z+(r+fold)*math.sin(a)*1.0))
    o=obj(V,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)],W_);o.data.materials.append(Y);o.data.materials.append(K)
    for q_,p in enumerate(o.data.polygons):
        x=X[q_//k];g=f(x)%1;p.material_index=2 if(g<.12 or .30<g<.44 or .62<g<.76 or g>.95) else 1 if(.44<=g<.62) else 0
    h=bila(.36,mat((.80,.74,.45),.3,coat=.4),(5.12,0,.62),(.8,.95,1),sub=5)
    for a in(-.75,-.25,.25,.75):tub([(5.05+.37*math.cos(z_)*.8,.34*math.sin(a)*math.cos(z_*.5),.62+.37*math.sin(z_)) for z_ in np.linspace(-.9,1.5,12)],.040,K,8)
    for sd in(-1,1):
        tub([(4.55,sd*.15,.90),(4.85,sd*.25,1.35),(5.25,sd*.32,1.62)],[.055,.035,.010],K,10);tub([(.55,sd*.12,.82),(.35,sd*.2,1.1),(.10,sd*.24,1.25)],[.045,.03,.010],K,10)
        for x in(4.1,4.42,4.74):tub([(x,sd*.25,.30),(x+.05,sd*.30,.12),(x+.14,sd*.26,.02)],[.06,.045,.012],K,8)
        for x in(1.55,2.0,2.45,2.9,.45):tub([(x,sd*.22,.25),(x,sd*.25,.02)],[.12,.13],K,12);
    G=VERDE((.07,.22,.04),(.12,.31,.07));o=foaie_(7.6,1.25,G,(-1.0,0,-.10),(math.radians(-90),0,0),cup=-.10,jos=0,ond=.02);o.scale=(1,1,1)
def crisalida():   # crisalida de monarh, verde jad cu puncte aurii
    J=mat((.20,.48,.24),.16,c2=(.30,.58,.32),sc=1.4,sss=.5,sssr=(.3,.9,.4),coat=1);AU=mat((.95,.66,.18),.15,1);K=mat((.02,.02,.02),.3);L=mat((.10,.055,.030),.85,c2=(.05,.03,.018),sc=7,bump=.7)
    P=[(.03,0),(.10,-.10),(.16,-.20),(.42,-.42),(.66,-.72),(.72,-.95),(.70,-1.05),(.68,-1.45),(.62,-1.95),(.48,-2.4),(.28,-2.68),(.001,-2.78)];strung(P,J,k=128,fn=lambda V,a,P:V*np.stack([1+.02*np.cos(a),.86+0*a,np.ones_like(a)],-1)[None]);R=lambda z:np.interp(-z,[-p[1] for p in P],[p[0] for p in P])
    z=-.97;tub([(1.015*.725*math.cos(a),.725*.86*1.02*math.sin(a),z) for a in np.linspace(0,2*math.pi,60)],.022,K,8);
    for i in range(46):a=i/46*2*math.pi;bila(.034,AU,(.735*math.cos(a),.735*.875*math.sin(a),z-.045),sub=3)
    for a,z in((-1.9,-1.62),(-1.25,-1.62),(-1.57,-2.05),(-2.1,-2.32),(-1.05,-2.32),(-1.57,-2.5),(-.7,-1.85),(-2.45,-1.85)):r=R(z);bila(.042,AU,(r*math.cos(a)*1.01,r*.87*math.sin(a),z),sub=3)
    for i in range(6):
        zz=-.34-.09*i;r=R(zz);tub([(r*math.cos(a)*1.0,r*.865*math.sin(a),zz) for a in np.linspace(0,2*math.pi,50)],.010,mat((.16,.40,.20),.3),6)
    tub([(0,0,.02),(.01,0,.18),(0,0,.30)],[.05,.035,.07],K,12);bila(.20,mat((.85,.84,.78),.9),(0,0,.36),(1.3,.9,.35),k=.2);tub([(-3.4,.1,.25),(-1.6,0,.50),(0,0,.52),(1.6,0,.66),(3.4,-.05,.95)],[.17,.15,.13,.12,.09],L,20);tub([(1.4,0,.65),(1.9,-.1,1.05),(2.3,-.12,1.35)],[.07,.05,.03],L,12);foaie_(1.5,.42,VERDE(),(2.25,-.12,1.32),(0,-.35,0),jos=.3);foaie_(1.3,.36,VERDE(),(-1.9,-.1,.45),(0,2.55,0),jos=-.25)
def ou_frunza():
    G=VERDE((.07,.22,.04),(.12,.31,.07),3);o=foaie_(5.2,1.35,G,(-2.6,0,0),(0,-.25,0),cup=.10,jos=.18,lob=.03);M=mat((.86,.84,.66),.35,sss=.5,sssr=(1,.95,.7),coat=.3);rg=np.random.default_rng(3)
    for x,z in((-.5,.28),(.02,.62),(.42,.20),(.9,.72)):strung([(.001,0),(.10,.02),(.155,.10),(.15,.22),(.09,.33),(.001,.37)],M,loc=(x,.02,z),rot=(math.pi/2+.25,0,0),fn=lambda V,a,P:V*np.stack([1+.035*np.cos(20*a),1+.035*np.cos(20*a),np.ones_like(a)],-1)[None],k=160)
def icre():
    J=mat((.80,.90,.92),.05,sss=.0,coat=1);J.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.20;K=mat((.012,.010,.008),.35,coat=.5);rg=np.random.default_rng(5);P=[]
    for _ in range(4000):
        p=rg.normal(0,1,3)*np.array([1.5,.5,.85])
        if (p[0]/2.3)**2+(p[1]/.8)**2+(p[2]/1.35)**2<1 and all(np.linalg.norm(p-q)>.50 for q in P):P.append(p)
    for p in P:bila(.31,J,p,sub=5);bila(.115,K,p+rg.normal(0,.02,3),(1.25,1,.9),sub=4,rot=(0,rg.uniform(0,3),0))
def capsula():   # modulul de comanda Apollo
    M=mat((.62,.63,.64),.32,.75,c2=(.72,.72,.72),sc=4,bump=.06);D=mat((.06,.055,.05),.8,c2=(.14,.10,.07),sc=6);strung([(.28,1.62),(.34,1.60),(.42,1.42),(1.72,.18),(1.78,.06),(1.72,-.02)],M,s=False,k=160);strung([(1.72,-.02),(1.55,-.14),(1.0,-.28),(.001,-.36)],D,k=128);strung([(.001,1.64),(.28,1.62)],M,s=False)
    for z in(.35,.75,1.15):r=.42+(1.42-z)*1.048;tub([(r*1.003*math.cos(a),r*1.003*math.sin(a),z) for a in np.linspace(0,6.283,90)],.008,D,6)
    def pl(a,z):r=.42+(1.42-z)*1.048;return(r*math.cos(a),r*math.sin(a),z),(0,math.radians(-43.7)+math.pi/2,0)
    G_=mat((.02,.04,.07),.05,coat=1)
    for a,z,w in((-1.57,.85,.24),(-2.35,.95,.17),(-.80,.95,.17)):
        r=.42+(1.42-z)*1.048;n=Vector((math.cos(a),math.sin(a),1/1.048)).normalized();q=n.to_track_quat('Z','Y').to_euler();p=Vector((r*math.cos(a),r*math.sin(a),z))
        for rr,mt,dz in((w*1.25,M,.0),(w,G_,.02)):strung([(.001,.03),(rr*.9,.03),(rr,.015),(rr,-.03)],mt,loc=p+n*dz,rot=q)
    for a in(-2.9,-.25):
        for d in(-.06,.06):z=.30;r=.42+(1.42-z)*1.048;strung([(.001,.0),(.05,0),(.06,.03),(.04,.03)],D,loc=(r*math.cos(a+d),r*math.sin(a+d),z),rot=(0,.8,a))
def parasute():
    O=mat((.80,.16,.02),.7,sss=.3);W_=mat((.86,.85,.82),.7,sss=.3);R=mat((.75,.74,.70),.8)
    for cx,cy,ro in((-1.75,.2,-.30),(1.75,.1,.30),(0,-.5,0)):
        g=24;sg=8;k=g*sg;P=smooth([(.10,1.02),(.55,.98),(1.05,.74),(1.40,.34),(1.50,-.02),(1.42,-.20)],8);a=np.arange(k)/k*2*np.pi;bl=1+.055*np.abs(np.sin(a*g/2))**.7;V=np.stack([P[:,0,None]*np.cos(a)*bl,P[:,0,None]*np.sin(a)*bl,np.repeat(P[:,1,None],k,1)+.03*np.abs(np.sin(a*g/2))*(P[:,0,None]/1.5)],-1).reshape(-1,3);i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4)
        o=obj(V,F,O,(cx,cy,4.2),(0,ro,0));o.data.materials.append(W_)
        for q_,p in enumerate(o.data.polygons):p.material_index=((q_%k)//sg)%2
        o.modifiers.new('s','SOLIDIFY').thickness=.012;bpy.context.view_layer.update()
        for i in range(g):
            b=i/g*2*math.pi;p=o.matrix_world@Vector((1.42*math.cos(b),1.42*math.sin(b),-.20));tub([p,(np.array(p)*.5+np.array((cx*.25,cy*.2,.0))*.5+[0,0,0]),(cx*.06,cy*.05,0)],.009,R,4,cap=False)
T.update(icre=(icre,0,0),capsula=(capsula,0,10),parasute=(parasute,0,-8))
def grinzi(L,M):
    V=[];F=[]
    for a,b,r in L:
        a=np.array(a,float);b=np.array(b,float);d=b-a;l=np.linalg.norm(d)
        if l<1e-6:continue
        d/=l;u=np.cross(d,[.3,.2,.93]);u/=np.linalg.norm(u);v=np.cross(d,u);k=len(V)
        for p in(a,b):V+=[p+r*(x*u+y*v) for x,y in((1,1),(-1,1),(-1,-1),(1,-1))]
        F+=[[k+i,k+(i+1)%4,k+4+(i+1)%4,k+4+i] for i in range(4)]+[[k,k+1,k+2,k+3],[k+4,k+5,k+6,k+7]]
    return obj(V,F,M,sm=False)
def zab(z0,z1,w0,w1,n,r,M1,M2=None):
    A_=[];B_=[]
    for i in range(n):
        a=i/n;b=(i+1)/n;wa=w0+(w1-w0)*a;wb=w0+(w1-w0)*b;za=z0+(z1-z0)*a;zb=z0+(z1-z0)*b;c=((1,1),(-1,1),(-1,-1),(1,-1));L=B_ if M2 and i%2 else A_
        for k in range(4):
            p=(c[k][0]*wa,c[k][1]*wa,za);q=(c[(k+1)%4][0]*wa,c[(k+1)%4][1]*wa,za);P=(c[k][0]*wb,c[k][1]*wb,zb);Q=(c[(k+1)%4][0]*wb,c[(k+1)%4][1]*wb,zb);L+=[(p,P,r*1.8),(p,Q,r),(q,P,r),(P,Q,r)]
    grinzi(A_,M1)
    if B_:grinzi(B_,M2)
ROSU=lambda:mat((.55,.045,.02),.45,.2,coat=.3);GRI=lambda c=(.30,.32,.35):mat(c,.5,.5)
def turn_l():   # turnul rampei de lansare
    R=ROSU();G_=GRI();H=13;zab(0,H*.98,.56,.50,13,.035,R)
    for i in range(1,14):z=i*.98;cutie((1.45,1.35,.06),G_,(0,0,z),bev=.01);tub([(-.70,-.66,z+.28),(.70,-.66,z+.28)],.012,G_,6);[tub([(x,-.66,z),(x,-.66,z+.28)],.010,G_,5) for x in np.linspace(-.7,.7,7)]
    cutie((.42,.42,12.6),mat((.34,.35,.37),.6),(0,.05,6.3),bev=.02);zab(12.75,14.1,.34,.20,2,.03,R);grinzi([((-2.3,0,13.3),(1.9,0,13.3),.045),((-2.3,0,13.62),(1.9,0,13.62),.03),((-2.3,0,13.3),(0,0,14.5),.022),((1.9,0,13.3),(0,0,14.5),.022)]+[((-2.3+.35*i,0,13.3),(-2.12+.35*i,0,13.62),.02) for i in range(12)]+[((-2.12+.35*i,0,13.62),(-1.95+.35*i,0,13.3),.02) for i in range(12)],R);cutie((.5,.4,.35),G_,(1.7,0,13.1),bev=.03);tub([(-2.15,0,13.3),(-2.15,0,12.3)],.014,G_,5);tub([(0,0,14),(0,0,16)],[.04,.012],G_,8)
def brat_l():
    G_=GRI((.42,.44,.47));L=[]
    for y in(-.2,.2):
        for z in(0,.36):L.append(((0,y,z),(4,y,z),.03))
        for i in range(8):L+=[((i*.5,y,0),(i*.5+.25,y,.36),.016),((i*.5+.25,y,.36),(i*.5+.5,y,0),.016)]
    grinzi(L,G_);cutie((4,.38,.03),G_,(2,0,.02),bev=0)
def hala():   # hala de asamblare a rachetelor
    A_=mat((.74,.75,.76),.7,c2=(.66,.67,.69),sc=1.5);D=mat((.16,.18,.21),.6);cutie((4.2,3.6,5),A_,(0,0,2.5),bev=.03);cutie((3.2,3.6,2.0),A_,(3.4,.2,1.0),bev=.03)
    for x in(-1.3,0,1.3):cutie((.72,.1,4.1),D,(x,-1.80,2.05),bev=.01);[cutie((.72,.04,.02),A_,(x,-1.86,z),bev=0) for z in np.linspace(.4,4,10)]
    for x in np.linspace(-2.05,2.05,18):cutie((.03,.03,4.9),A_,(x,-1.82,2.5),bev=0)
    cutie((4.3,3.7,.12),mat((.5,.51,.53),.7),(0,0,5.02),bev=.02)
def turn_t():   # antena de telefonie, rosu cu alb
    zab(0,10,.95,.20,10,.045,ROSU(),mat((.80,.80,.78),.45,.1));G_=GRI((.6,.62,.64));W_=mat((.80,.80,.79),.4)
    for z,n in((9.3,3),(8.0,3)):
        tub([(.62*math.cos(a),.62*math.sin(a),z) for a in np.linspace(0,6.283,40)],.03,G_,6)
        for i in range(n):
            for d in(-.22,.22):a=i*2.094-1.57+d;cutie((.17,.10,1.05),W_,(.72*math.cos(a),.72*math.sin(a),z+.15),(0,0,a+1.57),bev=.03)
            a=i*2.094-1.57;tub([(.25*math.cos(a),.25*math.sin(a),z),(.66*math.cos(a),.66*math.sin(a),z)],.025,G_,6)
    for x,z,r in((-.55,6.6,.30),(.62,5.9,.24)):strung([(.001,.10),(r*.6,.04),(r,-.10),(r*1.02,-.12),(r*.9,-.08)],W_,loc=(x,-.42,z),rot=(-math.pi/2,0,0))
    tub([(0,0,10),(0,0,11.4)],[.04,.015],G_,8);bila(.09,mat((.9,.05,.02),.3,emi=1.5),(0,0,10.15),sub=3);cutie((2.6,2.6,.25),mat((.45,.44,.42),.9,bump=.2),(0,0,-.1),bev=.03)
T.update(turn_l=(turn_l,24,2),brat_l=(brat_l,-10,10),hala=(hala,24,2),turn_t=(turn_t,18,2))
# ---------- frigider, aparat foto, oras, centru de date ----------
PX=lambda P,c=100.:[(x/c,-y/c) for x,y in P]
def gol(P,h,m,y=0):return extr(PX(P),h,m,(0,y,0))
def frig():
    em=mat((.50,.035,.025),.22,0,0,coat=.8);sp=mat((.80,.66,.34),.95,c2=(.92,.80,.50),sc=14,bump=1.0);li=mat((.80,.86,.88),.38,coat=.2);al=mat((.66,.69,.73),.34,.9,c2=(.76,.79,.82),sc=3,bump=.06);ng=mat((.03,.03,.035),.5);cr=mat((.75,.76,.78),.16,1)
    SH=[[250,50],[650,50],[650,470],[556,470],[556,560],[250,560],[250,534],[530,534],[530,444],[624,444],[624,76],[250,76]];FO=[[252,57],[643,57],[643,463],[549,463],[549,553],[252,553],[252,541],[537,541],[537,451],[631,451],[631,69],[252,69]];LI=[[250,71],[629,71],[629,449],[535,449],[535,539],[250,539],[250,534],[530,534],[530,444],[624,444],[624,76],[250,76]]
    gol(SH,3.0,em,1.5);gol(FO,.06,sp,-.02);gol(LI,2.9,li,1.44);IN=[[246,72],[628,72],[628,448],[534,448],[534,538],[246,538]];gol(IN,.06,li,2.6)
    for x in(262,520):cutie((.28,.5,.13),ng,(x/100+.13,.3,-5.66))
    cutie((1.86,.10,1.26),al,(5.28,2.3,-1.48),bev=.05)
    for i in range(7):cutie((1.74,.06,.02),mat((.86,.90,.94),.6),(5.28,2.24,-1.00-i*.16),bev=.008)
    for y in(2.355,3.315,4.335):
        gl=mat((.60,.80,.84),.06,0,.55,ior=1.3);cutie((3.58,2.2,.055),gl,(4.40,1.25,-y-.01),bev=.02);cutie((3.58,.06,.085),cr,(4.40,.10,-y),bev=.02)
        for x in(2.56,6.22):cutie((.07,2.2,.09),li,(x,1.25,-y-.03),bev=.01)
    cutie((.34,.5,.09),mat((1,.93,.75),.3,emi=2.2),(3.03,.9,-.81),bev=.03)
    for x in np.linspace(6.92,7.60,13):tub([(x,.72,-.82),(x,.72,-4.50)],.014,ng,6)
    for z in(1.24,2.6,4.12):cutie((.55,.05,.06),cr,(6.72,.60,-z),bev=.01);cutie((.84,.04,.05),ng,(7.26,.75,-z),bev=.01)
    l=bpy.data.lights.new('l','AREA');l.energy=30;l.size=2.2;l.color=(1,.96,.88);o=bpy.data.objects.new('l',l);o.location=(4.2,1.2,-.85);S_().collection.objects.link(o)
def S_():return bpy.context.scene
def usa_f():
    em=mat((.50,.035,.025),.22,coat=.8);cr=mat((.78,.79,.81),.14,1);cutie((1.5,.34,5.1),em,(0,0,0),bev=.10,seg=6);cutie((1.44,.30,.03),mat((.08,.01,.01),.6),(0,-.03,1.05),bev=.01)
    tub(smooth([(.52,-.15,.75),(.52,-.34,.70),(.52,-.36,.2),(.52,-.36,-.6),(.52,-.34,-1.10),(.52,-.15,-1.15)],8),.045,cr,14);cutie((.52,.03,.12),cr,(0,-.18,1.9),bev=.02)
    cutie((.74,.012,.90),mat((.86,.84,.78),.9),(-.22,-.176,-.15),bev=.002);cutie((.62,.012,.46),mat((.25,.55,.80),.9),(-.22,-.183,.05),bev=.002);cutie((.62,.012,.28),mat((.20,.48,.12),.9),(-.22,-.183,-.32),bev=.002);cutie((.26,.012,.22),mat((.75,.25,.12),.9),(-.28,-.19,-.14),bev=.002);obj([(-.45,-.197,-.03),(-.11,-.197,-.03),(-.28,-.197,.15)],[[0,1,2]],mat((.35,.10,.05),.9),sm=False);strung([(.001,0),(.085,0),(.085,.01),(.001,.01)],mat((.95,.75,.10),.9),k=30,loc=(-.02,-.19,.17),rot=(math.pi/2,0,0),s=False)
    for c,p in(((.02,.25,.6),(-.22,-.2,.28)),((.8,.5,.02),(-.05,-.2,-.57))):strung([(.001,0),(.055,0),(.055,.04),(.001,.045)],mat(c,.3),k=30,loc=p,rot=(math.pi/2,0,0),s=False)
def compresor():
    n=mat((.018,.02,.024),.32,.3,coat=.5,bump=.1,sc=30);cu=mat((.72,.30,.14),.25,1);strung([(.001,.52),(.20,.50),(.33,.38),(.365,.15),(.365,.02),(.40,.01),(.40,-.05),(.365,-.06),(.36,-.18),(.28,-.27),(.001,-.29)],n,k=72);cutie((.95,.6,.05),mat((.45,.46,.48),.4,.9),(0,0,-.36),bev=.015)
    for x in(-.28,.28):strung([(.001,.0),(.07,0),(.055,.05),(.075,.1),(.001,.1)],mat((.02,.02,.02),.8),k=24,loc=(x,-.12,-.36))
    for x in(.04,.28):tub([(x,-.05,.30),(x,-.05,.56)],.045,cu,14)
    cutie((.20,.12,.22),mat((.10,.10,.11),.5),(-.20,-.36,.12),bev=.02);cutie((.24,.02,.14),mat((.75,.75,.72),.5),(.10,-.36,.16),bev=.004)
def foto():
    pi=mat((.030,.028,.027),.75,c2=(.055,.052,.05),sc=55,bump=.9);ar=mat((.62,.63,.65),.26,1,c2=(.70,.71,.73),sc=5,bump=.05);ng=mat((.006,.006,.008),.9);se=mat((.30,.31,.33),.45,.8);r=mat((.55,.02,.02),.25,coat=.5)
    def rama(x0,x1,z0,z1,g,m,y,h):
        cutie((x1-x0,h,g),m,((x0+x1)/2,y,z1-g/2),bev=.012);cutie((x1-x0,h,g),m,((x0+x1)/2,y,z0+g/2),bev=.012);cutie((g*.5,h,z1-z0-2*g),m,(x0+g*.25,y,(z0+z1)/2),bev=.003);cutie((g*.5,h,z1-z0-2*g),m,(x1-g*.25,y,(z0+z1)/2),bev=.003)
    cutie((1.03,.02,1.0),ng,(0,.55,0));rama(-.515,.515,-.46,.46,.10,pi,.28,.56);cutie((1.05,.60,.115),ar,(0,.28,.515),bev=.03);cutie((1.05,.60,.09),ar,(0,.28,-.50),bev=.03)
    rama(-.47,.47,-.375,.375,.018,se,.02,.05)
    extr([(-.20,.56),(-.12,.72),(.12,.72),(.20,.56)],.5,ar,(-.05,.5,0),bev=.02);extr([(-.13,.575),(-.075,.69),(.075,.69),(.13,.575)],.03,mat((.45,.70,.80),.05,0,.6),(-.05,.235,0),bev=.004)
    strung([(.001,.0),(.065,0),(.065,.055),(.055,.065),(.001,.065)],ar,k=40,loc=(.34,.25,.57));strung([(.001,.0),(.036,0),(.036,.03),(.001,.034)],r,k=40,loc=(.34,.25,.63));strung([(.001,.0),(.075,0),(.075,.07),(.001,.075)],ar,k=24,loc=(-.38,.25,.57),s=False)
def oras_b():
    rg=np.random.default_rng(12);C=[(.42,.40,.37),(.55,.50,.42),(.30,.34,.38),(.48,.30,.22),(.62,.60,.56),(.22,.27,.32)];st=[mat((.03,.05,.07),.06,coat=1,c2=(.10,.15,.19),sc=.6),mat((.05,.07,.09),.08,coat=1,c2=(.16,.20,.24),sc=.9)];x=0
    M=[mat(c,.75,c2=tuple(min(1,a*1.2) for a in c),sc=1.5,bump=.1) for c in C]
    for rand in(1,0):
        x=-8.6
        while x<8.6:
            w=rg.uniform(.7,1.35);e=math.exp(-(x/5.2)**2);h=(rg.uniform(1.0,2.0)+2.3*e*rg.uniform(.4,1))*(1.15 if rand else .62);m=M[rg.integers(6)];y=rand*2.2+rg.uniform(0,.5);d=.9;ti=rg.integers(3);cutie((w,d,h),m if ti else st[0],(x+w/2,y,h/2),bev=.008)
            if ti==0:[cutie((w+.01,d+.01,.018),m,(x+w/2,y,z),bev=0) for z in np.arange(.12,h,.13)];[cutie((.015,d+.012,h),m,(x+a,y,h/2),bev=0) for a in np.linspace(0,w,int(w/.16))]
            else:
                nx=max(3,int(w/.17));V=[];F=[]
                for z in np.arange(.14,h-.10,.155):
                    for i in range(nx):
                        a=x+(i+.5)/nx*w;q=.036 if ti==1 else .058;k=len(V);V+=[(a-q,y-d/2-.004,z-.042),(a+q,y-d/2-.004,z-.042),(a+q,y-d/2-.004,z+.045),(a-q,y-d/2-.004,z+.045)];F.append([k,k+1,k+2,k+3])
                obj(V,F,st[1],sm=False)
            cutie((w*.35,.3,.12),m,(x+w*.4,y,h+.06),bev=.01)
            if h>3:tub([(x+w/2,y,h),(x+w/2,y,h+.6)],[.016,.005],M[2],6)
            x+=w+rg.uniform(.02,.16)
    for i in range(70):X=rg.uniform(-8.6,8.8);r=rg.uniform(.13,.24);bila(r,mat((.035,.10,.02),.9,c2=(.08,.18,.04),sc=9,bump=1),(X,-.75+rg.uniform(0,.25),r*.9),(1,1,1.1),k=.35,f=5,sd=i,sub=3)
def centru():   # cladirea cu peretele de sticla; 1 unitate = 100 px, x0 = 418
    w=mat((.60,.62,.64),.55,.2,c2=(.68,.70,.72),sc=2,bump=.05);d=mat((.10,.13,.17),.5);al=mat((.50,.52,.55),.4,.7);cutie((1.5,1.2,.22),w,(.75,.6,1.01),bev=.01);cutie((1.6,1.3,.07),d,(.75,.6,1.14),bev=.01);cutie((1.5,1.2,.10),w,(.75,.6,.05),bev=.01)
    for x in(.05,1.45):cutie((.10,1.2,.80),w,(x,.6,.50),bev=.003)
    cutie((1.4,.03,.9),mat((.055,.075,.11),.6),(.75,1.0,.55));cutie((1.4,1.0,.02),mat((.20,.22,.25),.3),(.75,.5,.11));cutie((1.2,.1,.03),mat((.75,.88,1),.3,emi=6),(.75,.45,.885),bev=.005)
    rk=mat((.014,.016,.02),.4,.4);un=mat((.07,.08,.095),.4,.7);gr=mat((.022,.025,.03),.7)
    for k in range(4):
        x=.12+.06+ .30*k+.13;cutie((.25,.5,.66),rk,(x,.50,.45),bev=.008)
        for j in range(9):cutie((.21,.03,.055),un,(x,.245,.175+j*.066),bev=.004);cutie((.10,.032,.032),gr,(x+.045,.243,.175+j*.066),bev=.002)
    for x in(.14+.13,.46+.13):
        cutie((.26,.4,.17),al,(x,.4,1.26),bev=.012);strung([(.001,0),(.07,0),(.07,.02),(.001,.02)],d,k=30,loc=(x,.19,1.26),rot=(math.pi/2,0,0),s=False);[cutie((.14,.012,.006),al,(x,.160,1.22+i*.02),bev=0) for i in range(5)]
    for x in(.13,.75,1.37):cutie((.018,.03,.78),al,(x,.02,.49),bev=.004)
    W_=mat((.80,.81,.82),.35);tub([(1.04,.4,1.16),(1.07,.4,1.33)],.022,al,12);a=.28;strung([(.001,-.085),(.10,-.065),(.17,-.025),(.215,.035),(.205,.038),(.16,-.01),(.09,-.05),(.001,-.07)],W_,k=60,loc=(1.10,.4,1.43),rot=(.35,a,0));e=np.array([1.10+.16*math.sin(a),.30,1.43+.16*math.cos(a)]);[tub([(1.10+q*.15,.34,1.45-q*.04),tuple(e)],.006,al,6) for q in(-1,1)];bila(.022,d,tuple(e),sub=3)
def dulap():
    v=mat((.20,.27,.25),.55,.2,bump=.1,sc=20);b=mat((.38,.37,.35),.9,bump=.3);n=mat((.03,.035,.035),.6);cutie((.50,.34,.06),b,(0,0,.03),bev=.01);cutie((.42,.28,.56),v,(0,0,.34),bev=.012);cutie((.47,.33,.035),v,(0,0,.635),bev=.012);cutie((.006,.29,.50),n,(0,-.002,.33),bev=0);cutie((.018,.03,.07),n,(.04,-.15,.36),bev=.004)
    for x in(-.105,.105):[cutie((.13,.012,.010),n,(x,-.142,.50+i*.020),bev=0) for i in range(4)]
    cutie((.07,.006,.06),mat((.85,.65,.05),.5),(-.10,-.143,.38),bev=.002)
T.update(frig=(frig,0,0),usa_f=(usa_f,0,0),compresor=(compresor,0,4),foto=(foto,0,0),oras_b=(oras_b,0,3),centru=(centru,0,0),dulap=(dulap,8,6))
def loft(ST,m,n=60,k=64,ex=2.5,yc=0):   # sectiuni (x, sus, jos, semilatime) unite neted
    from scipy.interpolate import PchipInterpolator as PI
    A_=np.array(ST,float);X=np.linspace(A_[0,0],A_[-1,0],n);f=[PI(A_[:,0],A_[:,i])(X) for i in(1,2,3)];t=np.arange(k)/k*2*np.pi;c,s_=np.cos(t),np.sin(t);se=lambda v:np.sign(v)*np.abs(v)**(2/ex);V=np.stack([np.repeat(X[:,None],k,1),yc+f[2][:,None]*se(c),(f[0]+f[1])[:,None]/2+(f[0]-f[1])[:,None]/2*se(s_)],-1).reshape(-1,3);i=np.arange(n-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4).tolist()+[list(range(k))[::-1],list(range((n-1)*k,n*k))];return obj(V,F,m)
def av_p():   # avion usor de scoala, aripa jos; botul spre -x, elicea la x=0
    al=mat((.74,.72,.66),.22,coat=.6);ro=mat((.55,.035,.02),.22,coat=.7);ng=mat((.02,.022,.025),.6);cr=mat((.72,.73,.75),.2,1);gl=mat((.50,.66,.72),.03,0,.88,ior=1.12);ga=mat((.03,.03,.03),.85)
    loft([(.13,.22,-.22,.20),(.30,.37,-.33,.33),(.7,.44,-.41,.40),(1.3,.46,-.44,.45),(1.9,.47,-.44,.47),(2.6,.47,-.42,.46),(3.2,.42,-.34,.38),(4.0,.30,-.19,.24),(4.7,.22,-.07,.12),(5.0,.18,-.02,.06)],al,90)
    loft([(1.50,.42,.38,.20),(1.72,.62,.30,.33),(2.02,.90,.30,.39),(2.35,.965,.30,.40),(2.75,.90,.30,.37),(3.10,.66,.30,.28),(3.34,.44,.30,.16)],gl,60)
    for x in(2.02,2.72):tub([(x,.375*math.sin(a),.44+(.455 if x<2.5 else .445)*math.cos(a)) for a in np.linspace(-1.5,1.5,30)],.022,al,8)
    loft([(.13,.06,-.10,.205),(.16,.05,-.09,.205)],ng,4)
    for z,x1 in((.02,4.85),):
        V=[];F=[];n=60
        from scipy.interpolate import PchipInterpolator as PI
        T_=np.array([(.30,.37,-.33,.33),(.7,.44,-.41,.40),(1.3,.46,-.44,.45),(1.9,.47,-.44,.47),(2.6,.47,-.42,.46),(3.2,.42,-.34,.38),(4.0,.30,-.19,.24),(4.7,.22,-.07,.12),(5.0,.18,-.02,.06)]);f=[PI(T_[:,0],T_[:,i]) for i in(1,2,3)]
        for i in range(n):
            x=.72+(x1-.72)*i/(n-1);a,b,w=[float(g(x)) for g in f];c=(a+b)/2;h=(a-b)/2;u=i/(n-1)
            for q in(-.20+.14*u,-.02+.05*u):s_=max(-1,min(1,q/h if h else 0));y=-(w*(1-abs(s_)**2.5)**(1/2.5))-.006;V.append((x,y,c+h*s_))
        for i in range(n-1):F.append([2*i,2*i+2,2*i+3,2*i+1])
        obj(V,F,ro)
    extr([(4.05,.24),(4.55,1.22),(4.98,1.24),(5.10,.06),(4.5,.10)],.075,ro,bev=.03)
    for s_ in(-1,1):
        loft([(4.45,.16,.13,.10),(4.6,.175,.115,.5),(4.95,.155,.135,.5)],al,20,40,2.2,s_*.5)
        V=[];F=[];n=28;m=14
        for j in range(m):
            v=j/(m-1);ch=1.55-.45*v;x0=1.42+.18*v;y=s_*(.40+3.6*v);zz=-.34+.28*v
            for i in range(n):a=i/n*2*math.pi;c=(1-math.cos(a))/2;t=.13*5*(.2969*c**.5-.126*c-.3516*c*c+.2843*c**3-.1036*c**4);V.append((x0+c*ch,y,zz+ch*(t if a<math.pi else -t*.6)))
        for j in range(m-1):
            for i in range(n):F.append([j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i])
        F.append([(m-1)*n+i for i in range(n)]);obj(V,F,ro if s_<0 else al)
    def roata(x,y,z0):
        tub([(x+(.06 if x<1 else -.1),y*.6,z0),(x,y,-.84)],.035,cr,12);strung([(.06,-.06),(.13,-.065),(.16,-.03),(.165,0),(.16,.03),(.13,.065),(.06,.06)],ga,k=40,loc=(x,y,-.84),rot=(math.pi/2,0,0));strung([(.001,-.05),(.085,-.05),(.085,.05),(.001,.05)],cr,k=30,loc=(x,y,-.84),rot=(math.pi/2,0,0),s=False)
    roata(.62,0,-.34);roata(1.95,-.75,-.30);roata(1.95,.75,-.30)
    pi=mat((.55,.30,.19),.5,sss=.1);bila(.105,pi,(2.10,-.14,.66),(1,.85,1.15));bila(.115,mat((.05,.025,.012),.7,bump=.5),(2.125,-.14,.69),(1,.9,1.1));bila(.17,mat((.04,.12,.22),.8),(2.16,-.14,.42),(1,1,1.1));tub([(2.11,-.14+.11*math.sin(a),.67+.13*math.cos(a)) for a in np.linspace(-1.5,1.5,20)],.014,ng,8);bila(.035,ng,(2.11,-.25,.66))
T.update(av_p=(av_p,0,2))
def bloc_p():   # motorul cu pistoane, sectiune: locasul, cilindrii cu aripioare, carterul
    dk=mat((.035,.045,.055),.7);al=mat((.50,.52,.54),.4,.9);st=mat((.70,.71,.73),.22,1);ye=mat((.75,.45,.05),.35,coat=.4);br=mat((.65,.38,.08),.3,1);W=mat((.75,.75,.72),.3)
    cutie((1.06,.04,.68),dk,(.53,.30,-.34),bev=.004);
    for a,b in(((0,.02,0),(1.06,.02,0)),((0,.02,-.68),(1.06,.02,-.68)),((0,.02,0),(0,.02,-.68)),((1.06,.02,0),(1.06,.02,-.68))):tub([a,b],.014,ye,10)
    for i in range(3):
        x=1.06*(.2+.3*i)
        for s_ in(-1,1):
            cutie((.022,.2,.29),st,(x+s_*.111,.16,-.175),bev=.004)
            for k in range(7):cutie((.055,.2,.014),al,(x+s_*.14,.16,-.06-.038*k),bev=.004)
        cutie((.245,.2,.03),al,(x,.16,-.022),bev=.004);cutie((.03,.03,.05),W,(x,.05,.0),bev=.004)if 0 else None
        cutie((.2,.02,.27),mat((.10,.115,.13),.5,.5),(x,.24,-.17),bev=.004)
    cutie((1.0,.2,.03),al,(.53,.2,-.655),bev=.004);
    for x in(.03,.37,.69,1.03):cutie((.05,.2,.30),al,(x,.2,-.50),bev=.004)
T.update(bloc_p=(bloc_p,0,1))
def spin_p():
    strung([(.001,.20),(.06,.17),(.13,.09),(.185,-.02),(.20,-.12),(.001,-.12)],mat((.72,.73,.75),.14,1),rot=(0,-math.pi/2,0))
T.update(spin_p=(spin_p,0,2))
def heli_c():   # elicopterul fara rotoare (rotoarele se invart in aplicatie)
    glb(MV+'heli-light.glb',0);o=[o for o in bpy.context.scene.objects if o.type=='MESH'][0];bm=bmesh.new();bm.from_mesh(o.data);bl={i for i,m in enumerate(o.data.materials) if m.name.startswith('blade')};de=[]
    vis=set()
    for v in bm.verts:
        if v in vis:continue
        st=[v];vis.add(v);g=[v]
        while st:
            a=st.pop()
            for e in a.link_edges:
                b=e.other_vert(a)
                if b not in vis:vis.add(b);st.append(b);g.append(b)
        P=np.array([o.matrix_world@q.co for q in g]);mt={f.material_index for q in g for f in q.link_faces}
        if mt&bl or P[:,2].min()>2.72 and abs(P[:,1]).max()<2.2:de+=g
    bmesh.ops.delete(bm,geom=de,context='VERTS');bm.to_mesh(o.data);bm.free()
    for m in o.data.materials:
        b=m.node_tree.nodes['Principled BSDF']
        if m.name.startswith('paint'):b.inputs['Base Color'].default_value=(.80,.17,.015,1);b.inputs['Coat Weight'].default_value=.6
        if m.name.startswith('glass'):b.inputs['Base Color'].default_value=(.02,.04,.055,1);b.inputs['Roughness'].default_value=.05
AXX=(0,math.pi/2,0)
def semi(f,a,b,m,r0=-1.5708,r1=1.5708,k=72,n=60,inv=0):   # suprafata de rotatie in jurul axei x, doar jumatatea din spate (y>0)
    X=np.linspace(a,b,n);R=np.array([f(x) for x in X]);t=np.linspace(r0,r1,k);V=np.stack([np.repeat(X[:,None]*10,k,1),R[:,None]*1.7*np.cos(t),R[:,None]*1.7*np.sin(t)],-1).reshape(-1,3);i=np.arange(n-1)[:,None]*k;j=np.arange(k-1)[None];F=np.stack([i+j,i+j+1,i+k+j+1,i+k+j],-1).reshape(-1,4);return obj(V,F,m)
def taiat(f0,f1,a,b,m,n=60):   # fata de sectiune dintre doua profile, sus si jos
    X=np.linspace(a,b,n)
    for s_ in(1,-1):
        V=[(x*10,-.004,s_*1.7*f0(x)) for x in X]+[(x*10,-.004,s_*1.7*f1(x)) for x in X];obj(V,[[i,i+1,n+i+1,n+i] for i in range(n-1)],m,sm=False)
def motor(fz=0):   # turboreactor cu dublu flux, taiat in lungime; fz = faza rotorului 0..1 (o paleta)
    L=lambda a,b,t:a+(b-a)*t
    Ro=lambda f:L(.94,1.02,f/.1) if f<.1 else L(1.02,.84,(f-.1)/.68);Rx=lambda f:Ro(f)+.02+.12*math.sin(math.pi*min(1,max(0,f/.80)))**.6
    Rc=lambda f:L(.56,.32,(f-.15)/.27) if f<.42 else .34+.02*math.sin((f-.42)/.14*math.pi) if f<.56 else L(.34,.42,(f-.56)/.17) if f<.73 else L(.42,.27,(f-.73)/.23);Rk=lambda f:Rc(f)+.035
    ALBN=mat((.72,.73,.74),.35,coat=.5);INT=mat((.42,.45,.49),.45,.6);SEC=mat((.62,.035,.02),.55);SEC2=mat((.70,.34,.02),.5);OT=mat((.55,.56,.58),.3,1);INC=mat((.36,.25,.17),.45,.85,c2=(.18,.14,.13),sc=2);AR=mat((.45,.47,.50),.28,1)
    semi(Ro,0,.78,INT,inv=1);taiat(Ro,Rx,0,.78,SEC);semi(Rk,.15,.96,INT);semi(Rc,.15,.5,INT);semi(Rc,.5,.96,INC);taiat(Rc,Rk,.15,.96,SEC2)
    semi(lambda f:Ro(0)+.035+.075*math.cos(math.asin(max(-1,min(1,f/.012-0)))),0,.0119,ALBN,n=12)
    strung([(.19,-.0),(.19,8.0)],AR,64,(1.1,0,0),AXX,s=False);strung([(.001,0),(.16,.18),(.27,.45),(.31,.72)],mat((.07,.075,.085),.3,.6,coat=.5),64,(.60,0,0),AXX);strung([(.24,0),(.19,.35),(.08,.72),(.001,.9)],INC,64,(8.95,0,0),AXX)
    def rand(x,r0,r1,n,co,tw,m,rot=1,d=.03):
        V=[];F=[]
        for i in range(n):
            a=(i+(fz if rot else .5))/n*2*math.pi
            if not rot and math.cos(a)<-.02:continue
            er=(0,math.cos(a),math.sin(a));et=(0,-math.sin(a),math.cos(a));k=len(V)
            for q in range(7):
                u=q/6;r=(r0+(r1-r0)*u)*1.7;an=tw[0]+(tw[1]-tw[0])*u;c=co*(1+.25*math.sin(u*3.14))
                for sg,w in((-1,0),(0,d),(1,0),(0,-d)):
                    dx=math.cos(an)*c*.5*sg+math.sin(an)*w;dt=math.sin(an)*c*.5*sg-math.cos(an)*w;V.append((x*10+dx,er[1]*r+et[1]*dt,er[2]*r+et[2]*dt))
            F+=[[k+q*4+j,k+q*4+(j+1)%4,k+q*4+4+(j+1)%4,k+q*4+4+j] for q in range(6) for j in range(4)]+[[k+24,k+25,k+26,k+27]]
        obj(V,F,m,sm=True)
    TI=mat((.50,.52,.56),.25,1);TI2=mat((.40,.45,.53),.28,1);CA=mat((.58,.36,.16),.32,1,c2=(.35,.22,.16),sc=3)
    rand(.115,.18,Ro(.115)-.015,22,.55,(.5,1.05),TI,d=.05);strung([(.19*1.7,-.16),(.19*1.7,.16)],AR,64,(1.15,0,0),AXX,s=False);rand(.20,.60,Ro(.2)-.005,26,.32,(.12,.05),INT,0,.03)
    for i in range(9):
        f=.165+i*.03;rand(f,.12,Rc(f)-.008,30,.15,(.5,.9),TI2,d=.012);strung([(.145*1.7,-.07),(.145*1.7,.07)],AR,48,(f*10,0,0),AXX,s=False)
        if i<8:rand(f+.015,.13,Rc(f+.015),34,.09,(.1,.1),INT,0,.01)
    for i in range(5):
        f=.585+i*.03;rand(f,.12,Rc(f)-.008,26,.19,(-.5,-.9),CA,d=.022);strung([(.16*1.7,-.08),(.16*1.7,.08)],INC,48,(f*10,0,0),AXX,s=False)
        if i<4:rand(f+.015,.13,Rc(f+.015),28,.10,(-.1,-.1),INC,0,.012)
    for s_ in(1,-1):   # camera de ardere inelara: captuseala cu orificii
        P=[(.433,.20),(.440,.27),(.465,.305),(.52,.30),(.552,.265)];Q=[(.433,.20),(.445,.165),(.47,.15),(.52,.155),(.552,.175)]
        for R_ in(P,Q):
            f=lambda x,R_=R_:float(np.interp(x,[p[0] for p in R_],[p[1] for p in R_]))
            if s_>0:semi(f,.433,.552,INC,n=40)
            tub([(x*10,-.01,s_*1.7*f(x)) for x in np.linspace(.433,.552,24)],.022,AR,8)
            for x in np.linspace(.455,.54,6):bila(.022,mat((.01,.01,.01),.8),(x*10,-.03,s_*1.7*f(x)),sub=2)
        tub([(4.18,-.02,s_*1.7*.235),(4.42,-.02,s_*1.7*.235)],.05,ALAMA(),10);tub([(4.25,0,s_*1.7*.235),(4.25,0,s_*1.7*.45)],.03,ALAMA(),8)
    for f in(.3,.6):cutie((.62,.3,1.5),mat((.30,.32,.35),.4,.7),(f*10,.4,1.7*1.12+.55),bev=.04)
for i_ in range(6):globals()['motor%d'%i_]=(lambda k:lambda:motor(k/6))(i_)
def disc_f():   # disc de frana ventilat, vazut din fata
    F_=mat((.46,.47,.49),.30,1,bump=.05,sc=30);G_=mat((.30,.31,.33),.45,.9);R=(math.pi/2,0,0);strung([(.56,.0),(.60,.10),(1.0,.10),(1.0,.05)],F_,160,rot=R,s=False);strung([(1.0,.03),(1.0,-.03)],G_,160,rot=R,s=False)
    N_=mat((.015,.015,.018),.7)
    for k in range(48):a=k/48*2*math.pi+ (k%3)*.02;r=(.68,.79,.90)[k%3];strung([(.001,.0),(.022,.0),(.024,-.004)],N_,16,(r*math.cos(a),-.102,r*math.sin(a)),R,s=False)
    B_=mat((.20,.21,.23),.4,.8);strung([(.001,.30),(.40,.30),(.44,.26),(.45,.05),(.58,.03)],B_,128,rot=R,s=False);strung([(.001,.40),(.12,.40),(.14,.37),(.15,.29)],CROM(.3),64,rot=R,s=False)
    for k in range(5):a=k/5*2*math.pi+.3;x,z=.29*math.cos(a),.29*math.sin(a);strung([(.001,.52),(.030,.51),(.036,.48),(.036,.29)],CROM(.2),24,(x,0,z),R,s=False);strung([(.062,.30),(.062,.35),(.001,.35)],CROM(.35),6,(x,0,z),R,s=False)
def etrier():   # etrierul cu pistoane, strans pe marginea discului
    C=mat((.62,.02,.012),.32,coat=.8);extr(smooth([(-.10,.62),(.30,.74),(.62,.60),(.76,.20),(.76,-.20),(.62,-.60),(.30,-.74),(-.10,-.62),(-.13,-.50),(.16,-.42),(.27,-.20),(.27,.20),(.16,.42),(-.13,.50)],6),.42,C,bev=.05)
    for z in(.34,-.34):strung([(.001,.26),(.13,.26),(.15,.23),(.15,.18)],mat((.50,.018,.01),.35,coat=.8),48,(.42,0,z),(math.pi/2,0,0),s=False)
    for z in(.60,-.60):strung([(.06,.24),(.06,.30),(.001,.30)],CROM(.3),6,(.42,0,z),(math.pi/2,0,0),s=False)
    tub([(.45,-.24,.02),(.56,-.30,.10),(.62,-.30,.22)],.03,CROM(.3),10)
def placuta():extr([(-.3,-.11),(.3,-.11),(.3,.03),(-.3,.03)],.3,mat((.10,.085,.075),.85,c2=(.18,.15,.13),sc=30,bump=.4),bev=.02);cutie((.66,.32,.06),mat((.32,.33,.35),.4,.9),(0,0,.06),bev=.02)
def pedala():
    extr(smooth([(-.06,0),(-.07,.5),(-.02,1.0),(.05,1.0),(.05,.5),(.06,0)],5),.10,mat((.30,.31,.33),.4,.9),bev=.02);cutie((.44,.36,.10),CAUC(),(0,0,1.04),bev=.04);[cutie((.05,.30,.03),CAUC((.05,.05,.055)),(x,0,1.10),bev=.012) for x in(-.15,-.05,.05,.15)];strung([(.001,.12),(.10,.12),(.11,.10),(.11,-.1)],CROM(.3),48,(0,0,0),(math.pi/2,0,0),s=False)
def pompa():   # pompa centrala: corp de aluminiu cu fereastra (pistonul se deseneaza in aplicatie) si rezervor
    A_=mat((.50,.51,.53),.42,.9,bump=.1,sc=6)
    for z in(.36,-.36):cutie((2.0,.44,.14),A_,(0,0,z),bev=.04)
    for x in(-.96,.96):cutie((.10,.5,.84),A_,(x,0,0),bev=.03)
    strung([(.10,0),(.10,.3)],ALAMA(),24,(1.0,0,0),AXX,s=False);strung([(.16,.05),(.16,.14)],ALAMA(),6,(1.0,0,0),AXX,s=False)
    cutie((1.0,.5,.62),mat((.80,.76,.62),.25,sss=.2),(.1,0,.80),bev=.09);strung([(.20,1.12),(.20,1.30),(.17,1.33),(.001,1.33)],CAUC(),48,(.1,0,0),s=False);cutie((.14,.2,.2),A_,(-.2,0,.45),bev=.02);cutie((.14,.2,.2),A_,(.4,0,.45),bev=.02)
def casca():   # casca de bicicleta, din profil (fata spre +x)
    C=mat((.85,.50,.012),.28,coat=1);N_=mat((.02,.02,.022),.8);E_=mat((.05,.05,.055),.9,bump=.3,sc=20)
    def f(s_,lo):
        V=[];n,k=150,300
        for i in range(n+1):
            p=i/n*(1.62+.0)
            for j in range(k):a=j/k*2*math.pi;r=math.sin(p);x=r*math.cos(a)*1.22;y=r*math.sin(a)*.84;z=math.cos(p)*.86;z+=.10*x*(z<.35)*(x>0)*(1-z/.35);V.append((x*s_,y*s_,z*s_))
        return obj(V,[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n) for j in range(k)],lo)
    f(.93,E_);o=f(1,C);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.05
    me=o.data;bm=bmesh.new();bm.from_mesh(me);de=[]
    for q in bm.faces:
        c=q.calc_center_median();x,y,z=c
        for xc,w,yy in((-.72,.20,(.0,.30,.58)),(-.20,.25,(.0,.28,.58)),(.36,.24,(.0,.28,.56)),(.80,.15,(.0,.28,.5))):
            for yv in yy:
                if ((x-xc)/w)**2+((abs(y)-yv)/.085)**2<1 and z>.16:de.append(q);break
            else:continue
            break
    bmesh.ops.delete(bm,geom=de,context='FACES');bm.to_mesh(me);bm.free()
    extr(smooth([(1.00,.16),(1.35,.11),(1.62,.02),(1.62,-.01),(1.35,.05),(1.00,.08)],4),1.1,mat((.03,.03,.033),.5),bev=.02)
def creion():
    G_=mat((.85,.42,.012),.3,coat=.6);a=math.pi/6;strung([(.15,-1.1),(.15,.95)],G_,6,(0,0,0),AXX,s=False);strung([(.15,0),(.045,.36)],mat((.80,.56,.32),.7),6,(.95,0,0),AXX,s=False);strung([(.045,0),(.004,.14)],mat((.03,.03,.035),.5),24,(1.31,0,0),AXX,s=False);strung([(.158,-.0),(.158,.22)],mat((.72,.73,.75),.25,1,c2=(.5,.5,.52),sc=30),48,(-1.3,0,0),AXX,s=False);strung([(.001,-.22),(.11,-.20),(.15,-.12),(.15,0)],mat((.80,.28,.30),.8),48,(-1.3,0,0),AXX)
def tableta():
    cutie((1.5,1.05,.07),mat((.05,.05,.055),.35,.6),(0,0,0),bev=.06);cutie((1.36,.92,.01),mat((.015,.05,.12),.05,coat=1),(0,0,.036),bev=.02);cutie((1.30,.86,.004),mat((.05,.22,.42),.3,emi=.5),(0,0,.043),bev=0)
    for i,(x,y,w,h,c) in enumerate(((-.38,.22,.44,.30,(.9,.9,.88)),(.20,.22,.56,.30,(.06,.42,.22)),(-.30,-.20,.60,.34,(.85,.45,.05)),(.36,-.20,.44,.34,(.9,.9,.88)))):cutie((w,h,.004),mat(c,.4,emi=.35),(x,y,.047),bev=0)
def carte():
    C=mat((.05,.10,.30),.55,c2=(.06,.12,.34),sc=6,bump=.1);P_=mat((.86,.82,.70),.9,wave='Z',c2=(.72,.67,.54),sc=12);cutie((1.16,.84,.17),P_,(.02,0,0),bev=.01)
    for z in(.10,-.10):cutie((1.24,.92,.03),C,(0,0,z),bev=.012)
    cutie((.05,.92,.22),C,(-.60,0,0),bev=.02);cutie((.70,.10,.004),mat((.85,.60,.20),.3,1),(.04,.24,.118),bev=0);cutie((.44,.05,.004),mat((.85,.60,.20),.3,1),(.04,.10,.118),bev=0);strung([(.001,.002),(.16,.002),(.16,0)],mat((.85,.60,.20),.3,1),64,(.04,-.18,.118),s=False)
def lingura():
    M=CROM(.16);V=[];F=[];n,k=30,24
    for i in range(n+1):
        u=i/n;x=-.95+1.25*u
        V+=[(x,y*(.07-.03*math.sin(u*3.14)),.05*math.sin(u*2.6)+.015*math.sqrt(max(0,1-y*y))*s_) for y,s_ in((-1,0),(0,1),(1,0),(0,-1))]
    F=[[i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j] for i in range(n) for j in range(4)];obj(V,F,M);o=bila(1,M,(.58,0,.0),(.32,.20,.09));bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.03],context='VERTS');bm.to_mesh(o.data);bm.free();so=o.modifiers.new('s','SOLIDIFY');so.thickness=.016
def lipie():
    rg=np.random.default_rng(3);fn=lambda V,a,P:V+np.stack([0*V[...,0],0*V[...,0],.035*np.sin(a*3+1)[None]*(P[:,0]**2)[:,None]+.02*np.sin(a*7)[None]*(P[:,0]**3)[:,None]],-1);strung([(.001,.03),(.5,.035),(.92,.03),(1,0),(.92,-.03),(.5,-.03),(.001,-.03)],mat((.80,.60,.34),.9,c2=(.62,.38,.16),sc=3.2,bump=.5),128,fn=fn)
    for i in range(34):
        a=rg.uniform(0,6.28);r=.9*math.sqrt(rg.uniform(0,1));bila(rg.uniform(.02,.07),mat((.36,.17,.06),.95),(r*math.cos(a),r*math.sin(a),.032+.035*math.sin(a*3+1)*r*r),(1,rg.uniform(.6,1),.10),k=.3,sd=i,sub=3)
def punga():   # punga de bautura cu pai si clema
    def f(u,v):w=.50*(1+.06*math.sin(v*5));e=.05+.95*(1-abs(2*u-1)**3)*(1-abs(2*v-1)**4);return((2*u-1)*w,e*.17*(1-.35*v),(v-.5)*1.5)
    n=30;V=[];F=[]
    for s_ in(1,-1):
        b=len(V);V+=[(x,y*s_,z) for i in range(n+1) for j in range(n+1) for x,y,z in[f(i/n,j/n)]];F+=[[b+i*(n+1)+j,b+i*(n+1)+j+1,b+(i+1)*(n+1)+j+1,b+(i+1)*(n+1)+j] for i in range(n) for j in range(n)]
    obj(V,F,mat((.72,.75,.78),.28,.75,bump=.25,sc=4));V=[];[V.append((lambda q:(q[0],-q[1]-.006,q[2]))(f(.5+.37*(2*i/n-1)*math.sqrt(1-.5*(2*j/n-1)**2),.44+.30*(2*j/n-1)*math.sqrt(1-.5*(2*i/n-1)**2)))) for i in range(n+1) for j in range(n+1)];obj(V,F[:n*n],mat((.86,.34,.02),.4))
    tub([(.02,0,.70),(.05,0,1.0),(.16,0,1.35)],.045,mat((.85,.86,.88),.3,sss=.2),16);cutie((.20,.14,.09),mat((.7,.03,.02),.4),(.06,0,1.0),(0,.1,0),bev=.02)
def picatura():bila(1,STICLA((.80,.93,1),.0),k=.03,f=.9,sub=6)
T.update({'motor%d'%i:(globals()['motor%d'%i],0,0) for i in range(6)},heli_c=(heli_c,90,0),heli_s=(heli_c,90,89.9),disc_f=(disc_f,0,0),etrier=(etrier,0,0),placuta=(placuta,8,10),pedala=(pedala,10,8),pompa=(pompa,0,6),casca=(casca,0,4),creion=(creion,0,14),tableta=(tableta,-14,52),carte=(carte,-18,48),lingura=(lingura,0,40),lipie=(lipie,0,62),punga=(punga,-12,8),picatura=(picatura,0,0))
def cabina():   # cabina de dormit de pe statie
    A_=mat((.60,.61,.60),.5,c2=(.52,.53,.52),sc=3);I=mat((.62,.58,.48),.85,bump=.15,sc=14,c2=(.54,.50,.41));N_=mat((.10,.12,.15),.6)
    for x in(-.58,.58):cutie((.10,.7,2.5),A_,(x,-.3,0),bev=.03)
    for z in(-1.25,1.25):cutie((1.26,.7,.10),A_,(0,-.3,z),bev=.03)
    cutie((1.1,.05,2.45),I,(0,.03,0),bev=.02);[tub([(x,0,-1.18),(x,-.035,-.6),(x,-.035,.6),(x,0,1.18)],.012,N_,6) for x in(-.30,.30)]
    cutie((.27,.02,.21),mat((.85,.84,.80),.5),(-.33,-.03,.95),bev=.005);cutie((.23,.012,.08),mat((.10,.25,.45),.5),(-.33,-.045,.99),bev=0);cutie((.23,.012,.09),mat((.09,.20,.05),.6),(-.33,-.045,.905),bev=0);bila(.018,mat((.9,.7,.2),.5),(-.27,-.05,1.0),(1,.2,1),sub=3)
    cutie((.26,.08,.10),N_,(.33,-.05,1.0),bev=.02);cutie((.22,.03,.06),mat((1,.86,.60),.3,emi=7),(.33,-.10,1.0),bev=.01)
    for z in(.42,-.55):
        for s_ in(1,-1):strung([(.03,0),(.045,.01),(.03,.02)],CROM(.3),24,(s_*.47,-.02,z),(math.pi/2,0,0),s=False)
def sac():   # sacul de dormit matlasat, cu gluga
    C=mat((.50,.07,.02),.62,c2=(.44,.055,.018),sc=5,bump=.25);D=mat((.055,.06,.07),.7);n,k=150,64;V=[];F=[]
    for i in range(n+1):
        u=i/n;z=.62-1.72*u;w=.345*(1-.20*u**2)*(min(1,(1-u)/.07)**.5 if u>.93 else 1)*(min(1,.62+u/.10*.38) if u<.10 else 1);q=abs(math.sin(u*9*math.pi))**.45
        for j in range(k):
            a=j/k*2*math.pi;r=1+.05*q;V.append((w*math.cos(a)*r,(.14+.055*q)*min(1,w/.2)*math.sin(a)-.05+.006*math.sin(a*9+u*40),z))
    F=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n) for j in range(k)];obj(V,F+[[n*k+j for j in range(k)]],C)
    strung([(.215,-.05),(.30,-.02),(.335,.05),(.30,.12),(.215,.12)],C,72,(0,-.02,.80),(math.pi/2,0,0),fn=lambda V,a,P:np.stack([V[...,0]*.95,V[...,1]*1.18*(1+.02*np.sin(a*14))[None],V[...,2]],-1));strung([(.001,-.01),(.23,-.01)],mat((.50,.44,.34),.9),48,(0,0,.80),(math.pi/2,0,0),s=False)
    tub([(.05,-.255,.56),(.05,-.262,.1),(.045,-.255,-.5),(.04,-.235,-.95)],.008,mat((.75,.72,.62),.4),8);cutie((.03,.02,.06),CROM(.2),(.05,-.27,.50),bev=.006)
    for z in(.30,-.55):
        w=.36 if z>0 else .33;tub([(w*1.0*math.cos(a),-.245*math.sin(a)-.03,z+.0) for a in np.linspace(-.15,math.pi+.15,26)],.017,D,8)
        for s_ in(1,-1):tub([(s_*w,-.05,z),(s_*.50,0,z+.05)],.014,D,8)
        cutie((.07,.03,.06),mat((.7,.35,.02),.4),(-.16,-.272 if z>0 else -.262,z),bev=.01)
def hublou():   # rama hubloului (gaura transparenta)
    A_=mat((.50,.52,.54),.32,.95);R=(math.pi/2,0,0);strung([(.80,.02),(.80,.10),(.86,.16),(1.0,.16),(1.06,.08),(1.06,0)],A_,160,rot=R,s=False);strung([(.79,.0),(.79,.05),(.82,.05),(.82,0)],CAUC(),128,rot=R,s=False)
    for i in range(16):a=i/16*2*math.pi+.2;strung([(.034,.155),(.034,.185),(.001,.19)],CROM(.25),6,(.93*math.cos(a),0,.93*math.sin(a)),R,s=False)
T.update(cabina=(cabina,0,0),sac=(sac,0,0),hublou=(hublou,0,0))
T.update(frunza_t=(frunza_t,0,0),floare_t=(floare_t,-18,16),rosie_s=(rosie_s,0,0),samanta=(samanta,10,12),floare_soare=(floare_soare,-10,4),gard=(gard,0,0),omida=(omida,-8,22),crisalida=(crisalida,0,0),ou_frunza=(ou_frunza,0,0))
T.update(burj=(burj,0,0),velier=(lambda:glb(MV+'boat-sail.glb',90),0,4),luna=(luna,0,0),casa_i=(lambda:casa(0,zapada=1),0,7),casa_m=(lambda:casa(1,mare=1),0,7),casa_m2=(lambda:casa(0,(.085,.10,.115),mare=1),0,7),casa=(casa,0,7),casa_n=(lambda:casa(1),0,7),casa2=(lambda:casa(0,(.085,.10,.115)),0,7),apollo=(apollo,0,0),modul_lunar=(modul_lunar,0,4),baterie_perete=(baterie_perete,0,6),monitor=(monitor,0,14),saturn5=(lambda:glb(MV+'rocket-saturnv.glb',20),0,0),iss=(lambda:glb(MV+'satellite-iss.glb',25),0,28),gps=(lambda:glb(MV+'satellite-gps.glb',90),35,18),heli=(lambda:glb(MV+'heli-light.glb',0),90,0),saguaro=(saguaro,0,4),piatra1=(lambda:piatra(1),0,8),piatra2=(lambda:piatra(4,sc=(1.1,.9,.95)),0,8),piatra3=(lambda:piatra(9,(.36,.24,.14),(.52,.37,.23)),0,8),ciuperca=(ciuperca,0,8),bacil=(bacil,0,10),bacil2=(bacil2,0,10),coci=(coci,0,10),virus=(virus,10,12),virus2=(virus2,10,14),vierme=(vierme,0,10),ou=(ou,0,5),neutro=(neutro,0,0),tromb=(tromb,0,0),anticorp=(anticorp,0,0),**{k:(v,0,0) for k,v in G.items() if k[:3]=='rbc'})
for n in NM:
    S=reset();f,az,el=T[n];f();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[]
    for o in S.objects:
        if o.type=='MESH' and not o.hide_render:e=o.evaluated_get(dg);V+=[o.matrix_world@v.co for v in e.data.vertices]
    V=np.array(V);lo,hi=V.min(0),V.max(0);ct=(lo+hi)/2;a,e=math.radians(az),math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)));q=d.to_track_quat('Z','Y');RM=np.array(q.to_matrix());U=(V-ct)@RM;l2,h2=U.min(0),U.max(0);w,h=(h2-l2)[:2]
    cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=q.to_euler();c.location=Vector(ct+RM@np.array([(l2[0]+h2[0])/2,(l2[1]+h2[1])/2,9]));cd.ortho_scale=max(w,h)*1.02
    r=S.render;r.resolution_x=int(W*w/max(w,h));r.resolution_y=int(W*h/max(w,h));z=np.ptp(V,0).max()
    wl=bpy.data.worlds.new('w');S.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.75,.80,.88,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.38
    for E,dr,s in((62,(-.9,.9,1.1),1.1),(18,(1.3,.2,.6),.7),(34,(.5,1.2,-1.0),.9)):
        L=bpy.data.lights.new('l','AREA');L.energy=E*z*z;L.size=s*z;o=bpy.data.objects.new('l',L);p=ct+RM@(np.array(dr)*z*1.5);o.location=p;o.rotation_euler=Vector(p-ct).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
    r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.film_transparent_glass=True;S.cycles.transmission_bounces=10;r.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.image_settings.color_mode='RGBA';r.filepath=f'out/{n}.png';bpy.ops.render.render(write_still=True);pp=(np.array([0,0,0.])-np.array(c.location))@RM;ku=max(r.resolution_x,r.resolution_y)/cd.ortho_scale;json.dump({'w':r.resolution_x,'h':r.resolution_y,'ox':r.resolution_x/2+pp[0]*ku,'oy':r.resolution_y/2-pp[1]*ku,'k':ku},open(f'out/{n}.json','w'));print('gata',n)
