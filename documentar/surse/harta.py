import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as N
R='/home/user/pwa_educatie/documentar/p/'
a=np.asarray(Image.open(R+'zi.webp').convert('RGB')).astype(float)/255
b=np.asarray(Image.open(R+'relief.webp').convert('RGB').resize((4096,2048),3)).astype(float)/255
w=b[...,1]>.5;l,n=N.label(w);s=np.bincount(l.ravel());big=s>1500;big[0]=False;wat=big[l]
land=N.gaussian_filter((~wat).astype(float),1.0);land=np.clip((land-.25)/.5,0,1)
H=N.gaussian_filter(b[...,0]*(~w),1.2);gy,gx=np.gradient(H);sh=np.clip(1+(-gx-gy)*22,.55,1.5)
L=a**.62*1.12;g=L.mean(-1,keepdims=True);L=g+(L-g)*1.35;L*=sh[...,None]*np.array([1.,1.02,.94]);L=np.clip(L,0,1)
# ocean: uscatul umplut din vecinatate
k=(wat&(a[...,2]>a[...,0]+.01)).astype(float);k=N.binary_erosion(k>0,iterations=3).astype(float)
O=np.zeros_like(a);W=np.zeros(k.shape)
for sg in(3,10,30,90):
    den=N.gaussian_filter(k,sg,mode=('nearest','wrap'));f=np.stack([N.gaussian_filter(a[...,c]*k,sg,mode=('nearest','wrap')) for c in range(3)],-1)/np.maximum(den,1e-5)[...,None]
    t=np.clip(den*6,0,1)*(1-W);O+=f*t[...,None];W+=t
O+=(1-W)[...,None]*np.array([.03,.10,.24]);O=a*k[...,None]+O*(1-k[...,None])
O=np.clip(O**.55*np.array([.62,.93,1.12])+np.array([0,.03,.05]),0,1)
y0,y1=int(5/180*2048),int(175/180*2048)
def im(x):return Image.fromarray((x*255).round().astype('uint8'))
A=im(np.dstack([L,land])[y0:y1]).resize((3000,1842),3);A.save(R+'harta_uscat.webp',quality=84,method=6)
B=im(O[y0:y1]).resize((2000,1228),3);B.save(R+'harta_ocean.webp',quality=82,method=6)
c=B.resize((3000,1842)).convert('RGBA');c.alpha_composite(A);c.convert('RGB').resize((1200,958)).save('r.jpg')
