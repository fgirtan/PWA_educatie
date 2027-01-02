# speciile umane: corp MakeHuman (CC0) cu proportii si craniu modificate dupa specie, blana din fire, mers din cadre
import sys,json,math,numpy as np,os
a_=open('/tmp/claude-0/s/434669723484/scratchpad/ist/oameni.py').read()
a_=a_.replace("G[i]=np.eye(3) if jos==0 else Gp","G[i]=rx(PIC[k[-2:]])").replace("return bu,mn,T([hh])[0]","return bu,mn,dict(V=V,V0=V0s,T=T,us=us,N=N,hm=hm,u=u,q=q,ax=ax,o=o0,HT=HT,G=G,H=H,hd=hd,s=s,y0=y0,P=P,RR=(R,Rz))").replace("o.modifiers.new('s','SUBSURF').render_levels=1;bu.append(o)","o.modifiers.new('s','SUBSURF').render_levels=1;bu.append(o);o0=o",1)
a_=a_.replace("        else:G[i]=Gp\n","        elif b[:6]=='finger' and b[6]!='1':G[i]=Gp@rax((J('finger5-1'+k[-2:])-J('finger2-1'+k[-2:]))*(1 if k[-1]=='L' else -1),CURL[k[-2:]])\n        else:G[i]=Gp\n",1).replace("k=np.array([noise.noise(Vector((*(V0s[i]*60),))) for i in np.nonzero(mh)[0]]);C[mh]","MASC['par']=mh.copy();k=np.array([noise.noise(Vector((*(V0s[i]*60),))) for i in np.nonzero(mh)[0]]);C[mh]").replace("C[mb]=","MASC['barba']=mb.copy();C[mb]=").replace("C[m]=camasa;D[m]=lat;","C[m]=camasa;D[m]=lat;MASC['haina']=m.copy();").replace('gat+.015*h','gat+.035*h')
MASC={};CURL={'.L':.5,'.R':.5}
def rax(a,t):
    a=np.asarray(a,float)/np.linalg.norm(a);X=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*X+(1-math.cos(t))*X@X
assert 'PIC[' in a_ and 'o0=o' in a_
PIC={'.L':0,'.R':0};exec(a_)
exec(open('/tmp/claude-0/s/434669723484/scratchpad/ist/lumi.py').read())
S=bpy.context.scene
_o=open(S_+'mh/om.py').read();exec('def proxy'+_o.split('def proxy')[1].split('def normals')[0]);exec('def cat'+_o.split('def cat')[1].split('def om')[0])
def hx(s):s=s.lstrip('#');return tuple(((int(s[i:i+2],16)/255)**2.2) for i in(0,2,4))
# picior(fractie din inaltime), brat, aplecare, genunchi, latime, creier, bot, arcada, nas, barbie, falca, blana, culoare blana, piele, mus, wei
SP=dict(
 sahel=dict(h=1.10,leg=.80,arm=1.30,lean=.34,kn=.50,lat=1.06,br=.0,bot=1.,arc=1.,nas=.0,barb=0,fal=1.10,bl=1.,bc='#1c120c',pi='#3a2a20',mus=.72,wei=.55),
 ardi=dict(h=1.20,leg=.84,arm=1.28,lean=.26,kn=.40,lat=1.02,br=.02,bot=.92,arc=.75,nas=.0,barb=0,fal=1.05,bl=1.,bc='#2e1c10',pi='#46332a',mus=.62,wei=.48),
 lucy=dict(h=1.20,leg=.88,arm=1.18,lean=.10,kn=.16,lat=1.04,br=.12,bot=.80,arc=.6,nas=.05,barb=0,fal=1.08,bl=.85,bc='#36200f',pi='#4a3327',mus=.55,wei=.55),
 paran=dict(h=1.35,leg=.88,arm=1.12,lean=.08,kn=.14,lat=1.14,br=.16,bot=.62,arc=.85,nas=.05,barb=0,fal=1.32,creasta=1,bl=.8,bc='#20140c',pi='#3c2a20',mus=.8,wei=.62,un='bat'),
 habilis=dict(h=1.30,leg=.90,arm=1.12,lean=.06,kn=.10,lat=1.0,br=.36,bot=.52,arc=.55,nas=.35,barb=0,fal=1.05,bl=.5,bc='#2a180d',pi='#553a2a',mus=.6,wei=.42,un='piatra'),
 erectus=dict(h=1.70,leg=1.02,arm=1.0,lean=.03,kn=.05,lat=1.0,br=.58,bot=.32,arc=.9,nas=.75,barb=.1,fal=1.08,bl=.0,bc='#1a0f08',pi='#4a2f20',mus=.72,wei=.38,un='topor',piel='#4a3320',par=1),
 heidel=dict(h=1.75,leg=1.0,arm=1.0,lean=.03,kn=.05,lat=1.10,br=.80,bot=.24,arc=.9,nas=1.05,barb=.15,fal=1.12,bl=0,bc='#1c110a',pi='#6a4630',mus=.85,wei=.5,un='sulita',piel='#5a3c22',par=1,barba=.5),
 naledi=dict(h=1.40,leg=.98,arm=1.08,lean=.05,kn=.08,lat=.94,br=.30,bot=.42,arc=.6,nas=.3,barb=0,fal=1.0,bl=.4,bc='#24170e',pi='#4c3527',mus=.5,wei=.36),
 neander=dict(h=1.65,leg=.94,arm=.96,lean=.03,kn=.05,lat=1.20,br=.98,bot=.34,arc=.85,nas=1.5,barb=.05,fal=1.10,coc=1,bl=0,bc='#4a2210',pi='#94644a',mus=.95,wei=.6,un='sulitap',haina='#4c3423',par=1,barba=.8,firl=.045,cr=.3),
 denisova=dict(h=1.70,leg=.97,arm=.98,lean=.03,kn=.05,lat=1.12,br=.92,bot=.30,arc=.75,nas=1.1,barb=.1,fal=1.16,bl=0,bc='#0c0806',pi='#845a3c',mus=.85,wei=.55,un='sulitap',haina='#3c2a1a',par=1,barba=.35,firl=.04,cr=.25),
 flores=dict(h=1.06,leg=.86,arm=1.16,lean=.05,kn=.10,lat=1.02,br=.22,bot=.42,arc=.6,nas=.4,barb=0,fal=1.0,bl=.0,bc='#160d07',pi='#553825',mus=.6,wei=.42,un='sulitam',piel='#4e3722',par=1),
 sapiens=dict(h=1.70,leg=1.,arm=1.,lean=0,kn=.03,lat=1.,br=1.,bot=0,arc=0,nas=1.,barb=1,fal=1.,bl=0,bc='#120a05',pi='#7a4f34',mus=.62,wei=.42,un='sulitap',haina='#7a5a36',par=1,parl=.10),
 azi=dict(h=1.70,leg=1.,arm=1.,lean=0,kn=.03,lat=1.,br=1.,bot=0,arc=0,nas=1.,barb=1,fal=1.,bl=0,bc='#120a05',pi='#8a5c40',mus=.58,wei=.45,mh=1,par=1))
CUR=None;_br=brut
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def brut(y,g,mus,wei):
    k=('sp',CUR)
    if k in SAB:return SAB[k]
    P=_br(y,g,mus,wei).copy();c=SP[CUR];J=lambda n,e='head':P[JT[bp[n][e]]].mean(0);nw=WB.sum(1)<=0
    W=lambda *n:WB[:,[i for i,k in enumerate(KEEP) if k.split('.')[0] in n]].sum(1)
    hp=J('head').copy();us=np.unique(FQ)
    # craniul
    wh=W('head','jaw','eye');wh=np.where(nw,(P[:,1]>hp[1]-.1)&(np.abs(P[:,0])<1.2),wh);hv=P[us][wh[us]>.6];top=hv[:,1].max();jy=hv[:,1].min();zf,zb=hv[:,2].max(),hv[:,2].min();W_=np.abs(hv[:,0]).max();HH=top-jy;L=zf-zb
    u=(P[:,1]-jy)/HH;q=(P[:,2]-zb)/L;x=P[:,0]/W_;ax=np.abs(x);D=np.zeros_like(P);b=1-c['br'];ga=lambda v,m,s:np.exp(-((v-m)/s)**2)
    fata=sm(.45,.80,q)
    D[:,1]-=b*.46*HH*np.clip(u-.56,0,1)*(1)                                # calota mai joasa
    D[:,2]-=b*.34*L*sm(.60,.95,u)*fata                                     # frunte tesita
    D[:,0]-=b*.22*P[:,0]*sm(.52,.80,u)                                     # cutie craniana mai ingusta
    D[:,2]-=c.get('coc',0)*.10*L*ga(u,.55,.16)*sm(.35,0,q)                 # coc occipital
    bt=c['bot'];g=sm(.56,.30,u)*sm(.50,.92,q)*(1-.50*sm(.25,.75,ax));D[:,2]+=bt*.33*L*g;D[:,1]-=bt*.05*HH*g      # bot
    D[:,2]+=c['arc']*.085*L*ga(u,.615,.050)*sm(.72,.90,q)*sm(.95,.6,ax);D[:,1]+=c['arc']*.02*HH*ga(u,.63,.05)*sm(.72,.9,q)  # arcade
    ns=ga(x,0,.20)*ga(u,.40,.085)*sm(.93,1.0,q);D[:,2]+=(c['nas']-1)*.13*L*ns;D[:,0]+=(.55*abs(c['nas']-1))*P[:,0]*ns
    D[:,2]-=(1-c['barb'])*.16*L*ga(u,.045,.10)*sm(.62,.9,q)*sm(.7,.2,ax)
    D[:,0]+=(c['fal']-1)*P[:,0]*sm(.60,.35,u)*sm(.25,.5,q)*1.0
    D[:,1]+=c.get('creasta',0)*.10*HH*ga(x,0,.16)*sm(.80,.97,u+.12*b)*sm(.9,.6,q)
    P+=D*wh[:,None]
    sc=1+(.10 if c['br']<.5 else .03)*b;P+=wh[:,None]*(sc-1)*(P-hp)
    if b>.4:P[:,2]+=wh*b*.35;P[:,1]-=wh*b*.25                             # capul impins in fata, gat scurt
    # trunchi/membre
    ly=J('upperleg01.L')[1];wl=W('upperleg01','lowerleg01','foot','toe1-1');wl=np.where(nw,P[:,1]<ly,wl)
    tr_=sm(0,.5,1-np.clip(wh,0,1));P[:,0]*=1+(c['lat']-1)*tr_;P[:,2]*=1+(c['lat']-1)*.8*tr_
    P[:,1]+=wl*(P[:,1]-ly)*(c['leg']-1)
    for s,sg in(('.L',1),('.R',-1)):
        sh=J('upperarm01'+s).copy();wa=WB[:,[i for i,k in enumerate(KEEP) if k.endswith(s) and(k.startswith(('upperarm','lowerarm','wrist','finger')))]].sum(1);wa=np.where(nw,(P[:,0]*sg>sh[0]*sg+.05)&(P[:,1]>ly-3)&(wh<.5)&(P[:,0]*sg>2.2),wa);P+=wa[:,None]*(c['arm']-1)*(P-sh)
    SAB[k]=P;return P
def blana(I,c,seed=5,dens=52000,lung=.028):
    V,V0,N=I['V'],I['V0'],I['N'];h=c['h'];rg=np.random.default_rng(seed);a=V0[FQ];ar=np.linalg.norm(np.cross(a[:,2]-a[:,0],a[:,3]-a[:,1]),axis=1)
    bl=c['bl'];m=np.ones(NV)*(.35+.65*bl if bl>.6 else bl*.5)
    u,q,ax=I['u'],I['q'],I['ax'];hm=I['hm'];lim=.60-.16*(1-c['br'])*0;fata=hm&(q>.50)&(u<np.interp(c['br'],[0,1],[.73,.72]))&~((ax>.80)&(q<.62));m[hm]=1;m[fata]=0
    m[(W_MA>.45)]=0;m[W_LA>.5]=0;y=V0[:,1]/h;pi=(W_TR>.5)&(y>.5)&(N@np.array([0,0,1.])>.45);m[pi]*=.5
    Lg=np.ones(NV);Lg[hm]=.62;Lg[(W_TR>.5)&~pi]=1.15;Lg[(W_AB>.5)]=1.25;Lg*=(1 if bl>.6 else .5)
    w=ar*m[FQ].mean(1);p=w/w.sum();n=int(dens*(.35+.65*bl if bl>.6 else .55));f=rg.choice(len(FQ),n,p=p);r=rg.random((n,2));B4=np.stack([(1-r[:,0])*(1-r[:,1]),r[:,0]*(1-r[:,1]),r[:,0]*r[:,1],(1-r[:,0])*r[:,1]],1)
    g=lambda A:(A[FQ[f]]*(B4[:,:,None] if A.ndim>1 else B4)).sum(1);p0=g(V);nn=g(N);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;LL=g(Lg)*lung*(.6+.7*rg.random(n))*h/1.15
    dn=np.array([0,-1.,-.25]);d=dn-nn*(nn@dn)[:,None];d+=rg.normal(0,.22,(n,3));d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;sd=np.cross(nn,d);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-9
    p1=p0+(nn*.42+d*.38)*LL[:,None];p2=p0+(nn*.50+d*.98)*LL[:,None];wd=(.0011*h*(.7+.6*rg.random(n)))[:,None]*1.5
    VV=np.concatenate([p0-sd*wd,p0+sd*wd,p1+sd*wd*.8,p1-sd*wd*.8,p2+sd*wd*.1,p2-sd*wd*.1]);i=np.arange(n);F=np.concatenate([np.stack([i,i+n,i+2*n,i+3*n],1),np.stack([i+3*n,i+2*n,i+4*n,i+5*n],1)])
    col=np.array(hx(c['bc']));k=(.7+.8*rg.random(n))[:,None];lum=np.concatenate([k*.55,k*.55,k,k,k*1.5,k*1.5]);C=np.clip(lum*col,0,1)
    M=veg.mat('fir',(1,1,1),None,.55,attr=True,spec=.3);return veg.mesh('blana',I['T'](VV),F,M,C,sm=False,link=True)
def fire(I,masc,col,lung,n,cap=0,sub=1.,seed=7,jos=-1.,creti=.22):
    V,N=I['V'],I['N'];h=1.7*c_h();rg=np.random.default_rng(seed);w=masc[FQ].all(1)*1.;a=V[FQ];w*=np.linalg.norm(np.cross(a[:,2]-a[:,0],a[:,3]-a[:,1]),axis=1)
    if w.sum()<=0:return
    f=rg.choice(len(FQ),n,p=w/w.sum());r=rg.random((n,2));B4=np.stack([(1-r[:,0])*(1-r[:,1]),r[:,0]*(1-r[:,1]),r[:,0]*r[:,1],(1-r[:,0])*r[:,1]],1);p0=(V[FQ[f]]*B4[:,:,None]).sum(1);nn=(N[FQ[f]]*B4[:,:,None]).sum(1);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
    dn=np.array([0,jos,-.35 if cap else 0]);d=dn-nn*(nn@dn)[:,None];d+=rg.normal(0,creti,(n,3));d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;sd=np.cross(nn,d);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-9;L=(lung*(.6+.7*rg.random(n)))[:,None];wd=.0011*sub*(.7+.6*rg.random(n))[:,None]
    p1=p0+(nn*.40+d*.40)*L;p2=p0+(nn*.45+d)*L;VV=np.concatenate([p0-sd*wd,p0+sd*wd,p1+sd*wd*.8,p1-sd*wd*.8,p2+sd*wd*.1,p2-sd*wd*.1]);i=np.arange(n);F=np.concatenate([np.stack([i,i+n,i+2*n,i+3*n],1),np.stack([i+3*n,i+2*n,i+4*n,i+5*n],1)]);k=(.7+.8*rg.random(n))[:,None];C=np.clip(np.concatenate([k*.6,k*.6,k,k,k*1.5,k*1.5])*np.array(col),0,1)
    veg.mesh('fire',I['T'](VV),F,veg.mat('fir2',(1,1,1),None,.5,attr=True,spec=.3),C,link=True)
def c_h():return SP[CUR]['h']/1.7
def haine(I,lista):
    # haine MakeHuman (CC0) pe corpul pozat
    P=I['P'];G,H,hd,s=I['G'],I['H'],I['hd'],I['s'];R,Rz=I['RR']
    for kind,idn,wh in lista:
        ct=cat(kind,idn);m,a,Vc,wb,rf=proxy(ct['file'],P);mt=ct['material'];V=np.zeros_like(Vc)
        for i in range(len(KEEP)):w=wb[:,i];V+=w[:,None]*((Vc-hd[i])@G[i].T+(H[i]*1.)/s*1.)
        T_,U_=tris(a['faceSizes'],a['faceVerts'],a['faceUVs']);X=I['T']((V)*s+[0,0,0]);me=bpy.data.meshes.new(idn);me.from_pydata(X.tolist(),[],T_.tolist());uv=a['uvs'].reshape(-1,2)[U_.ravel()];ul=me.uv_layers.new();ul.data.foreach_set('uv',uv.astype('f4').ravel());me.polygons.foreach_set('use_smooth',np.ones(len(T_),bool))
        M=bpy.data.materials.new(idn);M.use_nodes=True;n=M.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(AS+'textures/'+mt['diffuse']);b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.8;M.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        me.materials.append(M);o=bpy.data.objects.new(idn,me);S.collection.objects.link(o);I.setdefault('del',[]).append(a.get('deleteVerts'))
def mesaj(*a):print(*a,flush=True)
def unealta(k,p,c,fa):
    h=c['h'];M=veg.mat('lemnu',(.16,.085,.04),None,.8);p=np.array(p);o=[]
    if k in('sulita','sulitap','sulitam','bat'):
        L={'sulita':2.15,'sulitap':1.95,'sulitam':1.15,'bat':.85}[k];d=np.array([.10,0,1.]) if k!='bat' else np.array([.55,0,-.83]);d/=np.linalg.norm(d);j=min(.55,(p[2]-.012)/(L*d[2])) if k!='bat' else .12
        q=[p-d*L*j+d*L*t+np.array([.006*math.sin(t*9),0,0]) for t in np.linspace(0,1,14)];r=np.full(14,.0125 if k!='sulitam' else .009);r[-1]=.002 if k=='sulita' or k=='sulitam' else .010;r[-2]*=.75 if k=='sulita' else 1
        v,f=veg.tub(q,r,8);veg.mesh('s',v,f,M,np.tile((.11,.06,.03),(len(v),1)),sm=True,link=True)
        if k=='sulitap':
            t=q[-1];A=np.array([[0,0,.15],[.028,0,.045],[.020,0,0],[-.020,0,0],[-.028,0,.045],[0,.010,.05],[0,-.010,.05]])+t;F=[(0,1,5,5),(1,2,5,5),(2,3,5,5),(3,4,5,5),(4,0,5,5),(1,0,6,6),(2,1,6,6),(3,2,6,6),(4,3,6,6),(0,4,6,6)]
            import bpy as _b;me=_b.data.meshes.new('v');me.from_pydata([tuple(x) for x in A],[],[f[:3] for f in F]);ob=_b.data.objects.new('v',me);S.collection.objects.link(ob);me.materials.append(veg.mat('silex',(.035,.033,.03),None,.35))
            v,f=veg.tub([t-d*.05,t+d*.02],[.016,.016],10);veg.mesh('lg',v,f,M,np.tile((.32,.22,.12),(len(v),1)),sm=True,link=True)
    else:
        v,f=ico(1.);rg=np.random.default_rng(4);n=np.array([noise.noise(Vector(x*1.7)) for x in v]);v=v*(1+.28*n)[:,None]*(np.array([.036,.030,.034]) if k=='piatra' else np.array([.045,.020,.082]))
        if k=='topor':v[:,0]*=1-.65*np.clip(-v[:,2]/.08,-.2,1);v[:,2]*=-1
        veg.mesh('p',v*h/1.5+p+[.02,0,-.03 if k=='piatra' else -.06],f,veg.mat('piatra',(.07,.06,.05) if k=='piatra' else (.06,.052,.042),None,.6,attr=True),np.tile((.07,.06,.05) if k=='piatra' else (.06,.052,.042),(len(v),1)),sm=False,link=True)
def poza(c,fz,mers):
    kn=c['kn'];P={}
    for s,o in(('.R',0),('.L',math.pi)):
        sg=1 if s=='.L' else -1;p=fz+o
        if mers:
            A=.40;hip=A*math.sin(p)+kn*.45+.05;kb=kn*.9+.06+.95*max(0,math.cos(p))**1.3*(.55+.45*math.sin(p+1.1))*1.0;st=max(0,-math.cos(p));kb+=.12*st*(1 if math.sin(p)>0 else .3)
            an=hip-kb;toe=0
            if math.cos(p)>0:toe=np.clip(-an*.75,-.2,.9)*1. ;toe=toe if math.sin(p)<.5 else -.18*math.sin(p)
            elif math.sin(p)>0:toe=-.25*max(0,math.sin(p)-.45)
            else:toe=.55*max(0,-math.sin(p)-.45)
        else:hip=kn*.55+(.07 if s=='.R' else -.05);kb=kn*1.1+.03;an=hip-kb;toe=0
        PIC[s]=float(toe);P['upperleg01'+s]=(sg*.06,-math.cos(hip),math.sin(hip));P['lowerleg01'+s]=(sg*.02,-math.cos(an),math.sin(an))
        aa=-.42*math.sin(p) if mers else (.08 if s=='.R' else -.02);e=.28+(.22*max(0,-math.sin(p)) if mers else 0)
        if s=='.L' and c.get('un','').startswith('sulit'):aa=.18+(.08*-math.sin(p) if mers else 0);e=1.25
        if s=='.L' and c.get('un')=='bat':aa=.18+(-.12*math.sin(p) if mers else 0);e=.6
        P['upperarm01'+s]=(sg*.17,-math.cos(aa),math.sin(aa));P['lowerarm01'+s]=(sg*.06,-math.cos(aa+e),math.sin(aa+e));P['wrist'+s]=(-sg*.05,-math.cos(aa+e),math.sin(aa+e))
    return P
def cadru(id,i,W,sms,rot=68):
    global CUR,S;CUR=id;c=SP[id];bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;veg.S=S;_st.clear()
    mers=i>0;MASC.clear();CURL.update({'.L':1.15 if c.get('un') else .45,'.R':.45});P=poza(c,(i-1)/8*2*math.pi if mers else 0,mers);kw=dict(camasa=None,pant=None,incalt=None,maneca=0)
    if c.get('camasa'):kw.update(camasa=hx(c['camasa']),pant=hx(c['pant']),incalt=hx(c['ghete']),maneca=.5)
    if c.get('piel'):kw.update(fusta=hx(c['piel']),poala=.40,fc=.575,blana=1,ampl=.28,br=None,cute=7)
    if c.get('haina'):kw.update(camasa=hx(c['haina']),maneca=1 if id!='sapiens' else .5,fusta=hx(c['haina']),poala=.33,fc=.60,br=hx('#3a2412'),blana=1 if id!='sapiens' else 0,ampl=.35,cute=7,pant=hx(c['haina']) if id!='sapiens' else None,incalt=hx('#2a1a10'),lat=.016)
    bu,mn,I=om(0,0,c['h'],rot,0,30,1,c['mus'],c['wei'],P,tr=c['lean'],cap=(-.10,-.02),piele=hx(c['pi']),par_=hx(c['bc']) if c.get('par') else None,barba=c.get('barba',0),par_l=c.get('parl',0),sd=3,**kw)
    if c['bl']>0:blana(I,c)
    elif c.get('par'):
        fire(I,MASC['par'],hx(c['bc']),c.get('firl',.016)*c_h(),22000,1,1.2,creti=c.get('cr',.9))
        if c.get('barba'):fire(I,MASC['barba'],hx(c['bc']),.022*c.get('barba')+.006,7000,0,1.1,creti=.4)
    if c.get('haina') and id!='sapiens':fire(I,MASC['haina'],hx(c['haina']),.030,26000,0,1.5,seed=9,creti=.3)
    if c.get('mh'):
        haine(I,[('outfits','male_casualsuit04',0),('shoes','shoes01',0)]);import bmesh;b=bmesh.new();me=I['o'].data;b.from_mesh(me);b.verts.ensure_lookup_table();dl=set(int(x) for d in I['del'] if d is not None for x in d if x<NV);bmesh.ops.delete(b,geom=[b.verts[i] for i in dl],context='VERTS');b.to_mesh(me);b.free()
    if c.get('un'):
        p=mn['.L'];unealta(c['un'],p,c,1)
    w=bpy.data.worlds.new('w');S.world=w;lumina('sky',.75,3.6,(-.35,-.75,.62));arie((-2.2,-1.5,1.9),(0,0,.9),40,1.2,(.85,.92,1))
    h=c['h'];ob=camera((0,-9,h*.56),(0,0,h*.56),50);ob.data.type='ORTHO';ob.data.ortho_scale=h*1.56;f=os.path.abspath('out/h_%s_%d.png'%(id,i));rend(f,W,W,sms,True,.85);mesaj('gata',id,i)
if __name__=='__main__':
    ids=sys.argv[1].split(',') if sys.argv[1]!='tot' else list(SP);W=int(sys.argv[2]);sms=int(sys.argv[3])
    for id in ids:
        for i in [int(x) for x in sys.argv[4].split(',')]:cadru(id,i,W,sms)
