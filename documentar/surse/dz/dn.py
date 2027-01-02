import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator,CubicSpline
from scipy import ndimage as nd
from skimage.measure import marching_cubes
class G:
    def __init__(s,lo,hi,h):
        s.lo=np.array(lo,float);s.h=h;s.n=(np.ceil((np.array(hi)-lo)/h)).astype(int)+1
        s.f=np.full(s.n,9.,'f4');s.pr=[]
    def box(s,lo,hi):
        a=np.clip(np.floor((np.array(lo)-s.lo)/s.h).astype(int),0,s.n);b=np.clip(np.ceil((np.array(hi)-s.lo)/s.h).astype(int)+1,0,s.n);return a,b
    def pts(s,a,b):
        g=np.meshgrid(*[s.lo[i]+s.h*np.arange(a[i],b[i]) for i in range(3)],indexing='ij');return np.stack([x.ravel() for x in g],1)
    def add(s,F,lo,hi,k,bone,sub=False):
        m=max(.35,k*1.6);a,b=s.box(np.array(lo)-m,np.array(hi)+m)
        if (b<=a).any():return
        P=s.pts(a,b);d=F(P).astype('f4').reshape(b-a);sl=tuple(slice(i,j) for i,j in zip(a,b));o=s.f[sl]
        if sub:d=-d;h=np.clip(.5-.5*(o-d)/k,0,1) if False else np.clip(.5+.5*(d-o)/k,0,1);s.f[sl]=o*(1-h)+d*h+k*h*(1-h)
        else:
            h=np.clip(.5+.5*(d-o)/k,0,1);s.f[sl]=d*(1-h)+o*h-k*h*(1-h);s.pr.append((F,bone))
# lant: puncte (x,y,z,latime,sus,jos[,exponent])
def chain(Q,n=420,up=(0,0,1),e=2.):
    Q=np.array(Q,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q[:,:3],axis=0),axis=1))];u=np.linspace(0,t[-1],n)
    C=(CubicSpline(t,Q[:,:3]) if len(Q)>2 else PchipInterpolator(t,Q[:,:3]))(u);R=PchipInterpolator(t,Q[:,3:6])(u)
    T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=np.array(up,float)-T*(T@np.array(up,float))[:,None];U/=np.linalg.norm(U,axis=1)[:,None];S=np.cross(U,T)
    kd=cKDTree(C);L=t[-1]/(n-1)*.75;r=R.max(1)
    def F(P):
        _,i=kd.query(P,workers=4);d=P-C[i];a=(d*S[i]).sum(1);b=(d*U[i]).sum(1);c=(d*T[i]).sum(1)
        w=R[i,0];hh=np.where(b>0,R[i,1],R[i,2]);q=(np.abs(a/w)**e+np.abs(b/hh)**e)**(1/e)
        m=np.sqrt(a*a+b*b)+1e-9;rad=m/np.maximum(q,1e-6);dd=m-rad;dd=np.where(q<1e-3,-np.minimum(w,hh),dd)
        return np.where(np.abs(c)>L,np.sqrt(np.maximum(dd,0)**2+c*c)+np.minimum(dd,0),dd)
    return F,(C-r[:,None]).min(0),(C+r[:,None]).max(0)
def rot(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);return {'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'y':np.array([[c,0,s],[0,1,0],[-s,0,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[ax]
def ell(c,r,R=None):
    c=np.array(c,float);r=np.array(r,float);R=np.eye(3) if R is None else R
    def F(P):
        q=(P-c)@R;k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/r**2,axis=1)+1e-9;return np.where(k0<1e-3,-r.min(),k0*(k0-1)/k1)
    m=r.max();return F,c-m,c+m
def mir(Q):Q=np.array(Q,float).copy();Q[...,1]*=-1;return Q
def grid_sdf(vol,lo,h):
    def F(P):return nd.map_coordinates(vol,((P-lo)/h).T,order=1,mode='nearest')
    return F
def meshd(g,sm=0):
    f=nd.gaussian_filter(g.f,sm) if sm else g.f
    v,t,n,_=marching_cubes(f,0);return v*g.h+g.lo,t[:,::-1]
