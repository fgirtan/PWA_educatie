def coloana(x,y,z,h,r,m,can=20,cap='d',ent=1):
    k=can*6;a=np.arange(k)/k*2*np.pi;f=1-.075*(1-np.abs(np.cos(a*can/2)))**1.0*1.0;t=np.linspace(0,1,10);R=r*(1-.20*t**1.15+.03*np.sin(np.pi*t));V=np.stack([R[:,None]*f*np.cos(a),R[:,None]*f*np.sin(a),np.repeat(h*t[:,None],k,1)],-1).reshape(-1,3);i=np.arange(9)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);o=mesh('col',V,F,m,sm=False,link=True);o.location=(x,y,z)
    str_([(r*.80,0),(r*1.18,.16*r*2),(r*1.18,.20*r*2)],(x,y,z+h),m,32);cub((r*2.5,r*2.5,r*.42),(x,y,z+h+r*.62),m,0,.01)
COL={}
def partenon(x,y,z,s=1,rot=0):
    M=PIATRA((.56,.50,.40),(.74,.69,.58),1.1);T=mat('tig',(.36,.17,.09),(.46,.24,.14),.9,3);h0=len(S.collection.objects);B=[]
    W_=30.9*s;L_=69.5*s;H=10.4*s;r=.95*s
    for i in range(3):cub((W_+(3-i)*1.4*s,L_+(3-i)*1.4*s,.55*s),(0,0,(.27+.55*i)*s),M,0,.03)
    z0=1.65*s;xs=np.linspace(-W_/2+1.1*s,W_/2-1.1*s,8);ys=np.linspace(-L_/2+1.1*s,L_/2-1.1*s,17)
    for u in xs:coloana(u,ys[0],z0,H,r,M);coloana(u,ys[-1],z0,H,r,M)
    for v in ys[1:-1]:coloana(xs[0],v,z0,H,r,M,20);coloana(xs[-1],v,z0,H,r,M,20)
    cub((W_*.68,L_*.78,H+.5*s),(0,0,z0+H/2+.3*s),M,0,.02);e=z0+H+.82*s;cub((W_,L_,1.35*s),(0,0,e+.67*s),M,0,.03);al=mat('met',(.05,.10,.22),None,.8);ro=mat('ros',(.38,.08,.05),None,.8)
    cub((W_+.05,L_+.05,1.35*s),(0,0,e+2.05*s),M,0,.02)
    for i in range(15):u=-W_/2+.5*s+i*(W_-1*s)/14;cub((.85*s,.22*s,1.35*s),(u,-L_/2-.06*s,e+2.05*s),al,0,.02)
    for i in range(33):v=-L_/2+.5*s+i*(L_-1*s)/32;[cub((.22*s,.85*s,1.35*s),(g*(W_/2+.06*s),v,e+2.05*s),al,0,.02) for g in(-1,1)]
    cub((W_+1.9*s,L_+1.9*s,.55*s),(0,0,e+3.0*s),M,0,.03);f=e+3.27*s
    extr([(-W_/2-.9*s,0),(W_/2+.9*s,0),(0,4.0*s)],L_+1.0*s,(0,0,f),M,0,.03);extr([(-W_/2+1.6*s,.35*s),(W_/2-1.6*s,.35*s),(0,3.35*s)],.1,(0,-L_/2-.55*s,f),ro,0,0)
    for g in(-1,1):cub((math.hypot(W_/2+1.2*s,4.3*s),L_+2*s,.28*s),(g*(W_/4+.5*s),0,f+2.1*s),T,0,.03,ry_=g*math.atan2(4.0,W_/2/s+.9))
    for i in range(13):   # statui in fronton
        u=(i-6)/6;hh=(1-abs(u))*3.0*s+.35*s;bol(.42*s,(u*W_*.40,-L_/2-.75*s,f+.35*s+hh*.32),M,.3,2,i,(.8,.7,max(.6,hh/s*.75)),3)
    c,s_=math.cos(rot),math.sin(rot)
    for o in list(S.collection.objects)[h0:]:p=o.location.copy();o.location=(x+p.x*c-p.y*s_,y+p.x*s_+p.y*c,z+p.z);e_=o.rotation_euler;o.rotation_mode='XYZ';o.rotation_euler=(Matrix_(rot)@o.rotation_euler.to_matrix()).to_euler()
def Matrix_(a):
    from mathutils import Matrix;return Matrix.Rotation(a,3,'Z')
def chiparos(sd=1,H=9):
    rg=np.random.default_rng(sd);n=30000;t=rg.random(n)**.85;a=rg.random(n)*6.283;r=(.95*np.sin(np.pi*np.clip(t*.92+.06,0,1))**.75)*(1+.16*np.sin(a*5+t*9))*(.72+.28*rg.random(n));P=np.stack([r*np.cos(a),r*np.sin(a),.25+t*(H-.3)],1);N_=np.stack([np.cos(a),np.sin(a),.9+0*a],1);V,F,C=veg.frunze(P,N_,.26,rg,(.015,.045,.015),(.045,.085,.03),.35,.6);T,G=veg.tub([[0,0,0],[0,0,1.2]],[.13,.1],8)
    return [mesh('ch',V,F,mat('ch',(1,1,1),None,.6,attr=True,tr=.2),C),mesh('tr',T,G,veg.BARK())]
def maslin(sd=3):return veg.copac(sd,5,.26,.22,1.1,4,.12,16000,(.10,.13,.07),(.22,.26,.16),asp=.3)
ALB_=(.62,.57,.48)
def sc_grecia():
    def hf(x,y):
        d=math.hypot((x-2)/1.0,(y-82)/1.05);return .07*nz(x,y,.3)+5.6*ss(-d,-36+3*nz(x,y,.12),-28)+1.3*nz(x,y,.3,5,3)*ss(-d,-37,-32)*ss(d,26,29)+ss(y,140,420)*(16+34*nz(x,y,.006,5,3))
    def cf(x,y,z):d=math.hypot(x-2,(y-82)/1.05);st=ss(d,27,29.5)*(1-ss(d,35,37));c=mixc(verde(x,y,(.10,.095,.04),(.20,.17,.08)),(.33,.27,.18),ss(nz(x,y,.3),-.05,.3));return mixc(c,(.40,.34,.25),st)
    teren(hf,cf,nx=360,ny=420);partenon(2,85,5.5,.62,.50);iarba_pe(hf,900,c1=(.12,.11,.04),c2=(.28,.23,.10))
    Z=zid((.50,.44,.34),(.62,.56,.45),(.36,.31,.23),1.5,.6,bump=.05)
    for a in np.linspace(3.5,5.95,26):cub((3.6,1,3.0),(2+30.3*math.cos(a),82+31.6*math.sin(a),4.4),Z,a+math.pi/2,.05)
    M=PIATRA((.56,.50,.40),(.74,.69,.58),1.1)
    for i in range(4):cub((9-.9*i,1.1,.20),(-6.1,2.6+.9*i,.10+.2*i),M,0,.03)
    for i,x in enumerate((-9.6,-7.6,-5.6,-3.6)):coloana(x,7.0,.8,4.6,.36,M)
    cub((8.2,1.0,.6),(-6.6,7,5.95),M,0,.03);cub((8.8,1.4,.28),(-6.6,7,6.4),M,0,.03)
    O=maslin();K_=chiparos()
    for x,y,s in((8.6,6,1),(11.5,11,1.1),(-13,16,1.1),(16,20,1.2),(5.5,19,1),(-18,24,1.2)):pune(O,x,y,hf(x,y),s)
    for x,y,s in((10.4,8,.9),(-12.2,9,1),(13.3,15,1),(20,27,1.1),(-21,30,1.1)):pune(K_,x,y,hf(x,y),s)
    oala(.55,-.6,.72,.95,(.42,.16,.06));str_([(.34,0),(.34,.06),(.26,.10),(.26,.62),(.34,.66),(.34,.72)],(.55,-.6,0),M,32)
    cu=dict(cute=19,ampl=1.15,incalt=(.22,.13,.07),br=None)
    b,mn,_=om_(1.45,-.5,-75,ALB_,pel=(.20,.06,.05),pel_l=.30,barba=.7,poza={'upperarm01.R':(-.25,-.25,.9),'lowerarm01.R':(.1,-.1,1)},**cu);bol(.035,np.array(mn['.R'])+[0,0,-.05],M,.1,2)
    om_(2.7,-.1,-60,(.20,.30,.46),sd=3,barba=.6,**cu);om_(3.8,.4,-55,ALB_,par_=(.4,.38,.34),barba=1.2,pel=(.5,.44,.30),sd=4,**cu);om_(4.9,-.4,-50,(.46,.30,.12),sd=5,barba=.9,**cu)
    om_(-.9,-.4,45,ALB_,barba=.5,sd=6,pel=(.10,.16,.10),pel_l=.3,poza={'upperarm01.L':(.5,-.1,.8),'lowerarm01.L':(.1,.6,.8)},**cu);om_(-2.4,.2,50,(.44,.16,.08),sd=7,barba=.5,**cu);om_(-3.4,-.3,35,ALB_,an=60,par_=(.45,.43,.4),barba=1.3,**cu)
    lumina('sky',.8,4.8,(-.7,-.60,.55),(1,.90,.74));gata()
def sc_roma():
    hf=lambda x,y:.06*nz(x,y,.3)+ss(y,60,300)*(14+26*nz(x,y,.009,5,4));dr=lambda x,y:abs(x-1.2-.02*y)
    teren(hf,lambda x,y,z:verde(x,y,(.085,.095,.03),(.17,.16,.06)));iarba_pe(hf,1500,ok=lambda x,y:dr(x,y)>2.6,**IARBA)
    R=PIATRA((.13,.125,.12),(.27,.26,.245),2.5)   # drumul pavat cu lespezi poligonale
    for j in range(64):
        y=-9+j*.78*(1+j*.012)
        for i in range(6):bol(.46,(1.2+.02*y+(i-2.5)*.72+(.18 if j%2 else -.18),y+.12*rs.normal(),-.02),R,.25,1.1,i+j*7,(1.02,1.0*(1+j*.012),.16),3)
    B=zid((.44,.40,.32),(.56,.52,.43),(.30,.27,.21),.7,.35);
    for g in(-1,1):
        for j in range(40):y=-9+j*1.25;cub((.28,1.2,.24),(1.2+.02*y+g*2.35,y,.08),B,.0,.03)
    M=zid((.42,.33,.21),(.56,.45,.31),(.30,.23,.15),1.3,.55,bump=.05);yA=56
    def arcada(z0,h,pas,lp,gr,n,x0):   # un rand de arce
        r=(pas-lp)/2;P=[]
        for i in range(n):
            x=x0+i*pas;cub((lp,gr,h-r-.6),(x,yA,z0+(h-r-.6)/2),M,0,.03);cub((lp+.35,gr+.35,.35),(x,yA,z0+h-r-.6),M,0,.03);t=np.linspace(0,math.pi,22);c=x+pas/2;zz=z0+h-r-.6
            extr([(c-pas/2,zz+r+.6),(c-pas/2,zz)]+[(c-r*math.cos(a),zz+r*math.sin(a)) for a in t]+[(c+pas/2,zz),(c+pas/2,zz+r+.6)],gr,(0,yA,0),M,0,0)
            for q in range(13):a=(q+.5)/13*math.pi;cub((.16*pas/2.4,gr+.16,.62),(c-(r+.28)*math.cos(a),yA,zz+(r+.28)*math.sin(a)),M,0,.02,ry_=-(math.pi/2-a)) if 0 else 0
        cub((n*pas+lp,gr+.5,.4),(x0+(n-1)*pas/2+pas/2,yA,z0+h+.1),M,0,.03)
    arcada(0,8.4,7.4,2.0,3.0,13,-47);arcada(8.6,6.6,7.4,1.8,2.5,13,-47);arcada(15.4,2.9,2.466,.75,1.9,39,-47.2);cub((98,2.2,1.0),(1,yA,19.0),M,0,.04)
    K_=chiparos();[pune(K_,x,y,0,s) for x,y,s in((-7.6,7,.75),(-9.5,15,.9),(-12,26,1.05),(9.2,8,.75),(11,16,.9),(13.5,27,1.05))]
    O=maslin();[pune(O,x,y,0,s) for x,y,s in((-13,12,1.2),(15,13,1.2),(-20,22,1.3),(22,24,1.3))]
    for i in range(4):y=9+i*5;pass
    cu=dict(cute=15,ampl=1.1,incalt=(.20,.12,.07),br=None,barba=0)
    om_(-1.0,-.6,35,(.66,.62,.54),pel=(.66,.62,.54),pel_l=.16,poza={'upperarm01.L':(.3,-.7,.6),'lowerarm01.L':(-.2,.0,1)},**cu);om_(.1,-.5,-30,(.66,.62,.54),pel=(.32,.03,.05),pel_l=.2,sd=3,**cu);om_(-2.2,.1,40,(.20,.28,.18),sex=0,h=1.6,par_l=.10,par_=(.07,.03,.012),pel=(.45,.28,.10),pel_l=.4,sd=4,cute=15)
    for i,(x,y) in enumerate(((3.9,1.2),(4.9,.5))):   # legionari
        b,mn,hd=om_s(x,y,-20,(.36,.035,.03),None,fc=.66,poala=.42,par_=(.04,.025,.015),sd=i,piele=(.52,.31,.20),poza={'upperarm01.R':(-.4,-.6,.5),'lowerarm01.R':(-.1,.4,.9)})
        F_=mat('fier',(.42,.42,.43),(.6,.6,.6),.32,9);F_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1;r_=math.radians(-20)
        for q in range(6):str_([(.212-.006*abs(q-3),0),(.222-.006*abs(q-3),.045),(.214-.006*abs(q-3),.075)],(x,y,1.02+q*.062),F_,40,sc=(1,.72,1),rot=(0,0,r_))
        str_([(.135,-.02),(.128,.03),(.118,.10),(.08,.15),(.02,.17),(.001,.17)],(hd[0],hd[1]-.01,hd[2]+.10),F_,32,rot=(0,0,r_));sh=mat('scut',(.40,.03,.025),(.30,.02,.02),.5,5);a0=np.linspace(-.55,.55,13);hv=[(.62*math.sin(t),-.62*math.cos(t)+.30) for t in a0];c_,s__=math.cos(r_),math.sin(r_)
        V=[(x+.05+(u+.13)*c_-v*s__,y+(u+.13)*s__+v*c_-.28,z) for z in(.28,1.32) for u,v in hv];o=mesh('scut',V,[[q,q+1,q+14,q+13] for q in range(12)],sh,sm=True,link=True);o.modifiers.new('s','SOLIDIFY').thickness=.03;bol(.085,(x+.05+.13*c_+.34*s__,y+.13*s__-.33*c_-.28,.80),F_,0,1,sc=(1,.6,1))
        tb([(mn['.R'][0],mn['.R'][1],0),(mn['.R'][0],mn['.R'][1],1.95)],.018,LEMN());str_([(.001,.30),(.03,.12),(.02,0)],(mn['.R'][0],mn['.R'][1],1.93),F_,10)
    lumina('sky',.8,4.8,(-.7,-.60,.55),(1,.90,.74));gata()
def sc_castel():
    def hf(x,y):d=math.hypot((x-1)/1.25,y-82);return .07*nz(x,y,.3)+3.9*ss(-d,-46,-17)+1.2*nz(x,y,.12,5,2)*ss(-d,-46,-28)+ss(y,110,400)*(20+40*nz(x,y,.007,5,9))
    dr=lambda x,y:abs(x+.2-2.6*math.sin(y*.085))
    teren(hf,lambda x,y,z:mixc(verde(x,y),(.20,.15,.09),ss(1.3-dr(x,y)+.3*nz(x,y,1),0,.5)*(y<68)));iarba_pe(hf,1500,ok=lambda x,y:dr(x,y)>1.5,**IARBA)
    M=zid((.34,.32,.285),(.47,.445,.40),(.27,.25,.22),.9,.42,bump=.05);T=zid((.07,.10,.16),(.11,.145,.21),(.03,.045,.07),.5,.35,r=.6);ng=mat('ng',(.012,.011,.012));Z=3.5
    def cren(cx,cy,w,rot,z,gr=1.1):n=int(w/1.35);[cub((.72,gr,.9),(cx+((i+.5)/n-.5)*w*math.cos(rot),cy+((i+.5)/n-.5)*w*math.sin(rot),z+.45),M,rot,.03) for i in range(n)]
    def turn(x,y,r,h,con=1):
        str_([(r*1.10,-3),(r*1.02,1.5),(r,2),(r,h-1.6),(r*1.17,h-.9),(r*1.17,h)],(x,y,Z),M,56,sm=False)
        for i in range(int(r*6)):a=(i+.5)/int(r*6)*6.283;cub((.62,.5,.85),(x+r*1.08*math.cos(a),y+r*1.08*math.sin(a),Z+h+.4),M,a+math.pi/2,.03)
        if con:str_([(r*1.05,0),(r*.99,.2),(r*.50,r*1.55),(.04,r*3.1)],(x,y,Z+h+.25),T,48);tb([(x,y,Z+h+r*3.1),(x,y,Z+h+r*3.1+1.6)],.05,ng,6)
        else:str_([(r*1.1,0),(.001,.02)],(x,y,Z+h),M,40)
        for z,a in((h*.35,-1.75),(h*.62,-1.35),(h*.80,-1.8)):cub((.34,.5,1.2),(x+r*math.cos(a),y+r*math.sin(a),Z+z),ng,a+math.pi/2,0)
    yF=70;
    for x0,x1 in((-13,-2.6),(4.6,15)):cub((x1-x0,1.6,7.5),((x0+x1)/2,yF,Z+2.2),M,0,.05);cren((x0+x1)/2,yF,x1-x0,0,Z+5.95,1.6)
    for x in(-13,15):cub((1.6,26,7.5),(x,yF+13,Z+2.2),M,0,.05)
    cub((28,1.6,8.5),(1,yF+26,Z+2.5),M,0,.05)
    turn(-13,yF,2.7,10.5);turn(15,yF,2.7,10.5);turn(-2.2,yF-.4,1.9,9.5);turn(4.2,yF-.4,1.9,9.5);turn(-11,yF+26,2.6,13);turn(14,yF+25,2.5,13)
    t=np.linspace(0,math.pi,18);extr([(-1.5,8),(-1.5,-3)]+[(1-1.35*math.cos(a),3.2+1.35*math.sin(a)) for a in t][:0]+[(-.5,-3),(-.5,2.6)]+[(1-1.5*math.cos(a),2.6+1.5*math.sin(a)) for a in t]+[(2.5,-3),(3.5,-3),(3.5,8)],2,(0,yF-.2,Z),M,0,0);cren(1,yF-.2,5,0,Z+8,2);us=LEMN((.06,.035,.02),(.13,.08,.045));cub((3.2,.25,5.2),(1,yF+.5,Z+1.6),us,0,0);
    for i in range(6):cub((.07,.1,5),(-.2+i*.5,yF+.2,Z+1.6),mat('f',(.05,.05,.055),None,.4),0,0)
    cub((9,8,19),(2.5,yF+15,Z+7),M,0,.06);[cren(2.5,yF+11,9,0,Z+16.5),cren(-2,yF+15,8,math.pi/2,Z+16.5),cren(7,yF+15,8,math.pi/2,Z+16.5)];[cub((.7,.4,1.8),(2.5+a,yF+10.95,Z+z),ng,0,0) for a in(-2.6,0,2.6) for z in(9,13)]
    hr=mat('hrn',(.45,.40,.31),(.58,.53,.43),.95,2,.02);P=mat('pai2',(.20,.15,.07),(.38,.30,.15),.95,26.,.05,stretch=(1,.14,.2));L=LEMN((.05,.03,.018),(.11,.065,.035))
    for x,y,r in((-7.6,6.2,.45),(8.2,7.5,-.45),(-10.5,16,.35),(11.8,18,-.3)):
        W_=casa_g(x,y,5.4,3.6,2.2,2.2,hr,P,r,.45,1,(1.4,),gros=.30)
        for a in(-2.6,-1.35,.35,2.6):p=W_(a,-1.84,1.1);cub((.16,.10,2.2),p,L,r,.01)
        for z in(.1,2.1):cub((5.3,.10,.16),W_(0,-1.84,z),L,r,.01)
    T_=veg.copac(8,8);[pune(T_,x,y,hf(x,y),s) for x,y,s in((-15,24,1.1),(18,27,1.1),(-24,34,1.2),(27,36,1.3),(-31,50,1.3),(34,55,1.3),(-20,44,1),(23,46,1))]
    om_s(-3.0,-.4,30,(.30,.18,.08),(.13,.10,.07),hat='paie',hc=(.40,.29,.12),barba=.6,poza={'upperarm01.R':(-.4,-.6,.5),'lowerarm01.R':(-.1,.3,.9)});om_(-1.7,-.1,-25,(.16,.24,.12),sex=0,h=1.62,hat='boneta',hc=(.62,.58,.50),par_=(.1,.05,.02),br=(.5,.45,.35));om_s(.0,.5,5,(.36,.10,.06),(.16,.14,.11),h=1.12,an=7)
    F_=mat('zale',(.20,.20,.21),(.42,.42,.44),.38,60,.01);F_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    b,mn,hd=om_s(3.6,-.3,-30,(.07,.12,.34),(.16,.16,.17),poala=.36,par_=None,incalt=(.15,.15,.16),pel=(.05,.09,.28),pel_l=.2,poza={'upperarm01.R':(-.4,-.6,.6),'lowerarm01.R':(.1,-.2,1)});str_([(.175,-.16),(.150,-.07),(.128,0),(.126,.07),(.10,.135),(.05,.175),(.001,.185)],(hd[0],hd[1]-.01,hd[2]+.085),F_,32);cub((.17,.03,.022),(hd[0]-.045,hd[1]-.125,hd[2]+.10),ng,math.radians(-30),0)
    p=mn['.R'];cub((.045,.014,.95),(p[0],p[1]-.02,.52),F_,.5,.004);cub((.26,.04,.04),(p[0],p[1]-.02,1.0),mat('al',(.6,.38,.1),None,.3),-.5,.01);tb([(p[0],p[1]-.02,1.0),(p[0],p[1]-.02,1.18)],.016,L)
    om_(5.0,.2,-35,(.34,.10,.22),sex=0,h=1.64,hat=None,par_=(.20,.09,.03),par_l=.34,br=(.6,.4,.1),pel=(.10,.05,.12),pel_l=.15)
    lumina('sky',.8,4.7,(-.65,-.60,.58),(1,.91,.78));gata();pix(st0=(-13,yF,Z+10.5+2.7*3.1+1.6),st1=(15,yF,Z+10.5+2.7*3.1+1.6),st2=(-2.2,yF-.4,Z+9.5+1.9*3.1+1.6),st3=(4.2,yF-.4,Z+9.5+1.9*3.1+1.6))
def casa_or(x,y,l,ad,h,hr,ct,rot=0,sd=0):   # casa de oras cu paianta, fronton spre noi
    r=np.random.default_rng(sd);hr_=mat('hr%d'%sd,ct,tuple(min(1,c*1.25) for c in ct),.9,2,.015);L=LEMN((.045,.027,.016),(.10,.06,.035));T=mat('tigl',(.27,.075,.035),(.40,.14,.07),.85,7,.04,stretch=(1,1,3));ng=mat('gm',(.03,.045,.06),None,.1,spec=.7);c,s=math.cos(rot),math.sin(rot);W_=lambda a,b,z:(x+a*c-b*s,y+a*s+b*c,z);n=int(h//2.6);hn=h/n
    extr([(-l/2,0),(l/2,0),(l/2,h),(0,h+hr),(-l/2,h)],ad,(x,y,0),hr_,rot,.02);f=-ad/2-.03;u=math.atan2(hr,l/2);d=(l/2+.4)/math.cos(u)
    for g in(-1,1):cub((d,ad+.8,.20),W_(g*(l/2+.4)/2,0,h+hr-(l/2+.4)/2*math.tan(u)+.14),T,rot,.04,ry_=g*u)
    for k in range(n+1):cub((l+.06,.14,.20),W_(0,f,max(.1,k*hn)),L,rot,.01)
    m=max(3,int(l/1.3))
    for k in range(n):
        for j in range(m+1):cub((.16,.12,hn),W_((j/m-.5)*(l-.1),f,(k+.5)*hn),L,rot,.01)
        for j in range(m):
            cx=((j+.5)/m-.5)*(l-.1)
            if k==0 and j==m//2:cub((.95,.1,1.95),W_(cx,f-.02,.98),L,rot,.02)
            elif (j+k)%2==0 or m<4:cub((.72,.1,1.05),W_(cx,f-.01,(k+.52)*hn),ng,rot,.0);[cub(q,W_(cx+a,f-.06,(k+.52)*hn+b),L,rot,.005) for q,a,b in(((.84,.06,.08),0,.56),((.84,.06,.08),0,-.56),((.07,.06,1.1),-.39,0),((.07,.06,1.1),.39,0),((.04,.05,1.05),0,0),((.72,.05,.04),0,0))]
            else:
                for g in((-1,1) if r.random()<.5 else (1,)):cub((.13,.10,math.hypot(hn-.2,(l-.1)/m-.16)),W_(cx,f-.01,(k+.5)*hn),L,rot,.005,ry_=g*math.atan2((l-.1)/m-.16,hn-.2))
    cub((l*.55,.12,.16),W_(0,f,h+hr*.42),L,rot,.01);cub((.14,.12,hr*.9),W_(0,f,h+hr*.45),L,rot,.01);cub((.7,.9,2.2),W_(l*.28,ad*.15,h+hr*.72),zid((.30,.13,.08),(.38,.18,.11),w=.26,h=.09),rot,.03)
def sc_port():
    Z=zid((.30,.28,.25),(.42,.40,.36),(.22,.20,.18),1.0,.42);P=PIATRA((.20,.185,.16),(.34,.32,.28),2.5)
    plan(-800,800,-12,1600,-1.5,APA((.010,.045,.075),.16,.55));cub((15,60,2.2),(-9.0,24,-1.1),Z,0,.05);cub((15,60,.06),(-9,24,.02),P,0,.02)
    for i,(x,y,l,h,hr,c) in enumerate(((-7.2,9.5,5.0,5.6,3.2,(.52,.44,.30)),(-12.4,8,5.2,5.4,3.4,(.46,.26,.16)),(-5.6,18,4.8,5.6,3.2,(.56,.50,.40)),(-10.8,17.5,5.2,8.0,3.4,(.50,.40,.22)),(-5.2,27,5,5.8,3.2,(.44,.30,.20)),(-5.4,37,5,5.6,3.2,(.55,.48,.36)),(-11,30,6,8.2,3.4,(.5,.45,.36)),(-5.4,47,5.4,8,3.3,(.5,.3,.2)))):casa_or(x,y,l,7,h,hr,c,.10,i)
    hf=lambda x,y:-3+ss(y,420,800)*(20+30*max(0,nz(x,y,.004,5,2)+.3))*ss(-x,-520,60);teren(hf,lambda x,y,z:(.13,.14,.07),y0=300,y1=1100,ny=120)
    D=LEMN();DX=LEMNX()
    def butoi(x,y,z=0,s=1):
        str_([(.001,0),(.26,0),(.30,.12),(.335,.32),(.345,.44),(.335,.56),(.30,.76),(.26,.88),(.001,.86)],(x,y,z),D,28,sc=(s,s,s));[str_([(.322 if q<.5 else .322,-.03),(.33,0),(.322,.03)],(x,y,z+w*s),mat('cerc',(.05,.05,.05),None,.5),28,sc=(s,s,s)) for q,w in((0,.16),(1,.72))]
    butoi(-3.1,.6);butoi(-2.5,.2);butoi(-2.85,.35,.88,.9);cub((.9,.7,.6),(-4.4,-.8,.3),D,.2,.02);cub((.7,.6,.5),(-4.5,-.7,.85),D,-.1,.02);cub((.8,.7,.6),(-6.9,-.6,.3),D,-.3,.02)
    for y in(-2,2.6,8,15,24):str_([(.16,-.2),(.15,.5),(.20,.58),(.19,.72),(.001,.76)],(-1.85,y,0),D,18)
    a=np.linspace(0,18,160);tb([(-3.5+.36*math.cos(t)*(1-t/40),-1.9+.36*math.sin(t)*(1-t/40),.05+t*.012) for t in a],.045,mat('fran',(.35,.26,.14),(.46,.36,.2),.9,40,.02),7)
    b,mn,_=om_s(-5.4,-.5,30,(.10,.05,.12),(.12,.10,.10),hat='bereta',hc=(.20,.02,.03),pel=(.05,.045,.10),pel_l=.26,barba=.3,poala=.48,poza={'upperarm01.L':(.5,.0,.9),'lowerarm01.L':(.2,.1,1)});om_s(-3.95,.5,75,(.46,.40,.30),(.13,.10,.07),hat='sapca',hc=(.25,.05,.03),poala=.5,sd=4);om_(-7.6,.6,20,(.28,.08,.06),sex=0,h=1.62,hat='boneta',hc=(.62,.58,.5),br=(.5,.42,.3));om_s(-6.5,.4,30,(.14,.20,.10),(.12,.09,.06),h=1.12,an=7)
    lumina('sky',.8,4.7,(-.60,-.60,.58),(1,.91,.78));gata();pix(h=(0,1500,-1.5),n0=(4,8,-1.5),n1=(5,8,-1.5),f0=(10,40,-1.5),f1=(11,40,-1.5))
