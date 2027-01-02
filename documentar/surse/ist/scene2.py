def sc_sat():
    hf=deal(8,20,.011,2);fx=lambda x,y:x>1.9 and -1.2<y<22
    def cf(x,y,z):
        c=verde(x,y);c=mixc(c,(.17,.115,.06),ss(.55-abs(x+.6+1.2*math.sin(y*.25))*.5+.35*nz(x,y,1),0,.5)*(y<26));return (.20,.14,.07) if fx(x,y) else c
    teren(hf,cf);iarba_pe(hf,1500,ok=lambda x,y:not fx(x,y) and abs(x+.6+1.2*math.sin(y*.25))>1.3,**IARBA)
    L=LUT();P=PAI();D=LEMN();ng=mat('ng',(.012,.01,.008),None,.6)
    for x,y,r,hh in((-5.6,6.5,2.3,2.0),(-1.9,11,2.2,1.9),(-11,13,2.4,2),(-4.5,21,2.3,2),(1.0,24,2.2,1.9),(-14,26,2.4,2)):
        str_([(r*1.02,0),(r,hh*.5),(r*.99,hh)],(x,y,0),L,56,fn=lambda V,a:V*(1+.012*np.sin(a*7)[None,:,None]));R=r+.55
        str_([(R*(1-t)+.04,hh*.92+2.4*r/2.3*t) for t in np.linspace(0,1,30)],(x,y,0),P,110,fn=lambda V,a:np.stack([V[...,0]*(1+.018*np.sin(a*31)+.01*np.sin(a*53)),V[...,1]*(1+.018*np.sin(a*31)),V[...,2]+.03*np.sin(a*19)],-1))
        for q in range(70):a=rs.random()*6.28;tb([(x+(R-.35)*math.cos(a),y+(R-.35)*math.sin(a),hh*.92+.33),(x+(R+.06)*math.cos(a),y+(R+.06)*math.sin(a),hh*.92-.22-.1*rs.random())],.028,P,5)
        cub((.85,.3,1.55),(x+.2,y-r+.05,.77),ng,0,.05);tb([(x-.28,y-r-.08,0),(x-.26,y-r-.08,1.62)],.06,D,7);tb([(x+.68,y-r-.08,0),(x+.66,y-r-.08,1.62)],.06,D,7);tb([(x-.36,y-r-.08,1.62),(x+.76,y-r-.08,1.62)],.06,D,7)
    G=[veg.iarba(34,.95,.15,(.20,.16,.05),(.42,.31,.10),sd=i,spic=1,w=.006) for i in range(5)]
    for i in range(2100):
        y=-1.1+rs.random()**1.25*20;x=2.1+rs.random()*(y+11)*.8;pune(G[i%5],x,y,0,.85+.35*rs.random())
    for i in range(9):x=-7.6+i*.62;tb([(x,1.9+.1*math.sin(i*2),0),(x+.03,1.9+.1*math.sin(i*2),1.0)],.045,D,7)
    for z in(.35,.72):tb([(-7.8+j*.55,1.9+.1*math.sin(j*1.8),z) for j in range(10)],.03,D,6)
    oaie(-6.9,.5,15);oaie(-5.6,-.4,-160,.95,(.50,.42,.32));oaie(-4.7,1.1,40,.6)
    om_s(1.3,-1.0,-25,(.42,.30,.17),None,poala=.34,barba=.5,piele=(.48,.28,.17),poza={'upperarm01.L':(.5,-.5,.7),'lowerarm01.L':(.5,-.2,.8)});om_(-.6,-.5,20,(.50,.36,.20),sex=0,h=1.6,par_l=.24,poala=.16,piele=(.50,.30,.19));om_s(-2.3,.6,60,(.36,.24,.13),None,h=1.1,an=7,poala=.36)
    T_=veg.copac(4,8);[pune(T_,x,y,hf(x,y),s) for x,y,s in((-19,30,1),(14,46,1.1),(-30,60,1.2),(24,70,1.2),(5,60,1),(-10,66,1.1))]
    for x in(-.95,-.25):oala(x+.2,-1.3,0,.55)
    lumina('sky',.85,4.4,(-.6,-.55,.62));gata()
def sc_satmare():
    hf=deal(10,22,.011,6);dr=lambda x,y:abs(x-.3-1.0*math.sin(y*.16))
    def cf(x,y,z):return mixc(verde(x,y),(.19,.13,.07),ss(1.9-dr(x,y)+.5*nz(x,y,1),0,.8)*(y<50))
    teren(hf,cf);iarba_pe(hf,1500,ok=lambda x,y:dr(x,y)>2.1,**IARBA);L=mat('perete',(.42,.29,.16),(.58,.44,.27),.95,1.6,.03);P=mat('pai2',(.24,.17,.07),(.46,.35,.16),.95,26.,.05,stretch=(1,.14,.2))
    W_=[casa_g(x,y,l_,3.6,2.1,2.3,L,P,r,.5,1,(l_*.28,),gros=.32) for x,y,l_,r in((-6.2,4.4,6.2,.42),(6.3,5.2,6.0,-.45),(-9.5,14,6.5,.3),(8.6,16,6,-.3),(-6.8,25,6,.15),(5.6,27,6,-.1),(-16,24,6,.3),(15,30,6,-.3))]
    for a in np.linspace(-2.6,2.6,7):
        p=W_[0](a,-1.86,0);mesh('sp',*(lambda V,F:(V,F))(*veg.tub([W_[0](a+.16*math.cos(t)*t/9,-1.84,1.72+.16*math.sin(t)*t/9-.0) for t in np.linspace(.6,9,60)],[.02]*60,5)),mat('ros',(.36,.07,.03),None,.9),link=True) if abs(a+.75)>.75 and abs(a-1.75)>.6 else 0
    cub((3.0,.9,.08),(1.9,-.9,.56),LEMNX(),.06,.02);[tb([(x,y,0),(x,y,.54)],.06,LEMN(),7) for x in(.7,3.1) for y in(-1.2,-.6)]
    oala(.85,-.9,.60,.85,pict=1);oala(1.55,-.95,.60,.72,f=1,pict=1);oala(2.25,-.85,.60,.95,pict=1);oala(2.95,-.9,.60,.7,f=2,pict=1);oala(-.3,-1.7,0,1.05,pict=1,f=1);oala(3.9,-1.5,0,1.1,pict=1)
    om_(-.9,-.5,35,(.55,.44,.28),sex=0,h=1.62,par_l=.26,poala=.14,piele=(.55,.33,.21),br=(.35,.06,.03),poza={'upperarm01.L':(.2,-.6,.8),'lowerarm01.L':(-.1,-.1,1),'upperarm01.R':(-.2,-.6,.8),'lowerarm01.R':(.1,-.1,1)});om_s(4.9,-.3,-40,(.38,.27,.15),(.25,.18,.10),barba=.6);om_s(-2.7,-.2,60,(.50,.38,.22),None,h=1.12,an=7,poala=.34);om_(-3.3,2.0,20,(.42,.30,.18),h=1.66,barba=1,par_=(.25,.24,.22),poala=.2)
    T_=veg.copac(6,9);[pune(T_,x,y,hf(x,y),s) for x,y,s in((-22,34,1),(22,40,1.1),(-12,48,1),(12,56,1.2),(-34,60,1.2),(36,70,1.2),(1,62,1))]
    lumina('sky',.85,4.4,(-.6,-.55,.62));gata()
NISIP=((.34,.24,.13),(.44,.33,.19))
def desert(f=.3,d=None,iarba=0):
    hf=d or (lambda x,y:.07*nz(x,y,.35)+.02*nz(x,y,2));teren(hf,lambda x,y,z:mixc(*NISIP,min(1,max(0,.5+.6*nz(x,y,f)))));return hf
def palmieri(P,hf):
    T_=[veg.palmier(1,8),veg.palmier(3,9.5)]
    for i,(x,y,s) in enumerate(P):pune(T_[i%2],x,y,hf(x,y),s,r=i*1.9)
PIE=(.36,.19,.10);PIE2=(.27,.14,.075)
def zigurat(x,y,s=1):
    C=zid((.42,.28,.16),(.52,.37,.22),(.30,.20,.11),.9,.34,bump=.05);al=mat('smalt',(.02,.07,.20),(.03,.12,.30),.25,3);t=[(30,21,8),(21,14,5.4),(13,9,4.2)];z=0
    for i,(a,b,h) in enumerate(t):
        a,b,h=a*s,b*s,h*s;k=.90;V=[(-a/2,-b/2,0),(a/2,-b/2,0),(a/2,b/2,0),(-a/2,b/2,0),(-a/2*k,-b/2*k,h),(a/2*k,-b/2*k,h),(a/2*k,b/2*k,h),(-a/2*k,b/2*k,h)];o=mesh('t',np.array(V)+[x,y,z],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],C,link=True)
        n=int(a/(1.9*s))
        for j in range(n):u=(j+.5)/n-.5;cub((.75*s,.5*s,h*1.0),(x+u*a*.95,y-b/2*.95-.05,z+h*.5),C,0,.04,rx_=-math.atan(b/2*(1-k)/h))
        for j in range(int(b/(1.9*s))):u=(j+.5)/int(b/(1.9*s))-.5;cub((.5*s,.75*s,h),(x-a/2*.95,y+u*b*.95,z+h*.5),C,0,.04,ry_=math.atan(a/2*(1-k)/h))
        cub((a*k+.4*s,b*k+.4*s,.5*s),(x,y,z+h+.22*s),C,0,.05);z+=h+.3*s
    cub((7.4*s,5.2*s,3.4*s),(x,y,z+1.7*s),al,0,.05);cub((1.5*s,.3,2.4*s),(x,y-2.6*s,z+1.2*s),mat('us',(.02,.015,.01)),0);[cub((.8*s,5.4*s,.7*s),(x+(j-4)*.92*s,y,z+3.7*s),al,0,.03) for j in range(0,9,2)]
    st=zid((.50,.37,.23),(.56,.42,.27),(.33,.23,.13),1.2,.5);H=t[0][2]*s
    for j in range(30):q=j/30;cub((3.0*s,.52*s*1.05,.30*s),(x,y-t[0][1]*s/2*.93-12*s*(1-q),H*q+.1),st,0,.01)
    for g in(-1,1):   # balustrade
        o=extr([(0,0),(12.6*s,0),(12.6*s,H+.9*s),(11.6*s,H+.9*s),(0,.9*s)],.5*s,(x+g*1.75*s,y-t[0][1]*s/2*.93-12.3*s,0),C,math.pi/2,.03)
    for g in(-1,1):o=extr([(-.0,0),(13*s,0),(0,H)],1.9*s,(x+g*1.8*s,y-t[0][1]*s/2-.9*s,0),C,0 if g>0 else math.pi,.03)
def sc_sumer():
    hf=desert();zigurat(1.5,54,.80);palmieri([(-7.6,6,.85),(-9.5,9,1),(8.6,5,.9),(12,14,1),(-17,26,1.1),(-22,40,1),(25,36,1.1),(30,52,1)],hf)
    L=mat('chir',(.40,.27,.155),(.50,.36,.22),.95,2.,.04);ng=mat('ng',(.015,.011,.008))
    for x,y,a,b,h in((-13,24,7,5,3.4),(-21,30,8,6,4.2),(17,22,7,5,3.6),(24,27,6,5,3),(-29,44,9,6,5),(31,42,8,6,4.5),(-9,36,5,4,3)):cub((a,b,h),(x,y,h/2),L,rs.random()*.2,.12);cub((a*.5,b*.5,1.4),(x+a*.15,y,h+.6),L,0,.1);cub((1,.2,2),(x-a*.2,y-b/2-.05,1),ng,0);[cub((.45,.2,.5),(x+a*q,y-b/2-.05,h*.68),ng,0) for q in(.1,.32)]
    b,mn,_=om_(3.0,-1.3,-30,(.60,.52,.38),camasa=None,fusta=(.60,.52,.38),fc=.58,poala=.10,br=(.36,.24,.10),cute=17,piele=PIE,par_=(.02,.013,.01),barba=1,par_l=.12,poza={'upperarm01.L':(.15,-.8,.55),'lowerarm01.L':(-.3,.15,1),'upperarm01.R':(-.15,-.8,.6),'lowerarm01.R':(.25,.3,1)})
    ta=mat('tabl',(.40,.25,.14),(.48,.32,.19),.8,8);p=np.array(mn['.L']);a=math.radians(-30)
    o=cub((.30,.05,.38),p+[0.02,-.04,.13],ta,a,.03,rx_=-.5)
    G=LUT();cub((1.1,.42,1.5),(5.2,-.7,.75),ta,-.15,.12)   # stela mare cu semne cuneiforme
    W=mat('semn',(.13,.07,.035),None,1)
    for r in range(11):
        for c in range(9):
            if rs.random()<.14:continue
            x=-.44+c*.11;z=.16+r*.118;cs,sn=math.cos(-.15),math.sin(-.15)
            for q in range(rs.integers(1,4)):
                an=[0,1.57,.8][rs.integers(0,3)];l=.055;dx=rs.normal()*.012+q*.02-.02;V=np.array([[-.012,l/2],[.012,l/2],[0,-l/2]]);V=V@np.array([[math.cos(an),math.sin(an)],[-math.sin(an),math.cos(an)]]);P=[(5.2+(x+dx+v[0])*cs-(-.2125)*sn,-.7+(x+dx+v[0])*sn+(-.2125)*cs,z+v[1]) for v in V];mesh('s',P,[[0,1,2,2]],W,link=True)
    om_(-.4,-.6,25,(.50,.30,.16),sex=0,h=1.6,piele=PIE,par_=(.02,.013,.01),par_l=.24,poala=.08);om_s(1.3,-.2,-10,(.55,.47,.34),None,camasa=None,fc=.58,poala=.34,h=1.12,an=7,piele=PIE,par_=(.02,.013,.01));oala(6.4,-.9,0,1.1);oala(7.0,-1.3,0,.8,f=1)
    lumina('sky',.8,4.6,(-.65,-.55,.55),(1,.88,.70));gata()
def sc_roata():
    hf=desert(iarba=1);palmieri([(-8.3,7,.9),(-12,13,1),(9.3,8,.9),(15,20,1),(-22,34,1.1),(24,40,1)],hf);L=mat('chir',(.40,.27,.155),(.50,.36,.22),.95,2.,.04);ng=mat('ng',(.015,.011,.008))
    for x,y,a,b,h in((-9,17,7,5,3.2),(-1,24,7,5,3.6),(8,19,6,4.5,3.1),(18,30,8,6,4),(-20,32,8,6,4.2),(5,40,9,6,5)):cub((a,b,h),(x,y,h/2),L,rs.random()*.2,.12);cub((1,.2,2),(x-a*.2,y-b/2-.05,1),ng,0);[cub((.45,.2,.5),(x+a*q,y-b/2-.05,h*.68),ng,0) for q in(.1,.32)];[tb([(x-a*.45+j*a*.11,y-b/2-.3,h-.35),(x-a*.45+j*a*.11,y-b/2+.1,h-.35)],.08,LEMN(),7) for j in range(9)]
    # olarul la roata
    D=LEMN();str_([(.001,0),(.34,0),(.36,.03),(.36,.08),(.34,.10),(.001,.10)],(-3.1,-1.6,.50),PIATRA(),48);tb([(-3.1,-1.6,0),(-3.1,-1.6,.5)],.09,D,10);oala(-3.1,-1.6,.60,.62,(.34,.20,.12),f=1)
    om_s(-3.95,-1.35,62,(.55,.45,.30),None,camasa=None,fc=.58,poala=.36,piele=PIE,barba=.7,par_=(.02,.013,.01),poza={**SEZ,'upperarm01.L':(.1,-.55,.8),'lowerarm01.L':(-.25,-.25,1),'upperarm01.R':(-.1,-.55,.8),'lowerarm01.R':(.25,-.25,1)});cub((.5,.5,.38),(-4.2,-1.3,.19),PIATRA(),.3,.06)
    for i,(x,y,s,f) in enumerate(((-5.9,-1.5,1.1,0),(-5.2,-2.0,.9,1),(-6.4,-2.1,.85,2),(-5.5,-1.0,1.,1),(-1.6,-2.1,.8,0),(-2.0,-2.5,.6,2))):oala(x,y,0,s,f=f)
    # roata din scanduri, sprijinita
    LX=LEMN((.20,.115,.055),(.33,.20,.10));r=.72;cx,cy=5.0,-1.1
    for a0,b0 in((-r,-.25),(-.24,.24),(.25,r)):
        x=np.linspace(a0,b0,16);P=[(u,math.sqrt(max(0,r*r-u*u))) for u in x]+[(u,-math.sqrt(max(0,r*r-u*u))) for u in x[::-1]];extr(P,.11,(cx,cy,r),LX,-.25,.015)
    for z in(.40,-.40):cub((1.15,.06,.13),(cx+.02,cy-.09,r+z),LX,-.25,.02)
    str_([(.001,-.14),(.13,-.14),(.14,.10),(.001,.10)],(cx,cy,r),LX,24,rot=(1.5708,0,-.25));tb([(cx+.3,cy+.9,0),(cx,cy+.05,1.25)],.05,D,8)
    om_s(6.35,-.9,-60,(.20,.30,.34),None,poala=.36,piele=PIE,barba=.8,par_=(.02,.013,.01),poza={'upperarm01.R':(-.3,-.35,.8),'lowerarm01.R':(.1,-.1,1)});om_s(3.5,-.3,10,(.55,.47,.34),None,camasa=None,fc=.58,poala=.34,h=1.12,an=7,piele=PIE,par_=(.02,.013,.01))
    lumina('sky',.8,4.6,(-.65,-.55,.55),(1,.88,.70));gata()
def sc_egipt():
    hf=lambda x,y:.07*nz(x,y,.35)+.02*nz(x,y,2)+ss(y,70,400)*(4+8*nz(x,y,.008,4,3))-1.3*ss(y,5.5,8)*(1-ss(y,22,26))
    teren(hf,lambda x,y,z:mixc(mixc(*NISIP,min(1,max(0,.5+.6*nz(x,y,.3)))),(.06,.095,.022),.85*(ss(y,3.6,5.6)*(y<12) or (1-ss(y,26,31))*(y>20))));plan(-70,70,5,27,-.40,APA((.012,.045,.045),.03))
    iarba_pe(hf,700,3.8,6.3,H=.34,R=.2,**IARBA);iarba_pe(hf,500,23.6,29,H=.9,R=.5,**IARBA);G=[veg.iarba(40,1.3,.25,(.05,.11,.02),(.13,.19,.045),sd=i) for i in range(3)]
    for i in range(60):x=(rs.random()*2-1)*15;pune(G[i%3],x,6.1+.5*rs.random(),-.5,.55+.5*rs.random()) if abs(x)>5 else 0
    for x,y,b,n in((-14,122,64,0),(28,180,60,1),(56,150,32,2)):   # Keops, Kefren, Mykerinos (camasuiala de calcar, varf aurit)
        M=zid((.52,.43,.30),(.60,.51,.37),(.36,.29,.19),3.2,1.25,bump=.12);h=b*.637;k=.945;r=.35
        V=[(-b/2,-b/2,0),(b/2,-b/2,0),(b/2,b/2,0),(-b/2,b/2,0)];V+=[(p[0]*(1-k),p[1]*(1-k),h*k) for p in V];c,s=math.cos(r),math.sin(r);V=[(x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c,p[2]-.5) for p in V];mesh('pir',V,[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],M,link=True);V=V[4:]+[(x,y,h-.5)];mesh('aur',V,[[0,1,4,4],[1,2,4,4],[2,3,4,4],[3,0,4,4]],mat('aur',(.75,.48,.12),None,.3),link=True)
    palmieri([(-6.9,2.4,.9),(-8.4,4.3,1),(7.9,3.2,.92),(25,29,1),(33,31,1),(-27,30,1.1),(-22,29,1)],hf)
    for i in range(9):   # blocuri trase pe sanie
        pass
    pi=PIATRA((.48,.39,.27),(.60,.50,.36),2);D=LEMNX();cub((1.9,1.1,.95),(4.9,1.6,.75),pi,.05,.04);[cub((2.7,.16,.2),(4.9,1.6+g*.45,.16),D,.05,.03) for g in(-1,1)]
    fk=dict(camasa=None,fc=.56,poala=.34,piele=PIE,par_=(.015,.01,.008),br=(.5,.4,.25),cute=15)
    for i,x in enumerate((1.5,2.35)):om_s(x,1.45+.25*i,-88,(.68,.63,.52),None,tr=.25,sd=i,poza={'upperarm01.L':(.1,-.4,.9),'lowerarm01.L':(0,-.1,1),'upperarm01.R':(-.1,-.4,.9),'lowerarm01.R':(0,-.1,1),'upperleg01.L':(.07,-1,.35),'lowerleg01.L':(.02,-1,-.1),'upperleg01.R':(-.07,-1,-.3),'lowerleg01.R':(-.02,-1,-.35)},**fk)
    tb([(3.9,1.6,.7),(1.1,1.35,1.02)],.025,mat('fr',(.35,.25,.13)),6)
    om_(-3.1,-1.0,35,(.70,.65,.54),piele=PIE,par_=(.015,.01,.008),pel=(.05,.18,.32),pel_l=.62,br=(.6,.38,.08),cute=17);om_(-1.9,-.9,-15,(.70,.65,.54),sex=0,h=1.6,piele=PIE,par_=(.012,.009,.008),par_l=.2,br=(.5,.10,.05));om_s(-.9,-1.1,10,(.68,.63,.52),None,h=1.1,an=7,**{**fk,'poala':.36})
    lumina('sky',.8,4.8,(-.7,-.50,.55),(1,.90,.74));gata();pix(apa0=(-6,12,-.4),apa1=(6,12,-.4),sc=(0,12,.6),sc1=(1,12,.6))
