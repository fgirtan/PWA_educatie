import sys,glob,os
from PIL import Image
for f in('rex','tri','bra'):
    for m in('mers','loc'):
        F=sorted(glob.glob(f'cad/{f}_{m}_*.png'));n={'rex':20,'tri':24,'bra':28}[f] if m=='mers' else 16
        if len(F)<n:print(f,m,len(F),'/',n);continue
        i=Image.open(F[0]);w,h=i.size;o=Image.new('RGBA',(w*4,h*-(-n//4)))
        for k,x in enumerate(F[:n]):o.paste(Image.open(x).convert('RGBA'),(w*(k%4),h*(k//4)))
        os.makedirs(sys.argv[1],exist_ok=True);p=f'{sys.argv[1]}/{f}_{m}.webp';o.save(p,quality=80,alpha_quality=85,method=5);print(p,o.size,os.path.getsize(p)//1024,'KB')
