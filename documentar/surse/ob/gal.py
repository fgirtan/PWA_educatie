import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as MC
# --- marginea Pamantului
p='out/orizont.png';im=np.array(Image.open(p).convert('RGBA')).astype(float);H,W=im.shape[:2];s=W/1900
cy,R,cx=1852*s,1786*s,950*s
Y,X=np.mgrid[0:int(260*s),0:W].astype(float)
y0=cy-np.sqrt(np.maximum(1,R*R-(X-cx)**2));src=101*s;b=230*s
m=(abs(X-cx)<352*s)
ys=np.where(Y>=y0,src+1+(Y-y0)/(b-y0)*(b-src-1),0)
new=np.stack([MC(im[...,k],[np.clip(ys,0,H-1),X],order=1) for k in range(4)],-1)
# stralucirea: profil radial masurat in dreapta
xs=np.arange(1380,1700)*s;prof=np.zeros((int(110*s),4))
for d in range(len(prof)):
    x=cx+(xs-cx)*(R+d)/R;y=cy-np.sqrt(np.maximum(0,(R+d)**2-(x-cx)**2));ok=(y>0)&(x<W-1);prof[d]=[MC(im[...,k],[y[ok],x[ok]],order=1).mean() if ok.any() else 0 for k in range(4)]
d=np.hypot(X-cx,Y-cy)-R;q=np.clip(d,0,len(prof)-1.01);i=q.astype(int);f=(q-i)[...,None];gl=prof[i]*(1-f)+prof[i+1]*f;gl[d>len(prof)-2]=0
w=(Y<b)&m;o=im[:Y.shape[0]].copy();t=np.clip(d+.5,0,1)[...,None];mix=new*(1-t)+gl*t;o[w]=mix[w];im[:Y.shape[0]]=o
Image.fromarray(im.clip(0,255).astype('uint8')).save(p)
# --- galaxie spirala barata (Calea Lactee vazuta de sus)
N=1800;rg=np.random.default_rng(5);y,x=(np.mgrid[0:N,0:N]-N/2+.5)/(N/2);r=np.hypot(x,y);th=np.arctan2(y,x)
def fb(sc,o=6,seed=0):
    g=np.random.default_rng(seed);a=np.zeros((N,N));A=1
    for k in range(o):
        n=max(4,int(sc*2**k));z=g.random((n+3,n+3));a+=A*MC(z,[np.linspace(1,n,N)[:,None]*np.ones((1,N)),np.linspace(1,n,N)[None]*np.ones((N,1))],order=3,mode='nearest');A*=.55
    a-=a.min();return a/a.max()
n1,n2,n3=fb(7,7,1),fb(14,6,2),fb(40,5,3)
warp=(n1-.5)*.9;pit=np.tan(np.radians(13.5));ph=np.log(np.maximum(r,.02)/.20)/pit
def arm(off,wd,am):return am*np.exp(-((np.angle(np.exp(1j*(th*1+warp-ph-off))))/wd)**2)
fade=np.clip((r-.17)/.08,0,1)*np.exp(-np.maximum(0,r-.3)*2.0)*np.clip((1.0-r)/.25,0,1)
ar=arm(0,.42,1)+arm(np.pi,.42,1)+arm(np.pi/2,.36,.62)+arm(-np.pi/2,.36,.62)
du=arm(-.34,.17,1)+arm(np.pi-.34,.17,1)+arm(np.pi/2-.3,.14,.6)+arm(-np.pi/2-.3,.14,.6)
blue=ar*fade*(.30+1.15*np.clip(n2*1.7-.35,0,1.4))
disc=np.exp(-r/.24)*np.clip((1.0-r)/.3,0,1)
a=.52;xb=x*np.cos(a)+y*np.sin(a);yb=-x*np.sin(a)+y*np.cos(a)
bar=np.exp(-((np.abs(xb)/.20)**2.6+(np.abs(yb)/.062)**2)**.75);core=np.exp(-(np.hypot(xb/1.25,yb)/.062)**1.25)*2.2
L=np.zeros((N,N,3))
L+=blue[...,None]*[.42,.62,1.05]*1.15
L+=(disc*(.55+.6*n1))[...,None]*[1.0,.80,.58]*.62
L+=bar[...,None]*[1.05,.80,.50]*.85;L+=core[...,None]*[1.15,.98,.74]
dust=np.clip(du*np.clip(n3*1.8-.35,0,1.2)*np.clip((r-.10)/.1,0,1)*1.5+np.clip(n2*n3*3-1.15,0,1)*.7*np.clip((r-.14)/.1,0,1)*np.clip(ar,.2,1),0,1.8)
L*=np.exp(-dust[...,None]*[.8,1.05,1.3])
# noduri roz H II, roiuri albastre, stele
P=(ar*fade*np.clip(n2*2-.6,0,1)).ravel();P/=P.sum()
def put(n,sg,c,lo,hi):
    global L
    z=np.zeros(N*N);i=rg.choice(N*N,n,p=P);np.add.at(z,i,rg.uniform(lo,hi,n)**2);L+=G(z.reshape(N,N),sg)[...,None]*c*sg*sg*6.28
put(420,2.6,np.array([1.0,.34,.48]),.35,1.0);put(900,1.5,np.array([.6,.8,1.2]),.3,1.0);put(9000,.75,np.array([.85,.92,1.1]),.2,.8)
z=np.zeros(N*N);q=(disc*.7+ar*fade).ravel();i=rg.choice(N*N,26000,p=q/q.sum());np.add.at(z,i,rg.uniform(.1,.6,26000)**2);L+=G(z.reshape(N,N),.7)[...,None]*[1,.9,.8]*3
L=L+.25*np.stack([G(L[...,k],22) for k in range(3)],-1)
c=1-np.exp(-L*1.55);al=np.clip(c.max(-1)*1.35,0,1)*np.clip((1-r)/.12,0,1);rgb=np.clip(c/np.maximum(al,.02)[...,None],0,1)**(1/1.12)
Image.fromarray((np.dstack([rgb,al])*255).astype('uint8')).resize((900,900),Image.LANCZOS).save('out/galaxie.png');open('out/galaxie.json','w').write('{"w":900,"h":900,"ox":450,"oy":450,"k":450}')
v=Image.new('RGB',(1900,900),(6,8,20));g=Image.open('out/galaxie.png');v.paste(g,(0,0),g);o=Image.open(p).resize((980,372));v.paste(o,(910,100),o);v.save('r.jpg',quality=92)
