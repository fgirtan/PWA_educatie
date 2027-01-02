# drum.py : fasie de sosea (1600 px lat) din placile randate g_asfalt / g_balast, vazuta oblic
import numpy as np
from PIL import Image,ImageFilter
rg=np.random.default_rng(5);W=1600
def rd(f):return np.asarray(Image.open(f).convert('RGB')).astype(float)/255
def placa(a,lat,hpx,sq):   # lat = latimea unei placi in px (divizor al lui W), sq = turtirea
    i=Image.fromarray((a*255).astype('u1')).resize((lat,max(1,int(lat*sq))),Image.LANCZOS);b=np.asarray(i)/255;n=-(-hpx//b.shape[0]);return np.tile(b,(n,W//lat,1))[:hpx]
def zg(h,per,amp=1,s=0):   # zgomot neted care se repeta pe orizontala
    r=np.random.default_rng(s);o=np.zeros((h,W))
    for k in range(4):
        px=per>>k
        if px<2:break
        nx=W//px;ny=h//px+3;q=r.normal(0,1,(ny,nx));q=np.c_[q[:,-2:],q,q[:,:2]];im=np.asarray(Image.fromarray(q.astype('f4')).resize(((nx+4)*px,ny*px),Image.BICUBIC));o+=im[px:px+h,2*px:2*px+W]*.55**k
    return o*amp
A=rd('out/g_asfalt.png');B=rd('out/g_balast.png')
H=300;V=34;sq=.42   # V = acostamentul
ga=placa(A,400,H,sq);gb=placa(B,160,H,sq)
y=np.arange(H)[:,None];n=zg(H,100,1,3);n2=zg(H,400,1,7)
mg=ga.mean();asf=np.clip((mg+np.clip(ga-mg,-.06,.10)*.55)*1.75,0,1)*np.array((1,.99,.97));asf=asf*(1+.018*n[...,None]+.018*n2[...,None])
# urmele rotilor, mai netede si mai inchise
for c in(.24,.40,.62,.80):asf*=(1-.10*np.exp(-((y-V-(H-2*V)*c)/16)**2))[...,None]
# crapaturi reparate cu smoala
im=np.zeros((H,W))
for s in range(1):
    x=rg.integers(100,W-250);yy=rg.integers(V+30,H-V-30)
    for i in range(160):
        im[int(yy)%H:int(yy)%H+3,(x+i)%W]=1;yy+=rg.normal(0,1.1);yy=np.clip(yy,V+14,H-V-14)
im=np.asarray(Image.fromarray((im*255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)))/255;asf*=(1-.3*im)[...,None]
def vop(a,y0,y1,x0=None,x1=None):   # vopsea alba usor tocita
    m=((y>=y0)&(y<y1)).astype(float)*np.ones((1,W))
    if x0 is not None:xx=np.arange(W)[None]%200;m=m*((xx>=x0)&(xx<x1))
    m=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(.7)))/255;g=ga.mean(2);uz=np.clip(1.12-.25*np.clip(n,0,2)-(g-g.mean())*-1.2,.6,1);m=m*uz
    return a*(1-m[...,None])+np.array((.80,.79,.75))*(1+.25*(g-g.mean()))[...,None]*m[...,None]
def fa(linii):
    a=asf.copy()
    if linii:a=vop(a,V+11,V+15);a=vop(a,H-V-19,H-V-13);a=vop(a,H//2-5,H//2+1,20,110)
    pr=np.clip(gb*1.25*np.array((1.06,1.0,.90)),0,1)
    e=zg(H,50,3.5,9);d=np.minimum(y-V-e*.5,H-V-y-e*.6);k=np.clip(d/3+.5,0,1)[...,None];um=np.clip(1-np.abs(d+3)/9,0,1)[...,None];o=(a*k+pr*(1-k))*(1-.28*um*(1-k))
    e2=zg(H,32,7,11);al=np.clip(np.minimum(y-9-e2,H-9-y-e2)/6,0,1);o*= (1-.12*(1-y/H))[...,None]
    return np.dstack([np.clip(o,0,1),al])
for nm,l in(('s_drum',1),('s_drum0',0)):i=Image.fromarray((fa(l)*255).astype('u1'),'RGBA');i.save(f'out/{nm}.png');i.save(f'gata/{nm}.webp',quality=86,method=5,alpha_quality=88)
