import {scena} from './scena.js';
const R='d/rex.webp';
scena([
 {h:'Tyrannosaurus rex',p:'Regele dinozaurilor. A trăit acum 66 de milioane de ani.',src:'d/mers.mp4',cam:[[.5,.5,1],[.47,.46,.94]],m:[[.3,.45,1],[.42,.45,1]],dur:6},
 {h:'Pășea greu',p:'Cântărea vreo 8 tone, mai mult decât un elefant.',src:'d/pas.mp4',cam:[[.5,.5,1],[.5,.52,.96]],m:[[.6,.5,1]],rate:.75,dur:4},
 {h:'Coada îl ținea în echilibru',p:'Cap greu în față, coadă grea în spate. Ca un balansoar!',src:R,cam:[[.5,.45,.9],[.5,.5,1]],m:[[.25,.4,1],[.72,.4,1]],lb:[['Cap greu','',.10,.25,.20,.07],['Coadă grea','',.72,.285,.70,.12]],dur:6},
 {h:'Dinți cât o banană',p:'Când unul cădea, creștea altul în loc.',src:'d/cap.mp4',cam:[[.5,.5,1],[.38,.47,.86]],m:[[.34,.5,1]],dur:6},
 {h:'Brațe mici, cu două degete',p:'Erau scurte, dar puternice. Nu știm sigur la ce le folosea.',src:R,cam:[[.5,.5,1],[.235,.55,.44]],m:[[.36,.5,1],[.3,.5,.34]],lb:[['Două degete','',.296,.545,.36,.40,3.2]],dur:5},
 {h:'Lung cât un autobuz',p:'Din vârful botului până la coadă avea 12 metri.',src:R,cam:[[.45,.45,.92],[.5,.5,1]],m:[[.2,.4,1],[.6,.4,1]],lb:[['12 metri','',.985,.325,.86,.19]],dur:6},
 {h:'Așa mergea',p:'Forma o știm din oase. Culorile doar le bănuim.',src:'d/mers.mp4',cam:[[.42,.42,.8],[.5,.5,1]],m:[[.55,.45,1],[.3,.45,1]],rate:.8,dur:7}]);
