
import json,glob,os
from PIL import Image
S=os.path.dirname(os.path.abspath(__file__));D='/home/user/pwa_educatie/documentar/vg';os.makedirs(D,exist_ok=True);Q={}
for f in sorted(glob.glob(S+'/out/*.png')):
    n=os.path.basename(f)[:-4];pl=not n.startswith(('s_','nor'));o=D+'/'+('p_' if pl else '')+n+'.webp'
    try:i=Image.open(f);i.load()
    except Exception:continue
    if pl:
        if not os.path.exists(f[:-4]+'.json'):continue
        j=json.load(open(f[:-4]+'.json'));Q[n]=[i.width,i.height,round(j['px'],3),round(j['py'],3)]
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):i.save(o,quality=84 if pl else 82,method=5,alpha_quality=90)
open('/home/user/pwa_educatie/js/core/decor3.js','w').write(open(S+'/decor3.tpl.js').read().replace('/*Q*/{}',json.dumps(Q)).replace('/*B*/{}',open(S+'/../ob/bi.json').read()))
print(len(Q),sum(os.path.getsize(x) for x in glob.glob(D+'/*'))//1024,'KB',sorted(Q))
