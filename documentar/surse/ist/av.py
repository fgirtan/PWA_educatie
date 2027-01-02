# avioane istorice la dimensiuni reale (metri), botul spre +x; exporta si punctele elicelor + axele proiectate
import sys;N_=sys.argv[3:];LW,SM_=int(sys.argv[1]),int(sys.argv[2]);sys.argv=['x','spr','1000','40'];exec(open('baza.py').read());exec(open('scene5.py').read().split('def sc_lab')[0])
from scipy.interpolate import PchipInterpolator as PC
PT={}
def lac(c,r=.28,met=0,coat=.6,attr=False,n=None,bump=0,sc=3,c2=None):
    m=mat(n or 'lac%s%s%s'%(c,r,attr),c,c2,r,sc,bump,attr=attr,spec=.5);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Metallic'].default_value=met;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08;return m
def panza(c=(.62,.56,.44),c2=(.72,.66,.53),n='panza'):return mat(n,c,c2,.88,2,.006,sss=.08)
NEG=lambda:mat('negrul',(.014,.015,.017),(.03,.03,.032),.35,5,spec=.6)
CAUC=lambda:mat('cauc',(.016,.016,.017),None,.8)
OTEL=lambda:metal((.42,.42,.43),.32,'otel')
ALU=lambda:metal((.66,.67,.69),.34,'aluf')
SIRMA=lambda:mat('sirma',(.10,.10,.10),None,.4)
GEAM=lambda:mat('geamul',(.012,.018,.024),None,.05,spec=.9)
def fus(ST,m,paint=None,nx=260,k=72,y0=0,z0=0,ex=2.,cap=True):   # ST: x, z centru, sus, jos, semilatime
    P=np.array(sorted(ST),float);t=np.linspace(0,1,nx);d=np.r_[0,np.cumsum(np.hypot(np.diff(P[:,0]),np.diff(P[:,2]+P[:,3])))];d/=d[-1];Q=np.stack([PC(d,P[:,i])(t) for i in range(5)],1)
    a=np.arange(k)/k*2*np.pi;ca,sa=np.cos(a),np.sin(a);f=lambda v:np.sign(v)*np.abs(v)**(2/ex)
    X=np.repeat(Q[:,0,None],k,1);Y=Q[:,4,None]*f(ca);Z=Q[:,1,None]+np.where(sa>0,Q[:,2,None],Q[:,3,None])*f(sa);V=np.stack([X,Y+y0,Z+z0],-1).reshape(-1,3);i=np.arange(nx-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4)
    return mesh('fus',V,F,m,paint(X.ravel(),Y.ravel(),Z.ravel()) if paint else None,sm=True,link=True)
def prof(n=22,t=.12,cam=.02):   # profil aripa: contur inchis, x 0..1 de la bordul de atac
    u=.5-.5*np.cos(np.linspace(0,np.pi,n));h=5*t*(.2969*np.sqrt(u)-.126*u-.3516*u**2+.2843*u**3-.1036*u**4);c=cam*4*u*(1-u);return np.r_[np.c_[u,c+h],np.c_[u[::-1][1:-1],(c-h)[::-1][1:-1]]]
def aripa(SE,m,ax='y',g=(1,-1),n=22,cam=.02,paint=None,sub=10):   # SE: x bord atac, pozitie pe anvergura, z, coarda, grosime relativa
    SE=np.array(SE,float);t=np.linspace(0,1,(len(SE)-1)*sub+1);T=np.linspace(0,1,len(SE));L=[]
    Q=np.stack([np.interp(t,T,SE[:,i]) for i in range(5)],1)
    for s in g:
        V=[]
        for x,y,z,c,th in Q:
            p=prof(n,th,cam);V+=[(x-c*u,s*y,z+c*w) if ax=='y' else (x-c*u,c*w*s,z+y) for u,w in p]
        k=len(p);V=np.array(V);i=np.arange(len(Q)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4).tolist()+[[b+q,b+q+1,b+k-q-1,b+k-q] for b in(0,len(V)-k) for q in range(1,k//2-1)];L.append(mesh('ar',V,F,m,paint(V) if paint else None,sm=True,link=True))
    return L
def roata(r,p,sp=0,w=.07,m=None,but=None,g=1):   # roata cu pneu; axa pe y
    C=CAUC();a=np.linspace(0,2*np.pi,17);str_(np.c_[r-w+w*np.cos(a),w*np.sin(a)],p,C,64,rot=(1.5708,0,0));M=m or OTEL()
    if sp:
        str_([(r-2*w+.005,-w*.5),(r-2*w+.02,0),(r-2*w+.005,w*.5)],p,M,48,rot=(1.5708,0,0));str_([(.001,-w),(.04,-w),(.04,w),(.001,w)],p,M,16,rot=(1.5708,0,0))
        for i in range(sp):q=i/sp*6.283;tb([(p[0]+.03*math.cos(q+.6),p[1]+w*(.8 if i%2 else -.8),p[2]+.03*math.sin(q+.6)),(p[0]+(r-1.8*w)*math.cos(q),p[1],p[2]+(r-1.8*w)*math.sin(q))],.006,M,4)
    else:str_([(.001,-w*.9),(r*.3,-w*.9),(r-1.6*w,-w*.45),(r-1.6*w,w*.45),(r*.3,w*.9),(.001,w*.9)],p,M,48,rot=(1.5708,0,0))
def radial(x,z,y=0,r=.45,n=9,m=None):   # motor in stea
    M=m or OTEL();N=NEG();bol(.2,(x,y,z),M,0,1,sc=(.8,1,1),sub=4)
    for i in range(n):
        a=i/n*6.283+1.5708;d=np.array([0,math.cos(a),math.sin(a)])
        for s in np.linspace(.2,r,9):p=np.array([x,y,z])+d*s;str_([(.001,-.012),(.085,-.012),(.085,.012),(.001,.012)],tuple(p),N if int(s*100)%2 else M,14,rot=(a-1.5708,0,0))
        tb([np.array([x+.07,y,z])+d*.15,np.array([x+.07,y,z])+d*(r+.03)],.012,M,5)
def txt(s,loc,size,m,rot=(1.5708,0,0),al='CENTER'):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.align_x=al;c.align_y='CENTER';c.materials.append(m);o=bpy.data.objects.new('t',c);o.location=loc;o.rotation_euler=rot;S.collection.objects.link(o)
def elice(n,p,r):PT.setdefault('elice',[]).append((*p,r,n))
def membrana(y0,y1,LE,TE,z,cam,m,nr=9,sc=.12,g=(1,-1),cent=None,arc=0,lm=None):   # panza pe nervuri radiale (aripa de liliac)
    U,Vn=np.linspace(0,1,nr*12+1),np.linspace(0,1,18);L=lm or LEMN((.22,.13,.06),(.35,.22,.11))
    def P(u,v,s,dz=0):
        y=y0+(y1-y0)*u;le,te=LE(u),TE(u);q=abs((u*nr)%1-.5)*2;te2=te+sc*(1-q*q)*(.3+.7*u);x=le+(te2-le)*v;f=(u*nr)%1
        return (x,s*y,z+arc*u*u+cam*math.sin(math.pi*v**.7)*(1-.55*u)+.035*math.sin(math.pi*f)*math.sin(math.pi*v)+dz)
    for s in g:
        V=[P(u,v,s) for u in U for v in Vn];k=len(Vn);i=np.arange(len(U)-1)[:,None]*k;j=np.arange(k-1)[None];mesh('mem',V,np.stack([i+j,i+j+1,i+k+j+1,i+k+j],-1).reshape(-1,4),m,sm=True,link=True)
        for r in range(nr+1):tb([P(r/nr,v,s,-.012) for v in Vn],[.018,.010],L,5)
        tb([P(u,0,s) for u in U[::4]],.024,L,6)
    return P
PIL=dict(hat='sapca',hc=(.10,.06,.03),poza=SEZ)
def ochelari():pass
def s_balon():   # balonul Montgolfier, 1783: 23 m inaltime, 15 m latime
    N,K=520,900;zz=np.linspace(0,1,N);r=PC([0,.05,.14,.30,.52,.72,.88,.96,1],[1.9,2.3,3.9,6.3,7.45,6.9,4.7,2.6,.02])(zz);z=3+19.5*zz**.97;a=np.arange(K)/K*2*np.pi;A=a[None];T=zz[:,None]
    C=np.zeros((N,K,3));AL,AU,RO,CR=np.array((.012,.045,.24)),np.array((.72,.46,.09)),np.array((.42,.02,.025)),np.array((.72,.66,.50));C[:]=AL
    def pune(m,c):C[np.broadcast_to(m,(N,K))]=c
    for lo,hi in((.335,.35),(.655,.67),(.80,.812),(.135,.15),(.055,.07)):pune((T>lo)&(T<hi),AU)
    n8=8;f=((A*n8/2/np.pi)%1-.5)   # sori cu chip in banda din mijloc, alternand cu monograme
    R=7.3;dx=f*2*np.pi/n8*R;dz=(T-.50)*19.5;rr=np.hypot(dx,dz);th=np.arctan2(dz,dx);par=(np.floor(A*n8/2/np.pi)%2)
    raze=(rr<1.05+.85*np.abs(np.cos(th*8))**1.5);pune(raze&(par==0),AU);pune((rr<1.0)&(par==0),AU*1.15)
    fata=((np.hypot(dx-.34,dz-.2)<.12)|(np.hypot(dx+.34,dz-.2)<.12)|((np.abs(np.hypot(dx,dz-.05)-.52)<.06)&(dz<-.18))|((np.abs(dx)<.05)&(dz<.12)&(dz>-.12)));pune(fata&(par==0),(.30,.10,.03))
    cer=(np.abs(rr-1.15)<.11)|((np.abs(np.hypot(dx-.25,dz)-.5)<.075)&(dx<.25)|(np.abs(np.hypot(dx+.25,dz)-.5)<.075)&(dx>-.25));pune(cer&(par==1),AU);pune((np.abs(dx)<.06)&(np.abs(dz)<.5)&(par==1),AU)
    g=((A*16/2/np.pi)%1-.5)*2   # draperii rosii cu franjuri aurii
    dr=.335-.085*(1-g**2)**.8;pune((T<.335)&(T>dr),RO);pune((T<dr+.0)&(T>dr-.013),AU);pune((np.hypot(g*1.3,(T-.335+.0)*19.5)<.30),AU)
    dr=.80-.07*(1-g**2)**.8;pune((T<.80)&(T>dr),RO);pune((T<dr)&(T>dr-.01),AU)
    h=((A*12/2/np.pi)%1-.5)*2*np.pi/12*5.2;e=(T-.735)*19.5*1.0;pune((np.hypot(h,e+.6)<.0),AU);q=np.hypot(h,(T-.875)*19.5*1.0);tt=np.arctan2((T-.875)*19.5,h);pune(q<.24+.30*np.abs(np.cos(tt*2.5))**3,AU)
    w=((A*12/2/np.pi)%1-.5)*2*np.pi/12*5;v=(T-.235)*19.5;pune((np.hypot(w,v*.55)<.33)|(np.hypot(np.abs(w)-.38,v+.05)<.20)|((np.abs(v+.45)<.08)&(np.abs(w)<.42)),AU)   # crini
    rip=1+.010*np.cos(A*48)*np.sin(np.pi*T)**.3;V=np.stack([r[:,None]*rip*np.cos(A),r[:,None]*rip*np.sin(A),np.repeat(z[:,None],K,1)],-1).reshape(-1,3);i=np.arange(N-1)[:,None]*K;j=np.arange(K)[None];F=np.stack([i+j,i+(j+1)%K,i+K+(j+1)%K,i+K+j],-1).reshape(-1,4)
    mesh('bal',V,F,mat('hartie',(.9,.9,.9),(1,1,1),.8,1.2,.03,attr=True,sss=.03),C.reshape(-1,3),sm=True,link=True)
    G=mat('rachita',(.26,.15,.06),(.46,.30,.13),.9,16,.03,stretch=(1,1,.25));str_([(2.1,1.9),(3.5,1.9),(3.6,3.0),(3.5,3.02),(3.42,2.0),(2.15,2.0),(2.1,3.0),(2.05,3.0)],(0,0,0),G,96);al=mat('drap',(.02,.06,.27),None,.85);str_([(3.63,2.25),(3.66,2.6),(3.63,2.95)],(0,0,0),al,96);tb([(3.64*math.cos(q),3.64*math.sin(q),3.02) for q in np.linspace(0,6.29,80)],.07,mat('aur',(.72,.46,.09),None,.5),8)
    for q in range(16):a_=q/16*6.283;tb([(3.5*math.cos(a_),3.5*math.sin(a_),3.0),(2.9*math.cos(a_),2.9*math.sin(a_),4.6)],.03,SIRMA(),5)
    str_([(.001,2.6),(.8,2.6),(.9,3.1),(.8,3.1)],(0,0,0),NEG(),32);e=mat('foc',(1,.3,.05),None,.9);b=e.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.30,.05,1);b.inputs['Emission Strength'].default_value=14;bol(.6,(0,0,3.3),e,.3,2,sc=(1,1,1.3));punct((0,0,3.6),900,(1,.45,.15),.5)
    for x,y,c,sd in((1.6,-2.35,(.35,.03,.04),1),(-1.5,-2.4,(.03,.10,.28),2)):om_s(x,y,20*np.sign(-x),c,(.6,.55,.45),z=2.0,hat='tricorn',hc=(.03,.03,.03),h=1.72,sd=sd,poza={'upperarm01.L':(.9,.5,.2) if x>0 else (.3,-.8,.5),'lowerarm01.L':(.5,.9,.2) if x>0 else (0,-.3,1)})
def s_lilienthal():   # planorul normal, 1894: 6,7 m, nervuri de rachita in evantai
    M=panza();P=membrana(.30,3.35,lambda u:.55-.25*u-.55*u**2.5,lambda u:-1.75+.55*u+.75*u**2,1.22,.20,M,8,.16,arc=.35);L=LEMN((.22,.13,.06),(.35,.22,.11))
    for g in(-1,1):tb([(.5,g*.3,1.20),(-.1,g*.28,1.02),(-1.7,g*.3,1.2)],.022,L,6,1);tb([(.1,g*.25,1.3),(-.1,0,2.05)],.018,L,6);[tb([(-.1,0,2.05),(-.1,g*y,1.45)],.005,SIRMA(),4) for y in(1.,1.9,2.8)]
    tb([(.35,-.3,1.14),(.35,.3,1.14)],.022,L,6);tb([(-.6,0,1.25),(-3.9,0,1.62)],[.028,.018],L,6)
    for s in(1,-1):mesh('co',[(-2.7,0,1.52),(-3.0,s*.35,1.55),(-3.6,s*.55,1.6),(-4.1,s*.35,1.66),(-4.2,0,1.67)],[[0,1,2,3,4]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.012
    mesh('fi',[(-2.6,0,1.52),(-3.2,0,2.1),(-3.8,0,2.35),(-4.15,0,2.1),(-4.1,0,1.68)],[[0,1,2,3,4]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.012
    om_s(-.05,0,78,(.60,.56,.47),(.16,.11,.07),h=1.74,an=45,barba=.7,z=-.06,incalt=(.05,.03,.02),poala=.5,cute=3,ampl=.2,par_=(.16,.07,.025),br=None,poza={'upperarm01.L':(.55,-.75,.35),'lowerarm01.L':(-.2,.10,1),'upperarm01.R':(-.55,-.75,.35),'lowerarm01.R':(.2,.10,1),'upperleg01.L':(.08,-1,.50),'lowerleg01.L':(.02,-1,-.15),'upperleg01.R':(-.08,-1,.22),'lowerleg01.R':(-.02,-1,-.55)})
def cadru(L,r,m):[tb(p,r,m,8) for p in L]
def s_vuia():   # Vuia I, 1906: 8,7 m, aripa de liliac pliabila, cadru de otel, 4 roti cu pneuri
    O=mat('teava',(.05,.09,.11),None,.35,spec=.6);M=panza((.60,.53,.40),(.70,.63,.50),'pv');membrana(.10,4.35,lambda u:1.25-.55*u-1.1*u**3,lambda u:-1.65+.25*u+.65*u**2,2.45,.24,M,7,.20,arc=.30)
    for g in(-1,1):
        y=g*.62;cadru([[(1.15,y,.36),(-1.15,y,.36)],[(1.15,y,.36),(.25,g*.12,2.45)],[(-1.15,y,.36),(.25,g*.12,2.45)],[(-1.15,y,.36),(-1.1,g*.12,2.5)],[(0,y,.36),(.25,g*.12,2.45)]],.024,O)
        for x in(1.05,-1.05):roata(.33,(x,g*.78,.33),28,.045)
        for yy in(1.5,3.):cadru([[(.3,g*yy,2.62),(0,y,.4)],[(-.9,g*yy,2.55),(-1.0,y,.4)]],.006,SIRMA())
    for x in(1.05,0,-1.05):cadru([[(x,-.78,.34),(x,.78,.34)]],.022,O)
    cadru([[(1.15,0,.36),(1.0,0,1.55)],[(-.2,0,1.25),(1.35,0,1.25)],[(-1.1,0,2.45),(-2.7,0,1.5)],[(-1.15,0,.40),(-2.7,0,1.2)]],.024,O)
    str_([(.001,-.24),(.17,-.24),(.17,.24),(.001,.24)],(.72,-.12,1.02),metal((.5,.34,.14),.3,'alama'),32,rot=(1.5708,0,0));str_([(.001,0),(.13,.03),(.15,.5),(.10,.62),(.001,.64)],(.35,.28,.42),OTEL(),28);cutie_=cub((.5,.36,.28),(.75,0,1.18),NEG(),0,.03);[str_([(.001,0),(.075,0),(.075,.26),(.001,.28)],(.62+.22*i,0,1.30),OTEL(),20) for i in(0,1)]
    o=mesh('ca',[(-2.3,0,.75),(-3.35,0,.65),(-3.55,0,1.3),(-3.3,0,2.0),(-2.5,0,1.9)],[[0,1,2,3,4]],M,link=True);o.modifiers.new('s','SOLIDIFY').thickness=.03;tb([(-2.3,0,.75),(-3.35,0,.65),(-3.55,0,1.3),(-3.3,0,2.0),(-2.5,0,1.9),(-2.3,0,.75)],.018,O,6)
    cub((.5,.5,.06),(-.45,0,.80),LEMN(),0,.02);cub((.06,.5,.5),(-.70,0,1.05),LEMN(),0,.02);tb([(.05,0,.45),(-.05,0,1.15)],.014,O,6);tb([(-.05+.0,.17*math.cos(q),1.17+.17*math.sin(q)) for q in np.linspace(0,6.29,24)],.014,NEG(),6)
    om_s(-.42,0,90,(.05,.05,.055),(.06,.06,.065),h=1.70,z=.42,hat='melon',hc=(.02,.02,.02),barba=.35,poala=.5,cute=3,ampl=.15,br=None,an=34,poza=SEZ);elice('l',(1.42,0,1.25),1.1)
def s_vlaicu():   # Vlaicu I, 1910: un tub de aluminiu, elice coaxiale in fata si in spatele aripii, profundor si directii in fata, ampenaj fix triunghiular
    A_=metal((.62,.63,.65),.3,'tubal');M=panza((.60,.55,.43),(.70,.65,.52),'pvl');Z=2.75;str_([(.001,-5.6),(.05,-5.5),(.085,-4.6),(.085,3.8),(.05,4.7),(.001,4.75)],(0,0,Z),A_,24,rot=(0,1.5708,0))
    P=membrana(.09,4.8,lambda u:1.05-.25*u-.55*u**2.5,lambda u:-1.15-.35*u,Z+.05,.13,M,9,.05,arc=.10)
    for g in(-1,1):
        for yy in(1.7,3.3,4.5):
            for x in(.8,-.9):cadru([[(x,g*yy,Z+.10),(x*.4,g*.1,.95)],[(x,g*yy,Z+.15),(0,0,Z+1.0)]],.006,SIRMA())
        cadru([[(0,g*.02,Z),(0,0,Z+1.0)]],.022,A_)
        mesh('pf',[(4.9,g*.06,Z-.02),(4.9,g*1.05,Z-.02),(4.2,g*1.05,Z-.02),(4.2,g*.06,Z-.02)],[[0,1,2,3]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.035
        mesh('dr',[(4.1,g*.55,Z+.45),(4.1,g*.55,Z-.45),(3.5,g*.55,Z-.45),(3.5,g*.55,Z+.45)],[[0,1,2,3]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.03;cadru([[(3.8,0,Z),(3.8,g*.55,Z)]],.016,A_)
        mesh('st',[(-3.0,g*.08,Z),(-5.6,g*1.35,Z),(-5.3,g*.08,Z)],[[0,1,2]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.03;mesh('dv',[(-3.0,0,Z+g*.08),(-5.6,0,Z+g*1.1),(-5.3,0,Z+g*.08)],[[0,1,2]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.03
        for p in((-5.5,g*1.3,Z),(-5.5,0,Z+g*1.05)):cadru([[p,(0,0,Z+.95) if g>0 else (-.5,0,1.0)]],.005,SIRMA())
        # nacela
        cadru([[(.95,g*.30,1.0),(.35,g*.09,Z)],[(-.95,g*.28,1.0),(-.35,g*.09,Z)],[(.95,g*.30,1.0),(-.95,g*.28,1.0)],[(.55,g*.3,.98),(.55,g*.72,.42)],[(-.15,g*.3,.98),(.55,g*.72,.42)]],.022,A_);roata(.33,(.55,g*.74,.33),28,.045)
    fus([(-1.2,.98,.02,.02,.02),(-1.0,1.0,.20,.22,.22),(-.5,1.05,.28,.33,.33),(.3,1.05,.26,.34,.34),(.75,1.08,.22,.30,.30)],A_,nx=60,k=48,ex=2.6);cadru([[(.55,-.72,.42),(.55,.72,.42)],[(-.95,0,.98),(-2.0,0,.30)]],.02,A_);roata(.17,(-2.0,0,.17),16,.03)
    str_([(.47,-.13),(.50,-.10),(.50,.13),(.47,.16)],(1.15,0,1.25),A_,48,rot=(0,1.5708,0));radial(1.15,1.25,0,.40,7);cadru([[(1.0,0,1.3),(1.0,.05,Z)],[(.96,.1,1.3),(.96,.12,Z)]],.012,NEG())
    om_s(-.25,0,90,(.14,.08,.04),(.05,.05,.055),h=1.70,z=.72,hat='sapca',hc=(.10,.05,.025),poala=.5,cute=3,ampl=.15,br=None,barba=0,an=27,poza=SEZ);elice('l',(1.55,0,Z),1.15);elice('l',(-1.55,0,Z),1.15)
def s_coanda():   # Coanda-1910: 12,5 m lungime, 10,3 m aripa de sus, ventilator in bot, ampenaj in cruce rasucit la 45 de grade
    L=lac((.20,.045,.018),.25,n='mahon',c2=(.32,.085,.035),sc=1.2);N=L.node_tree;M=panza((.58,.50,.36),(.68,.60,.46),'pc');Z=1.55;A_=OTEL()
    fus([(-7.0,Z+.05,.03,.03,.03),(-5.5,Z+.02,.16,.16,.16),(-3.0,Z,.30,.32,.30),(0,Z,.46,.48,.42),(2.2,Z,.54,.54,.50),(4.0,Z,.54,.54,.54),(4.6,Z,.52,.52,.52)],L,k=64)
    str_([(.52,-.35),(.64,-.30),(.68,.0),(.64,.26),(.56,.33),(.48,.30),(.46,.0)],(4.75,0,Z),metal((.62,.42,.18),.28,'alama'),72,rot=(0,1.5708,0));str_([(.001,.0),(.46,.02)],(4.72,0,Z),NEG(),48,rot=(0,1.5708,0));bol(.15,(4.98,0,Z),A_,0,1,sc=(1.3,1,1))
    for i in range(18):q=i/18*6.283;mesh('pv',[(4.90,(.13+.33*u)*math.cos(q+.9*u),Z+(.13+.33*u)*math.sin(q+.9*u)) if s==0 else (4.78,(.13+.33*u)*math.cos(q+.9*u+.16),Z+(.13+.33*u)*math.sin(q+.9*u+.16)) for u in np.linspace(0,1,8) for s in(0,1)],[[2*k_,2*k_+1,2*k_+3,2*k_+2] for k_ in range(7)],A_,sm=True,link=True)
    aripa([(2.2,0,Z+1.25,1.85,.07),(2.2,4.6,Z+1.33,1.85,.07),(1.9,5.15,Z+1.35,1.2,.05)],M,cam=.05);aripa([(1.35,.35,Z-.42,1.15,.07),(1.3,3.2,Z-.30,1.05,.07),(1.1,3.55,Z-.28,.6,.05)],M,cam=.05)
    for g in(-1,1):
        cadru([[(1.9,g*.42,Z+.25),(1.9,g*1.1,Z+1.32)],[(.7,g*.42,Z+.25),(.7,g*1.1,Z+1.30)],[(1.9,g*.42,Z+.25),(1.9,g*.3,Z+1.30)],[(.7,g*.42,Z+.25),(.7,g*.3,Z+1.28)],[(1.0,g*3.0,Z-.3),(1.6,g*3.2,Z+1.35)]],.035,A_)
        cadru([[(2.1,g*.3,Z-.4),(2.0,g*.95,.42)],[(1.0,g*.3,Z-.4),(2.0,g*.95,.42)]],.035,A_);roata(.40,(2.0,g*1.0,.40),30,.055)
        for t in(.785,-.785):   # X-ul din coada
            cy,cz=g*math.cos(t),math.sin(t);p=lambda x,r:(x,cy*r,Z+.05+cz*r);mesh('x',[p(-4.3,.15),p(-5.7,1.25),p(-6.5,1.25),p(-6.6,.05)],[[0,1,2,3]],L,link=True).modifiers.new('s','SOLIDIFY').thickness=.04;mesh('y',[p(-6.55,.05),p(-6.52,1.3),p(-7.35,1.0),p(-7.1,.05)],[[0,1,2,3]],M,link=True).modifiers.new('s','SOLIDIFY').thickness=.035
    cadru([[(2.0,-1.0,.42),(2.0,1.0,.42)],[(3.4,0,Z-.5),(3.9,0,.35)],[(1.2,0,.30),(3.5,0,.16),(4.2,0,.40)],[(2.0,0,.42),(2.2,0,.2)],[(-4.6,0,Z-.2),(-5.0,0,.05)]],.035,LEMNX())
    str_([(.30,0),(.33,.05),(.28,.07)],(-.55,0,Z+.40),mat('piele_m',(.07,.03,.015),None,.5),40,sc=(1.5,1,1));b=om_s(-.65,0,90,(.10,.07,.05),(.05,.05,.05),h=1.72,z=Z-.72,hat='sapca',hc=(.09,.05,.03),poala=.5,cute=3,ampl=.1,br=None,an=24,poza=SEZ)
    tb([(-.22,.15*math.cos(q),Z+.62+.15*math.sin(q)) for q in np.linspace(0,6.29,24)],.012,NEG(),6)
def s_spirit():   # Ryan NYP, 1927: 14 m anvergura, 8,4 m lungime
    A_=metal((.60,.61,.63),.42,'argint');N=NEG();Z=1.9
    fus([(-5.3,Z+.15,.06,.10,.05),(-4.2,Z+.12,.22,.26,.15),(-2.0,Z+.05,.50,.50,.33),(0,Z,.72,.66,.46),(1.6,Z,.66,.66,.48),(2.3,Z-.02,.50,.52,.46),(2.65,Z-.02,.36,.38,.36),(2.72,Z-.02,.02,.02,.02)],A_,k=64,ex=2.7)
    aripa([(1.0,0,Z+.78,2.13,.11),(1.0,6.6,Z+.86,2.13,.11),(.8,7.0,Z+.87,1.5,.07)],A_,cam=.03);aripa([(-4.3,.05,Z+.18,1.1,.07),(-4.55,1.75,Z+.18,.75,.06)],A_,cam=0);aripa([(-4.0,.1,Z+.15,1.3,.07),(-4.55,1.15,Z+.15,.85,.06),(-4.7,1.3,Z+.15,.5,.05)],A_,ax='z',g=(1,),cam=0)
    radial(2.55,Z-.02,0,.56,9);str_([(.30,0),(.24,.25),(.12,.42),(.001,.48)],(2.62,0,Z-.02),metal((.72,.73,.75),.18,'con'),48,rot=(0,1.5708,0))
    for g in(-1,1):
        cadru([[(.55,g*.45,Z-.55),(.5,g*3.4,Z+.78)],[(-.45,g*.45,Z-.55),(-.6,g*3.4,Z+.78)],[(.9,g*.45,Z-.5),(.95,g*1.35,.45)],[(-.2,g*.45,Z-.6),(.95,g*1.35,.45)],[(.95,g*1.35,.45),(.6,g*1.7,Z+.02)]],[.045,.045],A_);roata(.38,(.95,g*1.45,.38),0,.07,A_)
        cub((.75,.02,.42),(-.35,g*.462,Z+.35),GEAM(),0,.02)
        if g<0:txt('Spirit of St. Louis',(1.25,-.52,Z+.06),.36,N,(1.5708,.04,.03));txt('N-X',(-4.72,-.055,Z+.68),.26,N);txt('211',(-4.72,-.055,Z+.40),.30,N)
    txt('NX-211',(.0,-4.6,Z+.965),1.35,N,(0,0,0));cadru([[(-4.6,0,Z-.05),(-5.0,0,Z-.5)]],.03,N);elice('m2',(3.12,0,Z-.02),1.33)
def gemuri(x,z,x0,x1,pas,zc,w,h):return (x>x0)&(x<x1)&((((x-x0)%pas)/pas-.5)**2*(pas/w)**2*4+((z-zc)/h*2)**2*1.<1.) 
def s_dc3():   # Douglas DC-3: 19,7 m, anvergura 29 m
    Z=2.2;AL=np.array((.50,.51,.53));Rs=np.array((.40,.03,.03));NG=np.array((.008,.012,.018))
    def pt(X,Y,Zz):
        C=np.tile(AL,(len(X),1));z=Zz-Z;sd=np.abs(Y)>.5;C[(np.abs(z-.02-.0)<.085)&(X<8.9)]=Rs;C[(np.abs(z+.20)<.03)&(X<8.9)]=Rs;q=((X+5.3)%1.18);C[sd&(X>-5.3)&(X<5.3)&(np.abs(q-.59)<.28)&(np.abs(z-.38)<.20)]=NG
        k=(z>.42+.25*np.clip(X-8,0,1)*0)&(z<.95-.35*(X-7.2)/1.4)&(X>6.9)&(X<8.35);C[k&(np.abs((X-6.9)%.55-.03)>.05)&(np.abs(Y)>.05)]=NG;return C
    m=mat('dcm',(1,1,1),None,.30,attr=True);m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.75
    fus([(-9.9,Z+.55,.05,.05,.05),(-9.0,Z+.5,.35,.40,.25),(-6.5,Z+.28,.72,.85,.70),(-3.0,Z+.05,1.10,1.15,1.10),(1.0,Z,1.20,1.22,1.18),(5.5,Z,1.18,1.18,1.13),(7.4,Z-.05,1.05,1.05,.95),(8.6,Z-.15,.62,.80,.66),(9.35,Z-.28,.34,.42,.36),(9.6,Z-.30,.02,.02,.02)],m,pt,760,300)
    A_=metal((.58,.59,.61),.33,'alu2');aripa([(3.9,.6,Z-.85,4.4,.15),(3.8,3.6,Z-.80,4.2,.14),(1.9,13.6,Z+.35,1.7,.10),(1.2,14.4,Z+.43,.7,.07)],A_);aripa([(-7.0,.2,Z+.60,2.2,.10),(-7.9,3.7,Z+.62,1.1,.08),(-8.3,4.0,Z+.62,.5,.05)],A_,cam=0)
    fm=lac((.38,.03,.03),.3);aripa([(-5.2,.5,Z,4.4,.05),(-7.0,1.3,Z,2.7,.10),(-7.9,2.9,Z,1.75,.09),(-8.3,3.45,Z,1.1,.07)],fm,ax='z',g=(1,),cam=0)
    for g in(-1,1):
        fus([(-1.2,Z-.55,.05,.05,.05),(.5,Z-.6,.45,.45,.45),(3.0,Z-.6,.62,.66,.62),(5.4,Z-.6,.70,.70,.70),(6.0,Z-.6,.62,.62,.62)],A_,nx=80,k=56,y0=g*2.85);str_([(.62,-.05),(.66,.05),(.58,.10),(.54,0)],(6.0,g*2.85,Z-.6),A_,56,rot=(0,1.5708,0));str_([(.001,0),(.55,0)],(5.88,g*2.85,Z-.6),NEG(),48,rot=(0,1.5708,0));radial(5.98,Z-.6,g*2.85,.44,9);bol(.17,(6.15,g*2.85,Z-.6),A_,0,1,sc=(1.3,1,1));elice('m3',(6.3,g*2.85,Z-.6),1.75)
def s_heinkel():   # He 178, 1939: 7,5 m, primul turboreactor
    Z=1.5;A_=metal((.50,.515,.53),.36,'dur');w=lac((.17,.19,.17),.45);N=NEG()
    fus([(-3.75,Z+.15,.22,.22,.22),(-2.6,Z+.10,.36,.38,.32),(-1.0,Z+.02,.55,.60,.46),(.8,Z,.62,.66,.52),(2.2,Z,.50,.54,.46),(3.2,Z-.02,.38,.40,.38),(3.55,Z-.03,.32,.33,.32)],A_,k=72)
    str_([(.32,-.05),(.34,.02),(.31,.06),(.25,.0),(.24,-.3)],(3.56,0,Z-.03),A_,64,rot=(0,1.5708,0));str_([(.001,0),(.27,0)],(3.30,0,Z-.03),N,48,rot=(0,1.5708,0));str_([(.20,-.1),(.23,0),(.20,.05)],(-3.78,0,Z+.15),N,48,rot=(0,1.5708,0));str_([(.001,0),(.21,0)],(-3.72,0,Z+.15),N,48,rot=(0,1.5708,0))
    aripa([(1.15,.3,Z+.30,2.0,.13),(1.0,1.2,Z+.33,1.75,.13),(.45,3.35,Z+.52,.95,.10),(.2,3.6,Z+.54,.4,.07)],w);aripa([(-2.5,.2,Z+.35,1.0,.09),(-2.75,1.25,Z+.38,.6,.08),(-2.9,1.4,Z+.38,.3,.06)],w,cam=0);aripa([(-1.9,.3,Z,1.7,.06),(-2.55,.8,Z,1.15,.09),(-2.85,1.45,Z,.75,.08),(-3.0,1.6,Z,.4,.05)],w,ax='z',g=(1,),cam=0)
    fus([(.55,Z+.52,.02,.02,.02),(.85,Z+.55,.22,.1,.20),(1.3,Z+.52,.30,.1,.25),(1.75,Z+.44,.22,.1,.24),(2.15,Z+.35,.02,.02,.05)],GEAM(),nx=60,k=48)
def s_x1():   # Bell X-1, 1947: 9,4 m, forma de glont
    Z=1.5;O_=lac((.62,.15,.012),.3);N=NEG()
    fus([(-4.55,Z,.30,.30,.30),(-3.6,Z,.46,.46,.46),(-1.5,Z,.68,.68,.66),(.5,Z,.71,.71,.70),(2.3,Z,.62,.62,.60),(3.8,Z,.32,.32,.32),(4.55,Z,.06,.06,.06),(4.62,Z,.01,.01,.01)],O_,k=80);tb([(4.55,0,Z),(5.2,0,Z)],[.03,.012],OTEL(),8)
    aripa([(.95,.6,Z+.02,1.9,.09),(.55,4.1,Z+.02,.95,.07),(.45,4.27,Z+.02,.7,.05)],O_,cam=0);aripa([(-2.75,.05,Z+.95,1.0,.07),(-3.0,1.75,Z+.95,.5,.06)],O_,cam=0);aripa([(-1.7,.45,Z,2.4,.05),(-2.6,.9,Z,1.55,.08),(-3.3,2.0,Z,.85,.07)],O_,ax='z',g=(1,),cam=0)
    G=GEAM()
    for g in(-1,1):
        P=[(2.95,.10),(2.35,.52),(1.75,.57),(1.72,.20),(2.3,.10)];V=[];n=14   # parbriz mulat pe fuselaj
        X=np.array([p[0] for p in P])
        o=extr([(2.95,Z+.16),(2.30,Z+.50),(1.72,Z+.50),(1.72,Z+.18)],.02,(0,g*.02,0),G,0,0);bpy.data.objects.remove(o)
        fx=lambda x:np.interp(x,[.5,2.3,3.8],[.715,.63,.335]);U=np.linspace(0,1,30);V=[]
        for x in np.linspace(1.72,3.0,30):
            hi=.55 if x<2.3 else .55-.42*((x-2.3)/.7)**1.2;lo=.14;r=fx(x)+.006
            for zc in np.linspace(lo,max(lo+.005,hi),10):V.append((x,g*math.sqrt(max(0,r*r-zc*zc)),Z+zc))
        mesh('gm',V,[[i*10+j,i*10+j+1,i*10+j+11,i*10+j+10] for i in range(29) for j in range(9)],G,sm=True,link=True);tb([V[20*10+j] for j in range(10)],.014,O_,6)
    alb=lac((.75,.75,.75),.3);bl=lac((.015,.03,.16),.3)
    def disc(P,m,e):
        V=[]
        for x,zc in P:r=.70+e;V.append((x-1.35,-math.sqrt(max(0,(.685+e)**2-zc*zc)),Z+zc))
        mesh('ins',V+[(-1.35,-.685-e,Z)],[[i,(i+1)%len(P),len(P)] for i in range(len(P))],m,link=True)
    disc([(.36*math.cos(q),.36*math.sin(q)) for q in np.linspace(0,6.283,48,endpoint=False)],bl,.012);disc([((.34 if i%2==0 else .135)*math.cos(i*.6283+1.5708),(.34 if i%2==0 else .135)*math.sin(i*.6283+1.5708)) for i in range(10)],alb,.02)
    for s in(-1,1):disc([(s*.36,.12),(s*.80,.12),(s*.80,-.12),(s*.36,-.12)],alb,.012)
    str_([(.001,0),(.29,0)],(-4.55,0,Z),N,48,rot=(0,1.5708,0));[str_([(.05,0),(.10,-.22),(.085,-.22),(.04,0)],(-4.5,a*.13,Z+b*.13),OTEL(),24,rot=(0,1.5708,0)) for a in(-1,1) for b in(-1,1)]
def motor(x,y,z,L,r,col,A_,pyl=None):   # turboventilator cu carcasa deschisa in fata
    str_([(r*.60,-L*.5),(r*.92,-L*.25),(r,L*.1),(r*.98,L*.38),(r*.90,L*.47),(r*.80,L*.46),(r*.76,L*.2)],(x,y,z),col,64,rot=(0,1.5708,0));str_([(r*.89,L*.465),(r*.87,L*.49),(r*.80,L*.475),(r*.78,L*.42)],(x,y,z),A_,64,rot=(0,1.5708,0));str_([(.001,0),(r*.78,0)],(x+L*.28,y,z),NEG(),48,rot=(0,1.5708,0));str_([(.001,L*.18),(r*.16,L*.10),(r*.24,0)],(x+L*.28,y,z),OTEL(),32,rot=(0,1.5708,0))
    for i in range(22):q=i/22*6.283;mesh('pl',[(x+L*.30,y+rr*math.cos(q+.0),z+rr*math.sin(q)) if s==0 else (x+L*.285,y+rr*math.cos(q+.19),z+rr*math.sin(q+.19)) for rr in(r*.2,r*.77) for s in(0,1)],[[0,1,3,2]],OTEL(),link=True)
    str_([(r*.58,-L*.50),(r*.42,-L*.72),(r*.20,-L*.95),(.001,-L*1.0)],(x,y,z),OTEL(),40,rot=(0,1.5708,0))
    if pyl:x0,z0,c=pyl;mesh('py',[(x+L*.15,y,z+r*.95),(x-L*.55,y,z+r*.55),(x0-c,y,z0),(x0,y,z0)],[[0,1,2,3]],col,link=True).modifiers.new('s','SOLIDIFY').thickness=r*.28
ALB=np.array((.74,.75,.76));NGE=np.array((.010,.015,.022))
def liniar(C,X,Y,Z,x0,x1,zc,pas,w,h):q=((X-x0)%pas)-pas/2;C[(X>x0)&(X<x1)&((np.abs(q)/(w/2))**4+(np.abs(Z-zc)/(h/2))**4<1)]=NGE
def s_jumbo():   # Boeing 747: 70,7 m, anvergura 59,6 m, cocoasa in fata
    Z=0;AB=np.array((.03,.10,.34));m=lac((1,1,1),.25,attr=True)
    def pt(X,Y,Zz):
        C=np.tile(ALB,(len(X),1));C[(Zz<-.35)&(Zz>-1.35)]=AB;C[(Zz<-1.45)&(Zz>-1.65)]=AB*1.0;C[Zz<-1.65]=(.45,.46,.48);liniar(C,X,Y,Zz,-24,28.5,.55,1.02,.42,.62);liniar(C,X,Y,Zz,15.5,26.5,3.35,1.05,.42,.60)
        for x in(27.0,19.5,4.5,-9.5,-22.5):C[(np.abs(np.abs(X-x)-.60)<.05)&(np.abs(Zz-.25)<1.15)]=(.35,.36,.38)
        C[(X>28.6)&(X<30.25)&(Zz>3.25-.0*(X-28))&(Zz<4.15)&(np.abs((X-28.6)%.62-.05)>.07)]=NGE;return C
    fus([(-35.3,1.9,.25,.25,.2),(-32,1.6,1.0,1.1,.9),(-25,.9,2.2,2.5,2.1),(-16,.2,3.1,3.2,3.05),(-6,0,3.3,3.25,3.25),(9,0,3.4,3.25,3.25),(14,0,4.1,3.25,3.25),(18,0,4.9,3.25,3.25),(25,0,4.95,3.25,3.2),(28.5,-.1,4.6,3.1,2.95),(30.6,-.35,3.6,2.8,2.5),(32.6,-.8,2.1,2.1,1.85),(34.2,-1.2,1.0,1.15,1.0),(35.2,-1.4,.05,.05,.05)],m,pt,1700,340)
    G=lac((.52,.53,.55),.35);A_=metal((.7,.71,.73),.22,'buza');aripa([(10.5,2.6,-2.1,14.5,.12),(2.2,12.0,-.9,8.6,.10),(-10.8,28.6,1.1,4.2,.09),(-12.6,29.8,1.25,2.0,.06)],G);aripa([(-25.5,1.6,1.9,8.5,.09),(-33.2,10.9,2.9,2.6,.07)],G,cam=0)
    V_=lac((.03,.10,.34),.28);aripa([(-20.5,3.0,0,13.0,.06),(-24.5,4.6,0,10.6,.08),(-33.0,13.6,0,4.2,.07)],V_,ax='z',g=(1,),cam=0)
    for g in(-1,1):
        motor(6.3,g*11.7,-3.2,5.4,1.35,lac(tuple(ALB),.25),A_,(2.8,-1.0,6));motor(-2.6,g*20.8,-2.2,5.4,1.35,lac(tuple(ALB),.25),A_,(-5.2,.1,4.5))
def s_concorde():   # Concorde: 61,7 m, anvergura 25,6 m, aripa delta ogivala
    m=lac((1,1,1),.22,attr=True);B_=np.array((.02,.05,.22))
    def pt(X,Y,Zz):
        C=np.tile(ALB*1.05,(len(X),1));liniar(C,X,Y,Zz,-17,19,.42,.78,.24,.30);C[(X>21.9)&(X<23.9)&(Zz>.45-.1*(X-22))&(Zz<1.05-.28*(X-22))&(np.abs((X-21.9)%.68-.05)>.07)]=NGE;C[(np.abs(Zz+.15)<.09)&(X<20)]=B_
        for x in(20.3,4.3,-12):C[(np.abs(np.abs(X-x)-.42)<.035)&(np.abs(Zz-.05)<.85)]=(.4,.41,.42)
        return C
    fus([(-31,.95,.05,.05,.05),(-27,.75,.45,.5,.45),(-20,.25,1.10,1.15,1.05),(-12,0,1.5,1.5,1.42),(10,0,1.5,1.5,1.42),(20,0,1.45,1.45,1.35),(23.5,-.1,1.05,1.2,1.05),(27,-.42,.52,.62,.55),(30,-.75,.14,.16,.15),(30.7,-.80,.01,.01,.01)],m,pt,1700,260)
    W=lac(tuple(ALB*1.02),.25);Y=np.linspace(0,1,40);LE=PC([0,.10,.18,.30,.45,.62,.80,.93,1],[17.5,9.5,4.5,-1.5,-6.5,-11.0,-15.6,-18.8,-21.5])(Y);TE=-22.3+.9*Y**2;aripa([(a,1.0+11.8*y,-.95+.25*y,a-b,.028) for y,a,b in zip(Y,LE,TE)],W,cam=.0,sub=2)
    aripa([(-15.5,1.0,0,12,.03),(-21.5,3.6,0,7.6,.04),(-26.3,7.3,0,3.4,.04)],W,ax='z',g=(1,),cam=0);tb([(30.6,0,-.8),(32.2,0,-.85)],[.05,.02],OTEL(),8)
    for g in(-1,1):
        cub((10.5,2.5,1.35),(-14.6,g*5.1,-1.65),W,0,.22);[cub((.05,1.05,1.0),(-9.33,g*5.1+d,-1.65),NEG(),0,.03) for d in(-.6,.6)];[str_([(.52,-.1),(.56,-1.3),(.46,-1.35),(.40,0)],(-19.8,g*5.1+d,-1.60),OTEL(),32,rot=(0,1.5708,0)) for d in(-.6,.6)]
def s_a380():   # Airbus A380: 72,7 m lungime, 79,8 m anvergura, doua etaje; pe sol
    Z=6.9;m=lac((1,1,1),.25,attr=True);V1=np.array((.01,.16,.20))
    def pt(X,Y,Zz):
        z=Zz-Z;C=np.tile(ALB,(len(X),1));C[(X<-19+ (z+4)*1.0)]=V1;C[(X<-18.2+(z+4)*1.0)&(X>-19+(z+4)*1.0)]=(.72,.45,.05);liniar(C,X,Y,Zz,-27,29,Z+.15,1.05,.42,.60);liniar(C,X,Y,Zz,-20,27,Z+2.55,1.05,.42,.60);q=C[(X<-19+(z+4))]
        for x,zz,h in((28.6,0,1.1),(17,0,1.1),(-3,0,1.1),(-16,0,1.1),(22,2.4,1.1),(-9,2.4,1.1)):C[(np.abs(np.abs(X-x)-.62)<.05)&(np.abs(z-zz)<h)]=(.38,.39,.41)
        C[(X>31.6)&(X<33.4)&(z>1.0)&(z<1.95)&(np.abs((X-31.6)%.68-.05)>.07)]=NGE;return C
    fus([(-36.4,Z+1.9,.25,.25,.2),(-33,Z+1.6,1.1,1.2,1.0),(-26,Z+.9,2.7,2.8,2.5),(-17,Z+.2,3.9,3.9,3.45),(-8,Z,4.2,4.2,3.57),(20,Z,4.2,4.2,3.57),(27,Z,4.1,4.15,3.5),(30.8,Z-.2,3.7,3.8,3.1),(33.4,Z-.6,2.6,3.0,2.4),(35.2,Z-1.1,1.4,1.8,1.5),(36.3,Z-1.5,.05,.05,.05)],m,pt,1700,340)
    G=lac((.52,.53,.55),.35);A_=metal((.7,.71,.73),.22,'buza');V_=lac(tuple(V1),.28);aripa([(12.5,2.9,Z-2.7,17.8,.13),(3.0,14.0,Z-1.1,10.4,.11),(-13.5,38.4,Z+2.3,4.0,.09),(-15.2,39.6,Z+2.5,2.0,.06)],G);aripa([(-24.5,1.9,Z+1.9,10.5,.09),(-33.6,15.0,Z+3.0,3.6,.07)],G,cam=0);aripa([(-19.5,3.4,Z,15.0,.05),(-23.0,5.2,Z,12.4,.08),(-32.0,16.9,Z,5.4,.07)],V_,ax='z',g=(1,),cam=0)
    for g in(-1,1):
        motor(7.6,g*14.9,Z-3.9,5.6,1.75,V_,A_,(3.2,Z-1.3,7));motor(-1.2,g*25.7,Z-2.6,5.6,1.75,V_,A_,(-4.2,Z+.2,5.5))
        for x,y,n in((-1.5,2.6,3),(1.2,6.2,2)):
            tb([(x,g*y,Z-3.2),(x,g*y,.8)],.22,OTEL(),12)
            for i in range(n):[roata(.7,(x+(i-(n-1)/2)*1.65,g*y+d,.7),0,.22) for d in(-.65,.65)]
    tb([(28.3,0,Z-3.4),(28.3,0,.65)],.16,OTEL(),12);[roata(.62,(28.3,d,.62),0,.19) for d in(-.5,.5)]
def s_solar():   # Solar Impulse 2: 71,9 m anvergura, 22,4 m lungime, 17 248 celule
    W=lac((.72,.73,.74),.35);Z=3.2;m=lac((1,1,1),.16,attr=True,n='cel')
    def cel(V):
        C=np.tile(ALB,(len(V),1));return C
    L=aripa([(1.5,0,Z,3.1,.13),(1.5,22,Z+.9,3.1,.13),(1.1,33,Z+2.0,2.3,.12),(.7,35.95,Z+2.6,1.4,.10)],W,cam=.02)
    sec=[(0,1.5,Z,3.1),(22,1.5,Z+.9,3.1),(33,1.1,Z+2.0,2.3),(35.9,.72,Z+2.6,1.45)];Y=[q[0] for q in sec];I=lambda y,i:np.interp(y,Y,[q[i] for q in sec]);p=prof(40,.13,.02);up=p[:40];cl=lac((.006,.012,.045),.10,coat=1.,n='celule');V=[];F=[]
    for g in(-1,1):
        y=.9
        while y<35.3:
            c=I(y,3);n=int(c*.80/.155)
            for i in range(n):
                u=[.10+(i+e)*.155/c for e in(.04,.96)];P=[(I(yy,1)-I(yy,3)*q,g*yy,I(yy,2)+I(yy,3)*np.interp(q,up[:,0],up[:,1])+.012) for q in u for yy in(y+.006,y+.149)];k=len(V);V+=P;F.append([k,k+1,k+3,k+2])
            y+=.155
    mesh('cel',V,F,cl,link=True)
    fus([(-14.5,Z+.2,.12,.12,.10),(-6,Z-.1,.32,.35,.28),(0,Z-.5,.55,.7,.5),(3,Z-.95,.78,.95,.75),(5.2,Z-1.15,.75,.85,.70),(6.6,Z-1.35,.35,.45,.40),(7.1,Z-1.45,.02,.02,.02)],W,k=64);fus([(3.8,Z-.62,.05,.1,.1),(4.6,Z-.72,.38,.3,.62),(5.6,Z-.95,.35,.3,.58),(6.4,Z-1.2,.10,.1,.35)],GEAM(),nx=50,k=48)
    aripa([(-12.3,0,Z+.25,2.2,.10),(-12.5,5.8,Z+.25,1.6,.09)],W,cam=0);aripa([(-12.0,-1.8,Z,2.2,.08),(-12.4,3.0,Z,1.8,.08)],W,ax='z',g=(1,),cam=0)
    for g in(-1,1):
        for y in(6.2,13.6):fus([(-2.2,0,.05,.05,.05),(0,0,.35,.4,.34),(2.0,0,.38,.42,.36),(3.0,0,.16,.16,.16),(3.35,0,.02,.02,.02)],W,nx=60,k=40,y0=g*y,z0=Z-.55+.04*y);elice('m2',(3.25,g*y,Z-.55+.04*y),2.0)
def s_flyer2():
    src=open('spr.py').read();a=src.index('def s_flyer');b=src.index('def s_astronaut');q=src[a:b].split('\n');i=[k for k,l in enumerate(q) if l.strip().startswith('# elice')][0];l=q[i+1];q[i+1]=l.split(';a0=')[0];exec('\n'.join(q),globals());s_flyer();elice('l',(-2.38,1.55,1.45),1.3);elice('l',(-2.38,-1.55,1.45),1.3)
# elice vazute din fata (in planul y-z, x spre privitor): raza 1
def pala(n,w,m,tw=.5,al=.2):
    for i in range(n):
        a=i/n*6.283+1.5708;d=np.array([0,math.cos(a),math.sin(a)]);p=np.array([0,-math.sin(a),math.cos(a)]);V=[]
        for r in np.linspace(.03,1,26):
            c=w*(np.interp(r,[0,.12,.35,.7,.95,1],[.35,.5,1,.95,.5,.15]));t=tw*(1.25-r);th=.16*c*(1.3-r)+.008
            for q in np.linspace(0,2*np.pi,14,endpoint=False):u,v=c*.5*math.cos(q),th*.5*math.sin(q);V.append(d*r+p*(u*math.cos(t)-v*math.sin(t))+np.array([1,0,0])*(u*math.sin(t)+v*math.cos(t)))
        F=[[k*14+j,k*14+(j+1)%14,(k+1)*14+(j+1)%14,(k+1)*14+j] for k in range(25) for j in range(14)];mesh('pala',V,F,m,sm=True,link=True)
def s_elice_l():pala(2,.17,LEMN((.20,.09,.035),(.36,.19,.08)));str_([(.001,-.05),(.11,-.05),(.11,.06),(.001,.07)],(0,0,0),OTEL(),32,rot=(0,1.5708,0))
def s_elice_m2():pala(2,.15,metal((.55,.56,.58),.3,'pm'));bol(.09,(0,0,0),OTEL(),0,1)
def s_elice_m3():pala(3,.17,metal((.30,.31,.33),.35,'pm3'));bol(.10,(0,0,0),OTEL(),0,1)
VED=dict(balon=(0,4),lilienthal=(36,7),flyer2=(-38,12),vuia=(34,10),vlaicu=(38,8),coanda=(30,9),spirit=(32,9),dc3=(32,11),heinkel=(32,10),x1=(28,9),jumbo=(28,9),concorde=(30,16),a380=(30,6),solar=(52,20),elice_l=(90,0),elice_m2=(90,0),elice_m3=(90,0))
if __name__=='__main__':
  for n in N_:
    PT.clear();S=veg.start();globals()['S']=S;globals()['s_'+n]();az,el=VED[n];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[]
    for o in S.objects:
        if o.type=='MESH':
            e=o.evaluated_get(dg);v=np.empty(len(e.data.vertices)*3);e.data.vertices.foreach_get('co',v);V.append(np.c_[v.reshape(-1,3),np.ones(len(v)//3)]@np.array(o.matrix_world).T)
    V=np.concatenate(V)[:,:3];a,e=math.radians(az),math.radians(el);d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)));RM=np.array(d.to_track_quat('Z','Y').to_matrix());ct=(V.min(0)+V.max(0))/2;U=(V-ct)@RM;l2,h2=U.min(0),U.max(0);w,h=(h2-l2)[:2];cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;cd.type='ORTHO';c.rotation_euler=d.to_track_quat('Z','Y').to_euler();c.location=Vector(ct+RM@np.array([(l2[0]+h2[0])/2,(l2[1]+h2[1])/2,200]));cd.ortho_scale=max(w,h)*1.02;cd.clip_end=900
    lumina('sky',.95,4.6,tuple((.55*(-math.cos(a))+.62*math.sin(a),-.55*math.sin(a)-.62*math.cos(a),.62)),(1,.93,.82));Wm=LW;W1,H1=int(Wm*w/max(w,h)),int(Wm*h/max(w,h));rend('out/%s.png'%n,W1,H1,SM_,True,.15);ku=max(W1,H1)/cd.ortho_scale;q0=np.array(c.location)@RM
    pr=lambda p:[float(W1/2+((np.array(p)@RM)-q0)[0]*ku),float(H1/2-((np.array(p)@RM)-q0)[1]*ku)];o=pr((0,0,0));ax=[[float(RM[i][0]),float(-RM[i][1])] for i in range(3)];json.dump({'w':W1,'h':H1,'ox':o[0],'oy':o[1],'k':float(ku),'ax':ax,'el':[pr(p[:3])+[p[3],p[4],p[1]] for p in PT.get('elice',[])]},open('out/%s.json'%n,'w'));print('gata',n,flush=True)
