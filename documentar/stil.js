// STILUL COMUN al tuturor scenelor 3D din aplicatie: o singura curba de culoare, o singura schema de lumini, o biblioteca de materiale,
// aceleasi umbre si aceleasi treceri finale. Ce se schimba aici se vede in toate modulele. Explicatii: documentar/STIL.md
import * as T from 'three';
/* ---------- 1. CULOAREA: curba AgX cu contrast mediu, aceeasi cu a imaginilor randate dinainte (Blender) ---------- */
const AGX=(n)=>`vec3 ${n}(vec3 c){c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*max(c,0.);c=mat3(.856627,.137319,.111898,.095121,.761242,.076799,.048252,.101439,.811302)*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;c=pow(max(c,0.),vec3(1.24));float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*1.36;
c=mat3(1.1271006,-.1413298,-.1413298,-.1106066,1.1578237,-.1106066,-.0164939,-.0164939,1.2519364)*c;c=pow(max(c,0.),vec3(2.2));return clamp(mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c,0.,1.);}`;
// pentru materialele three: EXPK aduce expunerile vechi pe noua curba, ca scenele sa-si pastreze luminozitatea medie
const EXPK=1.66;T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',AGX('stilT')+`vec3 CustomToneMapping(vec3 color){return stilT(color*toneMappingExposure*${EXPK});}`);
export const CURBA=T.CustomToneMapping;
// pentru shaderele scrise de noi: fin(culoare liniara) -> culoare de ecran
export const FIN=AGX('stilF')+`vec3 fin(vec3 c){return pow(stilF(c*1.42),vec3(1./2.2));}`;
/* ---------- 2. LUMINA: soare cald din stanga-sus-fata, umplere rece din dreapta, contur fin din spate ---------- */
export const KEY=[-4,6,5];
// k = soarele, env = imaginea cerului/atelierului din jur, e = cat lumineaza ea, u = umplerea, c = conturul
export const LUM={
 zi:{env:'sky',e:.8,k:3.1,u:.12,c:.35,cul:'#fff0dc'},            // afara, pe cer senin
 camp:{env:'park',e:.8,k:3.3,u:.10,c:.35,cul:'#fff0dc'},         // afara, printre copaci
 studio:{env:'studio',e:.62,k:2.5,u:.45,c:.9,cul:'#fff1e2'},     // obiecte tehnice si organe
 adanc:{env:'sky',e:.5,k:2.1,u:.10,c:.25,cul:'#eaf6ff'},         // sub apa
 spatiu:{env:null,e:0,k:0,u:0,c:0}};                             // in cosmos: o singura sursa, Soarele
/* ---------- 3. MATERIALELE: aceiasi parametri pentru acelasi material, oriunde apare ---------- */
// r = asprime, m = metal, g = uzura (variatia fina), s = marimea petelor, bump = relief, coat = lac
export const MT={
 otel:{r:.30,m:1,g:.28,s:5},otel_mat:{r:.48,m:.9,g:.35,s:5},aluminiu:{r:.34,m:.95,g:.2,s:3},fonta:{r:.62,m:.55,g:.5,s:7,bump:.006},crom:{r:.12,m:1,g:.08,s:3},cupru:{r:.28,m:1,g:.3,s:6},alama:{r:.28,m:1,g:.22,s:6},
 vopsea:{r:.34,m:0,g:.08,s:1.2,coat:.75},vopsea_mata:{r:.6,g:.2,s:3},plastic:{r:.42,g:.06,s:3},cauciuc:{r:.9,g:.3,s:6},
 piatra:{r:.94,g:.7,s:3,bump:.03},beton:{r:.92,g:.45,s:3,bump:.01},lemn:{r:.62,g:.55,s:4,bump:.008},pamant:{r:1,g:.8,s:4,bump:.04},ceramica:{r:.22,g:.06,s:3,coat:.5},
 sticla:{r:.04,g:0,transparent:true,opacity:.18,depthWrite:false}};
/* ---------- 4. TREPTELE DE CALITATE: 3 = tot, 2 = fara trecerile finale; sub ele scade doar rezolutia ---------- */
const q=new URLSearchParams(location.search),fix=+q.get('calitate')||0;
export const cal={n:fix||((navigator.deviceMemory||8)<=3?2:3),sl:1,
 // raspunde la timpul mediu al unui cadru; intoarce true daca s-a schimbat ceva
 masoara(ms){if(fix||ms<=34)return false;if(cal.n>2)cal.n=2;else if(cal.sl>.5)cal.sl=Math.max(.5,cal.sl*.8);else return false;return true}};
/* ---------- 5. TRECERILE FINALE: umbra din colturi si de contact (AO), stralucire fina in jurul luminilor, margini usor mai inchise ---------- */
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Final{
 constructor(R){this.R=R;const d=new T.DepthTexture(4,4,T.UnsignedIntType);this.rt=new T.WebGLRenderTarget(4,4,{samples:4,depthTexture:d,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  this.rt.isXRRenderTarget=true; // three aplica aici direct curba de culoare si codarea de ecran, exact ca pe panza
  this.ao=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.c=new T.OrthographicCamera(-1,1,1,-1,0,1);this.s=new T.Scene();this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.s.add(this.q);
  const U=this.U={d:{value:d},p:{value:new T.Matrix4()},i:{value:new T.Matrix4()},z:{value:new T.Vector2()},k:{value:1},rz:{value:.06}};
  this.mA=new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:VS,fragmentShader:`varying vec2 u;uniform highp sampler2D d;uniform mat4 p,i;uniform vec2 z;uniform float rz;
   vec3 P(vec2 a){float e=texture2D(d,a).r;vec4 v=i*vec4(vec3(a,e)*2.-1.,1.);return v.xyz/v.w;}
   void main(){float e=texture2D(d,u).r;if(e>.99999){gl_FragColor=vec4(1.);return;}vec3 o=P(u);vec2 t=1./z;
    vec3 xa=P(u+vec2(t.x,0.))-o,xb=o-P(u-vec2(t.x,0.)),ya=P(u+vec2(0.,t.y))-o,yb=o-P(u-vec2(0.,t.y));vec3 N=normalize(cross(abs(xa.z)<abs(xb.z)?xa:xb,abs(ya.z)<abs(yb.z)?ya:yb));
    float D=-o.z,R=D*rz;vec2 g=mod(floor(gl_FragCoord.xy),4.);float j=(g.x+g.y*4.)/16.,f=mod(g.x*5.+g.y*3.,16.)/16.,s=0.;
    for(int k=0;k<14;k++){float l=(float(k)+.35+.6*f)/14.,a=float(k)*2.39996+j*6.2832;float r=R*l*l+R*.03;vec3 y=vec3(cos(a),sin(a),.0)*r;vec4 w=p*vec4(o+y,1.);vec2 m=w.xy/w.w*.5+.5;if(m.x<0.||m.y<0.||m.x>1.||m.y>1.)continue;vec3 h=P(m)-o;float L=length(h);s+=max(0.,dot(N,h)/max(L,1e-5)-.12-.0006*D/max(L,1e-5))*smoothstep(R*1.6,R*.35,L);}
    gl_FragColor=vec4(vec3(clamp(1.-s/14.*2.1,0.,1.)),1.);}`});
  this.mF=new T.ShaderMaterial({uniforms:{c:{value:this.rt.texture},a:{value:this.ao.texture},d:{value:d},z:{value:new T.Vector2()},o:{value:1},b:{value:1},v:{value:1}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D c,a;uniform highp sampler2D d;uniform vec2 z;uniform float o,b,v;
   void main(){vec3 k=textureLod(c,u,0.).rgb;vec2 t=1./z;float e=texture2D(d,u).r,s=0.,w=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++){vec2 q=u+(vec2(x,y)*2.-1.)*t;float g=abs(texture2D(d,q).r-e)<(1.-e)*.06+1e-7?1.:.02;s+=texture2D(a,q).r*g;w+=g;}
    float l=dot(k,vec3(.3,.59,.11));float A=mix(1.,s/w,o*(1.-smoothstep(.62,1.,l)));k*=mix(vec3(A),pow(vec3(A),vec3(.86,1.,1.08)),.7);
    vec3 B=vec3(0.);for(int i=0;i<4;i++){float L=3.+float(i);vec2 r=exp2(L)*.5*t*.5;vec3 m=textureLod(c,u+r*vec2(1.,.4),L).rgb+textureLod(c,u+r*vec2(-.4,1.),L).rgb+textureLod(c,u+r*vec2(-1.,-.4),L).rgb+textureLod(c,u+r*vec2(.4,-1.),L).rgb;m*=.25;B+=m*smoothstep(.72,1.,max(m.r,max(m.g,m.b)));}
    k+=B*.055*b*(1.-k);vec2 f=u-.5;k*=1.-.26*v*dot(f,f);k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(k,1.);}`})}
 // ao, stral, vinieta: cat de tare (0 = deloc); raza = marimea umbrei de contact fata de departare
 desen(sc,cam,{ao=1,stral=1,vinieta=1,raza=.06}={}){const{R,rt,U}=this,v=R.getDrawingBufferSize(new T.Vector2());if(rt.width!=v.x||rt.height!=v.y){rt.texture.colorSpace=T.NoColorSpace;rt.setSize(v.x,v.y);R.initRenderTarget(rt);rt.texture.colorSpace=T.SRGBColorSpace;/* memorie simpla, culori gata codate */this.ao.setSize(Math.ceil(v.x/2),Math.ceil(v.y/2))}
  R.setRenderTarget(rt);R.render(sc,cam);const sh=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
  if(ao){U.p.value.copy(cam.projectionMatrix);U.i.value.copy(cam.projectionMatrixInverse);U.z.value.set(this.ao.width,this.ao.height);U.rz.value=raza;this.q.material=this.mA;R.setRenderTarget(this.ao);R.render(this.s,this.c)}
  const F=this.mF.uniforms;F.z.value.copy(v);F.o.value=ao;F.b.value=stral;F.v.value=vinieta;this.q.material=this.mF;R.setRenderTarget(null);R.render(this.s,this.c);R.shadowMap.autoUpdate=sh}}
