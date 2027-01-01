import {corp} from './anatomie.js';
const V=[.35,.04,4.1,0,.9,0];
corp({layers:['piele','muschi','schelet','altele','plamani','digestie','respiratie','vase','creier'],steps:[
 {h:'Ce se ascunde sub piele?',p:'Hai să privim înăuntru, strat cu strat.',show:{piele:'ghost',schelet:'ghost'},spin:.4,v:V},
 {h:'Mai întâi, mușchii',p:'Ei trag de oase și te mișcă.',show:{muschi:1,schelet:1,creier:'eye.*'},spin:.5,v:V},
 {h:'Apoi, scheletul',p:'Te ține drept și îți apără organele.',show:{schelet:1},spin:.5,v:[-.3,.04,4.1,0,.9,0]},
 {h:'Înăuntru lucrează organele',p:'Inima pompează, plămânii respiră, stomacul macină.',show:{altele:1,plamani:1,digestie:1,respiratie:'trachea|larynx|diaphragm',piele:'ghost'},lb:[['Plămâni','',[-.08,1.33,.06],-.2,.14],['Inima','',[.04,1.3,.07],.25,.12,1.8],['Ficat','',[-.07,1.19,.07],-.22,-.02,2.4],['Stomac','',[.075,1.17,.06],.25,.0,3]],spin:.15,v:[.1,.03,1.9,0,1.2,0]},
 {h:'Sângele ajunge peste tot',p:'Curge prin tuburi care se ramifică până devin mai subțiri decât firul tău de păr.',show:{vase:1,altele:'heart',piele:'ghost'},spin:.5,v:V},
 {h:'Iar creierul le conduce',p:'Toate lucrează împreună, chiar acum, în tine!',show:{creier:1,vase:1,altele:1,plamani:1,digestie:1,respiratie:'trachea|larynx|diaphragm',schelet:'ghost',piele:'ghost'},hi:'brain|cerebellum|brainstem',spin:.5,v:[.35,.05,2.7,0,1.28,0]}]});
