/* Modul: Bicicleta — pedalele, lanțul, vitezele */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const FRONT = [34, 50], REAR = [32, 26, 21, 17, 13];
  /* geometria bicicletei (unități de desen; solul la y = 0, mersul spre dreapta) */
  const R = 100, HR = [-178, -100], HF = [168, -100], BB = [-14, -88], CRANK = 50, TR = 0.95;
  const SC = [-54, -188], SAD = [-60, -208], HT = [114, -222], HB = [126, -180], BAR = [128, -264];
  const FRAME = '#e8553c', STEEL = '#e9e2cf', INK = '#2f2140';

  /* țeavă: bandă de hârtie colorată, cu contur de cerneală și o dungă deschisă */
  function pipe(ctx, x0, y0, x1, y1, w, col) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; }
    const ln = (c, lw, o) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0 + nx * o, y0 + ny * o); ctx.lineTo(x1 + nx * o, y1 + ny * o); ctx.stroke(); };
    ctx.lineCap = 'round'; ln(INK, w + 5, 0); ln(col, w, 0);
    ctx.lineCap = 'butt'; if (w > 6) { ln(A.shade(col, -0.2), w * 0.3, -w * 0.33); ln(A.shade(col, 0.35), w * 0.2, w * 0.24); } ctx.lineCap = 'round';
  }
  /* roată: cauciuc cu flanc crem, jantă galbenă, spițe și o floare care se învârte odată cu ea */
  function drawWheel(ctx, cx, cy, ang, blur) {
    const ring = (r, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); };
    ring(R - 8, 17, INK); ring(R - 11, 6, '#fff3d6');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.strokeStyle = '#6b5a78'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - 0.75 * blur; ctx.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; ctx.moveTo(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)); ctx.lineTo(Math.cos(a + 0.05) * (R - 1), Math.sin(a + 0.05) * (R - 1)); } ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();
    ring(R - 20, 9, INK); ring(R - 20, 5, '#ffc23d');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.strokeStyle = INK; ctx.globalAlpha = 0.85 - 0.6 * blur; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = a + (i % 2 ? 0.5 : -0.5); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); ctx.lineTo(Math.cos(b) * (R - 24), Math.sin(b) * (R - 24)); }
    ctx.stroke();
    /* floarea prinsă de spițe: se vede cum se învârte roata */
    ctx.globalAlpha = 1 - 0.5 * blur; ctx.fillStyle = '#3f9a94'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.arc(52 + Math.cos(a) * 7.4, Math.sin(a) * 7.4, 5, 0, TAU); ctx.stroke(); ctx.fill(); }
    ctx.beginPath(); ctx.arc(52, 0, 5, 0, TAU); ctx.fillStyle = '#ffc23d'; ctx.fill(); ctx.stroke();
    ctx.restore();
    if (blur > 0.02) { ctx.fillStyle = 'rgba(255,243,214,' + 0.22 * blur + ')'; ctx.beginPath(); ctx.arc(cx, cy, R - 24, 0, TAU); ctx.fill(); }
    A.cut(ctx, (c) => c.arc(cx, cy, 9, 0, TAU), '#e8553c', { box: [cx - 9, cy - 9, cx + 8, cy + 9], line: INK, lw: 2.4 });
  }
  /* conturul unei roți dințate cu n dinți */
  function teeth(ctx, cx, cy, n, r, a) {
    const p = TAU / n, ro = r + 2.7, rt = r - 2.2; ctx.beginPath();
    for (let k = 0; k < n; k++) { const c = a + k * p; ctx.lineTo(cx + Math.cos(c - p * 0.34) * rt, cy + Math.sin(c - p * 0.34) * rt); ctx.lineTo(cx + Math.cos(c - p * 0.13) * ro, cy + Math.sin(c - p * 0.13) * ro); ctx.lineTo(cx + Math.cos(c + p * 0.13) * ro, cy + Math.sin(c + p * 0.13) * ro); ctx.lineTo(cx + Math.cos(c + p * 0.34) * rt, cy + Math.sin(c + p * 0.34) * rt); }
    ctx.closePath();
  }
  function sprocket(ctx, n, a, on) {
    const r = n * TR, col = on ? '#ffc23d' : '#d9cfe0';
    teeth(ctx, HR[0], HR[1], n, r, a);
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = on ? 2 : 1.4; ctx.stroke();
  }
  function chainring(ctx, n, a, on) {
    const r = n * TR, col = on ? '#f08a2e' : '#d9cfe0', x = BB[0], y = BB[1];
    ctx.save();
    teeth(ctx, x, y, n, r, a); ctx.moveTo(x + r - 8.5, y); ctx.arc(x, y, r - 8.5, 0, TAU, true);
    ctx.fillStyle = col; ctx.fill('evenodd'); ctx.strokeStyle = INK; ctx.lineWidth = on ? 2 : 1.4; ctx.stroke();
    /* brațele „păianjenului” care țin foaia */
    ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 5; i++) { const q = a + 0.63 + i * TAU / 5; ctx.moveTo(x + Math.cos(q) * 6, y + Math.sin(q) * 6); ctx.lineTo(x + Math.cos(q) * (r - 6), y + Math.sin(q) * (r - 6)); }
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.4; ctx.stroke(); ctx.restore();
  }
  /* lanțul: sus întins între pinion și foaie, jos trece prin schimbător (două rotițe) */
  function chainGeom(fr, rr) {
    const dx = BB[0] - HR[0], dy = BB[1] - HR[1], D = Math.hypot(dx, dy), ph = Math.atan2(dy, dx), nu = ph - Math.acos(clamp((rr - fr) / D, -1, 1));
    const j1 = [HR[0] + rr * 0.3 + 9, HR[1] + rr + 13], j2 = [HR[0] + rr * 0.3 - 3, HR[1] + rr + 37];
    return { nu: nu, j1: j1, j2: j2 };
  }
  function chain(ctx, fr, rr, travel) {
    const G = chainGeom(fr, rr), nu = G.nu, j1 = G.j1, j2 = G.j2, aS = 0.9;
    const path = () => {
      ctx.beginPath(); ctx.arc(HR[0], HR[1], rr, aS, nu + TAU);
      ctx.arc(BB[0], BB[1], fr, nu, PI * 0.56);
      ctx.lineTo(j2[0] + 1, j2[1] + 6.5); ctx.arc(j2[0], j2[1], 6.5, PI * 0.5, PI * 1.15);
      ctx.arc(j1[0], j1[1], 6.5, PI * 0.15, -PI * 0.45, true); ctx.closePath();
    };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    path(); ctx.strokeStyle = INK; ctx.lineWidth = 6.4; ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.lineDashOffset = travel % 6; path(); ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    return G;
  }
  function derailleur(ctx, G, a) {
    const j1 = G.j1, j2 = G.j2;
    pipe(ctx, HR[0] + 4, HR[1] + 6, j1[0], j1[1], 4, '#3f9a94');
    pipe(ctx, j1[0], j1[1], j2[0], j2[1], 5, '#3f9a94');
    for (const j of [j1, j2]) { teeth(ctx, j[0], j[1], 9, 5.2, a * 3); ctx.fillStyle = '#ffc23d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fillStyle = '#d5dae2'; ctx.beginPath(); ctx.arc(j[0], j[1], 1.8, 0, TAU); ctx.fill(); }
  }
  function pedal(ctx, p, far) {
    const c = far ? '#2c6c68' : '#3f9a94';
    A.roundRectPath(ctx, p[0] - 17, p[1] - 4.5, 34, 9, 3); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = far ? '#a8863a' : '#ffc23d'; ctx.fillRect(p[0] - 14, p[1] - 2, 5, 4); ctx.fillRect(p[0] + 9, p[1] - 2, 5, 4);
    ctx.fillStyle = '#c3c9d3'; ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, TAU); ctx.fill();
  }
  function crankArm(ctx, p, far) {
    pipe(ctx, BB[0], BB[1], p[0], p[1], 9, far ? '#a89a8c' : '#e9e2cf');
  }
  /* cadrul, furca, șaua, ghidonul */
  function frame(ctx) {
    pipe(ctx, HR[0], HR[1], SC[0], SC[1], 7, FRAME);                    // furca din spate (sus)
    pipe(ctx, HR[0], HR[1], BB[0], BB[1], 8, FRAME);                    // furca din spate (jos)
    pipe(ctx, BB[0], BB[1], SC[0] - 2, SC[1] - 6, 11, FRAME);           // țeava șeii
    pipe(ctx, SC[0], SC[1] + 6, HT[0], HT[1] + 8, 10.5, FRAME);         // țeava de sus
    pipe(ctx, BB[0], BB[1], HB[0] - 2, HB[1] - 4, 12.5, FRAME);         // țeava de jos
    /* furca din față, ușor curbată */
    ctx.save(); ctx.lineCap = 'round'; const fk = () => { ctx.beginPath(); ctx.moveTo(HB[0], HB[1]); ctx.quadraticCurveTo(HB[0] + 20, HB[1] + 62, HF[0], HF[1]); };
    fk(); ctx.strokeStyle = INK; ctx.lineWidth = 13; ctx.stroke(); fk(); ctx.strokeStyle = '#ffc23d'; ctx.lineWidth = 8; ctx.stroke();
    ctx.translate(-1.6, -1); fk(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    pipe(ctx, HT[0] - 1, HT[1] - 4, HB[0], HB[1], 14, FRAME);           // țeava de direcție
    A.cut(ctx, (c) => c.arc(BB[0], BB[1], 9.5, 0, TAU), '#ffc23d', { box: [BB[0] - 9, BB[1] - 9, BB[0] + 8, BB[1] + 9], line: INK, lw: 2.4 });
    /* tija și șaua */
    pipe(ctx, SC[0] - 2, SC[1] - 6, SAD[0] + 3, SAD[1] + 7, 6, STEEL);
    ctx.beginPath(); ctx.moveTo(SAD[0] - 36, SAD[1] + 1); ctx.bezierCurveTo(SAD[0] - 36, SAD[1] - 9, SAD[0] - 6, SAD[1] - 4, SAD[0] + 10, SAD[1] - 2); ctx.quadraticCurveTo(SAD[0] + 36, SAD[1] - 1, SAD[0] + 38, SAD[1] + 4); ctx.quadraticCurveTo(SAD[0] + 14, SAD[1] + 9, SAD[0] - 8, SAD[1] + 10); ctx.quadraticCurveTo(SAD[0] - 34, SAD[1] + 12, SAD[0] - 36, SAD[1] + 1); ctx.closePath();
    ctx.fillStyle = '#9a5a34'; ctx.fill(); A.grainFill(ctx, SAD[0], SAD[1] - 9, SAD[0] + 8, SAD[1] + 12, { dark: 0.45, light: 0.35 }); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(SAD[0] - 30, SAD[1] + 4); ctx.quadraticCurveTo(SAD[0] - 4, SAD[1] + 2, SAD[0] + 28, SAD[1] + 2); ctx.stroke(); ctx.setLineDash([]);
    /* stegulețul din spate, ca să fie văzut de la distanță */
    { const fx = HR[0] + 2, fy = HR[1] - 168; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(HR[0], HR[1] - 8); ctx.quadraticCurveTo(HR[0] - 10, HR[1] - 90, fx, fy); ctx.stroke(); A.cut(ctx, [[fx, fy - 2], [fx - 44, fy + 9], [fx - 2, fy + 24]], '#ffc23d', { t: 0, line: INK, lw: 2.2 }); ctx.fillStyle = '#e8553c'; ctx.beginPath(); ctx.arc(fx - 13, fy + 11, 4.6, 0, TAU); ctx.fill(); }
    /* pipa și ghidonul cu manșon și manetă de frână */
    pipe(ctx, HT[0] - 1, HT[1] - 4, HT[0] - 6, HT[1] - 30, 7, STEEL);
    pipe(ctx, HT[0] - 6, HT[1] - 32, BAR[0] - 2, BAR[1] + 1, 7, '#3f9a94');
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(BAR[0] + 3, BAR[1] + 4); ctx.quadraticCurveTo(BAR[0] + 20, BAR[1] + 8, BAR[0] + 24, BAR[1] + 20); ctx.stroke();
    A.cut(ctx, (c) => c.arc(BAR[0], BAR[1], 8, 0, TAU), '#9a5a34', { box: [BAR[0] - 8, BAR[1] - 8, BAR[0] + 6, BAR[1] + 8], line: INK, lw: 2.2 });
    /* soneria */
    A.cut(ctx, (c) => c.arc(BAR[0] - 16, BAR[1] - 9, 8, PI, 0), '#ffc23d', { box: [BAR[0] - 24, BAR[1] - 17, BAR[0] - 10, BAR[1] - 7], line: INK, lw: 2 });
    /* cablul de frână și sonerie */
    ctx.strokeStyle = 'rgba(30,32,38,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(BAR[0] + 6, BAR[1] + 6); ctx.bezierCurveTo(BAR[0] + 26, BAR[1] + 50, HB[0] + 22, HB[1] - 6, HB[0] + 8, HB[1] + 22); ctx.stroke();
  }
  /* bicicleta modelată 3D și randată pe piese (documentar/bi, sursa: documentar/surse/ob/bici.py): fiecare piesă are colțul, lățimea și înălțimea față de axul ei */
  const BQ = {"brat":[-7.0,-8.6,13.9,63.2],"cadru":[-222.0,-279.5,395.5,203.0],"cauciuc":[-102.3,-102.3,204.6,204.5],"foaie34":[-37.0,-36.9,74.0,73.7],"foaie50":[-52.2,-52.1,104.4,104.2],"manivela":[-9.0,-7.7,68.0,15.4],"pedala":[-20.0,-6.7,40.0,13.4],"pin13":[-16.7,-17.0,33.7,33.9],"pin17":[-20.6,-20.8,41.4,41.6],"pin21":[-24.4,-24.6,49.1,49.2],"pin26":[-29.4,-29.2,58.8,58.4],"pin32":[-35.1,-35.1,70.2,70.2],"rotita":[-12.7,-13.1,25.9,26.2],"spite":[-86.1,-86.1,172.2,172.2]}, BI = {}; let bn = 0;
  function bici() { if (!A.REAL) return false; if (!BI.cer) { BI.cer = 1; for (const n in BQ) { const i = new Image(); i.onload = () => { BI[n] = i; bn++; }; i.src = 'documentar/bi/' + n + '.webp'; } } return bn === Object.keys(BQ).length; }
  function piesa(ctx, n, x, y, a, s) { const q = BQ[n]; ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (s) ctx.scale(s, s); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(BI[n], q[0], q[1], q[2], q[3]); ctx.restore(); }
  function roata3(ctx, p, ang, blur) {
    if (blur > 0.02) { ctx.fillStyle = 'rgba(190,196,204,' + 0.16 * blur + ')'; ctx.beginPath(); ctx.arc(p[0], p[1], 84, 0, TAU); ctx.fill(); }
    const g = ctx.globalAlpha; for (let i = 0; i < 1 + 2 * (blur > 0.15); i++) { ctx.globalAlpha = g * (blur > 0.15 ? 0.42 : 1); piesa(ctx, 'spite', p[0], p[1], ang - i * 0.05 * blur); } ctx.globalAlpha = g;
    piesa(ctx, 'cauciuc', p[0], p[1], 0);
  }
  /* inelul colorat arată ce roată dințată lucrează (aceeași culoare ca în panou) */
  function ales(ctx, x, y, r, col) { ctx.strokeStyle = col; ctx.globalAlpha = 0.85; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, Math.max(4, r - 6), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  function lant3(ctx, fr, rr, travel) {
    const G = chainGeom(fr, rr), j1 = G.j1, j2 = G.j2, nu = G.nu, path = () => { ctx.beginPath(); ctx.arc(HR[0], HR[1], rr, 0.9, nu + TAU); ctx.arc(BB[0], BB[1], fr, nu, PI * 0.56); ctx.lineTo(j2[0] + 1, j2[1] + 8); ctx.arc(j2[0], j2[1], 8, PI * 0.5, PI * 1.15); ctx.arc(j1[0], j1[1], 8, PI * 0.15, -PI * 0.45, true); ctx.closePath(); };
    ctx.save(); ctx.lineJoin = 'round'; const L = (c, w, d, o) => { ctx.setLineDash(d); ctx.lineDashOffset = -travel % 12 + (o || 0); ctx.strokeStyle = c; ctx.lineWidth = w; path(); ctx.stroke(); };
    L('rgba(16,18,22,0.9)', 5.6, []); L('#8d939b', 4.4, [4.6, 1.4]); ctx.translate(-0.3, -0.7); L('rgba(236,240,246,0.75)', 1.2, [4.2, 1.8]); ctx.translate(0.3, 0.7); ctx.lineCap = 'round'; L('#2b2f36', 1.9, [0.01, 5.99], -2.3); ctx.restore(); return G;
  }

  /* casca: se desenează peste capul întors de People */
  function helmet(ctx, hd, top, chin, col) {
    const r = hd.r, a = Math.atan2(top.x - hd.x, -(top.y - hd.y));
    ctx.save(); ctx.translate(hd.x, hd.y);
    ctx.rotate(a);
    if (A.obImg && A.obImg('casca')) { ctx.rotate(-a * 0.55); ctx.strokeStyle = 'rgba(28,30,36,0.9)'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.3); ctx.quadraticCurveTo(-r * 0.42, r * 0.5, -r * 0.05, r * 0.86); ctx.moveTo(r * 0.1, -r * 0.3); ctx.quadraticCurveTo(-r * 0.1, r * 0.3, -r * 0.34, r * 0.34); ctx.stroke(); A.ob(ctx, 'casca', -r * 0.10, r * 0.20, r * 3.3, 0, { ax: 0.43, ay: 0.89 }); ctx.restore(); return; }
    /* curelușa, pe lângă ureche, spre bărbie */
    ctx.strokeStyle = 'rgba(40,44,52,0.85)'; ctx.lineWidth = Math.max(1, r * 0.055); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.46, -r * 0.1); ctx.quadraticCurveTo(-r * 0.42, r * 0.5, -r * 0.08, r * 0.84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 1.13, r * 0.02); ctx.bezierCurveTo(-r * 1.25, -r * 0.9, -r * 0.5, -r * 1.36, r * 0.15, -r * 1.3); ctx.bezierCurveTo(r * 0.75, -r * 1.24, r * 1.12, -r * 0.82, r * 1.2, -r * 0.42);
    ctx.lineTo(r * 1.36, -r * 0.3); ctx.lineTo(r * 1.02, -r * 0.3); ctx.quadraticCurveTo(r * 0.2, -r * 0.5, -r * 0.45, -r * 0.2); ctx.quadraticCurveTo(-r * 0.8, -r * 0.02, -r * 1.13, r * 0.02); ctx.closePath();
    const g = ctx.createLinearGradient(-r * 0.6, -r * 1.3, r * 0.5, -r * 0.1); g.addColorStop(0, A.shade(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, A.shade(col, -0.3)); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = A.ink(col); ctx.lineWidth = Math.max(1, r * 0.06); ctx.stroke();
    /* fantele de aerisire */
    ctx.fillStyle = A.shade(col, -0.55);
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-r * 0.55 + i * r * 0.5, -r * 0.82 - (i === 1 ? r * 0.06 : 0)); ctx.rotate(-0.25 + i * 0.22); ctx.beginPath(); ctx.ellipse(0, 0, r * 0.2, r * 0.065, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.2, r * 0.98, PI * 1.12, PI * 1.42); ctx.stroke();
    ctx.restore();
  }
  window.BikeHelmet = window.BikeHelmet || helmet;

  defineModule({
    id: 'bicycle', title: 'Bicicleta', sub: 'Pedalele, lanțul și vitezele',
    start: function (api) {
      const ctx = api.ctx; let cad = 60, fi = 0, ri = 2, slope = 0, crank = 0, wheel = 0, scroll = 0, lean = 0;
      let frS = FRONT[0] * TR, rrS = REAR[2] * TR, travel = 0, effS = 0.3;
      const r1 = api.row('');
      api.slider(r1, { label: 'Cât de repede pedalezi', min: 0, max: 100, step: 1, value: cad, fmt: (v) => v + ' ture pe minut', onInput: (v) => { cad = v; } });
      api.slider(r1, { label: 'Panta', min: -1, max: 1, step: 0.01, value: slope, fmt: (v) => v < -0.2 ? 'la vale ⬇️' : v > 0.2 ? 'la deal ⬆️' : 'drum drept', onInput: (v) => { slope = v; } });
      const r2 = api.row('Viteze:');
      const fb = [], rb = [];
      FRONT.forEach((n, i) => { fb.push(api.button(r2, 'Față ' + (i + 1), () => { fi = i; upd(); })); });
      REAR.forEach((n, i) => { rb.push(api.button(r2, 'Spate ' + (i + 1), () => { ri = i; upd(); })); });
      function upd() { fb.forEach((b, i) => b.classList.toggle('on', i === fi)); rb.forEach((b, i) => b.classList.toggle('on', i === ri)); }
      upd();
      api.say('Când apeși pe <b>pedale</b>, se învârte <b>foaia</b> (roata dințată mare din față). <b>Lanțul</b> duce mișcarea la <b>pinionul</b> din spate, care învârte roata. Schimbă vitezele: cu o roată dințată <b>mică în spate</b> mergi repede, dar e greu; cu una <b>mare în spate</b> e ușor, perfect la deal!');

      /* peisajul din spate: dealuri îndepărtate, desaturate */
      function hills(W, base, amp, f, off, col) {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, base + amp + 400);
        for (let x = 0; x <= W + 24; x += 24) { const X = x + off; ctx.lineTo(x, base - amp * (0.5 + 0.3 * Math.sin(X * f) + 0.2 * Math.sin(X * f * 2.3 + 1.7))); }
        ctx.lineTo(W + 24, base + amp + 400); ctx.closePath(); ctx.fill();
      }
      /* panoul cu viteze (în pixeli de ecran) */
      function readout(x, y, w, wide, d) {
        const fz = clamp(w / (wide ? 19 : 27), 13, 17), lh = fz * 1.62, pad = fz * 0.9, h = wide ? lh * 7.95 + pad * 1.6 : lh * 4 + pad * 1.4;
        A.panel(ctx, x, y, w, h, { r: 14 });
        const T = (s, tx, ty, o) => A.text(ctx, s, tx, ty, Object.assign({ size: fz, align: 'left', halo: false }, o || {}));
        const dot = (dx, dy, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx, dy, fz * 0.36, 0, TAU); ctx.fill(); ctx.strokeStyle = A.ink(c); ctx.lineWidth = 1; ctx.stroke(); };
        let yy = y + pad + lh * 0.5; const xl = x + pad;
        if (wide) {
          dot(xl + fz * 0.4, yy, '#f0703c'); T('Foaia (față): ' + d.f + ' dinți', xl + fz * 1.2, yy); yy += lh;
          dot(xl + fz * 0.4, yy, '#f0b23c'); T('Pinionul (spate): ' + d.r + ' dinți', xl + fz * 1.2, yy); yy += lh * 1.2;
          T('1 tură de pedală =', xl, yy, { color: A.C.dim }); yy += lh * 1.05;
          T(d.ratio + ' ture de roată', xl, yy, { size: fz * 1.25, color: '#ffe08a' }); yy += lh * 1.35;
          T('Viteza: ' + d.speed + ' km/h', xl, yy, { size: fz * 1.25, color: '#b0ffcc' }); yy += lh * 1.3;
        } else {
          dot(xl + fz * 0.4, yy, '#f0703c'); T('Foaia: ' + d.f + ' dinți', xl + fz * 1.1, yy); dot(x + w * 0.5 + fz * 0.4, yy, '#f0b23c'); T('Pinionul: ' + d.r + ' dinți', x + w * 0.5 + fz * 1.1, yy); yy += lh;
          T('1 tură de pedală = ' + d.ratio + ' ture de roată', xl, yy, { color: '#ffe08a' }); yy += lh;
          T('Viteza: ' + d.speed + ' km/h', xl, yy, { color: '#b0ffcc' }); yy += lh;
        }
        const e = d.effort, ew = fz * 3.4;
        T('Efort', xl, yy); A.meter(ctx, xl + ew, yy - fz * 0.45, wide ? w - pad * 2 - ew : w * 0.34, fz * 0.9, e / 1.4, e > 1 ? '#ff5a6a' : e > 0.6 ? '#ffb43d' : '#4ade80');
        const word = e > 1 ? 'prea greu! schimbă viteza' : e < 0.4 ? 'ușor' : 'potrivit';
        if (wide) { yy += lh; T(word, xl, yy, { color: e > 1 ? '#ffb0b8' : A.C.text }); } else T(word, xl + ew + w * 0.34 + fz * 0.7, yy, { color: e > 1 ? '#ffb0b8' : A.C.text });
        return h;
      }

      return {
        frame: function (dt, t) {
          const ratio = FRONT[fi] / REAR[ri], wR = 0.34;           // raza roții în metri
          const speed = cad / 60 * ratio * TAU * wR * 3.6;         // km/h
          const effort = clamp(ratio / 3.85 * (cad / 70) * (1 + slope * 1.4), 0, 1.4);
          const wc = cad / 60 * TAU;
          crank += dt * wc; wheel += dt * wc * ratio; scroll += dt * wc * ratio * R * 0.55;
          frS = A.damp(frS, FRONT[fi] * TR, 9, dt); rrS = A.damp(rrS, REAR[ri] * TR, 9, dt); travel += dt * wc * frS;
          lean = A.damp(lean, -slope * 0.15, 3, dt); effS = A.damp(effS, effort, 4, dt);

          /* încadrarea: panoul la dreapta pe ecran lat, sus pe ecran îngust */
          const W = api.W, H = api.H, L = 6, ph = 0;
          const fh = Math.max(120, 2 * (H - ph - api.cy) - 8), fw = Math.max(120, api.freeW - L - 8), top = api.cy - fh / 2;
          const wide = fw > fh * 1.35 && fw > 640;
          const pw = wide ? clamp(fw * 0.34, 250, 330) : fw, pH = wide ? 0 : clamp(fw / 27, 13, 17) * 1.62 * 4 + 24;
          const bw = wide ? fw - pw - 14 : fw, bh = fh - pH - (wide ? 0 : 6);
          const k = Math.min(bw / 590, bh / 570), gy = top + pH + (wide ? 0 : 6) + (bh + 570 * k) / 2 - 50 * k, bx = L + bw / 2 + 4 * k;

          /* cerul, norii, dealurile */
          A.scene(ctx, W, H, 'day');
          for (let i = 0; i < 4; i++) { const cw = W + 400, cxx = ((i * 0.27 * cw - scroll * 0.012 * k) % cw + cw) % cw - 200; A.cloud(ctx, cxx, top + fh * (0.1 + (i % 3) * 0.07), 30 + (i % 2) * 14, 0.8); }
          const hz = gy - 150 * k;
          A.land(ctx, 0, W, hz + 60 * k, 1.25 * k, scroll * 0.3 * k, { pal: 'primavara' });

          /* lumea înclinată cu panta: câmp, copaci, drum, bicicletă */
          ctx.save(); ctx.translate(bx, gy); ctx.rotate(lean); ctx.scale(k, k);
          const span = (W / k) * 0.75 + 300, lw = A.lineW(api.unit) / k;
          const real = A.REAL && A.drum && A.drum(ctx, 0, 0, 0, 1, 0);
          if (real) A.field(ctx, -span, span, -150, 2400, 0.9, scroll * 0.7); else {
          /* câmpul */
          const fg = ctx.createLinearGradient(0, -150, 0, -50); fg.addColorStop(0, '#93b77c'); fg.addColorStop(1, '#7fa968'); ctx.fillStyle = fg;
          ctx.beginPath(); ctx.moveTo(-span, 2400); for (let x = -span; x <= span + 60; x += 60) { const X = x + scroll * 0.7; ctx.lineTo(x, -150 - 12 * Math.sin(X * 0.004) - 6 * Math.sin(X * 0.011 + 2)); } ctx.lineTo(span + 60, 2400); ctx.closePath(); ctx.fill();
          }
          /* copacii de pe marginea drumului (rămân verticali și pe pantă) */
          const TP = 540, s8 = scroll * 0.7, i0 = Math.floor((s8 - span) / TP), i1 = Math.ceil((s8 + span) / TP);
          for (let i = i0; i <= i1; i++) { const sd = ((i % 7) + 7) % 7, tx = i * TP - s8 + (sd * 53) % 160, sz = 215 + (sd * 37) % 70; ctx.save(); ctx.translate(tx, -128 + (sd % 3) * 9); ctx.rotate(-lean); window.Creatures.draw('tree', ctx, 0, 0, sz, t, { seed: sd, flip: sd % 2 === 0 }); ctx.restore(); }
          if (real) { A.drum(ctx, -span, span, -76, 52, scroll, {}); A.field(ctx, -span, span, 60, 2600, 1.25, scroll * 1.2); } else {
          /* drumul */
          const rg = ctx.createLinearGradient(0, -60, 0, 36); rg.addColorStop(0, '#7b808a'); rg.addColorStop(1, '#5a5f69'); ctx.fillStyle = rg; ctx.fillRect(-span, -60, span * 2, 96);
          ctx.fillStyle = 'rgba(40,44,52,0.35)'; ctx.fillRect(-span, -62, span * 2, 3);
          ctx.fillStyle = '#e9ebee'; ctx.fillRect(-span, -55, span * 2, 2.6); ctx.fillRect(-span, 27, span * 2, 4);
          const DP = 190; for (let x = -span - ((scroll % DP) + DP) % DP; x < span; x += DP) ctx.fillRect(x, -27, 84, 3.4);
          /* iarba din față */
          const ng = ctx.createLinearGradient(0, 36, 0, 220); ng.addColorStop(0, '#6f9c57'); ng.addColorStop(1, '#4f7d40'); ctx.fillStyle = ng; ctx.fillRect(-span, 36, span * 2, 2600);
          ctx.fillStyle = 'rgba(40,60,30,0.3)'; ctx.fillRect(-span, 36, span * 2, 3);
          ctx.strokeStyle = '#4a7a3a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath();
          const GP = 97, s12 = scroll * 1.2, g0 = Math.floor((s12 - span) / GP), g1 = Math.ceil((s12 + span) / GP);
          for (let i = g0; i <= g1; i++) { const sd = ((i * 7) % 11 + 11) % 11, x = i * GP - s12, y = 62 + sd * 13; for (let j = -1; j <= 1; j++) { ctx.moveTo(x + j * 4, y); ctx.quadraticCurveTo(x + j * 6, y - 9, x + j * 9 + Math.sin(t * 1.3 + i) * 1.5, y - 15 - (j === 0 ? 5 : 0)); } }
          ctx.stroke();

          }
          /* umbra */
          const B3 = bici(); A.groundShadow(ctx, -5, 2, 262, 15, 0.3); if (B3) for (const q of [HR, HF]) A.groundShadow(ctx, q[0], 0, 42, 6, 0.55);
          /* pedalele */
          const p1 = [BB[0] + Math.cos(crank) * CRANK, BB[1] + Math.sin(crank) * CRANK], p2 = [BB[0] - Math.cos(crank) * CRANK, BB[1] - Math.sin(crank) * CRANK];
          const ank = (p) => [p[0] - 30, p[1] - 21];
          if (B3) { piesa(ctx, 'manivela', BB[0], BB[1], crank + PI); piesa(ctx, 'pedala', p2[0], p2[1], 0); } else { crankArm(ctx, p2, true); pedal(ctx, p2, true); }
          /* copilul: picioarele urmăresc pedalele, mâinile țin ghidonul */
          const bob = Math.sin(crank * 2) * 0.012 * clamp(cad / 40, 0, 1);
          const PO = { age: 'child', anchor: 'seat', turn: 0.8, lean: 0.5 + bob + 0.05 * clamp(effS, 0, 1.4), seed: 2, shirt: '#e8604f', pants: '#2c3f66', shorts: true, shoes: '#f1efe9', hair: '#5a3824',
            reachL: [BAR[0] - 2, BAR[1] - 3], reachR: [BAR[0], BAR[1] - 3], gripL: true, gripR: true, stepL: ank(p2), stepR: ank(p1), look: [0.5, -0.7], mouth: effS > 1 ? 'effort' : 'smile' };
          const P = window.People.draw(ctx, SAD[0], SAD[1] - 3, 476, t, PO);
          helmet(ctx, P.head, P.top, P.chin, '#f2c230');
          /* roțile și cadrul */
          const blur = clamp((wc * ratio - 11) / 16, 0, 1);
          if (B3) { roata3(ctx, HR, wheel, blur); roata3(ctx, HF, wheel, blur); piesa(ctx, 'cadru', 0, 0); } else {
          drawWheel(ctx, HR[0], HR[1], wheel, blur); drawWheel(ctx, HF[0], HF[1], wheel, blur);
          frame(ctx);
          }
          /* pinioanele, foile și lanțul — lanțul stă pe roata dințată aleasă */
          const nearR = REAR.reduce((b, n, i) => Math.abs(n * TR - rrS) < Math.abs(REAR[b] * TR - rrS) ? i : b, 0), bigOn = frS > (FRONT[0] + FRONT[1]) * TR / 2;
          if (B3) {
            for (let i = 0; i <= nearR; i++) piesa(ctx, 'pin' + REAR[i], HR[0], HR[1], wheel);
            piesa(ctx, 'foaie34', BB[0], BB[1], crank); if (bigOn) piesa(ctx, 'foaie50', BB[0], BB[1], crank);
            const G = lant3(ctx, frS, rrS, travel);
            for (let i = nearR + 1; i < REAR.length; i++) piesa(ctx, 'pin' + REAR[i], HR[0], HR[1], wheel);
            if (!bigOn) piesa(ctx, 'foaie50', BB[0], BB[1], crank);
            ales(ctx, HR[0], HR[1], rrS, '#f0b23c'); ales(ctx, BB[0], BB[1], frS, '#f0703c');
            { const g = ctx.createRadialGradient(HR[0] - 2, HR[1] - 2, 0, HR[0], HR[1], 5); g.addColorStop(0, '#f2f4f7'); g.addColorStop(1, '#5d636c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(HR[0], HR[1], 4.6, 0, TAU); ctx.fill(); }
            const br = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - PI / 2); ctx.scale(0.8, d / 48); piesa(ctx, 'brat', 0, 0); ctx.restore(); };
            br([HR[0] + 4, HR[1] + 6], G.j1); piesa(ctx, 'rotita', G.j1[0], G.j1[1], wheel * 3, 0.78); piesa(ctx, 'rotita', G.j2[0], G.j2[1], wheel * 3, 0.78); br(G.j1, G.j2);
            piesa(ctx, 'manivela', BB[0], BB[1], crank); piesa(ctx, 'pedala', p1[0], p1[1], 0);
          } else {
          for (let i = 0; i <= nearR; i++) sprocket(ctx, REAR[i], wheel, i === ri);
          chainring(ctx, FRONT[0], crank, fi === 0); if (bigOn) chainring(ctx, FRONT[1], crank, fi === 1);
          const G = chain(ctx, frS, rrS, travel);
          for (let i = nearR + 1; i < REAR.length; i++) sprocket(ctx, REAR[i], wheel, i === ri);
          if (!bigOn) chainring(ctx, FRONT[1], crank, fi === 1);
          A.sphere(ctx, HR[0], HR[1], 6, '#aab2c0', { rim: false });
          derailleur(ctx, G, wheel);
          crankArm(ctx, p1, false); pedal(ctx, p1, false);
          A.sphere(ctx, BB[0], BB[1], 7, '#d5dae2', { rim: false });
          }
          /* piciorul și brațul dinspre noi trec prin fața cadrului */
          ctx.save(); ctx.beginPath();
          const cap = (a, b, r) => { const th = Math.atan2(b.y - a.y, b.x - a.x); ctx.moveTo(a.x + Math.cos(th + PI / 2) * r, a.y + Math.sin(th + PI / 2) * r); ctx.arc(a.x, a.y, r, th + PI / 2, th - PI / 2); ctx.arc(b.x, b.y, r, th - PI / 2, th + PI / 2); ctx.closePath(); };
          const hipN = { x: P.hip.x + 4, y: P.hip.y }, an = { x: ank(p1)[0], y: ank(p1)[1] };
          cap(hipN, P.kneeR, 27); cap(P.kneeR, an, 21); cap(an, { x: p1[0] + 16, y: p1[1] - 12 }, 19); cap(P.shoulderR, P.elbowR, 17); cap(P.elbowR, P.handR, 15);
          ctx.clip(); window.People.draw(ctx, SAD[0], SAD[1] - 3, 476, t, PO); ctx.restore();
          ctx.restore();

          /* panoul cu viteze */
          const d = { f: FRONT[fi], r: REAR[ri], ratio: ratio.toLocaleString('ro-RO', { maximumFractionDigits: 1 }), speed: Math.round(speed * (1 - slope * 0.3)), effort: effort };
          if (wide) readout(L + fw - pw, Math.max(top + 6, api.cy - fh * 0.42), pw, true, d); else readout(L, top + 2, pw, false, d);
        }
      };
    }
  });
})();
