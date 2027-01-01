// Motorul lectiilor despre corp: model anatomic real pe straturi, materiale procedurale, miscari (respiratie, brat, inghitire).
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {film,label,reduced,params as q} from './film.js';
export {T};
import {IDX,lumina,strate,uniforme,curent} from './strate.js';export {curent};
export async function corp({layers,steps,tick,setup,bg=['#26323c','#121a20','#04070a'],credit}){
 const cv=document.querySelector('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.28;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.02,30);
 {const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=g.createRadialGradient(320,210,10,270,256,380);bg.forEach((x,i)=>r.addColorStop(i/2,x));g.fillStyle=r;g.fillRect(0,0,512,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;sc.background=t}
 const rig=lumina(R,sc),U=uniforme(),LY=await strate(sc,layers,U);
 const rc=new T.Raycaster(),prx={};
 const atinge=(x,y)=>{rc.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);let B=null;for(const n in LY){const L=LY[n];if(L.a<.5||L.gh>.5||n=='piele')continue;const I=IDX[n],P=prx[n]??=(()=>{const m=new T.Mesh(L.me.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));m.position.set(...I.lo);m.scale.set(...I.hi.map((v,k)=>v-I.lo[k]));m.updateMatrixWorld();return m})();
   for(const h of rc.intersectObject(P,false)){const f=h.faceIndex*3,k=L.p.findIndex(p=>f>=p[1]&&f<p[1]+p[2]);if(k<0||L.st[k*4]<.5)continue;if(!B||h.distance<B.d)B={d:h.distance,part:L.p[k][0],p:h.point,strat:n};break}}return B};
 let pd=null;cv.addEventListener('pointerdown',e=>pd=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{const s=api.F?.steps[api.F.i];if(pd&&s?.tap&&Math.hypot(e.clientX-pd[0],e.clientY-pd[1])<9){const h=atinge(e.clientX,e.clientY);if(h)s.tap(h,api)}pd=null});
 const oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=.25;oc.maxDistance=7;let free=false;oc.addEventListener('start',()=>free=true);
 const rx=s=>new RegExp('^('+s.replace(/\*/g,'.*')+')$');
 // stare: show {strat: 1 | 'ghost' | 'parti|cu|bara'}, hi 'parti', dim 1, v [az,el,dist,x,y,z]
 let goal=[0,0,4,0,.9,0],cur=[.6,.1,5,0,.9,0];
 const part=n=>{for(const k in IDX)for(const p of IDX[k].p)if(p[0]==n)return p};
 const center=n=>{const p=part(n);return new T.Vector3((p[3]+p[6])/2,(p[4]+p[7])/2,(p[5]+p[8])/2)};
 const apply=s=>{for(const n in LY){const L=LY[n],w=s.show?.[n];L.ga=w?1:0;L.gg=w=='ghost'?1:0;const re=typeof w=='string'&&w!='ghost'?rx(w):null,hi=s.hi&&rx(s.hi);L.p.forEach((p,i)=>{L.goal[i*4]=!re||re.test(p[0])?1:0;const h=hi&&hi.test(p[0]);L.goal[i*4+1]=h?1:0;L.goal[i*4+2]=s.dim&&!h?s.dim:0})}
  const d=cam.position.clone().sub(oc.target);if(started)cur=[Math.atan2(d.x,d.z),Math.asin(d.y/d.length()),d.length()/(VW<VH?pk:1),...oc.target.toArray()];goal=s.v.slice();while(goal[0]-cur[0]>3.15)cur[0]+=6.2832;while(goal[0]-cur[0]<-3.15)cur[0]-=6.2832;free=false;s.on?.(api)};
 let started=false,pk=1.5,VW,VH,sl=1;const size=()=>{VW=innerWidth;VH=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2)*sl);R.setSize(VW,VH,false);cam.aspect=VW/VH;const p=VW<VH;cam.setViewOffset(VW,VH,p?0:-VW*.15,p?VH*.13:0,VW,VH);cam.updateProjectionMatrix()};addEventListener('resize',size);size();
 const lbs={};const api={hi(re,dim=.45){const r=re&&rx(re);for(const n in LY){const L=LY[n];L.p.forEach((p,i)=>{const h=r&&r.test(p[0]);L.goal[i*4+1]=h?1:0;L.goal[i*4+2]=r&&!h?dim:0})}},atinge,T,sc,cam,U,LY,center,part,F:null,lb:null,VW:()=>VW,VH:()=>VH};api.vezi=s=>apply(s);setup?.(api);
 const F=api.F=film({steps,onStep:(i,s)=>apply(s)});const a3=new T.Vector3();
 let last=0,acc=0,nf=0;const fx=q.has('t');
 function fr(ms){const raw=ms-last,dt=fx?+(q.get('dt')||.12):Math.min(.05,raw/1000||.016);last=ms;const run=F.paused?0:1,st=F.steps[F.i],k=1-Math.exp(-dt*2.4);F.t+=dt*run;U.uT.value+=dt*run*(reduced?.4:1);
  for(const n in LY){const L=LY[n];L.a+=(L.ga-L.a)*k;L.gh+=(L.gg-L.gh)*k;for(let i=0;i<L.st.length;i++){L.st[i]+=(L.goal[i]-L.st[i])*(i%4?k:k*.8);if(Math.abs(L.goal[i]-L.st[i])<.006)L.st[i]=L.goal[i]}L.dt.needsUpdate=true;const A=L.a>.992?1:L.a;L.u.uA.value=A;L.u.uG.value=L.gh>.992?1:L.gh;const tr=A<1||L.gh>.004;if(L.m.transparent!=tr){L.m.transparent=tr;L.m.needsUpdate=true}L.m.depthWrite=L.gh<.4;L.me.visible=L.a>.01;L.me.renderOrder=tr?5:0}
  if(!free){const az=st.spin?Math.sin(F.t*.22)*st.spin:0;for(let i=0;i<6;i++)cur[i]+=(goal[i]-cur[i])*(1-Math.exp(-dt*1.8));const d=cur[2]*(VW<VH?pk:1),a=cur[0]+az;oc.target.set(cur[3],cur[4],cur[5]);cam.position.set(Math.sin(a)*Math.cos(cur[1])*d+cur[3],Math.sin(cur[1])*d+cur[4],Math.cos(a)*Math.cos(cur[1])*d+cur[5]);cam.lookAt(oc.target)}else oc.update();started=true;
  rig.quaternion.copy(cam.quaternion);rig.position.copy(oc.target);tick?.(api,dt*run,F.t,F.i);R.render(sc,cam);
  for(const k in lbs)lbs[k].on=0;(st.lb||[]).forEach(([t,sub,at,dx,dy,del=1.2],j)=>{const id=F.i+'_'+j,L=lbs[id]??=label(t,sub);a3.copy(typeof at=='string'?center(at):at.isVector3?at:new T.Vector3(...at)).project(cam);const x=(a3.x+1)/2*VW,y=(1-a3.y)/2*VH,z=VW<VH?.55:1;L.on=1;L.set(F.t>del,x,y,Math.max(70,Math.min(VW-70,x+dx*VH*z)),y-dy*VH*z)});for(const k in lbs)if(!lbs[k].on)lbs[k].set(false,0,0,0,0);
  if(!fx&&raw<400){acc+=raw;if(++nf==50){if(acc/50>26&&sl>.5){sl=Math.max(.5,sl*.8);size()}acc=nf=0}}
  window.__n=(window.__n||0)+1;if(!fx||q.has('go')||window.__n<(+q.get('n')||20))requestAnimationFrame(fr)}
 F.start();requestAnimationFrame(fr);return api}

