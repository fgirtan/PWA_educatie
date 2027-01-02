# iris.py <latime> <mostre> : ochi de copil vazut de aproape (fara iris) + discul irisului
import sys
src=open('sect2.py').read();i=src.index("\nfor n in NM:");sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2],'iris','iris_i']
exec(src[:i])
for n in NM:
    exec(pre)
    if n=='iris':   # coordonate: ochi centrat in (0,0), 212 x 150
        camp(-112,112,-82,82,.35);x,y=X,Y;up=-31*np.sqrt(np.clip(1-np.abs(x/62)**2.3,0,1))-3*(x/62);lo=23*np.sqrt(np.clip(1-np.abs(x/64)**2.0,0,1));op=np.minimum(y-up,lo-y);op=np.where(np.abs(x)<63,op,-np.abs(np.abs(x)-62)-np.abs(y)*.3)
        k=ss(-.8,.8,op);H=14*np.sqrt(np.clip(1-(x/190)**2-(y/150)**2,0,1));H+=7*np.exp(-((op+5)/6.)**2)*(op<1)*np.exp(-(x/70)**8)-5*np.exp(-((y-up+13)/2.6)**2)*np.exp(-(x/58)**6)-3*np.exp(-((y-lo-12)/5.)**2)*np.exp(-(x/44)**4)
        nz=zg(2);H=gf(H,2.2)*(1-k)+H*k;H+=.035*nz;H=H*(1-k)+(6+12*np.sqrt(np.clip(1-(x/72)**2-(y/60)**2,0,1))-5)*k-1.2*np.exp(-(op/1.)**2)
        C=np.array((.74,.42,.285))*(1+.02*zg(9)+.01*nz)[...,None];C*=(1-.20*np.exp(-((op+3)/5)**2)[...,None]*np.array((.3,1,1)));W_=np.array((.80,.76,.73))*(1-.28*ss(11,0,op))[...,None]
        car=np.exp(-(((x+60)/6)**2+((y-3)/5)**2));W_=W_*(1-car[...,None])+np.array((.70,.28,.25))*car[...,None];C=C*(1-k[...,None])+W_*k[...,None]
        for q in range(26):   # vinisoare fine
            sg=rg.choice([-1,1]);px,py=sg*rg.uniform(50,61),rg.uniform(-14,13);an=(math.pi if sg>0 else 0)+rg.normal(0,.3)
            for _ in range(rg.integers(25,70)):
                an+=rg.normal(0,.22);px+=math.cos(an)*.35;py+=math.sin(an)*.35;i_,j_=int((px+112)/.35),int((py+82)/.35)
                if k[i_,j_]>.9:C[i_,j_]*=np.array((.97,.70,.68))
        camphf(gf(H,.8),C,X>-999,M((.7,.4,.3),.42,.35,coat=.12,cr=.35,vc=True))
        gl=M((.05,.028,.018),.5,.0)
        for q in range(150):   # gene + spranceana
            t=rg.uniform(-.93,.96);xx=t*62;yy=-31*math.sqrt(max(0,1-abs(t)**2.3))-3*t;l=rg.uniform(9,15)*(1 if t>-.5 else .7);a=-math.pi/2+t*.9+rg.normal(0,.10);tub([(xx,yy+.5,-16),(xx+math.cos(a)*l*.5,yy+math.sin(a)*l*.35+1.5,-22),(xx+math.cos(a)*l*.95,yy+math.sin(a)*l,-25)],[.55,.42,.1],gl,6)
        for q in range(60):t=rg.uniform(-.85,.93);xx=t*62;yy=23*math.sqrt(1-t*t);l=rg.uniform(4,7);a=math.pi/2-t*.8+rg.normal(0,.12);tub([(xx,yy,-15),(xx+math.cos(a)*l*.5,yy+math.sin(a)*l*.5-.6,-19),(xx+math.cos(a)*l,yy+math.sin(a)*l,-20)],[.38,.3,.08],gl,6)
        for q in range(420):t=rg.uniform(-1,1);xx=t*76+4;yy=-62+9*t*t-5*t+rg.normal(0,3.2)*(1-.5*abs(t));a=-.25+.55*t+rg.normal(0,.2)-.5*(t<-.6);l=rg.uniform(7,12);tub([(xx,yy,-10),(xx+math.cos(a)*l*.5,yy+math.sin(a)*l*.5-.5,-13),(xx+math.cos(a)*l,yy+math.sin(a)*l,-12)],[.5,.42,.08],gl,5)
        q=5;ar((-7,-12,10),900,3,(1,.95,.88),(-5,0,3));ar((3,-10,4),240,5,(.85,.92,1),(-5,0,3));out(n,-106,106,-76,76,.1)
    if n=='iris_i':
        camp(-34,34,-34,34,.12);r_=np.hypot(X,Y);a=np.arctan2(Y,X);f=sum(np.sin(a*m_+p)*w_ for m_,p,w_ in((61,0,.5),(97,1,.5),(143,2,.4),(29,.5,.35)));f2=np.sin(a*83+np.sin(r_*.5)*2+np.sin(a*7)*3);v=.5+.16*f+.15*f2;col=ss(13,20,r_+1.3*np.sin(a*11)+.8*np.sin(a*23))
        C=(np.array((.30,.17,.06))*(1-col[...,None])+np.array((.10,.22,.34))*col[...,None])*(.45+1.1*v)[...,None];C*=(1-.85*ss(28.5,32.5,r_))[...,None];C*=(1-.5*ss(12.8,11.5,r_))[...,None];H=1.1*v*ss(33,29,r_)+1.5*np.exp(-((r_-18)/2)**2)
        camphf(H,C,r_<32.4,M((.2,.2,.3),.45,.0,coat=.3,cr=.3,vc=True));ar((-8,-9,7),420,3,(1,.97,.92),(-5,0,3));ar((3,-10,4),160,5,(.85,.92,1),(-5,0,3));out(n,-32,32,-32,32,.35)
