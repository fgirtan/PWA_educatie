# gura.py <lapte|definitivi|limba> <latime> <mostre> : gura deschisa modelata, in coordonatele modulelor (x 0..1000, y in jos)
import bpy,sys,math,json,bmesh,numpy as np
from mathutils import noise,Vector
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
from skimage.draw import polygon
fel,W,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);LB=fel=='limba';rg=np.random.default_rng(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def M(c,r=.4,sss=.3,rad=(1,.35,.2),coat=0,cr=.1,bump=0,sc=40,c2=None,vc=False):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=rad;b.inputs['Subsurface Scale'].default_value=.05;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=cr
    if vc:a=n.new('ShaderNodeVertexColor');a.layer_name='C';l.new(a.outputs[0],b.inputs['Base Color'])
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=6;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],t.inputs['Vector'])
    if c2:x=n.new('ShaderNodeValToRGB');x.color_ramp.elements[0].color=(*c,1);x.color_ramp.elements[1].color=(*c2,1);x.color_ramp.elements[0].position=.35;x.color_ramp.elements[1].position=.68;l.new(t.outputs[0],x.inputs[0]);l.new(x.outputs[0],b.inputs['Base Color'])
    if bump:u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.012;l.new(t.outputs[0],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    return m
def w(x,y,d):return np.stack([(np.asarray(x)-500)/100,np.asarray(d)/100,(300-np.asarray(y))/100],-1)   # d = adancime spre spate
def mesh(V,F,m,C=None):
    V=V.reshape(-1,3);me=bpy.data.meshes.new('o');me.from_pydata(V.tolist(),[],F.tolist() if hasattr(F,'tolist') else F);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if C is not None:a=me.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C.reshape(-1,3),np.ones(len(V))].ravel())
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=bpy.data.objects.new('o',me);S.collection.objects.link(o);return o
def grila(n,k,inch=False):
    i=np.arange(n-1)[:,None]*k;j=np.arange(k if inch else k-1)[None];return np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4)
def crom(P,n=14):
    P=np.array(P,float);o=[];N=len(P)
    for i in range(N):
        a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
if LB:OPEN=[[500+262*math.cos(a),354+170*math.sin(a)] for a in np.linspace(0,2*math.pi,16,endpoint=False)];LIPS=[[200,352],[250,240],[378,168],[458,156],[500,170],[542,156],[622,168],[750,240],[800,352],[750,470],[640,548],[500,568],[360,548],[250,470]]
else:OPEN=[[140,300],[228,190],[360,132],[500,122],[640,132],[772,190],[860,300],[772,414],[640,468],[500,480],[360,468],[228,414]];LIPS=[[92,300],[196,168],[330,100],[440,80],[500,94],[560,80],[670,100],[804,168],[908,300],[804,446],[660,510],[500,528],[340,510],[196,446]]
q=2.5;xs=np.arange(-470,1470,q);ys=np.arange(-330,860,q);X,Y=np.meshgrid(xs,ys,indexing='ij')
def sd(P):
    P=crom(P);m=np.zeros(X.shape,bool);r,c=polygon((P[:,0]+470)/q,(P[:,1]+330)/q,X.shape);m[r,c]=True;return (edt(~m)-edt(m))*q
dO,dL=sd(OPEN),sd(LIPS);ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
u=np.clip(dO/(dO-dL+1e-6),0,1);u=np.where(dL>0,1,np.where(dO<0,0,u));dy=145 if LB else 0;oy=10 if LB else 0
# fata
cx,cy=500,(330 if LB else 200);H=430*np.sqrt(np.clip(1-((X-cx)/(520 if LB else 1150))**2-((Y-cy)/(470 if LB else 900))**2*.9,0,1))-430
G=lambda x,y,a,b:np.exp(-((X-x)/a)**2-((Y-y)/b)**2)
H+=16*np.exp(-np.maximum(dL,0)/34)+30*G(500,LIPS[11][1]+95,95,52)-10*G(500,LIPS[11][1]+30,120,18)
yb=LIPS[4][1];H+=(7*(G(478,yb-38,9,40)+G(522,yb-38,9,40))-7*G(500,yb-38,9,40))
for s in(-1,1):H-=7*np.exp(-((X-500-s*(150+ (Y-yb+40)*.9))/46)**2)*ss(-160,-20,Y-yb)*(1-ss(20,160,Y-yb))*(dL>0)
yn=yb-100;ns=150*np.sqrt(np.clip(1-((X-500)/84)**2-((Y-yn+62)/80)**2,0,1))**.8;
for s in(-1,1):ns=np.maximum(ns,95*np.sqrt(np.clip(1-((X-500-s*72)/38)**2-((Y-yn+40)/42)**2,0,1))**.8)
ns=np.maximum(ns,120*np.exp(-((X-500)/48)**2)*ss(20,-90,Y-yn+70));ns=gf(ns,3.2)
for s in(-1,1):ns-=70*np.exp(-(((X-500-s*41)/20)**2+((Y-yn+12-.0)/12)**2)**2)
H+=ns
ang=np.arctan2(Y-310,X-500);cr=np.sin(ang*150+6*np.sin(ang*9))*.5+.5
lb=np.where((dL<0)&(dO>0),1,0.);prof=54*np.sin(np.pi*np.clip(.16+.80*u,0,1))**.75
H=np.where(dL<0,H+gf(prof*(dL<0),1.2)-gf((cr**3)*1.6*lb,.6),H)
H=np.where(dO<0,H-150*(1-np.exp(dO/9.)),H);H=gf(H,1.1)
nz=gf(rg.normal(0,1,X.shape),5);nz/=nz.std();sk=np.array((.76,.43,.285));C=sk*(1+.014*nz[...,None])
bl=sum(G(500+s*(300 if LB else 430),LIPS[0][1]-130,95,75) for s in(-1,1));C=C*(1-.35*bl[...,None]*np.array((.05,.55,.55)));C=C*(1-.25*np.exp(-np.maximum(dL,0)/12)[...,None]*np.array((.1,.5,.45)))
k=ss(6,-6,dL)[...,None];lip=np.array((.58,.155,.14))*(1+.05*nz[...,None])*(1-.14*(cr**2)[...,None]);C=C*(1-k)+lip*k;k=ss(6,-16,dO)[...,None];C=C*(1-k)+np.array((.34,.045,.05))*k
for s in(-1,1):C*=1-.6*np.exp(-(((X-500-s*41)/18)**2+((Y-yn+12)/11)**2)**2)[...,None]
keep=(dO>-24)&(H>-300 if LB else H>-425);V=w(X,Y,-H-60);n,kk=X.shape;F=grila(n,kk);F=F[keep.ravel()[F].all(1)];us=np.unique(F);mp=np.full(n*kk,-1);mp[us]=np.arange(len(us));mesh(V.reshape(-1,3)[us],mp[F],M(tuple(sk),.42,.35,coat=.10,cr=.35,bump=.16,sc=14,vc=True),C.reshape(-1,3)[us])
# cavitatea: cer, obraji, fundul gatului si omusorul
a=np.linspace(0,2*np.pi,121)[:-1];U=np.linspace(0,1,50);OC=(500,354 if LB else 300);RX,RY=(292,196) if LB else (395,208)
V=np.stack([w(OC[0]+RX*np.cos(a)*max(0,math.cos(v*1.5708))**.55,OC[1]+RY*np.sin(a)*max(0,math.cos(v*1.5708))**.55,-10+430*math.sin(v*1.5)+0*a) for v in U]);ck=np.clip(1.05-U*1.15,.04,1)[:,None,None]**1.4;mesh(V,grila(50,120,True),M((.42,.085,.085),.34,.3,coat=.35,cr=.3,bump=.12,sc=6,vc=True),np.array((.46,.095,.09))*ck*np.ones((50,120,1)))
uy=268 if LB else 262;P=[];
for v in np.linspace(0,1,24):P.append(w(500+(20-5*v)*np.cos(a)*(1 if v<.8 else math.sqrt(max(0,1-((v-.8)/.2)**2))),uy-58+v*72+0*a,330+18*np.sin(a)))
mesh(np.stack(P),grila(24,120,True),M((.42,.10,.10),.3,.4,coat=.5))
for s in(-1,1):   # stalpii gatului
    P=[]
    for v in np.linspace(0,1,40):
        an=v*1.5;cxx,cyy=500+s*(12+130*math.sin(an)),uy-62+150*(1-math.cos(an));P.append(w(cxx+16*np.cos(a)*math.cos(an)+0,cyy+16*np.cos(a)*math.sin(an),318-20*v+26*np.sin(a)))
    mesh(np.stack(P),grila(40,120,True),M((.30,.06,.06),.3,.4,coat=.5))
# limba
xs2=np.linspace(-1,1,260);ys2=np.linspace(-1,1,260);A_,B_=np.meshgrid(xs2,ys2,indexing='ij');R=np.sqrt(A_*A_+B_*B_)+1e-9;mx=np.maximum(abs(A_),abs(B_));A_,B_=A_*mx/R,B_*mx/R;R=np.minimum(1,mx)
if LB:tx,ty,ta,tb,td,th=500,392,196,148,120,175
else:tx,ty,ta,tb,td,th=500,425,250,128,215,150
nn=np.array([[noise.fractal(Vector((p*3,r*3,7)),1,2,5) for r in ys2] for p in xs2]);h=th*np.sqrt(np.clip(1-R**2.4,0,1))-20*np.exp(-(A_*ta/13)**2)*(1-R**3)+5*nn
if LB:   # limba scoasa: varful coboara peste buza de jos
    h+=60*np.clip(B_,0,1)*np.sqrt(np.clip(1-R**2.4,0,1))
C=np.array((.62,.215,.205))*(1+.10*nn[...,None]);C=C*(1-.18*np.exp(-(A_*ta/10)**2)[...,None]);C=C+np.array((.10,.10,.09))*(np.exp(-(R*1.5)**2)*.9)[...,None]
V=w(tx+A_*ta,ty+B_*tb,td-h);o=mesh(V,grila(260,260),M((.6,.2,.2),.34,.45,coat=.45,cr=.18,bump=.55,sc=26,vc=True),C)
if LB:   # papile: fungiforme mici si circumvalate mari in spate, in V
    mp1=M((.70,.20,.19),.3,.5,coat=.5);mp2=M((.62,.25,.23),.3,.5,coat=.5)
    def sf(x,y):
        i=int(np.clip(np.argmin((V[...,0]-(x-500)/100)**2+(V[...,2]-(300-y)/100)**2),0,260*260-1));return V.reshape(-1,3)[i]
    def pap(x,y,r,m,pl=.55):
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=3,radius=r/100);[setattr(v.co,'y',v.co.y*pl) for v in b.verts];me=bpy.data.meshes.new('p');b.to_mesh(me);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new('p',me);p=sf(x,y);o.location=(p[0],p[1]-.005,p[2]);S.collection.objects.link(o)
    for j in range(10):
        for i in range(-7,8):
            x=500+(i+(j%2)*.5)*25+rg.normal(0,4);y=314+j*21+abs(i)*-2+rg.normal(0,4)
            if abs(x-500)>14 and ((x-tx)/ta)**2+((y-ty)/tb)**2<.84:pap(x,y,3.6+rg.random()*1.8,mp1)
    for i in range(-4,5):
        x,y=500+i*32,296-abs(i)*8
        if ((x-tx)/ta)**2+((y-ty)/tb)**2<.92:pap(x,y,11,mp2,.4);pap(x,y,7,mp1,.9)
# dinti + gingii
em=M((.80,.765,.66),.14,.25,(.9,.8,.6),coat=.7,cr=.06,bump=.03,sc=8,c2=(.84,.81,.73));gm=M((.60,.20,.19),.26,.45,coat=.55,cr=.16,bump=.10,sc=22,c2=(.68,.27,.25))
if LB:
    def arc(up):
        o=[];wd=[9,7.6,7.4,8.6,10];T=sum(wd)
        for s in(-1,1):
            q_=0
            for i,ww in enumerate(wd):t0=q_/T*1.15;q_+=ww;t1=q_/T*1.15;tm=(t0+t1)/2;z=math.cos(tm);rr=226 if up else 214;o.append(dict(x=500+s*rr*(math.sin(t0)+math.sin(t1))/2,w=rr*(math.sin(t1)-math.sin(t0))*.97,z=max(0,(z-.47)/.53),kind=['inc','inc','can','mol','mol'][i],up=up,h=(54 if i<3 else 42)*(.72+.28*z)*(1 if up else .8),gy=(212+(1-z)*120) if up else (508-(1-z)*120),i=i,side=s))
        return o
    AR=[arc(True),arc(False)]
else:AR=json.load(open('arc.json'))['l' if fel=='lapte' else 'a']
def se(t,p):return np.sign(np.cos(t))*abs(np.cos(t))**p,np.sign(np.sin(t))*abs(np.sin(t))**p
for L in AR:
    up=L[0]['up'];sg=1 if up else -1;R0=(226 if up else 214) if LB else (300 if up else 286);L=sorted(L,key=lambda q:q['x'])
    for q_ in L:
        z=q_['z']*.53+.47;an=math.acos(min(1,z))*q_['side']*.82;Wd=q_['w']/z*1.02;h=q_['h'];K=q_['kind'];D={'inc':.55,'can':.85,'pre':1.05,'mol':1.0}[K]*Wd;t=np.linspace(0,2*np.pi,73)[:-1];rows=[]
        vs=np.r_[np.linspace(-.5,.80,26),.80+.20*np.sin(np.linspace(0,1,16)[1:]*math.pi/2)]
        for v in vs:
            e=0 if v<.80 else (v-.80)/.20;f=(1-e**(3.4 if K!='can' else 2.0))**(1/2.6 if K!='can' else .5)
            bw=(.80+.20*math.sin(min(1,max(0,v)/.62)*math.pi/2)) if v>0 else .80-.25*(-v);bd=(.98+.10*math.sin(max(0,min(1,v/.5))*math.pi)-(.55*max(0,v)**1.5 if K in('inc','can') else .06*v)) if v>0 else .95
            c_,s_=se(t,.72 if K!='can' else .85);x=c_*Wd/2*bw*(f if K!='inc' else f**.45);d=s_*D/2*bd*f;yy=v*h+0*t
            if K in('mol','pre') and e>0:yy=yy-h*.10*e*(1-np.cos(x/Wd*2*np.pi*(2 if K=='mol' else 1))*.5-.5)-h*.07*e*np.cos(d/D*2*np.pi)
            if K=='can' and e>0:yy=yy+h*.05*e-h*.16*np.abs(x/Wd)*1
            if K=='inc' and e>.5:yy=yy-h*.012*np.cos(x/Wd*18.8)
            d=d+.06*D*0;xx=x*math.cos(an)+d*math.sin(-an);dd=x*math.sin(an)+d*math.cos(an)
            rows.append(w(q_['x']+xx,q_['gy']+sg*yy,R0*(1-z)+38+dd))
        V=np.stack(rows);F=grila(len(vs),72,True);n_=len(V)*72;V=np.r_[V.reshape(-1,3),V[-1].mean(0)[None]];F=F.tolist()+[[n_-72+j,n_-72+(j+1)%72,n_] for j in range(72)];mesh(V,F,em)
    th=np.linspace(-1.36,1.36,420);ed=np.zeros(420);rt=np.zeros(420);zt=np.cos(th);sx=500+R0*np.sin(th)
    for i,x in enumerate(sx):
        b=min(L,key=lambda q:abs(q['x']-x)/max(6,q['w']));r=np.clip((x-b['x'])/(b['w']*.52),-1,1);ed[i]=b['gy']*1.+sg*(r*r*(9+4*b['z'])-3);rt[i]=math.cos(r*math.pi/2)**.8
    ed=gf(ed,1.6);rows=[]
    for v in np.linspace(0,1,40):
        e=min(1,v/.10);yy=ed-sg*v*(46 if LB else 62);b=math.sqrt(max(0,1-(1-e)**2));dd=R0*(1-zt)+38-(.40*34)*0-(b*(27+5*rt*(1-v))-4)-6*v
        rows.append(w(sx-np.sin(-th)*(b*(27+5*rt*(1-v))-4)*.9,yy+sg*3*(1-e),dd))
    mesh(np.stack(rows),grila(40,420),gm)
# lumini, camera
def ar(loc,E,sz,c=(1,1,1),tg=(0,0,0)):
    L=bpy.data.lights.new('a','AREA');L.energy=E;L.size=sz;L.color=c;o=bpy.data.objects.new('a',L);o.location=loc;o.rotation_euler=(Vector(loc)-Vector(tg)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
ar((-4,-13,8),1500,4,(1,.95,.88));ar((8,-10,2),420,6,(.85,.92,1));ar((0,-16,.5),520,3);ar((-9,2,7),500,4,(1,.9,.8))
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,1,1);w_.node_tree.nodes['Background'].inputs[1].default_value=.35
x0,x1,y0,y1=(20,980,-10,790) if LB else (-420,1420,-170,780);cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';cd.ortho_scale=(x1-x0)/100;c.location=(((x0+x1)/2-500)/100,-40,(300-(y0+y1)/2)/100);c.rotation_euler=(math.pi/2,0,0);cd.clip_end=200
r=S.render;r.resolution_x=W;r.resolution_y=int(W*(y1-y0)/(x1-x0));r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;r.film_transparent=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.12;r.image_settings.color_mode='RGBA';r.filepath=f'gura_{fel}.png';bpy.ops.render.render(write_still=True);print('gata',fel)
