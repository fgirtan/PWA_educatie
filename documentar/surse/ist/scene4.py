CAR=lambda:zid((.24,.075,.045),(.34,.12,.07),(.26,.22,.19),.25,.085,bump=.012)
def aburi(x,y,z):pass
def sine(y,m=None,n=90):
    F_=mat('sina',(.10,.085,.075),(.30,.28,.26),.35,8);F_.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.9;L=LEMN((.05,.035,.022),(.10,.07,.05))
    for i in range(n):cub((.24,2.6,.14),((i-n/2)*.62,y,.05),L,rs.normal()*.02,.02)
    for g in(-.72,.72):cub((60,.07,.06),(0,y+g,.24),F_,0,.01);cub((60,.14,.03),(0,y+g,.14),F_,0,.01);cub((60,.03,.10),(0,y+g,.19),F_,0)
    R=PIATRA((.12,.11,.10),(.28,.26,.24),6)
    for i in range(1500):bol(.07+.05*rs.random(),((rs.random()*2-1)*14,y+rs.normal()*.85,.02),R,.3,1.5,i,sub=1)
def sc_industrie():
    hf=lambda x,y:.03*nz(x,y,.6)+ss(y,90,300)*(10+18*nz(x,y,.009,5,4));teren(hf,lambda x,y,z:mixc((.13,.115,.095),(.20,.18,.15),min(1,max(0,.5+.7*nz(x,y,.7)))) if y<40 else verde(x,y,(.07,.085,.035),(.13,.13,.06)));sine(2.6)
    B=CAR();P=zid((.40,.36,.29),(.50,.46,.38),w=.8,h=.4);S_l=mat('ardezie',(.075,.08,.09),(.13,.135,.15),.6,4,.02);W=mat('geam',(.10,.13,.14),None,.12,spec=.8);ng=mat('ng',(.03,.03,.032),None,.5)
    Wc=mat('gaml',(1,.55,.20),None,.4);q=Wc.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(1,.52,.18,1);q.inputs['Emission Strength'].default_value=1.1
    for k in range(6):   # hala cu sheduri
        x=-6+k*6.2;y=46;cub((6.2,16,8),(x,y,4),B,0,0);extr([(-3.1,0),(3.1,0),(-3.1,3.1)],16.2,(x,y,8),B,0,0);cub((math.hypot(6.2,3.1)+.2,16.6,.18),(x,y,9.62),S_l,0,.02,ry_=math.atan2(3.1,6.2));cub((.30,16.5,8.2),(x-3.1,y-.2,4.1),P,0,.03)
        for dx in(-1.5,1.5):
            for z in(2.2,5.7):
                t=np.linspace(0,math.pi,12);extr([(-.85,-1.1),(.85,-1.1)]+[(.85*math.cos(a),.75+.5*math.sin(a)) for a in t],.15,(x+dx,y-8.02,z),Wc if rs.random()<.55 else W,0,0)
                for a in(-.42,0,.42):cub((.05,.08,2.2),(x+dx+a,y-8.12,z+.0),ng,0,0)
                for b in(-.5,.1,.7):cub((1.7,.08,.05),(x+dx,y-8.12,z+b),ng,0,0)
                cub((2.1,.3,.16),(x+dx,y-8.1,z-1.18),P,0,.02)
    for x,y,h in((-12.5,47,16.5),(-7.9,58,19.5),(13,60,20)):
        cub((3.4,3.4,4),(x,y,2),B,0,.05);str_([(1.35,3.9),(1.28,4.6),(.92,h-1.4),(1.12,h-1.1),(1.12,h-.5),(.98,h-.3),(.98,h),(.70,h),(.70,h-2)],(x,y,0),B,40)
    for x,y,a,b,h in((-23,42,9,10,5.5),(-34,48,10,9,7),(38,52,10,10,8)):casa_g(x,y,a,b,h,2.6,B,S_l,0,.3,1,(a*.25,),gros=.2)
    C=mat('carb',(.012,.012,.013),(.05,.05,.055),.45,9,.05)
    for i in range(330):r=1.5*rs.random()**.6;a=rs.random()*6.28;bol(.10+.10*rs.random(),(7.1+r*math.cos(a),.1+.55*r*math.sin(a),.05+(1.5-r)*.55*rs.random()**.5),C,.35,1.4,i,sub=2)
    om_s(-5.6,-.5,35,(.05,.05,.06),(.07,.065,.06),hat='joben',barba=.5,poala=.40,br=None,cute=4,ampl=.3,pel=None);om_(-4.5,-.4,-15,(.22,.06,.09),sex=0,h=1.63,hat='boneta',hc=(.50,.44,.34),par_=(.10,.05,.02),poala=.02,ampl=1.5,br=(.05,.03,.03));om_s(-3.4,-.1,5,(.34,.28,.19),(.10,.09,.08),h=1.12,an=8,hat='sapca',hc=(.12,.10,.08),poala=.5,br=None)
    om_s(5.1,-.3,-50,(.28,.27,.25),(.07,.075,.10),hat='sapca',hc=(.09,.08,.07),barba=.3,poala=.5,poza={'upperarm01.R':(-.3,-.6,.7),'lowerarm01.R':(.2,-.3,1),'upperarm01.L':(.3,-.6,.7),'lowerarm01.L':(-.3,-.2,1)});tb([(4.7,-.75,.55),(5.9,-.35,1.15)],.02,LEMN());
    lumina('sky',.72,3.2,(-.6,-.60,.50),(1,.84,.66));gata(exp=.05);pix(c0=(-12.5,47,16.5),c1=(-7.9,58,19.5),c2=(13,60,20),s0=(0,1.9,.27),s1=(1,1.9,.27))
def bloc(x,y,l,ad,h,m,geam,rot=0,et=3.2,mf=1.5,noapte=0,top=1):
    cub((l,ad,h),(x,y,h/2),m,rot,.04);n=max(2,int((l-.6)/mf));k=int((h-3.5)/et);V=[];Fv=[[],[]]
    c,s=math.cos(rot),math.sin(rot);Q=[[],[]]
    def fer(a,b,z,w,hh,ax):
        g=1 if rs.random()<noapte else 0;f=-ad/2-.03
        if ax==0:p=[(a-w/2,f,z-hh/2),(a+w/2,f,z-hh/2),(a+w/2,f,z+hh/2),(a-w/2,f,z+hh/2)]
        else:e=ax*(l/2+.03);p=[(e,a-w/2,z-hh/2),(e,a+w/2,z-hh/2),(e,a+w/2,z+hh/2),(e,a-w/2,z+hh/2)]
        Q[g]+=[(x+u*c-v*s,y+u*s+v*c,t) for u,v,t in p]
    for j in range(k):
        z=5.2+j*et
        for i in range(n):fer(((i+.5)/n-.5)*(l-.6),0,z,mf*.52,et*.56,0)
        for i in range(max(1,int(ad/mf))):[fer(((i+.5)/max(1,int(ad/mf))-.5)*ad*.94,0,z,mf*.52,et*.56,g) for g in(-1,1)]
    for g in(0,1):
        if Q[g]:mesh('fer',Q[g],np.arange(len(Q[g])).reshape(-1,4),geam[g],link=True)
    if top:cub((l+.5,ad+.5,.5),(x,y,h),m,rot,.05);cub((l*.3,ad*.3,2.2),(x+l*.15,y,h+1.1),m,rot,.05)
def geamuri(e=3.):
    a=mat('g0',(.05,.065,.08),None,.10,spec=.8);b=mat('g1',(1,.62,.28),None,.3);q=b.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(1,.60,.25,1);q.inputs['Emission Strength'].default_value=e;return [a,b]
def felinar(x,y,h=3.4,e=12,arc=0,pw=0):
    F_=mat('fonta',(.018,.022,.02),None,.45);str_([(.20,0),(.20,.12),(.13,.22),(.11,.55),(.07,.75),(.055,1.4),(.05,h-.25),(.09,h-.2),(.05,h-.1)],(x,y,0),F_,20);cub((.7,.04,.04),(x,y,h-.45),F_,0,.01)
    G=mat('glob',(1,.85,.62),None,.3);q=G.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(1,.78,.48,1);q.inputs['Emission Strength'].default_value=e;bol(.17,(x,y,h+.18),G,0,1,sub=3);str_([(.16,0),(.20,.03),(.06,.14),(.001,.2)],(x,y,h+.33),F_,20)
    if pw:punct((x,y-.25,h+.1),pw,(1,.75,.45),.17)
def om_modern(x,y,rot,c,p,**k):return om(x,y,rot=rot,camasa=c,pant=p,lat=.016,**k)
def sc_oras():
    A=mat('asf',(.045,.045,.047),(.075,.075,.078),.9,5,.01);Tr=zid((.30,.29,.27),(.37,.36,.34),(.2,.19,.18),1.1,1.1);plan(-90,90,2,11.6,.0,A);plan(-90,90,-12,2,.12,Tr);cub((180,.25,.18),(0,2.05,.05),PIATRA((.3,.29,.27),(.42,.4,.38)),0,.02);cub((180,8,.14),(0,15.6,.05),Tr,0,.02)
    for i in range(-14,15):cub((2.2,.16,.012),(i*4.4,6.8,.006),mat('dunga',(.55,.53,.48),None,.8),0,0)
    G=geamuri(1.2);Ms=[zid((.24,.085,.05),(.33,.13,.08),(.30,.26,.22),.25,.085,bump=.01),PIATRA((.36,.32,.26),(.50,.46,.39),.8),PIATRA((.28,.25,.21),(.40,.36,.30),.8),PIATRA((.42,.40,.36),(.55,.52,.47),.8)]
    X=-40;i=0
    while X<42:
        l=7+rs.random()*4;h=12+rs.random()*9;
        if abs(X+l/2)<6.5:X+=l;i+=1;continue
        bloc(X+l/2,24.5,l-.2,9,h,Ms[i%4],G);co=mat('mark%d'%(i%4),[(.30,.05,.04),(.05,.13,.10),(.08,.10,.22),(.35,.26,.10)][i%4]);cub((l*.86,.3,2.5),(X+l/2,19.95,1.6),G[0] if i%3 else G[1],0,0);o=cub((l*.9,1.7,.07),(X+l/2,19.3,3.25),co,0,.01,rx_=.32);X+=l;i+=1
    plan(-9,9,15,400,.02,A);[pune(Tp,x_,y_,0,.75) for Tp in [veg.copac(3,8)] for y_ in(24,36,50,66,84) for x_ in(-7.4,7.4)]
    for x,y,l,h in((-26,62,15,44),(-8,78,14,52),(9,66,13,36),(24,80,17,58),(42,70,15,46),(-46,74,18,56),(-60,90,20,60),(62,92,20,64)):
        m=Ms[int(rs.integers(1,4))];z=0
        y*=2.3;l*=1.25;h*=1.25;bloc(x,y,l,l,h*.55,m,G,0,3.4,1.5,0,0)
        for a,b in((.72,.80),(.48,1.0)):bloc(x,y,l*a,l*a,h*b,m,G,0,3.4,1.5,0,0)
        str_([(l*.16,0),(l*.10,h*.08),(.10,h*.20)],(x,y,h),m,8,False)
    for x in(-7.4,7.2):
        F_=mat('fonta',(.018,.022,.02),None,.45);tb([(x,1.5,0),(x,1.5,4.4),(x,1.8,5.0),(x,3.2,5.15)],[.09,.05,.045,.04],F_,10,1);bol(.2,(x,3.3,5.05),ALBm(),0,1,0,(1.3,1.3,.6),3)
    K=[dict(c=(.10,.10,.12),p=(.10,.10,.12),hat='melon',hc=(.03,.03,.035)),dict(c=(.30,.25,.18),p=(.28,.23,.17),hat='melon',hc=(.16,.12,.08))]
    om_s(-4.6,-.5,30,(.08,.085,.11),(.08,.085,.11),poala=.42,br=None,cute=4,ampl=.3,hat='melon',hc=(.03,.03,.035));om_(-3.5,-.3,-20,(.40,.07,.08),sex=0,h=1.64,poala=.24,ampl=.7,br=(.05,.03,.03),hat='boneta',hc=(.33,.05,.06),par_=(.09,.04,.015),incalt=(.03,.02,.02));om_modern(-2.5,-.1,10,(.14,.20,.34),(.16,.14,.12),h=1.15,an=8,hat='sapca',hc=(.18,.16,.13));om_s(4.4,-.3,-35,(.28,.23,.17),(.11,.10,.09),poala=.34,br=(.12,.08,.05),cute=4,ampl=.5,hat='melon',hc=(.14,.10,.07),barba=.15);om_(5.6,.1,-60,(.10,.24,.22),sex=0,h=1.62,poala=.24,ampl=.7,br=None,par_=(.02,.013,.01),incalt=(.03,.02,.02))
    lumina('sky',.8,4.4,(-.60,-.62,.62),(1,.92,.80));gata();pix(s0=(0,5,0),s1=(1,5,0))
def ALBm():return mat('albm',(.75,.72,.65),None,.3)
def sc_net():
    G=geamuri(5.);Ms=[mat('b%d'%i,c,tuple(v*1.5 for v in c),.5,1.) for i,c in enumerate(((.05,.055,.07),(.07,.065,.065),(.04,.05,.065),(.08,.08,.085)))]
    X=-62;i=0
    rs2=np.random.default_rng(8)
    for y0,n,hm,hM in((78,26,8,20),(140,30,20,42),(230,34,34,74)):
        for i in range(n):l=5+rs2.random()*5;q_=y0/78;l*=q_**.6;x=(i/n-.5)*(y0+12)*1.9+rs2.normal();bloc(x,y0+rs2.random()*9,l,l*.9,hm+(hM-hm)*rs2.random()**1.3,Ms[i%4],G,0,3.2*q_**.5,1.45*q_**.6,.42)
    F_=mat('ant',(.30,.05,.04),(.5,.5,.5),.5);tx_=[]
    for x,y,h in((-17,66,23),(19,64,20)):
        for a in range(3):w=1.4;tb([(x+w*math.cos(a*2.09),y+w*math.sin(a*2.09),0),(x+.12*math.cos(a*2.09),y+.12*math.sin(a*2.09),h)],.09,F_,6)
        for j in range(16):z=h*j/16;r=1.4*(1-j/16)+.12;P=[(x+r*math.cos(a*2.09),y+r*math.sin(a*2.09),z) for a in range(4)];tb(P,.05,F_,5)
        R=mat('lr',(1,.05,.03),None,.5);q=R.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(1,.05,.02,1);q.inputs['Emission Strength'].default_value=25;bol(.28,(x,y,h+.2),R,0,1);tx_.append((x,y,h))
    plan(-200,200,-12,300,0,APA((.006,.010,.02),.05));cub((60,2.2,1.0),(0,1.9,.0),PIATRA((.10,.10,.11),(.17,.17,.18)),0,.05);plan(-40,40,-12,.9,.03,PIATRA((.06,.06,.065),(.12,.12,.125),1.5))
    Ek=mat('ecran',(.6,.8,1),None,.3);q=Ek.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.55,.78,1,1);q.inputs['Emission Strength'].default_value=6;ng=mat('ng',(.02,.02,.025),None,.4)
    T_={'upperarm01.L':(.18,-.75,.55),'lowerarm01.L':(-.2,.3,1),'upperarm01.R':(-.18,-.75,.55),'lowerarm01.R':(.25,.3,1)}
    for x,y,r,k in((-3.6,-.9,25,dict(c=(.10,.25,.30),p=(.04,.05,.09))),(3.4,-.8,-25,dict(c=(.45,.12,.08),p=(.05,.05,.06),sex=0,h=1.65,par_l=.22,par_=(.05,.025,.012))),(4.7,-.3,-35,dict(c=(.50,.40,.08),p=(.05,.07,.14),h=1.18,an=8))):
        c_=k.pop('c');p_=k.pop('p');b,mn,hd=om_modern(x,y,r,c_,p_,poza=T_,**k);p=(mn['.L']+mn['.R'])/2;a=math.radians(r);f=np.array([math.sin(a),-math.cos(a),0]);cub((.24,.012,.17),p+[0,0,.06]+f*.02,ng,a,.008,rx_=-.5);cub((.22,.004,.15),p+[0,0,.07]+f*.02-f*.012,Ek,a,0,rx_=-.5);l=punct(p+np.array([0,0,.16])-f*.10,1.6,(.6,.8,1),.08)
    arie((0,-9,6),(0,0,1),160,6,(.55,.65,1.));lumina(None,.10,0,col=(.10,.16,.42));gata(exp=.7);pix(**{'t%d'%i:(x,y,h) for i,(x,y,h) in enumerate(tx_)},a=(-60,140,34),b=(2,140,38),c=(62,140,34),p0=(-3.6,-.9,1.3),p1=(3.4,-.8,1.3))
def sc_bec(ap=1):
    Pv=zid((.10,.095,.09),(.19,.18,.17),(.05,.05,.05),.34,.17,bump=.03);R=PIATRA((.07,.068,.066),(.17,.165,.16),4)
    plan(-60,60,-12,60,0,R);
    for j in range(60):
        for i in range(44):bol(.17,((i-22)*.37*(1+j*.012)+(.18 if j%2 else 0),-6.5+j*.36*(1+j*.03),-.05),R,.2,1.3,i+j*9,(1,.9,.6),2)
    G=geamuri(5. if ap else .0);M=[CAR(),PIATRA((.30,.24,.17),(.42,.35,.26)),PIATRA((.24,.20,.19),(.34,.29,.28)),PIATRA((.34,.29,.20),(.46,.40,.30))]
    for g in(-1,1):
        for i in range(8):
            y=3+i*8;x=g*(9.2+.3*i);h=9+3*((i*7+ (g>0)*3)%3)
            cub((7,7.9,h),(x,y,h/2),M[(i+(g>0))%4],0,.04);cub((7.5,8.0,.5),(x,y,h),M[1],0,.06);extr([(-3.6,0),(3.6,0),(2.2,2.3),(-2.2,2.3)],8,(x,y,h+.2),mat('ard',(.03,.035,.045),None,.5),0,.05)
            f=x-g*3.53
            for z in np.arange(1.7,h-1,2.9):
                for v in(-2.6,0,2.6):
                    on=1 if (rs.random()<.62 and ap) else 0;mesh('f',[[f,y+v-.5,z-.9],[f,y+v+.5,z-.9],[f,y+v+.5,z+.9],[f,y+v-.5,z+.9]],[[0,1,2,3]],G[on],link=True);cub((.16,1.3,.14),(f,y+v,z+1.0),M[1],0,.02);cub((.2,1.3,.12),(f,y+v,z-1.0),M[1],0,.02);[cub((.05,.05,1.8),(f-g*.02,y+v+q,z),mat('ng',(.02,.02,.02)),0,0) for q in(0,)]
    for i,y in enumerate((1.2,8,16,26,38,52)):[felinar(g*4.9,y,3.5,14 if ap else 0,pw=(260 if y<10 else 420) if ap else 0) for g in(-1,1)]
    om_s(-2.4,-.6,40,(.035,.035,.045),(.05,.05,.055),hat='joben',barba=.5,poala=.40,br=None,cute=4,ampl=.3,poza={'upperarm01.L':(.25,.3,.9),'lowerarm01.L':(.05,.8,.6)});om_(-1.3,-.2,10,(.20,.07,.24),sex=0,h=1.63,hat='boneta',hc=(.25,.10,.28),poala=.02,ampl=1.5,br=None);om_s(2.2,-.5,-35,(.35,.07,.05),(.08,.08,.10),h=1.14,an=8,hat='sapca',hc=(.12,.10,.08),poala=.5,br=None,poza={'upperarm01.R':(-.3,.5,.8),'lowerarm01.R':(0,1,.4)});om_(3.3,-.1,-30,(.10,.18,.13),sex=0,h=1.62,hat='boneta',hc=(.5,.45,.35),poala=.02,ampl=1.4,br=None)
    punct((0,-2.6,3.9),240 if ap else 0,(1,.72,.40),.3);arie((0,-10,7),(0,2,1),90 if ap else 420,6,(.5,.6,1.));lumina(None,.10,0,col=(.12,.18,.42));gata(exp=.55)
def sc_bec0():sc_bec(0)
def sc_avion():
    hf=lambda x,y:.10*nz(x,y,.22)+.025*nz(x,y,2)+ss(y,6,18)*.9*(1+1.2*nz(x,y,.09,4,3))*(1-ss(y,24,42))*ss(abs(x+2),3,13)-3*ss(y,38,70)
    teren(hf,lambda x,y,z:mixc((.44,.35,.23),(.54,.45,.31),min(1,max(0,.5+.6*nz(x,y,.3)))),y1=90);plan(-2500,2500,46,3000,-.55,APA((.012,.065,.10),.18,.5));G=[veg.iarba(60,.75,.3,(.18,.17,.06),(.36,.32,.13),sd=i,w=.005) for i in range(4)]
    for i in range(330):
        y=-4+rs.random()**1.2*32;x=(rs.random()*2-1)*(y+13)*.85
        if nz(x,y,.16,3,6)>.02 and (abs(y)>1.9 or abs(x)>9):pune(G[i%4],x,y,hf(x,y)-.02,.6+.6*rs.random())
    L=LEMNX((.20,.12,.06),(.34,.22,.12));cub((19,.10,.12),(-.5,1.0,.16),L,0,.01);[cub((.10,.5,.10),(-9.5+i*1.6,1.0,.06),L,0,.01) for i in range(13)]
    D=LEMN();ng=mat('ng',(.015,.014,.014),None,.5);tx,ty=3.6,-.7
    for a in(.3,2.4,4.5):tb([(tx,ty,1.25),(tx+.45*math.cos(a),ty+.45*math.sin(a),0)],.022,D,7)
    cub((.30,.26,.30),(tx,ty,1.40),D,.5,.02);o=str_([(.10,0),(.085,.20),(.07,.22),(.07,.30),(.001,.28)],(tx-.10,ty+.07,1.40),ng,20,rot=(-1.35,0,.95))
    om_s(4.35,-.75,-75,(.045,.04,.045),(.06,.055,.055),hat='sapca',hc=(.05,.045,.045),poala=.47,br=None,cute=4,ampl=.3,poza={'upperarm01.R':(-.1,-.5,.8),'lowerarm01.R':(.1,.2,1)});om_s(5.5,-.2,-60,(.16,.12,.08),(.09,.08,.07),hat='sapca',hc=(.10,.08,.06),poala=.47,br=None,cute=4,ampl=.3,barba=.3,sd=4)
    lumina('sky',.85,4.8,(-.60,-.60,.62),(1,.93,.82));gata();pix(s0=(0,1,.22),s1=(1,1,.22))
def camera_int(L,ad,H,mp,mpod,mtav=None,grinzi=0):
    plan(-L/2,L/2,-9,ad,0,mpod);mesh('fund',[[-L/2,ad,0],[L/2,ad,0],[L/2,ad,H],[-L/2,ad,H]],[[0,1,2,3]],mp,link=True)
    for g in(-1,1):mesh('lat',[[g*L/2,-9,0],[g*L/2,ad,0],[g*L/2,ad,H],[g*L/2,-9,H]],[[0,1,2,3]],mp,link=True)
    mesh('tav',[[-L/2,-9,H],[L/2,-9,H],[L/2,ad,H],[-L/2,ad,H]],[[0,1,2,3]],mtav or mp,link=True)
def scand(c,c2,w=.24,l=3.):   # dusumea
    return zid(c,c2,tuple(v*.25 for v in c),l,w,.55,.008)
def dusumea(c,c2):
    m=mat('dus',c,c2,.5,5.,.004,stretch=(.10,1.6,1));N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];o=P.inputs['Base Color'].links[0].from_socket;g=N.new('ShaderNodeNewGeometry');b=N.new('ShaderNodeTexBrick');L.new(g.outputs['Position'],b.inputs['Vector']);b.inputs['Scale'].default_value=1;b.inputs['Brick Width'].default_value=2.6;b.inputs['Row Height'].default_value=.22;b.inputs['Mortar Size'].default_value=.006;b.inputs['Color1'].default_value=(.75,.75,.75,1);b.inputs['Color2'].default_value=(1.1,1.1,1.1,1);b.inputs['Mortar'].default_value=(.12,.1,.08,1);x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L.new(o,x.inputs[6]);L.new(b.outputs[0],x.inputs[7]);L.new(x.outputs[2],P.inputs['Base Color']);return m
def tiparn(sus=1,doar=0):
    D=LEMN((.10,.055,.027),(.20,.12,.06));DX=LEMNX((.10,.055,.027),(.20,.12,.06));x,y=-.9,1.4;V_=[]
    if not doar:
        for g in(-1,1):cub((.30,.42,3.7),(x+g*1.0,y,1.85),D,0,.03);cub((.55,1.1,.25),(x+g*1.0,y,.12),D,0,.04)
        cub((2.5,.46,.36),(x,y,3.3),DX,0,.03);cub((2.1,.40,.30),(x,y,2.35),DX,0,.03);cub((2.5,.5,.20),(x,y,3.66),DX,0,.04);cub((1.7,1.0,.30),(x,y-.05,.95),DX,0,.03);cub((1.75,2.1,.10),(x,y-.55,1.15),DX,0,.02);[cub((.12,.12,1.1),(x+g*.7,y-1.45,.55),D,0,.02) for g in(-1,1)]
        cub((1.0,.8,.06),(x,y-1.0,1.23),mat('plumb',(.16,.16,.17),(.34,.34,.35),.4,60,.01),0,.01);cub((.84,.62,.012),(x,y-1.0,1.266),mat('hart',(.62,.55,.42),None,.9),0,0)
    z=sus;str_([(.001,0),(.10,0)]+[(.10+.02*math.sin(i*1.5),.02*i) for i in range(48)]+[(.001,.96)],(x,y,1.95+z*.0),D,20) if doar else None
    if doar:cub((1.0,.72,.14),(x,y,1.62+z*.0),DX,0,.02);cub((.34,.34,.30),(x,y,1.84),D,0,.03);tb([(x,y,2.02),(x+.5,y-.75,2.02),(x+.95,y-1.25,2.04)],.04,mat('fi',(.10,.10,.105),None,.4),10)
def sc_tipar(doar=0):
    mp=mat('tenc',(.34,.26,.17),(.46,.37,.25),.95,1.4,.03);DX=LEMNX((.09,.05,.025),(.18,.11,.055));D=LEMN((.09,.05,.025),(.18,.11,.055))
    if doar:tiparn(1,1)
    else:
        camera_int(17,5.6,4.9,mp,dusumea((.13,.075,.035),(.24,.15,.08)),LEMN((.08,.045,.022),(.15,.09,.045)));[cub((.34,15,.36),(-7+i*2.8,-1.5,4.72),D,0,.03) for i in range(6)];cub((17,.24,.3),(0,5.45,1.0),DX,0,.02);tiparn()
        for g in(-7.8,-4.2,3.0,7.8):cub((.26,.2,4.9),(g,5.5,2.45),D,0,.02)
        # fereastra cu ochiuri mici, lumina rece intra pe ea
        Gl=mat('cerf',(.8,.88,1),None,.3);q=Gl.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.78,.88,1,1);q.inputs['Emission Strength'].default_value=7;plx=5.4;mesh('gf',[[plx-1.2,5.55,1.7],[plx+1.2,5.55,1.7],[plx+1.2,5.55,4.0],[plx-1.2,5.55,4.0]],[[0,1,2,3]],Gl,link=True);[cub((.05,.06,2.3),(plx-1.2+i*.4,5.5,2.85),D,0,0) for i in range(7)];[cub((2.5,.06,.05),(plx,5.5,1.7+i*.46),DX,0,0) for i in range(6)];cub((2.8,.3,.16),(plx,5.42,1.62),DX,0,.02);cub((2.8,.2,.16),(plx,5.45,4.06),DX,0,.02)
        pa=mat('foaie',(.66,.59,.45),(.74,.67,.53),.9,3);cn=mat('cern',(.04,.032,.028),None,.9)
        tb([(-8.2,3.2,3.75),(-5,3.2,3.62),(-2.3,3.2,3.75)],.014,mat('sf',(.3,.22,.12)),5,1)
        for i in range(7):   # foi puse la uscat
            x=-7.7+i*.78;w,h=.60,.84;V=[(x+u*w,3.2+.05*math.sin(v*3+i)*1,3.66-v*h) for v in np.linspace(0,1,9) for u in(0,1)];mesh('fo',V,[[j*2,j*2+1,j*2+3,j*2+2] for j in range(8)],pa,sm=True,link=True).modifiers.new('s','SOLIDIFY').thickness=.004
            for c in(0,1):
                for l in range(13):
                    if l==0 and c==0:cub((.13,.006,.11),(x+.13,3.17+.05*math.sin(.15*3+i),3.66-.13),mat('ros',(.45,.05,.03)),0,0)
                    z=.10+l*.052;cub((.20 if rs.random()<.8 else .13,.006,.016),(x+.17+c*.26,3.165+.05*math.sin(z/h*3+i),3.66-z-.02),cn,0,0) if not(c==0 and l<2) else 0
        # casete cu litere si masa
        for k,(x,y) in enumerate(((2.3,3.2),(4.0,3.2))):
            cub((1.5,.9,.95),(x,y,.48),D,0,.02);o=cub((1.5,1.0,.08),(x,y-.05,1.15),DX,0,.01,rx_=.45)
            for i in range(9):
                for j in range(5):cub((.14,.15,.03),(x-.64+i*.16,y-.42+j*.17,1.02+j*.082),mat('pl%d'%(rs.integers(0,2)),(.10,.10,.11) if rs.random()<.5 else (.22,.22,.23),(.4,.4,.42),.45,70),0,0,rx_=.45)
        cub((1.9,.8,.07),(4.6,-.1,.86),DX,-.05,.02);[cub((.1,.1,.84),(4.6+a,-.1+b,.42),D,0,.01) for a in(-.8,.8) for b in(-.28,.28)]
        co=[(.24,.05,.03),(.06,.12,.07),(.14,.08,.04),(.05,.08,.16)]
        for i in range(5):cub((.46,.34,.09),(4.1,-.1,.94+i*.10),mat('co%d'%(i%4),co[i%4],None,.6),rs.normal()*.12,.015);cub((.44,.35,.065),(4.1,-.115,.94+i*.10),pa,0,0) if 0 else 0
        for g in(-1,1):V=[(5.0+g*u*.36,-.1+w,.91+.05*math.sin(u*2.6)) for w in(-.24,.24) for u in np.linspace(0,1,9)];mesh('cd',V,[[j,j+1,j+10,j+9] for j in range(8)],pa,sm=True,link=True).modifiers.new('s','SOLIDIFY').thickness=.02;[cub((.26,.014,.004),(5.0+g*.19,-.1-.18+l*.045,.963),cn,0,0) for l in range(9)]
        om_s(.75,.35,70,(.55,.49,.38),(.10,.085,.07),poala=.45,hat='sapca',hc=(.20,.05,.04),barba=.8,poza={'upperarm01.L':(.1,-.05,1),'lowerarm01.L':(0,.15,1),'upperarm01.R':(-.1,-.3,.9),'lowerarm01.R':(.1,.15,1)},tr=.12);om_s(-3.3,.1,-60,(.14,.18,.24),(.10,.09,.08),poala=.45,sd=4,poza={'upperarm01.L':(.15,-.6,.7),'lowerarm01.L':(-.1,-.1,1),'upperarm01.R':(-.15,-.6,.7),'lowerarm01.R':(.1,-.1,1)});cub((.56,.42,.006),(-2.75,-.25,1.16),pa,.5,0)
        om_s(6.3,.1,-60,(.30,.10,.06),(.10,.09,.08),h=1.2,an=9,poala=.5)
    arie((5.4,5.0,3.4),(.5,-1.5,.6),700,2.2,(.80,.88,1.));punct((-4.6,2.0,3.0),150,(1,.60,.28),.2);arie((0,-8.5,4.2),(0,2,1),330,5,(1,.84,.62));lumina(None,.25,0,col=(.5,.42,.36));gata(exp=.55);pix(a=(-.9,1.4,1.0),b=(-.9,1.4,2.0))
def sc_tipar_p():sc_tipar(1)
def sc_ia():
    mp=mat('per',(.50,.53,.57),(.56,.59,.62),.9,1.,.004);al=mat('alb',(.72,.71,.68),None,.45);camera_int(17,4.6,4.6,mp,dusumea((.26,.17,.10),(.38,.27,.17)),al);cub((17,.06,.16),(0,4.55,.08),al,0,.01)
    Dx=LEMNX((.36,.24,.13),(.50,.36,.21));ng=mat('ng',(.025,.026,.03),None,.35);me=mat('met',(.55,.55,.56),None,.3);me.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=1
    Gl=mat('nop',(.05,.10,.25),None,.3);wx=-5.6;plan(-40,40,30,31,0,ng)
    Z_=mat('cerz',(.5,.7,1),None,.4);q=Z_.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.55,.75,1,1);q.inputs['Emission Strength'].default_value=2.2;mesh('w',[[wx-1.5,4.56,1.2],[wx+1.5,4.56,1.2],[wx+1.5,4.56,3.8],[wx-1.5,4.56,3.8]],[[0,1,2,3]],Z_,link=True)
    for a in(-1.5,0,1.5):cub((.10,.10,2.7),(wx+a,4.5,2.5),al,0,.01)
    for z in(1.2,3.8):cub((3.1,.10,.10),(wx,4.5,z),al,0,.01)
    cub((3.3,.35,.07),(wx,4.35,1.13),al,0,.02);cub((4.2,1.25,.07),(2.1,1.5,1.0),Dx,0,.02);[cub((.07,1.0,.98),(2.1+g*1.95,1.5,.49),ng,0,.01) for g in(-1,1)]
    cub((2.10,.07,1.22),(2.3,1.85,1.90),ng,0,.03);cub((.10,.06,.35),(2.3,1.92,1.20),me,0,.01);cub((.62,.34,.03),(2.3,1.88,1.05),me,0,.01);E_=mat('ec',(.015,.02,.035),None,.25);mesh('ec',[[1.31,1.81,1.35],[3.29,1.81,1.35],[3.29,1.81,2.45],[1.31,1.81,2.45]],[[0,1,2,3]],E_,link=True);l=arie((2.3,1.70,1.9),(2.3,-3,1.2),26,1.2,(.6,.8,1))
    cub((.95,.32,.03),(2.1,1.15,1.05),mat('tas',(.60,.60,.61),None,.5),0,.01);[cub((.055,.05,.02),(1.70+i*.072,1.05+j*.062,1.072),al,0,.005) for i in range(12) for j in range(4)];bol(.06,(2.85,1.12,1.06),al,0,1,0,(.8,1.3,.5),3)
    cub((3.4,.42,.06),(5.9,4.3,2.7),Dx,0,.01);co=[(.42,.08,.05),(.06,.20,.26),(.48,.33,.08),(.10,.22,.11),(.30,.30,.33)]
    for i in range(20):h=.42+.18*rs.random();cub((.09,.28,h),(4.5+i*.115,4.28,2.74+h/2),mat('bk%d'%(i%5),co[i%5],None,.6),0,.01)
    str_([(.001,0),(.22,0),(.28,.42),(.25,.42),(.001,.36)],(-7.3,2.9,0),mat('ghi',(.52,.50,.46),None,.6),40);o=[veg.coroana(24,1.05,.20,.40,(.5,1.5),1.4,3,seg=26,c1=(.03,.10,.03),c2=(.07,.17,.05))];pune(o,-7.3,2.9,0,1.25);cub((3.4,2.3,.02),(1.9,-.6,.01),mat('cov',(.16,.24,.30),(.22,.30,.36),1,30,.02),0,.005)
    for x,z in((-.0,0),):pass
    om_modern(1.15,.15,158,(.10,.24,.36),(.05,.055,.08),sd=2,poza={'upperarm01.R':(-.2,-.25,.9),'lowerarm01.R':(0,.15,1)});om_modern(3.55,-.1,-155,(.55,.15,.10),(.06,.09,.18),h=1.25,an=9,sex=0,par_l=.24,par_=(.10,.045,.015));om_modern(5.1,.3,-40,(.50,.47,.40),(.09,.07,.06),sex=0,h=1.66,par_l=.2,par_=(.03,.016,.01))
    arie((wx+.2,4.2,2.7),(1.5,0,.9),240,2.4,(.75,.87,1.));arie((1,-3.5,4.4),(1,1,.9),420,4.5,(1,.90,.76));arie((0,-8.5,3),(0,2,1.5),140,5,(1,.95,.9));lumina(None,.30,0,col=(.6,.62,.7));gata(exp=.25);pix(e0=(1.31,1.81,2.45),e1=(3.29,1.81,1.35),w0=(-3.6,4.55,4.0),w1=(1.0,4.55,1.2))
