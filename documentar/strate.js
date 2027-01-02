// Straturile corpului (oase, muschi, organe, piele): geometrie, materiale procedurale si miscari. Folosit de lectii si de modulele aplicatiei.
import * as T from 'three';
import {cale} from './lume.js';
export const IDX=await fetch(cale('o/index.json')).then(r=>r.json());
const KIND={plamani:2,schelet:0,muschi:1,respiratie:2,digestie:3,creier:4,altele:5,vase:6,piele:7};
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.+1.)*.08;}`;
export const uniforme=()=>{return {uT:{value:0},uBr:{value:0},uBend:{value:0},uEl:{value:new T.Vector3()},uEa:{value:new T.Vector3(1,0,0)},uSw:{value:-1},uCut:{value:9},uReg:{value:-1},uZo:{value:new T.Vector3()}};};
// lumina de studio + cele doua lumini care stau dupa camera
export function lumina(R,sc){
 {const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({color:0x121518,side:T.BackSide})));const box=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(-7,7,7,6,5,'#fff1e2',13);box(9,2,5,2.2,8,'#cfe0ff',7);box(2,9,-6,8,3,'#ffe0c8',11);box(-9,-1,-5,2.5,7,'#ffb08a',4);box(0,-8,3,9,5,'#3a2a26',1.4);const p=new T.PMREMGenerator(R);sc.environment=p.fromScene(s,.03).texture;sc.environmentIntensity=.55}
 const key=new T.DirectionalLight('#fff0e0',2.2),rim=new T.DirectionalLight('#cfe0ff',1.6),rig=new T.Group();key.position.set(-3.2,4.4,4.2);rim.position.set(3,2.5,-4);rig.add(key,rim,key.target,rim.target);sc.add(rig);
 return rig}
export async function strate(sc,layers,U){
 const LY={};
 await Promise.all(layers.map(async n=>{const I=IDX[n],b=await fetch(cale(`o/${n}.bin`)).then(r=>r.arrayBuffer()),nv=I.nv,g=new T.BufferGeometry();let o=0;
  g.setAttribute('position',new T.BufferAttribute(new Uint16Array(b,o,nv*4),4,true));o+=nv*8;g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o,nv*4),4,true));const pid=new Int8Array(b,o,nv*4);const id=new Float32Array(nv);for(let i=0;i<nv;i++)id[i]=pid[i*4+3]&255;o+=nv*4;g.setAttribute('pid',new T.BufferAttribute(id,1));g.setAttribute('fax',new T.BufferAttribute(new Int8Array(b,o,nv*4),4,true));o+=nv*4;
  g.setIndex(new T.BufferAttribute(new Uint32Array(b,o,I.ni),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),2);
  const np=I.p.length,st=new Float32Array(np*4);for(let i=0;i<np;i++)st[i*4]=1;const dt=new T.DataTexture(st,np,1,T.RGBAFormat,T.FloatType);dt.needsUpdate=true;
  // rolul fiecarei parti in miscari: 1 plaman, 2 diafragma, 3 coaste/stern, 4 antebrat+mana dreapta, 5 biceps drept, 6 tub care inghite
  const role=new Float32Array(np*4);I.p.forEach((p,i)=>{const s=p[0];role[i*4]=/^(lung|plam)/.test(s)?1:s=='diaphragm'?2:/^(ribs|sternum|chest_m|intercostals|abdominal)/.test(s)?3:/^(forearm|hand)(_muscles)?_r$/.test(s)?4:s=='upper_arm_muscles_r'?5:/^(esophagus|small_intestine|colon|stomach)$/.test(s)?6:0;
   role[i*4+1]=/^eye/.test(s)?1:/^(tra|bro|lary)/.test(s)?2:/^plam/.test(s)?3:/^lung/.test(s)?2:s=='diaphragm'?4:s=='liver'?5:/^(gall)/.test(s)?6:/^(pancreas|saliv)/.test(s)?7:/^(small|append)/.test(s)?8:s=='colon'?9:/^(stom|esop|phar|tong)/.test(s)?10:s=='cerebellum'?11:/^(brainstem|spinal)/.test(s)?12:/^kidney/.test(s)?13:s=='teeth'?14:/vein|cava/.test(s)?15:s=='spleen'?16:s=='heart'?17:0});const rt=new T.DataTexture(role,np,1,T.RGBAFormat,T.FloatType);rt.needsUpdate=true;
  const u={uK:{value:KIND[n]},uSt:{value:dt},uRo:{value:rt},uNp:{value:np},uLo:{value:new T.Vector3(...I.lo)},uSz:{value:new T.Vector3(...I.hi).sub(new T.Vector3(...I.lo))},uG:{value:0},uA:{value:1}};
  const m=new T.MeshPhysicalMaterial({roughness:.5,clearcoat:n=='schelet'?.12:.5,clearcoatRoughness:.28,specularIntensity:.6,side:n=='respiratie'||n=='digestie'?T.DoubleSide:T.FrontSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,u);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   attribute float pid;attribute vec3 fax;uniform sampler2D uSt,uRo;uniform float uNp,uT,uBr,uBend,uSw;uniform vec3 uLo,uSz,uEl,uEa;varying vec3 vO,vF;varying float vAo,vT0;varying vec4 vS;
   vec3 rotA(vec3 v,vec3 a,float t){return v*cos(t)+cross(a,v)*sin(t)+a*dot(a,v)*(1.-cos(t));}
   vec3 misc(vec3 p,vec3 n,float r){
    if(r>.5&&r<1.5){vec3 c=vec3(p.x>0.?.02:-.02,1.34,-.01);vec3 d=p-c;p+=d*vec3(.075,.0,.085)*uBr;p.y-=max(0.,1.34-p.y)*.115*uBr;}
    else if(r>1.5&&r<2.5){p.y-=.021*uBr*smoothstep(1.05,1.19,p.y);p.xz*=1.+.03*uBr;}
    else if(r>2.5&&r<3.5){float w=smoothstep(1.55,1.25,p.y)*smoothstep(.95,1.12,p.y)*smoothstep(-.06,.10,p.z);p+=vec3(p.x*.045,.006,.013)*uBr*w;}
    else if(r>3.5&&r<4.5){p=uEl+rotA(p-uEl,uEa,uBend*smoothstep(.035,-.02,p.y-uEl.y));}
    else if(r>4.5&&r<5.5){p=uEl+rotA(p-uEl,uEa,uBend*smoothstep(.03,-.06,p.y-uEl.y)*.9);float w=exp(-pow((p.y-uEl.y-.15)/.07,2.));p+=n*.013*w*uBend*step(0.,dot(n,vec3(0,0,1))+.3);}
    else if(r>5.5){float w=exp(-pow((p.y-uSw)/.022,2.));p+=n*(.004*w+.0016*sin(p.y*150.+p.x*90.-uT*3.));}
    return p;}`)
   .replace('#include <beginnormal_vertex>',`vec2 pu=vec2((pid+.5)/uNp,.5);vec4 ro=texture2D(uRo,pu);vS=texture2D(uSt,pu);vT0=ro.y;vO=uLo+position*uSz;vF=normalize(fax+1e-4);vAo=ap.w;vec3 objectNormal=normal;if(ro.x>3.5&&ro.x<4.5)objectNormal=rotA(normal,uEa,uBend*smoothstep(.035,-.02,vO.y-uEl.y));`)
   .replace('#include <common>','#include <common>\n#define ap position4\n')
   .replace('#include <begin_vertex>','vec3 transformed=misc(vO,normal,ro.x);');
   // al patrulea canal al pozitiei = umbra proprie
   s.vertexShader=s.vertexShader.replace('attribute float pid;','attribute float pid;attribute vec4 position4;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uReg;uniform vec3 uZo;\nuniform float uK,uT,uG,uA,uCut;varying vec3 vO,vF;varying float vAo,vT0;varying vec4 vS;float gR;float zn(){if(uZo.x<.5)return 1.;float q=uZo.x<1.5?vO.y:vO.z;return step(uZo.y,q)*step(q,uZo.z);}${NOISE}`)
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vS.x<.995&&vS.x<vn(vO*420.)*.9+.06)discard;if(vO.x>uCut)discard;if(uK>6.5&&vO.y>.72&&vO.y<.93&&abs(vO.x)<.065&&vO.z>.035)discard;')
   .replace('#include <color_fragment>',`vec3 p=vO;float vTy=floor(vT0+.5);float n1=fb(p*28.),n2=fb(p*120.),hh=0.;vec3 c;gR=.5;
    if(uK<.5){c=mix(vec3(.66,.50,.31),vec3(.86,.77,.60),smoothstep(.25,.7,n1));c*=mix(.78,1.08,n2);c=mix(c,vec3(.42,.24,.13),smoothstep(.62,.8,fb(p*55.+9.))*.45);hh=n2*.5+vn(p*600.)*.25;gR=.58;if(vTy==14.){c=vec3(.88,.84,.74);gR=.25;hh=0.;}}
    else if(uK<1.5){vec3 a=normalize(vF);vec3 w=p+(vec3(vn(p*40.),vn(p*40.+5.),vn(p*40.+9.))-.5)*.008;vec3 s=w-a*dot(w,a)*.965;float f1=fb(s*430.),f2=fb(s*150.);c=mix(vec3(.20,.018,.014),vec3(.50,.075,.05),smoothstep(.28,.7,f1*.6+f2*.4));float fas=smoothstep(.60,.80,fb(p*22.+4.)*.75+f2*.35);c=mix(c,vec3(.72,.55,.44),fas*.6);hh=f1*1.1+f2*.6;gR=.42;}
    else if(uK<7.5){float cel=vn(p*260.);
     if(vTy==1.){c=vec3(.9,.87,.83);gR=.08;}
     else if(vTy==2.){float r=mix(.6,.5+.5*sin(p.y*820.),smoothstep(1.32,1.36,p.y));c=mix(vec3(.62,.30,.25),vec3(.88,.72,.62),r);hh=r*.6;gR=.35;}
     else if(vTy==3.){vec2 e=vec2(0);float lob=smoothstep(.45,.62,abs(fb(p*85.)-.5)*5.);c=mix(vec3(.60,.25,.24),vec3(.82,.47,.44),smoothstep(.3,.68,n1));c=mix(c,vec3(.48,.17,.18),(1.-lob)*.45);c*=mix(.9,1.06,cel);hh=n2*.7+cel*.5;gR=.38;}
     else if(vTy==4.){c=mix(vec3(.45,.07,.06),vec3(.72,.45,.38),smoothstep(.42,.62,n1));hh=n2;}
     else if(vTy==5.){c=mix(vec3(.26,.045,.030),vec3(.40,.085,.055),n1);hh=n2*.25;gR=.25;}
     else if(vTy==6.)c=vec3(.16,.27,.10);
     else if(vTy==7.){c=mix(vec3(.72,.42,.24),vec3(.86,.62,.42),n1);hh=vn(p*300.)*1.2;}
     else if(vTy==8.){c=mix(vec3(.72,.28,.25),vec3(.88,.50,.43),n1);float v=smoothstep(.06,.0,abs(fb(p*60.)-.5));c=mix(c,vec3(.50,.05,.06),v*.5);hh=n2*.3;gR=.3;}
     else if(vTy==9.){c=mix(vec3(.60,.26,.20),vec3(.80,.48,.38),n1);float v=smoothstep(.05,.0,abs(fb(p*48.+3.)-.5));c=mix(c,vec3(.45,.05,.05),v*.55);hh=n2*.4;gR=.34;}
     else if(vTy==10.){c=mix(vec3(.62,.20,.17),vec3(.80,.38,.32),n1);float v=smoothstep(.05,.0,abs(fb(p*44.)-.5));c=mix(c,vec3(.42,.03,.05),v*.5);hh=n2*.5;gR=.3;}
     else if(vTy==11.){c=mix(vec3(.66,.38,.33),vec3(.82,.58,.50),n1);float r=.5+.5*sin(p.y*1500.+n1*6.);c*=mix(.72,1.05,r);hh=r*.9;}
     else if(vTy==12.)c=mix(vec3(.80,.66,.52),vec3(.90,.80,.68),n1);
     else if(vTy==13.){c=mix(vec3(.34,.07,.05),vec3(.48,.12,.09),n1);gR=.25;}
     else if(vTy==15.)c=mix(vec3(.10,.09,.24),vec3(.17,.16,.36),n1);
     else if(vTy==16.)c=vec3(.30,.07,.12);
     else if(vTy==17.){c=mix(vec3(.36,.05,.04),vec3(.56,.14,.10),n1);c=mix(c,vec3(.80,.58,.34),smoothstep(.55,.72,fb(p*50.+8.))*.7);hh=n2;}
     else if(uK>5.5&&uK<6.5)c=mix(vec3(.50,.03,.02),vec3(.70,.07,.05),n1);
     else {c=mix(vec3(.70,.42,.37),vec3(.87,.63,.56),smoothstep(.3,.7,n1));float v=smoothstep(.045,.0,abs(fb(p*42.)-.5));c=mix(c,vec3(.48,.06,.07),v*.65);c*=mix(1.,.62,smoothstep(.75,.25,vAo));hh=n2*.3;gR=.3;}
     if(uK>6.5)c=vec3(.78,.55,.44);}
    if(uReg>-.5&&uK>3.5&&uK<4.5&&vTy==0.){vec2 k=vec2(-(p.z+.021)/.09,-(p.y-1.622)/.086);float id=(k.x<-.15&&k.y<.15)?0.:(k.y>=.15&&k.x<.55)?3.:k.x>=.5?2.:1.;c=abs(id-uReg)<.5?mix(c,vec3(1.,.50,.12),.62):c*.55;}
    c*=mix(vec3(.16,.09,.08),vec3(1.),smoothstep(.0,.85,vAo));diffuseColor.rgb=mix(c,c*vec3(.30,.34,.40),vS.z);diffuseColor.rgb+=(vS.y*zn())*c*.18;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
   .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(hh),hy=dFdy(hh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);float fade=clamp(.0012/max(length(dx)+length(dy),1e-6),0.,1.);vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-g*.0011*fade);}`)
   .replace('#include <opaque_fragment>',`float fr=1.-saturate(abs(dot(normal,normalize(vViewPosition))));outgoingLight+=diffuseColor.rgb*(uK<.5?vec3(.16,.12,.08):vec3(.30,.07,.05))*pow(fr,1.7)+mix(vec3(1.,.72,.35),vec3(1.,.38,.20),float(uK>.5))*(vS.y*zn())*(.045+.55*pow(fr,2.))*(.8+.2*sin(uT*3.5));
    diffuseColor.a=uA;if(uG>.001){outgoingLight=mix(outgoingLight,vec3(.55,.80,1.)*(.06+1.0*pow(fr,2.4)),uG);diffuseColor.a*=mix(1.,.03+.5*pow(fr,2.6),uG);}
    #include <opaque_fragment>`)};
  // position4: aceeasi zona de memorie, cu canalul w
  g.setAttribute('position4',g.attributes.position);
  const me=new T.Mesh(g,m);me.frustumCulled=false;sc.add(me);LY[n]={me,m,u,st,dt,p:I.p,cur:st.slice(),goal:st.slice(),ga:1,gg:0,a:n==layers[0]?1:0,gh:0}}));
 return LY}
// Puncte luminoase care curg pe un drum (aer, mancare, mesaje). p0..p1 = portiunea de drum activa.
export function curent(api,pts,{n=60,size=.012,col='#9fd8ff',r=.006,speed=.25,loop=true}={}){
 const cs=pts.map(a=>new T.CatmullRomCurve3(a.map(p=>new T.Vector3(...p)),false,'centripetal'));cs.forEach(c=>c.sp=c.getSpacedPoints(300));
 const g=new T.BufferGeometry(),P=new Float32Array(n*3),A=new Float32Array(n);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('al',new T.BufferAttribute(A,1));let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const S=[...Array(n)].map((_,i)=>({c:cs[i%cs.length],t:rnd(),d:[rnd()-.5,rnd()-.5,rnd()-.5].map(x=>x*2*r),w:rnd()*6}));const u={c:{value:new T.Color(col)},s:{value:size},h:{value:1},o:{value:0}};
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute float al;uniform float s,h;varying float a;void main(){a=al;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=s*h*projectionMatrix[1][1]*.5/-q.z;}',fragmentShader:'uniform vec3 c;uniform float o;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float g=exp(-r*r*5.)+.9*smoothstep(.35,.2,r);gl_FragColor=vec4(c*g*a*o,1.);}'}));m.frustumCulled=false;m.renderOrder=9;api.sc.add(m);
 return{u,m,on:0,dir:1,p0:0,p1:1,speed,tick(dt){u.o.value+=((this.on?1:0)-u.o.value)*Math.min(1,dt*3+.02);m.visible=u.o.value>.01;u.h.value=api.VH()*Math.min(devicePixelRatio,2);S.forEach((s,i)=>{s.t+=dt*this.speed*this.dir;if(s.t>1)s.t=loop?s.t%1:1;if(s.t<0)s.t=1+s.t%1;const f=(this.p0+(this.p1-this.p0)*s.t)*300,j=Math.min(299,f|0),a=s.c.sp[j],b=s.c.sp[j+1],k=f-j;for(let q=0;q<3;q++){const w='xyz'[q];P[i*3+q]=a[w]+(b[w]-a[w])*k+s.d[q]}A[i]=Math.min(1,s.t*8,(1-s.t)*8)});g.attributes.position.needsUpdate=g.attributes.al.needsUpdate=true}}}
