# vegetatie procedurala: functii care intorc liste de obiecte Blender (nelegate de scena), baza la z=0, in metri
import bpy,math,numpy as np
from mathutils import Vector,Matrix,noise
S=None;HAZE=None
def start():
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;return S
def mat(n,c,c2=None,r=.7,sc=2.,bump=0,tr=0,hz=0,haze=(.62,.70,.78),attr=False,sss=0,spec=.3,stretch=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];P.inputs['Roughness'].default_value=r;P.inputs['Specular IOR Level'].default_value=spec;P.inputs['Base Color'].default_value=(*c,1);col=None
    if c2:
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=8;t.inputs['Roughness'].default_value=.66;g=N.new('ShaderNodeNewGeometry');v=g.outputs['Position']
        if stretch:mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;L.new(v,mp.inputs[0]);v=mp.outputs[0]
        L.new(v,t.inputs['Vector']);q=N.new('ShaderNodeValToRGB');e=q.color_ramp.elements;e[0].color=(*c,1);e[1].color=(*c2,1);e[0].position=.34;e[1].position=.66;L.new(t.outputs[0],q.inputs[0]);col=q.outputs[0]
        if bump:b=N.new('ShaderNodeBump');b.inputs['Distance'].default_value=bump;L.new(t.outputs[0],b.inputs['Height']);L.new(b.outputs[0],P.inputs['Normal'])
    if attr:
        a=N.new('ShaderNodeAttribute');a.attribute_name='Cc'
        if col is None:col=a.outputs[0]
        else:
            x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(col,x.inputs[6]);L.new(a.outputs[0],x.inputs[7]);col=x.outputs[2]
    if col is not None:L.new(col,P.inputs['Base Color'])
    out=P.outputs[0]
    if sss:P.inputs['Subsurface Weight'].default_value=sss;P.inputs['Subsurface Scale'].default_value=.02
    if tr:
        T=N.new('ShaderNodeBsdfTranslucent');T.inputs[0].default_value=(*c,1);M=N.new('ShaderNodeMixShader');M.inputs[0].default_value=tr;L.new(out,M.inputs[1]);L.new(T.outputs[0],M.inputs[2]);out=M.outputs[0]
        if col is not None:L.new(col,T.inputs[0])
    if hz:
        E=N.new('ShaderNodeEmission');E.inputs[0].default_value=(*haze,1);E.inputs[1].default_value=.95;cd=N.new('ShaderNodeCameraData');d=N.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=-hz;L.new(cd.outputs['View Distance'],d.inputs[0]);e=N.new('ShaderNodeMath');e.operation='EXPONENT';L.new(d.outputs[0],e.inputs[0]);x=N.new('ShaderNodeMixShader');L.new(e.outputs[0],x.inputs[0]);L.new(E.outputs[0],x.inputs[1]);L.new(out,x.inputs[2]);out=x.outputs[0]
    L.new(out,N['Material Output'].inputs[0]);return m
def mesh(n,V,F,m,C=None,sm=False,link=False):
    V=np.asarray(V,'f4').reshape(-1,3);F=np.asarray(F,'i4')
    if F.shape[1]==4 and (F[:,2]==F[:,3]).any():F=np.concatenate([F[:,:3],F[F[:,2]!=F[:,3]][:,[0,2,3]]])
    k=F.shape[1];me=bpy.data.meshes.new(n);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,k));me.polygons.foreach_set('loop_total',np.full(len(F),k));me.update();me.validate()
    if C is not None:a=me.color_attributes.new('Cc','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.asarray(C,'f4').reshape(-1,3),np.ones(len(V),'f4')].ravel())
    if sm:me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    me.materials.append(m);o=bpy.data.objects.new(n,me)
    if link:S.collection.objects.link(o)
    return o
def tub(P,R,k=8):   # teava printr-o lista de puncte
    P=np.asarray(P,float);R=np.asarray(R,float);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;u=np.cross(d,[.31,.95,.05]);u/=np.linalg.norm(u,axis=1)[:,None]+1e-9;w=np.cross(d,u);a=np.arange(k)/k*2*np.pi
    V=(P[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*w[:,None])).reshape(-1,3);n=len(P);i=np.arange(n-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);return V,F
class Ad:   # aduna bucati
    def __init__(s):s.V=[];s.F=[];s.C=[];s.n=0
    def add(s,V,F,c=None):
        V=np.asarray(V,float).reshape(-1,3);s.V.append(V);s.F.append(np.asarray(F)+s.n);s.C.append(np.broadcast_to(np.asarray(c if c is not None else (1,1,1),float),V.shape));s.n+=len(V)
    def obj(s,n,m,**k):return mesh(n,np.concatenate(s.V),np.concatenate(s.F),m,np.concatenate(s.C),**k)
def frunze(P,N,sz,rg,c1,c2,asp=.55,up=.5,pend=0):   # cate o frunza (romb indoit) in fiecare punct P, orientata spre N
    n=len(P);a=rg.normal(0,1,(n,3))*.7+N*.8;a[:,2]-=pend;a/=np.linalg.norm(a,axis=1)[:,None]+1e-9;b=np.cross(a,rg.normal(0,1,(n,3))+np.array([0,0,up*2]));b/=np.linalg.norm(b,axis=1)[:,None]+1e-9;nn=np.cross(a,b);s=(sz*(.65+.7*rg.random(n)))[:,None]
    V=np.stack([P,P+a*s*.45+b*s*asp*.5-nn*s*.10,P+a*s,P+a*s*.45-b*s*asp*.5-nn*s*.10],1);F=(np.arange(n)[:,None]*4+np.array([[0,1,2,3]]));t=rg.random(n)[:,None];C=np.array(c1)*(1-t)+np.array(c2)*t;C=C*(.75+.5*rg.random((n,1)));return V.reshape(-1,3),F,np.repeat(C,4,0)
BARK=lambda c=(.10,.075,.05),c2=(.24,.19,.14):mat('scoarta',c,c2,.95,9.,.03,stretch=(1,1,.25))
def copac(sd=1,H=10,tr=.30,base=.24,sp=.95,niv=4,leaf=.16,nl=26000,c1=(.045,.12,.015),c2=(.12,.20,.03),bark=None,forma='oak',fr=None,frunza=True,asp=.55):
    rg=np.random.default_rng(sd);A=Ad();tips=[];bark=bark or BARK()
    def br(p,d,L,r,lv):
        n=6 if lv<2 else 4;P=[p];D=d
        for i in range(n):
            D=D+rg.normal(0,.10 if lv else .05,3)+np.array([0,0,(.05 if forma!='acacia' else .0) if lv else .02]);D/=np.linalg.norm(D);P.append(P[-1]+D*L/n)
        e=.55 if lv<niv else .2;R=r*np.linspace(1,e,n+1)
        if lv==0:R[0]*=1.28;R[1]*=1.05
        A.add(*tub(P,R,10 if lv<2 else 5))
        if lv>=niv-1:tips.extend((q,(1 if lv==niv else .5)) for q in P[2:])
        if lv<niv:
            m=[6,5,4,4][min(lv,3)] if forma!='plop' or lv else 22
            for j in range(m):
                t=(.45+.55*(j+.7)/m) if lv else ((.55+.45*(j+.6)/m) if forma!='plop' else .12+.86*j/m);q=np.array(P[min(n,int(t*n))]);a=j*2.4+rg.random()*1.2;u=np.cross(D,[.3,.5,.8]);u/=np.linalg.norm(u);w=np.cross(D,u);o=u*np.cos(a)+w*np.sin(a);k=sp*(.7+.5*rg.random());nd=D*(1-.25*k)+o*k
                if forma=='plop':nd=D*1.25+o*.42
                if forma=='acacia':nd=D*(.8 if lv<2 else .15)+o*1.1;nd[2]=max(nd[2],.05 if lv>1 else .5)
                nd/=np.linalg.norm(nd);br(q,nd,L*(.62+.18*rg.random())*(1 if forma!='plop' else (.42*(1.15-t) if lv==0 else .8)),r*e*(.62+.15*rg.random()),lv+1)
    br(np.zeros(3),np.array([0,0,1.]),H*(base+.16 if forma!='plop' else .92),tr*H/10,0);T=np.array([t[0] for t in tips]);W=np.array([t[1] for t in tips]);z=T[:,2].max();k=H*.97/z
    o=[A.obj('lemn',bark,sm=True)];o[0].data.transform(Matrix.Scale(k,4));T*=k
    if forma=='acacia':T[:,2]=H*.80+(T[:,2]-H*.80)*.42
    if frunza:
        i=rg.choice(len(T),nl,p=W/W.sum());c=T.mean(0);P=T[i]+rg.normal(0,.20*H/10*1.3,(nl,3))*([1,1,.45] if forma=='acacia' else 1);N=P-c;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
        V,F,C=frunze(P,N,leaf*H/10*1.15,rg,c1,c2,asp);L=mat('frunze'+str(sd),(1,1,1),None,.5,attr=True,tr=.35);o.append(mesh('frunze',V,F,L,C))
    if fr:   # fructe
        q=T[rg.choice(len(T),46)];q=q[np.argsort(q[:,1])[:34]]+rg.normal(0,.1,(34,3));q[:,2]-=.1*H/10;U=Ad()
        import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=1);sv=np.array([v.co for v in b.verts]);sf=np.array([[v.index for v in f.verts] for f in b.faces])
        for p in q:U.add(sv*.17*H/10+p+np.array([0,-.35*H/10,0]),sf)
        o.append(U.obj('fructe',mat('fruct',fr,None,.3),sm=True))
    return o
def brad(sd=1,H=12,R=2.6,c1=(.018,.060,.018),c2=(.055,.120,.035),zap=0,den=1.,ac=.15):
    rg=np.random.default_rng(sd);A=Ad();P0=[];D0=[];LL=[];W=[]
    z=H*.07;A.add(*tub([[0,0,0],[0,0,H*.5],[0,0,H]],[.022*H,.013*H,.002*H],9))
    while z<H*.985:
        t=z/H;l=R*(1-t)**.9*(.80+.34*rg.random())+.05+.10*(1-t);m=max(5,int(9-3*t))
        for j in range(m):
            a=j/m*6.283+rg.random()*.9;u=np.array([np.cos(a),np.sin(a),0]);s=np.linspace(0,1,7);dr=.34*(1-t)-.35*t;zz=z+rg.normal()*H*.011;l=l*(.8+.4*rg.random());Q=np.array([0,0,min(zz,H*.99)])+u*(l*s)[:,None]+np.array([0,0,1])*((-dr*l*s+.22*l*s*s))[:,None];A.add(*tub(Q,.014*l*(1.15-s)+.004,4))
            n=int(l*15*den)+5;q=rg.random(n)**.75*.93+.07;B=np.array([np.interp(q,s,Q[:,k]) for k in range(3)]).T;v=np.array([-u[1],u[0],0]);sg=np.where(rg.random(n)<.5,1,-1)[:,None]
            d=u*(.75+.35*q[:,None])+v*sg*.95+np.array([0,0,1])*(-.18+.16*rg.normal(0,1,(n,1)));d/=np.linalg.norm(d,axis=1)[:,None];P0.append(B);D0.append(d);LL.append((.30*l*(1.08-q)+.16)*(.7+.5*rg.random(n)))
        z+=H*.026*(1.15-.75*t)/den**.5
    m=40;P0.append(np.stack([0*np.arange(m),0*np.arange(m),H*np.linspace(.94,.995,m)],1));D0.append(np.array([0,0,.6])+rg.normal(0,.35,(m,3)));LL.append(np.full(m,.20));P=np.concatenate(P0);D=np.concatenate(D0);L=np.concatenate(LL);n=len(P);V=[];C=[];nn=14   # ramurele cu ace: fiecare ac un triunghi lung
    s=np.linspace(.04,1,nn);B=P[:,None]+D[:,None]*(L[:,None]*s[None])[:,:,None];B[:,:,2]-=(.10*L[:,None]*s[None]**2)
    k=rg.normal(0,1,(n,nn,3));k-=(k*D[:,None]).sum(2)[:,:,None]*D[:,None];k/=np.linalg.norm(k,axis=2)[:,:,None]+1e-9;k[:,:,2]=np.abs(k[:,:,2])*.5;e=D[:,None]*.75+k*.85;e/=np.linalg.norm(e,axis=2)[:,:,None];la=(ac*H/12*(.75+.5*rg.random((n,nn))))[:,:,None];w=np.cross(e,rg.normal(0,1,(n,nn,3)));w/=np.linalg.norm(w,axis=2)[:,:,None]+1e-9;w*=.020*H/12
    V=np.stack([B-w,B+w,B+e*la+w*.3,B+e*la-w*.3],2).reshape(-1,3);F=np.arange(n*nn*4).reshape(-1,4);t=rg.random((n,1));C=np.array(c1)*(1-t)+np.array(c2)*t;C=np.repeat(C,nn*4,0)
    if zap:   # zapada pe fetele de sus
        up=np.repeat((rg.random((n,nn))<.50+.2*zap)[:,:,None],4,2).reshape(-1);C[up]=(.80,.84,.90)
    o=[A.obj('lemn',BARK((.055,.04,.028),(.14,.10,.07)),sm=True),mesh('ace',V,F,mat('ace',(1,1,1),None,.55,attr=True,tr=.15),C)]
    if zap:
        U=Ad();i=rg.choice(n,min(n,2600));
        for a in i:
            p=P[a];d=D[a];l=L[a];s=np.linspace(.0,1,5);Q=p+d*(l*s)[:,None]+np.array([0,0,.035*H/12]);Q[:,2]-=.10*l*s*s;U.add(*tub(Q,np.array([.3,.9,1,.8,.15])*.05*H/12,6))
        o.append(U.obj('zap',mat('zap',(.86,.90,.96),None,.6,sss=.2),sm=True))
    return o
def frond(L,w,seg=34,rise=1.0,dr=1.9,c1=(.03,.09,.015),c2=(.09,.15,.03),rg=None,pend=.35,asc=.5,tw=.0,V0=None):   # frunza penata: nervura + foliole subtiri
    rg=rg or np.random.default_rng(1);t=np.linspace(0,1,seg+1);an=rise-dr*t;x=np.r_[0,np.cumsum(np.cos(an[:-1]))]*L/seg;z=np.r_[0,np.cumsum(np.sin(an[:-1]))]*L/seg;c=np.stack([x,np.zeros(seg+1),z],1);V,F=tub(c,.013*L*(1.1-t)+.002*L,4);A=Ad();A.add(V,F,np.array(c1)*1.3+.02)
    for i in range(2,seg):
        u=i/seg;ww=w*np.sin(np.pi*min(1,u*.86+.13))**.7;d=c[i+1]-c[i-1];d/=np.linalg.norm(d)
        for s in(1,-1):
            q=c[i];g=d*asc+np.array([0,s,0])+np.array([0,0,-pend*(1+.5*rg.random())])+rg.normal(0,.07,3);g/=np.linalg.norm(g);b=d*(L/seg*.42);k=rg.random();A.add([q-b*.5,q+b*.5,q+g*ww*.6+b*.45+np.array([0,0,-.02*ww]),q+g*ww+np.array([0,0,-.14*ww]),q+g*ww*.6-b*.45],[[0,1,2,4]],0);A.V[-1]=A.V[-1];A.C[-1]=np.broadcast_to(np.array(c1)*(1-k)+np.array(c2)*k,(5,3));A.F.append(np.array([[4,2,3,3]])+A.n-5)
    return np.concatenate(A.V),np.concatenate(A.F),np.concatenate(A.C)
def coroana(k,L,w,z=0,rise=(.5,1.25),dr=1.9,sd=1,lean=(0,0),**kw):
    rg=np.random.default_rng(sd);A=Ad()
    for i in range(k):
        r=rise[0]+(rise[1]-rise[0])*((i*.618)%1);V,F,C=frond(L*(.8+.35*rg.random()),w,rise=r,dr=dr*(.85+.3*rg.random()),rg=rg,**kw);a=i*2.39996+rg.random()*.3;c,s=np.cos(a),np.sin(a);V=V@np.array([[c,s,0],[-s,c,0],[0,0,1]])+np.array([lean[0],lean[1],z]);A.add(V,F,0);A.C[-1]=C
    return A.obj('frunze',mat('fronda',(1,1,1),None,.45,attr=True,tr=.3))
def palmier(sd=1,H=8,tip='palm'):
    rg=np.random.default_rng(sd)
    if tip=='feriga':return [coroana(26,1.0,.17,0,(.45,1.35),1.7,sd,seg=36,c1=(.04,.13,.015),c2=(.10,.20,.03))]
    if tip=='cicas':H=1.;tk=.26;n=34;L=1.35;w=.20;k=dict(c1=(.02,.065,.018),c2=(.05,.10,.025),seg=44,pend=.05,asc=.6);ri=(.35,1.4);dr=1.3
    elif tip=='ferigaarb':tk=.17;n=24;L=2.9;w=.62;k=dict(c1=(.03,.10,.015),c2=(.08,.16,.03),seg=34,pend=.2);ri=(.15,1.1);dr=1.5
    else:tk=.20;n=26;L=3.1;w=.72;k=dict(c1=(.03,.09,.015),c2=(.11,.16,.03),seg=44,pend=.75,asc=.55);ri=(-.25,1.25);dr=1.9
    t=np.linspace(0,1,40);ln=.10*H*(1 if tip=='palm' else .25);P=np.stack([ln*t**1.8,0*t,H*t],1);R=tk*(1.25-.45*t)*(1+.07*np.sin(t*40*np.pi));R[0]*=1.35
    V,F=tub(P,R,14);o=[mesh('trunchi',V,F,BARK((.09,.065,.04),(.26,.20,.14)) if tip=='palm' else BARK((.035,.025,.016),(.12,.085,.05)),sm=True),coroana(n,L,w,H*.995,ri,dr,sd,(ln,0),**k)]
    return o
def lepido(sd=1,H=10):   # Lepidodendron: trunchi drept cu cicatrici romboidale, coroana bifurcata cu frunze lungi inguste
    rg=np.random.default_rng(sd);A=Ad();tips=[]
    def b(p,d,L,r,n):
        q=p+d*L;A.add(*tub([p,(p+q)/2+rg.normal(0,.03,3)*L*(n<5),q],[r,r*.85,r*.72],12 if n>3 else 6))
        if n==0:tips.append((p,q,d));return
        if n<3:tips.append((p,q,d))
        u=np.cross(d,rg.normal(0,1,3));u/=np.linalg.norm(u)
        for s in(1,-1):e=d+u*s*.55+np.array([0,0,.12]);e/=np.linalg.norm(e);b(q,e,L*(.62 if n<5 else .22),r*.68,n-1)
    b(np.zeros(3),np.array([0,0,1.]),H*.66,.34*H/10,5);P=[];D=[]
    for p,q,d in tips:
        m=150;t=rg.random((m,1));P.append(p+(q-p)*t);D.append(np.tile(d,(m,1)))
    P=np.concatenate(P);D=np.concatenate(D);n=len(P);a=rg.normal(0,1,(n,3))*.75+D*.55;a/=np.linalg.norm(a,axis=1)[:,None];w=np.cross(a,rg.normal(0,1,(n,3)));w/=np.linalg.norm(w,axis=1)[:,None];l=(.05*H*(.6+.6*rg.random(n)))[:,None];w=w*.0022*H;V=np.stack([P-w,P+w,P+a*l*.6+w*.7-np.array([0,0,1])*l*.08,P+a*l-np.array([0,0,1])*l*.3],1);t=rg.random((n,1));C=np.repeat(np.array((.03,.085,.02))*(1-t)+np.array((.09,.15,.035))*t,4,0)
    B=mat('romb',(.05,.045,.03),(.16,.14,.10),.95,7.,.03);return [A.obj('lemn',B,sm=True),mesh('fr',V.reshape(-1,3),np.arange(n*4).reshape(-1,4),mat('frl',(1,1,1),None,.5,attr=True,tr=.25),C)]
def iarba(n=130,H=.5,R=.16,c1=(.05,.14,.02),c2=(.16,.24,.05),sd=1,spic=0,w=.007,end=None):
    rg=np.random.default_rng(sd);A=Ad();U=Ad()
    for i in range(n):
        a=rg.random()*6.283;r=R*rg.random()**.7;p=np.array([r*np.cos(a),r*np.sin(a),0]);h=H*(.55+.55*rg.random());b=(.10+.55*rg.random())*h*(.35 if spic else 1);a+=rg.normal()*.5;t=np.linspace(0,1,7);Q=p+np.stack([b*t**2*np.cos(a),b*t**2*np.sin(a),h*t*(1-.12*t)],1);s=np.array([-np.sin(a),np.cos(a),0]);ww=w*(1-t)**.6*H/.5;V=np.stack([Q-s*ww[:,None],Q+s*ww[:,None]],1).reshape(-1,3);j=np.arange(6)[:,None]*2;k=rg.random();c=np.array(c1)*(1-k)+np.array(c2)*k;C=c*(1-.35*(1-t[:,None]));
        if end is not None:C=C*(1-t[:,None]*.6)+np.array(end)*t[:,None]*.6
        A.add(V,j+np.array([[0,1,3,2]]),0);A.C[-1]=np.repeat(C,2,0)
        if spic and i%2==0:   # spic de grau
            d=Q[-1]-Q[-2];d/=np.linalg.norm(d)
            for m in range(16):
                f=m/16;u=rg.normal(0,1,3);u-=(u@d)*d;u/=np.linalg.norm(u);c0=Q[-1]+d*f*.085*H/.5;e=d*.8+u*.5;g=np.cross(e,u)*.006;U.add([c0-g,c0+e*.008+u*.006,c0+e*.02,c0+g],[[0,1,2,3]],(.52,.36,.12));U.add([c0+e*.015-g*.1,c0+e*.015+g*.1,c0+e*.09*H/.5,c0+e*.09*H/.5],[[0,1,2,3]],(.60,.45,.18))
    o=[A.obj('iarba',mat('iarba',(1,1,1),None,.5,attr=True,tr=.35))]
    if spic:o.append(U.obj('spic',mat('spic',(1,1,1),None,.6,attr=True,tr=.2)))
    return o
