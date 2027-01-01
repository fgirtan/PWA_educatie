// Lectia ca un scurt documentar: pasi, pauza, reluare. Merge si cu telecomanda de prezentare (PageUp/PageDown).
const I={prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',again:'<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4"/>',full:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'};
export const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const params=new URLSearchParams(location.search);
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
const ic=(k,l,c='')=>`<button class="ib ${c}" aria-label="${l}"><svg viewBox="0 0 24 24">${I[k]}</svg></button>`;
export function film({steps,onStep,onPause}){
  const S={i:0,t:0,paused:false,steps};const b=document.body;
  b.append(el('<div class="shade"></div>'));const tell=b.appendChild(el('<div class="tell" aria-live="polite"><h1></h1><p></p></div>')),ex=b.appendChild(el('<div class="extra"></div>')),bar=b.appendChild(el('<div class="bar"></div>'));
  const back=b.appendChild(el('<a class="ib back" href="index.html" aria-label="Înapoi"><svg viewBox="0 0 24 24">'+I.prev+'</svg></a>'));
  const fl=b.appendChild(el(ic('full','Tot ecranul','full')));fl.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{});if(!document.documentElement.requestFullscreen)fl.remove();
  const pv=bar.appendChild(el(ic('prev','Pasul dinainte'))),pa=bar.appendChild(el(ic('pause','Pauză'))),ag=bar.appendChild(el(ic('again','Încă o dată'))),nx=bar.appendChild(el(ic('next','Mai departe','go'))),dots=bar.appendChild(el('<div class="dots"></div>'));
  steps.forEach((s,i)=>{const d=dots.appendChild(el(`<button aria-label="Pasul ${i+1}: ${s.h}"></button>`));d.onclick=()=>go(i)});
  const setP=v=>{S.paused=v;pa.innerHTML=`<svg viewBox="0 0 24 24">${I[v?'play':'pause']}</svg>`;pa.setAttribute('aria-label',v?'Pornește':'Pauză');onPause?.(v)};
  let tm;const go=i=>{i=Math.max(0,Math.min(steps.length-1,i));const first=S.t==0&&i==0&&!S.on;S.on=true;S.i=i;S.t=0;if(S.paused)setP(false);const s=steps[i];clearTimeout(tm);const put=()=>{tell.querySelector('h1').textContent=s.h;tell.querySelector('p').textContent=s.p||'';tell.classList.remove('out')};
    if(first||reduced)put();else{tell.classList.add('out');tm=setTimeout(put,430)}
    ex.replaceChildren();if(s.btn){const q=el(`<button class="big">${s.btn[0]}</button>`);q.onclick=()=>s.btn[1](q);ex.append(q)}
    pv.disabled=!i;nx.disabled=i==steps.length-1;[...dots.children].forEach((d,k)=>{d.className=k==i?'on':k<i?'did':'';d.toggleAttribute('aria-current',k==i)});onStep?.(i,s)};
  pv.onclick=()=>go(S.i-1);nx.onclick=()=>go(S.i+1);ag.onclick=()=>go(S.i);pa.onclick=()=>setP(!S.paused);
  addEventListener('keydown',e=>{const k=e.key;if(['ArrowRight','PageDown'].includes(k))go(S.i+1);else if(['ArrowLeft','PageUp'].includes(k))go(S.i-1);else if(k==' '&&e.target==document.body){e.preventDefault();setP(!S.paused)}else if(k=='r')go(S.i)});
  S.go=go;S.pause=setP;S.start=()=>{document.getElementById('load').classList.add('ok');go(+(params.get('s')||0))};return S}
// eticheta cu linie spre un punct din scena
const svg=()=>document.querySelector('.lines')||document.body.insertBefore(el('<div><svg class="lines"></svg></div>').firstChild,document.querySelector('.shade'));
export function label(t,sm=''){const s=svg(),n='http://www.w3.org/2000/svg',l=s.appendChild(document.createElementNS(n,'line')),c=s.appendChild(document.createElementNS(n,'circle')),d=document.body.insertBefore(el(`<div class="lb hid">${t}${sm?`<small>${sm}</small>`:''}</div>`),document.querySelector('.shade'));c.setAttribute('r',7);l.style.opacity=c.style.opacity=0;let w=0,h=0;
  return{text(a,b){d.innerHTML=a+(b?`<small>${b}</small>`:'');w=0},set(on,x,y,lx,ly){d.classList.toggle('hid',!on);l.style.opacity=c.style.opacity=on?1:0;if(!on)return;if(!w||this.iw!=innerWidth){w=d.offsetWidth;h=d.offsetHeight;this.iw=innerWidth}lx=Math.max(w/2+10,Math.min(innerWidth-w/2-10,lx));ly=Math.max(h/2+8,ly);d.style.transform=`translate(${lx-w/2}px,${ly-h/2}px)`;const ax=x-lx,ay=y-ly,k=Math.min(1,Math.min(Math.abs((w/2+10)/(ax||.01)),Math.abs((h/2+6)/(ay||.01))));l.setAttribute('x1',lx+ax*k);l.setAttribute('y1',ly+ay*k);l.setAttribute('x2',x);l.setAttribute('y2',y);c.setAttribute('cx',x);c.setAttribute('cy',y)}}}
