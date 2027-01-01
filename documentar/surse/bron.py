# arbore bronsic crescut in volumul plamanului (space colonization), simplificat dar fara capete rupte
import numpy as np,trimesh
from scipy.spatial import cKDTree
from skimage import measure
r=np.random.default_rng(5);CAR=np.array([.002,1.366,-.016])
def tree(s):
    m=trimesh.Trimesh(np.fromfile(f'corp/plaman_{s}.v',np.float32).reshape(-1,3),np.fromfile(f'corp/plaman_{s}.f',np.uint32).reshape(-1,3),process=False)
    a=trimesh.sample.volume_mesh(m,26000);d=-trimesh.proximity.signed_distance(m,a[:2600]);a=a[:2600][np.abs(d)>.006]
    hil=np.array([.034,1.338,-.020]) if s=='l' else np.array([-.028,1.342,-.020])
    n=max(6,int(np.linalg.norm(hil-CAR)/.0022));P=[CAR+(hil-CAR)*t for t in np.linspace(0,1,n)];par=[-1]+list(range(n-1));alive=np.ones(len(a),bool);st=.0022
    for it in range(260):
        if not alive.any():break
        X=np.array(P);T=cKDTree(X[n-1:] if len(P)>n else X[-1:]);off=n-1
        D,I=T.query(a[alive]);I=I+off;u=a[alive]-X[I];u/=np.linalg.norm(u,axis=1)[:,None]+1e-9
        new=0
        for k in np.unique(I):
            v=u[I==k].sum(0)+r.standard_normal(3)*.12;L=np.linalg.norm(v)
            if L<1e-6:continue
            p=X[k]+v/L*st
            if T.query(p)[0]<st*.45:continue
            P.append(p);par.append(int(k));new+=1
        D,_=cKDTree(np.array(P)).query(a);alive&=D>.0052
        if not new:break
    P=np.array(P);par=np.array(par);ch=np.bincount(par[par>=0],minlength=len(P));w=(ch==0).astype(float)
    for i in range(len(P)-1,0,-1):w[par[i]]+=w[i]
    R=.00062*w**.37;R[:n]=np.maximum(R[:n],.0058);R=np.clip(R,.0006,.0062)
    for _ in range(3):
        Q=P.copy();i=np.arange(1,len(P));one=(ch[par[i]]==1)&(i>=n);acc=np.zeros_like(P);cnt=np.zeros(len(P));np.add.at(acc,par[i],P[i]);np.add.at(cnt,par[i],1);k=(cnt>0)&(par>=0);k[:n]=False;P[k]=.5*Q[k]+.25*Q[par[k]]+.25*(acc[k]/cnt[k,None])
    print(s,len(P),'noduri, trunchi',R[n-1]*1000,'mm');return P,par,R
def mesh(P,par,R,h=.00105):
    i=np.arange(1,len(P));t=np.linspace(0,1,4)[:,None,None];S=(P[par[i]][None]*(1-t)+P[i][None]*t).reshape(-1,3);rr=(R[par[i]][None]*(1-t[...,0])+R[i][None]*t[...,0]).reshape(-1)
    lo=S.min(0)-.009;N=((S.max(0)+.009-lo)/h).astype(int);F=np.full(N,.004,np.float32)
    for b in range(0,N[0],16):
        g=np.stack(np.meshgrid(np.arange(b,min(b+16,N[0])),np.arange(N[1]),np.arange(N[2]),indexing='ij'),-1).reshape(-1,3)*h+lo
        best=np.full(len(g),.004,np.float32)
        for a_,z in((.0005,.0011),(.0011,.0022),(.0022,.004),(.004,.01)):
            k=(rr>=a_)&(rr<z)
            if not k.any():continue
            d,j=cKDTree(S[k]).query(g,distance_upper_bound=z+.004,workers=4);ok=np.isfinite(d);best[ok]=np.minimum(best[ok],d[ok]-rr[k][j[ok]])
        F[b:b+16]=best.reshape(-1,N[1],N[2])
    v,f,_,_=measure.marching_cubes(F,0.);m=trimesh.Trimesh(v*h+lo,f,process=False);m=max(m.split(only_watertight=False),key=lambda q:len(q.faces))
    if m.volume<0:m.invert()
    trimesh.smoothing.filter_taubin(m,iterations=6);return m
for s in 'lr':
    m=mesh(*tree(s));print(len(m.faces));m.vertices.astype(np.float32).tofile(f'corp/lung_{s}.v');m.faces.astype(np.uint32).tofile(f'corp/lung_{s}.f')
