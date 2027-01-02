# fac.py <latime> <mostre> nume... : obiecte modelate procedural (strung, bucati netede, materiale fizice) -> out/<nume>.png
import bpy,sys,math,json,bmesh,numpy as np
from mathutils import Vector,noise
W,SM,NM=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3:]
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
# unitati: 100 px de desen = 1; x spre dreapta, z in sus (z=-y/100); privire dinspre -Y
HR=(-1.78,1.0);HF=(1.68,1.0);BB=(-.14,.88);SC=(-.54,1.88);SAD=(-.60,2.08);HT=(1.14,2.22);HB=(1.26,1.80);BAR=(1.28,2.64);TR=.0095
pi=math.pi;R_=(pi/2,0,0)
ROSU=lambda:mat((.62,.035,.02),.28,coat=1);NEGRU=lambda:mat((.018,.018,.02),.45,bump=.05,sc=30);ALU=lambda r=.28:mat((.62,.63,.65),r,1);OTEL=lambda:mat((.36,.37,.39),.3,1)
def P(a,y=0):return(a[0],y,a[1])
def inel(r,g,m,y=0,c=(0,0),k=128,sy=1):
    a=np.linspace(0,2*pi,k,endpoint=False);b=np.linspace(0,2*pi,20,endpoint=False);V=[(c[0]+(r+g*math.cos(q))*math.cos(p),y+g*sy*math.sin(q),c[1]+(r+g*math.cos(q))*math.sin(p)) for p in a for q in b];F=[[i*20+j,i*20+(j+1)%20,((i+1)%k)*20+(j+1)%20,((i+1)%k)*20+j] for i in range(k) for j in range(20)];return obj(V,F,m)
def cil(r,h,m,c=(0,0),y=0,k=64,bev=.01):
    return strung([(.0001,-h/2),(r-bev,-h/2),(r,-h/2+bev),(r,h/2-bev),(r-bev,h/2),(.0001,h/2)],m,k,P(c,y),R_,s=False)
def cauciuc():   # anvelopa si janta (nu se invart vizibil, lumina ramane pe loc)
    inel(.935,.062,NEGRU(),sy=.9);C=NEGRU()
    for i in range(110):
        a=i/110*2*pi
        for s in(-1,1):cutie((.03,.05,.022),C,(math.cos(a)*.988,s*.03,math.sin(a)*.988),(0,-a,0),bev=.006,seg=1)
    inel(.845,.034,ALU(.25),sy=.9);inel(.872,.012,ALU(.2),y=-.028)
def spite():   # ce se invarte: spite, butuc, nipluri, valva, reflectorizant
    A=ALU(.2)
    for i in range(32):
        a=i/32*2*pi;s=1 if i%2 else -1;b=a+s*.62;y=-.10 if(i//2)%2 else .10;tub([(math.cos(b)*.085,y,math.sin(b)*.085),(math.cos(a)*.45+math.cos(b)*.02,y*.5,math.sin(a)*.45+math.sin(b)*.02),(math.cos(a)*.84,0,math.sin(a)*.84)],.0062,A,6);tub([(math.cos(a)*.80,0,math.sin(a)*.80),(math.cos(a)*.815,0,math.sin(a)*.815),(math.cos(a)*.83,0,math.sin(a)*.83)],.011,A,8)
    cil(.10,.02,ALU(),y=-.10);cil(.10,.02,ALU(),y=.10);cil(.045,.22,ALU());cil(.032,.30,OTEL())
    tub([(0,0,.72),(0,0,.77),(0,0,.83)],.012,NEGRU(),8);rf=mat((.95,.38,.02),.12,coat=1);cutie((.20,.035,.065),rf,(.52,-.06,0),(0,0,0),bev=.015)
def cadru():
    R,A,N=ROSU(),ALU(),NEGRU()
    def t(a,b,r,m=R,y=0,y2=None):return tub([P(a,y),((a[0]+b[0])/2,(y+(y if y2 is None else y2))/2,(a[1]+b[1])/2),P(b,y if y2 is None else y2)],r,m,24)
    for s in(-1,1):t(HR,(SC[0]+.01,SC[1]-.05),.034,y=.13*s,y2=.05*s);t(HR,BB,.040,y=.13*s,y2=.06*s);cutie((.11,.03,.11),A,P(HR,.13*s),bev=.02)
    t(BB,(SC[0]-.02,SC[1]+.06),.058);t((SC[0]+.01,SC[1]-.06),(HT[0],HT[1]-.08),.052);t(BB,(HB[0]-.02,HB[1]+.04),.066);t((HT[0]-.01,HT[1]+.04),HB,.072)
    for q in((HT[0]-.01,HT[1]+.04),HB):inel(.066,.014,A,c=q)if 0 else None
    d=np.array([HB[0]-HT[0],HB[1]-HT[1]]);an=math.atan2(d[0],-d[1])
    for q in((HT[0]-.012,HT[1]+.05),(HB[0],HB[1]-.005)):strung([(.0001,-.03),(.082,-.03),(.088,0),(.082,.03),(.0001,.03)],N,40,P(q),(0,-an,0),s=False)
    for s in(-1,1):tub([(HB[0]+.005,.055*s,HB[1]-.06),(HB[0]+.08,.10*s,HB[1]-.28),(HF[0]-.13,.12*s,HF[1]+.25),(HF[0],.12*s,HF[1])],[.042,.042,.036,.026],R,20)
    cutie((.13,.24,.07),R,(HB[0]+.01,0,HB[1]-.07),(0,-an,0),bev=.03);cil(.035,.34,OTEL(),c=HF);cil(.035,.36,OTEL(),c=HR)
    cil(.095,.16,A,c=BB);strung([(.0001,-.04),(.072,-.04),(.074,0),(.072,.04),(.0001,.04)],A,40,P((SC[0]-.02,SC[1]+.04)),(0,.34*0-.06,0),s=False)
    t((SC[0]-.02,SC[1]+.05),(SAD[0]+.0,SAD[1]+.0),.036,A)
    # saua
    M=mat((.045,.028,.02),.42,bump=.12,sc=14,coat=.25);n=40;V=[]
    for i in range(n+1):
        u=i/n;x=-.37+.76*u;w=.16-.125*(lambda q:q*q*(3-2*q))(min(1,max(0,(u-.16)/.5)));w*=min(1,(u/.07)**.5 if u<.07 else 1)*min(1,((1-u)/.04)**.5 if u>.96 else 1);w=max(w,.004);z=.095+.05*(1-min(1,u/.42))**2+.012*math.sin(u*pi)-.035*(max(0,u-.8)/.2)**2
        for j in range(24):
            a=j/24*2*pi;c,s=math.cos(a),math.sin(a);V.append((SAD[0]+x,w*(abs(c)**.8)*(1 if c>0 else -1),SAD[1]+z+(.045*s if s>0 else .06*s)*min(1,w/.04)))
    obj(V,[[i*24+j,i*24+(j+1)%24,(i+1)*24+(j+1)%24,(i+1)*24+j] for i in range(n) for j in range(24)]+[list(range(24)),list(range(n*24,n*24+24))],M)
    for s in(-1,1):tub([(SAD[0]-.27,.05*s,SAD[1]+.07),(SAD[0]-.1,.035*s,SAD[1]+.02),(SAD[0]+.1,.035*s,SAD[1]+.02),(SAD[0]+.30,.01*s,SAD[1]+.06)],.012,OTEL(),8)
    # pipa, ghidon, mansoane, frana, sonerie, far
    t((HT[0]-.02,HT[1]+.05),(HT[0]-.06,HT[1]+.30),.036,A);t((HT[0]-.06,HT[1]+.30),(BAR[0]-.02,BAR[1]-.01),.036,A);cil(.045,1.0,A,c=BAR);cil(.066,.30,NEGRU(),c=BAR,y=-.52,bev=.02)
    for z in range(5):inel(.066,.006,N,y=-.40-.05*z,c=BAR,k=48)
    tub([(BAR[0]+.03,-.40,BAR[1]-.04),(BAR[0]+.14,-.44,BAR[1]-.08),(BAR[0]+.20,-.5,BAR[1]-.20),(BAR[0]+.22,-.54,BAR[1]-.27)],[.02,.018,.015,.013],A,10)
    strung([(.0001,.085),(.05,.08),(.082,.045),(.09,0),(.086,-.01),(.0001,-.01)],CROM(.1),48,(BAR[0]-.155,-.25,BAR[1]+.05));cil(.02,.10,N,c=(BAR[0]-.10,BAR[1]+.02),y=-.25)
    tub([(BAR[0]+.05,-.42,BAR[1]-.06),(BAR[0]+.25,-.30,BAR[1]-.42),(HB[0]+.22,-.14,HB[1]-.02),(HB[0]+.09,-.12,HB[1]-.24)],.010,N,8)
    far=strung([(.0001,-.10),(.04,-.095),(.07,-.05),(.085,.02),(.088,.06),(.08,.065),(.0001,.05)],N,48,(HT[0]+.20,0,HT[1]+.08),(0,pi/2+.1,0));strung([(.0001,.052),(.078,.066)],mat((.95,.93,.85),.05,coat=1),32,(HT[0]+.20,0,HT[1]+.08),(0,pi/2+.1,0),s=False);t((HT[0]+.03,HT[1]),(HT[0]+.18,HT[1]+.08),.016,A)
    # frana pe janta fata/spate, stop rosu si antena cu stegulet
    for q,g in(((HB[0]+.02,HB[1]-.10),0),((SC[0]-.16,SC[1]-.18),0)):cutie((.05,.20,.035),OTEL(),P(q),(0,-.3,0),bev=.01)
    cil(.045,.04,mat((.7,.01,.01),.12,coat=1),c=(SC[0]-.11,SC[1]+.02),y=-.02);tub([(HR[0],.16,HR[1]),(HR[0]-.06,.16,HR[1]+.8),(HR[0]+.02,.16,HR[1]+1.70)],.011,mat((.85,.85,.82),.35),8)
    V=[];n=16
    for i in range(n+1):
        u=i/n
        for j in(0,1):V.append((HR[0]+.02-.44*u,.16+.03*math.sin(u*7),HR[1]+1.70-(.13*u if j==0 else .26-.13*u)+.008*math.sin(u*6)))
    obj(V,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(n)],mat((.95,.42,.02),.6))
def dinti(n,h,m,gol=0,br=0,y=0,c=(0,0)):
    r=n*TR;p=2*pi/n;ro,rt=r+.027,r-.022;Q=[]
    for k in range(n):
        for f,q in((-.36,rt),(-.24,rt+.008),(-.10,ro),(.10,ro),(.24,rt+.008),(.36,rt)):Q.append((math.cos((k+f)*p)*q,math.sin((k+f)*p)*q))
    o=extr(Q,h,m,P(c,y),bev=.004)
    cut=[]
    if gol:
        bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=gol,depth=1,location=P(c,y),rotation=R_);cut.append(bpy.context.object)
    for q in cut:
        b=o.modifiers.new('t','BOOLEAN');b.operation='DIFFERENCE';b.object=q;q.hide_render=True;q.hide_viewport=False
    return o
def foaie(n):
    r=n*TR;M=mat((.50,.51,.53),.3,1);dinti(n,.03,M,gol=r-.085);N=mat((.05,.05,.055),.35,.7)
    for i in range(5):a=.63+i*2*pi/5;c,s=math.cos(a),math.sin(a);w=.030;extr([(c*.04-s*w*1.5,s*.04+c*w*1.5),(c*(r-.06)-s*w,s*(r-.06)+c*w),(c*(r-.06)+s*w,s*(r-.06)-c*w),(c*.04+s*w*1.5,s*.04-c*w*1.5)],.035,N,(0,-.01,0),bev=.008);cil(.018,.06,CROM(),c=(c*(r-.075),s*(r-.075)),y=-.01,k=6,bev=.003)
    cil(.07,.06,N)
def pinion(n):
    r=n*TR;M=mat((.40,.41,.42),.34,1);dinti(n,.03,M,gol=.055)
    for i in range(6 if n>18 else 0):
        a=i*pi/3+.3;q=(r+.03)/2+.01;bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=(r-.09)*.30,depth=1,location=(math.cos(a)*q,0,math.sin(a)*q),rotation=R_);o=bpy.context.object;o.hide_render=True;b=bpy.data.objects[[x.name for x in bpy.data.objects if x.type=='MESH' and x.modifiers and any(k.type=='BEVEL' for k in x.modifiers)][0]].modifiers.new('u','BOOLEAN');b.object=o
def rotita():dinti(9,.05,NEGRU(),gol=.0);cil(.03,.09,ALU());inel(.05,.006,OTEL(),y=-.03,k=32)
def manivela():   # de la ax (0,0) spre +x, .5
    A=ALU(.2);V=[];n=30
    for i in range(n+1):
        u=i/n;x=-.07+.64*u;w=.060-.022*min(1,u*1.3);w*=min(1,(u/.10)**.5 if u<.1 else 1)*min(1,((1-u)/.10)**.5 if u>.9 else 1);w=max(w,.003)
        for j in range(16):a=j/16*2*pi;c,s=math.cos(a),math.sin(a);V.append((x,.03*math.copysign(abs(s)**.5,s),w*math.copysign(abs(c)**.7,c)))
    obj(V,[[i*16+j,i*16+(j+1)%16,(i+1)*16+(j+1)%16,(i+1)*16+j] for i in range(n) for j in range(16)],A);cil(.045,.08,NEGRU(),y=-.02);cil(.022,.1,CROM(),y=-.02,k=6,bev=.004);cil(.028,.09,OTEL(),c=(.5,0),y=-.01)
def pedala():
    N=NEGRU();cutie((.36,.20,.075),N,bev=.025);cutie((.25,.22,.03),mat((.09,.09,.095),.6),bev=.008);o=mat((.95,.38,.02),.12,coat=1)
    for s in(-1,1):cutie((.055,.02,.038),o,(.115*s,-.105,0),bev=.006)
    cil(.03,.24,ALU())
    for s in range(-4,5):
        for z in(-.04,.04):cutie((.012,.18,.014),ALU(),(.036*s,0,z),bev=.003,seg=2)
def brat():   # schimbatorul, de la (0,0) la (.0,-.5): forma se intinde
    N=mat((.06,.06,.065),.35,.6);extr([(-.05,.03),(-.035,-.47),(0,-.53),(.035,-.47),(.05,.03),(.0,.07)],.03,N,bev=.01);cil(.03,.05,CROM(),c=(0,0),y=-.01);cil(.025,.05,CROM(),c=(0,-.48),y=-.01)
T=dict(cauciuc=cauciuc,spite=spite,cadru=cadru,foaie34=lambda:foaie(34),foaie50=lambda:foaie(50),rotita=rotita,manivela=manivela,pedala=pedala,brat=brat,**{f'pin{n}':(lambda n=n:pinion(n)) for n in(32,26,21,17,13)})
PX=float(__import__('os').environ.get('PX','2.4'))
for n in NM:
    S=reset();T[n]();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[]
    for o in S.objects:
        if o.type=='MESH' and not o.hide_render:e=o.evaluated_get(dg);V+=[o.matrix_world@v.co for v in e.data.vertices]
    V=np.array(V);lo,hi=V.min(0)-.02,V.max(0)+.02;w,h=hi[0]-lo[0],hi[2]-lo[2];cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=(pi/2,0,0);c.location=((lo[0]+hi[0])/2,-20,(lo[2]+hi[2])/2);cd.ortho_scale=max(w,h);cd.clip_end=100
    r=S.render;k=100*PX;r.resolution_x=int(round(w*k));r.resolution_y=int(round(h*k))
    wl=bpy.data.worlds.new('w');S.world=wl;wl.use_nodes=True;nt=wl.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;cr=nt.nodes.new('ShaderNodeValToRGB');E=cr.color_ramp.elements;E[0].position=.40;E[0].color=(.10,.12,.06,1);E[1].position=.95;E[1].color=(.50,.66,.95,1);e=E.new(.53);e.color=(.95,.93,.88,1);nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.85
    l=bpy.data.lights.new('s','SUN');l.energy=3.6;l.angle=.06;l.color=(1,.95,.86);o=bpy.data.objects.new('s',l);o.rotation_euler=Vector((-4,-5,6)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
    r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;r.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=-.08;r.image_settings.color_mode='RGBA';r.filepath=f'out/bi_{n}.png';bpy.ops.render.render(write_still=True)
    json.dump({'x':round(float(lo[0])*100,1),'y':round(float(-hi[2])*100,1),'w':round(float(w)*100,1),'h':round(float(h)*100,1)},open(f'out/bi_{n}.json','w'));print('gata',n,r.resolution_x,r.resolution_y)
