# mers pe articulatii (IK in plan sagital, talpa fixa pe sol in sprijin) + respiratie pe loc
import numpy as np,json,os,sys
SP={'rex':dict(N=20,pas=1.55,duty=.60,faze=dict(hl=0,hr=.5),ridic=.34,bob=.045,L4=1),
 'tri':dict(N=24,pas=.80,duty=.68,faze=dict(hl=0,fl=.22,hr=.5,fr=.72),ridic=.15,bob=.018),
 'bra':dict(N=28,pas=1.55,duty=.70,faze=dict(hl=0,fl=.22,hr=.5,fr=.72),ridic=.28,bob=.03)}
def Ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
ang=lambda v:np.arctan2(-v[2],v[0])     # unghi pt Ry
def ik(h,t,a,b,fata):                    # genunchi in fata/spate
    d=t-h;D=min(np.hypot(d[0],d[2]),(a+b)*.998);c=(a*a+D*D-b*b)/(2*a*D);A=np.arccos(np.clip(c,-1,1));u=ang(d)
    an=u-A if fata else u+A;return h+a*np.array([np.cos(an),0,-np.sin(an)])
def poza(d,sp,mod,f):
    J=json.loads(str(d['J']));P=J.get('mers') or SP[sp];B=[str(x) for x in d['b']];T={};tw=2*np.pi*f
    merg=mod=='mers'
    bob=np.array([0,0,P['bob']*np.cos(2*tw)]) if merg else np.array([0,0,.012*np.sin(tw)])
    yaw=.02*np.sin(tw) if merg else 0;rol=0
    tr=lambda p:np.array(p,float)+bob
    I=np.eye(3);T['tr']=(I,bob)
    X={}
    for b,ph in P['faze'].items():
        q=[np.array(x,float) for x in J[b]];z=1 if b[-1]=='l' else -1
        for x in q:x[1]*=z
        H,K_,A_=q[:3];x0=.5*(J[b[0]+'l'][2][0]+J[b[0]+'r'][2][0]);zmin=min(J[b[0]+'l'][2][2],J[b[0]+'r'][2][2])
        h=H+bob;u=(f+ph)%1;du=P['duty'];pas=P['pas'];front=b[0]=='f'
        if len(q)==4:M_=q[3]
        if merg:
            if u<du:s=u/du;x=x0+.0+pas*(.5-s);z_=zmin;pi=0.;rl=np.clip((s-.72)/.28,0,1);pi=rl**1.5*.75;z_+=rl**1.5*.16*P['ridic']/.15*.6
            else:s=(u-du)/(1-du);e=s*s*(3-2*s);x=x0+pas*(-.5+e);z_=zmin+P['ridic']*np.sin(np.pi*s)**1.1+ (1-s)**2*.16*P['ridic']/.15*.6;pi=.75*(1-s)**1.2*1.0-.18*np.sin(np.pi*s)
        else:x,z_,pi=A_[0],A_[2],0.
        if len(q)==4:   # T. rex: glezna sus, metatars, talpa digitala
            if merg:
                mx=x-x0+.5*(J['hl'][3][0]+J['hr'][3][0]);mz=M_[2]+ (z_-zmin)
                if u<du:s=u/du;ma=np.interp(s,[0,.35,.75,1],[.45,.62,.86,1.02]);tp=np.clip((s-.8)/.2,0,1)*.5
                else:s=(u-du)/(1-du);ma=np.interp(s,[0,.35,.8,1],[1.02,1.10,.65,.45]);tp=np.interp(s,[0,.3,.7,1],[.5,.85,.15,0])
                m=np.array([mx,M_[1],mz]);l=np.hypot(*(A_-M_)[[0,2]]);a=m+l*np.array([-np.sin(ma)*.75,0,np.cos(ma)]);a=m+(a-m)/np.linalg.norm(a-m)*l
            else:m,a,tp=M_,A_,0.
            T[b+'mt']=(Ry(ang(m-a)-ang(M_-A_)),None,A_,a);T[b+'ft']=(Ry(tp),None,M_,m)
        else:a=np.array([x,A_[1],z_]);T[b+'ft']=(Ry(pi),None,A_,a)
        k=ik(h,a,np.hypot(*(K_-H)[[0,2]]),np.hypot(*(A_-K_)[[0,2]]),not front);k[1]=K_[1]
        T[b+'th']=(Ry(ang(k-h)-ang(K_-H)),None,H,h);T[b+'sh']=(Ry(ang(a-k)-ang(A_-K_)),None,K_,k)
    c=np.array(J['cap'],float);na=(.030*np.sin(2*tw+.6) if merg else .045*np.sin(tw));T['cap']=(Ry(na)@Rz(.05*np.sin(tw+.8) if merg else .10*np.sin(tw)),None,c,c+bob)
    for b in('al','ar'):
        if b in B:T[b]=T['tr']
    R={}
    for k_,q in T.items():
        if q[1] is None:R[k_]=(q[0],q[3]-q[0]@q[2])
        else:R[k_]=q
    return R,J,bob,tw
def fa(bpy,S,o,PI,d,a,Vector):
    from mathutils import Matrix
    sp=os.path.basename(a[1])[:-4];out=a[2];mod=a[a.index('anim')+1];fr=a[a.index('anim')+2];J0=json.loads(str(d['J']));N=(J0.get('mers') or SP.get(sp) or J0)['N'] if mod=='mers' else (16 if sp in SP else 10)
    v=d['v'].astype(float);w=d['w'].astype(float);B=[str(x) for x in d['b']];base=[q.matrix_world.copy() for q,_ in PI]
    if J0.get('fel'):N=J0.get('N',20)
    cg={}
    for i in (range(N) if fr=='*' else [int(x) for x in fr.split(',')]):
        if J0.get('fel'):
            fD=deform(J0,2*np.pi*i/N);V=fD(v,{b:w[:,j] for j,b in enumerate(B)});o.data.vertices.foreach_set('co',V.astype('f4').ravel());o.data.update()
            for (q,b),M in zip(PI,base):   # dintii, ochii si ghearele: fiecare varf trece prin aceeasi deformare
                p0=np.array(M.translation)
                if np.linalg.norm(p0)>1e-6:   # ochii: pozitie proprie, irisul e in coordonatele obiectului
                    e=.02;Q=fD(np.array([p0,p0+[e,0,0],p0+[0,e,0],p0+[0,0,e]]),{x:np.full(4,float(x==b)) for x in B});A=np.stack([(Q[1]-Q[0])/e,(Q[2]-Q[0])/e,(Q[3]-Q[0])/e],1);q.matrix_world=Matrix(np.r_[np.c_[A,Q[0]-A@p0],[[0,0,0,1]]].tolist())@M;continue
                if id(q) not in cg:cg[id(q)]=np.array([list(M@x.co) for x in q.data.vertices]);q.matrix_world=Matrix.Identity(4)
                R0=cg[id(q)];c0=R0.mean(0);e=.02;Q=fD(np.array([c0,c0+[e,0,0],c0+[0,e,0],c0+[0,0,e]]),{x:np.full(4,float(x==b)) for x in B});A=np.stack([(Q[1]-Q[0])/e,(Q[2]-Q[0])/e,(Q[3]-Q[0])/e],1)
                q.data.vertices.foreach_set('co',(Q[0]+(R0-c0)@A.T).astype('f4').ravel());q.data.update()
            S.render.filepath=out.replace('#',f'{i:02d}');bpy.ops.render.render(write_still=True);continue
        T,J,bob,tw=poza(d,sp,mod,i/N);g=lambda b:T.get(b,T['tr'])
        V=np.zeros_like(v)
        for j,b in enumerate(B):
            R,t=g(b);V+=w[:,j:j+1]*(v@R.T+t)
        # coada si gatul unduiesc lin
        c=J['coada'];L=c[0]-v[:,0].min();s=np.clip((c[0]-v[:,0])/L,0,1);am=.055 if mod=='mers' else .075
        V[:,1]+=am*L*s**1.6*np.sin(tw-2.2*s);V[:,2]+=.022*L*s**1.7*np.sin(2*tw-1.5*s if mod=='mers' else tw)
        if mod!='mers':   # respiratie
            x=v[:,0];tr=sum(w[:,j] for j,b in enumerate(B) if b[:2]=='tr');m=np.exp(-((x-J['cap'][0]*.3)/(L*.28))**2)*tr;V[:,1]*=1+.022*m*np.sin(tw);V[:,2]-=.018*m*np.sin(tw)*(v[:,2]<J['coada'][2])*L*.06
        def gat(P,x0):   # brachio: gat lung care se leagana
            return P
        if 'gat' in J:
            n0=np.array(J['gat']);c=np.array(J['cap']);q=np.clip((v[:,0]-n0[0])/(c[0]-n0[0]),0,1);A=(.030*np.sin(2*tw) if mod=='mers' else .045*np.sin(tw));e=q*q*(3-2*q)
            f0=lambda P,e:np.c_[P[:,0]+e*A*(P[:,2]-n0[2]),P[:,1]+e**1.5*.35*np.sin(tw+.4),P[:,2]-e*A*(P[:,0]-n0[0])];V=f0(V,e)
        V[:,2]=np.maximum(V[:,2],.004);o.data.vertices.foreach_set('co',V.astype('f4').ravel());o.data.update()
        for (q,b),M in zip(PI,base):
            R,t=g(b);X=Matrix(np.r_[np.c_[R,t],[[0,0,0,1]]].tolist())
            if 'gat' in J and b=='cap':
                c_=np.array(J['cap'])+bob;z=f0(c_[None],np.array([1.]))[0]-c_;Y=Ry(A);X=Matrix(np.r_[np.c_[Y,c_+z-Y@c_],[[0,0,0,1]]].tolist())@X
            q.matrix_world=X@M
        S.render.filepath=out.replace('#',f'{i:02d}');bpy.ops.render.render(write_still=True)

def deform(J,tw):     # inot si zbor: deformari netede pe tot corpul
    f=J['fel'];x1=J['nas'];L=J['lung']
    def inot(v,w):
        s=np.clip((x1-v[:,0])/L,0,1.1);A=J['amp']*L*(.10+.05*(s<0)+.9*np.maximum(s-.12,0)**1.7);V=v.copy();V[:,1]+=A*np.sin(tw-J['und']*s)-J['amp']*L*.10*np.sin(tw);V[:,2]+=.006*L*np.sin(tw*1.+.5)
        for b,(r,ph,am) in J.get('lop',{}).items():
            if b not in w:continue
            r=np.array(r);z=1 if b[1]=='l' else -1;a=am*np.sin(tw+ph)*z;c,s_=np.cos(a),np.sin(a);d=V-r;far=np.clip(np.abs(d[:,1:2])/ .5,0,1);tt=.30*np.cos(tw+ph)*am/.5*far[:,0];Q=np.stack([d[:,0]*np.cos(tt)+d[:,2]*np.sin(tt),d[:,1],-d[:,0]*np.sin(tt)+d[:,2]*np.cos(tt)],1);Q=np.stack([Q[:,0],Q[:,1]*c-Q[:,2]*s_,Q[:,1]*s_+Q[:,2]*c],1)+r;V=V+w[b][:,None]*(Q-V)
        return V
    def zbor(v,w):
        y=np.abs(v[:,1]);z=np.sign(v[:,1]);y0=J['umar'];q=np.maximum(y-y0,0);am=J['amp'];V=v.copy();n=40;ymx=J['anv'];g=np.linspace(0,ymx,n);th=am*np.sin(tw-.9*g/ymx)*(.55+.6*g/ymx)+.10;cy=np.r_[0,np.cumsum(np.cos(th[:-1])*np.diff(g))];cz=np.r_[0,np.cumsum(np.sin(th[:-1])*np.diff(g))]
        qi=np.interp(q,g,cy);zi=np.interp(q,g,cz);V[:,1]=z*(np.minimum(y,y0)+qi);V[:,2]+=zi-.10*am*np.sin(tw)*2.2;return V
    return zbor if f=='zbor' else inot
