import * as T from 'three';import {om} from './oameni.js';import {lumini} from './lume.js';
const cv=document.getElementById('c'),R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.setClearColor(0,0);R.shadowMap.enabled=true;
const out=[],sc=new T.Scene();await lumini(R,sc,{env:'studio',envK:.55,shadow:3,key:[-3,5,5,2.2]});
const o=await om('baiat',{});sc.add(o.g);const wp=n=>{o.g.updateMatrixWorld(true);return o.B[n].getWorldPosition(new T.Vector3())};console.log(Object.keys(o.B).filter(n=>/wrist|finger3/.test(n)).join());
const LZ=[];sc.traverse(x=>x.isDirectionalLight&&LZ.push(x));console.log('lumini',LZ.length);const ia=(nume,c,up,dir,r,w,h)=>{R.setSize(w,h,false);const cam=new T.OrthographicCamera(-r*w/h,r*w/h,r,-r,.01,4);cam.up.copy(up);cam.position.copy(c).addScaledVector(dir,1);cam.lookAt(c);const sx=new T.Vector3().crossVectors(up,dir).normalize();LZ.forEach((l,i)=>{l.castShadow=false;l.position.copy(c).addScaledVector(dir,i?.6:3).addScaledVector(up,i?-1:2.6).addScaledVector(sx,i?3:-2.6);l.target.position.copy(c);l.target.updateMatrixWorld()});R.render(sc,cam);out.push([nume,cv.toDataURL('image/png')])};
for(const[pn,k]of[[.02,'d']]){o.pune({pumnL:pn,pumnR:pn,armR:[1,.0,0],foreR:[1,0,0],armL:[-1,0,0],foreL:[-1,0,0]});
 const w=wp('wrist.R'),f=wp('finger3-1.R'),u=f.clone().sub(w).normalize(),c=w.clone().lerp(f,1.02);
 const side=wp('finger5-1.R').sub(wp('finger2-1.R')).normalize(),n=new T.Vector3().crossVectors(u,side).normalize();for(const s of[1,-1])ia('om_'+k+(s>0?'a':'b'),c,u,n.clone().multiplyScalar(s),.058,1000,1100)}
window.gata=out;
