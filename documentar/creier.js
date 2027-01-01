import {corp,curent} from './anatomie.js';
let m;const S=[[0,1.655,0],[0,1.60,-.02],[0,1.55,-.042],[0,1.46,-.055],[0,1.30,-.088],[0,1.12,-.07],[0,1.02,-.055]];
const C=[[...S,[-.06,.95,-.06],[-.085,.75,-.04],[-.09,.50,-.05],[-.10,.25,-.04],[-.105,.08,-.03],[-.12,.03,.08]],[...S,[.06,.95,-.06],[.085,.75,-.04],[.09,.50,-.05],[.10,.25,-.04],[.105,.08,-.03],[.12,.03,.08]],[...S.slice(0,4),[-.10,1.40,-.04],[-.19,1.28,-.03],[-.225,1.12,-.02],[-.25,.98,.02],[-.28,.80,.07]],[...S.slice(0,4),[.10,1.40,-.04],[.19,1.28,-.03],[.225,1.12,-.02],[.25,.98,.02],[.28,.80,.07]]];
const B='brain|cerebellum|brainstem|spinal_cord';
corp({layers:['creier','piele','schelet'],bg:['#2c3350','#151a2e','#05060d'],setup(a){m=curent(a,C,{n:120,r:.003,size:.02,col:'#8fc4ff',speed:.34})},tick(a,dt,t,i){m.on=i==5;m.tick(dt)},steps:[
 {h:'Creierul conduce tot corpul',p:'Cu el gândești, visezi, vezi și îți amintești.',show:{creier:B,piele:'ghost'},spin:.5,v:[.9,.08,1.15,0,1.6,0]},
 {h:'E plin de cute',p:'Așa încape mult creier într-un cap mic. E cam cât doi pumni.',show:{creier:B},spin:.6,v:[1.1,.12,.56,0,1.64,0]},
 {h:'Are două jumătăți',p:'Jumătatea stângă mișcă mâna dreaptă, iar cea dreaptă mâna stângă.',show:{creier:B},spin:.15,lb:[['Stânga','',[.035,1.70,.0],.20,.12],['Dreapta','',[-.035,1.70,.0],-.2,.12]],v:[0,.95,.6,0,1.645,0]},
 {h:'Cerebelul ține echilibrul',p:'Cu el mergi pe bicicletă fără să cazi.',show:{creier:B},hi:'cerebellum',dim:.45,lb:[['Cerebel','','cerebellum',.20,-.13]],spin:.2,v:[2.2,-.05,.6,0,1.63,0]},
 {h:'O parte nu doarme niciodată',p:'Trunchiul cerebral te face să respiri chiar și când dormi.',show:{creier:B},hi:'brainstem|spinal_cord',dim:.5,lb:[['Trunchi cerebral','',[0,1.57,-.02],.20,-.12]],spin:.2,v:[1.35,-.25,.6,0,1.62,0]},
 {h:'Trimite mesaje în tot corpul',p:'Merg prin nervi și ajung la degetele de la picioare cât ai clipi.',show:{creier:B,schelet:'ghost',piele:'ghost'},spin:.4,v:[.4,.04,4.1,0,.9,0]}]});
