# sect.py <latime> <mostre> nume... : sectiuni anatomice modelate (dinte taiat, dinte intreg, os, gingie, ochi)
import sys,math,numpy as np
NM=sys.argv[3:];W0,SM0=sys.argv[1],sys.argv[2];src=open('gura.py').read();i=src.index("if LB:OPEN");pre=src[:i].replace("fel,W,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])","fel,W,SM='x',int(W0),int(SM0)")
T_OUT=[[-88,0],[-103,-50],[-100,-110],[-78,-165],[-48,-180],[-22,-166],[0,-152],[22,-166],[48,-180],[78,-165],[100,-110],[103,-50],[88,0],[84,60],[78,130],[66,200],[54,222],[42,200],[30,120],[14,62],[0,52],[-14,62],[-30,120],[-42,200],[-54,222],[-66,200],[-78,130],[-84,60]]
T_DEN=[[-84,4],[-85,-50],[-79,-104],[-60,-141],[-40,-150],[-20,-138],[0,-127],[20,-138],[40,-150],[60,-141],[79,-104],[85,-50],[84,4],[0,40]]
T_PULP=[[-40,-20],[-44,-70],[-28,-100],[0,-88],[28,-100],[44,-70],[40,-20],[38,40],[50,120],[57,198],[51,202],[40,130],[20,30],[0,20],[-20,30],[-40,130],[-51,202],[-57,198],[-50,120],[-38,40]]
def out(n,x0,x1,y0,y1,ex=0,alpha=True):
    cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';cd.ortho_scale=max(x1-x0,y1-y0)/100;c.location=(((x0+x1)/2-500)/100,-40,(300-(y0+y1)/2)/100);c.rotation_euler=(math.pi/2,0,0);cd.clip_end=200
    w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,1,1);w_.node_tree.nodes['Background'].inputs[1].default_value=.45
    r=S.render;m=max(x1-x0,y1-y0);r.resolution_x=int(W*(x1-x0)/m);r.resolution_y=int(W*(y1-y0)/m);r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.film_transparent_glass=True;r.film_transparent=alpha;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=ex;r.image_settings.color_mode='RGBA';r.filepath=f's_{n}.png';bpy.ops.render.render(write_still=True);print('gata',n)
def ar(loc,E,sz,c=(1,1,1),tg=(0,0,0)):
    L=bpy.data.lights.new('a','AREA');L.energy=E;L.size=sz;L.color=c;o=bpy.data.objects.new('a',L);o.location=loc;o.rotation_euler=(Vector(loc)-Vector(tg)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
def camp(x0,x1,y0,y1,q):
    global X,Y,q_,o0;q_=q;o0=(x0,y0);X,Y=np.meshgrid(np.arange(x0,x1+q,q),np.arange(y0,y1+q,q),indexing='ij')
def sd(P,cr=True):
    P=crom(P) if cr else np.array(P,float);m=np.zeros(X.shape,bool);r,c=polygon((P[:,0]-o0[0])/q_,(P[:,1]-o0[1])/q_,X.shape);m[r,c]=True;return (edt(~m)-edt(m))*q_
ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def zg(s,an=1):
    z=gf(rg.normal(0,1,X.shape),(s,s*an));return z/z.std()
def camphf(H,C,keep,m):
    n,k=X.shape;V=w(X,Y,-H).reshape(-1,3);F=grila(n,k);F=F[keep.ravel()[F].all(1)];us=np.unique(F);mp=np.full(n*k,-1);mp[us]=np.arange(len(us));return mesh(V[us],mp[F],m,C.reshape(-1,3)[us])
def tub(P,R,m,k=20):
    P=np.array(P,float);P=np.array([P[0]]+[p for p in P]+[P[-1]]);o=[]
    for i in range(1,len(P)-2):
        for t in np.linspace(0,1,10,endpoint=False):a,b,c,d=P[i-1],P[i],P[i+1],P[i+2];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    P=np.array(o+[P[-1]]);R=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,np.size(R)) if np.size(R)>1 else [0,1],R if np.size(R)>1 else [R,R]);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;u=np.cross(d,[.05,.05,1.]);u/=np.linalg.norm(u,axis=1)[:,None];v=np.cross(d,u);a=np.arange(k)/k*2*np.pi
    V=P[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*u[:,None]+np.sin(a)[None,:,None]*v[:,None]);mesh(w(V[...,0],V[...,1],V[...,2]),grila(len(P),k,True),m)
def lum():ar((-5,-12,7),900,3,(1,.95,.88));ar((8,-9,1),260,5,(.85,.92,1));ar((0,-14,-2),160,4)
AT=lambda P:[[500+a,300+b] for a,b in P]
for n in NM:
    exec(pre)
    if n=='dinte_s':
        camp(385,615,110,530,1.0);o_,d_,p_=sd(AT(T_OUT)),sd(AT(T_DEN)),sd(AT(T_PULP));root=Y>302;den=(d_<0)|(root&(o_<-2.5));e=12*ss(0,-7,o_)
        z1,z2=zg(1.3),zg(7);fib=np.sin(np.arctan2(Y-245,X-500)*120+zg(5)*1.2)*.5+.5
        C=np.array((.80,.78,.70))*(1+.02*z2[...,None]);kd=ss(1.2,-1.2,np.where(root,np.minimum(d_,o_+3),d_))[...,None];C=C*(1-kd)+(np.array((.72,.50,.23))*(1+.05*z2+.05*z1+.10*(fib-.5))[...,None])*kd
        cem=(root&(o_>-6))[...,None];C=np.where(cem,np.array((.66,.47,.27)),C)
        H=e-2.2*kd[...,0]+.35*z1*kd[...,0]+.5*(fib-.5)*kd[...,0];kp=ss(1.5,-2.5,p_);H-=26*kp*ss(0,-14,p_)+6*kp;C=C*(1-kp[...,None])+np.array((.55,.11,.10))*(1+.10*z2+.05*z1)[...,None]*kp[...,None];C*=1-.35*np.exp(-(p_/2.5)**2)[...,None]*(p_>-4)[...,None]
        camphf(H,C,o_<1,M((.8,.7,.5),.28,.25,(.9,.6,.35),coat=.35,cr=.2,vc=True))
        for s in(-1,1):
            for off,c in((-6,(.55,.02,.03)),(0,(.85,.62,.16)),(6,(.07,.13,.50))):
                tub([(500+s*54+off*.5,300+222,-2),(500+s*53+off*.5,300+196,-2),(500+s*44+off*.6,420,-3),(500+s*30+off,330,-2),(500+s*24+off,270,-3),(500+s*(14+(off+6)*2.2),222,-1)],[2.6,2.7,2.8,2.4,1.2],M(c,.25,.2,coat=.7),12)
                for a in(-1,1):tub([(500+s*25+off,278,-3),(500+s*(22+a*8)+off,250,-1),(500+s*(20+a*17)+off*1.2,226,1)],[1.5,1.2,.5],M(c,.25,.2,coat=.7),8)
        lum();out(n,385,615,110,530,.1)
    if n=='dinte_i':
        camp(385,615,110,530,1.0);o_=sd(AT(T_OUT));dd=np.maximum(-o_,0);H=70*(1-np.exp(-dd/24));crn=ss(8,-4,Y-300);H+=crn*(6*ss(0,30,dd));H-=10*np.exp(-((X-500)/16)**2)*ss(215,150,Y)*crn+4*np.exp(-((X-500)/22)**2)*crn*ss(290,200,Y);H=gf(H,2.0);z2=zg(7);z3=zg(1.2,8);C=np.array((.80,.775,.69))*(1+.015*z2[...,None]);r_=(1-crn)[...,None];C=C*(1-r_)+np.array((.70,.52,.30))*(1+.05*z2+.04*z3)[...,None]*r_;H-=1.2*np.exp(-((Y-302)/3)**2)
        camphf(H,C,o_<1,M((.8,.7,.5),.22,.25,(.9,.6,.35),coat=.55,cr=.10,vc=True));lum();out(n,385,615,110,530,.1)
    if n=='os':   # os spongios, in sectiune (se repeta pe orizontala)
        camp(0,1000,0,420,1.6);pts=np.c_[rg.uniform(0,1000,620),rg.uniform(0,420,620)];pts=np.r_[pts,pts+[1000,0],pts-[1000,0]];from scipy.spatial import cKDTree as KD
        yy=Y+zg(6)*3;xx=X;d2=KD(pts).query(np.stack([xx.ravel(),yy.ravel()],1),3)[0];b=(d2[:,1]-d2[:,0]).reshape(X.shape);t=ss(1.5,12,b)*ss(10,46,Y);z=zg(1.5);z2=zg(12);H=-30*t+1.0*z+2.5*ss(1.5,0,b);C=np.array((.74,.60,.40))*(1+.05*z2+.03*z)[...,None];C=C*(1-t[...,None])+np.array((.33,.11,.07))*(1+.1*z2)[...,None]*t[...,None]
        camphf(H,C,X>-1,M((.7,.5,.3),.5,.3,(1,.5,.3),coat=.15,cr=.3,vc=True));ar((-3,-12,9),900,3,(1,.95,.88),(0,0,1));ar((8,-9,1),260,6);out(n,2,998,2,418,.05,False)
    if n=='gingie':
        camp(0,1000,0,160,1.2);z=zg(5);z2=zg(20);st=zg(2.2);H=3*z2-1.6*np.maximum(0,-st-.6);C=np.array((.66,.245,.235))*(1+.05*z2+.03*z)[...,None]
        for k in range(26):
            x=rg.uniform(0,1000);yv=rg.uniform(50,160);
            for j in range(90):
                x+=rg.normal(1.5,2.2);yv-=rg.uniform(0,1.2);i_=int(x/1.2)%X.shape[0];j_=int(np.clip(yv/1.2,0,X.shape[1]-1));C[max(0,i_-1):i_+1,max(0,j_):j_+1]*=np.array((.9,.72,.72))
        C=np.stack([gf(C[...,c],.7) for c in range(3)],-1);camphf(H,C,X>-1,M((.6,.2,.2),.26,.45,coat=.6,cr=.15,vc=True));ar((-3,-12,9),900,3,(1,.95,.88));ar((8,-9,1),260,6);out(n,2,998,2,158,.1,False)
    if n=='ochi':   # ochiul taiat pe mijloc (emisfera din spate)
        ex,ey,R=560,320,165;cxn,rc=457,82;a=np.linspace(0,2*np.pi,241)[:-1]
        def emis(r,cx,a0,a1,m,d=0,inv=1):   # suprafata de rotatie in jurul axei optice (x), doar jumatatea din spate
            th=np.linspace(a0,a1,120);ph=np.linspace(0,np.pi,90);T_,P_=np.meshgrid(th,ph,indexing='ij');return mesh(w(cx+r*np.cos(T_),ey+r*np.sin(T_)*np.cos(P_),d+r*np.sin(T_)*np.sin(P_)),grila(120,90),m)
        sc=M((.80,.76,.70),.3,.4,coat=.5);a_s=math.pi-.50
        # fata taiata: inele subtiri (sclera, coroida, retina)
        def inel(r0,r1,a1,m,h=0):
            th=np.linspace(-a1,a1,300);rr=np.linspace(r0,r1,5);T_,Q=np.meshgrid(th,rr,indexing='ij');mesh(w(ex+Q*np.cos(T_),ey+Q*np.sin(T_),-h-1.5*np.sin((Q-r0)/(r1-r0)*np.pi)),grila(300,5),m)
        inel(R-9,R,a_s,sc);inel(R-15,R-9,2.3,M((.26,.045,.03),.4,.3,coat=.4));inel(R-22,R-15,2.15,M((.78,.36,.18),.35,.5,coat=.5))
        # retina concava, cu vase si pata nervului
        th=np.linspace(0,2.25,420);ph=np.linspace(0,np.pi,420);T_,P_=np.meshgrid(th,ph,indexing='ij');r=R-22;V=w(ex+r*np.cos(T_),ey+r*np.sin(T_)*np.cos(P_),r*np.sin(T_)*np.sin(P_));z=gf(rg.normal(0,1,T_.shape),6);z/=z.std();C=np.array((.66,.20,.085))*(1+.06*z)[...,None]
        U_=T_*np.cos(P_);Vv=T_*np.sin(P_);nd=np.sqrt((U_-.10)**2+(Vv-.25)**2);C=C+(np.array((.90,.66,.36))-C)*ss(.15,.12,nd)[...,None]
        def vas(u,v,an,l,wv,c):
            for k in range(int(l/.012)):
                an+=rg.normal(0,.10);u+=math.cos(an)*.012;v+=math.sin(an)*.012;wd=wv*(1-k*.012/l*.75);m_=ss(wd*1.3,wd*.6,np.sqrt((U_-u)**2+(Vv-v)**2));C[:]=C*(1-m_[...,None])+np.array(c)*m_[...,None]
                if rg.random()<.05 and l>.35:vas(u,v,an+rg.choice([-1,1])*.6,l*.55,wv*.65,c)
        for an,c in((1.9,(.36,.02,.02)),(1.2,(.28,.02,.05)),(-1.4,(.36,.02,.02)),(2.7,(.28,.02,.05)),(.5,(.36,.02,.02)),(-2.5,(.30,.02,.04))):vas(.10,.25,an,1.5,.020,c)
        mesh(V,grila(420,420),M((.6,.2,.1),.35,.35,coat=.6,cr=.12,vc=True),C);emis(R,ex,0,a_s,sc)
        # corp ciliar, iris (spate), cristalin, cornee
        for s in(-1,1):
            tub([(452,ey+s*84,8),(466,ey+s*104,6),(484,ey+s*116,6)],[7,15,5],M((.45,.12,.09),.35,.4,coat=.5,bump=.3,sc=30));tub([(472,ey+s*50,4),(470,ey+s*72,4),(466,ey+s*96,4)],[1.2,1,1],M((.85,.85,.85),.2,.3),8)
        lens=M((.95,.90,.74),.05,.0,coat=1);lens.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.62;th=np.linspace(0,np.pi,90);T_,P_=np.meshgrid(th,np.linspace(0,np.pi,90),indexing='ij');mesh(w(473+np.cos(T_)*21,ey+np.sin(T_)*np.cos(P_)*52,np.sin(T_)*np.sin(P_)*52),grila(90,90),lens)
        rr=np.linspace(0,1,40);T_,Q=np.meshgrid(np.linspace(0,2*np.pi,120),rr,indexing='ij');mesh(w(473+np.cos(T_)*21*Q,ey+np.sin(T_)*52*Q,-3-4*np.sqrt(1-Q**2)),grila(120,40),lens)
        co=M((.72,.88,.96),.03,.0,coat=1);co.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.38;T_,P_=np.meshgrid(np.linspace(1.80,np.pi,70),np.linspace(0,np.pi,90),indexing='ij');mesh(w(cxn+rc*np.cos(T_),ey+rc*np.sin(T_)*np.cos(P_),rc*np.sin(T_)*np.sin(P_)),grila(70,90),co)
        T_,Q=np.meshgrid(np.linspace(1.80,2*np.pi-1.80,200),np.linspace(rc-7,rc,5),indexing='ij');cm=M((.80,.90,.95),.08,.3,coat=1);mesh(w(cxn+Q*np.cos(T_),ey+Q*np.sin(T_),-1-2*np.sin((Q-rc+7)/7*np.pi)),grila(200,5),cm)
        # nerv optic cu teaca, muschi
        tub([(ex+R-12,ey+22,10),(ex+R+40,ey+19,8),(ex+R+82,ey+9,6)],[16,18,18],M((.78,.58,.30),.35,.45,coat=.4,bump=.25,sc=10),40)
        for s in(-1,1):
            P=[(ex-92,ey+s*(R-26),0),(ex-30,ey+s*(R+6),2),(ex+60,ey+s*(R+2),4),(ex+R-10,ey+s*(R*.62),6),(ex+R+82,ey+s*(R*.30),8)]
            for k in range(13):
                f=(k-6)/6;q=[(p[0]+f*3,p[1]+s*f*w_*.8,p[2]+math.sqrt(1-f*f*.9)*-w_*.5) for p,w_ in zip(P,(5,13,19,20,11))];tub(q,[2.0,3.2,4.0,4.0,2.2],M((.50+.06*rg.random(),.09,.075),.38,.4,coat=.35),10)
        # grasime/orbita simplificata lipseste intentionat
        lum();out(n,370,815,140,505,.15)
