import re,os,json,shutil,base64
R='/home/user/pwa_educatie/';T='/tmp/claude-0/s/434669723484/scratchpad/t/'
shutil.rmtree(T);os.makedirs(T+'documentar/pk')
s=open(R+'index.html').read()
def css(m):
    p=re.search(r'href="([^"?]+\.css)',m[0])
    if not p:return '' if 'manifest' in m[0] or 'icon' in m[0] else m[0]
    c=open(R+p[1]).read();d=os.path.dirname(p[1])
    def u(q):
        f=os.path.normpath(os.path.join(d,q[1].split('?')[0]))
        return 'url(data:font/woff2;base64,'+base64.b64encode(open(R+f,'rb').read()).decode()+')' if f.endswith('woff2') else 'url('+f+')'
    return '<style>'+re.sub(r"url\(['\"]?(?!data:|#)([^'\")]+)['\"]?\)",u,c)+'</style>'
s=re.sub(r'<link[^>]+>',css,s);rest=[]
def js(m):
    p=re.search(r'src="([^"?]+)',m[1])
    if not p:return m[0]
    if 'type="module"' in m[1]:rest.append(p[1]);return m[0]
    return '<script>'+open(R+p[1]).read().replace('</script','<\\/script')+'</script>'
s=re.sub(r'<script([^>]*)></script>',js,s)
def im(m):
    f=R+m[0];return 'data:image/jpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else m[0]
s=re.sub(r'img/(?:cards|hub)/[\w-]+\.jpg',im,s)
L=json.load(open(R+'documentar/offline.json'))+rest

from PIL import Image
P=sorted(f for f in L if re.match(r'documentar/(ob|an|vg|dz)/.*\.webp$',f));I=[];mari=[]
for f in P:
    w,h=Image.open(R+f).size;(mari if w*h>2.6e6 or max(w,h)>4000 else I).append((f,w,h))
print('mari',len(mari),'mici',len(I))
IX={};SH=[];G=2
for d in('ob','an','vg','dz'):
    q=sorted([x for x in I if x[0].split('/')[1]==d],key=lambda x:-x[2]);sh=None
    # rafturi; fiecare plansa 4096x4096
    pl=[]
    for f,w,h in q:
        ok=False
        for p in pl:
            for r in p['r']:
                if r['x']+w+G<=4096 and h<=r['h']:
                    pos=(r['x'],r['y']);r['x']+=w+G;ok=True;break
            if not ok and p['y']+h+G<=4096:
                pos=(0,p['y']);p['r'].append({'x':w+G,'y':p['y'],'h':h});p['y']+=h+G;ok=True
            if ok:p['i'].append((f,w,h,pos));break
        if not ok:pl.append({'r':[{'x':w+G,'y':0,'h':h}],'y':h+G,'i':[(f,w,h,(0,0))]})
    SH+=pl
os.makedirs(T+'documentar/pk',exist_ok=True)
for k,p in enumerate(SH):
    W=max(x[3][0]+x[1] for x in p['i']);Hh=max(x[3][1]+x[2] for x in p['i']);o=Image.new('RGBA',(W,Hh),(0,0,0,0))
    for f,w,h,(x,y) in p['i']:o.paste(Image.open(R+f).convert('RGBA'),(x,y));IX[f[11:-5]]=[k,x,y,w,h]
    o.save(T+f'documentar/pk/{k}.webp',quality=88,method=3)
k=len(SH)-1;keep={f for f,_,_ in mari};L=[f for f in L if f not in P or f in keep]
shim="<script>try{localStorage.getItem('a')}catch(e){const m={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}})}\n/* desenele mici stau in planse: documentar/pk/N.webp, [plansa, x, y, latime, inaltime] */\n(()=>{const X="+json.dumps(IX,separators=(',',':'))+",B={},U={},D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');const pl=n=>B[n]||(B[n]=new Promise((o,r)=>{const i=new Image();i.onload=()=>o(i);i.onerror=r;D.set.call(i,'documentar/pk/'+n+'.webp')}));const taie=q=>pl(q[0]).then(i=>new Promise(o=>{const c=document.createElement('canvas');c.width=q[3];c.height=q[4];c.getContext('2d').drawImage(i,q[1],q[2],q[3],q[4],0,0,q[3],q[4]);c.toBlob(b=>o(URL.createObjectURL(b)),'image/png')}));Object.defineProperty(HTMLImageElement.prototype,'src',{get(){return D.get.call(this)},set(v){const m=/documentar\\/((?:ob|an|vg|dz)\\/[\\w-]+)\\.webp/.exec(v),q=m&&X[m[1]];if(!q)return D.set.call(this,v);(U[m[1]]||(U[m[1]]=taie(q))).then(u=>D.set.call(this,u)).catch(()=>this.onerror&&this.onerror())}})})()</script>"
meta='<meta name="claude:search" content="Aplicatie educativa in romana pentru copii: module despre spatiu, corp, tehnica si Pamant, cu animatii si imagini 3D, butoane si glisoare. Versiune de test.">'
s=s.replace('<head>','<head>'+shim,1);s=s.replace('</title>','</title>'+meta,1)
open(T+'index.html','w').write(s)
for f in L:os.makedirs(os.path.dirname(T+f),exist_ok=True);shutil.copy(R+f,T+f)
A=[os.path.relpath(os.path.join(d,f),T) for d,_,F in os.walk(T) for f in F]
print(len(A),sum(os.path.getsize(T+f) for f in A)/1e6,os.path.getsize(T+'index.html')/1e6,k+1)
