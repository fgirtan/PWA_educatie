# carare.py : poteca de pamant batatorit cu pietris (x 180..440, y 476..900 in scena Vremea) si balti (masca + margine uda)
import numpy as np
from PIL import Image,ImageFilter
exec(open('drum.py').read().split("A=rd(")[0].split("W=1600")[0]);W=1600
src=open('drum.py').read();exec(src[src.index('def rd'):src.index('A=rd(')])
B=rd('out/g_balast.png');K=3;x0,x1,y0,y1=180,440,476,900;w,h=(x1-x0)*K,(y1-y0)*K
yy=(np.arange(h)+.5)/K+y0
def bz(p,t):return (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]
t=np.linspace(0,1,400);Y=640.
def mg(P):
    xs,ys=bz([p[0] for p in P],t),bz([p[1] for p in P],t);return np.interp(yy,ys,xs,right=np.nan)
st=mg([(236,484),(250,520),(330,560),(300,Y)]);dr=mg([(262,484),(290,520),(400,560),(400,Y)])
v=np.isnan(st);st[v]=300-(yy[v]-Y)*.10;dr[v]=400+(yy[v]-Y)*.18
n=zg(h,50,1,2)[:,:w];n2=zg(h,200,1,4)[:,:w];n3=zg(h,16,1,6)[:,:w]
X=(np.arange(w)+.5)/K+x0;X=np.repeat(X[None],h,0)
sc=np.interp(yy,[476,640,900],[.35,1,2.0])   # marimea pietricelelor dupa departare
u=(X-(st+dr)[:,None]/2)/sc[:,None];zz=np.cumsum(1/sc)/K*2.2
def sam(im,px):
    H=im.shape[0];i=(u*px).astype(int)%H;j=(np.repeat(zz[:,None],w,1)*px).astype(int)%H;return im[j,i]
g=sam(np.asarray(Image.fromarray((B*255).astype('u1')).resize((512,512),Image.LANCZOS))/255.,3.2)
m=g.mean();pam=np.array((.50,.40,.28))*(1+.16*n2+.10*n)[...,None]
pi=np.clip((n3*.5+n*.8+.1),0,1)[...,None]*.75
c=pam*(1-pi)+np.clip(g*1.7,0,1)*np.array((1.05,.97,.84))*pi;c*=(1+.55*(g.mean(2)-m))[...,None]
d=np.minimum(X-st[:,None],dr[:,None]-X)+sc[:,None]*(n*1.9+n3*1.1);a=np.clip(d/(2.2*sc[:,None])+.25,0,1)
c*=(1-.35*np.clip(1-d/(7*sc[:,None]),0,1))[...,None];a*=np.clip((yy-482)/4,0,1)[:,None]
o=(np.dstack([np.clip(c,0,1),a])*255).astype('u1');i=Image.fromarray(o,'RGBA').resize((w*2//3,h*2//3),Image.LANCZOS);i.save('gata/x_carare.webp',quality=84,method=6,alpha_quality=85);i.save('out/../r_carare.png')
# balta: R = apa (masca), G = malul ud
bw,bh=480,130;yy=(np.arange(bh)-bh/2)/(bh/2);xx=(np.arange(bw)-bw/2)/(bw/2);r=np.hypot(xx[None],yy[:,None]);r=r+.16*zg(bh,100,1,21)[:,:bw]+.05*zg(bh,32,1,22)[:,:bw]
ap=np.clip((.66-r)/.05,0,1);ud=np.clip((.92-r)/.28,0,1)
Image.fromarray((np.dstack([ap*0+1,ap*0+1,ap*0+1,ap])*255).astype('u1'),'RGBA').save('gata/x_balta.webp',quality=90,method=6);Image.fromarray((np.dstack([ap*0+.12,ap*0+.09,ap*0+.05,ud*.75])*255).astype('u1'),'RGBA').save('gata/x_ud.webp',quality=85,method=6)
