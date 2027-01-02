import sys,json,glob
from PIL import Image
n=sys.argv[1];d=json.load(open(f'out/{n}.json'));F=sorted(glob.glob(f'out/{n}_[0-9][0-9].png'));assert len(F)==d['n'],(n,len(F))
w,h=d['w'],d['h'];c=4;o=Image.new('RGBA',(w*c,h*-(-len(F)//c)))
for i,f in enumerate(F):o.paste(Image.open(f),(w*(i%c),h*(i//c)))
o.save(f'gata/{n}.webp',quality=82,alpha_quality=85,method=5);json.dump(d,open(f'gata/{n}.json','w'))
