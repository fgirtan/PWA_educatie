// Scena din filme si fotografii mari: taieturi line, apropieri lente, etichete lipite de imagine.
import {film,label,reduced,params as q} from './film.js';
const css=document.createElement('style');css.textContent='.ly{position:absolute;inset:0;opacity:0;transition:opacity .9s;overflow:hidden}.ly.on{opacity:1}.ly>*{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}';document.head.append(css);
/* pas: {h,p,src, cam:[[x,y,w],[x,y,w]] (centru si latime, 0..1 din imagine: de la -> la), dur, lb:[[text,sub,x,y,lx,ly]], m:[mobil cam]} */
export function scena(steps,{AR=16/9}={}){const st=document.querySelector('#stage'),L={};
 const get=async s=>{if(L[s])return L[s];const v=/mp4$/.test(s),d=document.createElement('div'),e=document.createElement(v?'video':'img');d.className='ly';d.append(e);st.append(d);const o=L[s]={d,e,v};
  if(v){e.muted=true;e.playsInline=true;e.preload='auto';const b=await fetch(s).then(r=>r.blob());e.src=URL.createObjectURL(b);await new Promise(r=>{e.onloadeddata=r;e.onerror=r})}else{e.src=s;await e.decode().catch(()=>{})}return o};
 let cur=null;const labs=steps.map(s=>(s.lb||[]).map(l=>[label(l[0],l[1]),l]));
 const S=film({steps,onPause:p=>{if(cur?.v)p?cur.e.pause():cur.e.play().catch(()=>{})},onStep:async(i,s)=>{const o=await get(s.src);if(S.i!=i)return;if(o.v){o.e.currentTime=0;o.e.playbackRate=s.rate||1;if(!S.paused)o.e.play().catch(()=>{})}cur=o;for(const k in L)L[k].d.classList.toggle('on',L[k]==o)}});
 let last=0;const ease=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
 const place=(c)=>{const W=innerWidth,H=innerHeight,po=W<H;/* latime vazuta ca fractie; pe telefon imaginea umple inaltimea de sus */
  let w=W/c[2];if(w/AR<H)w=Math.max(w,po?H*.68*AR:H*AR);const h=w/AR,cy=po?H*.36:H/2;let x=W/2-c[0]*w,y=cy-c[1]*h;x=Math.min(0,Math.max(W-w,x));y=po?Math.min(0,Math.max(Math.min(0,H*.68-h),y)):Math.min(0,Math.max(H-h,y));return[x,y,w,h]};
 function fr(ms){const dt=q.has('t')?.2:Math.min(.05,(ms-last)/1000);last=ms;const s=steps[S.i];if(!S.paused)S.t+=dt;const po=innerWidth<innerHeight,C=po&&s.m||s.cam||[[.5,.5,1],[.5,.5,1]],k=reduced?1:ease(Math.min(1,S.t/(s.dur||7))),c=C[0].map((a,i)=>a+((C[1]||C[0])[i]-a)*k),p=place(c);
  if(cur&&cur==L[s.src]){cur.e.style.width=p[2]+'px';cur.e.style.height=p[3]+'px';cur.e.style.transform=`translate(${p[0]}px,${p[1]}px)`}
  labs.forEach((a,i)=>a.forEach(([l,d])=>{const on=i==S.i&&S.t>(d[6]??1.6);if(!on)return l.set(0);const lx=po&&d[7]?d[7]:[d[4],d[5]];l.set(1,p[0]+d[2]*p[2],p[1]+d[3]*p[3],p[0]+lx[0]*p[2],p[1]+lx[1]*p[3])}));
  window.__n=(window.__n||0)+1;requestAnimationFrame(fr)}
 get(steps[+(q.get('s')||0)].src).then(()=>{S.start();requestAnimationFrame(fr);steps.reduce((p,s)=>p.then(()=>get(s.src)),Promise.resolve())});return S}
