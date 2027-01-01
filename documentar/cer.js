// Cerul pentru modulele despre Luna, anotimpuri, planete: corpurile stau exact unde le punea desenul vechi (coordonate in pixeli).
import {lume,lumini,T,V,tex,stele,NOISE,FIN,clamp,sm} from './lume.js';
import {pamant} from './planete.js';import {casa} from './casa.js';
const VS='varying vec2 u;varying vec3 n,w,o;void main(){u=uv;o=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
let A,L=[],pool={},TX={},env=null,cs=null,tt=0,D=12000;const SPH=new T.SphereGeometry(1,128,80);
export const ctl={pune(l){L=l}};
const sunM=()=>new T.ShaderMaterial({uniforms:{map:{value:TX.sun},t:{value:0}},vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w,o;uniform sampler2D map;uniform float t;${NOISE}${FIN}void main(){vec3 q=normalize(o);float m=max(dot(normalize(n),normalize(cameraPosition-w)),0.);float a=fbm(q*7.+t*.06),b=fbm(q*24.+a*3.-t*.1);vec3 c=texture2D(map,u+(a-.5)*.01).rgb;c=c*(.5+b*1.1)*mix(vec3(1.3,.42,.10),vec3(1.9,1.25,.7),pow(m,.55));gl_FragColor=vec4(fin(c*1.3),1.);}`});
const haM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u)*3.;gl_FragColor=vec4(vec3(1.,.50,.16)*(exp(-max(r-1.,0.)*3.6)*.85)*smoothstep(1.,.7,length(u)),1.);}'});
const lunaM=()=>new T.ShaderMaterial({uniforms:{map:{value:TX.moon},sun:{value:V(1,0,0)},ro:{value:0},um:{value:new T.Vector4(9,9,1,0)},ce:{value:.01}},vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w,o;uniform sampler2D map;uniform vec3 sun;uniform float ro,ce;uniform vec4 um;${NOISE}${FIN}
 void main(){vec3 N=normalize(n),q=normalize(o);vec3 c=texture2D(map,u).rgb;vec3 dx=dFdx(q),dy=dFdy(q);float f=fbm(q*18.)*.7+fbm(q*44.)*.3,h=c.r*.8+f*.16;float hx=dFdx(h),hy=dFdy(h);vec3 Q=q;vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 B=normalize(abs(dt)*N-sign(dt)*(hx*r1+hy*r2)*.018);
 float g=dot(N,sun),d=max(dot(B,sun),0.)*smoothstep(-.02,.06,g);c=pow(c,vec3(1.25))*(.86+.3*f);vec3 k=c*d*2.4+c*vec3(.05,.065,.1)*ce*10.;float r=length(N.xy-um.xy)/um.z;float s=smoothstep(1.06,.90,r)*um.w;k*=1.-s*.97;k+=c*vec3(.95,.20,.06)*max(ro,0.)*max(g,0.)*1.1;gl_FragColor=vec4(fin(k),1.);}`});
const rocM=(k)=>new T.ShaderMaterial({uniforms:{map:{value:TX[k]},sun:{value:V(1,0,0)}},vertexShader:VS,fragmentShader:`varying vec2 u;varying vec3 n,w,o;uniform sampler2D map;uniform vec3 sun;${NOISE}${FIN}void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);vec3 c=texture2D(map,u).rgb*(.88+.24*fbm(normalize(o)*30.));float g=dot(N,sun),d=mix(max(g,0.),smoothstep(-.1,1.,g),.25);gl_FragColor=vec4(fin(c*(d*2.1+.012)+c*pow(1.-max(dot(N,V),0.),3.)*max(g+.15,0.)*.6),1.);}`});
const eclM=()=>new T.ShaderMaterial({uniforms:{t:{value:0},x:{value:1},as:{value:2},e:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,x,as;${NOISE}${FIN}
 void main(){vec2 p=(u-vec2(.5,.58))*vec2(as,1.)/.2;float r=length(p),a=atan(p.y,p.x);float c=clamp(1.-abs(x)*1.15,0.,1.);float cov=1.-abs(x)*1.3;float k=smoothstep(.94,1.,c);float dk=smoothstep(.45,1.,c);vec3 o=mix(vec3(.30,.52,.86),vec3(.07,.22,.58),smoothstep(-2.5,2.5,p.y))*(1.-.965*dk);o+=vec3(.9,.35,.12)*.16*dk*exp(-max(p.y+1.6,0.)*1.4);
 float st=0.;for(int i=0;i<3;i++){float fi=float(i);st+=vn(vec3(cos(a)*(3.+fi*4.),sin(a)*(3.+fi*4.),r*.35+fi*9.-t*.02))/(1.+fi);}float ray=pow(st*.62,2.6);float cor=pow(max(r,1.),-3.2)*1.1+ray*pow(max(r,1.),-1.9)*1.5;o+=vec3(.82,.9,1.)*cor*k*step(1.,r);o+=vec3(1.,.25,.25)*exp(-abs(r-1.01)*40.)*k*smoothstep(.55,.8,vn(vec3(a*7.,1.,2.)));
 float mo=length(p-vec2(x*2.6,0.));o+=vec3(1.,.93,.75)*(smoothstep(1.02,.97,r)*9.+exp(-max(r-1.,0.)*2.4)*.7)*(1.-k)*(1.-.8*dk*step(1.,r));o=mix(o,mix(o*.0+vec3(.004),vec3(.0),k),smoothstep(1.05,1.01,mo)*step(r,1.04));if(k>.0)o=mix(o,vec3(.002),smoothstep(1.02,.99,r)*k);
 vec2 g=u*vec2(as,1.)*60.;float s=h3(vec3(floor(g),1.));o+=step(.985,s)*smoothstep(.35,.0,length(fract(g)-.5))*dk*dk*step(1.3,r)*.8;
 float hy=.16+.06*vn(vec3(u.x*as*3.,1.,1.))+.02*vn(vec3(u.x*as*13.,2.,1.));float cop=hy+.05*pow(vn(vec3(u.x*as*34.,5.,1.)),1.6);if(u.y<cop){vec3 gc=mix(vec3(.05,.10,.035),vec3(.14,.24,.07),u.y/hy)*(.6+.8*fbm(vec3(u*vec2(as*40.,90.),2.)));o=gc*(1.-.95*dk);}gl_FragColor=vec4(fin(o*1.2),1.);}`});
const noapM=()=>new T.ShaderMaterial({uniforms:{as:{value:2}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float as;${NOISE}${FIN}void main(){vec3 o=mix(vec3(.02,.035,.08),vec3(.004,.008,.025),u.y);vec2 g=u*vec2(as,1.)*50.;float s=h3(vec3(floor(g),1.));o+=step(.975,s)*smoothstep(.35,.0,length(fract(g)-.5))*.9*fract(s*91.);float hy=.14+.06*vn(vec3(u.x*as*3.,1.,1.));float cop=hy+.05*pow(vn(vec3(u.x*as*34.,5.,1.)),1.6);if(u.y<cop)o=vec3(.004,.007,.009);gl_FragColor=vec4(fin(o),1.);}`});
async function face(t){const g=new T.Group();A.sc.add(g);const b={g,t};
 if(t=='pamant'){const sun={value:V(1,0,0)},E=await pamant(A.R,{sun});b.E=E;b.sun=sun;g.add(E.g)}
 else if(t=='soare'){b.m=new T.Mesh(SPH,sunM());const h=new T.Mesh(new T.PlaneGeometry(6,6),haM());h.position.z=.2;g.add(b.m,h)}
 else if(t=='luna'){b.m=new T.Mesh(SPH,lunaM());g.add(b.m)}
 else if(t=='ecl'||t=='noapte'){b.m=new T.Mesh(new T.PlaneGeometry(1,1),t=='ecl'?eclM():noapM());g.add(b.m)}
 else if(t=='casa'){cs??=casa(A.R,env);b.m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:cs.rt.texture,toneMapped:false}));g.add(b.m)}
 else{TX[t]??=await tex(`p/${t}.webp`);b.m=new T.Mesh(SPH,rocM(t));g.add(b.m);if(t=='saturn'){const rg=new T.RingGeometry(1.235,2.27,160,2),ps=rg.attributes.position,uv=rg.attributes.uv;for(let i=0;i<ps.count;i++)uv.setXY(i,(Math.hypot(ps.getX(i),ps.getY(i))-1.235)/1.035,.5);const r=new T.Mesh(rg,new T.MeshBasicMaterial({map:await tex('p/inel.webp'),side:T.DoubleSide,transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2+.42;b.m.scale.y=.9;g.add(r)}}
 return b}
const gas={};
lume({env:null,key:null,shadow:0,near:10,far:60000,tm:T.NoToneMapping,steps:[{v:[0,0,5,0,0,0]}],
 async setup(a){A=a;stele(a.sc,16000,40000);[TX.sun,TX.moon]=await Promise.all([tex('p/sun.webp'),tex('p/moon.webp')]);const s=new T.Scene();await lumini(a.R,s,{env:'park',key:null});env=s.environment;for(const t of['pamant','soare','luna'])pool[t]=[await face(t)];a.sc.updateMatrixWorld()},
 tick(a,dt){tt+=dt;const n={};for(const t in pool)for(const b of pool[t])b.g.visible=false;
  for(const o of L){const i=n[o.t]=(n[o.t]??-1)+1,l=pool[o.t]??=[];let b=l[i];if(!b){const k=o.t+i;if(!gas[k]){gas[k]=1;face(o.t).then(x=>{l[i]=x})}continue}b.g.visible=true;b.g.position.set(o.x,-o.y,o.z||0);
   if(o.w){b.m.scale.set(o.w,o.h,1);const u=b.m.material.uniforms;if(u?.as)u.as.value=o.w/o.h;if(o.t=='ecl'){u.x.value=o.p;u.t.value=tt}if(o.t=='casa'){const q=a.gz,z=q.w.z*Math.min(q.ap.DPR,2);cs.des(o,o.w*z,o.h*z,dt)}continue}
   b.g.scale.setScalar(o.r);
   if(o.t=='pamant'){b.E.g.rotation.z=-(o.tilt||0);b.E.spin.rotation.y=(o.rot||0)*Math.PI/180-Math.PI/2;b.sun.value.set(...o.sun).normalize();b.E.U.cl.value+=dt*.0012}
   else if(o.t=='soare')b.m.material.uniforms.t.value+=dt,b.m.rotation.y+=dt*.03;
   else if(o.t=='luna'){const u=b.m.material.uniforms,e=(o.e||0)*Math.PI/180;if(o.sun)u.sun.value.set(...o.sun).normalize();else u.sun.value.set(Math.sin(e),0,-Math.cos(e));u.ro.value=o.ro||0;u.um.value.set(...(o.um||[9,9,1,0]));u.ce.value=o.ce??.01;b.m.rotation.y=o.ry??-Math.PI/2}
   else{b.m.material.uniforms.sun.value.set(...(o.sun||[-.6,.4,.7])).normalize();b.m.rotation.y=(o.rot||0)*Math.PI/180}}}});
// camera: un pixel = o unitate
ctl.plan={k:1,x0:0,y0:0,d:D};
