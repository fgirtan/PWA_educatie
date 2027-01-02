import sys,json;from PIL import Image
L=sys.argv[3:];c=int(sys.argv[1]);w=int(sys.argv[2]);h=int(w*.6);o=Image.new('RGB',(c*w,-(-len(L)//c)*h),(150,175,195))
for i,n in enumerate(L):
    m=Image.open('out/%s.png'%n).convert('RGBA');q=json.load(open('out/%s.json'%n))
    for x,y,r,f in (q.get('r',[]) if L[i] in 'cugnot benz jamais fordt beetle volvo dacia prius tesla taxi'.split() else []):
        z=Image.open('out/%s.png'%f).convert('RGBA');zq=json.load(open('out/%s.json'%f));s=q['k']/zq['k'];z=z.resize((max(1,int(z.width*s)),max(1,int(z.height*s))));m.alpha_composite(z,(max(0,int(x-zq['ox']*s)),max(0,int(y-zq['oy']*s)))) if 1 else 0
    m.thumbnail((w-8,h-8));o.paste(m,(i%c*w+4,i//c*h+4),m)
o.save('r.jpg',quality=88)
