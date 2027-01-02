# planta.py <nume> <latime> <mostre> : sprite transparent al unei plante
import sys;sys.path.insert(0,'.');from veg import *;import veg,json
n,W,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);S=start();O=[];az=0;el=3
T=dict(
 stejar=lambda:copac(3,10,.42,.16,.98,4,.17,60000),copac2=lambda:copac(8,10,.30,.24,.85,4,.15,50000,(.05,.14,.02),(.13,.23,.04)),mar=lambda:copac(5,6,.45,.18,1.0,4,.24,15000,(.05,.13,.02),(.12,.20,.04),fr=(.55,.015,.012)),
 toamna=lambda:copac(3,10,.42,.16,.98,4,.17,26000,(.42,.10,.012),(.62,.30,.02)),primavara=lambda:copac(3,10,.42,.16,.98,4,.13,26000,(.72,.38,.45),(.86,.66,.70)),iarna=lambda:copac(3,10,.42,.16,.98,4,frunza=False),
 mesteacan=lambda:copac(12,11,.20,.34,.6,4,.11,24000,(.07,.16,.02),(.17,.25,.05),bark=mat('mst',(.10,.09,.08),(.75,.73,.68),.8,5.,.01,stretch=(.35,.35,1.6))),plop=lambda:copac(6,12,.20,.20,.5,2,.14,30000,(.045,.11,.02),(.10,.18,.03),forma='plop'),
 acacia=lambda:copac(7,7,.34,.34,1.0,4,.11,30000,(.05,.10,.02),(.13,.17,.04),forma='acacia',bark=BARK((.07,.05,.035),(.20,.15,.10))),
 brad=lambda:brad(1,12,2.7),brad2=lambda:brad(5,14,2.5),bradnins=lambda:brad(2,12,2.7,zap=1),
 palmier=lambda:palmier(1,7.5),palmier2=lambda:palmier(4,6),ferigaarb=lambda:palmier(2,5,'ferigaarb'),cicas=lambda:palmier(3,1,'cicas'),feriga=lambda:palmier(6,1,'feriga'),lepido=lambda:lepido(3,12),
 iarba=lambda:iarba(150),savana=lambda:iarba(190,.7,.2,(.30,.21,.07),(.52,.39,.16),2),grau=lambda:iarba(110,.9,.22,(.34,.25,.08),(.50,.38,.14),3,1,.005))

def sfera(r,sd=0,k=.25,f=3.,sub=5,sc=(1,1,1),c=(0,0,0),jos=False):
    import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1);V=np.array([v.co for v in b.verts]);F=np.array([[v.index for v in f_.verts] for f_ in b.faces]);d=np.array([noise.fractal(Vector(p*f)+Vector((sd*3.1,1,2)),1.,2.,4) for p in V]);V=V*(1+k*d)[:,None]*r*np.array(sc)+np.array(c);V[:,2]=np.maximum(V[:,2],0) if jos else V[:,2];return V,F
def floare(c,ctr=(.75,.42,.03),sd=1,np_=8):
    rg=np.random.default_rng(sd);A=Ad();Pp=Ad()
    for bx,h,ln in((-.16,.70,-.22),(.03,.95,.04),(.20,.62,.28),(-.02,.45,-.10),(.13,.80,.16)):
        t=np.linspace(0,1,12);by=rg.normal(0,.05);Q=np.stack([bx*.25+(bx*.75+ln*.25)*t**1.5,by*t,h*t],1);A.add(*tub(Q,.011*(1.2-.5*t),7),(.06,.16,.02))
        for q in(.18,.34,.52):
            p=np.array([np.interp(q,t,Q[:,i]) for i in range(3)]);a=rg.random()*6.28;u=np.array([np.cos(a),np.sin(a)*.6,.55]);u/=np.linalg.norm(u);w=np.cross(u,[0,0,1]);w/=np.linalg.norm(w);L=.20*(1.2-q);s=np.linspace(0,1,8);M=p+u*(L*s)[:,None]-np.array([0,0,1])*(L*.45*s**2)[:,None];wd=.045*np.sin(np.pi*np.clip(s*.92+.04,0,1))**.8;V=np.stack([M-w*wd[:,None]+[0,0,.008],M,M+w*wd[:,None]+[0,0,.008]],1).reshape(-1,3);i=np.arange(7)[:,None]*3;A.add(V,np.concatenate([i+np.array([[0,1,4,3]]),i+np.array([[1,2,5,4]])]),(.07,.19,.025))
        d=np.array([ln*.7,-.75,.55]);d/=np.linalg.norm(d);u=np.cross(d,[0,0,1]);u/=np.linalg.norm(u);v=np.cross(u,d);o=Q[-1]
        for ring,(m,L,lift) in enumerate(((np_+5,.155,.10),(np_,.12,.30))):
            for j in range(m):
                a=(j+.5*ring)/m*6.283+rg.normal()*.05;e=u*np.cos(a)+v*np.sin(a);w=np.cross(d,e);s=np.linspace(0,1,9);M=o+d*.012+e*(L*s)[:,None]+d*((lift*L*np.sin(s*2.2))-.03*ring*0)[:,None];wd=.040*np.sin(np.pi*np.clip(.10+s*.84,0,1))**.65*(1+.1*rg.normal());V=np.stack([M-w*wd[:,None]+d*.010,M-d*.002,M+w*wd[:,None]+d*.010],1).reshape(-1,3);i=np.arange(8)[:,None]*3;k=(.72+.34*s)[:,None]*(.9+.2*rg.random());C=np.clip(np.array(c)*k,0,.95);Pp.add(V,np.concatenate([i+np.array([[0,1,4,3]]),i+np.array([[1,2,5,4]])]),0);Pp.C[-1]=np.repeat(C,3,0)
        for j in range(90):
            r=.034*np.sqrt((j+.5)/90);a=j*2.39996;p=o+d*(.022+.014*(1-(r/.034)**2))+u*r*np.cos(a)+v*r*np.sin(a);V,F=tub([p,p+d*.010],[.0035,.0028],5);Pp.add(V,F,np.array(ctr)*(.6+.6*rg.random()))
    return [A.obj('tul',mat('tul',(1,1,1),None,.5,attr=True,tr=.2),sm=True),Pp.obj('pet',mat('pet',(1,1,1),None,.45,attr=True,tr=.35),sm=True)]
def kelp(sd=1):
    rg=np.random.default_rng(sd);A=Ad();B=Ad()
    for k in range(4):
        h=.75+.45*rg.random();bx=(k-1.5)*.10;ph=rg.random()*6;t=np.linspace(0,1,24);Q=np.stack([bx+.05*np.sin(t*5+ph)*t,.06*np.cos(t*4+ph)*t+rg.normal()*.05,h*t],1);A.add(*tub(Q,.008*(1.2-.6*t),6),(.16,.13,.03))
        for j in range(3,24,2):
            p=Q[j];a=j*2.4+ph;L=.24*(1-.35*j/24);u=np.array([np.cos(a),np.sin(a)*.6,.75]);u/=np.linalg.norm(u);w=np.cross(u,rg.normal(0,1,3));w/=np.linalg.norm(w);n=np.cross(u,w);s=np.linspace(0,1,28);M=p+u*(L*s)[:,None]+n*(.020*np.sin(s*9+j))[:,None]+np.array([.05*np.sin(ph+j),0,0])*(s**2)[:,None];wd=.021*np.sin(np.pi*np.clip(.06+s*.92,0,1))**.7;rf=n*(.010*np.sin(s*26))[:,None];V=np.stack([M-w*wd[:,None]+rf,M,M+w*wd[:,None]-rf],1).reshape(-1,3);i=np.arange(27)[:,None]*3;B.add(V,np.concatenate([i+np.array([[0,1,4,3]]),i+np.array([[1,2,5,4]])]),np.array((.20,.19,.035))*(1-(.5*rg.random()))+np.array((.03,.10,.01))*rg.random());V,F=sfera(.012,0,0,1,2,(1,1,1.3),p+u*.012);A.add(V,np.c_[F,F[:,2]],(.26,.20,.05))
    return [A.obj('tul',mat('tk',(1,1,1),None,.4,attr=True),sm=True),B.obj('lam',mat('lk',(1,1,1),None,.35,attr=True,tr=.45),sm=True)]
def coral(c,sd=1,creier=True):
    rg=np.random.default_rng(sd);A=Ad()
    def b(p,d,r,L,lv):
        m=5;P=[p];D=d
        for i in range(m):D=D+rg.normal(0,.10,3)+np.array([0,0,.06]);D/=np.linalg.norm(D);P.append(P[-1]+D*L/m)
        R=r*np.linspace(1,.78,m+1)
        if lv==4:P.append(P[-1]+D*r*.7);R=np.r_[R,r*.25]
        V,F=tub(P,R,9);t=(np.repeat(np.linspace(0,1,len(P)),9)*.25+lv*.19)[:,None];A.add(V,F,0);A.C[-1]=np.array(c)*(1-.55*t)+np.array((.90,.80,.72))*.55*t
        if lv<4:
            for j in range(3 if lv<2 else 2):a=j*2.3+rg.random()*2;u=np.cross(D,[.3,.9,.2]);u/=np.linalg.norm(u);w=np.cross(D,u);e=D+(u*np.cos(a)+w*np.sin(a))*(.75+.25*rg.random());b(P[m-(j%2)],e/np.linalg.norm(e),r*.76,L*.82,lv+1)
    for i in range(3):a=i*2.1;b(np.array([.10*np.cos(a)-.08,.07*np.sin(a),0]),np.array([.45*np.cos(a),.45*np.sin(a),1.]),.045,.22,0)
    o=[A.obj('cor',mat('cor',(1,1,1),(.72,.72,.72),.7,60,.008,attr=True,sss=.25),sm=True)]
    if creier:V,F=sfera(.20,2,.05,2.,5,(1,.9,.72),(.34,-.06,.06),jos=True);o.append(mesh('cre',V,np.c_[F,F[:,2]],mat('cre',(.50,.27,.12),(.24,.12,.06),.75,24,.05),sm=True))
    return o
def stroma():
    o=[]
    for i,(x,y,r,h) in enumerate(((-.42,.05,.26,1.05),(.06,-.08,.36,1.35),(.52,.08,.24,.9),(-.12,.3,.25,1.1))):
        V,F=sfera(r,i,.10,2.6,5,(1,1,h),(x,y,r*.35),jos=True);o.append(mesh('st',V,np.c_[F,F[:,2]],mat('st%d'%i,(.20,.16,.11),(.42,.35,.26),.9,9,.05,stretch=(.25,.25,3.2)),sm=True))
    return o
def charnia():
    A=Ad();t=np.linspace(0,1,20);A.add(*tub(np.stack([.03*np.sin(t*2),0*t,t*1.0],1),.018*(1.2-t),8),(.50,.28,.20));V,F=sfera(.07,1,.08,2,3,(1,1,.35),(0,0,.015));A.add(V,np.c_[F,F[:,2]],(.42,.24,.17))
    for j in range(20):
        z=.13+.84*j/20;L=.25*np.sin(np.pi*(.16+.80*j/20))**.8
        for s in(1,-1):
            zz=z+(.02 if s>0 else 0);q=np.linspace(0,1,9);Q=np.stack([s*L*q,-.02*np.sin(q*3),zz+L*.55*q+.02*q*q],1);V,F=tub(Q,.024*np.sin(np.pi*np.clip(.18+q*.80,0,1))**.6,10);V[:,1]*=.55;V=V*(1+.0);A.add(V,F,0);A.C[-1]=np.repeat((np.array((.62,.36,.26))*(1-q[:,None]*.35)+np.array((.75,.55,.42))*q[:,None]*.35),10,0)
    return [A.obj('ch',mat('ch',(1,1,1),(.80,.78,.76),.6,70,.006,attr=True,sss=.25),sm=True)]
def muschi():
    rg=np.random.default_rng(3);V,F=sfera(.5,1,.14,2.2,5,(1,.5,.36),(0,0,0),jos=True);o=[mesh('mv',V,np.c_[F,F[:,2]],mat('mv',(.03,.07,.012),(.08,.14,.02),.95,18,.05),sm=True)];i=rg.choice(len(V),5200);P=V[i];n=P*[1,4,11];n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;v,f,C=veg.frunze(P,n,.045,rg,(.05,.14,.015),(.16,.26,.04),.3);o.append(mesh('mf',v,f,mat('mf',(1,1,1),None,.6,attr=True,tr=.3),C));A=Ad()
    for k in range(70):
        p=P[rg.integers(len(P))]
        if p[2]<.03:continue
        h=.10+.09*rg.random();q=p+[rg.normal()*.02,rg.normal()*.02,h];A.add(*tub([p,(p+q)/2+[.006,0,0],q],[.0035,.003,.0025],5),(.25,.12,.04));V,F=sfera(.011,0,0,1,1,(1,1,1.7),q);A.add(V,np.c_[F,F[:,2]],(.34,.17,.05))
    return o+[A.obj('sp',mat('sp',(1,1,1),None,.5,attr=True),sm=True)]
def cooksonia():
    rg=np.random.default_rng(5);A=Ad()
    def b(p,d,L,r,n):
        q=p+d*L;A.add(*tub([p,(p+q)/2+rg.normal(0,.01,3),q],[r,r*.9,r*.8],7),np.array((.10,.20,.04))*(.8+.4*rg.random()))
        if n==0:V,F=sfera(.022,0,0,1,2,(1,1,.75),q+d*.014);A.add(V,np.c_[F,F[:,2]],(.42,.25,.07));return
        u=np.cross(d,rg.normal(0,1,3));u/=np.linalg.norm(u)
        for s in(1,-1):e=d+u*s*.38;e/=np.linalg.norm(e);b(q,e,L*.72,r*.8,n-1)
    for i in range(16):a=i*2.4;r=.30*np.sqrt(i/16);b(np.array([r*np.cos(a),.5*r*np.sin(a),0]),np.array([.25*np.cos(a),.15*np.sin(a),1.]),.20*(.7+.5*rg.random()),.010,2+(i%3>0))
    return [A.obj('ck',mat('ck',(1,1,1),None,.5,attr=True,sss=.1),sm=True)]
T.update(floare_roz=lambda:floare((.85,.20,.42)),floare_rosu=lambda:floare((.70,.03,.02),sd=4),floare_galben=lambda:floare((.90,.58,.03),(.45,.18,.03),sd=3),floare_mov=lambda:floare((.38,.20,.68),sd=5),floare_alb=lambda:floare((.88,.87,.82),sd=6),kelp=kelp,coral_roz=lambda:coral((.78,.20,.16)),coral_portocaliu=lambda:coral((.85,.40,.08),3),coral_mov=lambda:coral((.45,.18,.55),5),stroma=stroma,charnia=charnia,muschi=muschi,cooksonia=cooksonia)
O=T[n]()
for o in O:S.collection.objects.link(o)
V=np.concatenate([np.array([o.matrix_world@Vector(v) for v in o.bound_box]) for o in O]);co=[]
for o in O:a=np.empty(len(o.data.vertices)*3,'f4');o.data.vertices.foreach_get('co',a);co.append(a.reshape(-1,3))
co=np.concatenate(co);e=math.radians(el);X=co[:,0];Y=co[:,2]*math.cos(e)+co[:,1]*math.sin(e);x0,x1,y0,y1=X.min(),X.max(),Y.min(),Y.max();w=(x1-x0)*1.03;h=(y1-y0)*1.02;w=max(w,h*.25);H=int(W*h/w)
if H>1100:W=int(W*1100/H);H=1100
cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;cd.type='ORTHO';cd.ortho_scale=max(w,h);cy=(y0+y1)/2;k.location=((x0+x1)/2,-60*math.cos(e)-cy*math.sin(e)*0,cy/math.cos(e)+60*math.sin(e));k.rotation_euler=(math.pi/2-e,0,0);cd.clip_end=500
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;N=w_.node_tree;E=N.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/l/sky.hdr');N.links.new(E.outputs[0],N.nodes['Background'].inputs[0]);N.nodes['Background'].inputs[1].default_value=1.05
s=bpy.data.lights.new('s','SUN');s.energy=5.2;s.angle=.03;s.color=(1,.94,.84);so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.55,-.62,.80)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
R=S.render;R.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.cycles.transparent_max_bounces=8;R.film_transparent=True;R.resolution_x=W;R.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.35;R.image_settings.color_mode='RGBA';R.filepath=f'out/{n}.png';bpy.ops.render.render(write_still=True)
sus=(-y0)/h if y0<0 else 0;json.dump(dict(w=W,h=H,H=float(y1),px=float((0-x0)/(x1-x0)*.97+.015),py=float(1-(0-y0+h*.01)/h)),open(f'out/{n}.json','w'));print(n,W,H)
