// Piesele inimii: modelul anatomic, bataia si planul sectiunii.
import * as T from 'three';
export const U={uA:{value:0},uV:{value:0},uP:{value:0}};
const DEF=`uniform float uA,uV,uP;
vec3 bat(vec3 p,vec3 n){vec3 ax=normalize(vec3(.60,-.72,.36)),c=vec3(.06,-.02,.0);float s=dot(p-c,ax);vec3 rad=p-c-ax*s;
 float wv=smoothstep(-.12,.22,s);float wa=(1.-smoothstep(-.14,.10,s))*(1.-smoothstep(.34,.52,p.y))*smoothstep(-.62,-.36,p.y);
 float sq=uV*wv;vec3 o=p-rad*.115*sq-ax*s*.055*sq;float a=.10*sq*smoothstep(.0,.6,s);o+=cross(ax,rad)*a;
 vec3 ca=vec3(-.16,.16,-.16);o-=(p-ca)*.075*uA*wa;o+=(p-ca)*.03*uV*wa;
 float ves=smoothstep(.36,.55,p.y);o+=n*.011*uP*ves;return o;}`;
const mats=[];const tl=new T.TextureLoader();
const tex=(u,srgb)=>tl.loadAsync(u).then(t=>{t.flipY=true;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t});
export async function part(n,sc,cale=x=>x){const[b,c,nm,r]=await Promise.all([fetch(cale(`h/${n}.bin`)).then(r=>r.arrayBuffer()),tex(`h/${n}-c.webp`,1),tex(`h/${n}-n.webp`),tex(`h/${n}-r.webp`)]);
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
export const nn=new T.Vector3(0,1.1,1).normalize(),vv=new T.Vector3(0,nn.z,-nn.y),base=new T.Vector3(0,-.02,0).addScaledVector(nn,-.04);
export const S=(a,b,d=0)=>base.clone().add(new T.Vector3(a*10,0,0)).addScaledVector(vv,b*10).addScaledVector(nn,d),W=(x,y,z)=>new T.Vector3((x-.022)*10,(y-1.305)*10,(z-.022)*10);
export const RA=S(-.040,.008,-.08),RV=S(-.014,-.027,-.06),LV=S(.021,-.006,-.1),LA=S(-.010,.040,-.1),TR=S(-.027,-.008,-.05),MI=S(.010,.022,-.09);
