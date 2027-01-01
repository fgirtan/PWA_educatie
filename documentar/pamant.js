// Pamantul din spatiu: zi si noapte, axa inclinata si anotimpurile. Lumina vine mereu de la Soare.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {film,label,reduced,params as q} from './film.js';
const cv=document.querySelector('#c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.05,400),tl=new T.TextureLoader();
const OUT=`vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 fin(vec3 c){return pow(aces(c),vec3(1./2.2));}`;
const NO=`float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*vn(p);p=p*2.07+3.1;a*=.52;}return s;}`;
// norii se calculeaza o singura data, intr-o textura
const ct=new T.WebGLRenderTarget(2048,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping});{const s=new T.Scene(),o=new T.OrthographicCamera(-1,1,1,-1,0,1);s.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;${NO}
 void main(){float lo=u.x*6.2831853,la=(u.y-.5)*3.14159265;vec3 p=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo));float tw=sin(la*6.)*.5;vec3 w=vec3(fb(p*2.2+4.),fb(p*2.2+9.),fb(p*2.2+17.))-.5;vec3 s=vec3(p.x,p.y*1.9,p.z);float a=fb(s*2.6+w*3.2+tw*.3),b=fb(s*9.+w*6.);
 float band=.06*cos(la*6.)+.10*smoothstep(.6,1.1,abs(la))-.05*smoothstep(.35,.0,abs(abs(la)-.42));float c=smoothstep(.50,.74,a+band+(b-.5)*.32);c*=.55+.6*b;gl_FragColor=vec4(vec3(clamp(c*1.15,0.,1.)),1.);}`})));R.setRenderTarget(ct);R.render(s,o);R.setRenderTarget(null)}
const load=(u,s)=>tl.loadAsync(u).then(t=>{t.anisotropy=8;t.wrapS=T.RepeatWrapping;t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;return t});
const [zi,no,re]=await Promise.all([load('p/zi.webp',1),load('p/noapte.webp',1),load('p/relief.webp')]);
const SUN=new T.Vector3(1,0,0),U={zi:{value:zi},no:{value:no},re:{value:re},nori:{value:ct.texture},sun:{value:SUN},cl:{value:0},am:{value:.0}};
const VS='varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const earth=new T.Mesh(new T.SphereGeometry(1,160,96),new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w;uniform sampler2D zi,no,re,nori;uniform vec3 sun;uniform float cl,am;${OUT}
 void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);vec2 e=vec2(1./2048.,1./1024.);float hx=texture2D(re,u+vec2(e.x,0.)).r-texture2D(re,u-vec2(e.x,0.)).r,hy=texture2D(re,u+vec2(0.,e.y)).r-texture2D(re,u-vec2(0.,e.y)).r;
 vec3 dx=dFdx(w),dy=dFdy(w);vec2 ux=dFdx(u),uy=dFdy(u);vec3 Tn=normalize(dx*uy.y-dy*ux.y),Bn=normalize(-dx*uy.x+dy*ux.x);if(ux.x*uy.y-ux.y*uy.x<0.){Tn=-Tn;Bn=-Bn;}float wa=texture2D(re,u).g;vec3 B=normalize(N-(Tn*hx+Bn*hy)*2.2*(1.-wa));
 float g=dot(N,sun),d=max(dot(B,sun),0.),day=smoothstep(-.10,.16,g);vec3 c=texture2D(zi,u).rgb;c=mix(c*1.12,c*vec3(.55,.85,1.15)+vec3(0.,.006,.02),wa);
 float sh=texture2D(nori,u+vec2(-cl,0.)+vec2(.0025,.0015)).r;vec3 warm=mix(vec3(1.,.42,.18),vec3(1.,.97,.92),smoothstep(.0,.34,g));
 vec3 o=c*(warm*d*2.5*(1.-.62*sh)+vec3(.012,.018,.03)+am*.35);vec3 H=normalize(sun+V);float cs=max(dot(N,H),0.);o+=wa*warm*(pow(cs,160.)*.34+pow(cs,22.)*.07)*day*(1.-sh);
 vec3 li=texture2D(no,u).rgb;float l=pow(max(max(li.r,li.g)-.035,0.)*1.5,1.15);o+=vec3(1.,.66,.30)*l*6.*(1.-day)*(1.-.75*texture2D(nori,u-vec2(cl,0.)).r);
 float f=pow(1.-max(dot(N,V),0.),3.2);o=mix(o,vec3(.25,.52,1.)*1.1,f*.75*smoothstep(-.18,.35,g));gl_FragColor=vec4(fin(o),1.);}`}));
const clouds=new T.Mesh(new T.SphereGeometry(1.008,128,80),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w;uniform sampler2D nori;uniform vec3 sun;uniform float cl,am;${OUT}
 void main(){vec3 N=normalize(n);vec2 p=u-vec2(cl,0.);float c=texture2D(nori,p).r,c2=texture2D(nori,p+vec2(.0016,.001)).r,g=dot(N,sun);vec3 warm=mix(vec3(1.,.36,.16),vec3(1.,.98,.95),smoothstep(-.02,.34,g));float s=clamp(1.+(c-c2)*2.4,.5,1.5);gl_FragColor=vec4(fin(vec3(1.25)*warm*(max(g,0.)*1.5*s+.10*smoothstep(-.12,.1,g)+am*.3)+.004),c*mix(.12,.97,smoothstep(-.14,.1,g)));}`}));
const atm=new T.Mesh(new T.SphereGeometry(1.055,128,80),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w;uniform vec3 sun;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float f=max(dot(-N,V),0.);f=pow(smoothstep(.0,.33,f),2.3);float g=dot(N,sun);vec3 c=mix(vec3(1.,.38,.14),vec3(.20,.50,1.),smoothstep(-.12,.26,g));gl_FragColor=vec4(c*f*1.15*smoothstep(-.16,.3,g),1.);}`}));
const tilt=new T.Group(),spin=new T.Group(),sys=new T.Group();spin.add(earth,clouds);tilt.add(spin);sys.add(tilt,atm);sc.add(sys);tilt.rotation.z=-23.44*Math.PI/180;
// axa
const axm=new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:0});const ax=new T.Mesh(new T.CylinderGeometry(.008,.008,2.9,12),axm);tilt.add(ax);
// Romania
const ll=(la,lo,r=1.01)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return new T.Vector3(Math.cos(a)*Math.cos(b)*r,Math.sin(a)*r,-Math.cos(a)*Math.sin(b)*r)};const ro=ll(45.9,25);
// stele
{const n=3500,p=new Float32Array(n*3),c=new Float32Array(n*3);let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const z=r()*2-1,a=r()*6.283,k=Math.sqrt(1-z*z),b=.12+.88*r()**7,w=r();p.set([Math.cos(a)*k*200,z*200,Math.sin(a)*k*200],i*3);c.set([b*(w>.5?1:.8),b*.9,b*(w>.5?.8:1)],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));sc.add(new T.Points(g,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true})))}
// Soarele (numai in vederea cu orbita; marimile si distantele nu sunt la scara)
const ORB=7.2,sunU={t:{value:0},o:{value:0}};const star=new T.Mesh(new T.SphereGeometry(1.5,96,64),new T.ShaderMaterial({uniforms:sunU,transparent:true,vertexShader:'varying vec3 p,n,w;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 p,n,w;uniform float t,o;${NO}${OUT}void main(){vec3 V=normalize(cameraPosition-w);float m=max(dot(normalize(n),V),0.);float a=fb(p*3.+t*.03),b=fb(p*11.+a*3.-t*.05);vec3 c=mix(vec3(1.,.28,.03),vec3(1.,.82,.42),smoothstep(.25,.75,a*.5+b*.6));c*=(.55+.9*pow(m,.6))*1.5;gl_FragColor=vec4(fin(c),o);}`}));
const halo=new T.Mesh(new T.PlaneGeometry(11,11),new T.ShaderMaterial({uniforms:sunU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float r=length(u),e=max(0.,1.-r);gl_FragColor=vec4(vec3(1.,.55,.18)*(pow(e,4.)*1.3+pow(e,1.8)*.10)*o,1.);}'}));
const ring=new T.Mesh(new T.TorusGeometry(ORB,.012,8,240),new T.MeshBasicMaterial({color:'#ffcf8f',transparent:true,opacity:0}));ring.rotation.x=Math.PI/2;sc.add(star,halo,ring);
// --- poveste ---
const oc=new OrbitControls(cam,cv);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=1.7;oc.maxDistance=40;cam.position.set(4,2,9);let free=false;oc.addEventListener('start',()=>free=true);
const v=(az,el,d)=>({az,el,d});let goal=v(0,0,5),cur=v(1.2,.3,9),rot=-.6,rs=.12,rt=.12,orb=0,ot=0,axo=0,at=0,ang=0,trot=null;
const go=(g,o={})=>{const p=cam.position.clone().sub(oc.target);cur=v(Math.atan2(p.x,p.z),Math.asin(p.y/p.length()),p.length());while(goal&&g.az-cur.az>3.15)cur.az+=6.2832;while(g.az-cur.az<-3.15)cur.az-=6.2832;goal=g;free=false;rt=o.spin??.1;ot=o.orb||0;at=o.ax||0;if(o.ang!=null&&orb<.3)ang=o.ang;S.ao=o.as||0;if(o.rot!=null)trot=o.rot};const S={ao:0};
const L={ro:label('Tu ești aici'),zi:label('Zi'),no:label('Noapte'),ax:label('Axa Pământului'),va:label('Vară la noi'),ia:label('Iarnă la noi'),su:label('Soarele')};
const LU=['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'],an=m=>m<2||m>=11?'iarnă':m<5?'primăvară':m<8?'vară':'toamnă';const lun=()=>((ang/6.2832*12+5.7)%12+12)%12;const SP={t:'Cât de repede se învârte',min:0,max:3,step:.05,get:()=>rt,fmt:v=>v<.05?'stă pe loc':v<1?'încet':'repede',on:v=>{rt=v}},SL={t:'Luna',min:0,max:11.99,step:.01,get:lun,fmt:v=>LU[Math.floor(v)]+', la noi e '+an(v),on:v=>{ang=(v-5.7)/12*6.2832;S.ao=0}};const F=film({onStep:(i,s)=>go(...s.v),steps:[
 {h:'Casa noastră, Pământul',p:'Plutește în spațiu, luminat de Soare.',v:[v(.95,.12,4.3),{spin:.06}]},
 {h:'Se învârte fără oprire',p:'O rotire completă ține o zi și o noapte.',v:[v(.35,.18,4.3),{spin:.55}],sl:[SP]},
 {h:'Aici e zi, dincolo e noapte',p:'Jumătatea spre Soare e luminată. În cealaltă se văd orașele aprinse.',lb:['zi','no'],v:[v(0,.22,3.9),{spin:.07}]},
 {h:'Noi ne rotim odată cu el',p:'Urmărește punctul: dimineață, prânz, seară, noapte.',lb:['ro'],v:[v(.15,.42,3.7),{spin:.42,rot:-2.5}]},
 {h:'Pământul stă puțin aplecat',p:'De aceea avem anotimpuri.',lb:['ax'],v:[v(.25,.06,5.4),{spin:.2,ax:1}]},
 {h:'Vara suntem aplecați spre Soare',p:'Razele cad mai drept și e mai cald. Iarna e invers.',lb:['va','ia','su'],v:[v(3.14,.42,24),{spin:.5,orb:1,ax:1,as:.42,ang:0}]},
 {h:'Un tur al Soarelui este un an',p:'În timpul ăsta Pământul se învârte de 365 de ori!',lb:['su'],v:[v(3.3,.5,24),{spin:1.1,orb:1,ax:1,as:.6}],sl:[SL],btn:['Oprește drumul',b=>{S.ao=S.ao?0:.6;b.textContent=S.ao?'Oprește drumul':'Mergi în jurul Soarelui'}]}]});
let VW,VH,sl=1;const size=()=>{VW=innerWidth;VH=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,2)*sl);R.setSize(VW,VH,false);cam.aspect=VW/VH;const p=VW<VH;cam.setViewOffset(VW,VH,p?0:-VW*.15,p?VH*.13:VH*.03,VW,VH);cam.updateProjectionMatrix()};addEventListener('resize',size);size();
let last=0,acc=0,nf=0;const fx=q.has('t'),a3=new T.Vector3(),b3=new T.Vector3(),pr=(p,dx,dy,n,on)=>{a3.copy(p).project(cam);const x=(a3.x+1)/2*VW,y=(1-a3.y)/2*VH;L[n].set(on,x,y,x+dx*VH,y-dy*VH)};
function fr(ms){const raw=ms-last,dt=fx?+(q.get('dt')||.12):Math.min(.05,raw/1000||.016);last=ms;const run=F.paused?0:1,st=F.steps[F.i],k=1-Math.exp(-dt*1.9);F.t+=dt*run;rs+=(rt-rs)*k;rot+=dt*run*rs*(reduced?.3:1);if(trot!=null){const d=Math.atan2(Math.sin(trot-rot),Math.cos(trot-rot));rot+=d*Math.min(1,dt*3);if(Math.abs(d)<.05||F.t>2)trot=null}orb+=(ot-orb)*k;axo+=(at-axo)*k;
 spin.rotation.y=rot;U.cl.value=rot*.02%1;if(run&&orb>.5)ang+=dt*S.ao*(reduced?.4:1)*(F.i==5&&F.t<3?0:1);
 // orbita: Soarele in centru, Pamantul se muta, axa arata mereu in aceeasi directie (vara la ang=0: polul nord spre Soare)
 sys.position.set(-Math.cos(ang)*ORB*orb,0,Math.sin(ang)*ORB*orb);if(orb>.02){SUN.copy(sys.position).negate().normalize();}else SUN.set(1,0,0);sys.scale.setScalar(1+.35*orb);U.am.value=0;
 sunU.o.value=orb;sunU.t.value+=dt*run;star.visible=halo.visible=ring.visible=orb>.02;halo.quaternion.copy(cam.quaternion);ring.material.opacity=.5*orb;axm.opacity=axo;ax.visible=axo>.02;
 if(F.i==6&&S.ao)SL.sync?.(lun());if(!free){for(const a in cur)cur[a]+=(goal[a]-cur[a])*k;const d=cur.d*(VW<VH?1.9+.9*orb:1);cam.position.set(Math.sin(cur.az)*Math.cos(cur.el)*d,Math.sin(cur.el)*d,Math.cos(cur.az)*Math.cos(cur.el)*d);oc.target.set(0,0,0);cam.lookAt(0,0,0)}else oc.update();
 R.render(sc,cam);sc.updateMatrixWorld();
 const on=F.t>1.6,has=n=>on&&!!st.lb?.includes(n);b3.copy(ro);spin.localToWorld(b3);const facing=b3.clone().sub(sys.position).dot(cam.position.clone().sub(b3))>0;const day=b3.clone().sub(sys.position).normalize().dot(SUN);if(has('ro')){const t=day>.05?'zi':day<-.12?'noapte':'la apus sau răsărit';if(L.ro.tx!=t){L.ro.tx=t;L.ro.text('Tu ești aici',t)}}pr(b3,.16,.2,'ro',has('ro')&&facing);
 pr(b3.set(.62,.25,.75),.04,.30,'zi',has('zi'));pr(b3.set(-.6,.25,.75),-.16,.28,'no',has('no'));b3.set(0,1.4,0);tilt.localToWorld(b3);pr(b3,-.25,-.02,'ax',has('ax'));
 const sm=Math.cos(ang);b3.copy(sys.position).y+=.9;pr(b3,0,.16,'va',has('va')&&sm>.55&&orb>.8);b3.copy(sys.position).y+=.9;pr(b3,0,.16,'ia',has('ia')&&sm<-.55&&orb>.8);pr(b3.set(0,1.4,0),0,.12,'su',has('su')&&orb>.8);
 if(!fx&&raw<400){acc+=raw;if(++nf==50){if(acc/50>26&&sl>.5){sl=Math.max(.5,sl*.8);size()}acc=nf=0}}
 window.__n=(window.__n||0)+1;if(!fx||q.has('go')||window.__n<(+q.get('n')||20))requestAnimationFrame(fr)}
F.start();requestAnimationFrame(fr);
