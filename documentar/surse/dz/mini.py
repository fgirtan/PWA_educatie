# foi mici (10 cadre de mers + 1 de stat) pentru dinozaurii din scenele cu mai multe animale
import re,json
from PIL import Image
D='/home/user/pwa_educatie/';s=open(D+'js/core/dino3.js').read();out={}
M=dict(sauropod='bra',trike='tri',stego='stego',trex='rex',ptero='ptera',raptor='velo',**{'trex:allo':'allo','dolphin:ichthyo':'ihtio','plesio':'plesio'})
for nm,f in M.items():
    l=next(x for x in s.split('\n') if re.search(r"f: ['\"]%s['\"]"%f,x));g=lambda k:float(re.search(r'"?\b%s"?: ([\d.]+)'%k,l).group(1))
    w,h,n,m=int(g('w')),int(g('h')),int(g('n')),g('m');fel='"fel"' in l
    if 'px' in l:py=g('py')
    else:
        c=re.search(r"\bc: \[[-\d.]+, ([\d.]+)\]",l).group(1);py=.5+float(c)/(m*h/w)
    A=Image.open(D+'documentar/dz/%s_mers.webp'%f).convert('RGBA');fr=[A.crop(((i%4)*w,i//4*h,(i%4)*w+w,i//4*h+h)) for i in(round(k*n/10)%n for k in range(10))]
    if not fel:B=Image.open(D+'documentar/dz/%s_loc.webp'%f).convert('RGBA');fr.append(B.crop((0,0,w,h)))
    else:fr.append(fr[0])
    bb=[x.split()[3].point(lambda v:255*(v>40)).getbbox() for x in fr];x0,y0,x1,y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb)
    foot=py*h if not fel else y1;st=bb[-1];H=foot-st[1] if not fel else y1-y0
    k=min(1,420/(x1-x0));cw,ch=round((x1-x0)*k),round((y1-y0)*k);S=Image.new('RGBA',(cw*4,ch*3))
    for i,x in enumerate(fr):S.paste(x.crop((x0,y0,x1,y1)).resize((cw,ch),Image.LANCZOS),((i%4)*cw,i//4*ch))
    S.save(D+'documentar/dz/mini_%s.webp'%f,quality=82,method=6)
    out[nm]=[f,cw,ch,round(((st[0]+st[2])/2-x0)*k,1),round((foot-y0)*k,1),round(H*k,1),1 if fel else 0]
print(json.dumps(out))
