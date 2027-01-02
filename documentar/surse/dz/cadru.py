# calculeaza incadrarea si scrie descrierea pentru aplicatie: cadru.py specie
import sys,json,math,numpy as np;from mers import deform,SP
ID=dict(allo='allosaurus',carno='carnotaurus',spino='spinosaurus',dilo='dilophosaurus',velo='velociraptor',bambi='bambiraptor',ovi='oviraptor',balaur='balaur',elop='elopteryx',stego='stegosaurus',anky='ankylosaurus',struthio='struthiosaurus',magy='magyarosaurus',palud='paludititan',telma='telmatosaurus',iguan='iguanodon_ro',zalm='zalmoxes',transy='transylvanosaurus',hatz='hatzegopteryx',alba='albadraco',ptera='pteranodon',ihtio='ichthyosaurus',plesio='plesiosaurus',mosa='mosasaurus',mega='megalodon')
s=sys.argv[1];d=np.load(s+'.npz',allow_pickle=True);J=json.loads(str(d['J']));v=d['v'].astype(float);vz=J.get('vedere') or [-74,4];az,el=map(math.radians,vz)
r=np.array([-math.sin(az),math.cos(az),0]);u=np.array([math.cos(el)*math.cos(az),math.cos(el)*math.sin(az),math.sin(el)]);up=np.cross(u,r)
if J.get('fel'):
    w={str(b):d['w'][:,j].astype(float) for j,b in enumerate(d['b'])};P=np.concatenate([deform(J,2*math.pi*i/8)(v,w)[::3] for i in range(8)]);m=(.25,.25,.25,.25)
else:P=v;m=(.45,.35,.30,.55)
X=P@r;Z=P@up;x0,x1,z0,z1=X.min()-m[0],X.max()+m[1],Z.min()-m[3],Z.max()+m[2];W=x1-x0;H=z1-z0;pw=1000 if W/H>1.15 else int(1000*max(.62,W/H/1.15));pw=pw//4*4;ph=int(round(pw*H/W/4))*4
c=r*(x0+x1)/2+up*(z0+z1)/2;M=J.get('mers');k=J['u']
D=dict(f=s,w=pw,h=ph,m=round(W*k,4))
gr=np.array([0,0,0.])
if J.get('fel'):g=r*0+np.array([0,0,3.]);D.update(n=J['N'],fel=J['fel'])
else:g=gr;D.update(n=M['N'],pas=round(M['pas']/M['duty']*k*abs(r[0]),4))
hx=J['hl'][0][0] if 'hl' in J else 0;g=g+[hx if not J.get('fel') else (v[:,0].min()+v[:,0].max())/2,0,0]
D.update(px=round(float(.5+((g-c)@r)/W),4),py=round(float(.5-((g-c)@up)/H),4),ext=[round(float((v[:,0].min()-g[0])*k),3),round(float((v[:,0].max()-g[0])*k),3)],sus=round(float(v[:,2].max()*k),2))
json.dump([ID[s],D],open('cad2/'+s+'.json','w'));print(f'{vz[0]} {vz[1]} {W:.4f} {pw} {ph}',','.join(f'{q:.4f}' for q in c),D['fel'] if J.get('fel') else 'sol')
