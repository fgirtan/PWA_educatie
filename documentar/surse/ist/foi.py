import sys
from PIL import Image
N=sys.argv[1:];im=Image.new('RGB',(1800,346*((len(N)+1)//2)),(120,150,190))
for i,n in enumerate(N):
    try:p=Image.open('out/%s.png'%n).convert('RGBA').resize((900,346));im.paste(p,(i%2*900,i//2*346),p)
    except Exception as e:print(n,e)
im.save('r.jpg',quality=85)
