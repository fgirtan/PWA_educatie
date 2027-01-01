import numpy as np,json; from PIL import Image
for n in ['back','front']:
    d=np.load(f'lo_{n}.npz'); v,nn,uv,i=d['v'],d['n'],d['uv'],d['i']; b=float(np.abs(v).max()); 
    a=np.round(v/b*32767).astype('<i2'); a=np.c_[a,np.zeros(len(a),'<i2')].astype('<i2'); q=np.round(nn*127).astype('i1'); q=np.c_[q,np.zeros(len(q),'i1')].astype('i1')
    open(f'site/h/{n}.bin','wb').write(np.array([len(v),len(i)],'<u4').tobytes()+np.array([b],'<f4').tobytes()+a.tobytes()+q.tobytes()+uv.astype('<u2').tobytes()+i.astype('<u4').tobytes())
    Image.open(f'bk_{n}_col.png').convert('RGB').save(f'site/h/{n}-c.webp',quality=86,method=5); Image.open(f'bk_{n}_nor.png').convert('RGB').save(f'site/h/{n}-n.webp',quality=90,method=5)
    ao=Image.open(f'bk_{n}_ao.png').convert('L'); ro=Image.open(f'bk_{n}_rou.png').convert('L'); Image.merge('RGB',(ao,ro,Image.new('L',ao.size))).save(f'site/h/{n}-r.webp',quality=86,method=5); print(n,len(v),len(i)//3,b)
