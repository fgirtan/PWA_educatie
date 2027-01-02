import os
from PIL import Image
import numpy as np
O='../ob/out/'
def sv(n,i):i.save(O+n+'.png');open(O+n+'.json','w').write('{}');print(n,i.size)
def p(n,f,jos=1.,marg=.10):
    if not os.path.exists(f):return
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float);h,w=a.shape[:2];a=a[:int(h*jos)];h=a.shape[0];x=np.arange(w)/w;m=np.clip(np.minimum(x,1-x)/marg,0,1);m=m*m*(3-2*m);y=np.arange(h)/h;v=np.clip((1-y)/.10,0,1);v=v*v*(3-2*v)
    a[...,3]*=m[None]*v[:,None];i=Image.fromarray(a.astype('u1'));sv(n,i.crop(i.getbbox()))
for n in('everest','vulcan','batran','mauna','olimp'):p('munte_'+n,f'out/m_{n}_vara.png',1,.14)
for z in('vara','iarna'):
    f=f'out/m_apa_{z}.png'
    if os.path.exists(f) and Image.open(f).width>=2000:sv('apa_'+z,Image.open(f).resize((2000,860),3))
i=Image.open('out/roci.png');sv('roci',i);sv('manta',Image.open('out/manta.png').convert('RGB'))
