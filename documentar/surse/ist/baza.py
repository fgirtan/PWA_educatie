import sys,os
NUME=sys.argv[1];LAT=int(sys.argv[2]);MOS=int(sys.argv[3])
exec(open('oameni.py').read());exec(open('lumi.py').read())
S=veg.start();mat=veg.mat;mesh=veg.mesh
rs=np.random.default_rng(5)
def nz(x,y,f=.1,o=5,s=0):return noise.fractal(Vector((x*f+s,y*f,s*.37)),1.,2.1,o)
def link(o,x=0,y=0,z=0,s=1,r=0,sz=None):
    d=bpy.data.objects.new('i',o.data) if o.users_collection else o
    d.location=(x,y,z);d.scale=(s,s,s*(sz or 1));d.rotation_euler=(0,0,r);S.collection.objects.link(d);return d
def pune(L,x,y,z=0,s=1,r=None,sz=None):
    for o in L:
        d=bpy.data.objects.new('i',o.data);d.location=(x,y,z);d.scale=(s,s,s*(sz or 1));d.rotation_euler=(0,0,rs.random()*6.28 if r is None else r);S.collection.objects.link(d)
def teren(hf,cf,m=None,y0=-12.5,y1=600,nx=260,ny=300,lat=1.0,dx=0):
    t=np.linspace(0,1,ny);Y=-13+.5*((y1+13)/.5)**t;V=[];C=[]
    for y in Y:
        for u in np.linspace(-1,1,nx):
            x=u*(y+13.6)*lat+dx;z=hf(x,y);V.append((x,y,z));C.append(cf(x,y,z))
    i=np.arange(ny-1)[:,None]*nx;j=np.arange(nx-1)[None];F=np.stack([i+j,i+j+1,i+nx+j+1,i+nx+j],-1).reshape(-1,4)
    return mesh('teren',V,F,m or mat('teren',(.82,.82,.82),(1.1,1.1,1.1),.95,7.,.05,attr=True,spec=.1,hz=900),np.array(C),sm=True,link=True)
def mixc(a,b,t):return np.array(a)*(1-t)+np.array(b)*t
def ss(x,a,b):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def iarba_pe(hf,n=1400,y0=-11,y1=16,ok=lambda x,y:1,H=.16,c1=(.05,.12,.02),c2=(.16,.20,.05),R=.14,end=None):
    G=[veg.iarba(60,H,R,c1,c2,sd=i,end=end) for i in range(4)];k=0
    while k<n:
        y=y0+(y1-y0)*rs.random()**1.6;x=(rs.random()*2-1)*(y+13.6)*.9
        k+=1
        if ok(x,y):pune(G[k%4],x,y,hf(x,y),.7+.7*rs.random())
def cub(s,loc,m,rot=0,bev=.02,rx_=0,ry_=0):
    b=bpy.data.meshes.new('c');x,y,z=np.array(s)/2;V=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)];b.from_pydata(V,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);b.materials.append(m);o=bpy.data.objects.new('c',b);o.location=loc;o.rotation_euler=(rx_,ry_,rot);S.collection.objects.link(o)
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2
    return o
def extr(P,h,loc,m,rot=0,bev=.02,V3=None):   # contur XZ, grosime h pe Y
    n=len(P);P=np.array(P,float);V=[(p[0],-h/2,p[1]) for p in P]+[(p[0],h/2,p[1]) for p in P];b=bpy.data.meshes.new('e');b.from_pydata(V,[],[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]);b.materials.append(m);o=bpy.data.objects.new('e',b);o.location=loc;o.rotation_euler=(0,0,rot);S.collection.objects.link(o)
    import bmesh;q=bmesh.new();q.from_mesh(b);bmesh.ops.recalc_face_normals(q,faces=q.faces);q.to_mesh(b);q.free()
    if bev:q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=2
    return o
def str_(P,loc,m,k=40,sm=True,rot=(0,0,0),fn=None,sc=(1,1,1)):   # strung: (raza, z)
    P=np.array(P,float);a=np.arange(k)/k*2*np.pi;V=np.stack([P[:,0,None]*np.cos(a),P[:,0,None]*np.sin(a),np.repeat(P[:,1,None],k,1)],-1)
    if fn:V=fn(V,a)
    i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);o=mesh('str',V,F,m,sm=sm,link=True);o.location=loc;o.rotation_euler=rot;o.scale=sc;return o
def tb(P,R,m,k=10,fine=0):
    P=np.array(P,float)
    if fine:
        Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
        for i in range(1,len(Q)-2):
            for t in np.linspace(0,1,8,endpoint=False):o.append(.5*((2*Q[i])+(-Q[i-1]+Q[i+1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(-Q[i-1]+3*Q[i]-3*Q[i+1]+Q[i+2])*t**3))
        P=np.array(o+[P[-1]])
    R=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(np.atleast_1d(R))),np.atleast_1d(R)) if np.ndim(R) else np.full(len(P),R);V,F=veg.tub(P,R,k);n=len(V);o=mesh('tb',V,F,m,sm=True,link=True);
    for e,c in((0,P[0]),(n-k,P[-1])):mesh('cap',np.vstack([V[e:e+k],c]),[[i,(i+1)%k,k,k] for i in range(k)],m,link=True)
    return o
def bol(r,loc,m,k=.25,f=2.,sd=0,sc=(1,1,1),sub=4):
    import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=sub,radius=1)
    for v in b.verts:p=v.co.copy();v.co=Vector((p.x*sc[0],p.y*sc[1],p.z*sc[2]))*r*(1+k*noise.fractal(p*f+Vector((sd*3.1,sd,0)),1,2,5))
    me=bpy.data.meshes.new('b');b.to_mesh(me);b.free();me.materials.append(m);[setattr(p,'use_smooth',True) for p in me.polygons];o=bpy.data.objects.new('b',me);o.location=loc;S.collection.objects.link(o);return o
def zid(c,c2,mor=(.45,.42,.37),w=.5,h=.22,r=.9,bump=.02,hz=0):   # zidarie: rosturi reale prin relief
    m=mat('zid',c,c2,r,3.,0);N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],s.inputs[0]);a=N.new('ShaderNodeMath');L.new(s.outputs[0],a.inputs[0]);L.new(s.outputs[1],a.inputs[1]);q=N.new('ShaderNodeCombineXYZ');L.new(a.outputs[0],q.inputs[0]);L.new(s.outputs[2],q.inputs[1]);b=N.new('ShaderNodeTexBrick');L.new(q.outputs[0],b.inputs['Vector']);b.inputs['Scale'].default_value=1;b.inputs['Brick Width'].default_value=w;b.inputs['Row Height'].default_value=h;b.inputs['Mortar Size'].default_value=h*.07;b.inputs['Mortar Smooth'].default_value=.4;b.inputs['Color1'].default_value=(*c,1);b.inputs['Color2'].default_value=(*c2,1);b.inputs['Mortar'].default_value=(*mor,1)
    t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.3;t.inputs['Detail'].default_value=8;L.new(g.outputs['Position'],t.inputs['Vector']);x=N.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='OVERLAY';x.inputs[0].default_value=.7;L.new(b.outputs[0],x.inputs[6]);L.new(t.outputs[0],x.inputs[7]);L.new(x.outputs[2],P.inputs['Base Color'])
    u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=bump;u.invert=True;L.new(b.outputs[1],u.inputs['Height']);t2=N.new('ShaderNodeTexNoise');t2.inputs['Scale'].default_value=18;t2.inputs['Detail'].default_value=6;L.new(g.outputs['Position'],t2.inputs['Vector']);u2=N.new('ShaderNodeBump');u2.inputs['Distance'].default_value=bump*.5;L.new(t2.outputs[0],u2.inputs['Height']);L.new(u.outputs[0],u2.inputs['Normal']);L.new(u2.outputs[0],P.inputs['Normal']);return m
LEMN=lambda c=(.16,.09,.045),c2=(.28,.17,.09):mat('lemn',c,c2,.8,6.,.012,stretch=(1,1,.12))
LEMNX=lambda c=(.16,.09,.045),c2=(.28,.17,.09):mat('lemnx',c,c2,.8,6.,.012,stretch=(.12,1,1))
PAI=lambda:mat('pai',(.24,.17,.07),(.46,.35,.16),.95,26.,.05,stretch=(1,1,.10))
PIATRA=lambda c=(.20,.18,.155),c2=(.38,.35,.30),sc=1.6:mat('piatra',c,c2,.9,sc,.05)
LUT=lambda:mat('lut',(.38,.25,.14),(.52,.37,.22),.95,2.,.03)
def gata(x=0,z=1.7,y=-11.2,lens=28,sh=.046,w=None,exp=.05,tr=True,asp=2.6):
    c=camera((x,y,z),(x,y+10,z),lens);c.data.shift_y=sh;W=w or LAT
    if os.environ.get('FATA'):   # doar planul din fata (oamenii), ca sa treaca lucrurile prin spatele lor
        bpy.context.view_layer.update();lim=float(os.environ['FATA'])
        for o in list(S.objects):
            if o.type=='MESH':
                B_=[(o.matrix_world@Vector(c)).y for c in o.bound_box];X_=[(o.matrix_world@Vector(c)).x for c in o.bound_box]
                if max(B_)>lim or o.name.startswith(('teren','plan','iarba')) or max(X_)-min(X_)>16:bpy.data.objects.remove(o)
        rend('out/%s_f.png'%NUME,W,int(W/asp),MOS,True,exp);print('gata',NUME+'_f');sys.exit()
    rend('out/%s.png'%NUME,W,int(W/asp),MOS,tr,exp);print('gata',NUME)
def foc_lemne(x,y,z=0,s=1):
    L=LEMN((.02,.014,.01),(.09,.055,.03));pi=PIATRA((.10,.09,.085),(.24,.22,.20),4.)
    for i in range(9):a=i/9*6.283;bol(.15*s,(x+.52*s*math.cos(a),y+.52*s*math.sin(a),z+.05*s),pi,.3,1.6,i,(1,1,.75),3)
    for i in range(6):a=i/6*6.283+.3;tb([(x+.45*s*math.cos(a),y+.45*s*math.sin(a),z+.05*s),(x+.05*math.cos(a+1),y+.05*math.sin(a+1),z+.34*s)],[.055*s,.04*s],L,8)
    e=mat('jar',(1,.22,.02),None,.9);e.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.25,.03,1);e.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=5
    for i in range(30):a=rs.random()*6.28;r=.28*s*rs.random()**.5;bol(.035*s,(x+r*math.cos(a),y+r*math.sin(a),z+.04*s),e,.3,2,i,sub=1)
SEZ={'upperleg01.L':(.35,-.12,1),'upperleg01.R':(-.35,-.12,1),'lowerleg01.L':(-.30,-1,.10),'lowerleg01.R':(.30,-1,.10),'upperarm01.L':(.25,-.85,.45),'lowerarm01.L':(-.25,-.15,1),'upperarm01.R':(-.25,-.85,.45),'lowerarm01.R':(.25,-.15,1)}
TURC={'upperleg01.L':(.9,-.12,.75),'upperleg01.R':(-.9,-.12,.75),'lowerleg01.L':(-1,-.22,.30),'lowerleg01.R':(1,-.22,.30),'upperarm01.L':(.35,-.8,.5),'lowerarm01.L':(-.35,-.25,1),'upperarm01.R':(-.35,-.8,.5),'lowerarm01.R':(.35,-.25,1)}
BLAN=[((.20,.12,.06),(.10,.06,.035)),((.28,.18,.09),(.13,.08,.045)),((.13,.085,.055),(.22,.13,.07))]
def vanator(x,y,rot,i=0,**k):
    a,b=BLAN[i%3];d=dict(camasa=a,pant=b,blana=1,lat=.022,fusta=a,fc=.66,poala=.38,ampl=.5,barba=.6,par_l=.13,piele=(.46,.27,.17),incalt=(.09,.055,.03),rot=rot,sd=i);d.update(k);return om(x,y,**d)
PX={}
def pix(**k):   # puncte 3D -> fractii de imagine, pentru ce se misca in aplicatie
    from bpy_extras.object_utils import world_to_camera_view as w
    S.render.resolution_x=LAT;S.render.resolution_y=int(LAT/2.6);bpy.context.view_layer.update()
    for n,p in k.items():q=w(S,S.camera,Vector(p));PX[n]=[round(q.x,4),round(1-q.y,4)]
    json.dump(PX,open('out/%s.px.json'%NUME,'w'));print(PX)
APA=lambda c=(.012,.045,.05),b=.05,sc=1.2:_apa(c,b,sc)
def _apa(c,b,sc):
    m=mat('apa',c,None,.06,spec=.6);N=m.node_tree.nodes;L=m.node_tree.links;g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,1.6,1);L.new(g.outputs['Position'],mp.inputs[0]);t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=7;L.new(mp.outputs[0],t.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Distance'].default_value=b;L.new(t.outputs[0],u.inputs['Height']);L.new(u.outputs[0],N['Principled BSDF'].inputs['Normal']);return m
def plan(x0,x1,y0,y1,z,m):return mesh('plan',[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[[0,1,2,3]],m,link=True)
def om_(x,y,rot,c,**k):   # haina lunga (roba, chiton, toga)
    d=dict(camasa=c,fusta=c,fc=.80,poala=.06,rot=rot);d.update(k);return om(x,y,**d)
def om_s(x,y,rot,c,c2,**k):   # tunica scurta + pantaloni
    d=dict(camasa=c,pant=c2,fusta=c,fc=.80,poala=.44,ampl=.5,rot=rot);d.update(k);return om(x,y,**d)
def frac(x,y,s,rot=0,m=None):pass
def casa_g(x,y,L,l,h,hr,mp,ma,rot=0,str_ea=.45,usa=1,fer=(),bir=None,gros=.22,hz=0):
    """casa dreptunghiulara cu doua ape; fatada lunga spre -y inainte de rotire"""
    c,s=math.cos(rot),math.sin(rot);W_=lambda a,b,z:(x+a*c-b*s,y+a*s+b*c,z)
    extr([(-l/2,0),(l/2,0),(l/2,h),(0,h+hr),(-l/2,h)],L,(x,y,0),mp,rot+math.pi/2,.03)
    e=str_ea;u=math.atan2(hr,l/2);d=(l/2+e)/math.cos(u)
    for sg in(-1,1):cub((L+2*e,d,gros),W_(0,sg*(l/2+e)/2,h+hr-(l/2+e)/2*math.tan(u)+gros*.6),ma,rot,.06,rx_=-sg*u)
    du=LEMN((.07,.04,.02),(.16,.09,.045));ng=mat('ng',(.012,.010,.008),None,.5)
    if usa:cub((1.0,.1,1.9),W_(-L*.12,-l/2,.95),du,rot,.02);cub((1.25,.07,.14),W_(-L*.12,-l/2-.03,1.97),du,rot)
    for f in fer:cub((.66,.08,.66),W_(f,-l/2,h*.58),ng,rot);[cub(q,W_(f+a,-l/2-.03,h*.58+b),du,rot) for q,a,b in(((.82,.07,.08),0,.37),((.82,.07,.08),0,-.37),((.08,.07,.8),-.37,0),((.08,.07,.8),.37,0),((.04,.05,.7),0,0))]
    return W_
def oaie(x,y,rot,s=1,c=(.62,.56,.46)):
    l=mat('lana',tuple(np.array(c)*.8),c,1,30,.02);f=mat('fata',(.05,.04,.035),None,.8);a=math.radians(rot);R=lambda p:(x+(p[0]*math.cos(a)-p[1]*math.sin(a))*s,y+(p[0]*math.sin(a)+p[1]*math.cos(a))*s,p[2]*s)
    o=bol(.40*s,R((0,0,.62)),l,.22,5,x,(1.45,.85,.85),5);o.rotation_euler=(0,0,a);o=bol(.20*s,R((.52,0,.86)),l,.2,5,y,sub=4);h=bol(.125*s,R((.68,0,.84)),f,.05,2,0,(1.5,.8,.95),3);h.rotation_euler=(0,.5,a)
    for p in((-.33,-.16),(-.33,.16),(.33,-.16),(.33,.16)):tb([R((*p,.5)),R((*p,0))],[.05*s,.035*s],f,8)
    for g in(-1,1):o=bol(.07*s,R((.57,g*.14,.90)),f,0,1,0,(.5,1.5,.5),2);o.rotation_euler=(0,0,a)
def oala(x,y,z,s,c=(.45,.20,.09),f=0,pict=0):
    P=[(.001,0),(.13,.0),(.20,.08),(.30,.24),(.32,.36),(.26,.50),(.15,.60),(.13,.66),(.17,.72),(.15,.72),(.11,.66),(.11,.6)] if f==0 else ([(.001,0),(.10,0),(.14,.10),(.30,.34),(.33,.46),(.24,.58),(.20,.62),(.24,.68),(.22,.68)] if f==1 else [(.001,0),(.12,0),(.13,.03),(.30,.16),(.34,.26),(.32,.26),(.27,.16),(.001,.06)])
    P=np.array(P);t=np.linspace(0,1,70);i=np.linspace(0,len(P)-1,70);P=np.c_[np.interp(i,range(len(P)),P[:,0]),np.interp(i,range(len(P)),P[:,1])]
    from scipy.ndimage import gaussian_filter1d as g1;P=g1(P,1.6,axis=0,mode='nearest');P[0,0]=.001;k=90;a=np.arange(k)/k*2*np.pi;V=np.stack([P[:,0,None]*np.cos(a),P[:,0,None]*np.sin(a),np.repeat(P[:,1,None],k,1)],-1);C=np.tile(np.array(c),(70,k,1)).astype(float)
    if pict:   # spirale Cucuteni: rosu si negru pe fond crem
        zz=V[...,2];r=np.hypot(((a*3/6.283)%1-.5)*.62,zz-.36);ph=np.arctan2(zz-.36,((a*3/6.283)%1-.5)*.62);sp=np.sin(r*70-ph);C[:]=(.62,.48,.30);C[(sp>.25)&(r<.26)]=(.34,.07,.03);C[(sp<-.72)&(r<.26)]=(.04,.025,.02);C[np.abs(zz-.09)<.014]=(.34,.07,.03);C[np.abs(zz-.60)<.014]=(.04,.025,.02)
    i=np.arange(69)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);m=bpy.data.materials.get('ceram') or mat('ceram',(.85,.85,.85),(1,1,1),.6,8,.006,attr=True);o=mesh('oala',V.reshape(-1,3),F,m,C.reshape(-1,3),sm=True,link=True);o.location=(x,y,z);o.scale=(s,s,s);return o
def deal(a=14,b=22,f=.010,s=0,y0=40,y1=300):return lambda x,y:.06*nz(x,y,.4)+ss(y,y0,y1)*(a+b*nz(x,y,f,5,s))
def verde(x,y,a=(.05,.085,.022),b=(.10,.13,.04),f=.35,s=0):return mixc(a,b,min(1,max(0,.5+.6*nz(x,y,f,5,s))))
IARBA=dict(c1=(.05,.11,.02),c2=(.14,.18,.045))
