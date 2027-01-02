# sol.py <iarba|balast|aerian|asfalt> <px> <mostre>: placi vazute drept de sus, care se repeta in ambele directii (culoare fara soare: soarele il pune scena)
import sys;sys.path.insert(0,'.');from veg import *;import bmesh
K,W,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);S=start();rg=np.random.default_rng(11);L=dict(iarba=8.,balast=3.,aerian=1000.,asfalt=6.)[K]
def nn(x,y,f,o=5,s=0):
    a,b=x/L*6.2832,y/L*6.2832;R=L*f/6.2832;return noise.fractal(Vector((R*math.cos(a)+s,R*math.sin(a)+R*math.cos(b)*1.0,R*math.sin(b)+s*.7)),1.,2.1,o)
def sm(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def l3(a,b,t):return np.array(a)*(1-t[:,None])+np.array(b)*t[:,None]
def teren(hf,n,cf,m):
    X=np.linspace(-.06*L,1.06*L,n);Z=np.array([[hf(x%L,y%L) for x in X] for y in X]);V=np.stack([np.tile(X,n),np.repeat(X,n),Z.ravel()],1);i=np.arange(n-1)[:,None]*n+np.arange(n-1)[None];F=np.stack([i,i+1,i+n+1,i+n],-1).reshape(-1,4);return mesh('t',V,F,m,cf(V),sm=True,link=True)
def inst(C,x,y,z,s,tilt=0,ry=None):
    a=rg.random()*6.283 if ry is None else ry;T=Matrix.Rotation(a,4,'Z')@Matrix.Rotation(tilt*rg.random(),4,'X')
    for dx in(-L,0,L):
        for dy in(-L,0,L):
            if not(-.06*L<x+dx<1.06*L and -.06*L<y+dy<1.06*L):continue
            for o in C:i=bpy.data.objects.new('i',o.data);i.matrix_world=Matrix.Translation((x+dx,y+dy,z))@T@Matrix.Diagonal((*((s,)*3 if np.isscalar(s) else s),1));S.collection.objects.link(i)
def pietre(c1,c2,n=5,f=1.):
    pt=mat('pt',c1,c2,.95,3.,.3);ro=[]
    for q in range(n):
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=3,radius=1);me=bpy.data.meshes.new('p')
        for v in b.verts:p=v.co*1.1+Vector((q*5,0,0));v.co*=1+.35*noise.cell(p*1.6)+.25*noise.fractal(p,1,2,4);v.co.z*=.7*f
        b.to_mesh(me);me.materials.append(pt);[setattr(p_,'use_smooth',True) for p_ in me.polygons];ro.append([bpy.data.objects.new('p',me)])
    return ro
M1=lambda b=0:mat('m',(1,1,1),None,.95,attr=True,bump=b)
if K=='iarba':
    teren(lambda x,y:.03*nn(x,y,1,3),160,lambda V:l3((.05,.08,.02),(.11,.12,.035),sm(np.array([nn(a,b,1.2,4,3) for a,b in V[:,:2]]),-.3,.3)),M1())
    G=[iarba(40,1,.9,(.06,.13,.02),(.20,.27,.06),sd=i,w=.03) for i in range(4)]+[iarba(40,1,.9,(.14,.16,.03),(.34,.32,.11),sd=i,w=.03) for i in range(8,10)]+[iarba(40,1,1.1,(.05,.15,.03),(.13,.26,.06),sd=12,w=.05)]
    for i in range(5200):
        x,y=rg.random(2)*L;k=nn(x,y,.6,3,7);j=rg.integers(0,4) if k<.12+.3*rg.random() else 4+rg.integers(2);inst(G[j if rg.random()>.1 else 6],x,y,-.01,.14+.16*rg.random(),.5)
elif K=='balast':
    teren(lambda x,y:-.05,20,lambda V:l3((.06,.055,.05),(.06,.055,.05),V[:,0]*0),M1());A=pietre((.34,.31,.28),(.52,.49,.45))+pietre((.22,.19,.17),(.38,.33,.28),4)+pietre((.30,.22,.16),(.42,.34,.27),2)
    for i in range(6200):x,y=rg.random(2)*L;inst(A[rg.integers(len(A))],x,y,-.05+.05*rg.random(),.018+.022*rg.random(),3.)
elif K=='asfalt':
    teren(lambda x,y:-.004,20,lambda V:l3((.035,.035,.038),(.05,.05,.052),sm(np.array([nn(a,b,1.,3) for a,b in V[:,:2]]),-.3,.3)),M1());A=pietre((.13,.13,.135),(.24,.235,.23),4,.6)+pietre((.07,.07,.075),(.12,.12,.12),4,.6)
    for i in range(15000):x,y=rg.random(2)*L;inst(A[rg.integers(len(A))],x,y,-.012+.008*rg.random(),.012+.016*rg.random(),3.)
else:   # campurile vazute din avion: 1 unitate = 3 m
    N=46;VP=rg.random((N,2))*L;VC=rg.integers(0,8,N);VA=rg.random(N)*3.14;PAL=np.array([(.40,.32,.11),(.10,.17,.035),(.19,.24,.06),(.46,.39,.18),(.13,.20,.045),(.23,.16,.085),(.30,.30,.10),(.075,.14,.03)])
    def vor(x,y):
        dx=np.abs(x[:,None]-VP[:,0]);dx=np.minimum(dx,L-dx);dy=np.abs(y[:,None]-VP[:,1]);dy=np.minimum(dy,L-dy);d=np.hypot(dx*1.25,dy);o=np.argsort(d,1)[:,:2];a=np.take_along_axis(d,o,1);return o[:,0],a[:,1]-a[:,0]
    riu=lambda x:L*.52+62*np.sin(x/L*6.2832)+26*np.sin(x/L*12.566+1.);dru=lambda y:L*.27+34*np.sin(y/L*6.2832+.6)
    def cf(V):
        x=V[:,0]%L;y=V[:,1]%L;n=np.array([nn(a,b,.02,5,3) for a,b in zip(x,y)]);n2=np.array([nn(a,b,.15,3,5) for a,b in zip(x,y)]);o,e=vor(x+n*14,y+n*9);st=1+.07*np.sin((x*np.cos(VA[o])+y*np.sin(VA[o]))*1.25);c=PAL[VC[o]]*st[:,None];h=sm(e,1.5,5);c=c*h[:,None]+np.array((.07,.10,.03))*(1-h)[:,None];c*=(1+.35*n+.25*n2)[:,None]
        r=np.abs(y-riu(x));w=7+2*np.sin(x/L*18.85);m=sm(r,w+3,w+9);c=c*m[:,None]+np.array((.12,.15,.05))*(1-m)[:,None];m=sm(r,w-1.5,w+.5);c=c*m[:,None]+np.array((.045,.085,.095))*(1-m)[:,None]
        d=np.abs(x-dru(y));m=sm(d,1.5,2.5);return c*m[:,None]+np.array((.30,.29,.27))*(1-m)[:,None]
    teren(lambda x,y:0,1100,cf,M1());D=[copac(i,10,.40,.18,.95,4,.5,2200,*q) for i,q in((3,((.035,.085,.012),(.09,.15,.03))),(8,((.045,.10,.015),(.12,.17,.035))),(13,((.03,.075,.015),(.07,.13,.025))))];n=0
    for i in range(26000):
        x,y=rg.random(2)*L;v=nn(x,y,.006,3,9);o,e=vor(np.array([x+nn(x,y,.02,5,3)*14]),np.array([y+nn(x,y,.02,5,3)*9]));r=abs(y-riu(x));d=abs(x-dru(y))
        if r<10 or d<4:continue
        if v>.20 or (e[0]<3 and rg.random()<.55) or (r<17 and rg.random()<.4) or rg.random()<.0025:inst(D[i%3],x,y,-1,.42+.34*rg.random());n+=1
    zid=mat('z',(.72,.68,.60),None,.9);tg=mat('tg',(.36,.11,.06),(.26,.08,.05),.8,1.)
    for cx,cy in((dru(330)+8,330),(dru(760)+4,760)):
        for i in range(46):
            x=dru(cy)+rg.normal()*26;y=cy+rg.normal()*34
            if abs(x-dru(y))<4.5 or abs(y-riu(x))<16:continue
            A=Ad();w,l,h=1.8,2.6,1.5;A.add([[-w,-l,0],[w,-l,0],[w,l,0],[-w,l,0],[-w,-l,h],[w,-l,h],[w,l,h],[-w,l,h]],[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]);U=Ad();U.add([[-w-.3,-l-.3,h],[w+.3,-l-.3,h],[w+.3,l+.3,h],[-w-.3,l+.3,h],[0,-l-.3,h+1.3],[0,l+.3,h+1.3]],[[0,4,5,3],[4,1,2,5]]);a=rg.random()*3.14
            for ob in(A.obj('z',zid),U.obj('t',tg)):ob.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z');S.collection.objects.link(ob)
    print('copaci',n)
cd=bpy.data.cameras.new('c');k=bpy.data.objects.new('c',cd);S.collection.objects.link(k);S.camera=k;cd.type='ORTHO';cd.ortho_scale=L;cd.clip_end=5000;k.location=(L/2,L/2,1000)
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w_.node_tree.nodes['Background'].inputs[1].default_value=1.0 if K!='aerian' else .7
if K=='aerian':s=bpy.data.lights.new('s','SUN');s.energy=1.3;s.angle=.03;so=bpy.data.objects.new('s',s);so.rotation_euler=Vector((-.62,.50,.62)).to_track_quat('Z','Y').to_euler();S.collection.objects.link(so)
R=S.render;R.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.max_bounces=4;R.resolution_x=R.resolution_y=W;S.view_settings.view_transform='Standard';S.view_settings.exposure=.15;R.filepath=f'out/g_{K}.png';bpy.ops.render.render(write_still=True);print('gata',K)
