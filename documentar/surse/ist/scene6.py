def sc_noapte():
    global mat;_m=veg.mat;veg.mat=lambda *a,**k:_m(*a,**dict(k,haze=(.030,.042,.085)));mat=veg.mat
    hf=lambda x,y:.06*nz(x,y,.3)+ss(y,20,140)*(-1.5)+ss(y,70,420)*(26+34*nz(x,y,.006,5,4))+ss(y,500,1400)*(60+110*max(-.2,nz(x,y,.0022,6,8)))
    teren(hf,lambda x,y,z:verde(x,y),y1=1500);iarba_pe(hf,2200,**IARBA)
    alb=mat('alb',(.50,.47,.42),(.62,.59,.53),.9,3,.01);ti=mat('ti',(.20,.07,.045),(.34,.13,.08),.85,9,.05);ta=mat('ta',(.16,.17,.19),(.24,.25,.27),.6,8,.03)
    lu=bpy.data.materials.new('lum');lu.use_nodes=True;b=lu.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.55,.18,1);b.inputs['Emission Strength'].default_value=5
    B=[veg.brad(i,11,2.4) for i in range(4)];Cc=[veg.copac(i+3,8,nl=12000) for i in range(2)]
    H=[(a*1.5,b+38,c,d,e) for a,b,c,d,e in[(-9,34,7,5,.25),(-1.5,44,7.5,5.5,-.2),(7,38,7,5,.15),(20,46,8,5.5,-.3),(29,58,7,5,.3),(12,62,8,5,.1),(-16,56,8,5.5,.1),(3,72,7,5,-.3),(36,80,8,5,0),(-27,70,7,5,.2),(25,90,8,5,.2)]]
    for x,y,L,l,r in H:
        z=hf(x,y)-.2;n0=set(S.objects);W=casa_g(x,y,L,l,2.9,2.4,alb,ti,r,.45,1,(-L*.34,L*.10,L*.34))
        for f in(-L*.34,L*.10,L*.34):
            if rs.random()<.75:cub((.66,.10,.66),W(f,-l/2-.02,2.9*.58),lu,r,0)
        cub((.6,.6,1.6),W(L*.2,.5,5.2),alb,r,.03)
        for o in set(S.objects)-n0:o.location.z+=z
        punct((*W(0,-l/2-2.2,1.8)[:2],z+1.7),38,(1,.60,.25),.5)
    # biserica: nava + turn cu acoperis ascutit
    x,y=17,92;z=hf(x,y)-.2;n0=set(S.objects);cub((11,6.5,5.4),(x+4,y+1,2.7),alb,0,.05);extr([(-3.7,0),(3.7,0),(0,4.2)],11.6,(x+4,y+1,5.4),ta,math.pi/2,.03);cub((4,4,10),(x-3,y+1,5),alb,0,.05);str_([(3.2,0),(2.5,.5),(1.25,4),(.05,10)],(x-3,y+1,10),ta,4,sm=False,rot=(0,0,math.pi/4));tb([(x-3,y+1,20),(x-3,y+1,21.6)],.06,ta,6);tb([(x-3.5,y+1,21),(x-2.5,y+1,21)],.06,ta,6)
    for i in range(3):cub((.7,.12,2.1),(x+1.2+i*2.8,y-2.27,3),lu,0,.1)
    cub((.7,.12,1.2),(x-3,y-1.03,8.2),lu,0,.1)
    for o in set(S.objects)-n0:o.location.z+=z
    punct((x-1,y-5,z+2.5),160,(1,.62,.28),.6)
    for i in range(150):
        y=30+rs.random()**.7*210;x=(rs.random()*2-1)*(y*.72+8)
        if min(math.hypot(x-h[0],y-h[1]) for h in H+[(20,92)])<7 or (abs(x-6)<10+y*.1 and y<100):continue
        pune(B[i%4] if i%5 else Cc[i%2],x,y,hf(x,y)-.1,.6+.6*rs.random())
    # copilul la telescop
    om(-4.3,-.6,h=1.16,rot=130,an=8,camasa=(.45,.10,.06),pant=(.05,.07,.14),poza={'upperarm01.L':(.2,-.1,.9),'lowerarm01.L':(-.1,.5,.8),'upperarm01.R':(-.2,-.1,.9),'lowerarm01.R':(.1,.5,.8)})
    al=mat('alt',(.55,.56,.58),None,.35,spec=.6);ng=mat('ngt',(.02,.02,.022),None,.4);c=np.array([-3.45,-.05,1.18]);d=np.array([.52,.45,.72]);d/=np.linalg.norm(d)
    tb([c-d*.50,c+d*.55],.062,al,24);tb([c+d*.50,c+d*.72],.082,ng,24);tb([c-d*.64,c-d*.48],.032,ng,16)
    for a in(0,2.1,4.2):tb([c-[0,0,.05],(c[0]+.45*math.cos(a),c[1]+.45*math.sin(a),0)],.018,ng,8)
    lumina(None,.16,.55,(.5,-.5,.7),(.60,.72,1.),.02,col=(.10,.16,.36));arie((-6,-7,4),(-4,0,1),60,3,(.6,.7,1));gata(exp=.7)
