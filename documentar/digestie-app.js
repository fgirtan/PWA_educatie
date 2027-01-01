import {corpApp} from './corp-app.js';
import {T,V,mat,mesh,clamp,mix,rng} from './lume.js';
const sm=[];for(let r=0;r<6;r++)for(let k=0;k<4;k++){const x=-.065+.15*(r%2?k:3-k)/3;sm.push([x,1.10-r*.033-.01*Math.sin(k*2),.055+.012*Math.cos(k*3+r)])}
const P=[[0,1.535,.10],[0,1.54,.05],[0,1.515,.012],[0,1.47,-.006],[.001,1.42,-.012],[.002,1.35,-.022],[.008,1.27,-.018],[.018,1.215,.0],[.055,1.205,.02],[.08,1.17,.045],[.05,1.145,.065],[.01,1.155,.06],[-.02,1.16,.045],[-.035,1.13,.035],...sm,[-.085,.94,.04],[-.103,1.0,.03],[-.103,1.08,.03],[-.05,1.10,.07],[.03,1.10,.075],[.09,1.12,.03],[.10,1.03,.0],[.09,.95,.02],[.03,.92,.0],[.0,.87,-.05]].map(p=>V(...p));
const cv=new T.CatmullRomCurve3(P,false,'centripetal'),SP=cv.getSpacedPoints(600),at=i=>{let b=0,d=9;SP.forEach((q,j)=>{const e=q.distanceTo(P[i]);if(e<d){d=e;b=j}});return b/600};
// etapele din modul (fractiuni de timp) -> portiuni din drumul real
const A=[0,.05,.13,.27,.6,1],F=[0,at(2),at(7),at(12),at(12+sm.length),1];
const drum=u=>{let i=0;while(i<4&&u>=A[i+1])i++;const f=mix(F[i],F[i+1],clamp((u-A[i])/(A[i+1]-A[i])))*600,j=Math.min(599,f|0);return SP[j].clone().lerp(SP[j+1],f-j)};
let G={};const ST=V(.062,1.175,.05);
export const ctl=corpApp({layers:['digestie','piele','schelet'],bg:['#4a3528','#21160f','#080504'],
 setup(a,c){const sus=m=>{m.depthTest=false;m.transparent=true;return m},g=c.g;
  const pr=[];for(let i=0;i<=24;i++){const t=i/24*Math.PI,r=Math.sin(t)*(1+.12*Math.sin(t*.9)),y=-Math.cos(t)*.92+(t>2.6?-(t-2.6)*.55:0)+(t<.35?(.35-t)*.35:0);pr.push(new T.Vector2(r*.9,y))}
  const mm=mat('#c81d12',{r:.24,g:.5,s:2.2,coat:1});mm.emissive=new T.Color('#5a0c05');sus(mm);G.mar=new T.Group();const co=mesh(new T.LatheGeometry(pr,48),mm,0,0,0,G.mar),cd=mesh(new T.CylinderGeometry(.05,.08,.6,10),sus(mat('#4a3018',{r:.8})),.05,.85,0,G.mar);cd.rotation.z=-.25;const fz=mesh(new T.SphereGeometry(.34,20,12),sus(mat('#4d8a2a',{r:.5,coat:.4})),.38,.98,0,G.mar);fz.scale.set(1,.16,.5);fz.rotation.z=.35;G.mar.traverse(o=>o.renderOrder=12);cd.renderOrder=11;g.add(G.mar);
  const bm=sus(mat('#c98a3a',{r:.45,g:.6,s:3,bump:.02,coat:.5}));G.bol=[...Array(7)].map(()=>{const o=mesh(new T.IcosahedronGeometry(1,4),bm,0,0,0,g);o.renderOrder=12;return o});G.bm=bm;
  const r=rng(6);G.fr=[...Array(26)].map((_,i)=>{const m=sus(mat(i%3?'#f0dfb0':'#c8281a',{r:.4,g:.4,s:4,coat:.5}));m.userData.c=m.color.clone();const o=mesh(new T.IcosahedronGeometry(1,2),m,0,0,0,g);o.renderOrder=12;o.d={a:i*2.399,r:.25+.75*r(),s:.5+r(),k:r(),z:r()-.5};return o});
  const um=sus(new T.MeshPhysicalMaterial({color:'#d8f070',roughness:.1,clearcoat:1,opacity:.55,emissive:'#7a9a20',emissiveIntensity:.4}));G.bu=[...Array(12)].map((_,i)=>{const o=mesh(new T.SphereGeometry(1,16,12),um,0,0,0,g);o.renderOrder=13;return o});
  G.nu=[...Array(16)].map((_,i)=>{const o=mesh(new T.SphereGeometry(.0035,14,10),sus(new T.MeshStandardMaterial({color:'#ff4a50',emissive:'#c01018',emissiveIntensity:.9})),0,0,0,g);o.renderOrder=13;return o})},
 tick(a,dt,t,e){const u=e.u||0,s=e.si,p=drum(u);G.mar.visible=s<2;const k=s==0?.021*(1-.3*clamp(u/.05)):.015;G.mar.position.copy(p);if(s==0){const q=1-clamp(u/.03);G.mar.position.z+=.035*q;G.mar.position.y-=.02*q}G.mar.scale.setScalar(k);G.mar.rotation.set(.3,t*.5,s==1?t:0);
  G.bm.color.set(s==3?'#d9b878':'#7a4a24');G.bol.forEach((o,i)=>{o.visible=s>=3;if(!o.visible)return;o.position.copy(drum(Math.max(A[2],u-i*.007)));o.scale.setScalar((s==3?.0095:.013)*(1-i*.09)*(1+.12*Math.sin(t*4-i)))});
  const q=clamp((u-.13)/.14),en=clamp((q-.05)/.45);G.fr.forEach((o,i)=>{o.visible=s==2;if(!o.visible)return;const d=o.d,an=d.a+t*.45*d.s,x=Math.cos(an)*d.r*.034,y=Math.sin(an)*d.r*.02;o.position.set(ST.x+x*.75+y*.5,ST.y-x*.45+y,ST.z+d.z*.02).lerp(P[8],(1-en)**2);o.rotation.set(an,an*2,0);o.scale.setScalar((.0055+.004*d.k)*(1-.6*q));o.material.color.copy(o.material.userData.c).lerp(new T.Color('#c9a468'),clamp((q-.25)/.6))});
  G.bu.forEach((o,i)=>{const h=(t*.5+i/12)%1;o.visible=s==2&&q>.05;o.position.set(ST.x+Math.sin(i*5.1)*.028,ST.y-.02+h*.045,ST.z+.01);o.scale.setScalar((.0015+.0012*(i%3))*Math.sin(Math.PI*h)+1e-5)});
  G.nu.forEach((o,i)=>{const h=(t*.6+i/16)%1;o.visible=s==3;if(!o.visible)return;const b=drum(clamp(u-.03*(i%4)/4,.27,1)),an=i*2.4;o.position.set(b.x+Math.cos(an)*.06*h,b.y+Math.sin(an)*.045*h,b.z+.01);o.material.opacity=1-h})}});
ctl.drum=u=>ctl.punct(drum(u));
