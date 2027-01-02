import sys
from PIL import Image
fs=sys.argv[2:];c=int(sys.argv[1]);I=[Image.open('out/h_%s.png'%f) for f in fs];w,h=I[0].size;r=(len(I)+c-1)//c;o=Image.new('RGB',(c*w,r*h),(150,175,190))
for i,m in enumerate(I):o.paste(m,(i%c*w,i//c*h),m)
o.save('r.jpg',quality=90)
