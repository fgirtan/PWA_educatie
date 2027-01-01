// Shaderul gaurii negre: raze de lumina curbate de gravitatie (ecuatia Schwarzschild).
import * as T from 'three';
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

export const quad={uniforms:{uGas:{value:gasTexture()},uRes:{value:new T.Vector2(1,1)},uT:{value:0},uCam:{value:new T.Vector3()},uM:{value:new T.Matrix3()},uF:{value:1},uBend:{value:1},uDisc:{value:1},uOff:{value:new T.Vector2()}},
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
