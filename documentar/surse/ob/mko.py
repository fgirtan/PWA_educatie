import json,glob,os
from PIL import Image
S=os.path.dirname(os.path.abspath(__file__));D='/home/user/pwa_educatie/documentar/ob';os.makedirs(D,exist_ok=True);Q={}
F=set(open(S+'/folosite.txt').read().split())
for n in sorted(F):
    f=f'{S}/out/{n}.png';o=f'{D}/{n}.webp'
    if not os.path.exists(S+f'/out/{n}.json'):print('lipsa',n);continue
    i=Image.open(f);Q[n]=[i.width,i.height]
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):i.save(o,quality=86,method=5,alpha_quality=92)
for x in glob.glob(D+'/*.webp'):
    if os.path.basename(x)[:-5] not in F:os.remove(x)
open('/home/user/pwa_educatie/js/core/obiect3.js','w').write(open(S+'/obiect3.tpl.js').read().replace('/*Q*/{}',json.dumps(Q)).replace('/*V*/{}',open(S+'/vh.json').read()));print(len(Q),sum(os.path.getsize(x) for x in glob.glob(D+'/*'))//1024,'KB')
