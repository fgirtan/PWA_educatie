import numpy as np,subprocess
from PIL import Image
from scipy import ndimage as nd
L=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255
A,B=L('vf/000.png'),L('vf/047.png');H,W=A.shape[:2]
hot=lambda I:np.clip((I[...,0]-I[...,2]-.33)*5,0,1)*(I[...,0]>.45)
D=np.abs(B-A).max(-1); M=nd.binary_opening(hot(B)>.5,iterations=2); lab,n=nd.label(M); k=1+np.argmax(nd.sum(M,lab,range(1,n+1))); M=nd.binary_fill_holes(nd.binary_closing((lab==k)|((A.max(-1)<.10)&(np.abs(np.arange(W)-1275)<75)&(np.arange(H)[:,None]>112)&(np.arange(H)[:,None]<740)),iterations=5)); ys,xs=np.nonzero(M); print(ys.min(),ys.max(),xs.min(),xs.max())
m=nd.gaussian_filter(M.astype(np.float32),1.0); top=ys.min(); ws=M.sum(1); cht=np.nonzero(ws>160)[0].min(); print('camera',cht,'top',top)
r=np.random.default_rng(2)
def tile(ny,nx,p,o=5):
    z=np.zeros((ny,nx));a=1
    for i in range(o): g=r.standard_normal((max(2,ny//p),max(2,nx//p)));z+=a*nd.zoom(g,(ny/g.shape[0],nx/g.shape[1]),order=3,mode='grid-wrap',grid_mode=True)[:ny,:nx];a*=.55;p=max(3,p//2)
    return z/z.std()
T1,T2=tile(1024,W,150),tile(1024,W,90)
Y,X=np.mgrid[0:H,0:W]; N=168
sky=nd.binary_opening(((nd.gaussian_filter(A[...,0],1)>.585)|(A[...,2]>A[...,0]*.80)|((A[...,0]>.40)&(A[...,2]>A[...,0]*.66)&(Y<250)))&(Y<520)&~M&(A.max(-1)>.25),iterations=1); sky=nd.gaussian_filter(nd.binary_dilation(sky,iterations=1).astype(np.float32),.7)[...,None]
yy=np.clip(Y/470,0,1)[...,None]; sc=np.array([.035,.075,.17])*(1-yy)+np.array([.20,.30,.44])*yy; sc=sc+np.array([.42,.17,.04])*np.exp(-((1-yy)/.16)**2)*.55
A=A*(1-sky)+sc*sky; B=B*(1-sky)+sc*sky
cols=np.array([[.42,.05,.01],[.86,.17,.02],[1,.42,.06],[1,.74,.26]]);
def pal(t): t=np.clip(t,0,2.999);i=t.astype(int);f=(t-i)[...,None];return cols[i]*(1-f)+cols[i+1]*f
dist=nd.distance_transform_edt(M); edge=np.clip(dist/16,0,1)
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -an -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p -movflags +faststart site/u/sectiune.mp4'.split(),stdin=subprocess.PIPE)
for f in range(N):
    q=np.clip((f-26)/112,0,1);q=q*q*(3-2*q);lev=cht-22-(cht-22-top+6)*q
    s=f*2.0; w=12*np.sin(Y/47+f*.05)
    a=T1[((Y+s*1.0).astype(int))%1024,(X+w).astype(int)%W]; b=T2[((Y+s*1.9).astype(int))%1024,(X-w).astype(int)%W]
    t=1.45+.45*a+.35*b-.95*(1-edge)+.15*np.sin(f*.16); mg=pal(t)
    vis=m*np.clip((Y-lev+5*np.sin(X*.25+f*.3))/5,0,1)
    base=A*(1-q*.999)+B*q; base=np.where(M[...,None],A,base)
    dk=np.array([.035,.02,.018]); base=base*(1-(m*(1-vis))[...,None])+dk*(m*(1-vis))[...,None]
    o=base*(1-vis[...,None])+mg*vis[...,None]
    g=nd.zoom(nd.gaussian_filter(nd.zoom(vis,.125,order=1),5),8,order=1)[:H,:W]; g2=nd.zoom(nd.gaussian_filter(nd.zoom(vis,.125,order=1),18),8,order=1)[:H,:W]
    gl=(g*.34*(1-vis)+g2*.40)[...,None]*np.array([1,.34,.07]); o=1-(1-np.clip(o,0,1))*(1-np.clip(gl,0,1))
    fr=(np.clip(o,0,1)*255).astype(np.uint8); p.stdin.write(fr.tobytes())
    if f in(4,75,160): Image.fromarray(fr).resize((960,540)).save(f'vf/c{f}.jpg',quality=92)
p.stdin.close();p.wait()
