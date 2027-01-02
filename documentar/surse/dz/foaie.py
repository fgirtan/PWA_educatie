import sys
from PIL import Image
F=sys.argv[2:];I=[Image.open(f).convert('RGB') for f in F];w=max(i.width for i in I);o=Image.new('RGB',(w,sum(i.height for i in I)));y=0
for i in I:o.paste(i,(0,y));y+=i.height
o.save(sys.argv[1],quality=90)
