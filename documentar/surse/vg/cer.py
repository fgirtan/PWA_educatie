# cer.py : cerul instelat (fundalul comun al Spatiului), fata unei stele si coroana ei. Zgomot 3D, deci fara cusaturi
import numpy as np,sys
from PIL import Image,ImageFilter
def latt(s,n=32):return np.random.default_rng(s).random((n,n,n)).astype('f4')
def nz(p,s):
    L=latt(s);n=L.shape[0];i=np.floor(p).astype(int);f=p-i;f=f*f*(3-2*f);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+L[(i[...,0]+a)%n,(i[...,1]+b)%n,(i[...,2]+c)%n]*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fb(p,o=6,s=1,g=.5,rid=0):
    r=0;a=1;t=0
    for k in range(o):
        v=nz(p*2**k+k*7.3,s+k);v=1-abs(2*v-1) if rid else v;r=r+a*v;t+=a;a*=g
    return r/t
def ss(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def cer():
    W,H=1920,1200;y,x=np.mgrid[0:H,0:W].astype('f4');u,v=(x-W/2)/W,(y-H/2)/W;an=-.52;q=u*np.cos(an)-v*np.sin(an);d=u*np.sin(an)+v*np.cos(an)
    P=np.stack([u*5+9,v*5+4,u*0+2.3],-1);w=np.stack([fb(P,4,11),fb(P+5,4,12),fb(P+9,3,13)],-1)-.5
    n=fb(P*1.0+w*1.6,7,21,.55);pr=fb(P*1.7+w*2.6,7,31,.55,1);d2=d+.06*(n-.5)*2
    band=np.exp(-(d2/.115)**2);core=np.exp(-((q+.12)/.33)**2);praf=ss(pr,.52,.74)*np.exp(-((d2+.01)/.05)**2)
    c=np.zeros((H,W,3));c+=np.array((.010,.016,.036))*(1-.45*np.hypot(u,v*1.2)[...,None]*1.6)
    L=band*(.30+.75*n**1.5)*(.45+.75*core);c+=L[...,None]*(np.array((.105,.115,.165))*(1-core[...,None]*.5)+np.array((.215,.165,.125))*core[...,None]*.8)
    c*=(1-.82*praf)[...,None]
    hh=ss(fb(P*2.3+w*3,6,41,.55),.60,.80)*band;c+=hh[...,None]*np.array((.13,.028,.05))*.7
    bl=ss(fb(P*1.2+20,5,51),.56,.80)*(1-band);c+=bl[...,None]*np.array((.015,.03,.058))*.6
    R=np.random.default_rng(3);S=np.zeros((H,W,3));N=150000;sx=R.integers(0,W,N);sy=R.integers(0,H,N);de=(.10+1.2*band*(1-.8*praf))[sy,sx];k=R.random(N)<de/1.3;sx,sy=sx[k],sy[k];m=np.minimum(.022*R.random(len(sx))**(-.62),1.1)*.6
    T=R.random(len(sx));col=np.where(T[:,None]<.25,(.72,.82,1.),np.where(T[:,None]<.75,(1.,.98,.94),np.where(T[:,None]<.93,(1.,.86,.66),(1.,.68,.48))));np.add.at(S,(sy,sx),col*m[:,None])
    c=c*.30+S
    for i in np.argsort(-m)[:60]:   # cele stralucitoare: disc mic + halou, fara cruci de lentila
        r=.9+1.5*R.random()**5;e=22;ys,xs=sy[i],sx[i];a,b=max(0,ys-e),min(H,ys+e+1);f,g=max(0,xs-e),min(W,xs+e+1);yy,xx=np.mgrid[a:b,f:g];D=np.hypot(yy-ys,xx-xs);c[a:b,f:g]+=(np.exp(-(D/r)**2)*.9+.10*np.exp(-D/(r*2.1)))[...,None]*col[i]
    c=1-np.exp(-c*1.9);c=np.clip(c,0,1)**(1/2.2)*.97;c=np.clip((c-.055)*1.28,0,1);c+=(np.random.default_rng(1).random(c.shape)-.5)/255*1.6
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save('gata/x_cer.webp',quality=90,method=6)
def disc(n):
    y,x=np.mgrid[0:n,0:n].astype('f4');u=(x+.5)/n*2-1;v=(y+.5)/n*2-1;r=np.hypot(u,v);z=np.sqrt(np.clip(1-r*r,0,1));return u,v,z,r
def stea():
    n=768;u,v,z,r=disc(n);P=np.stack([u,v,z],-1)*3+10;w=np.stack([fb(P*1.5,4,61),fb(P*1.5+4,4,62),fb(P*1.5+8,4,63)],-1)-.5
    big=fb(P*.9+w*1.4,5,71);gr=fb(P*7+w*3,4,81,.55,1);fi=fb(P*2.2+w*3.2,6,91,.58,1);ac=ss(big,.56,.72)
    pe=ss(fb(P*1.3+30,4,95),.70,.78)   # pete
    k=.47+.20*(gr-.5)+.34*(fi-.5)+.34*ac*(fi-.35)-.34*pe;k=np.clip(k,0,1)*(1-.0*r);a=np.clip((1-r)*n/2,0,1);g=(k*255).astype('u1');Image.fromarray(np.dstack([g,g,g,(a*255).astype('u1')]),'RGBA').save('gata/x_stea.webp',quality=88,method=6)
def coroana():
    n=900;u,v,_,r=disc(n);R0=.36;t=np.arctan2(v,u);q=np.clip((r-R0)/(1-R0),0,1);P=np.stack([np.cos(t)*2.6+9,np.sin(t)*2.6+9,r*1.1+3],-1);w=(fb(np.stack([u*4+3,v*4+3,u*0],-1),4,101)-.5)
    f=fb(np.stack([np.cos(t+w*.25)*7+20,np.sin(t+w*.25)*7+20,r*1.3],-1),6,111,.62,1);l=fb(P,3,121);e=np.exp(-q/(.05+.26*ss(l,.30,.75)))*(.25+1.25*f**2.2)+.9*np.exp(-q/.035);e*=ss(1-r,0,.25);e=np.where(r<R0,np.exp(-((R0-r)/.02)**2)*e.max()*0+.9*ss(r,R0-.05,R0),e);a=np.clip(e,0,1);Image.fromarray(np.dstack([a*0+255,a*0+255,a*0+255,a*255]).astype('u1'),'RGBA').save('gata/x_corona.webp',quality=80,method=6,alpha_quality=85)
{'cer':cer,'stea':stea,'coroana':coroana}[sys.argv[1]]()
