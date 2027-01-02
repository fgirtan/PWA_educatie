# munti.py <apa|everest> <vara|iarna> <latime> <mostre>  — munte + rau + mare (circuitul apei), munte singur (relief, scara)
import sys;sys.path.insert(0,'.');from veg import *;import json
from scipy.ndimage import gaussian_filter,zoom
K,SZ,W,SM=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);S=start();rg=np.random.default_rng(3);win=SZ=='iarna'
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fb(sh,f,o=6,sd=0,rid=False):   # zgomot fractal pe grila
    r=np.random.default_rng(sd);z=np.zeros(sh);a=1;s=0
    for k in range(o):
        n=[max(4,int(f*2**k*sh[i]/max(sh)))+3 for i in(0,1)];g=r.normal(0,1,n);q=zoom(g,(sh[0]/(n[0]-3)*1.0,sh[1]/(n[1]-3)),order=3)[:sh[0],:sh[1]]
        q=q/q.std();z+=a*((1-np.abs(q)) if rid else q);s+=a;a*=.5
    return z/s
def eroz(Z,it,dx,tal=.9,ks=.35):   # eroziune termica + scurgere simpla (D8) ca sa sape vai
    H,W_=Z.shape
    for t in range(it):
        for d,(ax,sg) in enumerate(((0,1),(0,-1),(1,1),(1,-1))):
            D=Z-np.roll(Z,sg,ax);m=np.clip(D-tal*dx,0,None)*.20;Z=Z-m;Z=Z+np.roll(m,-sg,ax)
    return Z
def flux(Z):
    H,W_=Z.shape;p=np.pad(Z,1,mode='edge');N=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)];D=np.stack([(Z-p[1+a:H+1+a,1+b:W_+1+b])/math.hypot(a,b) for a,b in N]);k=D.argmax(0);ok=D.max(0)>0;A=np.ones(H*W_);o=np.argsort(-Z.ravel());yy,xx=np.divmod(np.arange(H*W_),W_);N=np.array(N);t=(np.clip(yy+N[k.ravel(),0],0,H-1)*W_+np.clip(xx+N[k.ravel(),1],0,W_-1));okr=ok.ravel()
    for i in o:
        if okr[i]:A[t[i]]+=A[i]
    return A.reshape(H,W_)
def sapa(Z,dx,n=18,k=.02):
    for q in range(n):
        A=flux(Z);gy,gx=np.gradient(Z,dx);s=np.hypot(gx,gy);Z=Z-np.clip(k*np.sqrt(A)*dx*s,0,.06);Z=eroz(Z,4,dx,1.15)
    return Z,flux(Z)
def creste(gx,gy,arms,panta=1.05,sd=0,am=.5):   # varf cu muchii: infasuratoarea conurilor de-a lungul crestelor + zgomot crestat deformat
    st=2;X_=gx[::st,::st];Y_=gy[::st,::st];wx=.28*fb(X_.shape,9,4,sd+1);wy=.28*fb(X_.shape,9,4,sd+2);X_=X_+wx;Y_=Y_+wy;E=np.full(X_.shape,-9.)
    r=np.random.default_rng(sd)
    def arm(p,h,q,hq,n=40,niv=0):
        nonlocal E
        t=np.linspace(0,1,n);a=np.array(p)[None]*(1-t[:,None])+np.array(q)[None]*t[:,None];L=np.hypot(*(np.array(q)-p));nrm=np.array([-(q[1]-p[1]),q[0]-p[0]])/L;w=np.cumsum(r.normal(0,1,n));w=(w-np.linspace(w[0],w[-1],n))*L*.018;a=a+nrm*w[:,None];hh=h+(hq-h)*t**.85+r.normal(0,.035,n)*h*np.sin(t*np.pi)
        for (x,y),z in zip(a,hh):
            E=np.maximum(E,z-panta*np.hypot(X_-x,Y_-y))
        if niv<2:
            for k in range(4 if niv==0 else 2):
                j=int(n*(.18+.2*k+.08*r.random()));sg=1 if (k+niv)%2 else -1;d=(np.array(q)-p)/L;v=d*.55+nrm*sg*.85;l=L*(.42 if niv==0 else .5)*(1-.4*t[j]);arm(tuple(a[j]),hh[j]*.97,tuple(a[j]+v*l),max(0,hh[j]-panta*.66*l),max(10,n//2),niv+1)
    for a in arms:arm(*a)
    rr=np.zeros(X_.shape);H_,W_2=X_.shape
    for jj in range(H_):
        for ii_ in range(W_2):
            if E[jj,ii_]>-.3:rr[jj,ii_]=noise.ridged_multi_fractal(Vector((X_[jj,ii_]*1.15+sd,Y_[jj,ii_]*1.15,0)),.9,2.1,8,1.,2.)
    E=E+am*(rr-1.25)*.42*np.clip(E+.25,0,1.6)**.7;E=gaussian_filter(E,.7);E=eroz(E,10,(gx[0,1]-gx[0,0])*st,1.5);return zoom(E,(gx.shape[0]/E.shape[0],gx.shape[1]/E.shape[1]),order=3)
def teren(X,Y,Z,C,m):
    ny,nx=Z.shape;V=np.stack([np.tile(X,ny),np.repeat(Y,nx),Z.ravel()],1);i=np.arange(ny-1)[:,None]*nx+np.arange(nx-1)[None];F=np.stack([i,i+1,i+nx+1,i+nx],-1).reshape(-1,4);return mesh('t',V,F,m,C.reshape(-1,3),sm=True,link=True)
mixc=lambda a,b,t:np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
e=math.radians(14)
if K=='everest':
    nx,ny=1100,760;X=np.linspace(-6,6,nx);Y=np.linspace(-3.4,3.4,ny);gx,gy=np.meshgrid(X,Y)
    Z=creste(gx,gy,[((0,.3),4.2,(-4.6,.5),.25),((0,.3),4.2,(4.5,.9),.3),((0,.3),4.2,(-1.5,-3.0),.1),((0,.3),4.2,(1.9,-3.0),.1),((-2.0,.45),2.7,(-3.2,-2.4),.0),((2.3,.6),2.6,(3.8,-2.2),.0)],1.18,5,.75)
    n0=fb((ny,nx),8,5,6);Z=np.where(Z<.25,.25-.45*(1-np.exp((Z-.25)/.45)),Z)+.03*n0;Z*=4.2/Z.max()
    sy,sx=np.gradient(Z,Y,X);sl=np.hypot(sx,sy);n=fb((ny,nx),10,6,8);rk=mixc((.13,.125,.125),(.30,.27,.24),sm(n,-.8,.9));rk=rk*(.94+.12*sm(np.sin(Z*17+n*2.5),-1,1))[...,None];lo=mixc((.10,.10,.055),(.20,.17,.10),sm(n,-.7,.7));C=mixc(lo,rk,sm(Z+n*.12,.35,.9));sn=sm(Z+n*.22-np.clip(sl-1.25,0,3)*1.1,1.35,1.75);C=mixc(C,(.86,.90,.96),sn);fo=sm(Z+.08*n,.02,.16);Z=np.where(Z<.05,Z-.0,Z)
    teren(X,Y,Z,C,mat('m',(.74,.74,.76),(1.15,1.13,1.1),.9,7.,.05,attr=True));X0,X1,Y0,Y1=-6,6,0,4.5;L_=(X1-X0,Y1-Y0)
elif K in('vulcan','batran','mauna','olimp'):
    nx,ny=1000,700;X=np.linspace(-6,6,nx);Y=np.linspace(-6.4 if K in('mauna','olimp') else -4,3.4,ny);gx,gy=np.meshgrid(X,Y);n=fb((ny,nx),10,6,8);n2=fb((ny,nx),5,6,18);R_=np.hypot(gx,gy*1.15);an=np.arctan2(gy,gx)
    vai=np.abs(np.sin(an*9+.8*n2+R_*.25))*.6+np.abs(np.sin(an*17+1.1*n+1))*.4   # ravene radiale
    if K=='vulcan':
        Z=4.6*np.exp(-R_/1.75)-.10;Z-=.20*vai*sm(R_,.3,1.2)*sm(Z,.05,1.2);Z+=.05*n*sm(R_,.25,.8);cr=.30;Z=np.where(R_<cr,3.62-.35*(1-(R_/cr)**2),np.minimum(Z,3.72+.05*n));lo=mixc((.055,.085,.03),(.12,.13,.06),sm(n,-.7,.7));mid=mixc((.13,.10,.085),(.24,.18,.145),sm(n,-.7,.7))
        C=mixc(lo,mid,sm(Z+.16*n,.5,1.1));C=mixc(C,(.86,.90,.96),sm(Z+.22*n-.5*vai,2.35,2.75)*(1-sm(-R_,-.42,-.30)));C=mixc(C,(.07,.05,.045),1-sm(R_,.28,.42))
    elif K=='batran':
        Z=creste(gx,gy,[((0,.3),2.5,(-4.9,.4),.3),((0,.3),2.5,(4.8,.8),.4),((0,.3),2.5,(-1.6,-3.1),.1),((0,.3),2.5,(1.9,-3.1),.1),((-2.4,.4),1.6,(-3.4,-2.6),.0),((2.5,.6),1.6,(3.9,-2.4),.0)],.62,8,.55);Z=gaussian_filter(Z,5);Z=np.where(Z<.2,.2-.4*(1-np.exp((Z-.2)/.4)),Z)+.02*n;Z*=2.6/Z.max()
        lo=mixc((.020,.050,.015),(.055,.095,.030),sm(n,-.7,.7));hi=mixc((.14,.16,.055),(.24,.22,.10),sm(n,-.7,.7));sy,sx=np.gradient(Z,Y,X);sl=np.hypot(sx,sy);C=mixc(lo,hi,sm(Z+.12*n,1.35,1.75));C=mixc(C,(.27,.25,.23),sm(sl+.2*n,1.0,1.35)*sm(Z,.9,1.5))
    else:
        rc=5.3;Z=1.9*np.clip(1-(R_/rc)**1.7,0,1)**.9;Z-=.05*vai*sm(R_,.6,2)*sm(Z,.05,.5);Z+=.02*n
        if K=='olimp':Z=np.where(R_<rc*.93,Z+.35*(1-sm(R_,rc*.86,rc*.93)),Z*.6)
        c0=np.hypot(gx,gy*1.15+.05);Z=np.where(c0<.55,np.minimum(Z,Z.max()-.24),Z);Z=np.where(np.hypot(gx-.28,gy*1.15+.15)<.28,np.minimum(Z,Z.max()-.36),Z)
        P_=dict(mauna=((.075,.058,.05),(.19,.145,.115)),olimp=((.30,.115,.05),(.55,.27,.13)))[K];C=mixc(*P_,sm(n+.5*(vai-.5),-.8,.8))
        if K=='mauna':C=mixc(C,(.05,.085,.03),(1-sm(Z+.1*n,1.0,1.3))*.75);C=mixc(C,(.80,.84,.9),sm(Z+.05*n,1.62,1.78)*.6)
    teren(X,Y,Z-.03,C,mat('m',(.80,.80,.80),(1.1,1.1,1.1),.92,8.,.04,attr=True));X0,X1,Y0,Y1=-6,6,0,4.5;L_=(X1-X0,0)
else:
    X0,X1=-4.5,15.5;nx,ny=1500,1400;X=np.linspace(X0-.2,X1+.2,nx);Y=np.linspace(-17,8.6,ny);gx,gy=np.meshgrid(X,Y)
    R=np.array([(8.0,5.45),(7.75,5.3),(7.3,5.15),(7.0,5.0),(6.6,4.9),(6.1,4.82),(5.6,4.85),(5.1,4.72),(4.6,4.66),(3.9,4.6)]);RZ=np.array([1.62,1.25,1.0,.74,.52,.34,.20,.10,.02,-.15])
    from scipy.interpolate import CubicSpline
    u=np.linspace(0,1,len(R));us=np.linspace(0,1,900);P=CubicSpline(u,R)(us);PZ=np.interp(us,u,RZ);PZ=gaussian_filter(PZ,18);wd=np.interp(us,[0,.3,.7,1],[.03,.07,.15,.34])
    from scipy.spatial import cKDTree
    dd,ii=cKDTree(P).query(np.stack([gx.ravel(),gy.ravel()],1));dd=dd.reshape(gx.shape);ii=ii.reshape(gx.shape)
    sh=4.55+.55*np.sin(gy*.9+1)*sm(-gy,-4.5,-2)-.10*(gy-4.6)*(gy<4.6)*0+ .22*fb((ny,nx),8,5,2)+np.clip(4.6-gy,0,20)*-.10+np.clip(gy-4.9,0,5)*.55   # linia tarmului
    d=gx-sh;q=fb((ny,nx),5,7,7);r=fb((ny,nx),6,7,4,True);land=sm(d,0,2.2)*.34+np.clip(d,-3,0)*.22+sm(d,.3,2.5)*(.10*q+.10*sm(gx,7,13))
    mk=(slice(1150,1400),slice(520,1500));M=creste(gx[mk],gy[mk],[((8.25,6.9),3.65,(5.9,6.9),.15),((8.25,6.9),3.65,(10.2,7.3),2.0),((10.2,7.3),2.0,(12.8,7.5),1.5),((12.8,7.5),1.5,(15.9,7.6),.6),((8.25,6.9),3.65,(7.2,4.9),.15),((8.25,6.9),3.65,(9.5,4.8),.15),((10.4,7.3),1.9,(11.0,5.2),.05),((12.8,7.5),1.5,(13.3,5.6),.05)],1.25,7,.7)
    pk=np.zeros(gx.shape);pk[mk]=np.clip(M,0,9);mm_=np.full(gx.shape,-1.);mm_[mk]=M;Z=land+np.where(mm_>0,mm_,0)+.02*fb((ny,nx),60,4,3)*sm(d,0,.6)
    w_=wd[ii];zt=PZ[ii];k_=sm(dd,w_*.9,w_*.9+.35+.75*sm(zt,.1,1.2));Z=np.where(dd<w_*.9,zt-.05*np.clip(1-dd/w_,0,1)**.5-.015,np.minimum(Z,1e9)*k_+(zt+.012)*(1-k_));
    sy,sx=np.gradient(Z,Y,X);sl=np.hypot(sx,sy);n=fb((ny,nx),22,6,8);g=mixc((.045,.095,.017),(.115,.165,.035),sm(n,-.8,.8));g=mixc(g,(.17,.17,.055),sm(fb((ny,nx),7,4,12),.3,1.3)*.6)
    if win:g=mixc((.78,.82,.89),(.90,.92,.96),sm(n,-.8,.8))
    rk=mixc((.12,.118,.12),(.32,.295,.27),sm(n,-.9,.9));C=mixc(g,rk,sm(pk+n*.10+sl*.22,.75,1.15));C=mixc(C,(.86,.90,.96),sm(Z+n*.18-np.clip(sl-1.7,0,3)*.55,*((.3,.7) if win else (1.75,2.15))));C=mixc(C,(.62,.53,.37) if not win else (.80,.80,.80),sm(d,-.3,.0)*(1-sm(d+.08*n,.16,.34))*(1-sm(pk,0,.1)));C=mixc(C,(.27,.25,.22),(1-sm(dd,w_*.9,w_*.9+.05+.03*n))*sm(d,.2,.5))
    teren(X,Y,Z,C,mat('m',(.84,.84,.84),(1.1,1.1,1.1),.92,14.,.018,attr=True))
    # raul: panglica de apa
    wt=bpy.data.materials.new('apa');wt.use_nodes=True;p=wt.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(.03,.13,.19,1) if not win else (.10,.20,.27,1);p.inputs['Roughness'].default_value=.07;p.inputs['Specular IOR Level'].default_value=.7
    t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];nr=np.stack([-t[:,1],t[:,0]],1);V=[];
    for s_ in(-1,1):V.append(np.c_[P+nr*(wd*s_)[:,None],PZ])
    V=np.stack(V,1).reshape(-1,3);i=np.arange(len(P)-1)[:,None]*2;mesh('rau',V,i+np.array([[0,1,3,2]]),wt,sm=True,link=True)
    # marea
    mx,my=700,900;Xs=np.linspace(X0-.2,9,mx);Ys=np.linspace(-17,8.6,my);a,b=np.meshgrid(Xs,Ys);z=.010*fb((my,mx),60,4,21)+.006*fb((my,mx),160,3,22);dsh=a-np.array([np.interp(a[j],X,sh[min(ny-1,int(j/my*ny))]) for j in range(my)]);c=mixc((.012,.075,.15),(.03,.22,.28),sm(dsh,-1.5,-.1));c=mixc(c,(.75,.80,.82),sm(dsh+.07*fb((my,mx),40,4,23),-.10,-.02)*.8)
    wm=mat('mare',(1,1,1),None,.14,attr=True,spec=.6);teren(Xs,Ys,z,c,wm)
    # padurea
    B=[brad(i_,12,2.6,den=.55,ac=.26,zap=.6 if win else 0) for i_ in(1,2)];D=[copac(s_,10,.40,.18,.95,4,frunza=False) if win else copac(s_,10,.40,.18,.95,4,.28,9000,(.045,.12,.015),(.12,.20,.03)) for s_ in(3,8)]
    f=fb((ny,nx),9,5,31);nr_=0
    for q_ in range(26000):
        x=4+rg.random()*11.6;y=-16.5+rg.random()*24.9;jx=int((x-X[0])/(X[-1]-X[0])*(nx-1));jy=int((y+17)/25.6*(ny-1))
        if jx>=nx or jy>=ny:continue
        if d[jy,jx]<.55 or dd[jy,jx]<w_[jy,jx]+.10 or pk[jy,jx]>1.25+.25*f[jy,jx] or sl[jy,jx]>1.9:continue
        if f[jy,jx]+.9*sm(pk,.02,.4)[jy,jx]<.35:continue
        br=rg.random()<.35+.6*sm(pk,.05,.5)[jy,jx];M=B if br else D;s_=(.022+.012*rg.random())*(1 if br else .9)
        mm=Matrix.Translation((x,y,Z[jy,jx]-.01))@Matrix.Rotation(rg.random()*6.28,4,'Z')@Matrix.Diagonal((s_,s_,s_,1))
        for o in M[rg.integers(2)]:i_=bpy.data.objects.new('i',o.data);i_.matrix_world=mm;S.collection.objects.link(i_)
        nr_+=1
    print('copaci',nr_);yy=lambda y,z:640-100*(y*math.sin(e)+z*math.cos(e));I=np.linspace(0,870,22).astype(int);json.dump([[round(100*P[i][0]),round(float(yy(P[i][1],PZ[i])),1),round(float(wd[i]*100),1)] for i in I],open('out/rau.json','w'))
    L_=(X1-X0,0);Y0,Y1=None,None
H_=dict(everest=4.9,apa=8.6,vulcan=4.6,batran=3.6,mauna=2.8,olimp=2.8)[K];H=int(W*H_/L_[0]);cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;cd.type='ORTHO';cd.ortho_scale=max(L_[0],H_);cd.clip_end=200;up=Vector((0,math.sin(e),math.cos(e)));fw=Vector((0,math.cos(e),-math.sin(e)))
if K=='apa':top=640-100;cz=(640-(100+430))/100;c0=Vector(((X0+X1)/2,0,0))+up*cz   # imaginea acopera y = 100..960 in scena modulului
else:c0=Vector((0,0,0))+up*(H_/2-.55)
k.location=c0-fw*60;k.rotation_euler=(math.pi/2-e,0,0)
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;N=w_.node_tree;E=N.nodes.new('ShaderNodeTexEnvironment');E.image=bpy.data.images.load('/home/user/pwa_educatie/documentar/l/sky.hdr');N.links.new(E.outputs[0],N.nodes['Background'].inputs[0]);N.nodes['Background'].inputs[1].default_value=.9
s=bpy.data.lights.new('s','SUN');s.energy=4.8 if not win else 3.2;s.angle=.03;s.color=(1,.93,.82);so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.70,-.42,.58)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
Rr=S.render;Rr.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=4;Rr.film_transparent=True;Rr.resolution_x=W;Rr.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.25 if not win else -.3;Rr.image_settings.color_mode='RGBA';Rr.filepath=f'out/m_{K}_{SZ}.png';bpy.ops.render.render(write_still=True);print('gata',K,SZ,W,H)
