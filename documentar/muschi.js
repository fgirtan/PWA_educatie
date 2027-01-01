import {corp,T} from './anatomie.js';
let on=0,b=0;const A={muschi:1,schelet:1,creier:'eye.*'},OS='.*_r|neck.*|abdominal.*';
const tog=q=>{on=on?0:1;q.textContent=on?'Întinde brațul':'Îndoaie brațul'};
corp({layers:['muschi','schelet','creier'],setup(a){a.U.uEl.value.set(-.226,1.118,-.02);a.U.uEa.value.set(-1,0,.12).normalize()},
 tick(a,dt,t,i){const g=i==1?(on?1:0):i==2?.5+.5*Math.sin(t*1.5-1.2):0;b+=(g-b)*Math.min(1,dt*3);a.U.uBend.value=b*1.95},steps:[
 {h:'Mușchii te pun în mișcare',p:'Ai peste 600! Râzi, sari și clipești cu ei.',show:A,spin:.5,v:[.45,.04,4.1,0,.9,0]},
 {h:'Bicepsul se scurtează',p:'Așa trage brațul în sus. Pune mâna pe brațul tău și simte cum se umflă!',btn:['Îndoaie brațul',tog],on(){on=0},show:A,hi:'upper_arm_muscles_r',dim:.45,lb:[['Biceps','',[-.195,1.27,.01],.20,.17]],v:[-.95,.05,1.55,-.16,1.2,.06]},
 {h:'Mușchii știu doar să tragă',p:'Unul îndoaie brațul, altul din spate îl întinde la loc.',show:A,hi:'upper_arm_muscles_r',dim:.45,lb:[['În față: biceps','',[-.195,1.27,.0],.22,.16],['În spate: triceps','',[-.19,1.25,-.07],-.20,.12,1.9]],v:[-1.55,.05,1.6,-.16,1.2,.04]},
 {h:'Mușchii sunt prinși de oase',p:'Când mușchiul trage, osul se mișcă.',show:{muschi:OS,schelet:1,creier:'eye.*'},spin:.4,v:[.1,.04,2.3,0,1.2,0]},
 {h:'Cel mai mare e la șezut',p:'Te ajută să te ridici, să urci și să sari.',show:A,hi:'gluteal.*',dim:.45,lb:[['Fesierul mare','',[.08,.94,-.10],.26,.14]],spin:.2,v:[2.7,.04,2.0,0,.95,0]},
 {h:'Picioarele te duc la fugă',p:'Gamba te împinge de la pământ la fiecare pas.',show:A,hi:'quadriceps.*|calf.*',dim:.45,lb:[['Coapsă','','quadriceps_l',.25,.12],['Gambă','','calf_l',.25,.02,1.8]],spin:.4,v:[.9,.04,2.5,0,.58,0]}]});
