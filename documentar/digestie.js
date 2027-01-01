import {corp,curent} from './anatomie.js';
const sm=[];for(let r=0;r<6;r++)for(let k=0;k<4;k++){const x=-.065+.15*(r%2?k:3-k)/3;sm.push([x,1.10-r*.033-.01*Math.sin(k*2),.055+.012*Math.cos(k*3+r)])}
const P=[[0,1.535,.10],[0,1.54,.05],[0,1.515,.012],[0,1.47,-.006],[.001,1.42,-.012],[.002,1.35,-.022],[.008,1.27,-.018],[.018,1.215,.0],[.055,1.205,.02],[.08,1.17,.045],[.05,1.145,.065],[.01,1.155,.06],[-.02,1.16,.045],[-.035,1.13,.035],...sm,[-.085,.94,.04],[-.103,1.0,.03],[-.103,1.08,.03],[-.05,1.10,.07],[.03,1.10,.075],[.09,1.12,.03],[.10,1.03,.0],[.09,.95,.02],[.03,.92,.0],[.0,.87,-.05]];
const F=[];for(let i=0;i<P.length;i++)F.push(P[i]);let c,ln;const at=i=>{let s=0;for(let k=1;k<=i;k++)s+=Math.hypot(...[0,1,2].map(q=>P[k][q]-P[k-1][q]));return s};const tot=at(P.length-1),f=i=>at(i)/tot;
const D={digestie:1,piele:'ghost'};
corp({layers:['digestie','piele','schelet'],bg:['#4a3528','#21160f','#080504'],setup(a){c=curent(a,[P],{n:46,r:.009,size:.03,col:'#ffb54a',speed:.14})},
 tick(a,dt,t,i){const R=[[0,1,.05],[0,f(7),.3],[f(7),f(12),.22],[0,0,0],[f(12),f(12+sm.length),.12],[f(13+sm.length),1,.16]][i];c.on=i!=3;c.p0=R[0];c.p1=R[1]||.01;c.speed=R[2];a.U.uSw.value=i==1?1.47-(t*.14%.34):-1;c.tick(dt)},steps:[
 {h:'Drumul mâncării',p:'Din gură până la ieșire face cam o zi, uneori mai mult.',show:D,spin:.25,v:[.2,.03,1.95,0,1.25,0]},
 {h:'Mesteci și înghiți',p:'Mâncarea alunecă pe esofag. Mușchii lui o împing în jos.',show:{digestie:'tongue|pharynx|esophagus|stomach|salivary_glands',schelet:'skull|mandible|teeth|spine_cervical',piele:'ghost'},hi:'esophagus',lb:[['Esofag','',[.002,1.36,-.01],.25,.05]],v:[.75,.05,1.35,0,1.41,0]},
 {h:'Stomacul o face terci',p:'O frământă câteva ore, cu sucuri puternice.',show:D,hi:'stomach',dim:.5,lb:[['Stomac','',[.075,1.18,.06],.25,.12]],spin:.2,v:[.25,.04,.95,.01,1.18,0]},
 {h:'Ficatul și pancreasul ajută',p:'Trimit sucuri care desfac mâncarea în bucățele minuscule.',show:D,hi:'liver|gallbladder|pancreas',dim:.55,lb:[['Ficat','',[-.06,1.2,.07],-.17,.20]],spin:.25,v:[-.1,.04,.95,.01,1.18,0]},
 {h:'Intestinul subțire ia ce e bun',p:'E lung de vreo 6 metri, strâns ghem în burtica ta!',show:D,hi:'small_intestine',dim:.5,lb:[['Intestin subțire','',[.06,1.02,.07],.25,.05]],spin:.2,v:[.15,.04,1.0,0,1.03,0]},
 {h:'Intestinul gros ia apa',p:'Ce rămâne iese afară, la toaletă.',show:D,hi:'colon',dim:.5,lb:[['Intestin gros','',[.105,1.05,.03],.24,.12]],spin:.2,v:[.1,.04,1.05,0,1.02,0]}]});
