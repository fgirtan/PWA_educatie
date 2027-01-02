# texturi care se repeta pe orizontala: 7 straturi de roca (1024x160 fiecare) si mantaua (1024x512)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom,map_coordinates
def fb(h,w,fx,fy,o=6,sd=0,rid=0):
    r=np.random.default_rng(sd);z=np.zeros((h,w));a=1;s=0
    for k in range(o):
        nx=int(fx*2**k);ny=max(2,int(fy*2**k));g=r.normal(0,1,(ny+4,nx));g=np.concatenate([g[:,-3:],g,g[:,:4]],1);X,Y=np.meshgrid(np.arange(w)/w*nx+3,np.arange(h)/h*ny+1.5);q=map_coordinates(g,[Y,X],order=3,mode='nearest');z+=a*(1-np.abs(q)*1.6 if rid else q);s+=a;a*=.55
    return z/s
def warp(z,dx,dy):h,w=z.shape;Y,X=np.mgrid[0:h,0:w].astype(float);return map_coordinates(np.concatenate([z,z,z],1),[np.clip(Y+dy,0,h-1),X+dx+w],order=1)
def umbra(z,k):gy=np.gradient(z,axis=0);gx=(np.roll(z,-1,1)-np.roll(z,1,1))/2;n=1/np.sqrt(1+(k*gx)**2+(k*gy)**2);return (.55*n-k*(.45*gx+.6*gy)*n*.9)+.45
H,W=160,1024;S=[((176,134,84),(206,170,118)),((112,74,62),(142,98,82)),((196,182,150),(222,210,182)),((158,88,56),(190,118,78)),((112,114,98),(140,140,122)),((84,80,84),(112,106,108)),((60,58,64),(86,82,86))];out=[]
for k,(a,b) in enumerate(S):
    d=warp(fb(H,W,3,9,5,k),20*fb(H,W,4,2,3,k+40),14*fb(H,W,3,2,3,k+50));Y=np.arange(H)[:,None]/H;ben=np.sin((Y*(9+3*(k%3))+.5*fb(H,W,3,1,3,k+9))*6.283);g=fb(H,W,90,16,4,k+20);cr=fb(H,W,14,3,5,k+30,1);t=np.clip(.5+.30*d+.22*ben+.20*g,0,1)[...,None]
    c=np.array(a)*(1-t)+np.array(b)*t;u=umbra(6*d+1.6*ben+2.4*g+2*cr,.32)[...,None];c=c*(.72+.38*u)
    fis=np.clip((cr-.72)*7,0,1)[...,None]
    c=c*(1-.55*fis)
    if k in(0,3,6):   # bolovanis
        g2=fb(H,W,40,7,2,k+70);p=np.clip((g2-.75)*6,0,1)[...,None];c=c*(1-p*.5)+np.array((214,204,186) if k!=6 else (128,122,120))*p*.5*u
    out.append(np.clip(c,0,255))
Image.fromarray(np.concatenate(out).astype('u1')).save('out/roci.png')
H=512;Y=np.linspace(0,1,H)[:,None];d=fb(H,W,4,3,6,3);d=warp(d,60*fb(H,W,3,2,4,5),46*fb(H,W,3,2,4,6));v=warp(fb(H,W,5,4,6,11,1),50*fb(H,W,3,2,4,12),50*fb(H,W,3,2,4,13));T=np.clip(.10+.62*Y+.20*d+.34*np.clip((v-.45)*2.4,0,1)*(.35+.65*Y),0,1)
P=np.array([(38,12,10),(92,22,12),(168,44,14),(222,92,20),(250,156,44),(255,216,120)],float);x=T*5;i=np.clip(x.astype(int),0,4);f=(x-i)[...,None];c=P[i]*(1-f)+P[i+1]*f;u=umbra(7*d+5*v,.20)[...,None];c=c*(.70+.40*u);Image.fromarray(np.clip(c,0,255).astype('u1')).save('out/manta.png')
