# ajutoare comune: cap din profil, picioare, brate, pene, membrane; unitati de lucru ~ marimea lui T. rex, 'u' = metri reali pe unitate
from corp import *
HDR='/home/user/pwa_educatie/documentar/l/sky.hdr'
def culori(burta,spate,pata,tint,model=(.2,.06,.03),corn1=(.2,.15,.1),corn2=(.07,.05,.04),gura=(.05,.018,.014)):return {k:list(v) for k,v in dict(burta=burta,spate=spate,pata=pata,tint=tint,model=model,corn1=corn1,corn2=corn2,gura=gura).items()}
def mat(col,**k):
    d=dict(col=col,solz=[30,95],rel=[.0028,.0015,.008,.030],pete=1.3,kpete=.45,dungi=0,kdungi=.9,iris=[.34,.15,.03],rug=.52,cute=2.6,hdr=HDR,khdr=.9,soare=4.6,exp=.1);d.update(k);return d
I=np.interp
class S(K):
    def __init__(s,nume,lo,hi,h,u):super().__init__(lo,hi,h);s.nume=nume;s.u=u;s.caps=[];s.D=[];s.oc=[];s.extra=[]
    # picior: articulatii + raze (sold,genunchi,glezna,talpa); asp = adancime/latime
    def pic(s,b,z,Jn,r,asp=(1.7,1.35,1.15,1.15),kk=.10):
        H,Kn,A=Jn[:3];F=Jn[3];a,c,d,e=r;p,q,t,w=asp;s.J[b]=[list(map(float,x)) for x in Jn[:3]]
        s.seg(b+'th',z,H,Kn,[(0,a,a*p,a*p),(.35,a*.95,a*p*.9,a*p*.88),(.7,(a+c)/2*.95,(a*p+c*q)/2*.9,(a*p+c*q)/2*.9),(1,c,c*q,c*q)],kk*1.5)
        s.seg(b+'sh',z,Kn,A,[(0,c,c*q,c*q*1.08),(.3,c*.98,c*q*.93,c*q*1.1),(.75,d*1.03,d*t,d*t*1.1),(1,d,d*t,d*t)],kk*.8)
        s.seg(b+'ft',z,A,F,[(0,d,d*t,d*t),(.55,(d+e)/2,(d*t+e*w)/2,(d*t+e*w)/2),(1,e,e*w,e*w*.95)],kk*.6)
    def dt(s,b,z,F,ung,L,r,claw,o=.03,ff=1.,dr=0):
        for a,l in zip(ung,L if hasattr(L,'__len__') else [L]*len(ung)):s.toe(b+'ft',z,[F[0]+o,F[1],r*1.05],a,l,[r,r*1.15,r*1.15],[r*.78,r*.9,r*.9],(claw[0],claw[1]),.03,claw[2] if len(claw)>2 else .15,dr)
    # picior de biped digitigrad; hz = inaltimea soldului, rap = femur/tibie/metatars relativ la rex, g = grosime
    def bip(s,hx,hz,hy,rap=(1,1,1),g=1.,gj=1.,toes=1.,claw=1.,sec=0,halux=True,hw=1.):
        mz=.42*(.5+.5*gj)
        for b,z,V in(('hl',1,[(.61,-1.16),(-.88,-.82),(.27,-.76)]),('hr',-1,[(.25,-1.26),(-1.02,-.54),(-.18,-.84)])):
            V=[np.array(a)*r for a,r in zip(V,rap)];k=(hz-mz)/-sum(a[1] for a in V);p=[np.array([hx,hy,hz])]
            for a in V:p.append(p[-1]+[a[0]*k,0,a[1]*k])
            H,Kn,A,Mt=p;Kn=Kn+[0,.14*g*hw,0];A=A+[0,.06*g,0];Mt=Mt+[0,.06*g,0]
            s.seg(b+'th',z,H,Kn,[(0,.34*g,.60*g,.66*g),(.3,.35*g,.60*g,.62*g),(.65,.27*g,.45*g,.45*g),(1,.20*g,.28*g,.27*g)],.14*g)
            s.seg(b+'sh',z,Kn,A,[(0,.20*g,.28*g,.27*g),(.22,.22*g,.27*g,.36*g),(.5,.165*(g+gj)/2,.20*(g+gj)/2,.25*(g+gj)/2),(.8,.135*gj,.16*gj,.18*gj),(1,.13*gj,.155*gj,.17*gj)],.08)
            s.seg(b+'mt',z,A,Mt,[(0,.135*gj,.16*gj,.175*gj),(.5,.13*gj,.145*gj,.145*gj),(1,.17*gj,.175*gj,.165*gj)],.06)
            m=Mt;f=gj;s.seg(b+'ft',z,[m[0]-.01,m[1],m[2]+.02],[m[0]+.05*f,m[1],.16*f],[(0,.165*f,.175*f,.165*f),(1,.175*f,.185*f,.14*f)],.07);s.J[b]=[x.tolist() for x in(H,Kn,A,np.array([m[0],m[1],.30*f]))]
            o=[m[0]+.02,m[1],.14*f]
            for i,(a,l) in enumerate(((-24,.50),(2,.62),(27,.48))):
                if sec and i==0:  # degetul II ridicat, cu gheara-secera
                    d=np.array([np.cos(np.radians(-20)),np.sin(np.radians(-20))*z,0]);q=np.array([o[0]+.05,o[1]*z-.07*z*f,.20*f]);e=q+d*.28*toes+[0,0,.20];s.C([[*q,.085*f,.09*f,.09*f],[*e,.07*f,.08*f,.08*f]],.03,b+'ft');s.U.append(([*(e+d*.0),*(d*.75+[0,0,.45]),.065*f*claw,.40*claw,1.15],b+'ft'));continue
                s.toe(b+'ft',z,o,a,l*toes,[.135*f,.14*f,.14*f],[.088*f,.098*f,.095*f],(.075*f*claw,.20*claw))
            if halux:s.toe(b+'ft',z,[m[0]-.08*f,m[1]-.10*f,.30*f],-150,.13*toes,[.05*f]*3,[.035*f,.04*f,.04*f],(.032*f,.09*claw),drop=.12)
            if sec>1:
                d=np.array([np.cos(np.radians(-55)),np.sin(np.radians(-55))*z,0]);q=np.array([o[0]-.02,o[1]*z-.10*z*f,.20*f]);e=q+d*.20*toes+[0,0,.17];s.C([[*q,.08*f,.08*f,.08*f],[*e,.065*f,.07*f,.07*f]],.03,b+'ft');s.U.append(([*e,*(d*.75+[0,0,.45]),.06*f*claw,.34*claw,1.15],b+'ft'))
    def brat(s,sh,el,wr,r=.14,mana=.42,deg=3,claw=.16,cu=.45,jos=.75):
        for z,b in((1,'al'),(-1,'ar')):
            s.seg(b,z,sh,el,[(0,r,r*1.25,r*1.25),(.5,r*.8,r,r),(1,r*.62,r*.72,r*.75)],.07);s.seg(b,z,el,wr,[(0,r*.62,r*.72,r*.8),(.3,r*.62,r*.7,r*.75),(1,r*.42,r*.46,r*.48)],.04)
            p=np.array(wr,float);q=p+np.array([.30,-.02,-jos*.30])*mana*1.05;s.C([[*(p*[1,z,1]),r*.42,r*.46,r*.48],[*(q*[1,z,1]),r*.40,r*.36,r*.36]],.03,b)
            for i in range(deg):
                t=(i-(deg-1)/2)/max(1,(deg-1)/2);l=mana*[.55,.72,.60][i%3];d=np.array([.62,.28*t,-jos]);d/=np.linalg.norm(d);o=q+[.02,.045*t*r/.14,0];m=o+d*l*.55+[.02,0,.0];e=m+(d+[-.18,0,-.35])*l*.45
                s.C([[*(x*[1,z,1]),w,w,w] for x,w in((o,r*.26),(m,r*.225),(e,r*.20))],.018,b);dd=(e-m)*[1,z,1];dd/=np.linalg.norm(dd);s.U.append(([*(e*[1,z,1]-dd*.015),*dd,r*.17,claw,cu],b))
    def sus(s,x,y):   # inaltimea suprafetei la (x,y)
        i=int(round((x-s.g.lo[0])/s.h));j=int(round((y-s.g.lo[1])/s.h));c=s.g.f[i,j];k=np.nonzero(c<0)[0];return s.g.lo[2]+s.h*k[-1] if len(k) else None
    # cap: O=ceafa, ry=inclinare in jos, L=lungime; prof=[x,latime,sus]; falca=[x,latime,jos]; totul in fractii de craniu, gura la z=0
    def cap(s,O,ry,L,prof,falca,gura,ochi,nas,e=2.5,dinti=None,bone='cap',hh=.0125,kk=.08,sant=.009,dintr=.009,ochr=.03,pleoapa=1.,extra=None,infig=.08,clj=.016):
        O=np.array(O,float);R=rot('y',ry);P0=[];T=lambda p:np.array(p)*L@R.T+O;inv=lambda P:(P-O)@R/L
        prof=np.array(prof,float);falca=np.array(falca,float);mx=max(prof[:,1].max(),.1);mz=max(prof[:,2].max(),.2);X=getattr(s,'capbox',(-.2,1.1,-.45,mz+.55,mx+.35))
        c=np.array([[x,y,z] for x in X[:2] for y in(-X[4],X[4]) for z in X[2:4]]);c=T(c);g2=G(c.min(0),c.max(0),hh)
        def ad(F0,lo,hi,k,sub=False):
            q=np.array([[x,y,z] for x in(lo[0],hi[0]) for y in(lo[1],hi[1]) for z in(lo[2],hi[2])]);q=T(q);g2.add(lambda P:F0(inv(P))*L,q.min(0),q.max(0),k*L,bone,sub)
        def HC(Q,k,lr=False,sub=False,**q):
            for z in([1,-1] if lr else [1]):W=np.array(Q,float);W[:,1]*=z;ad(*chain(W,**q),k,sub)
        def HE(c,r,k,ry=0,rz=0,lr=True,sub=False):
            for z in([1,-1] if lr else [1]):M=np.diag([1,z,1]);ad(*ell(np.array(c)*[1,z,1],r,M@(rot('z',rz)@rot('y',ry))@M),k,sub)
        Lm=lambda x:I(x,[a for a,_ in gura],[b for _,b in gura])
        z0=lambda x:Lm(x)-.02
        HC([[x,0,z0(x)+.38*(t-z0(x)),w,.62*(t-z0(x)),.38*(t-z0(x))] for x,w,t in prof],.012,e=e)
        HC([[x,0,-.42*d+.0,w,.42*d+min(0,Lm(x))+.006,.58*d] for x,w,d in falca],clj,e=e)
        xs=np.linspace(gura[0][0],prof[-1,0]+.02,26);ys=np.array([I(x,prof[:,0],prof[:,1]) for x in xs]);ys[-1]=0
        if sant:
            for z in(1,-1):ad(*chain(np.c_[xs,ys*z,Lm(xs),np.full(26,.022),np.full(26,.0065),np.full(26,.0065)]*np.array([1,1,1,sant/.009,sant/.009,sant/.009])),.010,True)
        ex,ey,ez=ochi;r=ochr
        HE([ex,ey*1.02,ez],[r*1.7,r*1.05,r*1.45],.025,0,-10,sub=True)
        HC([[ex-r*1.8,ey*.97,ez+r*.55,r*.7,r*.45,r*.45],[ex,ey*1.0+r*.1,ez+r*1.15*pleoapa,r*.75,r*.55,r*.5],[ex+r*1.8,ey*.93,ez+r*.6,r*.7,r*.45,r*.45]],.016,True);HC([[ex-r*1.7,ey*.97,ez-r*.6,r*.7,r*.4,r*.4],[ex,ey*1.0,ez-r*1.1,r*.7,r*.4,r*.4],[ex+r*1.7,ey*.93,ez-r*.6,r*.7,r*.4,r*.4]],.016,True)
        if nas:HE([nas[0],nas[1],nas[2]],[.022,.014,.014],.012,-25,-15,sub=True)
        if extra:extra(HC,HE)
        Fc=lambda P:np.where(((P>=g2.lo)&(P<=g2.lo+g2.h*(g2.n-1))).all(1),nd.map_coordinates(g2.f,((P-g2.lo)/g2.h).T,order=1,mode='nearest'),1.)
        s.g.add(Fc,c.min(0)+.02,c.max(0)-.02,kk,bone)
        for q in(1,-1):s.oc.append([*T([ex,(ey-r*.28)*q,ez]),*(R@np.array([.30,q,.03])),r*1.02*L])
        if dinti:
            x0,x1,n,l,lj=dinti;rg=np.random.default_rng(4)
            for x in np.linspace(x0,x1,n):
                y=I(x,prof[:,0],prof[:,1])
                for q in(1,-1):
                    s.D.append([*T([x,(y-dintr*1.0)*q,Lm(x)+.016]),*(R@np.array([0,.12*q,-1])),*(R@np.array([-1,0,0])),dintr*L,l*L*(.7+.6*rg.random())])
                    if lj:s.D.append([*T([x+.5*(x1-x0)/n,(y-dintr*1.9)*q,Lm(x)-.016]),*(R@np.array([0,.1*q,1])),*(R@np.array([-1,0,0])),dintr*.9*L,lj*L*(.7+.6*rg.random())])
        s.inv=inv;s.T=T;s.Lm=Lm;s.gx=gura[0][0];s.cO=(O+R@np.array([0,0,.1*L])).tolist();s.Lc=L;s.xs=xs;s.ys=ys
    def gm(s,v,hc):L=s.inv(v);return hc*(np.abs(L[:,2]-s.Lm(L[:,0]))<.0085)*(L[:,0]>s.gx)*(np.abs(L[:,1])<I(L[:,0],s.xs,s.ys)-.004)*.9
    def gt(s,mt,masti,sol=True,coada=None,pene=None,plus=None,vedere=None,**X):
        def M(v,w):
            n=len(v);hc=w.get('cap',np.zeros(n));d=dict(umbra=np.zeros(n),tint=np.zeros(n),gura=s.gm(v,hc) if s.caps!='nu' else np.zeros(n),fin=hc*.8,corn=np.zeros(n),model=np.zeros(n));d.update(masti(v,w,hc,s.inv(v)));return d
        s.gata(s.nume,mt,s.oc,M,s.D,sol,cap=getattr(s,'pc',None) or s.cO,coada=coada,u=s.u,vedere=vedere,**X)
        if pene or plus:
            z=dict(np.load(s.nume+'.npz',allow_pickle=True));z['pana']=np.zeros(len(z['v']));z['rnd']=np.zeros(len(z['v']))
            for fn in([lambda z:pufoase(z,s,**pene)] if pene else [])+(plus or []):lipeste(z,*fn(z))
            np.savez(s.nume+'.npz',**z);print(s.nume,'+',len(z['v']))
def lipeste(z,V,F,at,src):   # adauga geometrie (pene, membrane); greutatile se iau de la varful-sursa
    n0=len(z['v']);z['v']=np.r_[z['v'],V];z['f']=np.r_[z['f'],np.asarray(F)+n0]
    z['w']=np.r_[z['w'],z['w'][src] if np.ndim(src)==1 else src]
    for k in('umbra','tint','gura','fin','corn','model','pana','rnd'):z[k]=np.r_[z[k],at.get(k,np.zeros(len(V)))]
def lama(P,D,N,L,W,cu,seg=3):   # lame curbe: P baza, D directie, N normala
    n=len(P);S_=np.cross(D,N);S_/=np.linalg.norm(S_,axis=1)[:,None]+1e-9;V=[];r=[]
    for i in range(seg+1):
        t=i/seg;c=P+D*(L*t)[:,None]+N*(cu*L*(t*(1-t)*1.0-.18*t*t))[:,None];ww=W*(I(t,[0,.15,.55,.85,1],[.35,.85,1.,.62,.08]))
        V+=[c-S_*ww[:,None],c+S_*ww[:,None]]
    V=np.stack(V,1).reshape(-1,3);m=2*(seg+1);F=[]
    for i in range(seg):a=2*i;F.append([a,a+1,a+3]);F.append([a,a+3,a+2])
    F=(np.arange(n)[:,None,None]*m+np.array(F)[None]).reshape(-1,3);return V,F,m
def normale(v,f):
    n=np.zeros_like(v);q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3):np.add.at(n,f[:,i],q)
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def pufoase(z,s,n=26000,lung=None,lat=.115,exclude=None,ridic=.16,flux=None):
    v,f=z['v'],z['f'];N=normale(v,f);rg=np.random.default_rng(3);a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1);t=rg.choice(len(f),n,p=a/a.sum());i=f[t,rg.integers(0,3,n)]
    L=lung(v[i],{str(b):z['w'][i][:,j] for j,b in enumerate(z['b'])})*(.75+.5*rg.random(n));ok=L>.02;i=i[ok];L=L[ok];P=v[i];Nn=N[i]
    D=(flux(P) if flux else np.tile([-1.,0,-.18],(len(P),1)))+rg.normal(0,.10,(len(P),3));D-=Nn*(D*Nn).sum(1)[:,None];D/=np.linalg.norm(D,axis=1)[:,None]+1e-9;D=D+Nn*ridic;D/=np.linalg.norm(D,axis=1)[:,None]
    V,F,m=lama(P-Nn*.01,D,Nn,L,L*lat,.35);r=np.repeat(rg.random(len(P)),m);src=np.repeat(i,m);return V,F,dict(umbra=z['umbra'][src],tint=z['tint'][src],pana=np.ones(len(V)),rnd=r),src
def remige(s,LST):    # pene mari: lista (baza, directie, normala, lungime, latime, os, tint)
    def f(z):
        A=[np.array(x,float) for x in zip(*[(p,d,n) for p,d,n,*_ in LST])];L=np.array([q[3] for q in LST]);W=np.array([q[4] for q in LST]);D=A[1]/np.linalg.norm(A[1],axis=1)[:,None];N=A[2]-D*(A[2]*D).sum(1)[:,None];N/=np.linalg.norm(N,axis=1)[:,None]
        V,F,m=lama(A[0],D,N,L,W,.25,12);B=[str(b) for b in z['b']];w=np.zeros((len(LST),len(B)));w[np.arange(len(LST)),[B.index(q[5]) for q in LST]]=1;t=np.tile(np.repeat(np.arange(13)/12,2),len(LST));tt=np.repeat([q[6] for q in LST],m)
        return V,F,dict(pana=np.ones(len(V)),umbra=np.full(len(V),.85),tint=np.clip(tt*(np.sin(t*19)>.15)*(t>.12)+(t>.86),0,1),rnd=np.repeat(np.random.default_rng(1).random(len(LST)),m)),np.repeat(w,m,0)
    return f
def membrana(CUR,bone,nt=24,tint=0.,umbra=.6):  # foaie intre doua linii (lista de puncte A -> B), cu lasare usoara
    def f(z):
        a,b,lasa=CUR;u=np.linspace(0,1,len(a));nu=60;U=np.linspace(0,1,nu);A=np.stack([PchipInterpolator(u,np.array(a)[:,i])(U) for i in range(3)],1);ub=np.linspace(0,1,len(b));B=np.stack([PchipInterpolator(ub,np.array(b)[:,i])(U) for i in range(3)],1);V=[]
        for j in range(nt+1):t=j/nt;V.append(A*(1-t)+B*t+np.array([0,0,lasa])*(4*t*(1-t)))
        V=np.concatenate(V);F=[]
        for j in range(nt):
            for i in range(nu-1):q=j*nu+i;F+=[[q,q+1,q+nu+1],[q,q+nu+1,q+nu]]
        Bn=[str(x) for x in z['b']];w=np.zeros((len(V),len(Bn)));w[:,Bn.index(bone)]=1
        return V,F,dict(umbra=np.full(len(V),umbra),tint=np.full(len(V),tint),model=np.zeros(len(V)),fin=np.ones(len(V)),pana=np.zeros(len(V)),rnd=np.zeros(len(V))),w
    return f
