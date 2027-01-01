import numpy as np, trimesh
from scipy import ndimage as nd
from skimage import measure
P=.0005; O=np.array([-.05,1.236,-.052]); N=np.array([290,330,265]); mm=lambda v:v/.5
D={k:v for k,v in np.load('vol.npz').items()}
X=np.stack(np.meshgrid(*[np.arange(n)*P+o for n,o in zip(N,O)],indexing='ij'),-1).astype(np.float32)
def capsule(a,b,r):
    a=np.array(a);b=np.array(b);d=b-a; t=np.clip(((X-a)@d)/(d@d),0,1)[...,None]; return np.linalg.norm(X-a-t*d,axis=-1)<r
smooth=lambda V,s:nd.gaussian_filter(V.astype(np.float32),s)
ao=D['aorta'].copy()
# ramurile arcului aortic
pts=np.argwhere(ao)*P+O
def top(z): q=pts[np.abs(pts[:,2]-z)<.002]; q=q[q[:,1]>1.36]; return [q[:,0].mean(),q[:,1].max()-.006,z]
for z,r,dx,dz in [(.019,.0058,-.012,.004),(.006,.0040,.000,0),(-.007,.0046,.009,-.004)]:
    a=top(z); ao|=capsule(a,[a[0]+dx,a[1]+.032,a[2]+dz],r)
ao=smooth(ao,2.2)>.5; pu=smooth(D['pulmonary_vessels'],1.8)>.5; ve=smooth(D['vena_cava_inferior']|D['vena_cava_superior'],2)>.5
def lumen(V,t):return nd.distance_transform_edt(V)>mm(t)
la,lp,lv=lumen(ao,2.0),lumen(pu,1.7),lumen(ve,1.7)
he=D['heart']; solid=he|ao|pu|ve
# taieturi curate la capetele vaselor
Y=X[...,1]; ends=(ve&(Y>1.383))|(pu&((X[...,0]<-.031)|((X[...,0]>.057)&(X[...,2]<.01))))
near=np.zeros(N,bool); near=nd.binary_dilation(ends,iterations=2)&~ends&(ve|pu)
ao&=~ends; pu&=~ends; ve&=~ends; la&=~ends; lp&=~ends; lv&=~ends
he=he|(nd.binary_closing(he,iterations=4)&(nd.distance_transform_edt(~nd.binary_closing(he,iterations=4)|he)>0)&False); solid=he|ao|pu|ve
# exterior
cl=nd.binary_dilation(solid,iterations=5); lab,_=nd.label(~cl); out=lab==lab[0,0,0]
for c in [lab[-1,-1,0],lab[0,-1,-1],lab[-1,0,0],lab[0,0,-1],lab[-1,-1,-1]]:
    if c: out|=lab==c
out=nd.binary_dilation(out,iterations=5)&~solid
cav=~out&~solid|la|lp|lv
# valvele pulmonare/aortice raman; lumenul nu sterge peretele inimii
mat=(he|ao|pu|ve)&~((la|lp|lv)&~he)
from scipy.spatial import cKDTree
C=np.load('cor.npy'); grid=X.reshape(-1,3); tr=cKDTree(C[:,:3]); dd,ii=tr.query(grid,distance_upper_bound=.012,workers=4); bad=~np.isfinite(dd); ii[bad]=0
sd=np.where(bad,12.,(dd-C[ii,3])*1000).reshape(tuple(N)).astype(np.float32); co=sd<0
f=nd.gaussian_filter(mat.astype(np.float32),1.5)
fc=np.clip(.5-sd/1.1,0,1)
dco=np.clip(sd,0,12)
do=nd.gaussian_filter(nd.distance_transform_edt(~out).astype(np.float32)*.5,.9); dc=nd.gaussian_filter(nd.distance_transform_edt(~cav).astype(np.float32)*.5,.9)
dv={k:nd.gaussian_filter(nd.distance_transform_edt(~V).astype(np.float32)*.5,1.5) for k,V in [('ao',ao),('pu',pu),('ve',ve),('he',nd.binary_opening(he,iterations=1))]}
# grasime epicardica: in jurul coronarelor + santul dintre atrii si ventricule
rng=np.random.default_rng(3)
def noise(s,seed):
    r=np.random.default_rng(seed).standard_normal(tuple(N//4+2)); g=nd.zoom(nd.gaussian_filter(r,s/4),4,order=1)[:N[0],:N[1],:N[2]]; return (g/g.std()).astype(np.float32)
n1,n2=noise(6,1),noise(14,2)
ven=(X[...,0]*.55-(X[...,1]-1.305)*.75+(X[...,2]-.02)*.35)   # axa inimii: pozitiv spre varf
fat=np.clip(1.1-dco/3.6+.34*n1,0,1); groove=np.exp(-((ven-.002)/.0055)**2)*np.clip(.9+.45*n1+.3*n2,0,1)
fat=np.clip(np.maximum(fat*(.7+.3*np.clip(n2+1,0,1)),groove),0,1)*(dv['ao']>1.)*(dv['pu']>1)
fat=nd.gaussian_filter(fat.astype(np.float32),1.2)
shell=np.exp(-np.clip(do,0,9)/1.6)
field=f+.30*fat*shell*(out|solid)*(.75+.25*n1)*np.exp(-np.clip(dv['he']-.2,0,9)/.9)+.62*fc*np.exp(-np.clip(dv['he']-.3,0,9)/.7)
n=np.array([0,1.1,1.]);n/=np.linalg.norm(n); c=np.array([.022,1.305,.022]); c0=np.array([.022,1.303,.022])-n*.004; pl=((X-c0)@n).astype(np.float32)/P
zc=np.array([290,330,265])
def mk(name,clip):
    F=field if clip is None else np.minimum(field,.5+clip*.5)
    F=F.copy(); 
    for a in range(3):
        s=[slice(None)]*3; s[a]=0; F[tuple(s)]=0; s[a]=-1; F[tuple(s)]=0
    v,t,_,_=measure.marching_cubes(F,.5); m=trimesh.Trimesh(v,t[:,::-1],process=False)
    cc=m.split(only_watertight=False); m=trimesh.util.concatenate([q for q in cc if len(q.faces)>(16000 if name=='back' else 9000)])
    if m.volume<0: m.invert()
    q=m.vertices.T; S=lambda A,o=1:nd.map_coordinates(A.astype(np.float32),q,order=o,mode='nearest')
    edge=((q<1.2)|(q>(zc[:,None]-2.2))).any(0)|(S(near)>.25)
    d_o,d_c=S(do),S(dc); cut=edge|((np.abs(S(pl))<1.1) if clip is not None else False)
    ext=np.clip((.46-d_o/(d_o+d_c+1e-3))*7+.5,0,1); ext[cut]=0; 
    at=np.c_[ext,cut.astype(float),S(fat),np.exp(-S(dco)/.55)*(ext)]
    a2=np.c_[np.exp(-np.clip(S(dv['ao']),0,9)/.9),np.exp(-np.clip(S(dv['pu']),0,9)/.9),np.exp(-np.clip(S(dv['ve']),0,9)/.9),S(dv['he'])]
    # dreapta/stanga pentru pereti interiori
    np.savez(f'm_{name}.npz',v=(m.vertices*P+O-c)*10,f=m.faces,a=at,b=a2); print(name,len(m.vertices),len(m.faces),cut.mean().round(3))
mk('back',-pl); mk('front',pl)
