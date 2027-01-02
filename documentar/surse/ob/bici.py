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

def loft(S,m,k=40,cap=True):   # S: [(x,zc,ry,rz,putere)] sectiuni pe X
    V=[];n=len(S);a=np.linspace(0,2*pi,k,endpoint=False)
    for x,zc,ry,rz,p in S:
        c,s=np.cos(a),np.sin(a);V+=[(x,ry*math.copysign(abs(c[j])**p,c[j]),zc+rz*math.copysign(abs(s[j])**p,s[j])) for j in range(k)]
    F=[[i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j] for i in range(n-1) for j in range(k)]+([list(range(k)),list(range((n-1)*k,n*k))] if cap else []);return obj(V,F,m)
def lsm(S,n=6):return [tuple(q) for q in smooth(S,n)]
def sub_corp():   # submersibil de cercetare cu sfera de acril (px de desen / 20)
    G=mat((.80,.40,.012),.32,coat=.8,bump=.03,sc=5);W=mat((.80,.80,.78),.35,coat=.5);N=NEGRU();A=ALU();D=mat((.10,.11,.12),.5,.6)
    loft(lsm([(-1.95,.10,.05,.06,.9),(-1.80,.12,.24,.26,.9),(-1.4,.16,.48,.50,.8),(-.7,.20,.62,.66,.75),(0,.20,.66,.70,.75),(.22,.22,.64,.68,.8)]),G,56)
    loft(lsm([(-1.3,.60,.10,.05,.8),(-1.1,.80,.24,.20,.75),(-.7,.92,.26,.24,.7),(-.25,.90,.24,.20,.75),(-.1,.72,.12,.08,.8)]),G,40)
    for y in(-.45,.45):cutie((2.2,.20,.16),W,(-.55,y,-.52),bev=.07)
    for x in(-1.35,-.55,.2):cutie((.07,.9,.34),D,(x,0,-.62),bev=.015)
    for y in(-.52,.52):tub([(-1.65,y,-.78),(-1.5,y,-.86),(-.3,y,-.86),(.75,y,-.86),(.95,y,-.74)],.055,D,14)
    inel(.66,.055,A,c=(.55,.35),k=96).rotation_euler=(0,0,0)
    # sina sferei vazuta din lateral: inel pe planul YZ
    for x in(.16,):
        o=inel(.60,.05,A,k=96);o.rotation_euler=(0,0,pi/2);o.location=(x,0,.33)
    
    for q in(-1.22,-.86,-.50):
        cil(.135,.05,A,c=(q,.30),y=-.62);cil(.10,.06,mat((.02,.05,.07),.04,coat=1),c=(q,.30),y=-.63)
        for i in range(8):cil(.012,.07,D,c=(q+.118*math.cos(i*pi/4),.30+.118*math.sin(i*pi/4)),y=-.625,k=6,bev=.002)
    # carme si elice de manevra
    for z,h in((.62,.42),(-.28,-.34)):extr([(-1.75,z-.18*(h>0)+.1*(h<0)),(-1.38,z-.10*(h>0)+.05*(h<0)),(-1.52,z+h*.55),(-1.88,z+h*.62)],.05,mat((.70,.06,.02),.35,coat=.6),bev=.02)
    o=strung([(.20,-.14),(.245,-.12),(.25,.05),(.22,.14),(.205,.13),(.20,-.14)],D,64,(-2.02,0,.10),(0,pi/2,0),s=False);cil(.01,.01,D);loft([(-2.1,.10,.03,.03,1),(-1.9,.10,.06,.06,1)],N,20)
    strung([(.11,-.10),(.14,-.08),(.14,.06),(.115,.10),(.11,-.10)],D,48,(-.10,-.80,.72),(0,pi/2,0),s=False);cutie((.05,.24,.05),D,(-.10,-.70,.72),bev=.01);cil(.045,.05,N,c=(-.10,.72),y=-.8)
    # brat, cos de probe, lumini, camera
    tub([(.55,-.45,-.52),(.95,-.55,-.62),(1.22,-.58,-.80)],.045,A,14);bila(.075,D,(1.22,-.58,-.80),sub=3);tub([(1.22,-.58,-.80),(1.45,-.58,-.68),(1.66,-.58,-.55)],.038,A,14)
    for s_ in(1,-1):tub([(1.66,-.58,-.55),(1.76,-.58,-.52+.10*s_),(1.90,-.58,-.50+.03*s_)],.022,D,10)
    for i in range(6):tub([(.6+.13*i,-.3,-.72),(.6+.13*i,-.3,-.60),(.6+.13*i,-.3,-.50)],.012,A,6)
    for z in(-.72,-.5):tub([(.6,-.3,z),(.9,-.3,z),(1.25,-.3,z)],.014,A,6)
    for x,z in((.98,1.12),(1.28,.98)):tub([(.1,-.2,.98),(.5,-.2,1.10),(x,-.2,z+.04)],.022,D,8) if x<1 else None;L=strung([(.0001,-.10),(.07,-.09),(.085,.0),(.10,.06),(.09,.06),(.0001,.04)],D,40,(x+.10,-.25,z),(0,pi/2+.25,0));strung([(.0001,.045),(.09,.058)],mat((1,.95,.8),.1,emi=2.2),32,(x+.10,-.25,z),(0,pi/2+.25,0),s=False)
    tub([(.1,-.2,.98),(.7,-.2,1.16),(1.3,-.2,1.02)],.022,D,8);tub([(-.5,0,1.1),(-.5,0,1.35),(-.52,0,1.6)],.010,N,6);bila(.03,mat((.9,.05,.02),.2,emi=1.5),(-.52,0,1.6),sub=3)
    # scaunul si bordul din sfera
    strung([(.0001,-.02),(.50,-.02),(.50,.02),(.0001,.02)],D,64,(.55,0,-.08),s=False);extr([(.12,-.05),(.34,-.08),(.30,.35),(.20,.62),(.12,.60)],.5,mat((.03,.035,.04),.7),(0,.1,0),bev=.06);cutie((.16,.5,.20),D,(.93,.05,.02),(0,-.4,0),bev=.03);cutie((.02,.35,.12),mat((.10,.55,.75),.2,emi=1.2),(.855,.02,.07),(0,-.4,0),bev=.01)
def sub_sfera():
    bila(.66,mat((.90,.97,1),.0,0,1,ior=1.12),(.55,0,.35),sub=6);bila(.63,mat((.90,.97,1),.0,0,1,ior=1.0),(.55,0,.35),sub=6)
def vas():   # nava de cercetare cu cadru in A la pupa (px de desen / 10)
    AL=mat((.05,.12,.24),.32,coat=.6,bump=.02,sc=3);W=mat((.80,.80,.78),.35,coat=.4);R=mat((.42,.05,.03),.5);N=NEGRU();D=mat((.16,.17,.18),.5,.5);GL=mat((.015,.03,.045),.05,coat=1);O=mat((.85,.30,.03),.4);PU=mat((.20,.23,.22),.7)
    B=lsm([(-3.7,0,.86,0,0),(-3.2,0,1.0,0,0),(-1,0,1.06,0,0),(1.5,0,1.0,0,0),(2.9,0,.62,0,0),(3.7,0,.20,0,0),(4.05,0,.03,0,0)],8)
    def punte(x):return .95+(.10 if x<-1 else .10+.62*max(0,(x+1)/5.0)**1.9)
    V=[];lv=8
    for x,_,b,_,_ in B:
        t=punte(x);ev=max(0,(x-2.2)/1.85)
        for i in range(lv+1):
            u=i/lv;z=-.75+(t+.75)*u;q=min(1,(u/.42)**.5) if u<.42 else 1;xx=x-ev*.75*(1-u);w=b*(.55+.45*q)*(1-.35*ev*(1-u));V+=[(xx,-w,z),(xx,w,z)]
    k=2*(lv+1);F=[]
    for a in range(len(B)-1):
        for i in range(lv):
            for s_ in(0,1):F.append([a*k+2*i+s_,(a+1)*k+2*i+s_,(a+1)*k+2*i+2+s_,a*k+2*i+2+s_])
        F.append([a*k+2*lv,(a+1)*k+2*lv,(a+1)*k+2*lv+1,a*k+2*lv+1])
    F.append([2*i for i in range(lv+1)]+[2*i+1 for i in range(lv,-1,-1)]);h=obj(V,F,AL);me=h.data;me.materials.append(R);me.materials.append(W)
    for p in me.polygons:
        z=sum(me.vertices[v].co.z for v in p.vertices)/len(p.vertices);p.material_index=1 if z<-.35 else 0
        if abs(p.normal.z)>.8:p.use_smooth=False
    for s_ in(-1,1):tub([(x-max(0,(x-2.2)/1.85)*0,s_*(b+.015),punte(x)-.03) for x,_,b,_,_ in B[::4]+[B[-1]]],.035,W,8)
    # suprastructura
    def cab(x0,x1,z0,h,w,g=1,inc=.0):
        cutie((x1-x0,w*2,h),W,((x0+x1)/2,0,z0+h/2),bev=.06)
        n=int((x1-x0)/.34)
        if g==1:
            for i in range(n):cil(.085,.03,D,c=(x0+.25+i*.34,z0+h*.55),y=-w-.005);cil(.062,.04,GL,c=(x0+.25+i*.34,z0+h*.55),y=-w-.008)
        else:cutie((x1-x0+.02,w*2+.02,.20),GL,((x0+x1)/2+.0,0,z0+h*.60),bev=.03);[cutie((.03,w*2+.04,.22),W,(x0+.08+i*.30,0,z0+h*.60),bev=.006) for i in range(int((x1-x0)/.30)+1)]
    cab(-.55,2.35,1.0,.62,.80);cab(-.1,2.15,1.62,.55,.70);cab(.55,2.0,2.17,.56,.62,2);cutie((1.75,1.42,.05),W,(1.27,0,2.75),bev=.02)
    strung([(.0001,0),(.22,0),(.20,.62),(.17,.66),(.0001,.66)],AL,40,(-.0,0,2.15),s=False);cutie((.42,.45,.10),W,(-.0,0,2.42),bev=.03)
    tub([(1.2,0,2.75),(1.2,0,3.4),(1.2,0,4.05)],.035,W,10);cutie((.62,.09,.06),W,(1.3,0,3.30),bev=.02);strung([(.0001,0),(.16,.01),(.18,.10),(.12,.24),(.0001,.28)],W,40,(.72,0,2.78));tub([(.95,0,3.62),(1.2,0,3.62),(1.45,0,3.62)],.012,W,6)
    for x in(-.2,.3,.85,1.4,1.95,2.3):tub([(x,-.79,1.62),(x,-.79,1.78),(x,-.79,1.93)],.012,W,6)
    # cadrul in A de la pupa, macara, barca de salvare, geamandura
    for y in(-.62,.62):tub([(-3.15,y,1.05),(-3.45,y*.95,1.9),(-3.75,y*.9,2.65)],.085,O,16)
    cutie((.20,1.5,.20),O,(-3.75,0,2.65),bev=.04);tub([(-3.7,0,2.6),(-3.7,0,2.2),(-3.7,0,1.75)],.014,N,6);strung([(.0001,-.12),(.09,-.08),(.09,.06),(.03,.12),(.0001,.12)],O,24,(-3.7,0,1.68))
    strung([(.0001,0),(.17,0),(.15,.5),(.0001,.5)],W,32,(-1.6,-.2,1.05),s=False);tub([(-1.6,-.2,1.5),(-2.1,-.2,2.15),(-2.75,-.2,2.5)],.07,O,14);cutie((.28,.3,.26),O,(-1.6,-.2,1.62),bev=.05)
    loft(lsm([(-.62,1.78,.02,.03,1),(-.45,1.80,.14,.13,.9),(0,1.80,.17,.15,.85),(.32,1.80,.13,.13,.9),(.45,1.82,.02,.03,1)]),O,28).location=(.15,-.95,.10)
    for x in(-2.9,-2.4,-2.0):strung([(.0001,0),(.13,.0),(.13,.3),(.0001,.3)],mat((.75,.72,.1),.5) if x<-2.5 else W,24,(x,-.55,1.04))
    for i in range(18):
        x=-3.5+i*.16
        if x<-.7:tub([(x,-.98,1.03),(x,-.98,1.15),(x,-.98,1.27)],.010,W,6)
    for z in(1.16,1.27):tub([(-3.5,-.98,z),(-2,-.98,z),(-.6,-.98,z)],.010,W,6)
    for i in range(10):
        x=2.3+i*.17;b=np.interp(x,[q[0] for q in B],[q[2] for q in B]);z=punte(x);tub([(x,-b+.03,z),(x,-b+.03,z+.13),(x,-b+.03,z+.26)],.010,W,6)
    tub([(x,-np.interp(x,[q[0] for q in B],[q[2] for q in B])+.03,punte(x)+.26) for x in np.linspace(2.3,3.85,8)],.010,W,6)
    for x in(3.2,):cil(.05,.03,N,c=(x,.95),y=-.50)

# ---------- trusa de circuite: panou vazut din fata, 20 px de desen = 1 ----------
AL_=lambda:mat((.80,.50,.16),.24,1)
def placa_c(c):   # placa din lemn lacuit, colorata dupa piesa, cu doua borne de alama
    M=mat(c,.38,c2=tuple(q*.72 for q in c),sc=3,coat=.5,wave='X',bump=.05);cutie((3.1,.30,3.4),M,(0,.15,.1),bev=.10,seg=6)
    for x in(-1.22,1.22):
        for z in(1.46,-1.26):surub(x,z,.115)
def surub(x,z,r):
    A=AL_();strung([(.0001,-.07),(r*.7,-.06),(r,-.02),(r,.03),(.0001,.03)],A,32,(x,0,z),(-pi/2,0,0),s=False);cutie((r*1.5,.03,r*.28),mat((.10,.06,.02),.5,.8),(x,-.062,z),(0,.6,0),bev=.004)
def borna(x,z):
    A=AL_();strung([(.0001,-.34),(.13,-.33),(.15,-.28),(.15,-.16),(.10,-.15),(.10,-.02),(.17,0),(.17,.03),(.0001,.03)],A,36,(x,0,z),(-pi/2,0,0),s=False)
def cablu(P_,c=(.62,.03,.02),r=.055):tub(P_,r,mat(c,.35,coat=.3),14)
def cc_bec(on=0):
    placa_c((.045,.16,.26));N=mat((.02,.02,.022),.28,coat=.6);y=-.62;zc=.52;r=.80
    # dulia de bachelita, filetul si clema
    strung([(.0001,-1.42),(.40,-1.42),(.46,-1.36),(.46,-1.0),(.42,-.96),(.42,-.72),(.36,-.70),(.0001,-.70)],N,56,(0,y,0),s=False);cutie((1.5,.20,.24),N,(0,-.12,-1.20),bev=.05);cutie((.5,.5,.3),N,(0,-.3,-1.2),bev=.06)
    A=AL_();P_=[(.0001,-.74)]
    for i in range(5):z=-.70+i*.075;P_+=[(.33,z),(.36,z+.03),(.33,z+.06)]
    strung(P_+[(.30,-.30),(.0001,-.30)],A,56,(0,y,0),s=False)
    g=[(.27,-.34),(.29,-.22),(.42,.0),(.64,.20),(.77,.42),(.80,.56),(.77,.76),(.62,1.03),(.38,1.20),(.14,1.275),(.0001,1.285)]
    strung(g,mat((.97,.98,1),.0,0,1,ior=1.18 if not on else 1.1),72,(0,y,0));strung([(max(.0001,q[0]-.018),q[1]-(.012 if q[0]<.5 else 0)) for q in g],mat((1,1,1),.0,0,1,ior=1.0),72,(0,y,0))
    st=mat((.85,.90,.92),.1,0,.6);strung([(.14,-.34),(.10,-.15),(.075,.02),(.085,.10),(.0001,.13)],st,32,(0,y,0));O=OTEL();fi=mat((1,.62,.22),.4,emi=60) if on else mat((.16,.14,.13),.4,.8)
    for s_ in(-1,1):tub([(.05*s_,y,.05),(.15*s_,y,.30),(.30*s_,y,.62)],.011,O,8)
    for x in(-.1,.1):tub([(0,y,.12),(x*.6,y,.35),(x,y+.02,.60)],.005,O,6)
    a=np.linspace(0,1,150);tub([(-.30+.60*u+.0*u,y+.028*math.cos(u*2*pi*22),.62+.05*math.sin(u*pi)*(-1)+.028*math.sin(u*2*pi*22)) for u in a],.008 if not on else .014,fi,6)
    for s_ in(-1,1):borna(s_*1.22,-.55);tub([(s_*1.22,-.20,-.60),(s_*1.0,-.28,-.95),(s_*.60,-.22,-1.18)],.045,mat((.6,.04,.02) if s_<0 else (.03,.03,.035),.35),12)
def cc_led(on=0):
    placa_c((.62,.40,.10));y=-.62;R_c=(.75,.012,.010);M=mat(R_c if not on else (1,.10,.05),.05,0,.72 if not on else .3,coat=.6,ior=1.3,emi=0 if not on else 1.0)
    strung([(.62,-.42),(.74,-.42),(.76,-.38),(.76,-.20),(.74,-.16),(.66,-.16),(.66,.35),(.62,.62),(.48,.86),(.26,1.0),(.0001,1.04)],M,72,(0,y,0),s=False);strung([(.0001,-.42),(.72,-.42)],M,72,(0,y,0),s=False)
    A=OTEL()
    extr([(-.34,-.40),(-.10,-.40),(-.10,.10),(.06,.34),(-.40,.34),(-.34,.1)],.10,A,(0,y,0),bev=.02);extr([(.12,-.40),(.30,-.40),(.30,.30),(.16,.34),(.10,.2)],.10,A,(0,y,0),bev=.02)
    for x,z in((-.22,-1.28),(.22,-1.28)):tub([(x,y,-.40),(x,y,-.62),(x*1.5,y+.15,-.80),(x*3.2,-.22,-1.02),(x*5.2,-.22,-1.02)],.040,A,12)
    for s_ in(-1,1):borna(s_*1.20,-1.02)
def cc_rez():
    placa_c((.10,.26,.13));y=-.34;B=mat((.72,.58,.38),.42,c2=(.66,.51,.32),sc=12);a=[(.0001,-1.0),(.20,-.99),(.36,-.92),(.42,-.80),(.42,-.62),(.33,-.50),(.31,-.40),(.31,.40),(.33,.50),(.42,.62),(.42,.80),(.36,.92),(.20,.99),(.0001,1.0)]
    strung(a,B,64,(0,y,0),(0,pi/2,0))
    for x,c,r in((-.72,(.20,.07,.02),.428),(-.26,(.01,.01,.012),.322),(.02,(.62,.03,.02),.318),(.70,(.70,.45,.10),.428)):strung([(r-.01,-.065),(r+.004,-.06),(r+.004,.06),(r-.01,.065)],mat(c,.4,.7 if x>.5 else 0),64,(x,y,0),(0,pi/2,0),s=False)
    for s_ in(-1,1):borna(s_*1.26,0);tub([(s_*.98,y,0),(s_*1.12,y,0),(s_*1.3,-.24,0)],.035,OTEL(),12)
def cc_fan():
    placa_c((.42,.15,.06));N=mat((.03,.032,.035),.45);cutie((2.66,.55,2.66),N,(0,-.28,0),bev=.10,seg=5);cil(1.21,.03,mat((.006,.006,.008),.8),y=-.555,k=96);inel(1.22,.035,N,y=-.555,k=96)
    for x in(-1.17,1.17):
        for z in(-1.17,1.17):surub(x,z,.09);bpy.context.view_layer.update()
def cc_pale():
    M=mat((.06,.36,.50),.22,0,.25,coat=.7)
    for k in range(7):
        a0=k*2*pi/7;V=[];n=12
        for i in range(n+1):
            r=.30+.82*i/n
            for j in range(9):q=a0+(j/8-.5)*(.78-.12*i/n)+.25*(i/n)**1.5;V.append((math.cos(q)*r,-.30+.20*(j/8-.5),math.sin(q)*r))
        o=obj(V,[[i*9+j,i*9+j+1,i*9+j+10,i*9+j+9] for i in range(n) for j in range(8)],M);b=o.modifiers.new('s','SOLIDIFY');b.thickness=.03
    strung([(.0001,-.20),(.26,-.19),(.33,-.14),(.34,.10),(.0001,.10)],mat((.05,.30,.42),.25,coat=.7),56,(0,-.32,0),(-pi/2,0,0),s=False);strung([(.0001,-.02),(.17,-.015),(.18,.01)],mat((.85,.85,.82),.35),40,(0,-.52,0),(-pi/2,0,0),s=False)
def cc_gratar():
    C=CROM(.15)
    for r in(.42,.78,1.14):inel(r,.022,C,y=-.60,k=96)
    for a in range(4):a=a*pi/2+pi/4;tub([(.40*math.cos(a),-.62,.40*math.sin(a)),(.9*math.cos(a),-.62,.9*math.sin(a)),(1.2*math.cos(a),-.60,1.2*math.sin(a)),(1.50*math.cos(a),-.58,1.50*math.sin(a))],.024,C,10)
def cc_buz():
    placa_c((.24,.09,.20));cu=mat((.62,.22,.08),.28,1);N=NEGRU()
    for x in(-.34,.34):
        cil(.26,.06,N,c=(x,-.36),y=-.2);strung([(.0001,0),(.25,0),(.25,.03),(.20,.04)]+[(.20+.012*(i%2),.04+.48*i/40) for i in range(41)]+[(.25,.53),(.25,.56),(.0001,.56)],cu,48,(x,-.32,-1.15),s=False)
        for z in(-1.15,-.60):strung([(.0001,-.02),(.26,-.02),(.26,.02),(.0001,.02)],N,48,(x,-.32,z),s=False)
    cutie((1.2,.12,.12),OTEL(),(0,-.32,-1.22),bev=.02);cutie((1.1,.05,.10),OTEL(),(0,-.32,-.48),bev=.02)
    for s_ in(-1,1):borna(s_*1.20,-1.15)
def cc_gong():
    strung([(1.02,0),(1.04,-.04),(1.0,-.16),(.88,-.36),(.66,-.53),(.38,-.63),(.0001,-.66)],mat((.80,.52,.18),.16,1),96,(0,-.18,0),(-pi/2,0,0));strung([(1.03,.02),(1.06,-.02),(1.03,-.06)],AL_(),96,(0,-.18,0),(-pi/2,0,0));strung([(.0001,-.14),(.10,-.12),(.13,-.04),(.13,0)],CROM(.15),6,(0,-.84,0),(-pi/2,0,0),s=False)
def cc_ciocan():tub([(0,-.34,-.50),(.35,-.36,-.30),(.95,-.38,.12),(1.10,-.38,.34)],.035,OTEL(),10);bila(.13,OTEL(),(1.13,-.38,.40),sub=4)
def cc_bat():
    R=.90;C=mat((.62,.30,.10),.22,1,coat=.5);N=mat((.018,.02,.024),.30,coat=.7);O=OTEL()
    strung([(.0001,-1.90),(.62,-1.90),(.66,-1.87),(.66,-1.84),(R-.05,-1.83),(R,-1.76)],O,96,s=False);strung([(R,-1.76),(R,.72)],N,96,s=False);strung([(R,.72),(R,1.70),(R-.05,1.78),(.66,1.80)],C,96,s=False);strung([(.66,1.80),(.60,1.82),(.34,1.82),(.33,1.84),(.33,2.06),(.29,2.11),(.0001,2.12)],O,64,s=False);strung([(R+.006,.70),(R+.008,.71),(R+.006,.74)],mat((.85,.75,.5),.25,1),96,s=False)
def cc_intr():
    W=mat((.80,.78,.72),.14,coat=1);cutie((3.7,.34,1.14),W,(0,.1,0),bev=.14,seg=6);A=AL_()
    for x in(-1.3,1.3):
        cutie((.36,.10,.44),A,(x,-.10,0),bev=.03)
        for z in(-.13,.13):cutie((.30,.34,.055),A,(x,-.28,z),bev=.015)
def cc_maneta():
    cutie((2.9,.10,.17),mat((.75,.36,.15),.2,1),(1.40,-.30,0),bev=.03);cil(.085,.36,AL_(),y=-.30,c=(0,0));strung([(.0001,0),(.10,0),(.14,.05),(.155,.30),(.13,.52),(.19,.72),(.19,.84),(.12,.93),(.0001,.95)],mat((.55,.02,.015),.16,coat=1),40,(2.72,-.30,0),(0,pi/2,0))
T=dict(cc_bec=cc_bec,cc_bec1=lambda:cc_bec(1),cc_led=cc_led,cc_led1=lambda:cc_led(1),cc_rez=cc_rez,cc_fan=cc_fan,cc_pale=cc_pale,cc_gratar=cc_gratar,cc_buz=cc_buz,cc_gong=cc_gong,cc_ciocan=cc_ciocan,cc_bat=cc_bat,cc_intr=cc_intr,cc_maneta=cc_maneta,sub_corp=sub_corp,sub_sfera=sub_sfera,vas=vas,cauciuc=cauciuc,spite=spite,cadru=cadru,foaie34=lambda:foaie(34),foaie50=lambda:foaie(50),rotita=rotita,manivela=manivela,pedala=pedala,brat=brat,**{f'pin{n}':(lambda n=n:pinion(n)) for n in(32,26,21,17,13)})
PX=float(__import__('os').environ.get('PX','2.4'))
for n in NM:
    S=reset();T[n]();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[]
    for o in S.objects:
        if o.type=='MESH' and not o.hide_render:e=o.evaluated_get(dg);V+=[o.matrix_world@v.co for v in e.data.vertices]
    V=np.array(V);lo,hi=V.min(0)-.02,V.max(0)+.02;w,h=hi[0]-lo[0],hi[2]-lo[2];cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=(pi/2,0,0);c.location=((lo[0]+hi[0])/2,-20,(lo[2]+hi[2])/2);cd.ortho_scale=max(w,h);cd.clip_end=100
    r=S.render;k=100*PX;r.resolution_x=int(round(w*k));r.resolution_y=int(round(h*k))
    wl=bpy.data.worlds.new('w');S.world=wl;wl.use_nodes=True;nt=wl.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;cr=nt.nodes.new('ShaderNodeValToRGB');E=cr.color_ramp.elements;E[0].position=.40;E[0].color=(.10,.12,.06,1);E[1].position=.95;E[1].color=(.50,.66,.95,1);e=E.new(.53);e.color=(.95,.93,.88,1);nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.85
    l=bpy.data.lights.new('s','SUN');l.energy=3.6;l.angle=.06;l.color=(1,.95,.86);o=bpy.data.objects.new('s',l);o.rotation_euler=Vector((-4,-5,6)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
    r.engine='CYCLES';S.cycles.film_transparent_glass=True;S.cycles.transmission_bounces=10;S.cycles.samples=SM;S.cycles.use_denoising=True;r.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=-.08;r.image_settings.color_mode='RGBA';r.filepath=f'out/bi_{n}.png';bpy.ops.render.render(write_still=True)
    json.dump({'x':round(float(lo[0])*100,1),'y':round(float(-hi[2])*100,1),'w':round(float(w)*100,1),'h':round(float(h)*100,1)},open(f'out/bi_{n}.json','w'));print('gata',n,r.resolution_x,r.resolution_y)
