import * as T from 'three';import {strate,uniforme,lumina,IDX} from './strate.js';
const cv=document.getElementById('c'),R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.2;R.setClearColor(0,0);
const sc=new T.Scene();lumina(R,sc);const U=uniforme(),g=new T.Group();sc.add(g);const LY=await strate(g,['piele','altele','plamani','digestie','respiratie','vase','creier','schelet'],U);const out=[];const rx=s=>new RegExp('^('+s+')$');
const ia=(nume,show,[x0,y0,x1,y1],w,rot=0,el=0)=>{const h=Math.round(w*(y1-y0)/(x1-x0));R.setSize(w,h,false);for(const n in LY){const L=LY[n],v=show[n];L.me.visible=!!v;L.u.uA.value=1;const G=v=='ghost';L.u.uG.value=G?1:0;L.m.transparent=G;L.m.depthWrite=!G;L.m.needsUpdate=true;L.me.renderOrder=G?5:0;const re=typeof v=='string'&&!G?rx(v):null;L.p.forEach((p,i)=>{L.st[i*4]=!re||re.test(p[0])?1:0;L.st[i*4+1]=0;L.st[i*4+2]=0});L.dt.needsUpdate=true}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,cam=new T.OrthographicCamera(x0-cx,x1-cx,y1-cy,y0-cy,.1,12);cam.position.set(cx+Math.sin(rot)*4,cy+Math.sin(el)*4,Math.cos(rot)*4);cam.lookAt(cx,cy,0);R.render(sc,cam);out.push([nume,cv.toDataURL('image/png')]);console.log(nume,w,h)};
const tors=[-.30,.93,.30,1.75];
ia('c_tors',{piele:'ghost',digestie:1,altele:'heart|spleen',plamani:1,respiratie:'trachea|larynx'},tors,1000);
ia('c_digest',{piele:'ghost',digestie:1},tors,1000);
ia('c_ficat',{digestie:'liver|gallbladder'},[-.14,1.06,.10,1.235],900);
ia('c_vase',{piele:'ghost',vase:1,plamani:1},[-.36,-.02,.36,1.76],1000);
ia('c_inima',{altele:'heart'},[-.07,1.23,.11,1.39],500);
ia('c_creier',{creier:'brain|cerebellum|brainstem'},[-.11,1.50,.11,1.74],700,1.57);
window.gata=out;
