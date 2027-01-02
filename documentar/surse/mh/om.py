# Oameni din datele MakeHuman (CC0): forma dupa varsta, haine, par, schelet redus -> site/om/<id>.bin/.json
import sys;sys.path.insert(0,'/tmp/claude-0/s/434669723484/scratchpad/mh')
from pk import *
import os
from PIL import Image,ImageFilter
OUT='/tmp/claude-0/s/434669723484/scratchpad/proto/site/om/';os.makedirs(OUT,exist_ok=True)
BM,B=pack('base.pack');TM,TT=targets();TG=TM['targets'];CAT=json.load(open(AS+'catalog.json'))
P0=B['positions'].reshape(-1,3).astype(float)
def add(P,n,w):
    if w==0 or n not in TG:
        return 0
    a,c,*s=TG[n];P[TT['idx'][a:a+c]]+=TT['d'][a:a+c]*(s[0] if s else .001)*w;return 1
def ages(y):
    a=(y-1)/48 if y<25 else .5+(y-25)/130
    if a<.5:
        # setul nu are corp de bebelus: sub 10 ani prelungim linia tanar -> copil
        if y<10:e=(10-y)*.075;return dict(child=1+e,young=-e,old=0)
        yo=max(0,(a-.1875)*3.2);return dict(child=1-yo,young=yo,old=0)
    o=max(0,a*2-1);return dict(child=0,young=1-o,old=o)
def body(y,g,mus=.5,wei=.5,hei=.5,mod={}):
    P=P0.copy();A=ages(y);G=dict(female=1-g,male=g);n=0
    M=dict(minmuscle=max(0,1-2*mus),maxmuscle=max(0,2*mus-1));M['averagemuscle']=1-sum(M.values());W=dict(minweight=max(0,1-2*wei),maxweight=max(0,2*wei-1));W['averageweight']=1-sum(W.values());H=dict(minheight=max(0,1-2*hei),maxheight=max(0,2*hei-1))
    for gk,gw in G.items():
        for ak,aw in A.items():
            n+=add(P,f'macrodetails/caucasian-{gk}-{ak}',gw*aw)
            for mk,mw in M.items():
                for wk,ww in W.items():
                    n+=add(P,f'macrodetails/universal-{gk}-{ak}-{mk}-{wk}',gw*aw*mw*ww)
                    for hk,hw in H.items():n+=add(P,f'macrodetails/height/{gk}-{ak}-{mk}-{wk}-{hk}',gw*aw*mw*ww*hw)
                    if gk=='female':n+=add(P,f'breast/female-{ak}-{mk}-{wk}-averagecup-averagefirmness',gw*aw*mw*ww)
    for k,v in mod.items():
        if not add(P,k,v):print('lipsa',k)
    return P
KEEP='root spine05 spine04 spine03 spine02 spine01 neck01 head jaw'.split()+[a+s for s in('.L','.R') for a in 'eye clavicle upperarm01 lowerarm01 wrist finger1-1 finger1-2 finger2-1 finger2-2 finger3-1 finger3-2 finger4-1 finger4-2 finger5-1 finger5-2 upperleg01 lowerleg01 foot toe1-1'.split()]
bn=[b['name'] for b in BM['bones']];bp={b['name']:b for b in BM['bones']}
def up(n):
    if n.startswith('toe'):return 'toe1-1'+n[-2:]
    while n not in KEEP:n=bp[n]['parent'] or 'root'
    return n
BI=[KEEP.index(up(n)) for n in bn]
def parent(n):
    p=bp[n]['parent'];return -1 if p is None else KEEP.index(up(p))
WB=np.zeros((len(P0),len(KEEP)));o=B['wOff']
for v in range(len(P0)):
    for k in range(o[v],o[v+1]):WB[v,BI[B['wBone'][k]]]+=B['wVal'][k]
WB/=np.maximum(WB.sum(1,keepdims=True),1e-9)
HB=[KEEP.index(k) for k in('head','jaw','eye.L','eye.R')];LB=[i for i,k in enumerate(KEEP) if k.split('.')[0] in('upperleg01','lowerleg01','foot','toe1-1')]
def mic(P,y):
    # proportii de copil mic: cap mai mare, picioare mai scurte (setul are corp de copil abia de la ~10 ani)
    if y>=12:return P
    e=max(0,10-y)/9.4;J=BM['joints'];hp=P[J[bp['head']['head']]].mean(0);ly=P[J[bp['upperleg01.L']['head']]].mean(0)[1];Q=P.copy();w=WB[:,HB].sum(1)[:,None];l=WB[:,LB].sum(1)
    # punctele ajutatoare (cu care se aseaza parul, hainele) nu au mereu greutati: dupa inaltime
    w=np.where(WB.sum(1)[:,None]>0,w,(P[:,1:2]>hp[1]+.1));Q+=w*(.10+.34*e)*(P-hp);Q[:,1]+=-(l*(P[:,1]-ly))*(.20*e**1.6);return Q
def proxy(path,P):
    m,a=pack(path);R=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3)
    off=a['offsets'].reshape(-1,3).copy()
    for i,(x,y,r) in enumerate(m.get('scale') or []):off[:,i]*=abs(P[x,i]-P[y,i])/r
    V=(P[R]*w[:,:,None]).sum(1)+off;wb=(WB[R]*np.maximum(w,0)[:,:,None]).sum(1);wb/=np.maximum(wb.sum(1,keepdims=True),1e-9)
    return m,a,V,wb,(R,w)
def tris(fs,fv,fu):
    T=[];U=[];i=0
    for s in np.asarray(fs).astype(int).tolist():
        q=fv[i:i+s];u=fu[i:i+s]
        for k in range(1,s-1):T.append((q[0],q[k],q[k+1]));U.append((u[0],u[k],u[k+1]))
        i+=s
    return np.array(T),np.array(U)
def normals(V,T):
    n=np.zeros_like(V);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
MO={'zambet':[('expression/units/caucasian/mouth-corner-puller',.9),('expression/units/caucasian/eye-left-slit',.25),('expression/units/caucasian/eye-right-slit',.25)],'gura':[('expression/units/caucasian/mouth-open',1)],'clip':[('expression/units/caucasian/eye-left-closure',1),('expression/units/caucasian/eye-right-closure',1)]}
def cat(k,i):return next(x for x in CAT[k] if x['id']==i)
def om(id,y,g,skin,hair,outfit,shoes,hc,eye='brown',brow='eyebrow001',scurt=0,**kw):
    P=mic(body(y,g,**kw),y);DM={k:sum(0 for _ in()) for k in MO};D={};P1=body(y,g,**kw)
    for k,l in MO.items():
        Q=P1.copy();[add(Q,n,w) for n,w in l];D[k]=mic(Q,y)
    parts=[];dele=np.zeros(len(P),bool)
    px=[]
    if outfit:px.append(('haine',cat('outfits',outfit)))
    if shoes:px.append(('pantofi',cat('shoes',shoes)))
    if hair:px.append(('par',cat('hair',hair)))
    px+=[('ochi',{'file':'proxies/eyes_low-poly.pack'}),('spr',cat('eyebrows',brow)),('gene',cat('eyelashes','eyelashes01')),('dinti',cat('teeth','teeth_base'))]
    for nm,c in px:
        m,a,V,w,rf=proxy(c['file'],P);d=a.get('deleteVerts');
        T,U=tris(a['faceSizes'],a['faceVerts'],a['faceUVs'])
        if d is not None and len(d):
            if nm=='haine' and scurt:
                j_=lambda n:P[BM['joints'][bp[n]['head']]].mean(0)[1];yk=j_('lowerleg01.L')+scurt*(j_('upperleg01.L')-j_('lowerleg01.L'));d=d[P[d,1]>yk+.15];k=V[T][:,:,1].max(1)>yk;T=T[k];U=U[k];V[V[:,1]<yk,1]=yk
            dele[d]=1
        mo={k:(Q[rf[0]]*rf[1][:,:,None]).sum(1)-(P[rf[0]]*rf[1][:,:,None]).sum(1) for k,Q in D.items()}
        parts.append((nm,V,w,T,U,a['uvs'].reshape(-1,2),mo,c))
    fv=B['faceVerts'].reshape(-1,4);ok=(B['regions'][fv]!=255).all(1)&(~dele[fv]).any(1);T,U=tris(np.full(ok.sum(),4),fv[ok].ravel(),B['faceUVs'].reshape(-1,4)[ok].ravel())
    parts.insert(0,('piele',P,WB,T,U,B['uvs'].reshape(-1,2),{k:Q-P for k,Q in D.items()},None))
    nb=normals(P,tris(np.full((B['regions'][fv]!=255).all(1).sum(),4),fv[(B['regions'][fv]!=255).all(1)].ravel(),fv[(B['regions'][fv]!=255).all(1)].ravel())[0])
    NX=dict(upperarm01='lowerarm01',lowerarm01='wrist',upperleg01='lowerleg01',lowerleg01='foot',wrist='finger3-1');tl=lambda n:jp(NX[n[:-2]]+n[-2:],'head') if n[:-2] in NX else jp(n,'tail')
    jt=BM['joints'];jp=lambda n,e:P[jt[bp[n][e]]].mean(0)
    allv=np.concatenate([p[1][np.unique(p[3])] for p in parts]);y0=allv[:,1].min();H=allv[:,1].max()-y0;S=1/H
    c0=np.array([0,y0,jp('root','head')[2]]);VV=[];NN=[];UV=[];JJ=[];WW=[];IX=[];gr={};ms={k:[] for k in MO};off=0;ni=0
    for nm,V,w,T,U,uv,mo,c in parts:
        n=nb if nm=='piele' else normals(V,T);key=T.astype(np.int64)*100000+U;uq,inv=np.unique(key.ravel(),return_inverse=True);vi=(uq//100000).astype(int);ui=(uq%100000).astype(int);inv=inv.reshape(-1,3)
        VV.append((V[vi]-c0)*S);NN.append(n[vi]);UV.append(uv[ui]);o4=np.argsort(-w[vi],1)[:,:4];w4=np.take_along_axis(w[vi],o4,1);w4/=np.maximum(w4.sum(1,keepdims=True),1e-9);JJ.append(o4);WW.append(w4);IX.append(inv+off);gr[nm]=[ni,inv.size];ni+=inv.size
        for k in MO:ms[k].append(mo[k][vi]*S)
        off+=len(vi)
    V=np.concatenate(VV);N=np.concatenate(NN);uv=np.concatenate(UV);J=np.concatenate(JJ).astype(np.uint8);W=np.concatenate(WW);W8=np.round(W*255).astype(int);W8[:,0]+=255-W8.sum(1);I=np.concatenate([i.ravel() for i in IX]).astype(np.uint16 if off<65536 else np.uint32)
    lo=V.min(0);hi=V.max(0);ul=uv.min(0);uh=uv.max(0);pq=np.zeros((off,4),np.uint16);pq[:,:3]=np.round((V-lo)/(hi-lo)*65535);nq=np.zeros((off,4),np.int8);nq[:,:3]=np.round(N*127);uq=np.round((uv-ul)/(uh-ul)*65535).astype(np.uint16)
    b=pq.tobytes()+nq.tobytes()+uq.tobytes()+J.tobytes()+W8.astype(np.uint8).tobytes()+I.tobytes();mj={}
    if len(b)%4:b+=b'\0'*(4-len(b)%4)
    for k in MO:
        d=np.concatenate(ms[k]);i=np.nonzero(np.abs(d).max(1)>2e-5)[0];s=np.abs(d).max();q=np.zeros((len(i),4),np.int16);q[:,:3]=np.round(d[i]/s*32767);mj[k]=[len(b),len(i),float(s)];b+=i.astype(np.uint32).tobytes()+q.tobytes()
    bones=[[n,parent(n),*[round(float(x),5) for x in (jp(n,'head')-c0)*S],*[round(float(x),5) for x in (tl(n)-c0)*S]] for n in KEEP]
    open(OUT+id+'.bin','wb').write(b);fc=P[:13380];hw=WB[:13380];hk=hw[:,KEEP.index('head')]>.5;jk=hw[:,KEEP.index('jaw')]>.5;hy=(fc[hk][:,1].max()-y0)*S;jy=(fc[jk][:,1].min()-y0)*S;hz=(fc[hk][:,2].mean()-c0[2])*S
    json.dump(dict(cap=[float(jy),float(hy),float(hz)],nv=off,ni=len(I),i32=int(I.dtype==np.uint32),lo=lo.tolist(),hi=hi.tolist(),ul=ul.tolist(),uh=uh.tolist(),g=gr,mo=mj,os=bones,tex=dict(piele=skin,haine=outfit,pantofi=shoes,par=hair,ochi=eye,spr=brow),parul=hc,zs=ZS.get(outfit),H=float(H/10)),open(OUT+id+'.json','w'));print(id,off,len(I)//3,len(b)//1024,'KB','inaltime',round(H/10,2))
def tx(src,dst,sz,q=82,f=None):
    i=Image.open(AS+'textures/'+src);i=i.convert('RGBA' if i.mode in('P','RGBA','LA') else 'RGB')
    if f:i=f(i)
    i.resize((sz,sz),Image.LANCZOS).save(OUT+dst+'.webp',quality=q,method=6)
def haina(s,y=.38,sz=768):
    # tesatura alb-negru (se vopseste in aplicatie); sus fara desenul de pe tricou
    a=Image.open(AS+'textures/outfit_'+s+'_dye.jpg').convert('L').resize((sz,sz),Image.LANCZOS);b=Image.open(AS+'textures/outfit_'+s+'_solid.jpg').convert('L').resize((sz,sz),Image.LANCZOS);h=int(y*sz);a.paste(b.crop((0,0,sz,h)),(0,0));e=dict(male_casualsuit04=(.47,.06,.72,.30),male_casualsuit02=(.47,.06,.66,.3),female_casualsuit01=(.58,.08,.86,.3),female_casualsuit02=(.58,.08,.86,.3))[s];e=[int(k*sz) for k in e];m=Image.new('L',(sz,sz),0);m.paste(255,tuple(e));m=m.filter(ImageFilter.GaussianBlur(sz*.012));a=Image.composite(a.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(sz*.05)),a,m);a.save(OUT+'h_'+s+'.webp',quality=82,method=6)
def neted(i,y=.36):
    w,h=i.size;m=Image.new('L',i.size,0);m.paste(255,(0,0,w,int(y*h)));m=m.filter(ImageFilter.GaussianBlur(w*.008));return Image.composite(Image.new('RGB',i.size,(128,128,255)),i,m)
def curat(i):
    # pielea de sub haine nu se vede niciodata: o inlocuim cu o culoare uniforma
    w,h=i.size;b=i.filter(ImageFilter.GaussianBlur(w*.05));m=Image.new('L',i.size,0);m.paste(255,(int(w*.10),int(h*.10),int(w*.50),int(h*.90)));m=m.filter(ImageFilter.GaussianBlur(w*.02));return Image.composite(Image.new('RGB',i.size,b.getpixel((int(w*.3),int(h*.25)))),i,m)
ZS=dict(male_casualsuit04=[.625,9,9],male_casualsuit02=[.62,.73,1],female_casualsuit01=[.6,.735,1],female_casualsuit02=[.6,.73,.45])
LI=dict(
 baiat=(6,.9,'young_caucasian_male','short02','male_casualsuit04','shoes05','#5a3824',{'scurt':.12}),
 baiatl=(6,.9,'young_caucasian_male','short02','male_casualsuit04','shoes05','#5a3824'),
 fatal=(6,.1,'young_caucasian_female','bob02','male_casualsuit04','shoes05','#3a2418'),
 fata=(6,.1,'young_caucasian_female','ponytail01','male_casualsuit04','shoes05','#7a4a24',{'scurt':.3}),
 mic=(2.2,.6,'young_caucasian_male','short04','male_casualsuit04','shoes05','#a8743c',{'scurt':.1,'wei':.65}),
 bebe=(.6,.5,'young_caucasian_male',None,'male_casualsuit04',None,'#8a5a2c',{'wei':.75}),
 adob=(14,.95,'young_caucasian_male2','short01','male_casualsuit04','shoes06','#3a2418'),
 adof=(14,.05,'young_caucasian_female2','bob01','male_casualsuit04','shoes05','#5a3824'),
 barbat=(33,1,'middleage_caucasian_male','short04','male_casualsuit04','shoes02','#2e1d14'),
 femeie=(31,0,'young_caucasian_female2','long01','female_casualsuit01','shoes05','#6a3f22'),
 bunic=(74,1,'old_caucasian_male','short04','male_casualsuit02','shoes01','#d9d9de'),
 bunica=(72,0,'old_caucasian_female','rehmanpolanski_hair_bun_brown','female_elegantsuit01','shoes04','#dcdce0'),
 mester=(38,1,'middleage_caucasian_male','short01','male_worksuit01','shoes02','#3a2a20'))
if __name__=='__main__':
    for k in sys.argv[1:]:
        if k!='tex':om(k,*[x for x in LI[k] if not isinstance(x,dict)],**(LI[k][-1] if isinstance(LI[k][-1],dict) else {}))
    if 'tex' in sys.argv:
        V=list(LI.values())
        for s in{v[2] for v in V}:tx('skin_'+s+'.jpg','p_'+s,1024,80,curat)
        for s in{v[4] for v in V}:
            (haina(s) if s in ZS else tx('outfit_'+s+'.jpg','h_'+s,768));tx('outfit_'+s+'_normal.jpg','n_'+s,512,75,neted if s in ZS else None)
        for s in{v[3] for v in V}-{None}:tx('hair_'+s+'_dye.png','r_'+s,768,78)
        for s in{v[5] for v in V}-{None}:tx('outfit_'+s+'.jpg','s_'+s,512)
        tx('eyes_brown.png','o_brown',256,90);tx('eyebrows_eyebrow001.png','b_eyebrow001',256);tx('eyelashes_eyelashes01.png','g',256);tx('teeth_teeth_base.png','d',128)
