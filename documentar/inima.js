// Inima: model anatomic real, materiale coapte in Blender, bataie si sange in timp real.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {film,label,reduced,params as q} from './film.js';
const cv=document.querySelector('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.05,40);
// fundal: intuneric cald
{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=g.createRadialGradient(290,210,10,256,256,370);r.addColorStop(0,'#3a1a18');r.addColorStop(.45,'#1c0c0d');r.addColorStop(1,'#060304');g.fillStyle=r;g.fillRect(0,0,512,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;sc.background=t}
// studio cu lumini mari, moi
{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:0x140d0d,side:T.BackSide})));
 const box=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 box(-7,7,7,6,5,'#fff1e2',13);box(9,2,5,2.2,8,'#cfe0ff',7);box(2,9,-6,8,3,'#ffd2b0',11);box(-9,-1,-5,2.5,7,'#ff7a5a',5);box(0,-8,3,9,5,'#5a1c16',1.6);
 const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(s,.03).texture;sc.environmentIntensity=.62}
const key=new T.DirectionalLight('#fff0e0',2.1);key.position.set(-3,4,4.5);sc.add(key);const rim=new T.DirectionalLight('#ffb59a',1.5);rim.position.set(2.5,3,-4);sc.add(rim);
// --- bataia: atriile intai, apoi ventriculele ---
const U={uA:{value:0},uV:{value:0},uP:{value:0}};
const DEF=`uniform float uA,uV,uP;
vec3 bat(vec3 p,vec3 n){vec3 ax=normalize(vec3(.60,-.72,.36)),c=vec3(.06,-.02,.0);float s=dot(p-c,ax);vec3 rad=p-c-ax*s;
 float wv=smoothstep(-.12,.22,s);float wa=(1.-smoothstep(-.14,.10,s))*(1.-smoothstep(.34,.52,p.y))*smoothstep(-.62,-.36,p.y);
 float sq=uV*wv;vec3 o=p-rad*.115*sq-ax*s*.055*sq;float a=.10*sq*smoothstep(.0,.6,s);o+=cross(ax,rad)*a;
 vec3 ca=vec3(-.16,.16,-.16);o-=(p-ca)*.075*uA*wa;o+=(p-ca)*.03*uV*wa;
 float ves=smoothstep(.36,.55,p.y);o+=n*.011*uP*ves;return o;}`;
const mats=[];const tl=new T.TextureLoader();
const tex=(u,srgb)=>tl.loadAsync(u).then(t=>{t.flipY=true;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t});
async function part(n){const[b,c,nm,r]=await Promise.all([fetch(`h/${n}.bin`).then(r=>r.arrayBuffer()),tex(`h/${n}-c.webp`,1),tex(`h/${n}-n.webp`),tex(`h/${n}-r.webp`)]);
 const[nv,ni]=new Uint32Array(b,0,2),s=new Float32Array(b,8,1)[0];let o=12;const g=new T.BufferGeometry();
 const P=new Int16Array(b,o,nv*4);o+=nv*8;const N=new Int8Array(b,o,nv*4);o+=nv*4;const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let k=0;k<3;k++){pos[i*3+k]=P[i*4+k]/32767*s;nor[i*3+k]=N[i*4+k]/127}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,o,nv*2),2,true));o+=nv*4;g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(o,o+ni*4)),1));
 const m=new T.MeshPhysicalMaterial({map:c,normalMap:nm,normalMapType:T.ObjectSpaceNormalMap,roughnessMap:r,roughness:1.05,aoMap:r,aoMapIntensity:1,clearcoat:.55,clearcoatRoughness:.2,specularIntensity:.7});
 const f={value:0};m.userData.f=f;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uGh:f});sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+DEF).replace('#include <begin_vertex>','vec3 transformed=bat(position,normal);');
  // lumina care intra putin in tesut + varianta "de sticla"
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uGh;').replace('#include <opaque_fragment>',`float fr=1.-saturate(abs(dot(normal,normalize(vViewPosition))));outgoingLight+=diffuseColor.rgb*vec3(.34,.07,.045)*pow(fr,1.6)*(1.-uGh);
   if(uGh>.001){outgoingLight=mix(outgoingLight,vec3(1.,.62,.52)*(.10+1.1*pow(fr,2.2)),uGh);diffuseColor.a=mix(1.,.05+.55*pow(fr,2.4),uGh);}
   #include <opaque_fragment>`)};
 const me=new T.Mesh(g,m);me.frustumCulled=false;sc.add(me);return me}
// --- planul sectiunii ---
const nn=new T.Vector3(0,1.1,1).normalize(),vv=new T.Vector3(0,nn.z,-nn.y),base=new T.Vector3(0,-.02,0).addScaledVector(nn,-.04);
const S=(a,b,d=0)=>base.clone().add(new T.Vector3(a*10,0,0)).addScaledVector(vv,b*10).addScaledVector(nn,d),W=(x,y,z)=>new T.Vector3((x-.022)*10,(y-1.305)*10,(z-.022)*10);
const RA=S(-.040,.008,-.08),RV=S(-.014,-.027,-.06),LV=S(.021,-.006,-.1),LA=S(-.010,.040,-.1),TR=S(-.027,-.008,-.05),MI=S(.010,.022,-.09);
const curve=a=>new T.CatmullRomCurve3(a,false,'centripetal');
const PV0=W(-.016,1.338,.014);
const flows={
 blue:[curve([W(-.0145,1.41,.014),W(-.0145,1.38,.014),W(-.0145,1.35,.014),RA,TR,RV,S(.006,-.036,.02),W(.024,1.315,.055),W(.031,1.345,.046),W(.030,1.361,.02),W(.022,1.357,-.002),W(-.012,1.353,.0),W(-.045,1.345,.0)]),
  curve([W(-.0145,1.215,.016),W(-.0145,1.245,.016),W(-.016,1.275,.013),RA,TR,RV,S(.008,-.034,.02),W(.027,1.316,.054),W(.032,1.346,.045),W(.034,1.362,.018),W(.046,1.355,-.005),W(.066,1.345,-.016)])],
 red:[curve([W(.075,1.318,-.034),W(.050,1.318,-.026),LA,MI,S(.026,-.006,-.1),S(.030,-.022,-.08),S(.014,-.004,-.02),W(.012,1.325,.020),W(.004,1.352,.026),W(.006,1.376,.02),W(.016,1.384,.0),W(.02,1.366,-.026),W(.019,1.33,-.036),W(.016,1.27,-.036),W(.014,1.215,-.034)]),
  curve([W(-.045,1.315,-.022),W(-.022,1.315,-.018),LA,MI,S(.022,-.004,-.1),S(.034,-.018,-.08),S(.016,-.002,-.02),W(.014,1.326,.02),W(.006,1.354,.024),W(.005,1.376,.021),W(.000,1.40,.021),W(-.004,1.43,.022)])]};
// --- globule rosii ---
const pr=[];for(let i=0;i<=14;i++){const r=i/14,h=.5*Math.sqrt(1-r*r)*(.207+2.003*r*r-1.123*r**4);pr.push([r,h])}
const lp=[...pr.map(([r,h])=>new T.Vector2(r,-h)),...pr.slice(0,-1).reverse().map(([r,h])=>new T.Vector2(r,h))];
const cg=new T.LatheGeometry(lp,18);cg.scale(.026,.026,.026);const NC=matchMedia('(max-width:700px)').matches?520:760;
const cells=new T.InstancedMesh(cg,new T.MeshPhysicalMaterial({roughness:.42,clearcoat:.5,clearcoatRoughness:.25}),NC);cells.frustumCulled=false;sc.add(cells);
let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const C=[];
for(const k of['blue','red'])flows[k].forEach((c,j)=>{c.fr=c.computeFrenetFrames(160);c.pts=c.getSpacedPoints(160)});
for(let i=0;i<NC;i++){const blue=i%2==0,f=flows[blue?'blue':'red'][(i>>1)%2],a=rnd()*6.283;C.push({f,blue,t:rnd(),r:Math.sqrt(rnd()),a,ax:new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),sp:.9+rnd()*.25,w:1+rnd()*2,s:.85+rnd()*.35});
 cells.setColorAt(i,new T.Color(blue?'#5b0d2e':'#e3160c'))}
// raza tubului: larga in camere, ingusta in vase
const wid=(p)=>{let m=.062;for(const[c,r]of[[RA,.19],[RV,.17],[LV,.17],[LA,.17]])m=Math.max(m,r*(1-Math.min(1,p.distanceTo(c)/.42)));return m};
for(const k in flows)for(const c of flows[k])c.w=c.pts.map(wid);
const M4=new T.Matrix4(),Q=new T.Quaternion(),PO=new T.Vector3(),SC=new T.Vector3();
function flow(dt,v,show,spd){for(let i=0;i<NC;i++){const c=C[i],on=c.blue?show[0]:show[1];c.t+=dt*.085*c.sp*spd;if(c.t>1)c.t-=1;const x=c.t*160,j=Math.min(159,x|0),f=x-j,p=c.f.pts[j],p2=c.f.pts[j+1],w=c.f.w[j]+(c.f.w[j+1]-c.f.w[j])*f;
  const N=c.f.fr.normals[j],B=c.f.fr.binormals[j],r=c.r*w*(1-.15*v);PO.lerpVectors(p,p2,f).addScaledVector(N,Math.cos(c.a)*r).addScaledVector(B,Math.sin(c.a)*r);Q.setFromAxisAngle(c.ax,c.a+c.t*40*c.w*.4);
  const e=Math.min(1,c.t*14,(1-c.t)*14)*on*c.s;SC.setScalar(Math.max(e,.0001));cells.setMatrixAt(i,M4.compose(PO,Q,SC))}cells.instanceMatrix.needsUpdate=true}
// --- camera si poveste ---
const oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=1.6;oc.maxDistance=9;
const sph=(az,el,d,t)=>({az,el,d,t:new T.Vector3(...t)});let goal=sph(-.1,.1,5,[0,0,0]),cur=sph(-.9,.3,9,[0,0,0]),free=false,op=0,top_=0,gh=0,tgh=0,sh=[0,0],tsh=[0,0],speed=1,ts=1;
cam.position.set(-3,3.4,8);
oc.addEventListener('start',()=>{free=true});
const set=(g,o={})=>{goal=g;free=false;const d=oc.target.clone(),p=cam.position.clone().sub(d);cur=sph(Math.atan2(p.x,p.z),Math.asin(p.y/p.length()),p.length(),[d.x,d.y,d.z]);while(goal.az-cur.az>3.14)cur.az+=6.283;while(goal.az-cur.az<-3.14)cur.az-=6.283;top_=o.open||0;tgh=o.ghost||0;tsh=o.show||[0,0];ts=o.speed||1};
const cut=Math.atan2(nn.y,nn.z)-.06;
const L={ad:label('Atriul drept'),as:label('Atriul stâng'),vd:label('Ventriculul drept'),vs:label('Ventriculul stâng'),pl:label('Spre plămâni'),co:label('Spre tot corpul'),dp:label('De la plămâni'),di:label('Din corp'),ar:label('Artere'),ao:label('Aorta','cea mai mare arteră')};
const LP={ad:[RA,-.98,.3],as:[LA,.15,.62],vd:[RV,-.72,-.66],vs:[LV,.95,.1],pl:[W(.031,1.355,.03),.95,.45],co:[W(.005,1.378,.021),-.55,.5],dp:[LA,.95,.5],di:[RA,-1.1,.2],ar:[W(.0655,1.285,.06),.9,-.35],ao:[W(.003,1.372,.027),-.75,.35]};
const op_={open:1};let bpm=85;const pul=(v,h,p)=>()=>{bpm=v;ts=v/60*.95;PU.sync(v);F.say(h,p)};const PU={t:'Bătăi pe minut',min:40,max:200,step:1,get:()=>bpm,fmt:v=>''+v,on:v=>{bpm=v;ts=v/60*.95}};
const CH={ad:['Atriul drept','Primește sângele venit din corp.'],vd:['Ventriculul drept','Împinge sângele spre plămâni.'],as:['Atriul stâng','Primește sângele proaspăt de la plămâni.'],vs:['Ventriculul stâng','Cel mai puternic: trimite sângele în tot corpul.']};
{let p=null;cv.addEventListener('pointerdown',e=>p=[e.clientX,e.clientY]);cv.addEventListener('pointerup',e=>{if(!p||F.i!=3||Math.hypot(e.clientX-p[0],e.clientY-p[1])>9)return;let b=null,bd=VH*.16;for(const k in CH){const v=LP[k][0].clone().project(cam),d=Math.hypot((v.x+1)/2*VW-e.clientX,(1-v.y)/2*VH-e.clientY);if(d<bd){bd=d;b=k}}if(b)F.say(...CH[b])})}
const F=film({onStep:(i,s)=>set(...s.v),steps:[
 {h:'Inima',p:'E cât pumnul tău închis și bate chiar acum în pieptul tău.',v:[sph(-.12,.10,4.05,[.03,-.02,0])],spin:1},
 {h:'Se strânge și se relaxează',p:'Întâi partea de sus, apoi partea de jos. Așa se face o bătaie.',v:[sph(.42,.06,4.0,[.04,0,0]),{speed:.42}]},
 {h:'Are și ea nevoie de mâncare',p:'Aceste artere subțiri îi aduc inimii sânge proaspăt.',lb:['ar','ao'],v:[sph(.35,.12,3.5,[.06,.06,.05])]},
 {h:'Înăuntru are patru camere',p:'Două sus, două jos. Atinge o cameră ca să afli ce face.',lb:['ad','as','vd','vs'],v:[sph(0,cut,3.5,[.03,-.06,-.02]),op_]},
 {h:'Dreapta trimite sângele la plămâni',p:'Sângele folosit e mai închis la culoare. Merge să ia oxigen din aer.',lb:['di','pl'],v:[sph(-.12,.34,4.1,[0,.08,0]),{ghost:1,show:[1,0]}]},
 {h:'Stânga îl trimite în tot corpul',p:'Sângele se întoarce roșu aprins, plin de oxigen, și pleacă prin aortă.',lb:['dp','co'],v:[sph(.16,.34,4.1,[0,.08,0]),{ghost:1,show:[0,1]}]},
 {h:'Bate de 100 000 de ori pe zi',p:'Și când alergi, și când dormi. Pune mâna pe piept: o simți?',v:[sph(-.35,.16,4.3,[.02,.03,0]),{ghost:.9,show:[1,1],speed:1.15}],spin:1},
 {h:'Schimbă pulsul',p:'Cât de repede bate depinde de ce faci.',v:[sph(-.1,.16,4.3,[.02,.03,0]),{ghost:.75,show:[1,1],speed:85/60*.95}],sl:[PU],btns:[['Dormi',pul(65,'Când dormi','Inima se odihnește puțin, dar nu se oprește.')],['Te joci',pul(110,'Când te joci','Bate mai repede, ca să ajungă oxigenul la mușchi.')],['Alergi tare',pul(175,'Când alergi tare','Aproape trei bătăi pe secundă!')]]}]});
let VW=0,VH=0,sl=1;const size=()=>{VW=innerWidth;VH=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2)*sl);R.setSize(VW,VH,false);cam.aspect=VW/VH;const po=VW<VH;cam.fov=30;cam.setViewOffset(VW,VH,po?0:-VW*.17,po?VH*.13:VH*.045,VW,VH);cam.updateProjectionMatrix()};addEventListener('resize',size);size();
const [bk,fr]=await Promise.all([part('back'),part('front')]);bk.renderOrder=0;cells.renderOrder=1;fr.renderOrder=2;
let ph=0,last=0,acc=0,nf=0;const fx=q.has('t'),bump=(x,a,b)=>x<a||x>b?0:Math.sin((x-a)/(b-a)*Math.PI)**1.4,v3=new T.Vector3();
function frame(ms){const raw=ms-last,dt=fx?+(q.get('dt')||.1):Math.min(.05,raw/1000||.016);last=ms;const run=F.paused?0:1,st=F.steps[F.i];F.t+=dt*run;
 const k=1-Math.exp(-dt*(F.i==0&&!free?1.3:2.4));speed+=(ts-speed)*k;ph=(ph+dt*run*speed/.95)%1;if(q.has('ph'))ph=+q.get('ph');
 U.uA.value=bump(ph,.0,.22);U.uV.value=bump(ph,.17,.62);U.uP.value=bump(ph,.24,.75);
 op+=(top_-op)*k*.8;gh+=(tgh-gh)*k;sh=sh.map((v,i)=>v+(tsh[i]-v)*k);
 const e=op*op*(3-2*op);fr.position.copy(nn).multiplyScalar(e*1.5);const g=Math.max(gh,Math.min(1,op*1.5));fr.material.userData.f.value=g;const tr=g>.002;if(fr.material.transparent!=tr){fr.material.transparent=tr;fr.material.depthWrite=!tr;fr.material.needsUpdate=true}
 fr.visible=e<.9;const fade=1-Math.min(1,e*1.25);fr.material.opacity=fade;
 const vis=sh[0]+sh[1]>.02;cells.visible=vis;if(vis)flow(dt*run,U.uV.value,sh,speed*(.35+2.1*U.uV.value+.6*U.uA.value));
 if(!free){for(const a of['az','el','d'])cur[a]+=(goal[a]-cur[a])*k;cur.t.lerp(goal.t,k);const po=VW<VH,zs=po?1.72:1,sw=st.spin&&!reduced?Math.sin(F.t*.32)*.38:0;const d=cur.d*zs,a=cur.az+sw;cam.position.set(Math.sin(a)*Math.cos(cur.el)*d,Math.sin(cur.el)*d,Math.cos(a)*Math.cos(cur.el)*d).add(cur.t);oc.target.copy(cur.t);cam.lookAt(cur.t)}else oc.update();
 R.render(sc,cam);
 for(const n in L){const on=!!st.lb?.includes(n)&&F.t>1.5,[p,lx,ly]=LP[n];if(on){v3.copy(p).project(cam);const px=(v3.x+1)/2*VW,py=(1-v3.y)/2*VH;v3.copy(oc.target).project(cam);const cx=(v3.x+1)/2*VW,cy=(1-v3.y)/2*VH,u=VW<VH?VW*.40:VH*.44;L[n].set(1,px,py,cx+lx*u*(VW<VH?.9:1),cy-ly*u*(VW<VH?1.25:1))}else L[n].set(0)}
 if(!fx&&raw<400){acc+=raw;if(++nf==50){const a=acc/50;if(a>26&&sl>.5){sl=Math.max(.5,sl*.8);size()}acc=nf=0}}
 window.__n=(window.__n||0)+1;if(!fx||q.has('go')||window.__n<(+q.get('n')||20))requestAnimationFrame(frame)}
F.start();requestAnimationFrame(frame);
