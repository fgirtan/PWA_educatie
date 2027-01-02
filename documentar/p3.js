// P3: "timbre" 3D puse in desenul vechi. Modulul cere un om / un animal la o pozitie, noi il randam intr-o foaie comuna
// (o singura trecere pe cadru) si il asezam cu drawImage exact unde statea desenul vechi.
import * as T from 'three';
import {lumini,clamp,mix} from './lume.js';
import {om} from './oameni.js';
const LAT=2048,cv=document.createElement('canvas');cv.width=cv.height=LAT;let R=null;const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,-20,20);let gata=false,rau=false;
const tip={};export const inreg=(k,f)=>{tip[k]=f};
const ob=new Map();let cer=[],nr={},acum=-1,cadru=0;
async function porneste(){R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'high-performance'});R.setSize(LAT,LAT,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.setClearColor(0,0);R.autoClear=false;R.setScissorTest(true);R.localClippingEnabled=true;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const s=await lumini(R,sc,{env:'studio',envK:.5,shadow:3,key:[-3,5,5,2.2]});s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0006;s.shadow.normalBias=.006;const f=new T.DirectionalLight('#cfe2ff',.35);f.position.set(4,1,3);sc.add(f);gata=true}
porneste().catch(e=>{rau=true;console.warn('P3',e)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();rau=true});
function foaie(){ // randeaza cererile cadrului trecut
 cadru++;const L=cer;cer=[];nr={};if(!L.length)return;let k=1;const M=6;
 for(let inc=0;inc<8;inc++){let x=0,y=0,rh=0,ok=true;for(const c of L.sort((a,b)=>b.h-a.h)){const w=Math.ceil(c.w*k),h=Math.ceil(c.h*k);if(x+w+M>LAT){x=0;y+=rh+M;rh=0}if(w>LAT||y+h>LAT){ok=false;break}c.s=[x,y,w,h];x+=w+M;rh=Math.max(rh,h)}if(ok)break;k*=.82}
 R.setScissor(0,0,LAT,LAT);R.clear();
 for(const o of ob.values())if(o.o)o.o.g.visible=false;
 for(const c of L){const o=c.ob;if(!o.o||!c.s)continue;o.o.g.visible=true;o.o.la(c.q,c);const[x,y,w,h]=c.s,r=c.r;Object.assign(cam,{left:r[0],right:r[2],top:-r[1],bottom:-r[3]});cam.updateProjectionMatrix();R.shadowMap.autoUpdate=h>150;R.setViewport(x,LAT-y-h,w,h);R.setScissor(x,LAT-y-h,w,h);R.render(sc,cam);o.o.g.visible=false;o.s=c.s;o.r=r;o.n=cadru}
 if(ob.size>26)for(const[k,o]of ob)if(cadru-o.v>240){ob.delete(k);if(o.o){sc.remove(o.o.g);o.o.scoate?.()}}}
// cere(ctx, fel, cheie, q, r): r=[x0,y0,x1,y1] in coordonatele curente ale ctx (y in jos). Intoarce true daca s-a desenat.
export function cere(ctx,fel,cheie,q,r){if(rau)return false;if(!(ctx instanceof CanvasRenderingContext2D))return true;if(!gata)return true;
 const t=document.timeline.currentTime;if(t!==acum){acum=t;foaie()}const n=nr[cheie]=(nr[cheie]||0)+1,key=fel+cheie+'#'+n;let o=ob.get(key);if(!o){o={v:cadru,t0:performance.now()};ob.set(key,o);tip[fel](q).then(x=>{x.g.visible=false;sc.add(x.g);o.o=x}).catch(e=>{o.rau=true;console.warn('P3',fel,cheie,e)})}o.v=cadru;if(o.rau)return false;
 const m=ctx.getTransform(),e=Math.hypot(m.a,m.b),e2=Math.hypot(m.c,m.d),K=Math.min(1,1500/Math.max((r[2]-r[0])*e,(r[3]-r[1])*e2)),w=(r[2]-r[0])*e*K,h=(r[3]-r[1])*e2*K;
 if(w>=2&&h>=2&&w<1e5)cer.push({ob:o,q,r,w:Math.max(8,w),h:Math.max(8,h)});
 if(!o.s||cadru-o.n>3)return performance.now()-o.t0<6000;const s=o.s,b=o.r;ctx.drawImage(cv,s[0],s[1],s[2],s[3],b[0]+(q.dx||0),b[1]+(q.dy||0),b[2]-b[0],b[3]-b[1]);return true}
// ---------- oameni ----------
const FEM={long:1,bob:1,pony:1,bun:1};const PIELE=new T.Color('#f0bd98');
function cine(ay,o){if(o.om)return o.om;const f=FEM[o.style]||o.skirt;return ay<1.5?'bebe':ay<4?'mic':ay<11?(f?(o.shorts||o.style=='pony'?'fata':'fatal'):o.shorts?'baiat':'baiatl'):ay<19?(f?'adof':'adob'):ay<60?(f?'femeie':o.sleeve=='long'&&o.lucru?'mester':'barbat'):f?'bunica':'bunic'}
const culP=(c)=>{const k=new T.Color(c||'#f0bd98');return new T.Color(Math.min(1.1,k.r/PIELE.r),Math.min(1.1,k.g/PIELE.g),Math.min(1.1,k.b/PIELE.b))};
inreg('om',async q=>{const a=await om(q.id,{shirt:q.shirt,pants:q.pants,hair:q.hair,skin:culP(q.skin)});const g=new T.Group(),gi=new T.Group();gi.add(a.g);g.add(gi);if(q.sclera)Object.keys(a.I.g).forEach((n,i)=>{if(n=='ochi'&&a.mat[i])a.mat[i].color.multiply(new T.Color(q.sclera))});
 if(q.ochelari){const m=new T.MeshPhysicalMaterial({color:'#2c2228',roughness:.3,metalness:.4}),gl=new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.14,roughness:.02}),O=new T.Group(),e=a.R['eye.L'].h,h=a.R.head.h,rr=Math.abs(e.x)*.62;for(const s of[-1,1]){const t=new T.Mesh(new T.TorusGeometry(rr,rr*.09,8,32),m);t.position.set(s*e.x,0,0);const l=new T.Mesh(new T.CircleGeometry(rr,24),gl);l.position.set(s*e.x,0,0);const b=new T.Mesh(new T.CylinderGeometry(rr*.07,rr*.07,rr*3,6),m);b.rotation.x=1.5708;b.position.set(s*(e.x+rr),0,-rr*1.5);O.add(t,l,b)}const p=new T.Mesh(new T.CylinderGeometry(rr*.07,rr*.07,e.x*2-rr*2,6),m);p.rotation.z=1.5708;O.add(p);O.position.set(0,e.y-h.y,e.z-h.z+rr*1.15);a.B.head.add(O)}
 const Qy=new T.Quaternion(),Y=new T.Vector3(0,1,0),v=new T.Vector3(),w1=new T.Vector3(),H=a.R;const leg=[H['upperleg01.L'].h.distanceTo(H['lowerleg01.L'].h),H['lowerleg01.L'].h.distanceTo(H['foot.L'].h)],arm=[H['upperarm01.L'].h.distanceTo(H['lowerarm01.L'].h),H['lowerarm01.L'].h.distanceTo(H['wrist.L'].h)],mana=H['wrist.L'].h.distanceTo(H['finger3-1.L'].h)*.9,sole=H['foot.L'].h.y;
 const[cb,ct,cz]=a.I.cap;let clip=null;
 return{g,a,scoate(){a.mat.forEach(m=>m.dispose());a.me.skeleton.dispose()},la(q){const P=q.p,yaw=P.turn*1.25;Qy.setFromAxisAngle(Y,-yaw);
  // o directie de pe ecran (y in jos) -> in corpul intors
  const dir=(x,y,z=0)=>{v.set(x,-y,z).applyQuaternion(Qy);return[v.x,v.y,v.z]};
  if(q.cap){a.pune({head:[-(P.gy||0)*-.10,(P.gx||0)*.22,0],privire:[P.gx||0,-(P.gy||0)],zambet:P.zambet,gura:P.gura,clip:P.clip});gi.rotation.set(0,yaw,0);gi.position.set(0,0,0);g.scale.setScalar(2.1/(ct-cb));a.g.position.set(0,-(ct+cb)/2,-cz*.5);g.position.set(0,0,0);if(!clip){clip=new T.Plane(new T.Vector3(0,1,0),0);a.mat.forEach((m,i)=>{m.clippingPlanes=[clip]});const k=Object.keys(a.I.g);k.forEach((n,i)=>{if(n=='haine'||n=='pantofi')a.mat[i].visible=false})}clip.constant=1.02;return}
  const sd=P.side,S={armL:null};const lim=(n,A,B)=>dir(B[0]-A[0],B[1]-A[1],n);const s1=sd?'.L':'.R',s2=sd?'.R':'.L';
  // '.R' al omului e in stanga ecranului cand sta cu fata; din profil (spre dreapta) '.R' e cel din fata
  const zf=sd?0:.07,o={};const pa=(s,A)=>{const k=s=='.R'?'L':'R';o['arm'+k]=dir(A[1][0]-A[0][0],A[1][1]-A[0][1],zf*(sd?0:1)*.3);o['fore'+k]=dir(A[2][0]-A[1][0],A[2][1]-A[1][1],zf*.9*P.ua)};pa(s1,P.AL);pa(s2,P.AR);
  const pl=(s,L)=>{const k=s=='.R'?'L':'R';const ex=sd?0:0,sit=!sd&&P.sit?1:0;o['th'+k]=dir(L[1][0]-L[0][0],L[1][1]-L[0][1],sit?.3:0);o['sh'+k]=dir(L[2][0]-L[1][0],L[2][1]-L[1][1]);const d=dir(L[2][0]-L[1][0],L[2][1]-L[1][1]);const u=Math.atan2(-d[2],-d[1]);o['foot'+k]=clamp(u>0?u*.75:u*.45,-.5,1.1)+(sd?0:0)};pl(s1,P.LL);pl(s2,P.LR);
  o.lean=sd?P.lean:0;gi.rotation.set(0,yaw,sd?0:-P.lean);o.head=[sd?(P.ht-P.lean*.55)+(P.gy||0)*.15:(P.gy||0)*.15,(P.gx||0)*.35-(sd?yaw*.12:0),sd?0:-(P.ht-P.lean*.55)];o.privire=[(P.gx||0)*.8,-(P.gy||0)*.8];
  o.pumnL=sd?(P.grR?1.1:P.opR?.05:.35):(P.grL?1.1:P.opL?.05:.35);o.pumnR=sd?(P.grL?1.1:P.opL?.05:.35):(P.grR?1.1:P.opR?.05:.35);o.zambet=P.zambet;o.gura=P.gura;o.clip=P.clip;
  a.g.position.set(0,0,0);g.scale.setScalar(1);a.pune(o);g.position.set(0,0,0);g.updateMatrixWorld(true);
  const wp=n=>a.B[n].getWorldPosition(new T.Vector3());
  // bazinul peste bazinul desenului; cine sta pe talpi atinge exact pamantul
  const h1=wp('upperleg01.L'),h2=wp('upperleg01.R');let x=P.hip[0]-(h1.x+h2.x)/2,y=-P.hip[1]-(h1.y+h2.y)/2;if(P.talpi){const f=Math.min(wp('foot.L').y-sole,wp('foot.R').y-sole);y=-P.sol-f}g.position.set(x,y,0);
  // maini si picioare care trebuie sa ajunga la o tinta (ghidon, pedala)
  const IK=(s,brat,t,pol)=>{const[A,B2]=brat?['upperarm01'+s,'lowerarm01'+s]:['upperleg01'+s,'lowerleg01'+s],L=brat?arm:leg;g.updateMatrixWorld(true);const p=wp(A),d=new T.Vector3(t[0]-p.x,-t[1]-p.y,0),l2=L[1]+(brat?mana:0);let D=d.length();const mx=(L[0]+l2)*.999;if(D>mx){D=mx}d.normalize();const ca=clamp((L[0]*L[0]+D*D-l2*l2)/(2*L[0]*D),-1,1),an=Math.acos(ca);const r1=Math.atan2(d.y,d.x)+pol*an;const e=[Math.cos(r1)*L[0],Math.sin(r1)*L[0]];const f=[d.x*D-e[0],d.y*D-e[1]];const k=s=='.R'?'L':'R';o[(brat?'arm':'th')+k]=dir(e[0],-e[1]);o[(brat?'fore':'sh')+k]=dir(f[0],-f[1]);if(!brat&&P.picior)o['foot'+k]=0};
  let ik=false;if(P.tL){IK(s1,1,P.tL,-1);ik=true}if(P.tR){IK(s2,1,P.tR,-1);ik=true}if(P.pL){IK(s1,0,P.pL,1);ik=true}if(P.pR){IK(s2,0,P.pR,1);ik=true}if(ik)a.pune(o)}}});
globalThis.P3={cere,cine,inreg,cv,
 // chemata din People.draw: ctx e deja in reperul omului (1 = inaltimea lui, originea ca in desenul vechi)
 omul(ctx,ay,o,p,r){const q={id:cine(ay,o),shirt:o.shirt,pants:o.pants,hair:o.hair,skin:o.skin,ochelari:o.glasses,sclera:o.sclera,p};return cere(ctx,'om',[q.id,q.shirt,q.pants,q.hair,q.skin,q.ochelari?1:0,q.sclera||''].join(),q,r)},
 cap(ctx,ay,o,p){const q={cap:1,id:cine(ay,o),shirt:o.shirt,pants:o.pants,hair:o.hair,skin:o.skin,ochelari:o.glasses,sclera:o.sclera,p};return cere(ctx,'om','cap'+[q.id,q.hair,q.skin,q.ochelari?1:0,q.sclera||''].join(),q,[-1.35,-1.45,1.35,1.4])}};
