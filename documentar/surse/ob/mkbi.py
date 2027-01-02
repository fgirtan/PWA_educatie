import glob,json,os
from PIL import Image
D='/home/user/pwa_educatie/documentar/bi/';Q={}
for f in sorted(glob.glob('out/bi_*.png')):
    n=os.path.basename(f)[3:-4];o=D+n+'.webp'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):Image.open(f).save(o,quality=88,method=6,alpha_quality=92)
    j=json.load(open(f[:-4]+'.json'));Q[n]=[j['x'],j['y'],j['w'],j['h']]
json.dump(Q,open('bi.json','w'));print(len(Q))
