# sect2.py <latime> <mostre> nume... : sectiuni in straturi, ca mulajele anatomice (nas, ureche, piele, papila)
import sys
src=open('sect.py').read();i=src.index("for n in NM:");exec(src[:i])
TIP={'os':((.80,.68,.47),'por'),'piele':((.74,.42,.29),'fin'),'muc':((.56,.13,.12),'ud'),'carne':((.66,.27,.21),'fibr'),'par':((.055,.028,.016),'par'),'grasime':((.82,.60,.22),'bule'),'nerv':((.86,.66,.24),'fin'),'dinte':((.84,.81,.73),'fin'),'gol':((.16,.035,.04),'fin'),'limba':((.66,.22,.21),'fibr'),'cer':((.72,.33,.30),'ud')}
def start(x0,x1,y0,y1,q,baza,bc):
    global HM,CM_,KM,T1,T2,T3,CL;camp(x0,x1,y0,y1,q);HM=np.full(X.shape,float(baza));CM_=np.ones(X.shape+(3,))*np.array(bc);KM=np.zeros(X.shape,bool);T1=zg(1.2);T2=zg(5);T3=zg(16);CL=None
def pune(d,tip,z=0,dom=6,raz=7,col=None,taie=None,por=1):
    """d = distanta cu semn (negativ inauntru)"""
    global HM,CM_,KM
    c,f=TIP[tip] if tip else (col,'fin');c=np.array(col if col is not None else c,float)
    if taie is not None:d=np.maximum(d,taie)
    k=ss(.8,-.8,d);h=z+dom*(1-np.exp(np.minimum(d,0)/raz));C=c*np.ones(X.shape+(3,))
    if f=='por':
        v=zg(2.6);g=ss(.55,1.1,v)*ss(-2.2,-5,d)*por;h=h-4*g+.25*T1;C=C*(1+.05*T2+.03*T1)[...,None]*(1-.62*g[...,None])
    elif f=='fibr':s=np.sin((X*.35+Y*.9)*.55+T2*1.4)*.5+.5;h=h+.7*s;C=C*(.90+.16*s+.03*T1)[...,None]
    elif f=='ud':h=h+.5*T2;C=C*(1+.07*T2+.03*T1)[...,None]
    elif f=='par':s=np.sin((Y*1.1-X*.30)*1.5+T3*2.2)*.5+.5;h=h+2.6*s;C=C*(.5+1.3*s)[...,None]
    elif f=='bule':
        from scipy.spatial import cKDTree as KD
        pts=np.c_[rg.uniform(X.min()-20,X.max()+20,900),rg.uniform(Y.min()-20,Y.max()+20,900)];keep=[pts[0]]
        for p in pts:
            if min((p[0]-q[0])**2+(p[1]-q[1])**2 for q in keep)>15**2:keep.append(p)
        w2=KD(np.array(keep)).query(np.stack([X.ravel(),Y.ravel()],1),2)[0];b=(w2[:,1]-w2[:,0]).reshape(X.shape);h=h+9*(1-np.exp(-b/4));C=C*(.62+.40*ss(0,4,b)+.03*T2)[...,None]
    else:h=h+.25*T2;C=C*(1+.03*T3+.015*T1)[...,None]
    HM=HM*(1-k)+h*k;CM_=CM_*(1-k[...,None])+C*k[...,None];KM|=d<.8
def li(P,lat,cr=True):   # distanta pana la o linie, minus jumatate de grosime
    P=np.array(P,float)
    if cr and len(P)>2:
        Q=np.vstack([P[0],P,P[-1]]);o=[]
        for i in range(1,len(Q)-2):
            a,b,c,d=Q[i-1],Q[i],Q[i+1],Q[i+2]
            for t in np.linspace(0,1,16,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        P=np.array(o+[P[-1]])
    D=np.full(X.shape,1e9);wd=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,np.size(lat)) if np.size(lat)>1 else [0,1],lat if np.size(lat)>1 else [lat,lat])
    for k in range(len(P)-1):
        a,b=P[k],P[k+1];v=b-a;L=max(1e-9,v@v);t=np.clip(((X-a[0])*v[0]+(Y-a[1])*v[1])/L,0,1);D=np.minimum(D,np.hypot(X-a[0]-t*v[0],Y-a[1]-t*v[1])-(wd[k]+(wd[k+1]-wd[k])*t)/2)
    return D
el=lambda cx,cy,rx,ry,r=0:sd([[cx+rx*math.cos(t)*math.cos(r)-ry*math.sin(t)*math.sin(r),cy+rx*math.cos(t)*math.sin(r)+ry*math.sin(t)*math.cos(r)] for t in np.linspace(0,2*math.pi,20,endpoint=False)])
def gata(n,x0,x1,y0,y1,coat=.30):
    camphf(HM,CM_**1.22,KM,M((.7,.4,.3),.33,.28,coat=coat,cr=.16,vc=True));S.view_settings.look='AgX - High Contrast' if 0 else 'None';cx,cy=((x0+x1)/2-500)/100,(300-(y0+y1)/2)/100
    ar((cx-5,-12,cy+8),900,3,(1,.95,.88),(cx,0,cy));ar((cx+8,-9,cy+1),240,5,(.85,.92,1),(cx,0,cy));ar((cx,-15,cy-2),150,4,(1,1,1),(cx,0,cy));out(n,x0,x1,y0,y1,-.10)
for n in NM:
    exec(pre)
    if n=='nas':
        start(345,865,0,615,1.1,0,TIP['piele'][0]);P=[[842,12],[740,14],[640,28],[540,44],[470,90],[443,150],[436,195],[428,215],[400,262],[374,292],[380,310],[402,320],[425,322],[430,340],[418,360],[432,376],[422,394],[434,412],[430,440],[448,474],[500,492],[550,500],[578,540],[585,612]]
        Pc=crom(P)[:-14*1];cap=np.r_[Pc[:14*23+1],[[585,614],[842,614],[828,450],[842,300],[828,150]]];hd=sd(cap,False)
        pune(hd,'piele',0,8,6);pune(hd+7,'carne',6,0,5)
        cr=[[856,40],[740,42],[640,56],[556,79],[505,112],[481,155],[474,198],[520,199],[600,201],[660,218],[730,250],[850,268]];bz=hd+3
        pune(li([[856,28],[740,30],[640,44],[545,68],[492,104],[468,150],[458,198]],22),'os',7,4,4,taie=bz);pune(li([[452,206],[432,238],[414,262]],9),'os',7,4,3,taie=bz)
        pune(sd(np.r_[crom(cr[:7])[:14*6],[[520,199],[600,201],[660,218],[730,250],[850,268]]],False),'gol',-16,0,4,taie=bz);pune(li([[462,204],[520,205],[600,207],[660,224],[730,256],[856,276]],11),'os',7,4,3,taie=bz);pune(el(468,180,7,13,.2),'gol',-8,0)
        pune(li([[655,280],[692,330],[702,420],[692,520],[684,620]],30),'muc',-14,0,taie=bz)
        pune(li([[388,313],[412,306],[440,300]],13),'muc',-12,0);pune(sd([[398,306],[424,270],[462,234],[520,216],[600,218],[648,240],[665,285],[650,318],[560,324],[470,324],[420,320]]),'muc',-14,-3,5,taie=bz);pune(li([[650,268],[684,312]],28),'muc',-14,0)
        for qq in([[500,240],[545,229],[600,231],[634,244],[620,256],[560,256],[510,252]],[[470,270],[520,259],[590,260],[646,274],[632,287],[550,288],[478,283]],[[455,301],[530,292],[600,294],[646,305],[630,317],[540,318],[462,314]]):pune(sd(qq),'cer',-10,15,8,col=(.70,.24,.21))
        pune(li([[446,333],[540,336],[632,336]],9),'os',7,4,3);pune(li([[632,337],[668,350],[680,378]],[12,13,8]),'cer',2,10,5)
        pune(sd([[436,378],[470,362],[560,353],[650,354],[672,386],[660,430],[600,452],[500,452],[450,430]]),'gol',-14,0);pune(sd([[454,404],[492,378],[570,368],[640,378],[664,420],[652,472],[560,484],[480,462]]),'limba',2,12,9)
        pune(sd([[434,347],[445,346],[446,366],[440,374],[434,366]]),'dinte',2,7,4);pune(sd([[438,386],[448,386],[448,408],[444,416],[437,406]]),'dinte',2,7,4)
        pune(sd([[428,344],[416,358],[430,376],[441,366],[437,348]]),None,2,9,5,col=(.62,.19,.17));pune(sd([[431,378],[420,394],[433,412],[443,398],[440,382]]),None,2,9,5,col=(.62,.19,.17))
        for k in range(9):pune(li([[524+k*10.5,216],[530+k*8,190]],2.4),'nerv',8,4,1.5)
        pune(li([[518,218],[560,215],[612,219]],8),'nerv',0,7,3);pune(li([[598,188],[650,180],[690,164]],7),'nerv',6,6,3);pune(el(562,188,44,8.5),'nerv',6,9,4)
        pune(sd([[848,-4],[740,-6],[630,6],[536,24],[470,62],[428,112],[422,152],[438,154],[462,122],[520,88],[560,76],[640,54],[740,40],[848,40]]),'par',6,14,8);pune(li([[440,180],[450,169],[470,171]],6),'par',6,6,3)
        gata(n,350,842,2,608)
    if n=='ureche':
        start(215,905,15,605,1.25,0,TIP['piele'][0]);ca=sd([[352,180],[366,120],[430,80],[560,62],[700,66],[820,90],[878,150],[880,330],[850,480],[740,560],[600,580],[470,540],[392,470],[352,440]]);pune(ca,'piele',0,10,8);pune(ca+14,'carne',6,0)
        pune(sd([[400,172],[560,140],[760,160],[806,300],[772,452],[600,484],[420,462],[388,320]]),'os',5,5,5);pune(sd([[358,160],[386,148],[414,170],[418,300],[414,456],[386,480],[358,462],[350,300]]),'piele',5,8,8)
        pune(sd([[338,196],[346,110],[420,52],[560,30],[720,34],[860,80],[892,170],[850,150],[760,132],[640,118],[520,128],[430,138],[396,160],[380,204],[356,214]]),'par',8,16,10)
        pv=sd([[346,174],[300,164],[262,194],[245,250],[250,310],[268,360],[285,400],[298,434],[325,446],[346,428],[354,395],[360,340],[364,260],[362,200]]);pune(pv,'piele',8,26,12,col=(.78,.45,.32));g=li([[344,198],[304,190],[278,216],[267,260],[272,315],[288,358]],10);HM-=11*ss(4,-5,g)*(pv<-6);ch=sd([[340,226],[306,234],[290,278],[302,326],[330,362],[348,342],[342,300],[346,250]]);HM-=24*ss(3,-12,ch);CM_*=(1-.28*ss(3,-12,ch))[...,None]
        can=[[330,302],[385,293],[440,305],[492,300]];pune(li(can,50),'piele',2,4,5,col=(.72,.36,.27));pune(li(can,34),'gol',-24,0)
        pune(li([[560,340],[582,400],[598,470]],19),'muc',-2,3,4);pune(li([[560,340],[582,400],[598,470]],12),'gol',-20,0);mi=sd([[491,262],[540,238],[590,256],[602,300],[590,342],[545,354],[491,338]]);pune(mi-3,'muc',0,3,4);pune(mi,'gol',-26,0)
        IN=(.60,.40,.62)
        for x,y,rx,ry,r in((604,244,26,36,-.25),(642,254,24,30,.5),(620,274,36,11,.1)):pune(li([[x+rx*math.cos(t)*math.cos(r)-ry*math.sin(t)*math.sin(r),y+rx*math.cos(t)*math.sin(r)+ry*math.sin(t)*math.cos(r)] for t in np.linspace(0,2*math.pi,40)],12),None,4,15,5,col=IN)
        sp_=[(690+math.cos(a+math.pi)*(70-a*4.6),335+math.sin(a+math.pi)*(70-a*4.6)*.9) for a in np.arange(0,2*math.pi*2.3,.16)];pune(li(sp_[:1]+sp_,np.linspace(25,10,8)),None,4,22,8,col=IN);pune(el(611,312,20,30,.1),None,4,20,9,col=IN)
        pune(li([[700,334],[748,322],[800,298]],[13,15,16]),'nerv',8,16,7);gata(n,220,900,20,600)
    if n=='piele':
        bx,by=560,335;start(bx-8,bx+388,by-6,by+232,.62,0,(.1,.08,.1));top=by+12+np.sin(X*.045)*2.5;mid=by+52+np.sin((X-bx)*.165)*8
        pune(by+150-Y,'grasime',0,0);dr=np.maximum(mid-Y,Y-(by+158+np.sin(X*.07)*4));pune(dr,None,2,3,6,col=(.72,.33,.27));s=np.sin(Y*.55+np.sin(X*.05)*3+T3*1.6)*.5+.5;k=(dr<0);HM+=k*1.6*s;CM_*=np.where(k,.9+.2*s,1)[...,None]
        for c,dy in(((.50,.02,.03),0),((.06,.11,.42),8)):
            pune(li([[x,by+138+dy+math.sin(x*.03+dy)*4] for x in range(bx-10,bx+400,14)],4.6),None,4,6,2.4,col=c)
            for qq in range(5):x=bx+44+qq*76+dy;pune(li([[x,by+138+dy],[x+5,by+104],[x-2+dy*.6,by+72]],[3,2.4,1.2]),None,4,4,1.6,col=c)
        ep=np.maximum(top-Y,Y-mid);pune(ep,None,4,3,5,col=(.80,.50,.36));t=(Y-top)/(mid-top);celx=np.sin(X*.62+np.round(t*6)*1.7)*.5+.5;cel=np.sin(t*6*math.pi)**2;HM+=(ep<0)*1.2*np.sqrt(np.clip(cel*celx,0,1));CM_*=np.where(ep<0,.84+.2*np.sqrt(np.clip(cel*celx,0,1)),1)[...,None]
        pune(np.abs(Y-mid)-2.2,None,4,3,2,col=(.56,.24,.15));pune(np.abs(Y-top-2)-2.6,None,5,3,2,col=(.86,.66,.50))
        gx=bx+362;SW=[[gx,by+10]]+[[gx+math.sin(y*.22)*3.5,y] for y in range(by+18,by+108,5)]+[[gx+math.cos(a)*(4+a*1.2)-4,by+122+math.sin(a)*(3+a*.9)] for a in np.arange(0,15,.4)];pune(li(SW,5,False),None,4,7,2.4,col=(.45,.55,.66))
        pune(li([[bx+30,by+132],[bx+26,by+80],[bx+20,by+12]],[13,10,8]),None,2,2,3,col=(.58,.28,.18));pune(el(bx+30,by+134,9,11),None,3,8,4,col=(.55,.22,.15));pune(el(bx+43,by+84,9,13,.4),'grasime',3,8,4);pune(li([[bx+30,by+132],[bx+26,by+80],[bx+19,by+0]],[5,4,3.6]),'par',6,6,2)
        pune(li([[bx+50,by+150],[bx+400,by+150]],6),'nerv',5,8,3);KM[:]=True;gata(n,bx,bx+380,by,by+225)
    if n=='papila':
        zx,zy=770,400;start(zx-118,zx+118,zy-118,zy+118,.5,0,(.04,.015,.02));HM[:]=-30;ax=np.abs(X-zx);tp=zy-36-14*np.exp(-((ax-60)/42)**2)+np.where(ax<9,18*ss(9,7,ax),0);d=tp-Y;pune(d,'limba',0,14,10,por=0)
        for j in range(5):
            for i in range(-6,7):
                x,y=zx+i*21+(j%2)*10,zy-18+j*26
                if abs(x-zx)>52 or y>zy+92:pune(el(x,y,11,10),None,8,5,4,col=(.68,.27,.25))
        pune(el(zx,zy+30,46,58),None,8,10,8,col=(.80,.50,.46))
        for i in range(-2,3):
            o=i*15;pune(sd([[zx+i*2.5,zy-22],[zx+o*1.15-7,zy+20],[zx+o*.95-4,zy+56],[zx+o*.5,zy+80],[zx+o*.95+4,zy+56],[zx+o*1.15+7,zy+20]]),None,12,10,5,col=(.72,.33,.34));pune(el(zx+o*1.0,zy+36+(i%2)*10,3.6,5.5),None,20,5,3,col=(.36,.10,.14));pune(li([[zx+i*2.5,zy-20],[zx+i*3.4,zy-34]],1.8),None,12,4,1.5,col=(.9,.75,.72))
        for i in(-1,0,1):pune(li([[zx+i*14,zy+78],[zx+i*5,zy+98],[zx,zy+118]],3.6),'nerv',14,5,2)
        KM[:]=True;gata(n,zx-112,zx+112,zy-112,zy+112)
