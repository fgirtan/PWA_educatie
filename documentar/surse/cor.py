# reconstruieste arterele coronare continue: puncte pe ax -> arbore minim -> tuburi netede pe suprafata inimii
import numpy as np, trimesh, networkx as nx
from scipy.spatial import cKDTree
m=trimesh.load('obj/coronary_arteries.obj',process=True,force='mesh')
p=m.vertices; 
# ax: medii locale
for _ in range(3): t=cKDTree(p); p=np.array([p[i].mean(0) for i in t.query_ball_point(p,.0016)])
# esantionare rara
keep=[];t=None
for q in p:
    if not keep or np.min(np.linalg.norm(np.array(keep)-q,axis=1))>.0018: keep.append(q)
k=np.array(keep); t=cKDTree(k); G=nx.Graph()
for i,j in t.query_pairs(.011): d=np.linalg.norm(k[i]-k[j]); G.add_edge(i,j,w=d**2.2)
T=nx.minimum_spanning_tree(G,weight='w')
comps=sorted(nx.connected_components(T),key=len,reverse=True); print(len(k),[len(c) for c in comps][:8])
T=T.subgraph(set().union(*[c for c in comps if len(c)>=8])).copy()
# taie rebegii foarte scurti
for _ in range(1):
    for n in [n for n in T if T.degree(n)==1]:
        nb=next(iter(T[n])) if T[n] else None
        if nb is not None and T.degree(nb)>2: T.remove_node(n)
# raza dupa cat din arbore atarna dincolo
R={}
for c in nx.connected_components(T):
    S=T.subgraph(c); root=max(c,key=lambda n:k[n,1]); par=dict((b,a) for a,b in nx.bfs_edges(S,root)); order=[root]+[b for a,b in nx.bfs_edges(S,root)]; w={n:1 for n in c}
    for n in order[::-1]:
        if n in par: w[par[n]]+=w[n]
    for n in c: R[n]=.00058+.00085*min(1,(w[n]/70)**.45)
pos={n:k[n].copy() for n in T}
for _ in range(3): pos={n:(.4*pos[n]+.6*np.mean([pos[b] for b in T[n]],0) if T.degree(n)==2 else pos[n]) for n in T}
out=[]
for a,b in T.edges:
    L=np.linalg.norm(pos[a]-pos[b]); n=max(2,int(L/.00025))
    for s in np.linspace(0,1,n): out.append([*(pos[a]*(1-s)+pos[b]*s),R[a]*(1-s)+R[b]*s])
np.save('cor.npy',np.array(out)); print(len(out))
