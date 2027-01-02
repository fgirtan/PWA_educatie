import os
from PIL import Image,ImageFilter,ImageDraw
AN='/home/user/pwa_educatie/documentar/an/'
def picturi(L=2048,H=900,sd=3):   # picturi rupestre: siluete reale de animale, ocru si carbune, mai sterse pe alocuri
    im=Image.new('RGBA',(L,H),(0,0,0,0));r=np.random.default_rng(sd)
    B=[('bison',.20,.30,560,(128,34,14),0),('horse',.50,.26,430,(168,92,26),1),('bison',.80,.34,520,(70,26,14),1),('horse',.36,.60,330,(54,26,16),0),('mammoth',.64,.66,400,(120,44,18),0),('deer',.10,.68,300,(150,64,20),0),('rhino',.90,.74,330,(60,24,14),1)]
    for n,x,y,w,c,f in B:
        try:s=Image.open(AN+n+'.webp').convert('RGBA')
        except Exception:continue
        q=json.load(open(S_+'an/out/%s.json'%n)) if os.path.exists(S_+'an/out/%s.json'%n) else {}
        fr=Image.open(S_+'an/out/%s_03.png'%n).convert('RGBA');fr=fr.crop(fr.getbbox())
        if f:fr=fr.transpose(Image.FLIP_LEFT_RIGHT)
        h=int(fr.height*w/fr.width);a=fr.resize((w,h),Image.LANCZOS).split()[3];l=fr.resize((w,h)).convert('L')
        A=np.asarray(a,float)/255;g=np.asarray(l,float)/255;g=(g-g[A>.5].min())/(np.ptp(g[A>.5])+1e-6);e=np.asarray(a.filter(ImageFilter.MaxFilter(9)),float)/255-np.asarray(a.filter(ImageFilter.MinFilter(5)),float)/255
        n1=np.asarray(Image.fromarray((r.random((h//14+2,w//14+2))*255).astype('u1')).resize((w,h),Image.BICUBIC),float)/255;n2=r.random((h,w));Y=np.linspace(0,1,h)[:,None]
        op=A*np.clip(.50+.55*(1-g)+.45*(n1-.5)-.35*Y*(n1),.08,.92)*(.75+.35*n2);op=np.maximum(op,np.clip(e,0,1)*(.55+.45*n1));col=np.array(c)[None,None]*(.65+.6*g[...,None]);col=np.where((e>.4)[...,None],np.array((24,14,10)),col)
        t=Image.fromarray(np.dstack([np.clip(col,0,255),np.clip(op,0,1)*255]).astype('u1'));im.alpha_composite(t,(int(x*L-w/2),max(0,int(y*H-h/2))))
    for x,y,s in((.30,.10,1),(.42,.88,.9),(.55,.90,1),(.72,.08,.95),(.05,.25,1),(.95,.16,.9)):   # maini in negativ
        k=150;h_=Image.new('L',(k,k),0);d=ImageDraw.Draw(h_);d.ellipse((52,70,98,122),fill=255)
        for a,l in((-52,36),(-20,50),(-2,55),(16,51),(36,42)):t=math.radians(a-90);d.line((75+12*math.cos(t),92+12*math.sin(t),75+(l+14)*math.cos(t),92+(l+14)*math.sin(t)),fill=255,width=11)
        h_=np.asarray(h_.filter(ImageFilter.GaussianBlur(2)),float)/255;yy,xx=np.mgrid[0:k,0:k];rr=np.hypot(xx-75,yy-80)/72;op=np.clip(1.15-rr,0,1)*(1-h_)*(.6+.5*r.random((k,k)));t=Image.fromarray(np.dstack([np.full((k,k),150.),np.full((k,k),50.),np.full((k,k),22.),np.clip(op,0,1)*235]).astype('u1')).resize((int(k*s),)*2);im.alpha_composite(t,(int(x*(L-k)),int(y*(H-k))))
    im.save('out/_pict.png')
def stanca(pict=None,c=(.16,.115,.075),c2=(.34,.25,.165)):   # perete de pestera; pict=(x0,x1,z0,z1) -> proiectie plana
    m=mat('stanca',c,c2,.92,.9,.14)
    if pict:
        N=m.node_tree.nodes;L=m.node_tree.links;P=N['Principled BSDF'];o=P.inputs['Base Color'].links[0].from_socket;g=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeMapping');mp.vector_type='POINT';s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],s.inputs[0]);q=N.new('ShaderNodeCombineXYZ')
        for i,(k,a,b) in enumerate(((0,pict[0],pict[1]),(2,pict[2],pict[3]))):r=N.new('ShaderNodeMapRange');r.clamp=False;r.inputs[1].default_value=a;r.inputs[2].default_value=b;L.new(s.outputs[k],r.inputs[0]);L.new(r.outputs[0],q.inputs[i])
        t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath('out/_pict.png'));t.extension='CLIP';L.new(q.outputs[0],t.inputs[0]);x=N.new('ShaderNodeMix');x.data_type='RGBA';L.new(t.outputs[1],x.inputs[0]);L.new(o,x.inputs[6]);L.new(t.outputs[0],x.inputs[7]);L.new(x.outputs[2],P.inputs['Base Color'])
    return m
def pestera(gura,m,R=(11,10,7.2),cz=.4,cy=-4,adanc=0):   # bolta: elipsoid cu zgomot, privit din interior; gura(x,z) -> gaura
    nu,nv=760,400;V=[]
    U=np.linspace(-.25,math.pi+.25,nu);W=np.linspace(-.20,1.5,nv)
    for w in W:
        for u in U:
            d=Vector((math.cos(u)*math.cos(w),math.sin(u)*math.cos(w),math.sin(w)));k=1+.13*noise.ridged_multi_fractal(d*2.2+Vector((3,1,0)),1,2.1,6,1,2)*.55+.05*noise.fractal(d*9,1,2,5)-.12;V.append((d.x*R[0]*k,cy+d.y*R[1]*k,cz+d.z*R[2]*k))
    F=[]
    for j in range(nv-1):
        for i in range(nu-1):
            a=j*nu+i;x,y,z=V[a]
            if gura and gura(x,y,z):continue
            F.append((a,a+1,a+nu+1,a+nu))
    F=np.array(F);V=np.array(V)
    if gura:   # marginea gurii, netezita
        E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]),1);u,c=np.unique(E,axis=0,return_counts=True);b=u[c==1];x=V[:,0];y=V[:,1];b=b[((y[b[:,0]]>-1))&(np.abs(x[b[:,0]]-5)<4.5)&(V[b[:,0],2]<6)]
        for _ in range(40):
            Sm=np.zeros_like(V);n=np.zeros(len(V));np.add.at(Sm,b[:,0],V[b[:,1]]);np.add.at(Sm,b[:,1],V[b[:,0]]);np.add.at(n,b.ravel(),1);k=n==2;V[k]=V[k]*.5+.5*Sm[k]/n[k][:,None]
    return mesh('bolta',V,F,m,sm=True,link=True)
def podea(m,hf=None):return teren(hf or (lambda x,y:.10*nz(x,y,.5)+.04*nz(x,y,2)),lambda x,y,z:(1,1,1),m,y1=14,nx=200,ny=160)
def sc_pestera():
    picturi();m=stanca((-7.2,2.6,1.9,5.6));X0,Z0=5.0,1.2
    pestera(lambda x,y,z:y>-1 and ((x-X0)/(2.9+.35*nz(x,z,.9,4,2)))**2+((z-Z0)/(3.1+.35*nz(z,x,.8,4,7)))**2<1,m)
    podea(mat('pod',(.10,.07,.045),(.22,.16,.10),.95,1.4,.06),lambda x,y:.10*nz(x,y,.5)+.04*nz(x,y,2)-3*ss(y,5.2,7)*(x>2.2))
    foc_lemne(-.9,-.6,0,1.05);punct((-.9,-.7,1.0),330,(1,.50,.17),.25);punct((-.9,-1.2,.4),60,(1,.45,.14),.2)
    arie((7,9,5),(1,-2,1),900,5,(.62,.66,.95));lumina(None,.05,0,col=(.5,.42,.40))
    vanator(-2.55,-.2,75,0,poza=TURC,tr=.15);vanator(.75,-.1,-65,1,sex=0,h=1.62,poza=TURC,barba=0,par_l=.22,tr=.1);vanator(-1.7,.95,25,2,h=1.15,an=8,barba=0,z=0,poza={'upperarm01.L':(.2,-.6,.8),'lowerarm01.L':(-.2,.1,1)})
    vanator(-4.9,1.7,178,0,poza={'upperarm01.L':(.25,.45,.8),'lowerarm01.L':(0,.6,.8),'wrist.L':(0,.7,.7)},sd=4);vanator(2.5,1.6,-150,2,z=0,poza={'upperarm01.R':(-.5,-.5,.5),'lowerarm01.R':(-.1,.5,.8)},sd=5)
    tb([(2.05,1.15,0),(2.12,1.15,2.5)],[.02,.016],LEMN());str_([(.001,.34),(.05,.14),(.06,.06),(.03,0)],(2.12,1.15,2.45),PIATRA((.08,.08,.085),(.2,.2,.2),9),8,False,sc=(1,.35,1))
    o=mat('os',(.50,.42,.30),(.72,.65,.50),.6,9)
    for x,y,a in((-3.5,-1.6,.4),(-3.1,-1.9,1.9),(1.2,-2.0,-.3)):
        d=np.array([math.cos(a),math.sin(a),0])*.24;tb([(x-d[0],y-d[1],.07),(x+d[0],y+d[1],.07)],.028,o)
        for e in(-1,1):
            for f in(-1,1):bol(.045,(x+e*d[0]-f*.03*math.sin(a),y+e*d[1]+f*.03*math.cos(a),.07),o,.1,sub=2)
    for i in range(16):bol(.10+.22*rs.random(),((rs.random()*2-1)*8,2+3*rs.random(),.05),m,.4,1.6,i,(1.2,1,.8),3)
    gata(exp=.7)
def sc_picturi():
    picturi(sd=9);m=stanca((-5.6,6.6,1.5,6.0),(.24,.17,.105),(.44,.33,.21));pestera(None,m,R=(10.5,9,7),cy=-3.5);podea(mat('pod',(.10,.07,.045),(.22,.16,.10),.95,1.4,.06))
    for x in(-5.4,4.2):
        tb([(x,1.5,0),(x+.1,1.55,2.2)],[.04,.05],LEMN());str_([(.05,0),(.10,.05),(.10,.24),(.06,.28)],(x+.1,1.55,2.1),mat('fas',(.05,.03,.02),(.14,.09,.05),.9,20,.02),14)
    punct((-5.3,1.1,2.9),420,(1,.52,.18),.2);punct((4.3,1.1,2.9),320,(1,.52,.18),.2);punct((0,-7,3.2),170,(1,.72,.45),1.);lumina(None,.05,0,col=(.5,.42,.36))
    vanator(-1.0,2.1,165,1,poza={'upperarm01.R':(-.25,.55,.8),'lowerarm01.R':(.05,.7,.7),'wrist.R':(0,.8,.5)});vanator(2.2,.8,-150,2,sex=0,h=1.62,barba=0,par_l=.22,poza={'upperarm01.R':(-.4,.1,.9),'lowerarm01.R':(0,.5,.9),'wrist.R':(0,.5,.9)});vanator(1.1,.2,160,0,h=1.12,an=7,barba=0,sd=8);vanator(-3.4,-.2,110,2,poza=TURC)
    b=mat('bol',(.16,.12,.09),(.28,.22,.16),.85,6,.02)
    for x,c in((-.7,(.42,.06,.02)),(-.25,(.02,.016,.014)),(.25,(.55,.28,.05))):str_([(.001,0),(.14,.01),(.20,.09),(.18,.10),(.14,.06),(.001,.05)],(x,.3-abs(x),.03),b,26);str_([(.001,.075),(.15,.07)],(x,.3-abs(x),.03),mat('vops',c,None,.5),26)
    for i in range(14):bol(.10+.2*rs.random(),((rs.random()*2-1)*8,2.5+2*rs.random(),.05),m,.4,1.6,i,(1.2,1,.8),3)
    gata(exp=.75)
def cort(x,y,s=1,r=0):   # cort de piei cusute, pe pari
    pm=mat('piei',(.20,.12,.065),(.42,.29,.17),.9,2.2,.03);R=1.9*s;H=3.3*s
    def fn(V,a):
        z=V[...,2]/H;V[...,0]*=1+.05*np.cos(9*a)*(1-z)+.02*np.sin(23*a);V[...,1]*=1+.05*np.cos(9*a)*(1-z);return V
    A=str_([(R*(1-t)+.10*t,H*.95*t) for t in np.linspace(0,1,24)],(x,y,0),pm,72,fn=fn,rot=(0,0,r));L=LEMN()
    for i in range(9):a=i/9*6.283+.2;tb([(x+R*.97*math.cos(a),y+R*.97*math.sin(a),0),(x-R*.16*math.cos(a),y-R*.16*math.sin(a),H*1.13)],[.05*s,.03*s],L,7)
    d=mat('int',(.02,.013,.008),None,1);a=-math.pi/2+r;n=np.array([math.cos(a),math.sin(a)]);t=np.array([-n[1],n[0]]);q=[]
    for u,z in((-.46,.02),(.46,.02),(.10,1.55),(-.10,1.55)):rr=R*(1-z*s/(H*.95))+.06*s;q.append([x+n[0]*rr+t[0]*u*s,y+n[1]*rr+t[1]*u*s,z*s])
    mesh('usa',q,[[0,1,2,3]],d,link=True);tb([q[0],(np.array(q[3])+[-.02,0,0])],.05*s,pm,6);tb([q[1],q[2]],.05*s,pm,6)
def sc_tabara():
    hf=lambda x,y:.10*nz(x,y,.25)+.03*nz(x,y,1.5)+ss(y,30,300)*(14+22*nz(x,y,.010,5,3))
    def cf(x,y,z):t=.5+.5*nz(x,y,.5,5,2);c=mixc((.10,.085,.035),(.11,.12,.04),t);return mixc(c,(.12,.09,.055),ss(-math.hypot(x,y+.3),-3.2,-1.2))
    teren(hf,cf);iarba_pe(hf,1300,ok=lambda x,y:math.hypot(x,(y+.2)*1.1)>3.2,c1=(.10,.10,.03),c2=(.30,.25,.09))
    cort(-3.7,3.4,1,.35);cort(3.6,4.2,.92,-.4);cort(8.5,9,.9,-.3)
    T_=[veg.brad(1,11),veg.brad(2,13)]
    for i in range(46):x=(rs.random()*2-1);y=16+rs.random()**1.3*120;x*=(y+13);pune(T_[i%2],x,y,hf(x,y),.7+.5*rs.random()) if abs(x)>y*.22 or y>70 else 0
    foc_lemne(0,-.6);punct((0,-.8,.9),90,(1,.5,.17),.2)
    vanator(-1.6,-.3,65,0,poza=TURC);vanator(1.55,-.2,-60,1,sex=0,h=1.62,poza=TURC,barba=0,par_l=.22);vanator(-5.6,.4,35,2,poza={'upperarm01.L':(.5,-.5,.5),'lowerarm01.L':(.1,.5,.8)},sd=3);vanator(4.6,.9,-35,0,h=1.1,an=7,barba=0)
    tb([(-5.1,-.15,0),(-5.06,-.15,2.5)],[.02,.016],LEMN());str_([(.001,.34),(.05,.14),(.06,.06),(.03,0)],(-5.06,-.15,2.45),PIATRA((.08,.08,.085),(.2,.2,.2),9),8,False,sc=(1,.35,1))
    lumina('dawn',.9,3.4,(-.9,-.45,.34),(1,.62,.36));gata(exp=.0)
def sc_gobekli():
    hf=lambda x,y:.06*nz(x,y,.4)-.0+ss(y,40,300)*(6+16*nz(x,y,.011,5,8))-1.0*(math.hypot(x,y-5)<0)
    def cf(x,y,z):t=.5+.5*nz(x,y,.4,5,1);return mixc((.25,.17,.09),(.32,.25,.135),t)
    teren(hf,cf);iarba_pe(hf,700,y1=40,ok=lambda x,y:math.hypot(x,y-4.5)>7.3,c1=(.22,.18,.06),c2=(.42,.34,.13));P=zid((.38,.30,.20),(.52,.43,.30),(.26,.20,.13),.55,.20,bump=.05);M=PIATRA((.40,.33,.24),(.60,.52,.40),2.2)
    for i in range(40):   # zid circular, deschis spre noi
        a=i/40*6.283
        if -2.35<a-math.pi*2+.75*0<-.79 or 3.93<a<5.5:continue
        cub((1.15,.7,1.5+.3*nz(i,0,1.1)),(6.3*math.cos(a),4.5+5.2*math.sin(a),.7),P,a+math.pi/2,.06)
    def stalp(x,y,h,rot,an_=None,sd=0):
        g=extr([(-.42,0),(.42,0),(.46,h*.76),(1.05,h*.78),(1.02,h),(-1.02,h),(-1.05,h*.78),(-.46,h*.76)],.42,(x,y,0),M,rot,.05)
        if an_:
            fr=Image.open(S_+'an/out/%s_03.png'%an_).convert('RGBA');fr=fr.crop(fr.getbbox());w=46;hh=int(fr.height*w/fr.width);A=np.asarray(fr.resize((w,hh),Image.LANCZOS).split()[3],float)/255;from scipy.ndimage import gaussian_filter as gf;A=gf(np.pad(A,3),.8);hh,w=A.shape;V=[];sc=.78/w   # basorelief
            for j in range(hh):
                for i in range(w):l=np.array([(i-w/2)*sc,-.20-.055*min(1,A[j,i]*1.3),h*.42-(j-hh/2)*sc]);c,s=math.cos(rot),math.sin(rot);V.append((x+l[0]*c-l[1]*s,y+l[0]*s+l[1]*c,l[2]))
            F=[(j*w+i,j*w+i+1,(j+1)*w+i+1,(j+1)*w+i) for j in range(hh-1) for i in range(w-1) if A[j:j+2,i:i+2].max()>.25];mesh('rel',V,F,M,sm=True,link=True)
    stalp(-1.5,4.2,4.9,.25,'fox');stalp(1.7,4.6,4.9,-.25,'bison')
    for i,a in enumerate((2.75,2.2,1.55,.95,.4,3.3,-.15)):stalp(5.3*math.cos(a),4.5+4.3*math.sin(a),3.1,a-math.pi/2,['fox','bison',None,'deer',None,'bison','fox'][i],i)
    vanator(-3.2,.2,160,0,poza={'upperarm01.R':(-.3,.3,.9),'lowerarm01.R':(0,.6,.7)},camasa=(.38,.27,.16),pant=None,fusta=(.38,.27,.16));vanator(3.4,-.1,-150,1,camasa=(.30,.18,.09),fusta=(.30,.18,.09),pant=None,sd=6);vanator(.4,1.4,175,2,sex=0,h=1.6,barba=0,par_l=.22,camasa=(.46,.36,.24),fusta=(.46,.36,.24),pant=None,poala=.16)
    for i in range(9):bol(.18+.2*rs.random(),((rs.random()*2-1)*7,-3+2*rs.random(),.05),M,.35,1.5,i,(1.3,1,.7),3)
    lumina('sky',.8,4.4,(-.7,-.55,.5),(1,.84,.62));gata(exp=0)
