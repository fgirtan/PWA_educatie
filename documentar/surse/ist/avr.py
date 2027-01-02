import sys;from PIL import Image
L=sys.argv[3:];c=int(sys.argv[1]);w=int(sys.argv[2]);h=int(w*.62);o=Image.new('RGB',(c*w,-(-len(L)//c)*h),(150,175,195))
for i,n in enumerate(L):
    m=Image.open('out/%s.png'%n).convert('RGBA');m.thumbnail((w-8,h-8));o.paste(m,(i%c*w+4,i//c*h+4),m)
o.save('r.jpg',quality=88)
