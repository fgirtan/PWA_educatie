import sys,json,os
from PIL import Image
ids='sahel ardi lucy paran habilis erectus heidel naledi neander denisova flores sapiens azi'.split();R={}
for n in ids:
    if not os.path.exists('out/h_%s_8.png'%n):continue
    F=[Image.open('out/h_%s_%d.png'%(n,i)) for i in range(9)];B=[f.getchannel('A').point(lambda v:255*(v>6)).getbbox() for f in F];b=(min(x[0] for x in B)-2,min(x[1] for x in B)-2,max(x[2] for x in B)+2,min(690,max(x[3] for x in B)+2));w,h=b[2]-b[0],b[3]-b[1];o=Image.new('RGBA',(w*3,h*3))
    for i,f in enumerate(F):o.paste(f.crop(b),(i%3*w,i//3*h))
    o.save('../ob/out/hom_%s.png'%n);json.dump({'w':o.width,'h':o.height},open('../ob/out/hom_%s.json'%n,'w'));R[n]=[w,h,345-b[0],round(592.5-b[1],1)]
print(json.dumps(R));f=open('../ob/folosite.txt').read().split();open('../ob/folosite.txt','w').write(' '.join(dict.fromkeys(f+['hom_'+n for n in R])))
