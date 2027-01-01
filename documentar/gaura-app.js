// Gaura neagra pentru modulul din aplicatie: aceeasi lumina curbata, potrivita exact peste desenul vechi (raza orizontului = hr pixeli).
import {lume,T} from './lume.js';
import {quad} from './gaura-sh.js';
let S={x:0,y:0,hr:60,tilt:.3,flash:0},M,sc2,oc2;const D=26;export const ctl={stare(s){S=s}};
lume({env:null,key:null,shadow:0,tm:T.NoToneMapping,steps:[{v:[0,0,5,0,0,0]}],
 setup(){const f=quad.fragmentShader.replace('(QUAL)','150').replace('OUT=13.','OUT=8.6').replace(/smoothstep\(6\.5?,OUT/g,'smoothstep(4.6,OUT')
   .replace('uniform sampler2D uGas;','uniform sampler2D uGas;uniform float uFl;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}')
   .replace('gl_FragColor=vec4(col,1.);','col*=1.+uFl*.8;col=pow(aces(col*1.08),vec3(1./2.2));col+=(h1(vec3(gl_FragCoord.xy,uT))-.5)*.014;gl_FragColor=vec4(col,1.);');
  M=new T.ShaderMaterial({...quad,uniforms:{...T.UniformsUtils.clone({...quad.uniforms,uGas:{value:null}}),uGas:quad.uniforms.uGas,uFl:{value:0}},fragmentShader:f,depthTest:false});sc2=new T.Scene();oc2=new T.OrthographicCamera(-1,1,1,-1,0,1);const q=new T.Mesh(new T.PlaneGeometry(2,2),M);q.frustumCulled=false;sc2.add(q)},
 tick(a,dt){a.sc2=sc2;const u=M.uniforms;u.uT.value+=dt;u.uFl.value=S.flash},
 randare(a,R){const g=a.gz,u=M.uniforms,w=g.w,ap=g.ap,v=R.getDrawingBufferSize(new T.Vector2()),H=ap.H;u.uRes.value.copy(v);const e=Math.asin(Math.min(.999,Math.max(.03,S.tilt))),c=Math.cos(e),s=Math.sin(e);
  u.uCam.value.set(0,s*D,c*D);u.uM.value.set(1,0,0, 0,c,s, 0,-s,c);u.uF.value=S.hr*w.z*2*D/H;u.uBend.value=1;u.uDisc.value=1;u.uOff.value.set((S.x*w.z+w.ox-ap.W/2)/(H/2),-(S.y*w.z+w.oy-H/2)/(H/2));R.render(sc2,oc2)}});
