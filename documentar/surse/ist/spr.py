import sys;N_=sys.argv[1:];sys.argv=['x','spr','1000','40'];exec(open('baza.py').read());exec(open('scene5.py').read().split('def sc_lab')[0]);Wm,Sm=900,48
def roata_mare(r,m,sp=10,ax=(0,0,0),w=.09,lat=.10,but=None):
    x,y,z=ax;P=[(r,-lat/2),(r,lat/2),(r-w,lat/2),(r-w,-lat/2),(r,-lat/2)];str_(P,ax,m,72,sm=False,rot=(1.5708,0,0))
    for i in range(sp):a=i/sp*6.283;tb([(x+.05*r*math.cos(a),y,z+.05*r*math.sin(a)),(x+(r-w*.6)*math.cos(a),y,z+(r-w*.6)*math.sin(a))],[.045*r,.035*r],m,8)
    str_([(.001,-lat*.9),(.15*r,-lat*.9),(.17*r,0),(.15*r,lat*.9),(.001,lat*.9)],ax,but or m,24,rot=(1.5708,0,0))
def s_roata_l():
    LX=LEMN((.20,.115,.055),(.33,.20,.10));r=1.
    for a0,b0 in((-r,-.35),(-.34,.34),(.35,r)):
        x=np.linspace(a0,b0,20);extr([(u,math.sqrt(max(0,r*r-u*u))) for u in x]+[(u,-math.sqrt(max(0,r*r-u*u))) for u in x[::-1]],.16,(0,0,0),LX,0,.02)
    for z in(.55,-.55):cub((1.6,.08,.18),(0,-.12,z),LEMNX((.16,.09,.045),(.27,.16,.08)),0,.03)
    str_([(.001,-.22),(.18,-.22),(.20,.1),(.001,.1)],(0,0,0),LX,28,rot=(1.5708,0,0))
def s_caruta():   # cadru + cos; rotile se adauga in aplicatie la x=+-0.75, z=.55
    D=LEMN();DX=LEMNX();cub((2.5,1.2,.12),(0,0,.95),DX,0,.02)
    for g in(-1,1):
        for z in(1.15,1.38,1.60):cub((2.5,.06,.16),(0,g*.58,z),DX,0,.02)
        for x in(-1.2,-.4,.4,1.2):tb([(x,g*.63,.85),(x+.03,g*.66,1.85)],.045,D,7)
    for x in(-1.25,1.25):
        for z in(1.15,1.38,1.60):cub((.06,1.16,.16),(x,0,z),DX,0,.02)
    tb([(1.1,0,.92),(4.2,0,1.05)],[.07,.05],DX,8);cub((.3,.3,.35),(.75,0,.72),D,0,.02);cub((.3,.3,.35),(-.75,0,.72),D,0,.02)
    P=mat('snop',(.30,.22,.08),(.52,.40,.18),.9,20,.05,stretch=(.1,1,1))
    for i in range(7):bol(.36,(-.95+i*.32,(i%2-.5)*.3,1.72+.08*(i%3)),P,.15,3,i,(1.5,.9,.7),4)
def s_barca():   # barca de papirus: fuselaj din snopuri, capete ridicate
    P=mat('pap',(.36,.28,.11),(.55,.44,.20),.9,12,.03,stretch=(.1,1,1));t=np.linspace(-1,1,40);R=.42*(1-.86*np.abs(t)**2.6);Z=.15+1.55*np.abs(t)**3.2
    for g in(-.30,0,.30):tb(np.stack([t*3.4,g*(1-np.abs(t)**2.5),Z],1),R*(1 if g else 1.05),P,16)
    for u in np.linspace(-.85,.85,13):x=u*3.4;z=.15+1.55*abs(u)**3.2;r=.42*(1-.86*abs(u)**2.6);str_([(r*1.05+.01,-.03),(r*1.05+.03,0),(r*1.05+.01,.03)],(x,0,z),mat('sf',(.30,.07,.03),None,.9),28,rot=(0,1.5708-np.sign(u)*abs(u)**2.2*1.0,0),sc=(1,1.55,1))
    D=LEMN();tb([(.2,0,.3),(.2,0,4.3)],[.06,.04],D,8);tb([(-1.15,-.05,4.05),(1.55,-.05,4.05)],.04,LEMNX(),8);tb([(-1.05,-.05,1.05),(1.45,-.05,1.05)],.04,LEMNX(),8);pz=mat('pz',(.60,.53,.40),(.68,.61,.48),.9,1.5);V=[(-1.1+2.6*u,-.07-.40*math.sin(u*math.pi)*math.sin(v*math.pi),1.05+3.*v) for v in np.linspace(0,1,14) for u in np.linspace(0,1,14)];mesh('pz',V,[[j*14+i,j*14+i+1,j*14+i+15,j*14+i+14] for j in range(13) for i in range(13)],pz,sm=True,link=True)
    fk=dict(camasa=None,pant=None,fusta=(.68,.63,.52),fc=.56,poala=.34,piele=(.36,.19,.10),par_=(.015,.01,.008),br=(.5,.4,.25),cute=15,z=.42);om(-1.9,0,rot=70,poza={'upperarm01.L':(.1,-.4,.8),'lowerarm01.L':(0,-.3,1),'upperarm01.R':(-.1,-.5,.8),'lowerarm01.R':(0,-.3,1)},**fk);tb([(-1.45,-.25,1.75),(-2.7,-.45,-.5)],[.03,.03],D,7)
def s_caravela():   # caravela cu trei catarge, ~22 m, cruce rosie pe panze
    L=zid((.13,.07,.035),(.22,.125,.06),(.03,.018,.01),5,.32,.7,.03);D=LEMN();DX=LEMNX((.10,.055,.03),(.18,.11,.055));nx,nz_=60,18;V=[];xs=np.linspace(-9,10.5,nx)
    def sec(x,t):   # semilatime si cota
        u=(x+9)/19.5;B=3.1*(1-max(0,(u-.55)/.45)**2.4)*(1-.28*max(0,(.18-u)/.18));z1=2.6+1.9*max(0,(.30-u)/.30)**1.2+1.3*max(0,(u-.72)/.28)**1.6;z0=-1.2+1.1*max(0,(u-.86)/.14)**2;return B*(1-(1-t)**2.6)*(1-.10*t**4),z0+(z1-z0)*t
    for g in(-1,1):
        V=[(x,g*sec(x,t)[0],sec(x,t)[1]) for x in xs for t in np.linspace(0,1,nz_)];mesh('co',V,[[i*nz_+j,i*nz_+j+1,(i+1)*nz_+j+1,(i+1)*nz_+j] for i in range(nx-1) for j in range(nz_-1)],L,sm=True,link=True)
        for t in(.62,.80,1.0):tb([(x,g*(sec(x,t)[0]+.05),sec(x,t)[1]) for x in xs],.10,DX,7)
        for x in np.linspace(-8.5,9,26):w,z=sec(x,1);tb([(x,g*w,z),(x,g*w,z+.75)],.05,D,6)
        tb([(x,g*sec(x,1)[0],sec(x,1)[1]+.78) for x in xs[:-3]],.07,DX,6)
    V=[(x,g*sec(x,.86)[0],sec(x,.86)[1]) for x in xs for g in(-1,1)];mesh('pu',V,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(nx-1)],DX,link=True);V=[(xs[0],g*sec(xs[0],t)[0],sec(xs[0],t)[1]) for t in np.linspace(0,1,nz_) for g in(-1,1)];mesh('og',V,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(nz_-1)],L,link=True)
    cub((4.2,4.6,1.9),(-6.9,0,4.3),L,0,.05);cub((4.5,4.9,.14),(-6.9,0,5.3),DX,0,.03);tb([(9.3,0,3.4),(14.2,0,6.0)],[.20,.11],DX,10)
    im=Image.new('RGB',(600,600),(226,214,188));
    from PIL import ImageDraw;d=ImageDraw.Draw(im);R_=(150,20,16);d.rectangle((262,120,338,480),fill=R_);d.rectangle((120,262,480,338),fill=R_)
    for p in((262,120,338,120,366,92,234,92),(262,480,338,480,366,508,234,508),(120,262,120,338,92,366,92,234),(480,262,480,338,508,366,508,234)):d.polygon(p,fill=R_)
    im.save('out/_cruce.png');sm=mat('panza',(.70,.64,.52),(.78,.72,.60),.9,.8,.02);N=sm.node_tree.nodes;t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath('out/_cruce.png'));u=N.new('ShaderNodeUVMap');sm.node_tree.links.new(u.outputs[0],t.inputs[0]);sc_=mat('panzac',(1,1,1),None,.9);N=sc_.node_tree.nodes;t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath('out/_cruce.png'));t2=N.new('ShaderNodeUVMap');sc_.node_tree.links.new(t2.outputs[0],t.inputs[0]);sc_.node_tree.links.new(t.outputs[0],N['Principled BSDF'].inputs['Base Color'])
    def panza(x,z0,z1,w,b,m,rot=.95):
        n=16;V=[];UV=[]
        for v in np.linspace(0,1,n):
            for q in np.linspace(-1,1,n):
                ww=w*(1.0-.12*v);l=q*ww;dp=b*(1-.75*abs(q)**2.2)*math.sin(math.pi*(.12+.80*(1-v)))+.0;V.append((x+dp*math.cos(rot-.4)+l*math.cos(rot+1.57)*-1,l*math.sin(rot)*1-0*dp,z0+(z1-z0)*v+(.35*(1-v)*(1-abs(q)**2)) ));UV.append((q*.5+.5,v))
        o=mesh('pz',V,[[j*n+i,j*n+i+1,j*n+i+n+1,j*n+i+n] for j in range(n-1) for i in range(n-1)],m,sm=True,link=True);ul=o.data.uv_layers.new();[setattr(ul.data[l.index],'uv',UV[l.vertex_index]) for l in o.data.loops]
        for z,k in((z1,.88),(z0,1.)):
            if k<1 or 1:tb([(x-w*k*math.cos(rot+1.57),-0+w*k*-math.sin(rot),z),(x+w*k*math.cos(rot+1.57),w*k*math.sin(rot),z)],[.07,.07],DX,8) if k<1 else 0
    for x,h,r in((5.2,13.,.20),(.2,16.5,.26),(-6.2,11.5,.17)):tb([(x,0,1),(x-.2,0,h)],[r,r*.5],D,10);str_([(.001,0),(.5,0),(.62,.6),(.001,.6)],(x-.15,0,h*.80),DX,16) if x<1 and x>0 else 0
    panza(.6,6.0,12.4,4.6,1.9,sc_);panza(.5,13.2,15.8,2.5,.8,sm);panza(5.5,5.4,10.6,3.6,1.5,sc_)
    V=[(-9.6,0.6,5.9),(-3.6,-.5,6.4),(-6.6,0,11.3)];n=12;P=[];[P.append(tuple(np.array(V[0])*(1-a-b)+np.array(V[1])*a+np.array(V[2])*b+np.array([0,-1.1*a*b*9*(1-a-b),0]))) for b in np.linspace(0,1,n) for a in np.linspace(0,1,n)*(1-b)];mesh('la',P,[[j*n+i,j*n+i+1,j*n+i+n+1,j*n+i+n] for j in range(n-1) for i in range(n-1)],sm,sm=True,link=True);tb([(-3.3,-.5,5.9),(-7.0,0,11.9)],.07,D,8);sf=mat('fun',(.08,.06,.04),None,.9)
    for x0,z0,x1,z1 in((14,5.9,5.0,12.6),(5.0,12.8,.1,16),(.0,16,-6.3,11.3),(-6.4,11.3,-9,5.5),(9.3,3.9,.1,15.6)):tb([(x0,0,z0),(x1,0,z1)],.035,sf,5)
    for xm,h in((.2,13),(5.2,10.6),(-6.2,9)):
        for g in(-1,1):
            for q in range(5):x=xm-1.3+q*.55;w,z=sec(x,1);tb([(x,g*w,z),(xm,0,h)],.03,sf,5)
    V=[(x,y,z) for z in(0,1) for x in np.linspace(0,1,8) for y in(0,)];[mesh('st',[(xm-.2-2.0*u,.25*math.sin(u*5),h+.1+(.75*(1-u)+.1)*v) for u in np.linspace(0,1,10) for v in(0,1)],[[2*i,2*i+1,2*i+3,2*i+2] for i in range(9)],mat('fl%d'%i_,c,None,.8),sm=True,link=True) for i_,(xm,h,c) in enumerate(((.1,16.2,(.45,.03,.03)),(5.1,12.8,(.50,.34,.05))))]
    str_([(.001,0),(.28,0),(.34,.35),(.30,.7),(.001,.8)],(-9.2,0,5.5),mat('felinar',(.7,.45,.12),None,.3),12)
NEG=lambda:mat('negrul',(.014,.015,.017),(.03,.03,.032),.35,5,spec=.6)
def s_loco():   # locomotiva cu abur ~1850, cu tender; rotile mari se invart separat
    N_=NEG();R_=mat('ros',(.33,.03,.02),(.24,.02,.015),.35,3,spec=.6);V_=mat('verde',(.02,.09,.05),(.03,.12,.065),.3,3,spec=.6);A_=metal((.80,.50,.16),.22,'alama');F_=metal((.35,.35,.36),.35,'fier2')
    str_([(.001,0),(.62,0),(.62,3.1),(.001,3.1)],(-1.0,0,1.75),V_,48,rot=(0,1.5708,0));[str_([(.63,-.04),(.645,0),(.63,.04)],(-1+i*.77,0,1.75),A_,48,rot=(0,1.5708,0)) for i in range(5)];str_([(.001,.10),(.45,.08),(.66,0),(.66,-.55),(.62,-.6)],(2.65,0,1.75),N_,48,rot=(0,1.5708,0));bol(.06,(2.78,0,1.75),A_,0,1)
    str_([(.20,0),(.17,.25),(.17,1.15),(.30,1.45),(.34,1.62),(.24,1.70),(.16,1.60)],(2.35,0,2.28),N_,36);str_([(.34,0),(.34,.06),(.24,.10),(.24,.42),(.16,.60),(.001,.66)],(.55,0,2.33),A_,36);str_([(.16,0),(.16,.3),(.20,.34),(.05,.5),(.001,.5)],(1.45,0,2.34),A_,28)
    cub((1.05,1.45,1.5),(-1.45,0,1.65),V_,0,.06);cub((1.5,1.7,.07),(-2.0,0,3.45),N_,0,.02);[tb([(x,g*.75,2.3),(x,g*.75,3.45)],.035,N_,8) for x in(-1.35,-2.6) for g in(-1,1)];cub((.06,1.4,1.0),(-1.35,0,2.85),V_,0,.02);cub((1.4,1.55,.08),(-2.1,0,1.25),N_,0,.01);[cub((1.3,.05,.75),(-2.0,g*.76,1.95),V_,0,.02) for g in(-1,1)]
    cub((5.2,.10,.26),(.2,-.62,1.02),R_,0,.02);cub((5.2,.10,.26),(.2,.62,1.02),R_,0,.02);cub((.14,1.7,.30),(2.95,0,1.02),R_,0,.03);[str_([(.07,0),(.07,.18),(.15,.20),(.15,.25),(.001,.27)],(3.0,g*.5,1.02),N_,20,rot=(0,1.5708,0)) for g in(-1,1)];str_([(.001,0),(.21,0),(.21,.85),(.001,.85)],(1.75,-.80,.86),N_,28,rot=(0,1.5708,0));tb([(2.35,0,2.9),(2.75,0,2.9)],.02,N_,6);str_([(.001,0),(.13,0),(.16,.24),(.001,.24)],(2.72,0,2.62),A_,24,rot=(0,1.3,0))
    cub((2.5,1.5,.95),(-4.35,0,1.72),V_,0,.05);cub((2.6,1.6,.06),(-4.35,0,2.2),N_,0,.02);cub((2.7,1.2,.2),(-4.35,0,1.12),R_,0,.02)
    C=mat('carb',(.012,.012,.013),(.05,.05,.055),.45,9,.05);[bol(.12+.08*rs.random(),(-5.4+2.1*rs.random(),(rs.random()-.5)*1.2,2.25+.22*rs.random()),C,.35,1.4,i,sub=2) for i in range(70)];[tb([(-5.5+i*.02,g*.7,1.3),(-5.5+i*.02,g*.7,1.31)],.02,A_) for i in(0,) for g in(-1,1)]
    b,mn,_=om_s(-2.2,-.05,70,(.10,.14,.26),(.06,.06,.07),z=1.28,hat='sapca',hc=(.05,.05,.055),barba=.5,poala=.5,poza={'upperarm01.L':(.1,-.3,.9),'lowerarm01.L':(0,.1,1)})
    for x in(-5.05,-3.7):roata_mare(.48,R_,8,(x,-.72,.48),.09,.12,N_)
    roata_mare(.42,R_,8,(2.1,-.72,.42),.08,.12,N_)
def s_roata_f():
    R_=mat('ros',(.33,.03,.02),(.24,.02,.015),.35,3,spec=.6);F_=metal((.45,.45,.46),.3,'fier2');roata_mare(1.,R_,12,(0,0,0),.13,.16);P=[(1.0,-.09),(1.05,-.09),(1.05,.05),(1.0,.05)];str_(P,(0,0,0),F_,72,sm=False,rot=(1.5708,0,0));str_([(.001,-.25),(.09,-.25),(.09,0),(.001,0)],(.42,0,0),F_,20,rot=(1.5708,0,0))
def s_flyer():   # Wright Flyer 1903 (12,3 m anvergura), din trei sferturi spate-lateral
    M=mat('mus',(.62,.57,.46),(.70,.65,.54),.85,2,.004);L=LEMN((.25,.16,.08),(.38,.25,.13));LX=LEMNX((.25,.16,.08),(.38,.25,.13));S_=mat('sarma',(.12,.12,.12),None,.5);ng=mat('ng',(.03,.03,.03),None,.5);B=6.15;c=1.98;h=1.88
    def aripa(z,x0,b,c,cam=.09):
        V=[];n=13;k=33
        for u in np.linspace(-1,1,k):
            for v in np.linspace(0,1,n):V.append((x0-c*v,u*b,z+cam*c*.5*math.sin(math.pi*v**.75)-abs(u)**2*.14*(b>3)))
        o=mesh('ar',V,[[i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j] for i in range(k-1) for j in range(n-1)],M,sm=True,link=True);o.modifiers.new('s','SOLIDIFY').thickness=.02
        for v in(0.,.72):tb([(x0-c*v,u*b,z+cam*c*.5*math.sin(math.pi*max(v,.001)**.75)-abs(u)**2*.14*(b>3)) for u in np.linspace(-1,1,17)],.028,L,6)
    for z in(.55,.55+h):aripa(z,0,B,c)
    for u in np.linspace(-1,1,9):
        for v in(0,.72):tb([(-c*v,u*B,.55-abs(u)**2*.14),(-c*v,u*B,.55+h-abs(u)**2*.14)],.022,L,6)
    U=np.linspace(-1,1,9);[tb([(-c*v,U[i]*B,.55-U[i]**2*.14+(h if s else 0)),(-c*v,U[i+1]*B,.55-U[i+1]**2*.14+(0 if s else h))],.006,S_,4) for i in range(8) for s in(0,1) for v in(0,.72)]
    for z in(.75,1.55):aripa(z,3.5,1.8,.75,.05)
    for g in(-1,1):
        tb([(-2.1,g*.65,.02),(1.5,g*.65,.02),(2.6,g*.62,.18),(3.25,g*.6,.75)],.035,LX,7,1);tb([(0,g*.65,.55+h*.6),(3.3,g*.6,1.55)],.022,LX,6);tb([(0,g*.65,.55),(3.2,g*.6,.85)],.022,LX,6);tb([(-2,g*.4,.6),(-4.2,g*.35,.95)],.022,LX,6);tb([(-2,g*.4,.55+h),(-4.2,g*.35,2.25)],.022,LX,6);V=[(-3.9,g*.3,.7),(-4.55,g*.3,.7),(-4.55,g*.3,2.5),(-3.9,g*.3,2.5)];mesh('dr',V,[[0,1,2,3]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.02
        # elice
        tb([(-1.3,g*1.55,1.45),(-2.35,g*1.55,1.45)],.03,S_,8);a0=.5+g*.4;[mesh('el',[(-2.38+.05*(w),g*1.55+(r*math.cos(a0+s*math.pi)-w*.10*(1.1-abs(r-.8))*math.sin(a0+s*math.pi)),1.45+r*math.sin(a0+s*math.pi)+w*.10*(1.1-abs(r-.8))*math.cos(a0+s*math.pi)) for r in np.linspace(.05,1.28,10) for w in(-1,1)],[[2*i,2*i+1,2*i+3,2*i+2] for i in range(9)],L,sm=True,link=True).modifiers.new('s','SOLIDIFY') for s in(0,1)]
    cub((.75,.42,.35),(-.75,.45,.85),ng,0,.03);tb([(-.2,.95,.9),(-.2,.95,2.2)],.05,metal(),8)
    b=om_s(0,0,0,(.05,.05,.06),(.05,.05,.055),poala=.47,br=None,cute=4,ampl=.2,hat='sapca',hc=(.06,.055,.05),poza={'upperarm01.L':(.15,.6,.9),'lowerarm01.L':(0,.9,.3),'upperarm01.R':(-.15,.6,.9),'lowerarm01.R':(0,.9,.3)})[0]
    from mathutils import Matrix;Q=Matrix.Translation((-.95,-.35,.98))@Matrix.Rotation(math.radians(90),4,'Z')@Matrix.Rotation(math.radians(86),4,'X')@Matrix.Translation((0,0,-.9));bpy.context.view_layer.update();[setattr(o,'matrix_world',Q@o.matrix_world) for o in b]
def s_astronaut():   # costum Apollo A7L
    A_=(.66,.66,.65);b,mn,hd=om(0,0,piele=(.20,.21,.22),rot=28,h=1.80,camasa=A_,pant=A_,incalt=(.30,.31,.33),lat=.062,par_=(.05,.03,.02),poza={'upperarm01.L':(.55,-.75,.35),'lowerarm01.L':(.15,-.45,.9),'upperarm01.R':(-.55,-.75,.35),'lowerarm01.R':(-.15,-.35,.95),'upperleg01.L':(.18,-1,.28),'lowerleg01.L':(.05,-1,-.12),'upperleg01.R':(-.18,-1,-.05),'lowerleg01.R':(-.05,-1,-.35)})
    a=math.radians(28);R=lambda p:(p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a),p[2]);al=mat('costum',(.58,.58,.57),(.70,.70,.69),.85,14,.012);go=metal((.85,.52,.14),.10,'viz');gr=mat('gri',(.20,.21,.22),None,.6);z=hd[2]+.10
    bol(.205,R((0,-.03,z)),al,0,1,sub=5,sc=(1,1.05,1.08));o=bol(.190,R((0,-.105,z+.005)),go,0,1,sub=5,sc=(.95,.92,.86));o.rotation_euler=(0,0,a);str_([(.19,0),(.215,.02),(.215,.06),(.18,.08)],R((0,-.0,z-.24)),metal((.6,.6,.62),.3),36)
    cub((.50,.27,.70),R((0,.31,1.25)),al,a,.05);cub((.46,.25,.18),R((0,.31,1.70)),al,a,.04);cub((.30,.12,.20),R((0,-.25,1.20)),al,a,.03)
    for g,c in((-1,(.45,.03,.03)),(1,(.03,.08,.35))):
        str_([(.035,-.03),(.045,0),(.035,.03)],R((g*.09,-.245,1.37)),mat('cn%d'%g,c,None,.4),20,rot=(1.57,0,a));tb([R((g*.09,-.26,1.37)),R((g*.28,-.20,1.30)),R((g*.27,.15,1.22)),R((g*.20,.20,1.20))],.022,gr,9,1)
    cub((.11,.008,.07),R((-.235,-.14,1.44)),mat('steag',(.42,.04,.05),None,.7),a+.9,0)
    v=np.empty(len(b[0].data.vertices)*3);b[0].data.vertices.foreach_get('co',v);v=v.reshape(-1,3);v=v[v[:,2]<.10];lx=v@np.array([math.cos(a),math.sin(a),0])
    for q in(v[lx>np.median(lx)+.03],v[lx<np.median(lx)-.03]):
        c=(q.min(0)+q.max(0))/2;o=bol(1,(c[0],c[1],max(.08,q[:,2].min()+.10)),al,0,1,sub=4,sc=(.090,.175,.100));o.rotation_euler=(0,0,a);o=bol(1,(c[0],c[1],max(.02,q[:,2].min()+.03)),gr,0,1,sub=4,sc=(.095,.185,.045));o.rotation_euler=(0,0,a)
        str_([(.085,0),(.105,.02),(.105,.08),(.09,.10)],(c[0]+.05*-math.sin(a)*1,c[1]+.05*math.cos(a),max(.1,q[:,2].min()+.14)),al,30)
    for s,y_ in(('.L',0),('.R',0)):bol(.075,np.array(mn[s]),gr,.1,3,sub=3,sc=(1,1,1.1))
def s_petri():   # placa Petri vazuta de sus: colonii de stafilococ si mucegaiul care le opreste
    g=sticla();str_([(1.,0),(1.,.16),(.975,.16),(.97,.02),(.001,.02)],(0,0,0),g,128);str_([(.965,.02),(.965,.07),(.001,.07)],(0,0,0),mat('agar',(.52,.36,.12),(.58,.42,.16),.25,1,sss=.2),96)
    c=mat('colonii',(.68,.50,.16),(.80,.66,.30),.3,8,sss=.2);mx,my=-.38,.34;k=0
    while k<230:
        r=.93*math.sqrt(rs.random());a=rs.random()*6.28;x,y=r*math.cos(a),r*math.sin(a);d=math.hypot(x-mx,y-my)
        if d<.50 and rs.random()<.985:continue
        bol(.016+.022*rs.random()*(1 if d>.62 else .45),(x,y,.072),c,.05,2,k,(1,1,.5),2);k+=1
    V=[];n,m=60,120   # Penicillium: margine alba, pufoasa, centru verde-albastrui cu striuri
    C=[]
    for i in range(n):
        t=i/(n-1)
        for j in range(m):a=j/m*6.283;r=.27*t*(1+.06*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,0)))*t);f=.5+.5*math.sin(a*17+3*noise.noise(Vector((math.cos(a)*3,math.sin(a)*3,1))));V.append((mx+r*math.cos(a),my+r*math.sin(a),.07+.045*(1-t**3)*(1-.25*f*(t>.2))+.012*noise.fractal(Vector((math.cos(a)*r*60,math.sin(a)*r*60,0)),1,2,4)));e=ss(t,.70,.86);C.append(mixc(mixc((.10,.20,.14),(.17,.30,.22),f),(.78,.80,.74),e))
    mesh('pen',V,[[i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j] for i in range(n-1) for j in range(m)],mat('pen',(1,1,1),None,.95,attr=True),np.array(C),sm=True,link=True)
def s_auto30():   # automobil din anii '30
    R_=mat('vopsea',(.30,.02,.02),None,.18,spec=.8);N_=NEG();Cr=metal((.75,.75,.76),.12,'crom');G=mat('geam',(.05,.065,.075),None,.06,spec=.9);Cu=mat('cauc',(.015,.015,.016),None,.8)
    extr([(-1.55,.50),(-1.60,1.05),(-1.35,1.14),(-1.18,1.62),(-.95,1.72),(.20,1.72),(.42,1.62),(.55,1.12),(1.75,1.05),(1.85,.95),(1.85,.50)],1.24,(0,0,0),R_,0,.07);extr([(-1.02,1.20),(-.90,1.58),(-.42,1.60),(-.42,1.20)],1.30,(0,0,0),G,0,.03);extr([(-.34,1.20),(-.34,1.60),(.14,1.60),(.34,1.52),(.44,1.20)],1.30,(0,0,0),G,0,.03);tb([(-1.5,-.64,1.08),(1.78,-.64,1.0)],.018,Cr,6);tb([(-.38,-.655,.55),(-.38,-.655,1.18)],.008,N_,5);cub((.14,.03,.03),(-.50,-.67,1.08),Cr,0,.01)
    extr([(1.80,.52),(1.80,1.10),(1.92,1.10),(1.98,.52)],.55,(0,0,0),Cr,0,.03)
    for x in(-1.12,1.28):
        for g in(-1,1):
            t=np.linspace(.15,math.pi-.05,16);V=[(x+.47*math.cos(a)*(1.12 if math.cos(a)<0 else 1.0),g*(.52+.28*w),.36+.47*math.sin(a)) for a in t for w in(0,1)];mesh('ar',V,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(15)],N_,sm=True,link=True).modifiers.new('s','SOLIDIFY').thickness=.03;str_([(.22,-.09),(.34,-.09),(.36,-.04),(.36,.04),(.34,.09),(.22,.09)],(x,g*.68,.36),Cu,48,rot=(1.5708,0,0));str_([(.001,-.11),(.08,-.11),(.10,-.07),(.22,-.06),(.23,-.09)],(x,g*.68,.36),Cr if g<0 else N_,40,rot=(1.5708,0,0));[tb([(x+.06*math.cos(a),g*.68-.07,.36+.06*math.sin(a)),(x+.22*math.cos(a),g*.68-.06,.36+.22*math.sin(a))],.008,Cr,5) for a in np.arange(0,6.28,.35)]
    for g in(-1,1):cub((1.5,.24,.05),(.08,g*.72,.34),N_,0,.02);o=str_([(.001,0),(.10,.04),(.13,.16),(.13,.19),(.001,.20)],(1.62,g*.56,.96),Cr,28,rot=(0,1.5708,0))
    cub((.07,1.5,.10),(2.02,0,.48),Cr,0,.02);cub((.07,1.5,.10),(-1.75,0,.48),Cr,0,.02);str_([(.001,-.09),(.34,-.09),(.36,0),(.34,.09),(.001,.09)],(-1.78,0,.86),Cu,40,rot=(0,1.5708,0))
def _wil(q):
    a,b=(1,-1) if q else (-1,1);om_s(0,0,90,(.05,.05,.06),(.06,.06,.065),hat='sapca',hc=(.06,.055,.05),poala=.48,br=None,cute=4,ampl=.3,tr=.18,poza={'upperleg01.L':(.05,-1,.65*a),'lowerleg01.L':(.02,-1,-.25-.9*(a<0)),'upperleg01.R':(-.05,-1,.65*b),'lowerleg01.R':(-.02,-1,-.25-.9*(b<0)),'upperarm01.L':(.2,-.85,.6*b),'lowerarm01.L':(0,-.2,1),'upperarm01.R':(-.2,-.85,.6*a),'lowerarm01.R':(0,-.2,1)})
def s_wilbur0():_wil(0)
def s_wilbur1():_wil(1)
def s_robot():
    A_=mat('alb',(.78,.79,.80),None,.22,spec=.7);N_=mat('viz',(.01,.012,.018),None,.06,spec=.9);G=mat('gri',(.16,.17,.19),None,.5);E_=mat('ochi_r',(.1,.8,1),None,.3);q=E_.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.12,.75,1,1);q.inputs['Emission Strength'].default_value=5
    bol(.50,(0,0,.62),A_,0,1,sc=(.92,.85,1.08),sub=5);str_([(.20,0),(.17,.10),(.19,.18)],(0,0,1.10),G,32);bol(.46,(0,0,1.56),A_,0,1,sc=(1.12,.92,.84),sub=5);bol(.43,(0,-.085,1.56),N_,0,1,sc=(1.02,.88,.66),sub=5)
    for g in(-1,1):
        bol(.075,(g*.17,-.452,1.58),E_,0,1,sc=(.85,.25,1.15),sub=4);str_([(.001,0),(.13,0),(.14,.05),(.10,.10),(.001,.10)],(g*.50,0,1.56),G,28,rot=(0,g*1.5708,0));tb([(g*.33,0,.94),(g*.66,-.10,.66),(g*.60,-.34,.48)],[.085,.075,.065],A_,14,1);bol(.095,(g*.60,-.38,.46),G,0,1,sub=3);bol(.15,(g*.24,-.05,.10),G,0,1,sc=(1,1.4,.7),sub=4)
    t=np.linspace(-.9,.9,14);tb([(.10*u,-.462+.02*u*u,1.435+.025*u*u) for u in t],.010,E_,6);tb([(0,0,1.93),(0,0,2.10)],.015,G,8);bol(.045,(0,0,2.13),E_,0,1,sub=3);str_([(.001,-.01),(.085,-.01),(.085,.01),(.001,.01)],(0,-.43,.72),E_,28,rot=(1.57,0,0))
VED=dict(wilbur0=(0,4),wilbur1=(0,4),robot=(12,6),roata_l=(0,0),caruta=(-6,10),barca=(-10,7),caravela=(-14,4),loco=(-9,5),roata_f=(0,0),flyer=(-38,12),astronaut=(0,3),petri=(0,86),auto30=(-8,6))
for n in N_:
    S=veg.start();globals()['S']=S;globals()['s_'+n]();az,el=VED[n];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[]
    for o in S.objects:
        if o.type=='MESH':
            e=o.evaluated_get(dg);v=np.empty(len(e.data.vertices)*3);e.data.vertices.foreach_get('co',v);V.append(np.c_[v.reshape(-1,3),np.ones(len(v)//3)]@np.array(o.matrix_world).T)
    V=np.concatenate(V)[:,:3];a,e=math.radians(az),math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)));RM=np.array(d.to_track_quat('Z','Y').to_matrix());ct=(V.min(0)+V.max(0))/2;U=(V-ct)@RM;l2,h2=U.min(0),U.max(0);w,h=(h2-l2)[:2];cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=d.to_track_quat('Z','Y').to_euler();c.location=Vector(ct+RM@np.array([(l2[0]+h2[0])/2,(l2[1]+h2[1])/2,90]));cd.ortho_scale=max(w,h)*1.02;cd.clip_end=400
    lumina('sky',.95 if n!='petri' else .8,4.6 if n!='petri' else 3.,(-.55,-.62,.62) if n!='petri' else (-.5,.3,.8),(1,.93,.82));W1,H1=int(Wm*w/max(w,h)),int(Wm*h/max(w,h));rend('out/%s.png'%n,W1,H1,Sm,True,.15);pp=(-np.array(c.location))@RM;ku=max(W1,H1)/cd.ortho_scale;json.dump({'w':W1,'h':H1,'ox':float(W1/2+pp[0]*ku),'oy':float(H1/2-pp[1]*ku),'k':float(ku)},open('out/%s.json'%n,'w'));print('gata',n)
