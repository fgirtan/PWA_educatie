# neb.py : ramasite de supernova (filamente) si nebuloasa planetara, calculate ca invelisuri 3D de gaz proiectate pe cer
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
N=900
def n3(rng,f,P,o=5,pers=.55):
    s=0;a=1;t=0
    for k in range(o):
        g=rng.normal(0,1,(24,24,24));s=s+a*mc(g,[(p*f*2**k)%24 for p in P],order=1,mode='grid-wrap');t+=a*a;a*=pers
    return s/np.sqrt(t)
Y,X=np.mgrid[-1.15:1.15:N*1j,-1.15:1.15:N*1j]
def strat(rng,R,rug,cols,filam,gros,prag,sx=1,sy=1):
    # un invelis sferic deformat: fata apropiata + fata departata
    out=np.zeros((N,N,3));x,y=X/sx,Y/sy
    for sg in(-1,1):
        rr=np.hypot(x,y);z=np.sqrt(np.clip(R*R-rr*rr,0,None))*sg;P=(x*2+30,y*2+30,z*2+30);d=n3(rng,1.1,P,4)*rug;r2=rr/(R*(1+d));edge=np.clip((1.0-r2)/.06,0,1);lim=1/np.sqrt(np.clip(1-r2**2,.03,1))
        w=[n3(rng,.9,P,3)*.5 for _ in range(3)];Q=tuple(p*filam+q*1.6 for p,q in zip(P,w));v=n3(rng,1,Q,5,.6);fi=np.exp(-np.abs(v)/gros);fi=np.clip(fi-prag,0,1)/(1-prag);c=np.clip(.5+.35*n3(rng,.8,P,3),0,1)[...,None];col=cols[0]*(1-c)+cols[1]*c;out+=(fi**1.3*edge*lim**.75)[...,None]*col
    return out
def scrie(c,nume,k=1.0):
    c=np.clip(c,0,None);c=c/np.percentile(c.max(-1)[c.max(-1)>1e-3],99.2)*k;c=c+.55*np.stack([gf(c[...,i],22) for i in range(3)],-1)+.35*np.stack([gf(c[...,i],5) for i in range(3)],-1);c=1-np.exp(-1.7*c);r=np.hypot(X,Y);c*=np.clip((1.14-r)/.12,0,1)[...,None];a=c.max(-1);o=c/np.maximum(a,1e-4)[...,None];Image.fromarray((np.dstack([o,np.clip(a*1.1,0,1)])*255).astype('uint8')).save(nume+'.png');print('gata',nume)
C=lambda *v:np.array(v,float)
r=np.random.default_rng(12)
a=strat(r,.96,.10,(C(1,.25,.12),C(1,.55,.22)),2.6,.10,.35)+.8*strat(r,.86,.14,(C(.18,.75,.80),C(.25,.45,1)),2.0,.13,.30)+.9*strat(r,.70,.16,(C(1,.38,.2),C(.95,.75,.45)),3.2,.10,.30)
g=np.exp(-(np.hypot(X*1.1,Y)/.55)**2)*(.6+.4*np.clip(n3(r,2.2,(X*2+30,Y*2+30,X*0+30),5),-1,1));a+=g[...,None]*C(.25,.42,.95)*.9
scrie(a,'neb_sn')
r=np.random.default_rng(5);R=np.hypot(X/1.0,Y/.9)
b=strat(r,.92,.07,(C(1,.30,.12),C(.95,.45,.25)),1.6,.22,.15)+.9*strat(r,.66,.05,(C(.2,.85,.65),C(.25,.95,.85)),1.2,.35,.05)+np.exp(-((R-.52)/.13)**2)[...,None]*C(.15,.75,.72)*1.3*(.8+.2*n3(r,3,(X*2+30,Y*2+30,X*0+9),5))[...,None]+np.exp(-(R/.40)**2)[...,None]*C(.15,.42,.95)*.9
a_=np.arctan2(Y,X);raze=np.clip(np.sin(a_*23+2*np.sin(a_*7))*.5+.5,0,1)**4*np.exp(-((R-.62)/.16)**2);b+=raze[...,None]*C(1,.5,.25)*.7
scrie(b,'neb_pl',.9)
