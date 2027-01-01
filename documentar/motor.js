import {lume,T,V,mat,mesh,box,cyl,lathe,tube,ext,shape,circ,puncte,clamp,sm,rng,ease,q} from './lume.js';
import {arc} from './forme.js';
const r=.45,L=1.5,PI=Math.PI,TOP=r+L+.34;let th=.6,rate=5,mode='run',G={},P,S,F,fl,sp=5;
const py=a=>r*Math.cos(a)+Math.sqrt(L*L-(r*Math.sin(a))**2);
const cu=(n)=>()=>{mode=n;th=n*PI+.02;hold=0};let hold=0;
let EXT=null;export const ctl={stare(t){EXT=t},p:{piston:()=>V(-.47,G.pi.position.y+.1,.1),biela:()=>V(Math.sin(th)*r*.5,(py(th)+Math.cos(th)*r)/2,.16),cotit:()=>V(-Math.sin(th)*.3,-Math.cos(th)*.3,.25),in:[-1.6,3.3,-.1],ev:[1.6,3.3,-.1],bujie:[.06,3.55,.05]}};
lume({env:'studio',envK:.75,bg:['#39434e','#1a2027','#07090c'],key:[-3,4,5,2.6],shadow:9,fov:26,min:1.5,max:20,steps:[
 {h:'Inima mașinii',p:'Motorul arde benzină în explozii mici și le transformă în mișcare. L-am tăiat ca să vedem înăuntru.',v:[-.42,.16,10.8,0,1.55,0],on:()=>{mode='run';rate=5},spin:.16},
 {h:'Trage aer și benzină',p:'Pistonul coboară. Se deschide o ușiță, iar aerul intră.',v:[-.18,.1,7,0,2.25,0],on:cu(0),lb:[['Supapă','ușița de intrare',()=>G.vi.localToWorld(V(0,.5,0)),-.26,.13],['Piston','',()=>V(.42,G.pi.position.y+.1,.3),.26,-.04]]},
 {h:'Strânge tare',p:'Pistonul urcă și înghesuie aerul într-un loc mic.',v:[-.1,.08,6.6,0,2.25,0],on:cu(1),lb:[['Piston','urcă',()=>V(.42,G.pi.position.y+.1,.3),.26,-.04]]},
 {h:'Bum!',p:'O scânteie aprinde amestecul. Explozia împinge pistonul în jos cu putere.',v:[-.1,.08,6.4,0,2.2,0],on:cu(2),lb:[['Bujia','face scânteia',[0,3.1,.1],.24,.10]]},
 {h:'Dă fumul afară',p:'Se deschide cealaltă ușiță și pistonul împinge fumul spre țeava de eșapament.',v:[.12,.1,7,0,2.3,0],on:cu(3),lb:[['Supapă','ușița de ieșire',()=>G.ve.localToWorld(V(0,.5,0)),.26,.06]]},
 {h:'Din sus-jos în rotund',p:'Pistonul merge sus și jos, iar manivela face din asta o învârtire. Așa se mișcă roțile.',v:[-.75,.12,7.4,0,.75,0],on:()=>{mode='run';rate=3.2},lb:[['Bielă','',()=>V(Math.sin(th)*r*.5,(py(th)+Math.cos(th)*r)/2,.16),.26,.05],['Arbore cotit','se învârte',()=>V(-Math.sin(th)*.3,-Math.cos(th)*.3,.25),.26,-.14]]},
 {h:'Mai multe lucrează pe rând',p:'Cele mai multe mașini au patru pistoane. Când unul se odihnește, altul împinge.',v:[1.25,.28,9.5,0,1.1,0],mv:[1.25,.28,12,0,2.7,0],on:()=>{mode='run';rate=sp},btns:[...['Trage aer','Strânge','Explodează','Dă afară'].map((t,k)=>[t,()=>{cu(k)()}]),['Merge singur',()=>{mode='run';rate=sp}]],sl:[{t:'Viteză',min:1,max:22,step:.5,val:5,get:()=>sp,fmt:v=>v<6?'încet':v<14?'mai repede':'foarte repede',on:v=>{rate=sp=v}}]}],
 setup({sc}){const al=mat('#b9bec4',{r:.42,m:.9,g:.3,s:9}),cast=mat('#8d949b',{r:.62,m:.75,g:.55,s:16,bump:.004}),st=mat('#d9dde2',{r:.16,m:1,g:.15,s:20}),dk=mat('#4b5057',{r:.38,m:.9,g:.3}),red=mat('#a3211c',{r:.62,g:.18,s:12}),cu=mat('#c98a3a',{r:.28,m:1});
  const E=G.e=new T.Group();sc.add(E);
  // bloc: jumatatea din spate, cu cilindrul scobit
  const hb=(z0)=>{const s=new T.Shape();s.moveTo(-.95,0);s.lineTo(-.95,z0);s.lineTo(.95,z0);s.lineTo(.95,0);s.lineTo(.52,0);s.absarc(0,0,.52,0,PI,false);s.lineTo(-.95,0);return s};
  let g=ext(hb(.9),1.72,0,48);g.rotateX(-PI/2);const bl=mesh(g,[cast,cast],0,.98,0,E);bl.castShadow=true;
  const li=mesh(cyl(.52,.52,1.72,64,true,PI/2,PI),mat('#cfd4d9',{r:.2,m:1,g:.35,s:3,side:T.BackSide}),0,1.84,0,E);li.receiveShadow=true;
  for(const s of[-1,1]){const f=shape([[.52,.98],[.95,.98],[.95,2.7],[.52,2.7]],[(()=>{const p=new T.Path();p.moveTo(.66,1.25);p.lineTo(.66,2.55);p.lineTo(.83,2.55);p.lineTo(.83,1.25);return p})()]);const m=mesh(new T.ShapeGeometry(f),red.clone(),0,0,.003,E);m.material.side=T.DoubleSide;m.scale.x=s;m.castShadow=false;const w=mesh(box(.17,1.3,.02,.005),new T.MeshPhysicalMaterial({color:'#1f7f86',roughness:.35,emissive:'#0a3c40',emissiveIntensity:.5}),s*.745,1.9,.002,E);w.castShadow=false}
  for(let i=0;i<5;i++)for(const s of[-1,1])mesh(box(.08,.05,.86,.015),cast,s*.98,1.2+i*.3,-.46,E);
  // carter
  const c=new T.Shape();c.moveTo(-.95,.98);c.lineTo(-1.05,.5);c.lineTo(-1.05,-.45);c.quadraticCurveTo(-1,-.85,-.7,-.85);c.lineTo(.7,-.85);c.quadraticCurveTo(1,-.85,1.05,-.45);c.lineTo(1.05,.5);c.lineTo(.95,.98);c.lineTo(.52,.98);c.lineTo(.52,.86);c.quadraticCurveTo(.9,.6,.92,.3);c.lineTo(.92,-.4);c.quadraticCurveTo(.88,-.73,.62,-.73);c.lineTo(-.62,-.73);c.quadraticCurveTo(-.88,-.73,-.92,-.4);c.lineTo(-.92,.3);c.quadraticCurveTo(-.9,.6,-.52,.86);c.lineTo(-.52,.98);
  g=ext(c,.8,0);g.translate(0,0,-.8);mesh(g,[red,cast],0,0,0,E);mesh(box(2.1,1.85,.1,.04),cast,0,.06,-.85,E);const oil=mesh(box(1.5,.2,.78,.02),new T.MeshPhysicalMaterial({color:'#a8690f',roughness:.06,transparent:true,opacity:.8}),0,-.62,-.4,E);oil.castShadow=false;
  // chiulasa cu cele doua canale
  const pt=(s)=>{const p=new T.Path();p.moveTo(s*.10,2.7);p.lineTo(s*.12,2.86);p.quadraticCurveTo(s*.14,3.22,s*.62,3.26);p.lineTo(s*.96,3.28);p.lineTo(s*.96,3.0);p.lineTo(s*.72,2.98);p.quadraticCurveTo(s*.46,2.94,s*.42,2.82);p.lineTo(s*.42,2.7);return p};
  const hs=new T.Shape();hs.moveTo(-.95,2.7);const l=pt(-1).getPoints(20),R=pt(1).getPoints(20);// contur cu canalele scobite
  hs.lineTo(-.42,2.7);l.slice().reverse().forEach(a=>{if(a.x>-.955)hs.lineTo(a.x,a.y)});const top=[[-.95,3.0],[-.95,2.7]];
  const mk=p=>{const m=mesh(ext(shape(p),.62,0),[red,al],0,0,-.62,E);return m};const A=l.filter(a=>a.x>-.958),i0=l.findIndex(a=>a.x<-.95);
  const up=l.slice(0,i0+1).map(a=>[a.x,a.y]),lo=l.slice(i0+1).map(a=>[a.x,a.y]);
  mk([[-.95,2.7],...lo.slice().reverse(),]);mk([...lo.map(a=>[-a[0],a[1]]),[.95,2.7]]);
  mk([...up.slice().reverse(),[-.05,2.7],[.05,2.7],...up.map(a=>[-a[0],a[1]]),[.95,3.52],[-.95,3.52]].filter((a,i)=>1));
  mesh(box(1.9,.84,.3,.02),al,0,3.11,-.76,E);mesh(cyl(.5,.5,.03,48,false,PI/2,PI),dk,0,2.715,0,E);
  // galerii
  const pipe=(s,m)=>{const o=mesh(tube([[s*.9,3.14,-.32],[s*1.3,3.16,-.32],[s*1.75,3.35,-.32],[s*2.05,3.85,-.34]],.2,60,28),m,0,0,0,E);return o};pipe(-1,mat('#30353b',{r:.35,m:.6}));pipe(1,mat('#8a6a52',{r:.4,m:1,g:.7,s:5}));
  for(const s of[-1,1])mesh(box(.07,.5,.62,.02),al,s*.99,3.13,-.32,E);
  // bujia
  const bj=new T.Group();bj.position.set(0,2.70,0);E.add(bj);mesh(lathe([[0,0],[.018,0],[.018,.05],[.055,.06],[.055,.3],[.10,.31],[.10,.42],[.058,.43],[.05,.8],[.025,.82],[.025,.95],[0,.95]],32),mat('#f2f0ea',{r:.18,coat:1,g:.05}),0,0,0,bj);mesh(cyl(.10,.10,.12,6),st,0,.37,0,bj);mesh(cyl(.06,.06,.24,24),st,0,.18,0,bj);mesh(tube([[.05,.05,0],[.05,-.04,0],[0,-.05,0]],.011,12,8),st,0,0,0,bj);mesh(tube([[0,.95,0],[0,1.3,-.05],[-.3,1.7,-.4],[-1,1.9,-.9]],.045,40,14),mat('#1c1e22',{r:.6}),0,0,0,bj);
  // supape + arcuri + came
  const vp=s=>{const v=new T.Group();v.position.set(s*.27,2.72,-.14);E.add(v);mesh(lathe([[0,0],[.155,0],[.16,.02],[.11,.06],[.035,.16],[.026,.3],[.026,1.02],[0,1.02]],40),st,0,0,0,v);const a=arc(.085,.30,6,.014,dk);a.position.y=.70;v.add(a);mesh(cyl(.11,.11,.035,32),st,0,1.01,0,v);return v};G.vi=vp(-1);G.ve=vp(1);
  const cm=s=>{const o=new T.Group();o.position.set(s*.27,3.93,-.14);E.add(o);const h=new T.Shape();h.absarc(0,0,.12,PI*.0,PI,false);h.quadraticCurveTo(-.10,-.16,-.045,-.215);h.quadraticCurveTo(0,-.25,.045,-.215);h.quadraticCurveTo(.10,-.16,.12,0);const g=ext(h,.16,.008);g.translate(0,0,-.08);mesh(g,st,0,0,0,o);const x=mesh(cyl(.055,.055,1,24),dk,0,0,-.3,o);x.rotation.x=PI/2;return o};G.ci=cm(-1);G.co=cm(1);
  // ansamblul mobil
  const conv=(z,ph)=>{const a=new T.Group();a.position.z=z;const pi=new T.Group();a.add(pi);mesh(lathe([[0,.30],[.40,.30],[.49,.285],[.50,.27],[.50,.22],[.475,.22],[.475,.19],[.50,.19],[.50,.14],[.475,.14],[.475,.11],[.50,.11],[.50,.06],[.48,.06],[.48,.03],[.50,.03],[.50,-.3],[.45,-.3],[.45,.1],[0,.12]],72),al,0,0,0,pi);for(const y of[.205,.125,.045])mesh(new T.TorusGeometry(.488,.014,10,72),dk,0,y,0,pi).rotation.x=PI/2;const pn=mesh(cyl(.085,.085,.86,24),st,0,0,0,pi);pn.rotation.x=PI/2;
   const ro=new T.Group();a.add(ro);const sh=new T.Shape();sh.moveTo(-.105,.14);sh.bezierCurveTo(-.075,.5,-.065,1.1,-.07,L-.1);sh.absarc(0,L,.135,PI*1.2,-PI*.2,true);sh.bezierCurveTo(.065,1.1,.075,.5,.105,.14);sh.absarc(0,0,.2,PI*.25,PI*.75,true);sh.holes=[circ(0,0,.125),circ(0,L,.082)];const g=ext(sh,.13,.014,40);g.translate(0,0,-.065);mesh(g,mat('#9aa0a7',{r:.35,m:1,g:.35,s:10}),0,0,0,ro);for(const s of[-1,1]){const b=mesh(cyl(.035,.035,.34,16),dk,s*.19,-.01,0,ro)}
   const ck=new T.Group();a.add(ck);const w=new T.Shape();w.moveTo(-.16,.5);w.absarc(0,r,.17,PI*.95,.05*PI,true);w.lineTo(.2,0);w.lineTo(.48,-.12);w.absarc(0,-.05,.5,-.12,-PI+.12,true);w.lineTo(-.2,0);for(const z of[-.19,.11]){const e=ext(w,.09,.012,40);e.translate(0,0,z);mesh(e,cast,0,0,0,ck)}const p=mesh(cyl(.125,.125,.3,32),st,0,r,0,ck);p.rotation.x=PI/2;return{a,pi,ro,ck,ph,set(t){const q=t+ph;pi.position.y=py(q);ck.rotation.z=-q;const x=Math.sin(q)*r,y=Math.cos(q)*r;ro.position.set(x,y,0);ro.rotation.z=Math.asin(x/L)}}};
  const m=conv(0,0);G.pi=m.pi;G.m=m;E.add(m.a);const ax=mesh(cyl(.14,.14,.9,32),st,0,0,-.62,E);ax.rotation.x=PI/2;G.ax=ax;const a2=mesh(cyl(.14,.14,.4,32),st,0,0,.36,E);a2.rotation.x=PI/2;
  // echipa de patru
  const Q=G.q=new T.Group();Q.rotation.y=0;sc.add(Q);G.c4=[[-1.8,0],[-.6,PI],[.6,PI],[1.8,0]].map(([z,p])=>{const k=conv(z,p);Q.add(k.a);return k});for(const z of[-2.55,-1.2,0,1.2,2.4]){const b=mesh(cyl(.14,.14,z<-2?1:.84,32),st,0,0,z,Q);b.rotation.x=PI/2}const fw=G.fw=new T.Group();fw.position.z=-3;Q.add(fw);const fg=mesh(cyl(.95,.95,.16,96),dk,0,0,0,fw);fg.rotation.x=PI/2;const ro=mesh(new T.TorusGeometry(.95,.05,8,90),st,0,0,0,fw);for(let i=0;i<8;i++){const b=mesh(cyl(.05,.05,.2,6),st,Math.cos(i*PI/4)*.35,Math.sin(i*PI/4)*.35,.02,fw);b.rotation.x=PI/2}
  G.gl=G.c4.map(k=>{const s=new T.Sprite(new T.SpriteMaterial({map:gl(),blending:T.AdditiveBlending,depthWrite:false,color:'#ff8a2a'}));s.scale.setScalar(2);k.a.add(s);return s});
  P=puncte(900,{soft:1});S=puncte(400,{add:false,soft:1});sc.add(P.m,S.m);const R2=rng(5);P.r=Array.from({length:900},()=>[Math.sqrt(R2()),R2()*6.283,R2(),R2()]);
  fl=new T.PointLight('#ff9a3c',0,6,1.6);fl.position.set(0,2.5,.5);sc.add(fl);F=new T.Sprite(new T.SpriteMaterial({map:gl(),blending:T.AdditiveBlending,depthWrite:false,color:'#fff'}));F.position.set(0,2.62,.05);sc.add(F);
  G.fl=mesh(new T.PlaneGeometry(60,60),mat('#161a1f',{r:.5,g:.2,s:.4}),0,-1.25,0,sc);G.fl.rotation.x=-PI/2;G.fl.castShadow=false;
  mesh(box(2.4,.12,1.6,.03),mat('#22262b',{r:.5,m:.5}),0,-1.17,-.35,E);for(const x of[-.8,.8])mesh(box(.14,.35,.9,.03),dk,x,-.98,-.4,E)},
 tick(a,dt,t,i,rd){const four=i==6;G.e.visible=!four;G.q.visible=four;P.m.visible=S.m.visible=F.visible=!four;
  if(EXT!=null)th=EXT;else if(mode=='run')th+=dt*rate*(i==0?.8:1);else{const k=th-mode*PI;if(k<PI-.03)th=Math.min(mode*PI+PI-.03,th+dt*(mode==2?(k<.06?.14:2.3):1.25));else{hold+=dt;if(hold>1.1){hold=0;th=mode*PI+.02}}}
  const c=((th%(4*PI))+4*PI)%(4*PI),s=Math.floor(c/PI),k=c/PI-s;
  if(four){G.c4.forEach((m,j)=>{m.set(th);const o=[0,3*PI,PI,2*PI][j],cc=((th+o)%(4*PI)+4*PI)%(4*PI),q=(cc-2*PI)/PI;G.gl[j].position.set(0,py(th+m.ph)+.55,0);G.gl[j].material.opacity=q>=0&&q<1?Math.exp(-q*3.2)*Math.min(1,q*14):0});G.fw.rotation.z=-th;fl.intensity=0;return}
  G.m.set(th);const li=s==0?Math.sin(PI*clamp(k*.98+.02))**.7*.16:0,lo=s==3?Math.sin(PI*clamp(k*.98+.02))**.7*.16:0;G.vi.position.y=2.72-li;G.ve.position.y=2.72-lo;G.ci.rotation.z=(c-PI/2)/2;G.co.rotation.z=(c-3.5*PI)/2;
  const y0=G.pi.position.y+.31,y1=2.69,H=Math.max(.02,y1-y0),fire=s==2?Math.exp(-k*2.6)*Math.min(1,k*16):0,spark=s==2&&k<.10?1:s==1&&k>.965?1:0;
  F.material.opacity=spark?.95:0;F.scale.setScalar(.5+Math.random()*.2);fl.intensity=fire*26+spark*5;
  for(let j=0;j<900;j++){const[e,f,g,h]=P.r[j];let x,y,z,al=0,sz=.05,C=[.35,.75,1];
   if(j<620){const w=f+a.F.t*.3*(h-.5),rr=e*.45;x=Math.cos(w)*rr;z=Math.sin(w)*rr*.9;y=y0+.03+((g+Math.sin(a.F.t*1.5+j)*.03)*.94+.02)*H;if(s==0){const fr=k*1.1-h*.9;al=clamp(fr*5);y=y1-(y1-y)*clamp(fr*3.);if(al<1)x=-.27+(x+.27)*clamp(fr*4);al*=.5}else if(s==1){al=.5+.15*k;sz=.05}
    else if(s==2){const d=Math.hypot(x,z,y-2.6),on=sm(d-.12,d+.06,k*9);al=.5+on*fire*1.7;C=on?[1,.28+.5*fire*(1-e*.4),.06+.3*fire*fire]:C;sz=.05+on*.17*Math.sqrt(fire)+on*.03;if(on&&fire<.2){al=.28+fire;C=[.75,.5,.38]}}
    else{const gone=k*1.15-h;al=gone>0?clamp(.28-gone*3):.28;C=[.7,.6,.55];sz=.09}}
   else{const l=((g+a.F.t*.8)%1);if(s==0&&j%2&&li>.02){const u=l;x=-1.0+u*.62+(u>.7?(u-.7)*.35:0);y=3.14-Math.max(0,u-.55)**2*2.1+(h-.5)*.16;z=-.16+(e-.5)*.12;al=.75*Math.min(1,li*9)*Math.sin(u*PI)}else if(s==3&&j%2==0&&lo>.02){const u=l;x=.27+u*.75;y=2.78+Math.sqrt(u)*.36+(h-.5)*.16;z=-.16+(e-.5)*.12;al=.5*Math.min(1,lo*9)*Math.sin(u*PI);C=[.85,.75,.7];sz=.11}else{x=y=z=0}}
   P.put(j,x,y,z,al,sz);P.C.set(C,j*3)}P.up();
  for(let j=0;j<400;j++){const u=((j/400+a.F.t*.16)%1),on=i==0||i==4;const x=2.05+u*.9+Math.sin(j*3.1+a.F.t)*.14*u,y=3.9+u*2.4,z=-.34+Math.cos(j*2.3+a.F.t)*.2*u;S.put(j,x,y,z,on?.05*(1-u)*Math.min(1,u*8):0,.35+u*1.5)}S.u.c.value.set('#aeb4ba');S.up()}});
function gl(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,220,160,.7)');r.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
