# oameni in costume de epoca: corp MakeHuman (CC0), pozat prin directia fiecarui membru, haine croite procedural
import sys,math,numpy as np
S_='/tmp/claude-0/s/434669723484/scratchpad/'
sys.path[:0]=[S_+'mh',S_+'vg']
src=open(S_+'mh/om.py').read().split('def proxy')[0];exec(src.replace("os.makedirs(OUT,exist_ok=True)",""))
import bpy,veg
from mathutils import Vector,noise
JT=BM['joints'];fv=B['faceVerts'].reshape(-1,4);okf=(B['regions'][fv]!=255).all(1);FQ=fv[okf];NV=FQ.max()+1
par=[parent(k) for k in KEEP];K=KEEP.index
WN=WB[:NV]
def grp(*n):return WN[:,[i for i,k in enumerate(KEEP) if k.split('.')[0] in n]].sum(1)
W_BR=grp('upperarm01');W_AB=grp('lowerarm01');W_MA=grp('wrist',*['finger%d-%d'%(i,j) for i in range(1,6) for j in(1,2)]);W_CO=grp('upperleg01');W_GA=grp('lowerleg01');W_LA=grp('foot','toe1-1');W_CA=grp('head','jaw','eye');W_GT=grp('neck01');W_TR=grp('root','spine05','spine04','spine03','spine02','spine01','clavicle')
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def rotmin(a,b):
    a,b=unit(a),unit(b);v=np.cross(a,b);c=a@b
    if c<-.9999:return np.diag([1,-1,-1.])
    X=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+X+X@X/(1+c)
def rx(a):c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def nrm(V,F):
    n=np.zeros_like(V);f=np.cross(V[F[:,2]]-V[F[:,0]],V[F[:,3]]-V[F[:,1]])
    for k in range(4):np.add.at(n,F[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
NXT={'upperarm01':'lowerarm01','lowerarm01':'wrist','wrist':'finger3-1','upperleg01':'lowerleg01','lowerleg01':'foot'}
SAB={}
def brut(y,g,mus,wei):
    k=(y,g,mus,wei)
    if k not in SAB:
        P=mic(body(y,g,mus=mus,wei=wei),y);SAB[k]=P
    return SAB[k]
STA={'upperarm01.L':(.16,-1,.02),'upperarm01.R':(-.16,-1,.02),'lowerarm01.L':(.05,-1,.28),'lowerarm01.R':(-.05,-1,.28),'wrist.L':(.0,-1,.25),'wrist.R':(0,-1,.25),'upperleg01.L':(.07,-1,0),'upperleg01.R':(-.07,-1,0),'lowerleg01.L':(.02,-1,-.03),'lowerleg01.R':(-.02,-1,-.03)}
def om(x,y_,h=1.72,rot=0,z=0,an=30,sex=1,mus=.55,wei=.5,poza={},tr=0,cap=(0,0),piele=(.62,.36,.24),par_=(.03,.018,.01),par_l=0,barba=0,camasa=(.5,.4,.3),pant=None,incalt=(.05,.03,.02),maneca=1,lat=.012,fusta=None,poala=.35,fc=None,br=(.18,.09,.04),ampl=1.,cute=11,pel=None,pel_l=.35,hat=None,hc=(.02,.02,.025),blana=0,sd=0,gulere=None,chel=0,jos=0):
    """ x,y_,z pozitia; rot grade (0 = priveste spre camera, -y); poza: directii de membre in corp (x stanga, y sus, z inainte); camasa/pant/fusta culori; poala = inaltimea tivului (fractie) """
    rg=np.random.default_rng(sd+17);P=brut(an,sex,mus,wei)[:];J=lambda n,e='head':P[JT[bp[n][e]]].mean(0)
    hd=np.array([J(k) for k in KEEP]);po=dict(STA);po.update(poza);G=[None]*len(KEEP);H=[None]*len(KEEP)
    for i,k in enumerate(KEEP):
        p=par[i];Gp=np.eye(3) if p<0 else G[p];H[i]=hd[i] if p<0 else H[p]+Gp@(hd[i]-hd[p]);b=k.split('.')[0]
        if k=='spine04':G[i]=Gp@rx(tr)
        elif k=='head':G[i]=Gp@ry(cap[0])@rx(cap[1]) if not tr else Gp@rx(-tr*.6)@ry(cap[0])@rx(cap[1])
        elif k in po:
            s=k[-2:];d=J(NXT[b]+s)-hd[i];G[i]=rotmin(d,po[k] if b in('upperleg01','lowerleg01') else rx(tr)@np.array(po[k],float))
        elif b=='foot' :G[i]=np.eye(3) if jos==0 else Gp
        else:G[i]=Gp
    G=np.array(G);H=np.array(H);V0=P[:NV];V=np.zeros((NV,3))
    for i in range(len(KEEP)):
        w=WN[:,i];m=w>0;V[m]+=w[m,None]*((V0[m]-hd[i])@G[i].T+H[i])
    N=nrm(V,FQ);usf=np.unique(FQ);y0=V[usf,1].min();HT=(P[usf,1].max()-P[usf,1].min());s=h/HT;V=(V-[0,y0,0])*s;H=(H-[0,y0,0])*s;us=np.zeros(NV,bool);us[usf]=1
    # culori pe zone + grosimea hainei
    C=np.tile(np.array(piele,float),(NV,1));D=np.zeros(NV);V0s=(V0-[0,P[usf,1].min(),0])*s;y0h=V0s[:,1]
    def pune(w,c,d,prag=.5):m=w>prag;C[m]=c;D[m]=d
    gat=(J('neck01')[1]-P[usf,1].min())*s
    if pant is not None:pune(W_CO+W_GA,pant,lat);pune(grp('root','spine05','upperleg01'),pant,lat)
    if camasa is not None:
        m=(W_TR>.45)&(y0h<gat+.015*h);C[m]=camasa;D[m]=lat;m=(y0h<.53*h)&(W_TR+W_CO>.5)&(pant is not None)&(W_MA<.1)&(W_AB<.1)
        if m.any():C[m]=pant
        if maneca>0:pune(W_BR,camasa,lat*1.2)
        if maneca>.7:pune(W_AB,camasa,lat*1.5)
    if incalt is not None:pune(W_LA,incalt,.008);m=(W_GA>.5)&(y0h<.11*h);C[m]=incalt;D[m]=.012
    # par si barba in spatiul capului
    hm=W_CA>.6;hv=V0s[hm&us];top=hv[:,1].max();jy=hv[:,1].min();hz=hv[:,2];zf,zb=hz.max(),hz.min();u=(V0s[:,1]-jy)/(top-jy);q=np.clip((V0s[:,2]-zb)/(zf-zb),0,1);ax=np.abs(V0s[:,0]-0)/(np.abs(hv[:,0]).max())
    lim=np.interp(q,[0,.35,.55,.68,.84,1],[.20,.22,.42,.66,.845,.86]);mh=(hm|(W_GT>.3))&(u>lim)&~((ax>.86)&(u<.60)&(u>.30)&(q<.66)&(q>.35));mh&=(u<1.01)
    if chel:mh&=~((u>.80)&(q>.25))
    if par_ is not None:
        k=np.array([noise.noise(Vector((*(V0s[i]*60),))) for i in np.nonzero(mh)[0]]);C[mh]=np.array(par_)*(1+.35*k[:,None]);D[mh]=.014+.010*np.clip((u[mh]-lim[mh])*4,0,1)+.006*k
    if barba:
        mb=hm&(u<.315)&(q>.50)&~((np.abs(V0s[:,0])<.026*h/1.7)&(u>.185)&(u<.255)&(q>.8))&(u>-.02);C[mb]=np.array(par_)*.9;D[mb]=.010+.02*barba*np.clip((.2-u[mb])*5,0,1)
    else:
        ml=hm&(np.abs(V0s[:,0])<.024*h/1.7)&(u>.19)&(u<.255)&(q>.86);C[ml]=np.array(piele)*(.92,.55,.52)
    if blana:
        k=np.array([noise.fractal(Vector((*(V0s[i]*30),)),1,2,4) for i in range(NV)]);m=D>=lat;D[m]+=.012*k[m];C[m]*=(1+.45*k[m])[:,None]
    V=V+N*D[:,None]
    bu=[];F=FQ;M=veg.mat('om',(1,1,1),None,.72,attr=True,spec=.25,sss=.04)
    R=np.array([[-1,0,0],[0,0,-1],[0,1,0]],float)   # mh (x,y,z) -> blender: inainte = -y
    a=math.radians(rot);Rz=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
    T=lambda Q:(np.asarray(Q,float).reshape(-1,3)@R.T@Rz.T)+[x,y_,z-jos]
    o=veg.mesh('om',T(V),F,M,C,sm=True,link=True);o.modifiers.new('s','SUBSURF').render_levels=1;bu.append(o)
    RH=G[K('head')];hh=H[K('head')];hd0=(hd[K('head')]-[0,P[usf,1].min(),0])*s;inc=lambda p:(np.asarray(p,float)-hd0)@RH.T+hh
    me=veg.mat('ochi',(1,1,1),None,.15,attr=True)
    for sg in '.L','.R':
        e=(J('eye'+sg)-[0,P[usf,1].min(),0])*s
        for r,c,dz in((.0135,(.80,.78,.74),0),(.0078,(.055,.028,.012),.0083)):
            vs,fs=ico(r*h/1.72);bu.append(veg.mesh('och',T(inc(vs+e+[0,0,dz*h/1.72])),fs,me,np.tile(c,(len(vs),1)),sm=True,link=True))
        sx=1 if sg=='.L' else -1;bp_=[e+np.array([sx*a_,.020+b_,.018+c_])*h/1.72 for a_,b_,c_ in((-.016,0,.001),(0,.005,-.0005),(.018,.0,-.009))];vt,ft=veg.tub(inc(bp_),[.0016,.0026,.0012],6)
        bu.append(veg.mesh('spr',T(vt),ft,M,np.tile(np.array(par_ if par_ is not None else (.2,.2,.2))*.8,(len(vt),1)),sm=True,link=True))
    # fusta / tunica / roba: invelis polar in jurul trunchiului, cu cute care cresc spre tiv
    def invelis(z1,z0,col,ampl,cute,deschis=0,plus=.02,k=120,inel=None,up=0,mm=None):
        zz=np.linspace(z1,z0,34);m=(W_AB+W_MA+W_BR<.25)&us&(W_CA<.3);A=np.arange(k)/k*2*np.pi;Q=V[m];cx=H[K('root')];RR=[]
        for zq in zz:
            b=np.abs(Q[:,1]-zq)<.028*h;q_=Q[b];cc=q_[:,[0,2]].mean(0) if len(q_) else cx[[0,2]];RR.append((cc,[max([0]+list((q_[:,0]-cc[0])*math.cos(t)+(q_[:,2]-cc[1])*math.sin(t))) if len(q_) else 0 for t in A]))
        cc=np.array([r[0] for r in RR]);r=np.array([r[1] for r in RR]);r=np.minimum(r,.26*h/1.72*(1.3 if wei>.6 else 1))
        for i in range(1,len(r)):
            if zz[i]<.55*h:r[i]=np.maximum(r[i],r[i-1]*(.998));cc[i]=cc[i-1]*.8+cc[i]*.2
        from scipy.ndimage import gaussian_filter as gf,gaussian_filter1d as g1
        r=g1(gf(r,(1.2,3),mode=('nearest','wrap')),2,axis=0,mode='nearest');t=np.clip((z1-zz)/(z1-z0+1e-9),0,1)[:,None];ph=rg.random(4)*6.28
        fo=(np.sin(A*cute+ph[0]+1.2*np.sin(2*A+ph[1]))*.6+np.sin(A*cute*1.7+ph[2])*.4);r=r+plus*h/1.72+ampl*.035*h/1.72*t**.8*(1+.9*fo[None])+(0 if up else .05*ampl*t**2*h/1.72)
        if inel:   # brau
            zi=inel*h;r-=.018*np.exp(-((zz[:,None]-zi)/.03)**2)*h/1.72
        X=np.stack([cc[:,0,None]+r*np.cos(A),np.repeat(zz[:,None],k,1),cc[:,1,None]+r*np.sin(A)],-1).reshape(-1,3);i=np.arange(len(zz)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4)
        if deschis:
            ac=A[F[:,0]%k];F=F[np.abs(ac-np.pi/2)>deschis]
        cv=np.repeat(1+.10*fo[None]*t,1,0).reshape(-1,1)*np.array(col);o=veg.mesh('haina',T(X),F,mm or stofa(blana),cv,sm=True,link=True);q=o.modifiers.new('g','SOLIDIFY');q.thickness=.006;bu.append(o);return zz,r,cc
    if fusta is not None:
        z1=(fc or .60)*h;zz,r,cc=invelis(z1,poala*h,fusta,ampl,cute,inel=.60 if (fc or .6)>.65 else None)
        if br is not None:
            zi=.60*h;i=np.argmin(np.abs(zz-zi));A=np.linspace(0,2*np.pi,61);rr=np.interp(A,np.arange(len(r[i]))/len(r[i])*2*np.pi,r[i],period=2*np.pi)+.004;vt,ft=veg.tub(np.c_[cc[i,0]+rr*np.cos(A),np.full(61,zi),cc[i,1]+rr*np.sin(A)],np.full(61,.013*h/1.72),6);bu.append(veg.mesh('brau',T(vt),ft,M,np.tile(br,(len(vt),1)),sm=True,link=True))
    if pel is not None:invelis(gat-.02*h,pel_l*h,pel,1.3*ampl,9,deschis=.85,plus=.055)
    if par_l and par_ is not None:
        c0=(hv[:,2].max()+hv[:,2].min())/2;zz=np.linspace(u_(top,jy,.93),u_(top,jy,.93)-par_l*h,20);A=np.linspace(-1.95,1.95,70)-np.pi/2;W_=np.abs(hv[:,0]).max();L=(zf-zb)/2
        f=np.interp(zz,[zz[-1],zz[0]-.10*h,zz[0]-.03*h,zz[0]],[.86,1.06,.92,.50])[:,None];r=1+.05*np.sin(A*19)+.03*np.sin(A*37+2);X=np.stack([W_*1.10*f*r*np.cos(A),np.repeat(zz[:,None],70,1),c0-.008+L*1.08*f*r*np.sin(A)*np.where(np.sin(A)>0,.25,1)],-1).reshape(-1,3);i=np.arange(19)[:,None]*70;j=np.arange(69)[None];F=np.stack([i+j,i+j+1,i+71+j,i+70+j],-1).reshape(-1,4)
        cv=np.tile((1+.3*np.sin(A*23))[None,:,None]*np.array(par_),(20,1,1)).reshape(-1,3);o=veg.mesh('parl',T(inc(X)),F,M,cv,sm=True,link=True);q=o.modifiers.new('g','SOLIDIFY');q.thickness=.012;bu.append(o)
    if hat:
        W_=np.abs(hv[:,0]).max();L=(zf-zb)/2;c0=(zf+zb)/2;yb=u_(top,jy,.74);HA=dict(joben=[(1.75,-.01),(1.72,.0),(1.12,.005),(1.06,.02),(1.02,.10),(1.10,.16),(1.12,.165),(.001,.168)],melon=[(1.5,.005),(1.45,-.004),(1.14,.0),(1.12,.03),(1.04,.07),(.72,.105),(.001,.115)],sapca=[(1.10,.0),(1.16,.03),(1.22,.055),(1.0,.085),(.5,.095),(.001,.096)],boneta=[(1.08,-.06),(1.16,-.02),(1.18,.04),(.95,.095),(.5,.115),(.001,.118)],paie=[(2.2,-.03),(2.15,-.025),(1.12,.005),(1.08,.04),(1.0,.09),(.001,.10)],bereta=[(1.10,.0),(1.12,.02),(1.5,.045),(1.35,.075),(.7,.085),(.001,.085)],tricorn=[(1.9,.085),(1.5,.03),(1.12,.0),(1.10,.03),(1.0,.075),(.6,.10),(.001,.105)])[hat]
        A=np.arange(48)/48*2*np.pi;Pq=np.array(HA);R_=Pq[:,0][:,None]*np.ones(48);Y=np.repeat(Pq[:,1][:,None],48,1)*h/1.72
        if hat=='tricorn':e=(Pq[:,0]>1.3)[:,None];w=np.cos(3*(A-np.pi/2));R_=np.where(e,R_*(1+.16*w),R_);Y=np.where(e,Y*(1-.45*w),Y)
        X=np.stack([W_*R_*np.cos(A),yb+Y,c0+L*R_*np.sin(A)],-1).reshape(-1,3);n=len(Pq);i=np.arange(n-1)[:,None]*48;j=np.arange(48)[None];F=np.stack([i+j,i+(j+1)%48,i+48+(j+1)%48,i+48+j],-1).reshape(-1,4);o=veg.mesh('pal',T(inc(X)),F,stofa(0),np.tile(hc,(len(X),1)),sm=True,link=True);o.modifiers.new('g','SOLIDIFY').thickness=.005;bu.append(o)
    mn={sg:T([H[K('wrist'+sg)]+(G[K('wrist'+sg)]@(J('finger3-1'+sg)-J('wrist'+sg)))*s*1.05])[0] for sg in('.L','.R')};return bu,mn,T([hh])[0]
def u_(t,j,f):return j+(t-j)*f
def ico(r):
    import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=3,radius=r);b.verts.ensure_lookup_table();v=np.array([w.co[:] for w in b.verts]);f=np.array([[q.index for q in p.verts] for p in b.faces]);b.free();return v,f
_st={}
def stofa(bl=0):
    k=('b' if bl else 's',bpy.context.scene.name)
    m=bpy.data.materials.get('stofa'+str(bl))
    if m:return m
    m=veg.mat('stofa'+str(bl),(.80,.80,.80),(1,1,1),.92 if not bl else 1.,40. if not bl else 22.,.004 if not bl else .03,attr=True,spec=.12);return m
