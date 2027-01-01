# strange organele pe straturi, netezeste, calculeaza normale, umbra proprie (AO) si directia fibrelor
import numpy as np,trimesh,glob,os,json,sys
from scipy.spatial import cKDTree
names={os.path.basename(f)[:-2] for f in glob.glob('corp/*.v')}
G={'schelet':['skull','mandible','teeth','sternum','pelvis','spine_*','ribs_*','clavicle_*','scapula_*','humerus_*','forearm_[lr]','hand_[lr]','femur_*','patella_*','lower_leg_*','foot_[lr]'],
'muschi':['*_muscles*','deltoid*','trapezius*','calf*','adductors*','gluteal*','quadriceps*','hamstrings*','rotator*','iliopsoas*','intercostals*'],
'plamani':['plaman_*'],'respiratie':['lung_*','trachea','diaphragm','larynx'],'digestie':['esophagus','stomach','liver','gallbladder','pancreas','small_intestine','colon','appendix','tongue','pharynx','salivary_glands'],
'creier':['brain','cerebellum','brainstem','spinal_cord','eye_l','eye_r'],'altele':['heart','kidney_*','spleen','bladder','ureter_*'],'vase':['aorta','arteries_*','carotid*','vena_cava_*','veins_*'],'piele':['skin']}
import fnmatch
def load(n): return np.fromfile(f'corp/{n}.v',np.float32).reshape(-1,3),np.fromfile(f'corp/{n}.f',np.uint32).reshape(-1,3)
os.makedirs('site/o',exist_ok=True); idx={}
def proc(n):
    v,f=load(n); m=trimesh.Trimesh(v,f,process=False); m.merge_vertices(merge_norm=True,merge_tex=True,digits_vertex=5); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices()
    if len(m.faces)<1500:
        k=2 if len(m.faces)<900 else 1
        try: m=m.subdivide_loop(iterations=k)
        except Exception as e: print('fara subdiv',n,e)
    comps=trimesh.graph.connected_components(m.edges_unique,nodes=np.arange(len(m.vertices))); ax=np.zeros((len(m.vertices),3),np.float32)
    for c in comps:
        p=m.vertices[c]-m.vertices[c].mean(0); 
        if len(c)>3: a=np.linalg.svd(p,full_matrices=False)[2][0]; ax[c]=a*(1 if a[1]>=0 else -1)
    return np.asarray(m.vertices,np.float32),np.asarray(m.faces,np.uint32),np.asarray(m.vertex_normals,np.float32),ax,len(comps)
for g,pats in G.items():
    ns=sorted({n for n in names for p in pats if fnmatch.fnmatch(n,p)}); 
    if g=='schelet': ns=[n for n in ns if 'muscles' not in n]
    V,F,Nn,A,I,parts=[],[],[],[],[],[];o=0;fo=0
    for n in ns:
        v,f,nn,ax,k=proc(n); V.append(v);F.append(f+o);Nn.append(nn);A.append(ax); parts.append([n,fo,f.size,*[round(float(x),4) for x in (*v.min(0),*v.max(0))]]); o+=len(v);fo+=f.size
    V,F,Nn,A=map(np.concatenate,(V,F,Nn,A))
    # AO: raze scurte pe emisfera
    m=trimesh.Trimesh(V,F,process=False); ao=np.zeros(len(V)); r=np.random.default_rng(1); K=20 if g!='piele' else 0
    for k in range(K):
        d=r.standard_normal((len(V),3));d/=np.linalg.norm(d,axis=1)[:,None]; d+=Nn*1.02; d/=np.linalg.norm(d,axis=1)[:,None]+1e-9
        loc,ri,_=m.ray.intersects_location(V+Nn*.0012,d,multiple_hits=False); t=np.full(len(V),9.); t[ri]=np.linalg.norm(loc-V[ri],axis=1); ao+=np.clip(t/.05,0,1)
    ao=(ao/K if K else np.ones(len(V))); pid=np.zeros(len(V),np.uint8); q=0
    for i,n in enumerate(parts): mx=F.reshape(-1)[n[1]:n[1]+n[2]]; pid[mx.min():mx.max()+1]=i
    lo,hi=V.min(0),V.max(0); P=np.round((V-lo)/(hi-lo)*65535).astype('<u2'); P=np.c_[P,np.round(ao*65535).astype('<u2')]; Q=lambda X:np.round(np.clip(X,-1,1)*127).astype('i1'); NN=np.c_[Q(Nn),pid.view('i1')]; AA=np.c_[Q(A),np.zeros(len(A),'i1')]
    open(f'site/o/{g}.bin','wb').write(P.tobytes()+NN.tobytes()+AA.tobytes()+F.astype('<u4').tobytes()); idx[g]=dict(nv=len(V),ni=F.size,lo=lo.tolist(),hi=hi.tolist(),p=parts); print(g,len(V),F.size//3,ns,flush=True)
json.dump(idx,open('site/o/index.json','w'),separators=(',',':'))
