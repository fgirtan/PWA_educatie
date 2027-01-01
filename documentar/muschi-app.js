import {corpApp} from './corp-app.js';
import {T,V,mat,mesh,cyl} from './lume.js';
const el=V(-.226,1.118,-.02),ax=V(-1,0,.12).normalize(),h0=V(-.265,.835,.05);let g3;
export const mana=b=>h0.clone().sub(el).applyAxisAngle(ax,b).add(el);
export const ctl=corpApp({layers:['muschi','schelet','creier','altele','piele'],
 setup(a,c){const ap=new T.Group(),pr=[];for(let i=0;i<=24;i++){const t=i/24*Math.PI,r=Math.sin(t)*(1+.12*Math.sin(t*.9)),y=-Math.cos(t)*.92+(t>2.6?-(t-2.6)*.55:0)+(t<.35?(.35-t)*.35:0);pr.push(new T.Vector2(r*.9,y))}mesh(new T.LatheGeometry(pr,56),mat('#c81d12',{r:.22,g:.5,s:2.2,coat:1}),0,0,0,ap);mesh(cyl(.05,.08,.6,10),mat('#4a3018',{r:.8}),.05,.85,0,ap).rotation.z=-.25;const fz=mesh(new T.SphereGeometry(.34,20,12),mat('#4d8a2a',{r:.5,coat:.4}),.38,.98,0,ap);fz.scale.set(1,.16,.5);ap.scale.setScalar(.037);
  const g=new T.Group(),cr=mat('#b9c0c6',{r:.25,m:1,g:.3,s:60}),ne=mat('#1d2226',{r:.5,m:.3,g:.5,s:30,bump:.0006});mesh(cyl(.0115,.0115,.17,24),cr,0,0,0,g).rotation.z=Math.PI/2;for(const s of[-1,1]){for(const[r,w,x]of[[.05,.022,.056],[.042,.018,.077]]){const d=mesh(cyl(r,r,w,48),ne,s*x,0,0,g);d.rotation.z=Math.PI/2;const q=mesh(new T.TorusGeometry(r*.72,.0022,10,48),cr,s*(x+w/2),0,0,g);q.rotation.y=Math.PI/2}mesh(cyl(.016,.016,.008,24),cr,s*.09,0,0,g).rotation.z=Math.PI/2}
  g3=[null,ap,g];g3.slice(1).forEach(x=>c.g.add(x));c.U.uEl.value.copy(el);c.U.uEa.value.copy(ax)},
 tick(a,dt,t,e){g3.forEach((g,k)=>{if(!g)return;g.visible=!!e.brat&&e.wt==k;if(g.visible){const b=e.bend||0,p=mana(b);if(k==1)p.add(V(0,0,.028).applyAxisAngle(ax,b));g.position.copy(p);g.rotation.set(-b,0,0)}})}});
