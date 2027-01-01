import {corpApp,laZ} from './corp-app.js';
import {curent} from './strate.js';
import {T,V,mat,mesh,tube,clamp,rng} from './lume.js';
const B=[[0,1.56,.0],[0,1.50,-.004],[0,1.45,-.004],[0,1.40,-.012],[.002,1.355,-.018]];
const X=[[[.03,1.345,-.018],[.055,1.325,-.018],[.075,1.29,.0],[.085,1.25,.01]],[[.03,1.345,-.018],[.06,1.35,-.01],[.07,1.385,.0]],[[-.025,1.34,-.018],[-.05,1.325,-.018],[-.07,1.29,.0],[-.08,1.25,.01]],[[-.025,1.34,-.018],[-.055,1.35,-.01],[-.065,1.385,.0]]];
const ALB=new T.Color('#8fe0ff'),POR=new T.Color('#ffa04a');let aer,M;
export const ctl=corpApp({layers:['plamani','respiratie','schelet','piele','altele'],bg:['#274049','#12202a','#04080c'],
 setup(a){aer=curent(a,X.map(x=>[...B,...x]),{n:90,r:.006,size:.010,col:'#8fe0ff',speed:.3});
  // medalionul: ciorchinele de alveole, imbracat in capilare
  M=new T.Group();a.sc.add(M);const di=mesh(new T.CircleGeometry(1.12,72),new T.MeshBasicMaterial({color:'#0b1016'}),0,0,-1.2,M),ri=mesh(new T.TorusGeometry(1.12,.035,16,96),mat('#d9a9a4',{r:.35,coat:.6}),0,0,-1.1,M);
  const pi=mat('#e79a97',{r:.32,g:.35,s:5,bump:.01,coat:.7});mesh(tube([[0,1.1,-.5],[0,.75,-.4],[.02,.45,-.3]],.13,30,24),mat('#dcb5a6',{r:.4,g:.4,s:6}),0,0,0,M);for(let i=0;i<4;i++){const r=mesh(new T.TorusGeometry(.13,.022,10,30),mat('#f0dccd',{r:.4}),.0,1.02-i*.14,-.47+i*.04,M);r.rotation.x=1.4}
  const r=rng(5);M.al=[[0,.18,.34],[-.38,-.02,.3],[.38,-.02,.3],[-.2,-.34,.28],[.22,-.34,.28],[-.02,-.1,.3,.25],[-.45,.28,.2],[.45,.28,.2]].map(([x,y,s,z=0])=>{const o=mesh(new T.SphereGeometry(1,40,28),pi,x,y,z-.1,M);o.s=s;return o});
  const vn=[];for(let k=0;k<9;k++){const p=[];for(let i=0;i<=8;i++){const u=i/8,x=-1.02+2.04*u,w=Math.sin(u*Math.PI);p.push([x,-.42*(1-w)+w*(.42-k*.13)+Math.sin(i*2.1+k*1.7)*.05*w,(-.05+.38*w*Math.sqrt(Math.max(0,1-((k-4)/5)**2)))+.03])}const g=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>V(...q))),90,k%4==0?.042:.024,10),n=g.attributes.position.count,c=new Float32Array(n*3),A=new T.Color('#33459f'),Z=new T.Color('#c4211b'),C=new T.Color();for(let i=0;i<n;i++){C.copy(A).lerp(Z,clamp((Math.floor(i/11)/90-.25)/.5));c.set([C.r,C.g,C.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,roughness:.35,clearcoat:.5}),0,0,0,M)}
  M.o=[...Array(14)].map((_,i)=>mesh(new T.SphereGeometry(.05,18,14),new T.MeshStandardMaterial({color:i%2?'#ffa04a':'#9fe2ff',emissive:i%2?'#c25a10':'#3a9fd0',emissiveIntensity:.7,roughness:.3}),0,0,0,M));
  const L=new T.PointLight('#fff0e0',1.2,0,1);L.position.set(-.6,.9,1.6);M.add(L);M.L=L},
 tick(a,dt,t,e){aer.on=!e.hold;aer.speed=.1+(e.rate||14)*.016;aer.dir=e.ins?1:-1;aer.u.c.value.lerp(e.ins?ALB:POR,Math.min(1,dt*6));aer.tick(dt);
  if(e.m){const[x,y,r]=e.m,z=.3,p=laZ(a,x,y,z),k=(a.cam.position.z-z)/a.cam.position.z;M.position.copy(p);M.scale.setScalar(r*k);M.L.intensity=2.2*r*k;const b=.88+.16*(e.br||0);M.al.forEach(o=>o.scale.setScalar(o.s*b));M.o.forEach((o,i)=>{const u=(t*.45+i/14)%1,s=Math.sin(Math.PI*u),h=i%2?1-u:u,x=((i*.618)%1-.5)*.9;o.position.set(x,.15-.55*h,.34+.22*s);o.scale.setScalar(.35+.65*s)})}}});
