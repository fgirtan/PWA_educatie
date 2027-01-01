import {scena} from './scena.js';
scena([
 {h:'Un vulcan se trezește',p:'Din vârf ies aburi și cenușă.',src:'u/trezire.mp4',cam:[[.5,.5,1],[.56,.46,.86]],m:[[.6,.5,1]],rate:.6,dur:6},
 {h:'Sub el e piatră topită',p:'Se numește magmă. E de vreo zece ori mai fierbinte decât apa care fierbe.',src:'u/sectiune.mp4',cam:[[.5,.5,1],[.56,.54,.88]],m:[[.66,.5,1]],lb:[['Magmă','',.68,.80,.86,.64,1],['Horn','drumul spre vârf',.666,.45,.80,.36,2.2]],rate:.35,dur:6},
 {h:'Gazele o împing în sus',p:'Ca bulele dintr-o sticlă de suc scuturată.',src:'u/sectiune.mp4',cam:[[.56,.5,.88],[.5,.5,1]],m:[[.66,.5,1]],dur:7},
 {h:'Erupe!',p:'Aruncă în aer bucăți de piatră topită, cenușă și gaze.',src:'u/eruptie.mp4',cam:[[.5,.5,1],[.56,.42,.82]],m:[[.52,.45,1]],dur:7},
 {h:'Afară se numește lavă',p:'Curge la vale ca mierea și se întărește când se răcește.',src:'u/lava.mp4',cam:[[.5,.5,1],[.55,.55,.9]],m:[[.6,.5,1]],rate:.7,lb:[['Coajă întărită','',.60,.36,.66,.12,1.2],['Lavă','',.72,.66,.88,.80,2]],dur:6},
 {h:'Așa crește muntele',p:'Fiecare erupție adaugă un strat nou de lavă și cenușă.',src:'u/sectiune.mp4',cam:[[.66,.28,.56],[.6,.36,.72]],m:[[.66,.35,.7]],lb:[['Straturi vechi','',.745,.255,.84,.13,1]],rate:.6,dur:6,btn:['Pornește tu vulcanul',()=>location.href='erupe.html']}]);
