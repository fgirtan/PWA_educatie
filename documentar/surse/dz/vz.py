import numpy as np,sys;from dn import *
d=np.load('cap_tri.npz');V=np.minimum(d['hd'],d['jw']);v,t,_,_=marching_cubes(V,0);np.savez('t.npz',v=v*d['h']+d['lo'],f=t[:,::-1]);print(len(v))
