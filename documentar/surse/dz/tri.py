import numpy as np,sys,time;from dn import *
h=float(sys.argv[1]) if len(sys.argv)>1 else .02;g=G([-3.6,-1.05,-.02],[3.1,1.05,2.75],h);T0=time.time()
def C(Q,k,b,lr=False,**q):
    for s in ([1,-1] if lr else [1]):
        R=np.array(Q,float);R[:,1]*=s;F,a,c=chain(R,**q);g.add(F,a,c,k,b+('L' if s>0 else 'R') if lr else b)
def E(c,r,k,b,R=None,lr=True,sub=False):
    for s in ([1,-1] if lr else [1]):
        c2=np.array(c,float)*[1,s,1];R2=R
        if R is not None and s<0:M=np.diag([1,-1,1]);R2=M@R@M
        F,a,d=ell(c2,r,R2);g.add(F,a,d,k,b+('L' if s>0 else 'R') if lr else b,sub)
# trunchi si coada: x,y,z, latime,sus,jos
C([[-3.45,0,.95,.02,.02,.02],[-3.0,0,1.02,.06,.07,.06],[-2.4,0,1.2,.12,.14,.13],[-1.85,0,1.42,.20,.24,.25],[-1.4,0,1.55,.33,.36,.44],[-1.0,0,1.58,.50,.50,.66],[-.5,0,1.5,.64,.60,.80],[0,0,1.44,.69,.62,.80],[.5,0,1.38,.62,.60,.72],[.95,0,1.34,.50,.52,.60],[1.3,0,1.36,.38,.42,.46],[1.65,0,1.42,.30,.33,.36],[1.95,0,1.45,.25,.26,.28]],.05,'tr',e=2.25)
# muschii gatului spre guler, spata, sold, caudofemoral
C([[1.0,.18,1.62,.18,.2,.2],[1.35,.22,1.66,.17,.2,.2],[1.7,.2,1.68,.14,.16,.16]],.10,'tr',True)
E([.62,.50,1.50],[.46,.16,.24],.14,'tr',rot('y',28));E([1.02,.40,1.16],[.30,.20,.30],.14,'tr')
E([-1.02,.36,1.62],[.50,.20,.40],.14,'tr',rot('y',-8));E([-1.8,.13,1.40],[1.1,.15,.19],.18,'tr',rot('y',-16))
# membrul posterior (femur 1.03, tibie .72)
def leg(b,s,hip,kn,an,ft):
    JT[b]=[hip,kn,an]
    hip,kn,an,ft=map(np.array,(hip,kn,an,ft));m=lambda a,c,t:a+(c-a)*t
    L=[[*hip,.24,.36,.34],[*m(hip,kn,.45),.21,.30,.29],[*m(hip,kn,.85),.165,.20,.21],[*kn,.15,.17,.18]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.10,b+'th',up=(1,0,0))
    L=[[*kn,.145,.16,.18],[*m(kn,an,.3),.14,.15,.20],[*m(kn,an,.75),.105,.11,.12],[*an,.105,.11,.12]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.06,b+'sh',up=(1,0,0))
    L=[[*an,.11,.12,.12],[*m(an,ft,.55),.13,.14,.13],[*ft,.155,.19,.16]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.05,b+'ft',up=(1,0,0))
    for a,l in((-34,.17),(-11,.22),(13,.215),(36,.16)):
        d=np.array([np.cos(np.radians(a)),np.sin(np.radians(a))*s*-1,0]);o=np.array([ft[0]+.03,ft[1]*s,.085]);p=o+d*l
        F,lo,hi=chain([[*o,.06,.075,.08],[*p,.052,.06,.07]]);g.add(F,lo,hi,.028,b+'ft')
        q=p+d*.03;UNG.append((q+[0,0,-.018],d,.055,b))
UNG=[];JT={}
leg('hl',1,[-1.02,.36,1.62],[-.66,.46,.95],[-1.0,.44,.36],[-.90,.44,.13])
leg('hr',-1,[-1.02,.36,1.62],[-.76,.46,.94],[-1.22,.44,.40],[-1.16,.44,.13])
def arm(b,s,sh,el,wr,ma):
    JT[b]=[sh,el,wr]
    sh,el,wr,ma=map(np.array,(sh,el,wr,ma));m=lambda a,c,t:a+(c-a)*t
    L=[[*sh,.17,.24,.25],[*m(sh,el,.5),.15,.19,.21],[*el,.125,.135,.17]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.09,b+'th',up=(1,0,0))
    L=[[*el,.12,.13,.16],[*m(el,wr,.35),.12,.13,.145],[*wr,.095,.10,.10]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.055,b+'sh',up=(1,0,0))
    L=[[*wr,.10,.105,.10],[*ma,.135,.15,.14]]
    C([[x,y*s,z,*r] for x,y,z,*r in L],.045,b+'ft',up=(1,0,0))
    for a,l in((-62,.125),(-30,.17),(4,.18),(38,.15),(70,.11)):     # palma intoarsa usor in afara
        a-=14;d=np.array([np.cos(np.radians(a)),-np.sin(np.radians(a))*s,0]);o=np.array([ma[0]+.02,ma[1]*s,.07]);p=o+d*l
        F,lo,hi=chain([[*o,.05,.06,.07],[*p,.043,.05,.058]]);g.add(F,lo,hi,.025,b+'ft')
        if a<40:UNG.append((p+d*.025+[0,0,-.016],d,.042,b))
arm('fl',1,[1.0,.44,1.18],[.76,.56,.72],[.93,.50,.27],[.97,.50,.11])
arm('fr',-1,[1.0,.44,1.18],[.66,.56,.73],[.66,.50,.28],[.66,.50,.11])
# capul
K=np.load('cap_tri.npz');c=np.array([-.05,0,-.22]);R=rot('y',24);O=np.array([1.62,0,1.52])
bx=np.array([[x,y,z] for x in(-1,1.4) for y in(-.85,.85) for z in(-.65,1.05)]);bx=(bx-c)@R.T+O
inv=lambda P:(P-O)@R+c
# carne la cap: obraz, muschiul falcii, nara carnoasa, gusa
def EH(p,r,k,ry=0,lr=True):
    for s in([1,-1] if lr else [1]):
        F0,lo,hi=ell(np.array(p)*[1,s,1],r,rot('y',ry));F=lambda P,F0=F0:F0(inv(P));cc=(np.array(p)*[1,s,1]-c)@R.T+O;m=max(r);g.add(F,cc-m,cc+m,k,'cap')
Fh=grid_sdf(K['hd'],K['lo'],float(K['h']));Fj=grid_sdf(K['jw'],K['lo'],float(K['h']))
g2=G(bx.min(0)-.05,bx.max(0)+.05,min(h,.0125));og=g;g=g2
g.add(lambda P:Fh(inv(P)),bx.min(0),bx.max(0),.004,'cap');g.add(lambda P:Fj(inv(P)),bx.min(0),bx.max(0),.02,'cap')
EH([.52,.135,-.20],[.36,.075,.15],.06,4);EH([.20,.27,-.24],[.14,.07,.16],.06);EH([.14,.24,-.34],[.17,.09,.15],.05);EH([.74,.0,.15],[.22,.115,.18],.04,0,False);EH([.48,0,-.34],[.42,.13,.09],.06,-4,False)
EH([.80,0,-.21],[.24,.10,.075],.05,0,False);EH([.10,0,-.36],[.34,.24,.20],.08,0,False)
for s in(1,-1):
    for q in([[.13,.262,.215],[.205,.285,.232],[.28,.262,.205]],[[.13,.262,.120],[.205,.28,.105],[.28,.262,.125]]):
        F0,lo,hi=chain(np.array([[a,b*s,c_,.022,.018,.018] for a,b,c_ in q]));cc=(np.array([.205,.27*s,.165])-c)@R.T+O;g.add(lambda P,F0=F0:F0(inv(P)),cc-.14,cc+.14,.02,'cap')
EH([1.0,0,-.10],[.24,.085,.14],.03,0,False);EH([.36,.215,-.30],[.22,.09,.15],.08)
# nara
for s in(1,-1):
    F0,lo,hi=ell([.845,.088*s,.10],[.05,.035,.03],rot('y',-30));g.add(lambda P,F0=F0:F0(inv(P)),(np.array([.845,.09*s,.10])-c)@R.T+O-.06,(np.array([.845,.09*s,.10])-c)@R.T+O+.06,.02,'cap',True)
Hg=g;g=og
Fc=lambda P:np.where(((P>=Hg.lo)&(P<=Hg.lo+Hg.h*(Hg.n-1))).all(1),nd.map_coordinates(Hg.f,((P-Hg.lo)/Hg.h).T,order=1,mode='nearest'),1.)
C([[1.2,0,1.42,.36,.40,.44],[1.55,0,1.50,.34,.36,.36],[1.85,0,1.40,.22,.22,.24]],.12,'tr')
g.add(Fc,bx.min(0),bx.max(0),.05,'cap')
z=(g.lo[2]+g.h*np.arange(g.n[2]))[None,None,:];g.f=np.maximum(g.f,.012-z).astype('f4')
v,f=meshd(g,.6);print(len(v),round(time.time()-T0),'s')
ochi=[((np.array([.215,.262*s,.165])-c)@R.T+O).tolist() for s in(1,-1)]
loc=inv(v) # coordonate de craniu, pentru coarne/cioc
# ponderi de oase
W={}
for F,b in g.pr:
    d=F(v);W[b]=np.minimum(W.get(b,9.),d)
N=sorted(W);D=np.stack([W[b] for b in N],1);w=(lambda q:(lambda A,B,s:A*s+B*(1-s))(q(.10),q(.035),np.clip(2.2*q(.10)[:,[i for i,n in enumerate(N) if n[:2] in('tr','ca')]].sum(1,keepdims=True),0,1)))(lambda k:(lambda e:e/e.sum(1,keepdims=True))(np.exp(-np.maximum(D-D.min(1,keepdims=True),0)/k)))
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x,y,z=loc.T;hc=w[:,N.index('cap')]
# corn: deasupra orbitei, in afara gulerului; cioc: fata; corn nazal
ax=np.array([.35,.9]);t=(x-.05)*.0
corn=sm(z,.40+.0*x,.50)*sm(x,-.35,-.22)*(np.abs(y)>.12);nas=sm(z,.335,.40)*sm(x,.72,.78)*(x<1.1);cioc=np.maximum(sm(x+.25*(z+.1),.99,1.05),0)
corn=np.clip(np.maximum(np.maximum(corn,nas),cioc),0,1)*hc
ghi=sm(-np.hypot(x+.02,0),.18,.5)*hc*sm(z,-.6,-.2)
umb=sm(v[:,2]-.25*np.abs(0),.55,1.55);umb=np.maximum(umb,hc*sm(z,-.35,.05))
mat=dict(col=dict(burta=[.30,.215,.13],spate=[.16,.115,.072],pata=[.055,.042,.030],model=[.20,.085,.04],tint=[.09,.05,.035],corn1=[.20,.15,.095],corn2=[.075,.055,.04],gura=[.25,.06,.05]),solz=[21,70],rel=[.0036,.002,.010,.028],pete=1.6,kpete=.5,iris=[.30,.13,.03],rug=.52,khdr=.9,soare=4.6,exp=.1,cute=3.2,hdr='/home/user/pwa_educatie/documentar/l/sky.hdr')
import json
oc=[[*(((np.array([.205,.240*q,.165])-c)@R.T+O)),*(R@np.array([.25,q,.05])),.050] for q in(1,-1)]
np.savez('tri.npz',v=v,f=f,w=w.astype('f4'),b=N,ochi=oc,ung=np.array([[*(a-d*.035),*d,r*.95,r*1.55,.10] for a,d,r,_ in UNG]),ub=[u[3]+'ft' for u in UNG],corn=corn,gura=np.zeros(len(v)),tint=np.zeros(len(v)),umbra=umb,model=ghi*.8,fin=hc*.5,mat=json.dumps(mat),J=json.dumps(dict(JT,cap=[1.5,0,1.5],coada=[-1.45,0,1.5])))
