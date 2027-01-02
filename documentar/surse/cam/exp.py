import os,json
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageChops
O='../ob/out/'
def s(i,n):i.save(O+n+'.png');json.dump({'w':i.width,'h':i.height},open(O+n+'.json','w'));print(n,i.size)
M={'gura_lapte':'gura_l','gura_definitivi':'gura_d','gura_limba':'gura_limba','s_dinte_s':'dinte_s','s_dinte_i':'dinte_i','s_os':'os','s_gingie':'gingie','s_ochi':'ochi','s_iris':'iris','s_iris_i':'iris_i','s_nas':'nas','s_ureche':'ureche','s_piele':'piele','s_papila':'papila','baie':'baie','camera':'camera','copil':'camera_c'}
for a,b in M.items():
    if not os.path.exists(a+'.png'):continue
    i=Image.open(a+'.png').convert('RGBA' if b not in('baie','camera','camera_c','os','gingie','iris','piele','papila') else 'RGB')
    if b=='gura_limba':
        k=i.width/960;m=Image.new('L',i.size,0);d=ImageDraw.Draw(m);d.ellipse([(500-20-445)*k,(330+10-425)*k,(500-20+445)*k,(330+10+425)*k],fill=255);m=m.filter(ImageFilter.GaussianBlur(7*k));i.putalpha(ImageChops.darker(i.getchannel('A'),m))
    if b in('gura_l','gura_d'):                      # fundul gurii: fara reflexe gri, rosu inchis
        a=np.array(i).astype(float);h,w=a.shape[:2];x0,x1,y0,y1=[int(q) for q in(.40*w,.60*w,.408*h,.56*h)];z=a[y0:y1,x0:x1,:3]
        L_=z.mean(-1);S_=(z.max(-1)-z.min(-1))/(z.max(-1)+1);yy=np.linspace(0,1,y1-y0)[:,None];m=np.clip((.30-S_)/.12,0,1)*np.clip((150-L_)/25,0,1)
        from scipy.ndimage import gaussian_filter as g2
        m=g2(m,2)[...,None];z[:]=z*(1-m)+np.stack([L_*.22+16,L_*.05+5,L_*.05+6],-1)*m;i=Image.fromarray(a.clip(0,255).astype('uint8'),i.mode)
        W2=i.width/1000;c_=i.crop([int(q*W2) for q in(512,207,590,256)]).transpose(Image.FLIP_LEFT_RIGHT);mk=Image.new('L',c_.size,0);ImageDraw.Draw(mk).rectangle([int(6*W2),int(3*W2),c_.width-int(4*W2),c_.height-int(3*W2)],fill=255);mk=mk.filter(ImageFilter.GaussianBlur(2*W2));i.paste(c_,(int(410*W2),int(207*W2)),mk)
    if b in('baie','camera','camera_c'):i=i.resize((1400,788),Image.LANCZOS)
    s(i,b)
# ficat bolnav: acelasi ficat, umflat si ingalbenit
import numpy as np
from scipy.ndimage import gaussian_filter as gf
a=np.array(Image.open(O+'c_ficat.png').convert('RGBA')).astype(float);r=np.random.default_rng(3);z=gf(r.normal(0,1,a.shape[:2]),26);z/=z.std();z2=gf(r.normal(0,1,a.shape[:2]),7);z2/=z2.std();L=a[...,:3]@np.array((.35,.5,.15));v=a[...,1]>a[...,0]*.95
k=np.clip(.62+.28*z+.10*z2,.2,1)[...,None]*(~v)[...,None];t=np.stack([L*1.75+30,L*1.18+14,L*.42],-1);a[...,:3]=np.clip(a[...,:3]*(1-k)+t*k,0,255);s(Image.fromarray(a.astype('uint8')),'c_ficat_b')

i=Image.open('../cr/dg0.png').convert('RGBA').transpose(Image.FLIP_LEFT_RIGHT);i=i.crop((0,i.getbbox()[1],i.getbbox()[2],i.getbbox()[3]));A_=np.array(i)[...,3];x=A_.shape[1]-6;yy=np.nonzero(A_[:,x]>120)[0];print('varf',x/A_.shape[1],yy.mean()/A_.shape[0]);s(i,'brat')

for n in('luna_sol','mare','neb_sn','neb_pl','iss_in','cupola_r'):
    if os.path.exists(n+'.png'):s(Image.open(n+'.png').convert('RGBA'),n)
if os.path.exists('orizont.png'):
    i=Image.open('orizont.png').convert('RGBA');h0=int(i.height*.14);b=Image.new('RGBA',(i.width,i.height),(0,0,0,0));b.paste(i.crop((0,0,i.width,i.height-h0)),(0,h0));al=np.array(b)[...,3].astype(float)/255;g=np.clip(gf(al,26)*1.5,0,1)*.75+np.clip(gf(al,9),0,1)*.25;c=np.array(b).astype(float);o=c[...,:3]*al[...,None]+np.array((110,175,255.))*((1-al)*g)[...,None];A2=al+(1-al)*g;o/=np.maximum(A2,1e-4)[...,None];s(Image.fromarray(np.dstack([o.clip(0,255),A2*255]).astype('uint8')),'orizont')
import colorsys
if os.path.exists(O+'rosie.png'):
    a=np.array(Image.open(O+'rosie.png').convert('RGBA')).astype(float);L=a[...,:3].max(-1);m=(a[...,0]>a[...,1]*1.25)[...,None];v=np.stack([L*.62+10,L*.80+8,L*.34],-1);a[...,:3]=np.where(m,v,a[...,:3]);s(Image.fromarray(a.clip(0,255).astype('uint8')),'rosie_v')

if os.path.exists(O+'heli_c.png') and not os.path.exists(O+'heli_c.ok'):
    a=np.array(Image.open(O+'heli_c.png').convert('RGBA'));a[278:294,186:216]=0
    for y in range(58,96):
        for x in range(224,249):
            if a[y,x,3]<250:
                al=a[y,x,3]/255.;a[y,x,:3]=a[y,x,:3]*al+a[52,x,:3]*(1-al);a[y,x,3]=max(a[y,x,3],a[52,x,3])
    Image.fromarray(a).save(O+'heli_c.png');open(O+'heli_c.ok','w').close()
