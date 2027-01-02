# iss.py latime mostre : interiorul unui modul al Statiei Spatiale (rafturi, panouri, balustrade, cabluri, lumini)
import sys,math,numpy as np
W0,SM0=int(sys.argv[1]),int(sys.argv[2])
src=open('/tmp/claude-0/s/434669723484/scratchpad/ob/fac.py').read();sys.argv=['x','100','1'];exec(src[:src.index("\nfor n in NM:")])
W,SM=W0,SM0
S=reset();rg=np.random.default_rng(7)
AL=mat((.66,.67,.66),.55,c2=(.60,.61,.60),sc=2);AL2=mat((.52,.53,.53),.5);CR=mat((.70,.66,.56),.75,c2=(.64,.60,.50),sc=9,bump=.15);N_=mat((.03,.035,.04),.45);AB=mat((.04,.13,.36),.35,coat=.4);ECR=mat((.02,.09,.16),.15,emi=.0,coat=1);GR=mat((.24,.26,.28),.5);V=mat((.05,.5,.18),.4,emi=3);PO=mat((.8,.35,.03),.4,emi=2);GAL=mat((.62,.44,.06),.5)
# peretele: 7 rafturi x 2 randuri, fiecare cu panou propriu
def balus(x,z,l,ver=0):
    P=[(0,0,0),(0,-.16,.0),(0,-.18,0)];a=(x,-.02,z);b=(x+(0 if ver else l),-.02,z+(l if ver else 0));q=lambda p:(p[0],-.20,p[2]);tub([a,q(a)],.022,AL2,8);tub([b,q(b)],.022,AL2,8);tub([q(a),q(b)],.032,AB,10)
for i in range(8):
    x=-7+2.0*i
    for z,h in((.95,1.72),(2.85,1.90),(4.72,1.66)):
        k=((0,1,2,4,3,0,1,2),(2,5,1,0,4,2,0,5),(1,3,4,2,1,4,3,0))[0 if z<1.5 else 1 if z<3.5 else 2][i];M=[AL,CR,AL,AL,CR,AL][k];cutie((1.92,.16,h),M,(x,.08,z),bev=.05)
        for dx in(-.86,.86):
            for dz in(-h/2+.1,h/2-.1):strung([(.001,.02),(.030,.02),(.036,0)],AL2,loc=(x+dx,-.005,z+dz),rot=(math.pi/2,0,0),k=16)
        if k in(0,3):   # raft cu aparate
            cutie((1.55,.10,.50),GR,(x,-.02,z+.36),bev=.02);cutie((.62,.04,.38),ECR,(x-.40,-.08,z+.36),bev=.02)
            for j in range(5):tub([(x-.66+.12*j,-.105,z+.22+.05*math.sin(j*1.9)),(x-.54+.12*j,-.105,z+.22+.05*math.sin((j+1)*1.9)+.1*(j==2))],.007,V,5)
            for j in range(6):strung([(.001,.03),(.03,.03),(.035,0)],[V,PO,AL2][j%3],loc=(x+.12+.2*(j%3),-.07,z+.46-.2*(j//3)),rot=(math.pi/2,0,0),k=16)
            cutie((1.55,.08,.44),AL2,(x,-.01,z-.30),bev=.02);[cutie((.05,.03,.34),N_,(x-.6+.15*j,-.06,z-.30),bev=.01) for j in range(9)]
        elif k in(1,4):   # husa moale cu chingi
            bila(1,CR,(x,-.02,z),(.84,.14,h*.43),k=.02,f=1.5,sub=5)
            for dx in(-.35,.35):tub([(x+dx,-.02,z-h*.46),(x+dx,-.155,z-h*.25),(x+dx,-.175,z),(x+dx,-.155,z+h*.25),(x+dx,-.02,z+h*.46)],.022,GR,6);cutie((.14,.05,.10),AL2,(x+dx,-.19,z+.12),bev=.01)
        elif k==2:
            cutie((1.5,.05,h*.72),AL2,(x,-.02,z),bev=.03);cutie((.5,.03,.18),mat((.72,.74,.76),.5),(x-.35,-.055,z+h*.22),bev=.01);[cutie((.32,.01,.016),N_,(x-.35,-.073,z+h*.22+.05-.045*j),bev=0) for j in range(3)]
            for j in range(4):cutie((.50,.03,.04),GR,(x+.30,-.055,z-.22+.10*j),bev=.01)
        else:cutie((1.3,.04,.05),GAL,(x,-.02,z+h*.34),bev=.01)
    if i%2==0:balus(x-.6,1.86,1.2)
    if i%3==1:balus(x+.98,2.3,1.1,1)
for z in(3.84,):[balus(x,z,1.5) for x in(-6.5,-2.2,2.6)]
# tavan si podea in perspectiva
for z,dz in((5.75,1),(-.02,-1)):
    for i in range(8):
        x=-7+2.0*i
        for y in(-.75,-2.35):cutie((1.92,1.52,.14),[AL,AL2,CR][(i+(y<-1))%3],(x,y,z+dz*.07),bev=.04)
        if dz>0:cutie((1.5,.26,.06),mat((1,.97,.90),.4,emi=9),(x,-.55,z-.02),bev=.02)
        else:balus(x-.6,.14,1.2)
for c,(z0,am) in zip((mat((.04,.12,.32),.5),mat((.75,.74,.70),.5),mat((.55,.10,.03),.5)),((3.98,.10),(3.90,.14),(1.92,.08))):tub([(x,-.12-.05*math.sin(x*3),z0+am*math.sin(x*1.3+z0)) for x in np.linspace(-8,8,40)],.032,c,8)
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[1].default_value=.35;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.8,.88,1,1)
for p,e,s in(((-4,-5,5),240,3),((4.5,-5,4.6),200,3)):
    L=bpy.data.lights.new('l','AREA');L.energy=e;L.size=s;o=bpy.data.objects.new('l',L);o.location=p;o.rotation_euler=(Vector(p)-Vector((0,0,2.4))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(o)
cd=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',cd);S.collection.objects.link(c);S.camera=c;c.location=(0,-11.5,2.86);c.rotation_euler=(math.pi/2,0,0);cd.lens=33.5
r=S.render;r.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;r.resolution_x=W;r.resolution_y=int(W*.56);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';r.filepath='iss_in.png';bpy.ops.render.render(write_still=True);print('gata iss')
