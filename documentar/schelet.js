import {corp} from './anatomie.js';
const S={schelet:1};
corp({layers:['schelet','altele','plamani'],steps:[
 {h:'Scheletul te ține în picioare',p:'Fără oase ai fi moale ca o meduză.',show:S,spin:.5,v:[.45,.04,4.1,0,.9,0]},
 {h:'Craniul e casca ta',p:'E tare și îți apără creierul.',show:S,hi:'skull|mandible|teeth',dim:.5,lb:[['Craniu','','skull',.24,.14],['Mandibulă','singurul os al capului care se mișcă','mandible',.25,-.12,1.9]],spin:.35,v:[.5,.03,.95,0,1.6,0]},
 {h:'Coastele sunt un scut',p:'Apără inima și plămânii.',show:{schelet:1,altele:'heart',plamani:1},lb:[['Inima','','heart',.26,.02,1.6],['Coaste','','ribs_r',-.24,.16]],spin:.25,v:[.25,.05,1.35,0,1.32,0]},
 {h:'Coloana se îndoaie',p:'E făcută din multe oase mici, puse unul peste altul.',show:S,hi:'spine.*',dim:.6,lb:[['Coloana vertebrală','','spine_lumbar',.25,.02]],spin:.3,v:[2.5,.03,1.9,0,1.28,0]},
 {h:'Mâna are 27 de oase',p:'De aceea poate să prindă, să scrie și să gâdile.',show:{schelet:'hand_l|forearm_l'},spin:.6,v:[.5,.06,.72,.265,.86,.05]},
 {h:'Cel mai lung os',p:'Se numește femur și merge de la șold la genunchi.',show:S,hi:'femur.*',dim:.6,lb:[['Femur','','femur_l',.24,.08]],spin:.3,v:[.3,.03,2.2,0,.72,0]},
 {h:'Un om mare are 206 oase',p:'Un bebeluș are mai multe. Unele se lipesc când crește.',show:S,spin:1.1,v:[-.5,.06,4.1,0,.9,0]}]});
