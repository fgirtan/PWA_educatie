import json,os,glob
from PIL import Image
O='../ob/out/';N=[]
for l in open('mare.log'):
    if l.startswith('gata '):N.append(l.split()[1])
for n in set(N):
    i=Image.open('out/%s.png'%n).convert('RGBA');d=O+'ist_%s.png'%n
    if os.path.exists(d) and os.path.getmtime(d)>os.path.getmtime('out/%s.png'%n):continue
    if i.getextrema()[3][0]>250:i=i.convert('RGB')
    i.save(d);json.dump({'w':i.width,'h':i.height},open(O+'ist_%s.json'%n,'w'));print(n)
for n in 'roata_l caruta barca caravela loco roata_f flyer astronaut petri auto30 wilbur0 wilbur1 robot'.split():
    i=Image.open('out/%s.png'%n).convert('RGBA');b=i.getbbox();i.save(O+'x_%s.png'%n);json.dump(json.load(open('out/%s.json'%n)),open(O+'x_%s.json'%n,'w'))
f=open('../ob/folosite.txt').read().split();A=['ist_'+n for n in N]+['x_'+n for n in 'roata_l caruta barca caravela loco roata_f flyer astronaut petri auto30 wilbur0 wilbur1 robot'.split()]
open('../ob/folosite.txt','w').write(' '.join(dict.fromkeys(f+A)));[print(n,json.load(open('out/%s.json'%n))) for n in 'roata_l caruta barca caravela loco roata_f flyer astronaut auto30'.split()]
