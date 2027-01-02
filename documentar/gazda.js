// Puntea dintre modulele aplicatiei si scenele 3D: o singura panza WebGL sub desenul vechi,
// asezata exact in zona libera (fara sa intre sub text sau sub butoane) si legata de zoomul aplicatiei.
import * as T from 'three';
import {CURBA,Final,cal} from './stil.js';
const cv=document.getElementById('mod-gl');let R=null,cur=null,fn=null;const gata={};
const P=()=>{if(!R){R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.type=T.PCFShadowMap}return R};
const nota={i:-1,t:0,paused:false,say(){},go(){},steps:[]};
globalThis.G3={T,get R(){return P()},
 scena(o){return G3.p=G3.face(o)},
 async face(o){const{lumini}=await import('./lume.js');const R=P(),sc=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||30,1.5,o.near||.05,o.far||2000);const sun=await lumini(R,sc,o);
  const F={...nota,steps:o.steps||[]},a={T,sc,cam,R,sun,oc:{target:new T.Vector3()},F,o,follow:null,port:false,ins:false,cur:null,goal:null,pj(p){return[0,0,0]},go(v,sari){a.goal=v.slice();if(sari||!a.cur)a.cur=v.slice();while(a.goal[0]-a.cur[0]>3.1416)a.cur[0]+=6.2832;while(a.goal[0]-a.cur[0]<-3.1416)a.cur[0]-=6.2832}};
  await o.setup?.(a);return a}};
const v3=new T.Vector3();
// incarca o scena dupa nume; intoarce un "desenator" pentru modul
export async function deschide(nume){const m=await(gata[nume]??=(async()=>{G3.p=null;const m=await import(`./${nume}.js`);const a=await G3.p;if(!a)throw Error('scena '+nume);return{a,ctl:m.ctl||{}}})().catch(e=>{delete gata[nume];throw e}));return new Desen(m.a,m.ctl)}
class Desen{
 constructor(a,ctl){this.a=a;this.ctl=ctl;this.pas=-1;this.a.cur=null;this.n=0;this.ms=0;this.rot=[0,0]}
 // ap = api-ul modulului; w = zoomul aplicatiei; pas = vederea; v = camera (optional)
 desen(ap,w,dt,rd,{pas=0,v,asp=1.45,spin=0,iute=2.2,plan}={}){const{a}=this,o=a.o,R=P(),W=ap.W,H=ap.H;if(cur!==this){cur=this;R.toneMapping=o.tm??CURBA;R.toneMappingExposure=o.expo||1;R.shadowMap.enabled=(o.shadow??12)>0;this.sz=''}
  const k=[W,H,ap.DPR,cal.sl].join();if(k!=this.sz){this.sz=k;R.setPixelRatio(Math.min(ap.DPR,2)*cal.sl);R.setSize(W,H,false)}
  const F=a.F,st=F.steps[pas]||{};a.port=ap.freeW<ap.freeH;if(pas!==this.pas){this.pas=pas;F.i=pas;F.t=0;st.on?.(a)}F.t+=dt;
  if(plan){this.ap=ap;this.w=w;this.plan(ap,w,plan)}
  const V=v||st.v||[0,.2,5,0,0,0],kv=V.join();if(kv!=this.kv||!a.cur){this.kv=kv;a.go(V,!a.cur)}
  const as=ap.freeW/ap.freeH;if(!plan){a.k=Math.max(1,asp/as);a.cam.aspect=as;a.cam.setViewOffset(ap.freeW,ap.freeH,-w.ox/w.z-(ap.cx-ap.freeW/2),-w.oy/w.z-(ap.cy-ap.freeH/2),W/w.z,H/w.z)}
  o.tick?.(a,dt,F.t,pas,rd);
  if(!plan){const c=a.cur,g=a.goal;for(let i=0;i<6;i++)c[i]+=(g[i]-c[i])*(1-Math.exp(-rd*iute));const az=c[0]+this.rot[0]+Math.sin(F.t*.25)*spin,el=Math.max(-1.5,Math.min(1.5,c[1]+this.rot[1])),d=c[2]*a.k,t=a.oc.target.set(c[3],c[4],c[5]);if(a.follow)t.add(a.follow);
  a.cam.position.set(Math.sin(az)*Math.cos(el)*d,Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d).add(t);a.cam.lookAt(t)}a.cam.updateMatrixWorld();this.ap=ap;this.w=w;a.cam.matrixWorldInverse.copy(a.cam.matrixWorld).invert();
  a.gz={ap,w};if(o.randare)o.randare(a,R);else if(cal.n>2&&o.final!==false)(fn??=new Final(R)).desen(a.sc,a.cam,o.final);else R.render(a.sc,a.cam);a.post?.();
  this.ms+=rd;if(++this.n==40){cal.masoara(this.ms/40*1e3);this.n=this.ms=0}}
 // camera "de plan": planul z=0 al scenei cade exact peste desenul vechi. k = pixeli pe unitate, x0,y0 = unde cade originea, d = distanta, sus/lat = cat privim de sus / dintr-o parte
 plan(ap,w,{k,x0,y0,d=12,sus=0,lat=0,cx,cy}){const c=this.a.cam,X=s=>((s-w.ox)/w.z-x0)/k,Y=s=>(y0-(s-w.oy)/w.z)/k;const px=(cx??(ap.cx-x0)/k)+lat,py=(cy??(y0-ap.cy)/k)+sus,n=Math.max(.05,d*.04),f=this.a.o.far||2000;c.position.set(px,py,d);c.quaternion.identity();c.view=null;
  c.projectionMatrix.makePerspective((X(0)-px)*n/d,(X(ap.W)-px)*n/d,(Y(0)-py)*n/d,(Y(ap.H)-py)*n/d,n,f);c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}
 // unde cade pe ecran un punct din scena (coordonatele desenului vechi) -> [x,y,vizibil]
 pj(p,y,z){if(y!==undefined)v3.set(p,y,z);else if(Array.isArray(p))v3.set(...p);else v3.copy(p);const{cam}=this.a,ap=this.ap,w=this.w;v3.applyMatrix4(cam.matrixWorldInverse);const on=v3.z<0;v3.applyMatrix4(cam.projectionMatrix);return[((v3.x+1)/2*ap.W-w.ox)/w.z,((1-v3.y)/2*ap.H-w.oy)/w.z,on]}
 // raza dinspre ochi prin punctul atins (coordonatele desenului vechi)
 raza(x,y){const{cam}=this.a,ap=this.ap,w=this.w,r=new T.Raycaster(),p=new T.Vector3((x*w.z+w.ox)/ap.W*2-1,1-(y*w.z+w.oy)/ap.H*2,.5).applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld);r.ray.origin.copy(cam.position);r.ray.direction.copy(p.sub(cam.position).normalize());return r}
 pePlan(x,y,n=[0,1,0],c=[0,0,0]){const p=new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(...n),new T.Vector3(...c));return this.raza(x,y).ray.intersectPlane(p,new T.Vector3())}
 gata(){if(cur===this)cur=null;const t=new Set;this.a.sc.traverse(o=>{o.geometry?.dispose?.();for(const m of[].concat(o.material||[])){m.dispose();for(const k in m)if(m[k]?.isTexture)t.add(m[k])}});t.forEach(x=>x.dispose())}}
