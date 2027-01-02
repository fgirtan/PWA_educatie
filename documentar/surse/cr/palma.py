from PIL import Image,ImageDraw,ImageFilter
im=Image.open('om_da.png');L=Image.new('L',im.size,0);d=ImageDraw.Draw(L)
for pts,w in (([(682,655),(607,690),(556,775),(537,890),(560,1010)],7),([(682,650),(592,664),(490,712),(395,790)],6),([(296,640),(387,648),(490,612),(560,545)],7),([(470,560),(560,535),(620,560)],4)):
    n=len(pts);P=[]
    for i in range(n-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(n-1,i+2)]
        for t in range(14):
            t/=14;P.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in(0,1)))
    P.append(pts[-1])
    for i in range(len(P)-1):u=i/(len(P)-1);d.line(P[i:i+2],fill=int(235*(1-.75*u)),width=max(2,int(w*(1.1-.6*u))))
L=L.filter(ImageFilter.GaussianBlur(2.6));a=im.split()[3];r=Image.composite(Image.new('RGB',im.size,(168,92,72)),im.convert('RGB'),L.point(lambda v:int(v*.75)));r.putalpha(a);r=r.crop(r.getbbox());r.save('m_palma.png')
