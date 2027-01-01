// Corpul omenesc sub desenul aplicatiei: metri reali, x0/y0/k spun unde cade pe ecran.
import {lume,T,V,clamp} from './lume.js';
import {strate,uniforme,lumina,IDX} from './strate.js';
const rx=s=>new RegExp('^('+s.replace(/\*/g,'.*')+')$');
// intoarce ctl: stare({show,hi,dim,br,bend,sw,reg,zona,rot,...}), atinge(raza), centru(parte), punct(v)
export function corpApp({layers,setup,tick,bg=['#26323c','#121a20','#04070a'],expo=1.28}){
 const ctl={e:{},ultim:'',stare(e){Object.assign(ctl.e,e)},punct:v=>v.clone().applyMatrix4(ctl.g.matrixWorld)};const prx={};let LY,U;
 const aplica=(e,sari)=>{for(const n in LY){const L=LY[n],w=e.show?.[n];L.ga=w?1:0;L.gg=w=='ghost'?1:0;const re=typeof w=='string'&&w!='ghost'?rx(w):null,hi=e.hi&&rx(e.hi);L.p.forEach((p,i)=>{const h=hi&&hi.test(p[0]);L.goal[i*4]=!re||re.test(p[0])?1:0;L.goal[i*4+1]=h?1:0;L.goal[i*4+2]=e.dim&&!h?e.dim:0});if(sari){L.a=L.ga;L.gh=L.gg;L.st.set(L.goal)}}};
 ctl.parte=n=>{for(const k in IDX)for(const p of IDX[k].p)if(p[0]==n)return p};
 ctl.centru=n=>{const p=ctl.parte(n);return ctl.punct(V((p[3]+p[6])/2,(p[4]+p[7])/2,(p[5]+p[8])/2))};
 ctl.atinge=rc=>{let B=null;for(const n in LY){const L=LY[n];if(L.a<.5||L.gh>.5||n=='piele')continue;const I=IDX[n],P=prx[n]??=(()=>{const m=new T.Mesh(L.me.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));m.position.set(...I.lo);m.scale.set(...I.hi.map((v,k)=>v-I.lo[k]));const g=new T.Group();g.add(m);g.matrixAutoUpdate=false;g.me=m;return g})();P.matrix.copy(ctl.g.matrixWorld);P.updateMatrixWorld(true);
  for(const h of rc.intersectObject(P.me,false)){const f=h.faceIndex*3,k=L.p.findIndex(p=>f>=p[1]&&f<p[1]+p[2]);if(k<0||L.st[k*4]<.5)continue;if(!B||h.distance<B.d)B={d:h.distance,part:L.p[k][0],strat:n,p:h.point.clone().applyMatrix4(ctl.g.matrixWorld.clone().invert())};break}}return B};
 lume({env:'',key:null,shadow:0,bg,expo,far:40,steps:[{v:[0,0,4,0,.9,0]}],
  async setup(a){const rig=lumina(a.R,a.sc);U=ctl.U=uniforme();a.U=U;ctl.g=new T.Group();a.sc.add(ctl.g);LY=await strate(ctl.g,layers,U);a.LY=LY;a.VH=()=>innerHeight;a.rig=rig;const s0=a.sc;a.corp=ctl.g;await setup?.(a,ctl)},
  tick(a,dt,t,i,rd){const e=ctl.e,k=[JSON.stringify(e.show),e.hi,e.dim].join();if(k!=ctl.ultim){aplica(e,!ctl.ultim);ctl.ultim=k}const q=1-Math.exp(-(rd??dt)*4);U.uT.value+=dt;
   U.uBr.value=e.br||0;U.uBend.value=e.bend||0;U.uSw.value=e.sw??-1;U.uReg.value=e.reg??-1;U.uCut.value=e.cut??9;U.uZo.value.set(...(e.zona||[0,0,0]));ctl.g.rotation.y=e.rot||0;ctl.g.updateMatrixWorld();
   for(const n in LY){const L=LY[n];L.a+=(L.ga-L.a)*q;L.gh+=(L.gg-L.gh)*q;for(let i=0;i<L.st.length;i++){L.st[i]+=(L.goal[i]-L.st[i])*q;if(Math.abs(L.goal[i]-L.st[i])<.006)L.st[i]=L.goal[i]}L.dt.needsUpdate=true;const A=L.a>.992?1:L.a;L.u.uA.value=A;L.u.uG.value=L.gh>.992?1:L.gh;const tr=A<1||L.gh>.004;if(L.m.transparent!=tr){L.m.transparent=tr;L.m.needsUpdate=true}L.m.depthWrite=L.gh<.4;L.me.visible=L.a>.01;L.me.renderOrder=tr?5:0}
   const c=a.cam.position;a.rig.position.set(c.x,c.y,0);tick?.(a,dt,t,e,ctl)}});
 return ctl}
// un punct dat in metri in planul z=0, adus la adancimea z fara sa se mute pe ecran
export const laZ=(a,x,y,z)=>{const c=a.cam.position,k=(c.z-z)/c.z;return V(c.x+(x-c.x)*k,c.y+(y-c.y)*k,z)};
