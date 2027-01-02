import numpy as np,json,time;from dn import *
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
class K:
    def __init__(s,lo,hi,h):s.g=G(lo,hi,h);s.U=[];s.J={};s.h=h;s.T0=time.time()
    def C(s,Q,k,b,lr=False,**q):
        for z in([1,-1] if lr else [1]):
            R=np.array(Q,float);R[:,1]*=z;F,a,c=chain(R,**q);s.g.add(F,a,c,k,b+('L' if z>0 else 'R') if lr else b)
    def E(s,c,r,k,b,R=None,lr=True,sub=False):
        for z in([1,-1] if lr else [1]):
            M=np.diag([1,z,1]);R2=None if R is None else M@R@M;F,a,d=ell(np.array(c,float)*[1,z,1],r,R2);s.g.add(F,a,d,k,b+('L' if z>0 else 'R') if lr else b,sub)
    def seg(s,b,z,A,B,R,k,up=(1,0,0)):
        A,B=np.array(A,float),np.array(B,float);s.C([[*( (A+(B-A)*t)*[1,z,1]),*r] for t,*r in R],k,b,up=up)
    def toe(s,b,z,o,a,L,r0,r1,claw,k=.03,cu=.25,drop=0):
        d=np.array([np.cos(np.radians(a)),np.sin(np.radians(a))*z,0]);o=np.array(o,float)*[1,z,1];p=o+d*L;p[2]=r1[2]*.95+drop
        m=(o+p)/2;m[2]+=r0[1]*.18
        s.C([[*o,*r0],[*m,*((np.array(r0)+r1)/2*[1,1.06,1])],[*p,*r1]],k,b);s.U.append(([*(p+d*r1[0]*.35+[0,0,-r1[2]*.15]),*d,claw[0],claw[1],cu],b))
    def gata(s,nume,mat,ochi,masti,dinti=[],sol=True,**X):
        g=s.g
        if sol:z=(g.lo[2]+g.h*np.arange(g.n[2]))[None,None,:];g.f=np.maximum(g.f,.012-z).astype('f4')
        v,f=meshd(g,.6);W={}
        for F,b in g.pr:W[b]=np.minimum(W.get(b,9.),F(v))
        N=sorted(W);D=np.stack([W[b] for b in N],1);w=(lambda q:(lambda A,B,s:A*s+B*(1-s))(q(.10),q(.035),np.clip(2.2*q(.10)[:,[i for i,n in enumerate(N) if n[:2] in('tr','ca')]].sum(1,keepdims=True),0,1)))(lambda k:(lambda e:e/e.sum(1,keepdims=True))(np.exp(-np.maximum(D-D.min(1,keepdims=True),0)/k)))
        A=masti(v,{n:w[:,i] for i,n in enumerate(N)})
        np.savez(nume+'.npz',v=v,f=f,w=w.astype('f4'),b=N,ochi=ochi,ung=np.array([u[0] for u in s.U]),ub=[u[1] for u in s.U],dinti=np.array(dinti),mat=json.dumps(mat),J=json.dumps(dict(s.J,**X)),**A);print(nume,len(v),round(time.time()-s.T0),'s')
