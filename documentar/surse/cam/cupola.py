# cupola.py : rama cupolei (sase geamuri trapezoidale + unul rotund), relief calculat din distanta la margini
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as dt, gaussian_filter as gf
K=1400;R=K/2/1.14;Y,X=np.mgrid[:K,:K];x=(X-K/2+.5)/R;y=(Y-K/2+.5)/R;r=np.hypot(x,y)
def pol(P):
    m=np.ones_like(x,bool);n=len(P);c=np.mean(P,0)
    for i in range(n):
        a=np.array(P[i]);b=np.array(P[(i+1)%n]);s=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);s0=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);m&=s*s0>0
    return m
gap=.085;W=r<.4
for i in range(6):
    a0=i/6*2*np.pi-np.pi/2-np.pi/6+gap;a1=a0+np.pi/3-gap*2;f=lambda a,q:(np.cos(a)*q,np.sin(a)*q);W|=pol([f(a0+.06,.52),f(a0,.98),f(a1,.98),f(a1-.06,.52)])
W=gf(W.astype(float),7)>.5
D=dt(~W)/R;B=(1.1-r);h=np.zeros_like(x)
def lip(d,w,a):t=np.clip(d/w,0,1);return a*np.sin(t*np.pi/2)
h=lip(D,.022,.020)-.012*np.clip((D-.030)/.008,0,1)+lip(np.clip(B,0,None),.05,.03)
h-=.006*(np.abs(D-.055)<.0025)
rg=np.random.default_rng(1);br=gf(rg.normal(0,1,(K,K)),(.6,9));br/=br.std();h+=br*.00022
for n,q,o,s in((36,1.045,0,.013),(6,.46,np.pi/6,.014),(6,.46,0,.014)):
    for i in range(n):
        a=i/n*2*np.pi-np.pi/2+o;d=np.hypot(x-np.cos(a)*q,y-np.sin(a)*q);h=np.maximum(h,h+.010*np.sqrt(np.clip(1-(d/s)**2,0,1)));h-=.004*((d>s)&(d<s*1.3))
h=gf(h,1.0);gy,gx=np.gradient(h*R);n=np.stack([-gx,-gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
def L(v,p):v=np.array(v,float);v/=np.linalg.norm(v);hv=v+np.array([0,0,1.]);hv/=np.linalg.norm(hv);return np.clip(n@v,0,1),np.clip(n@hv,0,1)**p
d1,s1=L((-.5,-.8,.7),40);d2,s2=L((.9,.5,.5),24);ao=np.clip(.55+gf((~W).astype(float),16)*.5,0,1)
c=(.10+.46*d1+.16*d2)[...,None]*np.array((.80,.83,.87))*ao[...,None]+s1[...,None]*.42+s2[...,None]*np.array((.25,.35,.5))*.5
blu=gf(W.astype(float),22)*.35;c+=blu[...,None]*np.array((.25,.45,.8));c*=(1+br*.018)[...,None];c=np.clip(c,0,1)**(1/1.5)
al=gf(((~W)&(r<1.1)).astype(float),.9);Image.fromarray((np.dstack([c,al])*255).astype('uint8')).resize((1000,1000),3).save('cupola_r.png');print('gata cupola')
