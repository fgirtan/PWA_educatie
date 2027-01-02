// Motorul comun pentru lectiile 3D: camera, lumini, umbre, etichete, glisoare, particule.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HDRLoader} from 'three/addons/HDRLoader.js';
import {RoundedBoxGeometry} from 'three/addons/RoundedBoxGeometry.js';
import {film,label,reduced,params as q} from './film.js';
export {T,RoundedBoxGeometry,reduced,q};
export {FIN,MT,LUM,KEY} from './stil.js';import {LUM,KEY,CURBA,MT} from './stil.js';
export const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+3.1;a*=.5;}return s;}`;
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
// caile (l/, p/, h/...) se citesc mereu de langa acest fisier, oriunde ar fi pagina
export const cale=u=>/^(blob:|data:|https?:|\/)/.test(u)?u:new URL(u,import.meta.url).href;T.DefaultLoadingManager.setURLModifier(cale);
const tl=new T.TextureLoader();export const tex=(u,srgb=1)=>tl.loadAsync(u).then(t=>{t.anisotropy=8;t.wrapS=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;return t});
export const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
// material realist: culoare + uzura fina din zgomot (in spatiul obiectului)
// mat('#abc','otel') ia parametrii din biblioteca comuna; mat('#abc','otel',{r:.2}) ii ajusteaza
export function mat(c,a={},b){return typeof a=='string'?mat0(c,{...MT[a],...b}):mat0(c,a)}
function mat0(c,{r=.5,m=0,g=.25,s=6,bump=0,coat=0,...o}={}){const M=new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,clearcoat:coat,clearcoatRoughness:.12,...o});
 M.onBeforeCompile=S=>{S.vertexShader=S.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  S.fragmentShader=S.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;${NOISE}`).replace('#include <color_fragment>',`#include <color_fragment>\nfloat gz=fbm(vO*${s.toFixed(2)}),gy=vn(vO*${(s*9).toFixed(2)});diffuseColor.rgb*=1.+${g.toFixed(3)}*(gz-.5)*1.4;`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(roughness+${(g*.9).toFixed(3)}*(gz-.45)+${(g*.25).toFixed(3)}*(gy-.5),.03,1.);`);
  if(bump)S.fragmentShader=S.fragmentShader.replace('#include <normal_fragment_maps>',`{float hh=gy*.6+gz;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*${bump.toFixed(4)});}`)};
 M.customProgramCacheKey=()=>[r,m,g,s,bump].join();return M}
export const mesh=(g,m,x=0,y=0,z=0,par)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par?.add(o);return o};
export const box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01));
export const cyl=(a,b,h,n=48,open=false,...k)=>new T.CylinderGeometry(a,b,h,n,1,open,...k);
export const lathe=(p,n=64,...k)=>new T.LatheGeometry(p.map(a=>new T.Vector2(a[0],a[1])),n,...k);
export const tube=(p,r,n=64,m=12,cl=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>Array.isArray(a)?V(...a):a),cl,'centripetal'),n,r,m,cl);
export const ext=(sh,d,b=.01,seg=24)=>new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:seg});
export const shape=(p,holes=[])=>{const s=new T.Shape(p.map(a=>new T.Vector2(a[0],a[1])));s.holes=holes;return s};
export const circ=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,6.2832,true);return p};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const ease=(o,k,g,dt,s=3)=>o[k]+=(g-o[k])*(1-Math.exp(-dt*s));
// sageata mare pentru forte
export function arrow(col){const g=new T.Group(),m=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.55,roughness:.45});const s=mesh(cyl(.5,.5,1,24),m,0,.5,0,g),h=mesh(new T.ConeGeometry(1,1,32),m,0,0,0,g);s.castShadow=h.castShadow=false;g.set=(len,w=.05)=>{const H=w*3;g.visible=len>.01;s.scale.set(w,Math.max(.001,len-H),w);s.position.y=Math.max(0,len-H)/2;h.scale.set(w*2,H,w*2);h.position.y=Math.max(H/2,len-H/2)};return g}
// puncte moi: abur, aer, scantei
export function puncte(n,{col='#fff',add=true,soft=1,depth=true}={}){const g=new T.BufferGeometry(),P=new Float32Array(n*3),A=new Float32Array(n),Z=new Float32Array(n),C=new Float32Array(n*3).fill(1);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('al',new T.BufferAttribute(A,1));g.setAttribute('sz',new T.BufferAttribute(Z,1));g.setAttribute('co',new T.BufferAttribute(C,3));const u={c:{value:new T.Color(col)},h:{value:1},o:{value:1}};
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:depth,blending:add?T.AdditiveBlending:T.NormalBlending,vertexShader:'attribute float al,sz;attribute vec3 co;uniform float h;varying float a;varying vec3 k;void main(){a=al;k=co;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(900.,sz*h*projectionMatrix[1][1]*.5/-q.z);}',fragmentShader:`uniform vec3 c;uniform float o;varying float a;varying vec3 k;void main(){float r=length(gl_PointCoord-.5)*2.;float g=${soft?'pow(max(0.,1.-r),1.6)':'exp(-r*r*5.)+.9*smoothstep(.35,.2,r)'};if(g*a<.003)discard;gl_FragColor=${add?'vec4(c*k*g*a*o,1.)':'vec4(c*k,g*a*o)'};}`}));m.frustumCulled=false;
 return{m,P,A,Z,C,n,u,put(i,x,y,z,a,s){P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;A[i]=a;Z[i]=s},up(){for(const k of['position','al','sz','co'])g.attributes[k].needsUpdate=true;u.h.value=innerHeight*Math.min(devicePixelRatio,2)}}}
export const rng=(s=7)=>()=>(s=s*16807%2147483647)/2147483647;
export function stele(sc,n=3500,R=900){const p=new Float32Array(n*3),c=new Float32Array(n*3),r=rng(3);for(let i=0;i<n;i++){const z=r()*2-1,a=r()*6.283,k=Math.sqrt(1-z*z),b=.10+.9*r()**7,w=r();p.set([Math.cos(a)*k*R,z*R,Math.sin(a)*k*R],i*3);c.set([b*(w>.5?1:.8),b*.9,b*(w>.5?.8:1)],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Points(g,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,depthWrite:false,toneMapped:false}));m.frustumCulled=false;sc.add(m);return m}
// fundal in degrade, cu zgomot fin ca sa nu se vada inele
export function fundal(g,bg){const C=bg.map(x=>new T.Color().setStyle(x,T.LinearSRGBColorSpace)),I=g.createImageData(512,512),n=C.length-1;for(let i=0;i<262144;i++){const x=i%512-320,y=(i>>9)-215,k=Math.min(.9999,Math.hypot(x,y)/390)*n,j=k|0,f=k-j,a=C[j],b=C[j+1];for(let q=0;q<3;q++){const w='rgb'[q];I.data[i*4+q]=(a[w]+(b[w]-a[w])*f)*255+Math.random()*1.0}I.data[i*4+3]=255}g.putImageData(I,0,0)}
const ENV={};
// fundal, lumina din jur (HDR) si soarele cu umbre
export async function lumini(R,sc,o){let{lum,bg,env='studio',envK=.8,shadow=12,key=[...KEY,2.4],sky=false}=o;const Q=LUM[lum];if(Q){env=Q.env;envK=o.envK??Q.e;key=Q.k?o.key||[...KEY,Q.k]:null}
 const h=env&&await(ENV[env]??=new HDRLoader().loadAsync(`l/${env}.hdr`).catch(()=>null));if(env&&!h)sc.add(new T.HemisphereLight('#eef4ff','#6a5f52',2));if(h){h.mapping=T.EquirectangularReflectionMapping;sc.environment=(h.pm??=new T.PMREMGenerator(R).fromEquirectangular(h)).texture;sc.environmentIntensity=envK;if(sky){sc.background=h;sc.backgroundBlurriness=sky}}
 if(bg){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');fundal(g,bg);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;sc.background=t}
 let sun=null;if(key){sun=new T.DirectionalLight(Q?.cul||'#fff3e4',key[3]);sun.position.set(key[0],key[1],key[2]).multiplyScalar((shadow||10)*.35);if(shadow){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const s=shadow/2;Object.assign(sun.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.1,far:shadow*6});sun.shadow.bias=-.0004;sun.shadow.normalBias=shadow*.0016;sun.shadow.radius=4}sc.add(sun,sun.target)}
 // umplerea rece si conturul: fara umbre, aceeasi asezare in toate scenele
 if(Q&&key){const f=(c,k,x,y,z)=>{if(!k)return;const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);sc.add(l)};f('#c9dcff',Q.u,6,2,4);f('#ffffff',Q.c,3,4,-6)}
 return sun}
/* pas: {h,p,btn|btns:[[text,fn]],sl:[{t,min,max,val,step,fmt,on}],v:[az,el,dist,x,y,z],mv:(la fel, telefon),lb:[[text,sub,pozitie|functie,dx,dy,intarziere]],spin} */
export async function lume({steps,setup,tick,bg,env='studio',envK=.8,fov=30,expo=1,shadow=12,key=[-3,5,4,2.4],near=.05,far=2000,off=.15,pk=1.6,min=.3,max=60,sky=false}){
 if(globalThis.G3)return G3.scena(arguments[0]);
 const cv=document.querySelector('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=CURBA;R.toneMappingExposure=expo;R.shadowMap.enabled=!!shadow;R.shadowMap.type=T.PCFShadowMap;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(fov,1,near,far),sun=await lumini(R,sc,{bg,env,envK,shadow,key,sky});
 const oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=min;oc.maxDistance=max;let free=false;oc.addEventListener('start',()=>free=true);
 {let pd=null;cv.addEventListener('pointerdown',e=>pd=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{const F=api.F,s=F?.steps[F.i];if(pd&&s?.tap&&Math.hypot(e.clientX-pd[0],e.clientY-pd[1])<9){const rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);s.tap(rc,api)}pd=null})}
 let VW,VH,sl=1;const size=()=>{VW=innerWidth;VH=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2)*sl);R.setSize(VW,VH,false);cam.aspect=VW/VH;const p=VW<VH;cam.setViewOffset(VW,VH,p?0:-VW*off,p?VH*.13:VH*.02,VW,VH);cam.updateProjectionMatrix()};addEventListener('resize',size);size();
 let goal=steps[0].v,cur=goal.slice();cur[0]+=.5;cur[2]*=1.25;let started=false;
 const api={T,sc,cam,R,sun,oc,go(v){const d=cam.position.clone().sub(oc.target);if(started)cur=[Math.atan2(d.x,d.z),Math.asin(d.y/d.length()),d.length()/(VW<VH?pk:1),...oc.target.toArray()];goal=v.slice();while(goal[0]-cur[0]>3.15)cur[0]+=6.2832;while(goal[0]-cur[0]<-3.15)cur[0]-=6.2832;free=false},follow:null,pj(p){const a=p.clone().project(cam);return[(a.x+1)/2*VW,(1-a.y)/2*VH,a.z]},get port(){return VW<VH}};
 await setup(api);const lbs={},a3=V();
 const F=api.F=film({steps,onStep:(i,s)=>{api.go(VW<VH&&s.mv||s.v);s.on?.(api)}});
 let last=0,acc=0,nf=0;const fx=q.has('t');
 function fr(ms){const raw=ms-last,dt=fx?+(q.get('dt')||.12):Math.min(.05,raw/1000||.016);last=ms;const run=F.paused?0:1,st=F.steps[F.i];F.t+=dt*run;
  tick?.(api,dt*run,F.t,F.i,dt);
  if(!free){const az=st.spin?Math.sin(F.t*.22)*st.spin*(reduced?.3:1):0;for(let i=0;i<6;i++)cur[i]+=(goal[i]-cur[i])*(1-Math.exp(-dt*(i==2?1.9:2)));const d=cur[2]*(VW<VH?pk:1),a=cur[0]+az,f=api.follow;oc.target.set(cur[3],cur[4],cur[5]);if(f)oc.target.add(f);cam.position.set(Math.sin(a)*Math.cos(cur[1])*d,Math.sin(cur[1])*d,Math.cos(a)*Math.cos(cur[1])*d).add(oc.target);cam.lookAt(oc.target)}else oc.update();started=true;
  sc.updateMatrixWorld();R.render(sc,cam);api.post?.();
  for(const k in lbs)lbs[k].on=0;(st.lb||[]).forEach(([t,sub,at,dx,dy,del=1.2],j)=>{const id=F.i+'_'+j,L=lbs[id]??=label(t,sub);const p=typeof at=='function'?at():at;L.on=1;if(!p)return L.set(false);a3.copy(Array.isArray(p)?V(...p):p).project(cam);const x=(a3.x+1)/2*VW,y=(1-a3.y)/2*VH,z=VW<VH?.55:1;L.set(F.t>del&&a3.z<1,x,y,x+dx*VH*z,y-dy*VH*z)});for(const k in lbs)if(!lbs[k].on)lbs[k].set(false,0,0,0,0);
  if(!fx&&raw<400){acc+=raw;if(++nf==50){if(acc/50>26&&sl>.5){sl=Math.max(.5,sl*.8);size()}acc=nf=0}}
  window.__n=(window.__n||0)+1;if(!fx||q.has('go')||window.__n<(+q.get('n')||20))requestAnimationFrame(fr)}
 F.start();requestAnimationFrame(fr);return api}
