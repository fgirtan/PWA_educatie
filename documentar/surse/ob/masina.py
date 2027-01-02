# masina.py <latime px> <mostre> : berlina compacta vazuta din lateral; suprafata = relief y(x,z) din curbe + campuri de distanta (muchii, geamuri, usi)
import bpy,sys,math,json,numpy as np
from mathutils import Vector
W,SM=int(sys.argv[1]),int(sys.argv[2]);CE=sys.argv[3:]
def cr(P,x):   # curba neteda monotona (PCHIP)
    from scipy.interpolate import PchipInterpolator as Q
    P=np.array(P);return Q(P[:,0],P[:,1])(x)
XR,XF,RW=-1.27,1.29,.327
TOP=[(-2.20,.60),(-2.17,.86),(-2.08,.95),(-1.80,.985),(-1.52,1.03),(-1.05,1.30),(-.62,1.435),(-.15,1.475),(.25,1.45),(.62,1.32),(1.00,1.06),(1.12,.985),(1.45,.93),(1.85,.84),(2.10,.72),(2.20,.56),(2.235,.45)]
BOT=[(-2.20,.42),(-2.05,.30),(-1.7,.22),(0,.185),(1.7,.20),(2.05,.24),(2.19,.33),(2.235,.43)]
NX,NZ=(1500,560) if W>500 else (700,260)
x=np.linspace(-2.235,2.235,NX);z=np.linspace(.16,1.50,NZ);X,Z=np.meshgrid(x,z)
top=cr(TOP,np.clip(x,-2.2,2.235));bot=cr(BOT,np.clip(x,-2.2,2.235))
# inaltimea pe fiecare coloana: v 0..1 intre bot si top (grila mulata pe siluete => muchii curate)
v=np.linspace(0,1,NZ)[:,None];v=.5-.5*np.cos(v*np.pi)*(.55)+(v-.5)*.45;v=(v-v.min())/(v.max()-v.min());Z=bot+(top-bot)*v;X=np.repeat(x[None],NZ,0)
def seg(px,pz,a,b):
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((px-a[0])*d[0]+(pz-a[1])*d[1])/(d@d),0,1);return np.hypot(px-a[0]-t*d[0],pz-a[1]-t*d[1])
def poli(px,pz,P):   # distanta cu semn la poligon (negativ inauntru)
    d=np.full(px.shape,9.);ins=np.zeros(px.shape,bool);n=len(P)
    for i in range(n):
        a,b=P[i],P[(i+1)%n];d=np.minimum(d,seg(px,pz,a,b));c=(a[1]>pz)!=(b[1]>pz);ins^=c&(px<(b[0]-a[0])*(pz-a[1])/((b[1]-a[1]) or 1e-9)+a[0])
    return np.where(ins,-d,d)
ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1))
belt=cr([(-2.2,.86),(-1.6,.965),(0,.935),(1.1,.90),(2.2,.72)],X)
# latimea caroseriei: burta la nivelul umarului, ingustare spre capete, cabina inclinata spre interior
wd=.86-.05*ss(1.3,2.2,X)**1.0-.22*np.clip((np.abs(X)-1.75)/.5,0,1)**2.4-.10*ss(-1.7,-2.2,X)
zz=(Z-bot)/(belt-bot);low=1-.10*np.clip((.35-zz)/.35,0,1)**1.6-.045*np.clip((zz-.55)/.45,0,1)**2
Y=wd*low
cab=np.clip((Z-belt)/(1.475-.935),0,1.2);Y=np.where(Z>belt,wd*.955-.30*cab-.03*cab**2,Y)
# rotunjirea spre acoperis / capota si spre praguri
de=(top-Z);Y-=.34*np.clip(1-de/.13,0,1)**2.2;Y-=.10*np.clip(1-(Z-bot)/.07,0,1)**2
Y-=.55*np.clip((np.abs(X)-2.02)/.215,0,1)**2.6
# linia umarului si o muchie fina pe usi
um=cr([(-2.2,.80),(-1.5,.87),(0,.84),(1.3,.80),(2.2,.66)],X);Y+=.018*np.exp(-((Z-um)/.02)**2)*ss(2.1,1.7,np.abs(X));lj=cr([(-1.0,.40),(0,.37),(1.0,.34)],np.clip(X,-1,1));Y-=.016*ss(.05,0,np.abs(Z-lj-.03))*ss(1.05,.8,np.abs(X))
# aripi evazate peste roti
for c in(XR,XF):
    r=np.hypot(X-c,Z-RW);Y+=.040*np.exp(-((r-.43)/.07)**2)*(Z<.95)
# geamuri: trei poligoane, ingustate; rama neagra
GE=[[(-1.28,.985),(-.72,.965),(-.72,1.355),(-.98,1.27),(-1.20,1.11)],[(-.67,.962),(.17,.945),(.17,1.395),(-.30,1.408),(-.67,1.365)],[(.25,.943),(1.00,.925),(.92,1.03),(.56,1.29),(.25,1.385)]]
dg=np.min([poli(X,Z,P) for P in GE],0);du=poli(X,Z,[(-1.36,.965),(1.10,.905),(.95,1.045),(.58,1.325),(.25,1.425),(-.30,1.445),(-.74,1.395),(-1.02,1.30),(-1.26,1.13)])
Y-=.012*ss(.004,-.006,du);Y-=.010*ss(.002,-.006,dg)
# rosturi: usi, capac benzina, capota, portbagaj, bare
def rost(P,w=.0042,ad=.02):
    global Y
    d=np.min([seg(X,Z,a,b) for a,b in zip(P,P[1:])],0);Y=Y-ad*ss(w*1.6,w*.4,d);return d
def arc(c,r,a0,a1,n=14):return [(c[0]+r*math.cos(a),c[1]+r*math.sin(a)) for a in np.linspace(a0,a1,n)]
R=[rost([(.21,1.43),(.21,.93),(.20,.30),(.22,.265)]),rost([(1.07,.90),(1.075,.62),(.98,.40),(.90,.265)]),rost([(.90,.265),(.22,.262),(-.68,.265)]),rost([(-.70,1.39),(-.70,.95),(-.72,.66),(-.80,.50),(-.90,.36),(-.90,.265),(-.68,.265)]),rost([(1.10,.90),(1.5,.872),(1.95,.765)]),rost([(1.66,.50),(1.80,.60),(1.90,.63)]),rost([(-1.66,.52),(-1.9,.62),(-2.16,.66)]),rost([(-1.85,.965),(-1.95,.88),(-2.17,.85)])]
cap=np.abs(np.maximum(np.abs(X+1.55)-.07,np.abs(Z-.80)-.06));Y-=.012*ss(.006,.002,cap)
# manere
for hx in(.07,-.60):
    q=((X-hx)/.085)**2+((Z-.80)/.024)**2;Y-=.020*ss(1.6,.7,((X-hx)/.10)**2+((Z-.80)/.040)**2);Y+=.046*ss(1.0,.55,q)
far=poli(X,Z,[(1.72,.70),(1.98,.705),(2.15,.60),(2.17,.545),(1.96,.585),(1.78,.64)]);stop=poli(X,Z,[(-2.19,.90),(-1.90,.915),(-1.84,.83),(-1.98,.76),(-2.19,.74)])
Y-=.010*ss(.008,.0,np.abs(far))+.010*ss(.008,0,np.abs(stop));cer=poli(X,Z,[(1.98,.36),(2.13,.38),(2.13,.44),(1.98,.44)]);Y-=.03*ss(.004,-.01,cer)
# materiale (0 vopsea,1 sticla,2 negru,3 far,4 stop,5 semnal)
M=np.zeros(X.shape,int);M[du<0]=2;M[dg<0]=1;M[far<0]=3;M[stop<0]=4;M[(stop<0)&(Z<.79)]=5;M[cer<0]=2;M[Z<bot+.035]=2
arch=np.minimum(np.hypot(X-XR,Z-RW-.0),np.hypot(X-XF,Z-RW));Ra=.392;gol=arch<Ra;Y-=.02*ss(.02,0,arch-Ra)
def reset():bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
def bsdf(n,c,r,met=0,coat=0,tr=0,emi=0,alpha=1):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for k,q in {'Base Color':(*c,1),'Roughness':r,'Metallic':met,'Coat Weight':coat,'Coat Roughness':.03,'Transmission Weight':tr,'Alpha':alpha}.items():b.inputs[k].default_value=q
    if emi:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=emi
    return m
def plasa(V,F,mi,ms,sm=True):
    me=bpy.data.meshes.new('o');me.vertices.add(len(V));me.vertices.foreach_set('co',V.astype(np.float32).ravel());k=len(F[0]);me.loops.add(len(F)*k);me.polygons.add(len(F));me.loops.foreach_set('vertex_index',np.asarray(F,np.int32).ravel());me.polygons.foreach_set('loop_start',np.arange(0,len(F)*k,k,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(len(F),k,np.int32))
    for m in ms:me.materials.append(m)
    me.polygons.foreach_set('material_index',np.asarray(mi,np.int32));me.update();me.validate();me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);return o
def rev(P,m,loc,k=128,C=None):   # strunjire in jurul axei Y
    P=np.array(P,float);a=np.arange(k)/k*2*np.pi;V=np.stack([P[:,0,None]*np.cos(a),np.repeat(P[:,1,None],k,1),P[:,0,None]*np.sin(a)],-1).reshape(-1,3)+loc;i=np.arange(len(P)-1)[:,None]*k;j=np.arange(k)[None];F=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4);return plasa(V,F,np.zeros(len(F)),[m])
def scena(S,c,r,sc,w,h,f,hdr='park'):
    cd=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',cd);S.collection.objects.link(o);S.camera=o;cd.type='ORTHO';cd.ortho_scale=sc;o.location=(c[0],-8,c[1]);o.rotation_euler=(math.pi/2,0,0)
    wl=bpy.data.worlds.new('w');S.world=wl;wl.use_nodes=True;nt=wl.node_tree;e=nt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(f'/home/user/pwa_educatie/documentar/l/{hdr}.hdr');mp=nt.nodes.new('ShaderNodeMapping');tc=nt.nodes.new('ShaderNodeTexCoord');mp.inputs['Rotation'].default_value=(0,0,r);nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.8
    for E,loc,s in((260,(-2.5,-3.5,5),3.5),(70,(3.5,-4,1.5),2)):
        L=bpy.data.lights.new('l','AREA');L.energy=E;L.size=s;q=bpy.data.objects.new('l',L);q.location=(loc[0]+c[0],loc[1],loc[2]+c[1]-.8);q.rotation_euler=(Vector(q.location)-Vector((c[0],0,c[1]))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(q)
    q=S.render;q.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;q.film_transparent=True;q.resolution_x=w;q.resolution_y=h;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';q.image_settings.color_mode='RGBA';q.filepath=f'out/{f}.png';bpy.ops.render.render(write_still=True);json.dump({'w':w,'h':h},open(f'out/{f}.json','w'));print('gata',f)
def caroserie(nume,col,sect=False):
    S=reset();vop=bsdf('v',col,.28,.35,1);st=bsdf('g',(.012,.02,.025),.03,0,1,0,0,.42);ng=bsdf('n',(.012,.012,.014),.45);fr=bsdf('f',(.75,.80,.86),.06,.6,1);sp=bsdf('s',(.42,.008,.01),.1,0,1);sm=bsdf('o',(.80,.28,.02),.12,0,1)
    V=np.stack([X,-Y,Z],-1).reshape(-1,3);I=np.arange(NX*NZ).reshape(NZ,NX);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);c=(gol[:-1,:-1]&gol[1:,1:]&gol[:-1,1:]&gol[1:,:-1]).ravel();plasa(V,F[~c],M[:-1,:-1].ravel()[~c],[vop,st,ng,fr,sp,sm])
    # oglinda, pasajele rotilor, proiectorul farului
    b=bpy.data.meshes.new('m');import bmesh;q=bmesh.new();bmesh.ops.create_uvsphere(q,u_segments=40,v_segments=24,radius=1);q.to_mesh(b);b.materials.append(vop);[setattr(p,'use_smooth',True) for p in b.polygons];o=bpy.data.objects.new('m',b);o.scale=(.105,.09,.068);o.location=(.93,-.97,.985);S.collection.objects.link(o)
    for cx in(XR,XF):
        rev([(Ra+.004,-.86),(Ra+.004,-.35),(.001,-.35)],ng,(cx,0,RW))
    for cx in(1.90,2.02):rev([(.001,-.70),(.03,-.715),(.045,-.72),(.05,-.70)],bsdf('p',(.9,.92,.95),.05,1),(cx,0,.635-(cx-1.9)*.35),48)
    scena(S,(0,.80),1.2,4.60,W,int(W*.315),nume)
def roata():
    S=reset();ca=bsdf('c',(.018,.018,.02),.72);al=bsdf('a',(.62,.64,.67),.26,1,.5);ng=bsdf('n',(.02,.02,.022),.5);fe=bsdf('d',(.34,.34,.36),.32,1)
    rev([(.325,.10),(.327,.0),(.326,-.085),(.318,-.105),(.300,-.118),(.262,-.122),(.236,-.112),(.226,-.100)],ca,(0,0,0),256)
    for r in(.246,.292,.312):rev([(r-.0025,-.1215 if r<.3 else -.112),(r,-.1255 if r<.3 else -.116),(r+.0025,-.1215 if r<.3 else -.112)],ca,(0,0,0),256)
    rev([(.232,-.098),(.236,-.114),(.226,-.116),(.217,-.104),(.212,-.06),(.210,.05)],al,(0,0,0),256);rev([(.001,.0),(.205,.0),(.205,.02)],ng,(0,.03,0));rev([(.001,-.01),(.145,-.01),(.15,.0)],fe,(0,0,0))
    import bmesh
    for i in range(5):   # spite duble, rotunjite
        a=i/5*2*math.pi+math.pi/2
        for s in(-1,1):
            P=[];n=20
            for u in np.linspace(0,1,n):r=.045+.178*u;w=.030+.004*math.cos(u*6.28);o=s*(.016+.030*u);P.append((r,o,w,-.095-.020*math.sin(math.pi*u)*.6))
            V=[];k=12
            for r,o,w,y in P:
                for t in np.linspace(0,2*math.pi,k,endpoint=False):
                    l=o+w*.5*math.copysign(abs(math.cos(t))**.6,math.cos(t));h=y-.012*math.copysign(abs(math.sin(t))**.6,math.sin(t));V.append((r*math.cos(a)-l*math.sin(a),h,r*math.sin(a)+l*math.cos(a)))
            V=np.array(V);I=np.arange(n*k).reshape(n,k);F=np.stack([I[:-1],np.roll(I[:-1],-1,1),np.roll(I[1:],-1,1),I[1:]],-1).reshape(-1,4);plasa(V,F,np.zeros(len(F)),[al])
        rev([(.001,-.108),(.008,-.108),(.0095,-.100),(.0095,-.09)],fe,(.032*math.cos(a+.63),0,.032*math.sin(a+.63)),20)
    rev([(.001,-.122),(.020,-.1215),(.030,-.119),(.034,-.114),(.050,-.112),(.062,-.09)],al,(0,0,0),96)
    scena(S,(0,0),1.2,.66,W//4,W//4,'auto_roata')
if 'roata' in CE:roata()
if 'rosu' in CE:caroserie('auto_rosu',(.42,.018,.015))
if 'verde' in CE:caroserie('auto_verde',(.02,.20,.13))
