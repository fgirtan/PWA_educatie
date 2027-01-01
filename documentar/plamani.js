import {corp,curent} from './anatomie.js';
let aer,ox,br=0;const B=[[0,1.58,.125],[0,1.578,.06],[0,1.545,.012],[0,1.50,-.004],[0,1.45,-.006],[0,1.40,-.010],[.002,1.366,-.016]];
const X=[[[.03,1.345,-.018],[.055,1.325,-.018],[.075,1.29,.0],[.085,1.25,.01]],[[.03,1.345,-.018],[.06,1.35,-.01],[.07,1.385,.0]],[[-.025,1.34,-.018],[-.05,1.325,-.018],[-.07,1.29,.0],[-.08,1.25,.01]],[[-.025,1.34,-.018],[-.055,1.35,-.01],[-.065,1.385,.0]]];
corp({layers:['plamani','respiratie','schelet','altele','vase','piele'],bg:['#274049','#12202a','#04080c'],setup(a){aer=curent(a,X.map(x=>[...B,...x]),{n:110,r:.006,size:.014,col:'#8fe0ff',speed:.3})},
 tick(a,dt,t,i){const w=Math.sin(t*1.25-1.57)*.5+.5;a.U.uBr.value=w*(i==3?1.35:1);aer.on=i==1||i==2||i==0;aer.dir=Math.cos(t*1.25-1.57)>0?1:-1;aer.tick(dt)},steps:[
 {h:'Respiră odată cu el',p:'Inspiră… și expiră. Plămânii cresc și se micșorează.',show:{plamani:1,respiratie:'trachea|larynx|diaphragm',piele:'ghost'},spin:.2,v:[.15,.03,1.75,0,1.36,0]},
 {h:'Aerul intră pe nas',p:'Coboară printr-un tub numit trahee până la plămâni.',show:{plamani:1,respiratie:'trachea|larynx|lung.*',piele:'ghost',schelet:'skull|mandible|teeth|spine_cervical'},lb:[['Trahee','',[0,1.42,.0],.25,.06]],v:[.75,.05,1.45,0,1.43,0]},
 {h:'Ca un copac cu crengi',p:'Tuburile se împart în altele tot mai mici.',show:{plamani:'ghost',respiratie:'trachea|larynx|lung.*'},lb:[['Bronhii','',[.045,1.335,-.01],.26,.12]],spin:.5,v:[.2,.05,1.05,0,1.33,0]},
 {h:'Diafragma e pompa',p:'E un mușchi. Coboară și aerul intră. Urcă și aerul iese.',show:{plamani:1,respiratie:'trachea|larynx|diaphragm'},hi:'diaphragm',lb:[['Diafragmă','',[.06,1.235,.07],.24,-.10]],spin:.2,v:[.3,-.02,1.35,0,1.28,0]},
 {h:'Oxigenul pleacă în sânge',p:'Inima îl trimite apoi în tot corpul.',show:{plamani:'plaman_r',respiratie:'trachea|larynx|lung.*',altele:'heart',vase:1,piele:'ghost'},lb:[['Inima','','heart',.26,-.04]],spin:.3,v:[.2,.04,1.9,0,1.3,0]}]});
