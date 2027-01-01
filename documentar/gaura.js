// Gaura neagra: fiecare pixel trimite o raza de lumina care se curbeaza in gravitatie (ecuatia Schwarzschild).
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {film,label,reduced as red,params as q} from './film.js';
const $=s=>document.querySelector(s), cv=$('#c');
const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=T.NoToneMapping; R.outputColorSpace=T.LinearSRGBColorSpace;

// --- textura gazului: zgomot periodic in unghi, intins de rotatie ---
function gasTexture(W=1024,H=256){
  let s=7; const rnd=()=>(s=(s*16807)%2147483647)/2147483647, out=new Float32Array(W*H);
  const layer=(nx,ny,amp,ridge)=>{const g=new Float32Array(nx*(ny+1)).map(rnd); for(let y=0;y<H;y++){const fy=y/H*ny,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty);
    for(let x=0;x<W;x++){const fx=x/W*nx,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),a=g[iy*nx+ix],b=g[iy*nx+(ix+1)%nx],c=g[(iy+1)*nx+ix],d=g[(iy+1)*nx+(ix+1)%nx];
      let v=a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy; if(ridge)v=1-Math.abs(v*2-1); out[y*W+x]+=v*amp}}};
  layer(5,9,.5);layer(9,24,.5,1);layer(18,52,.42);layer(40,110,.3,1);layer(90,200,.2);layer(220,255,.14);
  let mn=9,mx=0;for(const v of out){mn=Math.min(mn,v);mx=Math.max(mx,v)}
  const px=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++){const v=(out[i]-mn)/(mx-mn)*255;px[i*4]=px[i*4+1]=px[i*4+2]=v;px[i*4+3]=255}
  const t=new T.DataTexture(px,W,H);t.wrapS=T.RepeatWrapping;t.wrapT=T.MirroredRepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}

const quad={uniforms:{uGas:{value:gasTexture()},uRes:{value:new T.Vector2(1,1)},uT:{value:0},uCam:{value:new T.Vector3()},uM:{value:new T.Matrix3()},uF:{value:1},uBend:{value:1},uDisc:{value:1},uOff:{value:new T.Vector2()}},
vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`precision highp float;
uniform sampler2D uGas;uniform vec2 uRes,uOff;uniform float uT,uF,uBend,uDisc;uniform vec3 uCam;uniform mat3 uM;
const float IN=2.7,OUT=13.;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+31.7),h1(p+67.3));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 stars(vec3 d,float n,float dens,float px){vec3 a=abs(d);vec2 uv;float f;if(a.x>a.y&&a.x>a.z){uv=d.yz/a.x;f=d.x>0.?0.:1.;}else if(a.y>a.z){uv=d.xz/a.y;f=d.y>0.?2.:3.;}else{uv=d.xy/a.z;f=d.z>0.?4.:5.;}
  vec2 g=uv*n,i=floor(g);vec3 r=h3(vec3(i,f*17.+n));if(r.x>dens)return vec3(0);vec2 o=fract(g)-.5-(r.yz-.5)*.7;float q=h1(vec3(i.yx,f+n*3.));float m=pow(q,14.)*7.+.10;float w=max(px*n*.75,.012);
  float e=exp(-dot(o,o)/(w*w))*min(1.,.0011*n/(w)*.9);vec3 c=mix(vec3(1.,.68,.42),vec3(.62,.76,1.),smoothstep(.1,.9,h1(vec3(i,f+n))));return mix(c,vec3(1),.35)*e*m*3.;}
vec3 sky(vec3 d,float px){
  vec3 n=normalize(vec3(.34,.86,.38));float b=dot(d,n);float w=fbm(d*3.2+2.);float band=exp(-pow(b*3.1+(w-.5)*.9,2.));
  float core=exp(-pow(distance(d,normalize(vec3(-.75,.05,.55)))*1.15,2.));
  float dust=smoothstep(.42,.68,fbm(d*6.+vec3(3.,w*2.,0.)))*exp(-pow(b*6.5,2.));
  float gr=fbm(d*19.);vec3 c=mix(vec3(.10,.13,.22),vec3(.42,.30,.21),core)*band*(.25+1.1*core)*(.55+.75*gr);c*=1.-.86*dust;c+=vec3(.16,.035,.06)*band*smoothstep(.62,.8,fbm(d*8.+9.))*.5;
  c=c*.34+vec3(.0016,.002,.0035);
  c+=stars(d,17.,.16,px)*1.2+stars(d,52.,.16,px)*.7+stars(d,120.,.10+.42*band,px)*.32*(1.-.8*dust);return min(c,vec3(2.2));}
vec3 bb(float t){ // culoarea unui corp incandescent, t in mii de grade
  t=clamp(t,1.2,30.)*10.;float r=t<=66.?1.:1.292936*pow(t-60.,-.1332047592);float g=t<=66.?clamp(.3900815788*log(t)-.6318414438,0.,1.):1.129890861*pow(t-60.,-.0755148492);float b=t>=66.?1.:(t<=19.?0.:clamp(.5432067891*log(t-10.)-1.19625408914,0.,1.));return pow(vec3(r,g,b),vec3(2.2));}
float gas(float r,float a,float t){ // rotatie diferentiala, doua faze amestecate ca sa nu se rasuceasca la infinit
  float w=2.1*pow(r,-1.5),P=26.,s=0.;for(int k=0;k<2;k++){float ph=fract(t/P+.5*float(k)),tt=(ph-.5)*P;float u=(a-w*tt)/6.2831853+.37*float(k);vec2 q=vec2(u+.16*log(r),log(r)*.62+.31*float(k));
    float v=textureLod(uGas,q,0.).r*.62+textureLod(uGas,q*vec2(3.,2.6)+.2,0.).r*.38;s+=v*(1.-abs(ph*2.-1.));}return s;}
vec4 disc(vec3 p,vec3 v,float E){float r=length(p.xz);if(r<IN||r>OUT)return vec4(0);float a=atan(p.z,p.x);float n=gas(r,a,uT);
  float edge=smoothstep(IN,IN+.35,r)*(1.-smoothstep(6.5,OUT,r+ (n-.5)*4.));
  float dn=smoothstep(.22,.80,n+.16*exp(-(r-IN)*.6));float fil=pow(dn,1.7);
  vec3 vel=normalize(vec3(-p.z,0.,p.x))*sqrt(.5/(r-1.));                   // viteza reala a gazului
  float g=sqrt(1.-1.5/r)/(1.+dot(vel,v)*1.0);g=mix(1.,g,.72);                // Doppler + gravitatie
  float T0=4.3*pow(IN/r,.70)*(.86+.3*fil);vec3 c=bb(T0*g);float I=1.75*pow(IN/r,1.75)*pow(g,2.6);
  float al=edge*clamp(.10+1.05*fil,0.,1.);return vec4(c*I*(.10+1.35*fil)*edge,al*.93);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.-uOff;vec3 d=normalize(uM*vec3(uv,-uF));vec3 p=uCam,v=d;vec3 hh=cross(p,v);float h2=dot(hh,hh)*uBend;
  vec3 col=vec3(0);float tr=1.;bool hole=false;float j=h1(vec3(gl_FragCoord.xy,1.));
  float far=max(length(uCam)*1.05,16.);float b=-dot(p,v);
  float R0=16.;if(length(p)>R0){float disc2=b*b-(dot(p,p)-R0*R0);if(disc2<0.){hole=false;col=vec3(0);}else p+=v*max(0.,b-sqrt(disc2));}
  float glow=0.;
  for(int i=0;i<STEPS;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.){if(uBend>.5||true){hole=true;break;}}
    if(r>R0+.2&&dot(p,v)>0.)break;
    float ds=clamp((r-.92)*.19,.02,1.1);ds=min(ds,max(abs(p.y)*.75,.045+.035*r*.5));if(i==0)ds*=.35+.65*j;
    vec3 a1=-1.5*h2*p/(r2*r2*r);vec3 pm=p+v*ds*.5,vm=v+a1*ds*.5;float m2=dot(pm,pm);vec3 a2=-1.5*h2*pm/(m2*m2*sqrt(m2));
    vec3 q=p+vm*ds;v+=a2*ds;
    if(uDisc>.01){if(p.y*q.y<0.){float k=p.y/(p.y-q.y);vec4 c=disc(mix(p,q,k),normalize(v),1.)*uDisc;col+=tr*c.rgb;tr*=1.-c.a;}
      float rr=length(q.xz);float hz=.05+.035*rr;float dens=exp(-q.y*q.y/(hz*hz))*smoothstep(IN-.5,IN+1.,rr)*(1.-smoothstep(6.,OUT,rr));if(dens>.01){vec3 ve=normalize(vec3(-q.z,0.,q.x))*sqrt(.5/max(rr-1.,.5));float g=1./(1.+dot(ve,normalize(v)));col+=tr*bb(4.2*pow(IN/max(rr,IN),.6)*g)*dens*ds*.055*pow(g,2.5)*pow(IN/max(rr,IN),1.6)*uDisc;tr*=exp(-dens*ds*.10*uDisc);}}
    p=q;if(tr<.01)break;}
  if(!hole&&tr>.01){float px=2./uRes.y/uF;col+=tr*sky(normalize(v),px);}
  gl_FragColor=vec4(col,1.);}`.replace('STEPS','(QUAL)')};
let ST=170; const mk=()=>new T.ShaderMaterial({...quad,fragmentShader:quad.fragmentShader.replace('(QUAL)',String(ST))});
const scene=new T.Scene(),ocam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:0});
const comp=new EffectComposer(R,rt);
const mat=mk(); quad.uniforms=mat.uniforms; const main=new ShaderPass(mat); main.needsSwap=true; comp.addPass(main);
const bloom=new UnrealBloomPass(new T.Vector2(4,4),.16,.55,1.); comp.addPass(bloom);
const fin=new ShaderPass({uniforms:{tDiffuse:{value:null},uR:{value:new T.Vector2()},uT:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 uR;uniform float uT;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(tDiffuse,u).rgb;vec2 q=u-.5;c*=1.-.55*dot(q,q);c=aces(c*1.05);c=pow(c,vec3(1./2.2));float n=fract(sin(dot(gl_FragCoord.xy+uT,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.018;gl_FragColor=vec4(c,1.);}`}); fin.renderToScreen=true; comp.addPass(fin);

// --- camera ---
let yaw=.5,pit=.13,dist=60,ty=.5,tp=.13,td=21,bend=1,tb=1,roll=-.16,last=0,scale=1,drag=0;
const V=new T.Vector3(),F=new T.Vector3(),RR=new T.Vector3(),UU=new T.Vector3(); let W=0,H=0;
function size(){const pr=Math.min(devicePixelRatio,1.5)*scale;W=innerWidth;H=innerHeight;const w=Math.round(W*pr),h=Math.round(H*pr);R.setPixelRatio(1);R.setSize(w,h,false);comp.setPixelRatio(1);comp.setSize(w,h);mat.uniforms.uRes.value.set(w,h)}
addEventListener('resize',size);
const pts=new Map();let pin=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=1});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;if(pts.size==1&&!F0.steps[F0.i].lan){ty-=(e.clientX-p[0])*.006;tp=Math.max(-1.35,Math.min(1.35,tp+(e.clientY-p[1])*.005))}p[0]=e.clientX;p[1]=e.clientY;if(pts.size==2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)td=Math.max(7,Math.min(50,td*pin/d));pin=d}});
const up=e=>{pts.delete(e.pointerId);pin=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();td=Math.max(7,Math.min(50,td*Math.exp(e.deltaY*.001)))},{passive:false});
// --- povestea ---
const wide=()=>innerWidth<innerHeight?1.5:1;
const view=(p,d,b=1,y=.45)=>{tp=p;td=d*wide();tb=b;ty=yaw+y;drag=0};
const grav=b=>{tb=tb>.5?0:1;b.textContent=tb?'Oprește gravitația':'Pornește gravitația'};
const Lb=[label('Miezul negru'),label('Gazul fierbinte'),label('Arcul de lumină')];
// --- lansari: planete (gravitatie Paczynski-Wiita) si lumina (drumul real in jurul gaurii negre) ---
const fixed0=q.has('t')&&!q.has('fa'),ov=document.createElement('canvas'),g2=ov.getContext('2d');ov.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';cv.after(ov);
let cer=false;const ob=[];let dat=1;let md='p',gm=6.63,inghit=0,aim=null;const COL=['#7fd1ff','#ffb36b','#b7ff8a','#ff8fb8','#d8b4ff'];
const mar=v=>{const d=5.906*10**v;return d<.001?Math.round(d*1e6)+' mm':d<1?Math.round(d*1000)+' metri':d<1e6?Math.round(d).toLocaleString('ro')+' km':Math.round(d/1e6).toLocaleString('ro')+' milioane km'};const pre=(v,h,p)=>{gm=v;F0.steps[6].sl[0].sync(v);F0.steps[6].sl[0].on(v);F0.say(h,p)};
const mod=(m,b)=>{md=m;F0.say(null,m=='p'?'Atinge ca să pornească pe orbită. Trage cu degetul ca să-i alegi drumul.':'Trage cu degetul încotro vrei să plece lumina.')};
const lans=(x,z,vx,vz,t,c)=>{ob.push({x,z,vx,vz,t,c:c||(t=='l'?'#fff2b8':COL[ob.length%5]),tr:[],h:x*vz-z*vx,d:0,v0:Math.hypot(vx,vz)});if(ob.length>70)ob.shift()};
const fasc=()=>{const r=[RR.x,RR.z],n=Math.hypot(...r)||1,ax=r[0]/n,az=r[1]/n;for(let i=0;i<15;i++){const o=-8.4+i*1.2;lans(-ax*19-az*o,-az*19+ax*o,ax,az,'l')}F0.say(null,'Razele de la margine se îndoaie. Cele din mijloc sunt înghițite!')};
const scr=(x,z)=>{const a=x-V.x,b=-V.y,c=z-V.z,w=-(a*F.x+b*F.y+c*F.z);return w<.2?null:[W/2+((a*X.x+b*X.y+c*X.z)/w*2.1+(W<H?0:.34))*H/2,H/2-((a*Y.x+b*Y.y+c*Y.z)/w*2.1+(W<H?.26:.14))*H/2,w]};
const plan=(x,y)=>{const u=(x-W/2)/(H/2)-(W<H?0:.34),v=-(y-H/2)/(H/2)-(W<H?.26:.14),d=[0,1,2].map(k=>{const c='xyz'[k];return X[c]*u+Y[c]*v-F[c]*2.1});if(d[1]>-.02)return null;const t=-V.y/d[1];let p=[V.x+d[0]*t,V.z+d[2]*t];const r=Math.hypot(...p);if(r>22)p=p.map(a=>a*22/r);return p};
const dr=(dt)=>{const D=Math.min(devicePixelRatio,2);if(ov.width!=Math.round(W*D)||ov.height!=Math.round(H*D)){ov.width=Math.round(W*D);ov.height=Math.round(H*D)}g2.setTransform(D,0,0,D,0,0);g2.clearRect(0,0,W,H);if(!F0.steps[F0.i].lan)return;
 const N=8,h=dt*(1)/N;for(const o of ob){if(o.d){o.d+=dt;continue}for(let k=0;k<N;k++){const r=Math.hypot(o.x,o.z);if(r<1.04){o.d=.001;inghit++;break}if(r>46){o.d=.001;break}const s=o.t=='l'?h*8:h*9;let a=o.t=='l'?-1.5*o.h*o.h/r**5:-.5/(Math.max(.25,r-1)**2)/r;if(r<2.4&&o.t!='l'){o.vx*=1-s*.05;o.vz*=1-s*.05}o.vx+=a*o.x*s;o.vz+=a*o.z*s;o.x+=o.vx*s;o.z+=o.vz*s}o.tr.push([o.x,o.z]);if(o.tr.length>(o.t=='l'?170:130))o.tr.shift()}
 for(let i=ob.length;i--;)if(ob[i].d>2.5)ob.splice(i,1);
 const asc=(x,z)=>{const fx=x*V.x+z*V.z;if(fx>0)return false;const L=Math.hypot(V.x-x,V.y,V.z-z),t=((0-x)*(V.x-x)+(0-z)*(V.z-z))/(L*L);const q=[x+(V.x-x)*t,V.y*t,z+(V.z-z)*t];return Math.hypot(...q)<1.9};
 if(cer){const C=[[1,'#ff8f7a','De aici nu mai iese nimic',.7],[1.5,'#ffe08a','Aici lumina se poate învârti',2.3],[3,'#8fe0ff','Mai aproape de atât cazi',1.35]];g2.font='700 '+Math.max(14,H*.021)+'px "Andika",sans-serif';for(const[r,c,t,a0]of C){g2.strokeStyle=c;g2.lineWidth=2.5;g2.setLineDash([9,8]);g2.beginPath();let on=0,m=null;for(let i=0;i<=120;i++){const a=i/120*6.2832,x=Math.cos(a)*r,z=Math.sin(a)*r,s=scr(x,z);if(!s||(r>1.01&&asc(x,z))){on=0;continue}g2[on?'lineTo':'moveTo'](s[0],s[1]);on=1;if(!m||s[1]>m[1])m=s}g2.stroke();g2.setLineDash([]);if(m){g2.textAlign='left';const k=C.findIndex(q=>q[0]==r),lx=Math.min(W-g2.measureText(t).width-14,m[0]+H*.30),ly=H*.10+k*H*.042;g2.fillStyle=c;g2.beginPath();g2.arc(lx-14,ly-H*.007,6,0,7);g2.fill();g2.shadowColor='#000';g2.shadowBlur=8;g2.fillStyle='#fff';g2.fillText(t,lx,ly);g2.shadowBlur=0}}}
 g2.globalCompositeOperation='lighter';g2.lineCap='round';for(const o of ob){const f=o.d?Math.max(0,1-o.d/2.5):1,n=o.tr.length;let p=null;for(let i=0;i<n;i+=1){const[x,z]=o.tr[i],s=asc(x,z)?null:scr(x,z);if(p&&s){const a=(i/n)**(o.t=='l'?.5:1.5)*f;g2.strokeStyle=o.c;g2.globalAlpha=a*(o.t=='l'?.22:.20);g2.lineWidth=H*(o.t=='l'?.012:.016);g2.beginPath();g2.moveTo(p[0],p[1]);g2.lineTo(s[0],s[1]);g2.stroke();g2.globalAlpha=a*.9;g2.lineWidth=H*.0035;g2.stroke()}p=s}}
 g2.globalCompositeOperation='source-over';g2.globalAlpha=1;for(const o of ob){if(o.d||asc(o.x,o.z))continue;const s=scr(o.x,o.z);if(!s)continue;const r=Math.hypot(o.x,o.z),R0=H*.36/s[2];if(o.t=='l'){const g=g2.createRadialGradient(s[0],s[1],0,s[0],s[1],R0*.8);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffe9a8');g.addColorStop(1,'#ffcf5000');g2.fillStyle=g;g2.beginPath();g2.arc(s[0],s[1],R0*.8,0,7);g2.fill();continue}
  const c=scr(0,0),an=Math.atan2(c[1]-s[1],c[0]-s[0]),st=1+2.2*Math.max(0,1-(r-1)/2.2)**2;g2.save();g2.translate(s[0],s[1]);g2.rotate(an);g2.scale(st,1/Math.sqrt(st));const g=g2.createRadialGradient(R0*.35,-R0*.1,R0*.05,0,0,R0);g.addColorStop(0,'#fff6e6');g.addColorStop(.35,o.c);g.addColorStop(1,'#05060c');g2.fillStyle=g;g2.beginPath();g2.arc(0,0,R0,0,7);g2.fill();g2.restore()}
 if(aim){g2.strokeStyle='#fff';g2.lineWidth=4;g2.setLineDash([10,10]);g2.beginPath();g2.moveTo(...aim.a);g2.lineTo(...aim.b);g2.stroke();g2.setLineDash([])}};
cv.addEventListener('pointerdown',e=>{if(F0.steps[F0.i].lan&&!aim)aim={a:[e.clientX,e.clientY],b:[e.clientX,e.clientY]}});addEventListener('pointermove',e=>{if(aim)aim.b=[e.clientX,e.clientY]});addEventListener('pointercancel',()=>aim=null);
addEventListener('pointerup',()=>{if(!aim)return;const[a,b]=[aim.a,aim.b];aim=null;const p=plan(...a);if(!p)return;const r=Math.hypot(...p);if(r<1.2)return;const t=plan(...b),L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<12||!t){if(md=='p'){const v=Math.sqrt(.5*r)/Math.max(.3,r-1);lans(p[0],p[1],p[1]/r*v,-p[0]/r*v,'p');if(r<3)F0.say(null,'Prea aproape! Aici nimic nu mai poate rămâne pe orbită.')}else lans(p[0],p[1],-p[0]/r*.94-p[1]/r*.34,-p[1]/r*.94+p[0]/r*.34,'l')}else{const d=[t[0]-p[0],t[1]-p[1]],n=Math.hypot(...d)||1;if(md=='l')lans(p[0],p[1],d[0]/n,d[1]/n,'l');else{const v=Math.min(.7,n*.055);lans(p[0],p[1],d[0]/n*v,d[1]/n*v,'p')}}});
const F0=film({onStep:(i,s)=>s.go(),steps:[
 {h:'Gaura neagră',p:'Cel mai ciudat loc din Univers.',go(){dist=70*wide();view(.13,21)}},
 {h:'Miezul este negru',p:'Gravitația trage atât de tare, că nici lumina nu mai poate ieși.',go(){view(.24,11.5)}},
 {h:'În jur se învârte gaz fierbinte',p:'Se rotește atât de repede, încât se încinge și strălucește.',go(){view(.72,17)}},
 {h:'Gravitația îndoaie lumina',p:'Arcul de sus este gazul din spate! Oprește gravitația și vezi cum dispare.',btn:['Oprește gravitația',grav],go(){view(.1,18)}},
 {h:'Acum o cunoști',p:'Există multe în Univers, dar toate sunt foarte, foarte departe de noi.',lab:1,go(){view(.17,23)}},
 {h:'Trimite ceva spre ea!',p:'Atinge spațiul sau trage cu degetul ca să lansezi.',lan:1,go(){view(1.0,30);ob.length=0;dat=0},btns:[['Planetă',b=>mod('p',b)],['Rază de lumină',b=>mod('l',b)],['Fascicul de lumină',()=>fasc()],['Golește',()=>{ob.length=0;inghit=0}],[()=>cer?'Ascunde cercurile':'Arată cercurile',b=>{cer=!cer;b.textContent=cer?'Ascunde cercurile':'Arată cercurile'}]]},
 {h:'Cât de grea e?',p:'Cu cât e mai grea, cu atât e mai mare.',go(){view(.3,20);gm=6.63},sl:[{t:'Mărime',min:-6,max:10,step:.01,get:()=>gm,fmt:v=>mar(v),on:v=>{gm=v;td=(30-(v+6)/16*17)*wide()}},{t:'Privește',min:.04,max:1.3,step:.01,get:()=>tp,fmt:v=>v<.3?'din lateral':v<.9?'de sus, oblic':'de sus',on:v=>{tp=v}}],btns:[['Cât Pământul',()=>pre(-5.52,'Pământul strâns cât o boabă','Dacă l-am strânge tot într-o gaură neagră, ar încăpea pe vârful degetului tău.')],['Cât Soarele',()=>pre(0,'Soarele strâns cât un oraș','Ar avea doar 6 kilometri de la un capăt la altul.')],['Stea uriașă',()=>pre(1.3,'O stea uriașă','Când o stea foarte mare explodează, miezul ei poate deveni o gaură neagră.')],['Din mijlocul galaxiei',()=>pre(6.63,'Sagittarius A*','Stă în mijlocul galaxiei noastre, foarte departe. E liniștită.')],['M87*',()=>pre(9.81,'M87*','Prima gaură neagră fotografiată de oameni, în 2019. E uriașă!')]]}]});
size();
// --- bucla, cu rezolutie care se adapteaza la aparat ---
const PV=new T.Vector3();const X=new T.Vector3(),Y=new T.Vector3();
let acc=0,n=0;const fixed=q.has('t');if(fixed){scale=+(q.get('k')||1);size()}
function frame(ms){const raw=ms-last,dt=fixed?.25:Math.min(.05,raw/1000||.016);last=ms;const u=mat.uniforms,run=F0.paused?0:1;F0.t+=dt*run;
  if(!red&&!drag&&run&&!F0.steps[F0.i].lan)ty+=dt*.03;const k=1-Math.exp(-dt*(F0.i==0&&!drag?1.1:2.2));yaw+=(ty-yaw)*k;pit+=(tp-pit)*k;dist+=(td-dist)*k;bend+=(tb-bend)*(1-Math.exp(-dt*1.6));
  V.set(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)).multiplyScalar(dist);F.copy(V).normalize();RR.set(F.z,0,-F.x).normalize();UU.crossVectors(F,RR);
  const c=Math.cos(roll),s=Math.sin(roll);X.copy(RR).multiplyScalar(c).addScaledVector(UU,s);Y.copy(UU).multiplyScalar(c).addScaledVector(RR,-s);
  u.uM.value.set(X.x,Y.x,F.x,X.y,Y.y,F.y,X.z,Y.z,F.z);u.uCam.value.copy(V);u.uF.value=2.1;u.uBend.value=bend;const oy=W<H?.26:.14,ox=W<H?0:.34;u.uOff.value.set(ox,oy);
  u.uT.value+=dt*run*(red?.25:1);fin.uniforms.uT.value=fixed||!run?0:(ms*.06)%97;comp.render();
  if(!dat&&F0.steps[F0.i].lan&&F0.t>2.4){dat=1;if(!ob.length)fasc()}dr(dt*run*(fixed?.5:1));const on=!!F0.steps[F0.i].lab&&F0.t>2.2,px=(x,y)=>[W/2+(x+ox)*H/2,H/2-(y+oy)*H/2],rs=2.1*2.6/dist,w=W<H?.8:1;
  Lb.forEach((l,i)=>{const[a,b,e,f]=[[0,0,-1.9,1.9],[2.6,.18,4.6,2.1],[-.25,1.5,1.3,2.75]][i];l.set(on,...px(a*rs,b*rs),...px(e*rs*w,f*rs))});
  if(!fixed&&raw<400){acc+=raw;if(++n==40){const a=acc/40;if(a>24&&scale>.45){scale=Math.max(.45,scale*Math.max(.7,20/a));size()}acc=n=0}}
  window.__n=(window.__n||0)+1;if(!fixed||q.has('go')||window.__n<(+q.get('n')||24))requestAnimationFrame(frame)}
F0.start();requestAnimationFrame(frame);
