import json,glob,os,re,shutil,math
S='/tmp/claude-0/s/434669723484/scratchpad/dn/cad2/';P='/home/user/pwa_educatie/';L=[]
for f in sorted(glob.glob(S+'*.json')):
    i,q=json.load(open(f));n=q['f'];fel=q.get('fel');need=['mers'] if fel else ['mers','loc']
    if not all(os.path.exists(S+f'{n}_{m}.webp') for m in need):continue
    for m in need:
        a,b=S+f'{n}_{m}.webp',P+f'documentar/dz/{n}_{m}.webp'
        if not os.path.exists(b) or os.path.getmtime(a)>os.path.getmtime(b):shutil.copy2(a,b)
    q['T']=round({'inot':2.4,'zbor':1.5}.get(fel,.55+.55*math.sqrt(q['sus'])),2)
    if n=='alba':q['T']=1.2
    L.append('    '+i+': '+json.dumps(q,separators=(', ',': ')).replace('"f"','f'))
p=P+'js/core/dino3.js';s=open(p).read();s=re.sub(r"/\*GEN\*/.*?/\*FIN\*/","/*GEN*/\n"+',\n'.join(L)+"\n    /*FIN*/",s,flags=re.S);open(p,'w').write(s);print(len(L))
