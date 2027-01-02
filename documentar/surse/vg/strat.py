# strat.py <ridge|fields|near|pajiste> <sat|wild> <vara|toamna|iarna> <latime> <mostre>: placi de peisaj care se repeta pe orizontala (1600 unitati), alfa deasupra
import sys;sys.path.insert(0,'.');from veg import *;import veg
L,KD,SZ,W,SM=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);S=start();rg=np.random.default_rng(5);TW=1600;R0=TW/2/math.pi
def nn(x,y,f,o=5,s=0):a=x/R0;return noise.fractal(Vector((R0*math.cos(a)*f+s,R0*math.sin(a)*f,y*f)),1.,2.1,o)
def rid(x,y,f,o=6,s=0):a=x/R0;return noise.ridged_multi_fractal(Vector((R0*math.cos(a)*f+s,R0*math.sin(a)*f,y*f)),.95,2.1,o,1.,2.)
HZ=dict(ridge=.42,fields=.10,near=.0,pajiste=.0)[L];HC=dict(vara=(.52,.63,.74),toamna=(.62,.62,.66),iarna=(.66,.72,.80))[SZ]
def hz_(m):   # ceata constanta pe plan
    if not HZ:return m
    N=m.node_tree.nodes;K=m.node_tree.links;o=N['Material Output'];src=o.inputs[0].links[0].from_socket;E=N.new('ShaderNodeEmission');E.inputs[0].default_value=(*HC,1);E.inputs[1].default_value=1 if L=='ridge' else .7;x=N.new('ShaderNodeMixShader');x.inputs[0].default_value=HZ;K.new(src,x.inputs[1]);K.new(E.outputs[0],x.inputs[2]);K.new(x.outputs[0],o.inputs[0]);return m
_m=veg.mat
def mat(*a,**k):return hz_(_m(*a,**k))
veg.mat=mat
def teren(hf,y0,y1,nx,ny,cf,m):
    X=np.linspace(-120,TW+120,nx);Y=np.linspace(y0,y1,ny);Z=np.array([[hf(x%TW,y) for x in X] for y in Y]);V=np.stack([np.tile(X,ny),np.repeat(Y,nx),Z.ravel()],1);i=np.arange(ny-1)[:,None]*nx+np.arange(nx-1)[None];F=np.stack([i,i+1,i+nx+1,i+nx],-1).reshape(-1,4);gy,gx=np.gradient(Z,Y,X);sl=np.hypot(gx,gy).ravel();return mesh('teren',V,F,m,cf(V,sl),sm=True,link=True)
def sm(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def l3(a,b,t):return np.array(a)*(1-t[:,None])+np.array(b)*t[:,None]
def inst(C,x,y,z,s,sq=1):
    for dx in((0,) if 60<x<TW-60 else (0,TW if x<60 else -TW)):
        M=Matrix.Translation((x+dx,y,z))@Matrix.Rotation(rg.random()*6.283,4,'Z')@Matrix.Diagonal((s*sq,s*sq,s,1))
        for o in C:i=bpy.data.objects.new('i',o.data);i.matrix_world=M;S.collection.objects.link(i)
win=SZ=='iarna';aut=SZ=='toamna'
EL=dict(ridge=6,fields=12,near=9,pajiste=24 if KD in('sat','wild') else 17)[L]
def foi(sd,**k):
    if win:return copac(sd,10,.40,.18,.95,4,frunza=False)
    if aut:c=[((.40,.10,.012),(.60,.28,.02)),((.45,.25,.02),(.62,.42,.05)),((.30,.06,.015),(.45,.13,.02))][sd%3]
    else:c=[((.045,.12,.015),(.12,.20,.03)),((.05,.14,.02),(.15,.23,.04)),((.035,.095,.02),(.09,.16,.03))][sd%3]
    return copac(sd,10,.40,.18,.95,4,.28,9000,*c)
if L=='ridge':
    PK=[(0,70),(130,120),(330,160),(470,105),(600,188),(730,118),(860,150),(1120,172),(1270,100),(1400,140),(1510,84)]
    def hf(x,y):
        d=y/420;e=0
        for p,h in PK:
            dx=min(abs(x-p),TW-abs(x-p));yy=(y-210-60*math.sin(p))/190;e=max(e,h*max(0,1-math.hypot(dx/190,yy*.9))**.9*1.18)
        r=rid(x,y,.009);return e*(.62+.20*r)+r*12-8+5*nn(x,y,.05)
    def cf(V,sl):
        z=V[:,2];n=np.array([nn(x%TW,y,.03,4,3) for x,y in V[:,:2]]);rk=l3((.20,.20,.21),(.36,.34,.32),sm(n,-.3,.4));g=l3((.05,.085,.045),(.10,.13,.055),sm(n,-.3,.3)) if not aut else l3((.16,.10,.045),(.10,.10,.05),sm(n,-.3,.3))
        t=sm(z+n*22-sl*12,62,92);c=g*(1-t[:,None])+rk*t[:,None];s=sm(z+n*18-sl*16,(20 if win else 112),(50 if win else 138));return c*(1-s[:,None])+np.array([.86,.90,.95])*s[:,None]
    teren(hf,-160,430,1100,340,cf,mat('m',(1,1,1),None,.95,attr=True))
elif L=='fields':
    hf=lambda x,y:52*sm(np.array([y]),0,190)[0]*(.75+.6*nn(x,y*.6,.006,2))+18*nn(x,y,.008,3)+sm(np.array([y]),150,330)[0]*26
    VP=rg.random((70,2))*[TW,330];VC=rg.integers(0,6,70);VA=rg.random(70)*.5-.25
    def cf(V,sl):
        x=V[:,0]%TW;y=V[:,1];n=np.array([nn(a,b,.05,4,3) for a,b in zip(x,y)]);g=dict(vara=((.09,.15,.035),(.15,.21,.05)),toamna=((.22,.17,.05),(.16,.16,.05)),iarna=((.78,.82,.88),(.88,.91,.95)))[SZ];c=l3(*g,sm(n,-.3,.3))
        if KD=='sat':
            dx=np.abs(x[:,None]-VP[:,0]);dx=np.minimum(dx,TW-dx);d=np.hypot(dx*1.5,(y[:,None]-VP[:,1])*1.);o=np.argsort(d,1)[:,:2];a=np.take_along_axis(d,o,1);e=a[:,1]-a[:,0];P=dict(vara=[(.42,.34,.10),(.10,.17,.03),(.20,.24,.06),(.46,.40,.17),(.13,.20,.045),(.24,.17,.09)],toamna=[(.36,.26,.10),(.20,.13,.07),(.28,.22,.07),(.17,.16,.05),(.26,.16,.07),(.32,.25,.11)],iarna=[(.84,.87,.92),(.78,.82,.89),(.86,.89,.93),(.80,.84,.90),(.83,.86,.92),(.76,.78,.82)])[SZ]
            pc=np.array(P)[VC[o[:,0]]];st=1+.10*np.sin((x*np.cos(VA[o[:,0]])+y*np.sin(VA[o[:,0]]))*1.6);m=sm(e,2,6)*.85;c=c*(1-m[:,None])+pc*st[:,None]*m[:,None];h=e<3;c[h]*=.55 if not win else .85
        return c*(1+.25*n[:,None])
    teren(hf,-170,340,900,360,cf,mat('m',(1,1,1),None,.95,attr=True))
    B=[brad(i,12,2.6,den=.55,ac=.26,zap=.6 if win else 0) for i in(1,2)];D=[foi(i) for i in(3,8,13)]
    for i in range(760 if KD=='wild' else 300):
        y=10+rg.random()*310;x=rg.random()*TW;v=nn(x,y,.010,3,9)
        if v<(-.02 if KD=='wild' else .22):continue
        z=hf(x,y)
        if rg.random()<(.6 if KD=='wild' else .35):inst(B[rg.integers(2)],x,y,z-.5,(1.5+.9*rg.random()))
        else:inst(D[rg.integers(3)],x,y,z-.5,(1.1+.7*rg.random()))
    if KD=='sat':   # sat cu biserica
        zid=mat('zid',(.74,.68,.55),(.62,.55,.42),.9,.3);tig=mat('tigla',(.34,.09,.05),(.24,.06,.035),.8,1.) if not win else mat('tigla',(.85,.88,.93),None,.7);gm=mat('geam',(.03,.04,.06),None,.2)
        def casa(w,l,h,x,y,a,tr=0):
            A=Ad();a_,b_=w/2,l/2;A.add([[-a_,-b_,-4],[a_,-b_,-4],[a_,b_,-4],[-a_,b_,-4],[-a_,-b_,h],[a_,-b_,h],[a_,b_,h],[-a_,b_,h]],[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);r=h+w*.55;U=Ad();e=.9;U.add([[-a_-e,-b_-e,h-.6],[a_+e,-b_-e,h-.6],[a_+e,b_+e,h-.6],[-a_-e,b_+e,h-.6],[0,-b_-e,r],[0,b_+e,r]],[[0,4,5,3],[4,1,2,5]]);A.add([[-a_,-b_,h],[a_,-b_,h],[0,-b_,r-.5],[0,-b_,r-.5],[-a_,b_,h],[a_,b_,h],[0,b_,r-.5],[0,b_,r-.5]],[[0,1,2,3],[5,4,6,7]]);G=Ad()
            for s in(-1,1):
                for q in np.linspace(-l*.3,l*.3,3):G.add([[s*(a_+.06),q-.7,h*.3],[s*(a_+.06),q+.7,h*.3],[s*(a_+.06),q+.7,h*.72],[s*(a_+.06),q-.7,h*.72]],[[0,1,2,3]])
            for q in(-w*.2,w*.2):G.add([[q-.7,-b_-.06,h*.3],[q+.7,-b_-.06,h*.3],[q+.7,-b_-.06,h*.72],[q-.7,-b_-.06,h*.72]],[[0,1,2,3]])
            M=Matrix.Translation((x,y,hf(x%TW,y)))@Matrix.Rotation(a,4,'Z')
            for o in(A.obj('z',zid),U.obj('t',tig),G.obj('g',gm)):o.matrix_world=M;S.collection.objects.link(o)
        for i in range(26):x=1010+rg.normal()*85;y=95+rg.random()*110;casa(8+3*rg.random(),11+5*rg.random(),5.5+1.5*rg.random(),x,y,rg.random()*3.14)
        casa(11,24,11,1010,150,1.3);casa(7.5,7.5,27,998,148,1.3);z=hf(998,148);V=[[-4.6,-4.6,26],[4.6,-4.6,26],[4.6,4.6,26],[-4.6,4.6,26],[0,0,47],[0,0,47]];o=mesh('turn',V,[[0,1,4,5],[1,2,4,5],[2,3,4,5],[3,0,4,5]],tig,link=True);o.location=(998,148,z)
elif L=='near':
    hf=lambda x,y:14*sm(np.array([y]),0,70)[0]+10*nn(x,y,.010,3)+1.2*nn(x,y,.08,3)+sm(np.array([y]),60,120)[0]*6
    def cf(V,sl):
        n=np.array([nn(a%TW,b,.06,5,3) for a,b in V[:,:2]]);g=dict(vara=((.045,.095,.017),(.095,.155,.030)),toamna=((.15,.115,.032),(.22,.17,.055)),iarna=((.78,.82,.89),(.90,.92,.96)))[SZ];return l3(*g,sm(n,-.35,.35))
    teren(hf,-120,130,1500,200,cf,mat('m',(1,1,1),None,.95,attr=True,bump=0))
    G=[iarba(40,1,.5,*(((.05,.13,.02),(.16,.24,.05)) if not aut else ((.22,.17,.05),(.34,.27,.09))),sd=i,w=.02) for i in(1,2,3)]
    if not win:
        for i in range(5200):y=-18+rg.random()**1.3*120;x=rg.random()*TW;inst(G[i%3],x,y,hf(x,y)-.1,2.2+2.2*rg.random())
    B=[brad(i,12,2.6,den=.8,zap=.6 if win else 0) for i in(1,2,5)];D=[foi(i) for i in(3,8,13)]
    if KD=='wild':
        for i in range(150):
            y=20+rg.random()*100;x=rg.random()*TW
            if nn(x,y*.3,.008,3,9)<-.05:continue
            if rg.random()<.72:inst(B[rg.integers(3)],x,y,hf(x,y)-.5,2.6+2.6*rg.random())
            else:inst(D[rg.integers(3)],x,y,hf(x,y)-.5,2.2+1.8*rg.random(),1.1)
    else:
        for i in range(70):
            y=25+rg.random()*90;x=rg.random()*TW
            if nn(x,0,.009,3,9)<.0:continue
            inst(D[rg.integers(3)],x,y,hf(x,y)-.5,1.3+2.0*rg.random()**1.5,1.15)
        PL=copac(6,12,.20,.20,.5,2,.24,9000,*(((.40,.28,.03),(.60,.44,.06)) if aut else ((.045,.11,.02),(.10,.18,.03))),forma='plop',frunza=not win)
        for x,h in((140,6.2),(166,7.2),(191,5.8),(760,6.6),(786,5.5),(1290,6.),(1316,7.3),(1343,6.3),(1368,5.1)):inst(PL,x,60,hf(x,60)-1,h*.95)
        if not win:
            fn=mat('fan',(.34,.24,.08),(.50,.38,.15),.95,2.,.25,stretch=(1,1,.3))
            for x,h in((420,30),(462,25),(505,28),(1010,27),(1052,31)):
                t=np.linspace(0,1,14);r=h*.36*np.sqrt(np.clip(1-t**1.7,0,1))*(1+.10*np.sin(t*5));V,F=tub(np.stack([0*t,0*t,h*t],1),np.maximum(r,.05),20);o=mesh('fan',V,F,fn,sm=True,link=True);o.location=(x,35,hf(x,35)-1);V,F=tub([[0,0,0],[0,0,h*1.13]],[.5,.35],6);o=mesh('par',V,F,BARK(),link=True);o.location=(x,35,hf(x,35))
elif KD in('nisip','gheata','fund','savana'):   # solul habitatelor: 1600 x 420
    def hf(x,y):
        far=sm(np.array([y]),60,900)[0]
        if KD=='nisip':r=rid(x,y*.8,.0030,1.6);return 40*far*r+10*r+.55*math.sin((y*.55+x*.16+14*nn(x,y,.02,2))*.9)*(1-.7*far)+1.2*nn(x,y,.05,3)
        if KD=='gheata':r=rid(x,y,.006,4);return 46*far*max(0,r-.75)+4*nn(x,y,.02,4)+1.6*nn(x,y*2.2,.06,4)
        if KD=='fund':r=rid(x,y,.006,4);return 60*far*max(0,r-.55)+7*nn(x,y,.012,4)+.7*math.sin((y*.5+x*.2+12*nn(x,y,.02,2))*.8)*(1-far)
        return 8*far*nn(x,y,.006,3)+2.5*nn(x,y,.012,3)
    P=dict(nisip=((.52,.30,.12),(.68,.43,.20)),gheata=((.72,.80,.90),(.93,.95,.98)),fund=((.40,.33,.20),(.58,.49,.31)),savana=((.26,.18,.06),(.40,.29,.11)))[KD]
    def cf(V,sl):
        n=np.array([nn(a%TW,b,.03,5,3) for a,b in V[:,:2]]);c=l3(*P,sm(n,-.35,.35))
        if KD=='gheata':c=c*(1-(sm(sl,.15,.5)*.5)[:,None])+np.array((.30,.52,.74))*(sm(sl,.15,.5)*.5)[:,None]
        return c
    teren(hf,-60,1100,1500,900,cf,mat('m',(1,1,1),None,.9 if KD!='gheata' else .45,attr=True,bump=0))
    if KD=='savana':
        G=[iarba(40,1,.5,(.42,.30,.09),(.62,.48,.18),sd=i,w=.016) for i in range(4)]
        for i in range(15000):y=-30+rg.random()*1100;x=rg.random()*TW;k=1.7-1.1*y/1100;inst(G[i%4],x,y,hf(x,y)-.1,(5+7*rg.random())*k)
    if KD in('nisip','fund','savana'):
        pt=mat('pt',dict(nisip=(.36,.21,.10),fund=(.20,.20,.18),savana=(.28,.22,.16))[KD],dict(nisip=(.52,.34,.18),fund=(.34,.33,.28),savana=(.42,.35,.26))[KD],.9,3.,.3);import bmesh;ro=[]
        for q in range(4):
            b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=4,radius=1);me=bpy.data.meshes.new('p')
            for v in b.verts:p=v.co*1.3+Vector((q*5,0,0));v.co*=1+.45*noise.fractal(p,1,2,5);v.co.z*=.62
            b.to_mesh(me);me.materials.append(pt);[setattr(p_,'use_smooth',True) for p_ in me.polygons];ro.append([bpy.data.objects.new('p',me)])
        for i in range(260):y=-20+rg.random()**1.6*900;x=rg.random()*TW;inst(ro[i%4],x,y,hf(x,y),(1.2+(9 if i%17==0 else 2.2)*rg.random())*(1.5-y/1100))
else:   # pajistea din fata, vazuta oblic, opaca
    hf=lambda x,y:2.5*nn(x,y,.012,3)
    def cf(V,sl):n=np.array([nn(a%TW,b,.035,5,3) for a,b in V[:,:2]]);g=dict(vara=((.042,.092,.015),(.085,.145,.026)),toamna=((.15,.115,.032),(.22,.17,.055)),iarna=((.78,.82,.89),(.90,.92,.96)))[SZ];return l3(*g,sm(n,-.35,.35))
    teren(hf,-40,960,1000,620,cf,mat('m',(1,1,1),None,.95,attr=True))
    if not win:
        G=[iarba(36,1,.55,*(((.05,.13,.02),(.17,.25,.05)) if not aut else ((.22,.17,.05),(.36,.28,.10))),sd=i,w=.02) for i in range(4)]
        for i in range(15000):y=-30+rg.random()*960;x=rg.random()*TW;k=1.6-1.0*y/960;inst(G[i%4],x,y,hf(x,y)-.1,(5+5*rg.random())*k)
        if SZ=='vara':
            fl=[];
            for c in((.85,.82,.75),(.80,.55,.04),(.45,.25,.62)):
                A=Ad();A.add(*tub([[0,0,0],[0,.02,1]],[.02,.015],4),(.08,.16,.03))
                for j in range(9):a=j/9*6.283;u=np.array([math.cos(a),math.sin(a),.25]);v=np.array([-u[1],u[0],0])*.09;A.add([[0,0,1],u*.2+v+[0,0,1],u*.34+[0,0,1],u*.2-v+[0,0,1]],[[0,1,2,3]],c)
                fl.append([A.obj('fl',mat('fl',(1,1,1),None,.5,attr=True,tr=.2))])
            for i in range(420):
                y=-30+rg.random()*700;x=rg.random()*TW
                if nn(x,y,.02,3,5)>.1:inst(fl[i%3],x,y,hf(x,y),(6+3*rg.random())*(1.5-.9*y/960))
H_=dict(pajiste=340 if KD in('sat','wild') else 420).get(L,250);H=int(W*H_/TW);e=math.radians(EL);cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;cd.type='ORTHO';cd.ortho_scale=TW;cd.clip_end=6000
bz=H_/2-(10 if L!='pajiste' else 0);up=Vector((0,math.sin(e),math.cos(e)));fw=Vector((0,math.cos(e),-math.sin(e)));y0=-6 if L!='pajiste' else -20;y0=y0 if KD in('sat','wild') else -40;p=Vector((TW/2,y0,0))+up*bz-fw*2500;k.location=p;k.rotation_euler=(math.pi/2-e,0,0)
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;N=w_.node_tree;E=N.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/l/sky.hdr');N.links.new(E.outputs[0],N.nodes['Background'].inputs[0]);N.nodes['Background'].inputs[1].default_value=.95
s=bpy.data.lights.new('s','SUN');s.energy=4.8 if not win else 3.2;s.angle=.03;s.color=(1,.93,.82);so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.62,-.50,.62)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
R=S.render;R.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=4;R.film_transparent=True;R.resolution_x=W;R.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25 if not win else -.25;R.image_settings.color_mode='RGBA';R.filepath=f'out/s_{L}_{KD}_{SZ}.png';bpy.ops.render.render(write_still=True);print('gata',L,KD,SZ)
