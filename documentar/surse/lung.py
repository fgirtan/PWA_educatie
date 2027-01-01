# suprafata plamanilor: volumul din jurul arborelui bronsic, marginit de coaste, inima si diafragma
import numpy as np,trimesh
from scipy import ndimage as nd
from skimage import measure
P=.002;L=lambda n:(np.fromfile(f'corp/{n}.v',np.float32).reshape(-1,3),np.fromfile(f'corp/{n}.f',np.uint32).reshape(-1,3))
allv=np.concatenate([L(n)[0] for n in('ribs_l','ribs_r','lung_l','lung_r','diaphragm')]);lo=allv.min(0)-.03;N=((allv.max(0)+.03-lo)/P).astype(int)
def vox(n,den=900000):
    v,f=L(n);p,_=trimesh.sample.sample_surface(trimesh.Trimesh(v,f,process=False),den,seed=1);V=np.zeros(N,bool);i=((p-lo)/P).astype(int);i=i[((i>=0)&(i<N)).all(1)];V[tuple(i.T)]=1;return V
def dil(V,r):return nd.distance_transform_edt(~V)*P<r
def ero(V,r):return nd.distance_transform_edt(V)*P>r
dia=nd.binary_closing(vox('diaphragm'),iterations=3);top=np.where(dia.any(1),N[1]-1-np.argmax(dia[:,::-1,:],1),-1) # cel mai de sus voxel al diafragmei
hv=nd.binary_fill_holes(nd.binary_closing(vox('heart'),iterations=3));med=dil(hv,.006)
for n in('spine_thoracic','aorta','esophagus'):med|=dil(vox(n,200000),.004)
ribs=vox('ribs_l')|vox('ribs_r')|vox('sternum',200000)
Y=np.arange(N[1])[None,:,None]
for s in'lr':
    v0,f0=L('lung_'+s);m0=trimesh.Trimesh(v0,f0,process=False);m0.merge_vertices(merge_norm=True,merge_tex=True,digits_vertex=5);keep=[]
    for c in m0.split(only_watertight=False):
        if len(c.faces)>=60:keep.append(c)
    print(s,'bucati',len(m0.split(only_watertight=False)),sorted([len(c.faces) for c in m0.split(only_watertight=False)])[-12:],'pastrate',len(keep))
    K=trimesh.util.concatenate(keep);K.vertices.astype(np.float32).tofile(f'corp/lung_{s}.v2');K.faces.astype(np.uint32).tofile(f'corp/lung_{s}.f2')
    from scipy.spatial import Delaunay
    pt=K.vertices;dl=Delaunay(pt[trimesh.convex.convex_hull(pt).nearest.on_surface(pt)[1]<.02] if len(pt)>200 else pt);g=np.stack(np.meshgrid(*[np.arange(a)*P+b for a,b in zip(N,lo)],indexing='ij'),-1).reshape(-1,3);V=(dl.find_simplex(g)>=0).reshape(tuple(N));V=dil(V,.007)
    V&=(g[:,0].reshape(tuple(N))>.006) if s=='l' else (g[:,0].reshape(tuple(N))<-.006)
    V&=~med&~dil(ribs,.004);V&=~((top[:,None,:]>=0)&(Y<=top[:,None,:]+1))
    V=nd.binary_opening(V,iterations=6);lab,k=nd.label(V);V=lab==1+np.argmax(nd.sum(V,lab,range(1,k+1)));V=nd.binary_fill_holes(V)
    # santul dintre lobi
    x,y,z=np.meshgrid(*[np.arange(a)*P+b for a,b in zip(N,lo)],indexing='ij');q=np.argwhere(V)*P+lo;c=q.mean(0);h=np.ptp(q[:,1]);d=(y-(c[1]+.02))+.95*(z-c[2])
    F=nd.gaussian_filter(V.astype(np.float32),3.0);dep=nd.distance_transform_edt(V)*P;F-=.42*np.exp(-(d/.0022)**2)*np.clip(1-dep/.012,0,1)
    if s=='r':d2=(y-(c[1]+.045));F-=.42*np.exp(-(d2/.0022)**2)*np.clip(1-dep/.012,0,1)*(d>0)
    F=nd.gaussian_filter(F,.8);v,f,_,_=measure.marching_cubes(F,.5);m=trimesh.Trimesh(v*P+lo,f[:,::-1],process=False);m=max(m.split(only_watertight=False),key=lambda a:len(a.faces))
    if m.volume<0:m.invert()
    trimesh.smoothing.filter_taubin(m,iterations=12);print(s,len(m.faces),m.bounds.round(3).tolist(),m.volume*1000,'litri')
    m.vertices.astype(np.float32).tofile(f'corp/plaman_{s}.v');m.faces.astype(np.uint32).tofile(f'corp/plaman_{s}.f')
