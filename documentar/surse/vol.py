import trimesh,numpy as np
from scipy import ndimage as nd
P=.0005; O=np.array([-.05,1.236,-.052]); N=np.array([290,330,265])
def occ(m):
    # paritate pe raze z pentru componente inchise
    V=np.zeros(N,bool); 
    b0=np.maximum(((m.bounds[0]-O)/P).astype(int)-1,0); b1=np.minimum(((m.bounds[1]-O)/P).astype(int)+2,N)
    if (b1<=b0).any(): return V
    xs=np.arange(b0[0],b1[0]);ys=np.arange(b0[1],b1[1]); gx,gy=np.meshgrid(xs,ys,indexing='ij')
    o=np.c_[(gx.ravel()+.4871)*P+O[0],(gy.ravel()+.5133)*P+O[1],np.full(gx.size,-1.)]
    loc,ri,_=m.ray.intersects_location(o,np.tile([0,0,1.],(len(o),1)),multiple_hits=True)
    k=np.zeros((gx.size,N[2]+1),np.int16); iz=np.clip(np.ceil((loc[:,2]-O[2])/P-.5).astype(int),0,N[2]); np.add.at(k,(ri,iz),1)
    ins=(np.cumsum(k,1)[:,:N[2]]%2).astype(bool); tot=k.sum(1)%2==1; ins[tot]=False
    V[gx.ravel(),gy.ravel()]=ins; return V
if __name__=='__main__':
    L=lambda n:trimesh.load(f'obj/{n}.obj',process=True,force='mesh')
    D={}
    for n in ['heart','aorta','pulmonary_vessels','vena_cava_inferior','vena_cava_superior','coronary_arteries']:
        V=np.zeros(N,bool)
        for c in L(n).split(only_watertight=False):
            if len(c.faces)<4: continue
            V|=occ(c)
        V=nd.binary_closing(V,iterations=1); D[n]=V; print(n,V.sum())
    np.savez_compressed('vol.npz',**D)
