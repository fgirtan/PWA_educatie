import sys;from PIL import Image
n=sys.argv[3:];c=int(sys.argv[1]);w=int(sys.argv[2]);I=[Image.open(x).convert('RGBA') for x in n];H=max(int(i.height*w/i.width) for i in I);o=Image.new('RGB',(w*c,H*-(-len(I)//c)),(160,190,205))
for k,i in enumerate(I):i=i.resize((w,int(i.height*w/i.width)));o.paste(i,(k%c*w,k//c*H),i)
o.save('r.jpg',quality=90)
