/* Modul: Plantele — de la sămânță la fruct, fotosinteza, polenizarea */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const sh = (c, t) => window.Creatures.shade(c, t), rgba = (c, a) => window.Creatures.rgba(c, a), mix = (a, b, t) => window.Creatures.mix(a, b, t);
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const STG = [[0, '🌰 Sămânța', 'Totul începe cu o <b>sămânță</b>. Înăuntru e o plantuță mititică și hrană pentru ea. Are nevoie de <b>apă, căldură și aer</b> ca să încolțească.'], [0.12, '🌱 Încolțirea', 'Sămânța bea apă, se umflă și crapă. Mai întâi iese <b>rădăcina</b>, care crește în jos, apoi <b>tulpina</b>, care crește în sus, spre lumină.'], [0.3, '🌿 Frunzele', 'Apar <b>frunzele</b>. Acum planta își poate face singură hrana din lumina Soarelui!'], [0.55, '🌼 Floarea', 'Planta crește și face o <b>floare</b> colorată și parfumată, ca să cheme albinele.'], [0.72, '🐝 Polenizarea', 'Albina vine după nectar și duce <b>polen</b> de la o floare la alta. Așa floarea poate face semințe.'], [0.85, '🍅 Fructul', 'Floarea se ofilește și din ea crește un <b>fruct</b>, cu <b>semințe</b> înăuntru. Din fiecare sămânță poate crește o plantă nouă!']];
  const noEmoji = (s) => s.replace(/^\S+\s/, '');
  const GY = 350;                                   /* linia solului, în desenul de 1000 × 600 */

  /* ==========================================================
     UNELTE DE DESEN
     ========================================================== */
  function taper(pts, w0, w1) {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    return L.concat(R.reverse());
  }
  /* tub care se subțiază (tulpină, rădăcină), cu lumină din stânga */
  function tube(ctx, pts, w0, w1, col, lw) {
    const O = taper(pts, w0, w1); let x0 = 1e9, x1 = -1e9; for (const p of O) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; }
    ctx.beginPath(); A.smoothPath(ctx, O, true, 0.4); const g = ctx.createLinearGradient(x0, 0, x1 + 0.01, 0); g.addColorStop(0, sh(col, 0.22)); g.addColorStop(1, sh(col, -0.22)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = lw || 1.3; ctx.lineJoin = 'round'; ctx.stroke();
  }
  /* frunză ovală cu vârf, pețiol și nervuri; pornește din (x, y) în direcția ang */
  function leaf(ctx, x, y, ang, L, col) {
    if (L < 1.5) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); const p = L * 0.14, w = L * 0.3;
    ctx.strokeStyle = sh(col, -0.3); ctx.lineWidth = Math.max(1.2, L * 0.045); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(p + 1, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.bezierCurveTo(p + L * 0.16, -w * 1.25, L * 0.68, -w * 1.05, L, 0); ctx.bezierCurveTo(L * 0.68, w * 1.05, p + L * 0.16, w * 1.25, p, 0);
    const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, sh(col, 0.2)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.24)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.48); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = rgba(sh(col, 0.5), 0.8); ctx.lineWidth = Math.max(0.8, L * 0.022); ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(L * 0.94, 0); ctx.stroke();
    ctx.lineWidth = Math.max(0.6, L * 0.013); ctx.strokeStyle = rgba(sh(col, 0.45), 0.6);
    for (let i = 1; i <= 4; i++) { const bx = p + (L - p) * i * 0.18, k = 1 - i * 0.12; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + L * 0.09, sd * w * 0.36, bx + L * 0.17, sd * w * 0.78 * k); ctx.stroke(); } }
    ctx.restore();
  }
  /* sămânță: se umflă, apoi crapă */
  function seed(ctx, x, y, s, crack, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.35); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.moveTo(-15 * s, 0); ctx.bezierCurveTo(-13 * s, -11 * s, 9 * s, -10 * s, 15 * s, -1 * s); ctx.bezierCurveTo(9 * s, 10 * s, -13 * s, 10 * s, -15 * s, 0);
    const g = ctx.createRadialGradient(-5 * s, -4 * s, 1, 0, 0, 16 * s); g.addColorStop(0, '#e6cfa0'); g.addColorStop(0.7, '#c29a5e'); g.addColorStop(1, '#93703c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6a4c22'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = 'rgba(110,80,36,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-11 * s, 1); ctx.quadraticCurveTo(0, 4 * s, 11 * s, 0); ctx.stroke();
    if (crack > 0) { ctx.strokeStyle = rgba('#3a260e', crack); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-4 * s, -8 * s); ctx.lineTo(-1 * s, -3 * s); ctx.lineTo(-5 * s, 1 * s); ctx.lineTo(-2 * s, 8 * s * crack); ctx.stroke(); }
    ctx.restore();
  }
  /* floarea galbenă (ca la roșii): sepale verzi, petale ascuțite, con de stamine la mijloc */
  function flower(ctx, x, y, bud, open, wilt, t) {
    if (bud <= 0) return; ctx.save(); ctx.translate(x, y + wilt * 7); ctx.scale(1, 1 - wilt * 0.35);
    const R = 30 * (0.25 + 0.75 * open) * (1 - wilt * 0.55), pc = mix('#f6d42c', '#a88a44', wilt);
    ctx.fillStyle = '#4f9a46'; ctx.strokeStyle = '#2e6a30'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3, r = (11 + 6 * open) * bud; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -3 * bud); ctx.quadraticCurveTo(r * 0.6, -4 * bud, r, 0); ctx.quadraticCurveTo(r * 0.6, 4 * bud, 0, 3 * bud); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (wilt < 0.98) {
      ctx.globalAlpha = 1 - wilt * wilt;
      if (open < 0.05) { ctx.beginPath(); ctx.ellipse(0, 0, 7 * bud, 9 * bud, 0, 0, TAU); ctx.fillStyle = mix('#6faa48', '#e9cf3a', bud * 0.6); ctx.fill(); ctx.strokeStyle = '#3e7a34'; ctx.stroke(); }
      else {
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.sin(t * 0.8) * 0.03; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(2, 0); ctx.bezierCurveTo(R * 0.3, -R * 0.36, R * 0.74, -R * 0.26, R, 0); ctx.bezierCurveTo(R * 0.74, R * 0.26, R * 0.3, R * 0.36, 2, 0); const g = ctx.createLinearGradient(0, 0, R, 0); g.addColorStop(0, sh(pc, -0.12)); g.addColorStop(1, sh(pc, 0.18)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(pc, -0.45); ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = rgba(sh(pc, -0.3), 0.5); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(R * 0.8, 0); ctx.stroke(); ctx.restore(); }
        const cr = R * 0.3; ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); const cg = ctx.createRadialGradient(-cr * 0.3, -cr * 0.3, 0.5, 0, 0, cr); cg.addColorStop(0, '#ffcf5a'); cg.addColorStop(1, mix('#e08a1c', '#8a6a34', wilt)); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#9a5e12'; ctx.stroke();
        ctx.fillStyle = 'rgba(150,90,20,0.6)'; for (let i = 0; i < 7; i++) { const a = i * 2.4, d = Math.sqrt(i) * cr * 0.3; ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.6, cr * 0.09), 0, TAU); ctx.fill(); }
      }
    }
    ctx.restore();
  }
  /* fructul: crește verde, apoi se coace și se înroșește */
  function tomato(ctx, x, y, r, ripe) {
    const col = mix('#86bf4c', '#e03a2c', ripe);
    ctx.fillStyle = '#4f9a46'; ctx.strokeStyle = '#2e6a30'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - r - 8); ctx.lineTo(x, y - r * 0.86); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.08, r, 0, 0, TAU); const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.12); g.addColorStop(0, sh(col, 0.42)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.36)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(x - r * 0.42, y - r * 0.46, r * 0.2, r * 0.11, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4f9a46'; ctx.strokeStyle = '#2e6a30'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.62, l = r * 0.5 + 5; ctx.save(); ctx.translate(x, y - r * 0.9); ctx.rotate(a + PI / 2 + (i - 2) * 0.5); ctx.beginPath(); ctx.moveTo(-2.4, 0); ctx.quadraticCurveTo(-1.4, l * 0.6, 0, l); ctx.quadraticCurveTo(1.4, l * 0.6, 2.4, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  /* fructul tăiat: pulpă, camere cu zeamă și semințe */
  function tomatoCut(ctx, x, y, R) {
    ctx.beginPath(); ctx.arc(x, y, R * 1.16, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(20,40,70,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fillStyle = '#d83a2c'; ctx.fill(); ctx.strokeStyle = '#8a1c14'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R * 0.88, 0, TAU); ctx.fillStyle = '#f08e74'; ctx.fill();
    for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * TAU / 3, cx = x + Math.cos(a) * R * 0.46, cy = y + Math.sin(a) * R * 0.46; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a + PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, R * 0.38, R * 0.27, 0, 0, TAU); ctx.fillStyle = '#f2b46a'; ctx.fill(); ctx.strokeStyle = 'rgba(170,60,40,0.5)'; ctx.lineWidth = 1; ctx.stroke(); for (const [sx, sy, r] of [[-R * 0.18, 0, 0.3], [R * 0.02, -R * 0.07, -0.2], [R * 0.2, R * 0.03, 0.5]]) { ctx.beginPath(); ctx.ellipse(sx, sy, R * 0.085, R * 0.055, r, 0, TAU); ctx.fillStyle = '#f7e9bf'; ctx.fill(); ctx.strokeStyle = '#a8843c'; ctx.lineWidth = 0.8; ctx.stroke(); } ctx.restore(); }
    ctx.beginPath(); ctx.arc(x, y, R * 0.13, 0, TAU); ctx.fillStyle = '#f7c4ae'; ctx.fill();
  }
  /* albină */
  function bee(ctx, x, y, s, t, face) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 40 * face, s / 40); ctx.rotate(-0.12); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const wf = Math.sin(t * 44);
    const wing = (rot, a) => { ctx.save(); ctx.translate(2, -7); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(-2, -13, 5.6, 13, 0, 0, TAU); ctx.fillStyle = 'rgba(232,244,255,' + a + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(110,140,170,0.7)'; ctx.lineWidth = 0.7; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-1, -1); ctx.lineTo(-2, -24); ctx.moveTo(-1, -6); ctx.lineTo(-6, -17); ctx.stroke(); ctx.restore(); };
    wing(-0.75 + wf * 0.5, 0.4);
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1.3; for (const [lx, ex, ey] of [[8, 11, 12], [3, 3, 13], [-2, -6, 12]]) { ctx.beginPath(); ctx.moveTo(lx, 5); ctx.lineTo(lx + (ex - lx) * 0.4, 9); ctx.lineTo(ex, ey); ctx.stroke(); }
    ctx.fillStyle = '#f2c62a'; ctx.beginPath(); ctx.arc(-5.5, 10.5, 2.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-11, 2, 13.5, 9, 0.16, 0, TAU); const g = ctx.createLinearGradient(0, -8, 0, 12); g.addColorStop(0, '#ffd75a'); g.addColorStop(1, '#d9951a'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#2a2018'; for (const bx of [-21, -13.5, -6]) { ctx.beginPath(); ctx.ellipse(bx, 2, 2.3, 12, 0.16, 0, TAU); ctx.fill(); } ctx.restore();
    ctx.beginPath(); ctx.ellipse(-11, 2, 13.5, 9, 0.16, 0, TAU); ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(5.5, -1, 8.2, 0, TAU); const tg = ctx.createRadialGradient(3, -4, 1, 5.5, -1, 8.5); tg.addColorStop(0, '#f0bf4a'); tg.addColorStop(1, '#a8741a'); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#5a3c10'; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,20,0.6)'; ctx.lineWidth = 0.7; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.moveTo(5.5 + Math.cos(a) * 7, -1 + Math.sin(a) * 7); ctx.lineTo(5.5 + Math.cos(a) * 9.6, -1 + Math.sin(a) * 9.6); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(15, 1, 5.4, 5.8, 0, 0, TAU); ctx.fillStyle = '#2e241a'; ctx.fill(); ctx.strokeStyle = '#120c06'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(17, 0, 2.1, 3.1, 0.2, 0, TAU); ctx.fillStyle = '#0a0806'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(16.4, -1.2, 0.7, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16, -4.5); ctx.quadraticCurveTo(20, -11, 24, -10); ctx.moveTo(14, -4.8); ctx.quadraticCurveTo(16, -12, 20, -13); ctx.stroke();
    wing(-0.35 - wf * 0.5, 0.62);
    ctx.restore();
  }
  /* săgeată curbă prin puncte, cu liniuțe care „curg” în sensul ei */
  function flow(ctx, pts, col, w, a, t, speed) {
    if (a <= 0.02) return; ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); A.smoothPath(ctx, pts, false); ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = w + 3; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
    ctx.setLineDash([w * 1.6, w * 3.4]); ctx.lineDashOffset = -t * speed; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = w * 0.4; ctx.stroke(); ctx.setLineDash([]);
    const n = pts.length, e = pts[n - 1], q = pts[n - 2], an = Math.atan2(e[1] - q[1], e[0] - q[0]), h = w * 2.6;
    ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(h * 1.1, 0); ctx.lineTo(-h * 0.5, -h); ctx.lineTo(-h * 0.1, 0); ctx.lineTo(-h * 0.5, h); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  function sun(ctx, x, y, r, k) {
    const g = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 3.2); g.addColorStop(0, 'rgba(255,240,180,' + 0.5 * k + ')'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, TAU); ctx.fill();
    const d = ctx.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, mix('#c9c6b4', '#fffbe6', k)); d.addColorStop(1, mix('#a9a48c', '#ffe48a', k)); ctx.fillStyle = d; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  /* ==========================================================
     PEISAJUL: cer, dealuri, iarbă și solul văzut în secțiune
     (pictat o dată într-un canvas ascuns; b = marginile vizibile)
     ========================================================== */
  function paintScene(c, b) {
    const W = b.x1 - b.x0, SK = A.SCENE.day;
    const sky = c.createLinearGradient(0, Math.min(b.y0, -100), 0, GY); sky.addColorStop(0, SK[0]); sky.addColorStop(1, SK[1]); c.fillStyle = sky; c.fillRect(b.x0, b.y0, W, GY - b.y0 + 4);
    A.cloud(c, 250, 110, 38, 0.8); A.cloud(c, 640, 70, 28, 0.7);
    A.land(c, b.x0, b.x1, GY + 4, 0.8, 0, { kind: 'sat', shift: 940, pal: 'primavara' });
    /* gardul grădinii, strâns din șipci văruite, cu floarea-soarelui după el */
    for (let x = Math.ceil(b.x0 / 190) * 190 + 40, i = 0; x < b.x1; x += 190, i++) { const h = 128 + (i * 37) % 34; c.strokeStyle = '#4f8a4a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, GY); c.quadraticCurveTo(x + 5, GY - h * 0.5, x, GY - h); c.stroke(); for (let k = 0; k < 14; k++) { c.save(); c.translate(x, GY - h); c.rotate(k / 14 * TAU); c.beginPath(); c.ellipse(15, 0, 9, 3.6, 0, 0, TAU); c.fillStyle = k % 2 ? '#f2b22c' : '#e59a1f'; c.fill(); c.restore(); } c.beginPath(); c.arc(x, GY - h, 9, 0, TAU); c.fillStyle = '#6a3d22'; c.fill(); }
    c.fillStyle = '#d9d3bd'; c.fillRect(b.x0, GY - 62, b.x1 - b.x0, 7); c.fillRect(b.x0, GY - 24, b.x1 - b.x0, 7);
    for (let x = Math.ceil(b.x0 / 27) * 27, i = 0; x < b.x1; x += 27, i++) { const h = 82 + (i * 13 % 7); c.beginPath(); c.moveTo(x, GY); c.lineTo(x, GY - h + 9); c.lineTo(x + 8, GY - h); c.lineTo(x + 16, GY - h + 9); c.lineTo(x + 16, GY); c.closePath(); c.fillStyle = i % 3 ? '#f4efdd' : '#e9e2cb'; c.fill(); A.grainFill(c, x, 0, x + 24, 0, { dark: 0.16, light: 0 }); }
    /* straturile solului */
    const wav = (y, a, f, sd) => (x) => y + a * A.noise1(x * f + sd);
    const layer = (f, cols, y0, y1) => { c.beginPath(); c.moveTo(b.x0, b.y1 + 2); for (let x = b.x0; x <= b.x1 + 10; x += 10) c.lineTo(x, f(x)); c.lineTo(b.x1 + 10, b.y1 + 2); c.closePath(); const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); c.fillStyle = g; c.fill(); };
    layer(() => GY, ['#4a3423', '#5c4029'], GY, GY + 60);
    layer(wav(GY + 62, 7, 0.012, 2), ['#7a5636', '#8a6440'], GY + 55, GY + 190);
    layer(wav(GY + 196, 10, 0.009, 6), ['#96785a', '#8a7052', '#6f5a44'], GY + 190, GY + 420);
    /* fărâme, pietricele, rădăcini fine */
    const lim = Math.min(b.y1, GY + 520);
    for (let i = 0; i < 520; i++) { const x = lerp(b.x0, b.x1, rnd(i, 1)), y = lerp(GY + 6, lim, rnd(i, 2)), r = 0.8 + rnd(i, 3) * 2.2; c.fillStyle = i % 3 ? 'rgba(30,18,8,0.2)' : 'rgba(240,215,170,0.16)'; c.beginPath(); c.ellipse(x, y, r * 1.3, r, rnd(i, 4) * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 46; i++) { const x = lerp(b.x0, b.x1, rnd(i, 5)), y = lerp(GY + 74, lim, Math.pow(rnd(i, 6), 0.7)), deep = y > GY + 196, r = (deep ? 5 : 2.6) + rnd(i, 7) * (deep ? 9 : 4); c.save(); c.translate(x, y); c.scale(1.3, 0.85); A.sphere(c, 0, 0, r, ['#9a9488', '#b3a996', '#857c70'][i % 3], { rim: false }); c.restore(); }
    c.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = lerp(b.x0, b.x1, rnd(i, 8)), y = GY + 4, l = 14 + rnd(i, 9) * 30; c.strokeStyle = 'rgba(214,190,150,0.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rnd(i, 10) - 0.5) * 14, y + l * 0.5, x + (rnd(i, 11) - 0.5) * 22, y + l); c.stroke(); }
    /* o râmă */
    const wx = 150, wy = GY + 118, wp = []; for (let i = 0; i <= 8; i++) wp.push([wx + i * 9, wy + Math.sin(i * 0.9) * 7]);
    c.beginPath(); A.smoothPath(c, wp, false); c.strokeStyle = '#8a4a40'; c.lineWidth = 8.5; c.stroke(); c.strokeStyle = '#d98a7c'; c.lineWidth = 6.5; c.stroke(); c.strokeStyle = 'rgba(140,70,60,0.5)'; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(wp[i][0] - 1, wp[i][1] - 3.2); c.lineTo(wp[i][0] + 1, wp[i][1] + 3.2); c.stroke(); }
    c.strokeStyle = '#e9a89c'; c.lineWidth = 6.5; c.beginPath(); c.moveTo(wp[3][0], wp[3][1]); c.lineTo(wp[4][0], wp[4][1]); c.stroke();
    /* iarba de la suprafață */
    const gg = c.createLinearGradient(0, GY - 8, 0, GY + 8); gg.addColorStop(0, '#6fb352'); gg.addColorStop(1, '#3f7e34'); c.fillStyle = gg; c.beginPath(); c.moveTo(b.x0, GY + 7); for (let x = b.x0; x <= b.x1 + 8; x += 8) c.lineTo(x, GY - 5 - 2 * A.noise1(x * 0.05)); c.lineTo(b.x1 + 8, GY + 7); c.closePath(); c.fill();
    for (let i = 0; i < 420; i++) { const x = lerp(b.x0, b.x1, rnd(i, 12)), l = 7 + rnd(i, 13) * 15, y = GY + 3 - rnd(i, 14) * 5; c.strokeStyle = ['#4f9440', '#7cc05a', '#3f8236'][i % 3]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.15, y - l * 0.6, x + (rnd(i, 15) - 0.5) * l * 0.9, y - l); c.stroke(); }
    c.fillStyle = 'rgba(20,12,6,0.25)'; c.fillRect(b.x0, GY + 5, W, 3);
  }

  defineModule({
    id: 'plants', title: 'Plantele', sub: 'De la sămânță la fruct, și cum își fac singure hrana',
    start: function (api) {
      const ctx = api.ctx; let mode = 'grow', g = 0.05, play = true, light = 0.8, water = 0.7, last = -1;
      const rm = api.row(''), bs = {};
      [['grow', '🌱 Cum crește o plantă'], ['photo', '☀️ Fotosinteza']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rg = api.row(''), rp = api.row('');
      const gs = api.slider(rg, { label: 'Timpul', min: 0, max: 1, step: 0.005, value: g, fmt: (v) => Math.round(v * 120) + ' zile', onInput: (v) => { g = v; play = false; pb.classList.remove('on'); } });
      const pb = api.button(rg, '▶ Crește', () => { play = !play; pb.classList.toggle('on', play); if (play && g >= 1) g = 0; }); pb.classList.add('on');
      api.slider(rp, { label: 'Lumina', min: 0, max: 1, step: 0.01, value: light, fmt: (v) => v < 0.2 ? 'întuneric' : v > 0.7 ? 'mult soare' : 'puțin soare', onInput: (v) => { light = v; } });
      api.slider(rp, { label: 'Apa', min: 0, max: 1, step: 0.01, value: water, fmt: (v) => v < 0.2 ? 'secetă' : v > 0.7 ? 'udată bine' : 'puțină', onInput: (v) => { water = v; } });
      function setMode(m) { mode = m; last = -1; for (const k in bs) bs[k].classList.toggle('on', k === m); rg.style.display = m === 'grow' ? '' : 'none'; rp.style.display = m === 'photo' ? '' : 'none'; if (m === 'photo') api.say('Plantele își fac singure hrana! Frunzele prind <b>lumina Soarelui</b>, iau din aer un gaz numit <b>dioxid de carbon</b>, iar rădăcinile aduc <b>apă</b>. Din ele, frunza face <b>zahăr</b> (hrana plantei) și dă afară <b>oxigen</b>, aerul pe care îl respirăm noi. Asta se numește <b>fotosinteză</b>.'); api.layout(); }
      setMode('grow');
      let hl = 1;                                    /* sănătatea plantei, urmărită lin */
      /* planta întreagă: totul crește continuu cu k (0…1) */
      function plant(cx, gy, k, t, health) {
        const col = mix('#b7a24c', '#4fa848', health), droop = (1 - health) * 0.6;
        const rk = smooth((k - 0.05) / 0.6), sk = smooth((k - 0.12) / 0.62), H = 255 * sk, sw = (Math.sin(t * 1.1) * 4 + A.noise1(t * 0.4) * 3) * sk;
        const sy = gy + 26, TL = 150 * rk, tap = (u) => [cx + Math.sin(u * 5) * 6 * rk + u * 8 * rk, sy + 3 + u * TL], rc = '#e6d8ba';
        /* rădăcinile: întâi cea principală, apoi cele laterale și perișorii */
        if (rk > 0.01) {
          for (let i = 0; i < 9; i++) {
            const a = 0.08 + i * 0.1, lk = smooth((rk - a * 0.75) / 0.3); if (lk <= 0.01) continue;
            const sd = i % 2 ? 1 : -1, p = tap(a), L = (48 + rnd(i, 1) * 56) * lk * (1 - a * 0.3), an = 0.3 + rnd(i, 2) * 0.5, ex = p[0] + sd * L * Math.cos(an), ey = p[1] + L * Math.sin(an), mx = p[0] + sd * L * 0.5 * Math.cos(an), my = p[1] + L * 0.5 * Math.sin(an) - L * 0.08;
            ctx.strokeStyle = 'rgba(232,220,192,0.75)'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
            for (let h = 0; h < 5; h++) { const u = 0.35 + h * 0.15, hx = lerp(mx, ex, (u - 0.35) / 0.6), hy = lerp(my, ey, (u - 0.35) / 0.6), hlen = (5 + rnd(i * 7 + h, 3) * 6) * lk; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + (h % 2 ? 1 : -1) * hlen * 0.6, hy + hlen); ctx.stroke(); }
            tube(ctx, [p, [mx, my], [ex, ey]], 3.4 * lk + 0.8, 0.9, rc, 1);
          }
          const TP = []; for (let i = 0; i <= 8; i++) TP.push(tap(i / 8)); tube(ctx, TP, 6.5 * rk + 2, 1.1, rc, 1.1);
        }
        let out = { top: null, tips: [], tap: tap, rk: rk };
        if (sk > 0.005) {
          const SP = []; for (let i = 0; i <= 8; i++) { const u = i / 8; SP.push([cx + Math.sin(u * 2.6) * 7 * sk + sw * u * u + droop * 46 * u * u * sk, lerp(sy - 3, gy - H, u) + droop * 34 * u * u * u * sk]); }
          const at = (h) => { const u = clamp((h + 23) / (H + 23), 0, 1) * 8, i = Math.min(7, Math.floor(u)), f = u - i; return [lerp(SP[i][0], SP[i + 1][0], f), lerp(SP[i][1], SP[i + 1][1], f)]; };
          /* frunzele adevărate, de jos în sus */
          for (let i = 0; i < 7; i++) {
            const h = 62 + i * 27; if (H < h) continue;
            const lk = smooth((H - h) / 80), sd = i % 2 ? 1 : -1, L = (78 - i * 5.5) * lk, p = at(h), wob = Math.sin(t * 1.3 + i * 1.7) * 0.035, an = sd > 0 ? -0.38 + droop * 1.25 + wob : PI + 0.38 - droop * 1.25 - wob;
            leaf(ctx, p[0], p[1], an, L, i % 2 ? col : sh(col, -0.07)); out.tips.push([p[0] + Math.cos(an) * L * 0.6, p[1] + Math.sin(an) * L * 0.6, lk]);
          }
          /* primele două frunzulițe (cotiledoane) */
          const ck = smooth((k - 0.15) / 0.1) * (1 - 0.55 * smooth((k - 0.5) / 0.3));
          if (ck > 0.01 && H > 6) { const p = at(Math.min(H, 30)), op = smooth((k - 0.17) / 0.12); for (const sd of [-1, 1]) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(-PI / 2 + sd * (0.15 + op * 1.15)); ctx.beginPath(); ctx.ellipse(13 * ck, 0, 13 * ck, 5.2 * ck, 0, 0, TAU); ctx.fillStyle = sh(col, 0.12); ctx.fill(); ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = 1.1; ctx.stroke(); ctx.strokeStyle = rgba(sh(col, 0.5), 0.7); ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(22 * ck, 0); ctx.stroke(); ctx.restore(); } }
          tube(ctx, SP, 3.5 + 7.5 * sk, 3.2, mix(sh(col, -0.1), '#e9e2b8', 1 - smooth(sk * 6)), 1.3);
          out.top = SP[8]; out.SP = SP;
        }
        /* sămânța: se umflă, crapă, apoi rămâne doar coaja */
        seed(ctx, cx - 1, sy, (1 + 0.28 * smooth(k / 0.1)) * (1 - 0.3 * smooth((k - 0.3) / 0.3)), smooth((k - 0.06) / 0.05), 1 - 0.6 * smooth((k - 0.3) / 0.3));
        return out;
      }
      /* floarea, apoi fructul din vârful tulpinii */
      function crown(P, k, t) {
        if (!P.top) return null; const tx = P.top[0], ty = P.top[1];
        const bud = smooth((k - 0.47) / 0.08), open = smooth((k - 0.55) / 0.08), wilt = smooth((k - 0.84) / 0.06), fr = smooth((k - 0.86) / 0.13);
        let fruit = null;
        if (fr > 0.01) { const r = 6 + 31 * fr; fruit = [tx + 6 + r * 0.62, ty + 10 + r * 0.8, r, fr]; ctx.strokeStyle = '#2e6a30'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(fruit[0], ty - 6, fruit[0], fruit[1] - r - 6); ctx.stroke(); ctx.strokeStyle = '#4f9a46'; ctx.lineWidth = 2.6; ctx.stroke(); tomato(ctx, fruit[0], fruit[1], r, smooth((fr - 0.3) / 0.6)); }
        flower(ctx, tx, ty - 3, bud, open, wilt, t);
        return { x: tx, y: ty - 3, open: open, wilt: wilt, fruit: fruit };
      }
      let V = null, bg = null, bgKey = '';
      function background() {
        const dpr = Math.min(2, api.DPR || window.devicePixelRatio || 1), key = [api.W, api.H, dpr, V.k.toFixed(4), Math.round(V.ox), Math.round(V.oy)].join('|');
        if (key === bgKey && bg) return bg;
        if (!bg) bg = document.createElement('canvas');
        bg.width = Math.max(1, Math.round(api.W * dpr)); bg.height = Math.max(1, Math.round(api.H * dpr));
        const c = bg.getContext('2d'); c.save(); c.scale(dpr, dpr); c.translate(V.ox, V.oy); c.scale(V.k, V.k);
        paintScene(c, { x0: -V.ox / V.k - 2, x1: (api.W - V.ox) / V.k + 2, y0: -V.oy / V.k - 2, y1: (api.H - V.oy) / V.k + 2 }); c.restore();
        bgKey = key; return bg;
      }
      return {
        frame: function (dt, t) {
          V = window.Fit(api, 1000, 600);
          ctx.drawImage(background(), 0, 0, api.W, api.H);
          ctx.save(); V.apply(ctx);
          const gy = GY, ls = Math.max(15, A.labelSize(api.unit) / V.k), X0 = -V.ox / V.k - 4, XW = api.W / V.k + 8, Y0 = -V.oy / V.k - 4;
          if (mode === 'grow') {
            if (play) { g = Math.min(1, g + dt * 0.035); gs.set(g); if (g >= 1) { play = false; pb.classList.remove('on'); } }
            const si = STG.filter((s) => g >= s[0]).length - 1; if (si !== last) { last = si; api.say('<b>' + STG[si][1] + '.</b> ' + STG[si][2]); }
            sun(ctx, 880, 72, 34, 1);
            /* florile vecine, de unde vine albina */
            const nb = smooth((g - 0.42) / 0.14);
            if (nb > 0.02) { window.Creatures.draw('flower', ctx, 790, gy + 2, 150 * nb, t, { color: '#ff7fb0', seed: 1 }); window.Creatures.draw('flower', ctx, 868, gy + 2, 104 * nb, t, { color: '#f4d04a', center: '#c8782a', seed: 4 }); }
            const cx = 430, P = plant(cx, gy, g, t, 1), C = crown(P, g, t);
            if (C && C.fruit && C.fruit[3] > 0.6) { const a = smooth((C.fruit[3] - 0.6) / 0.35), f = C.fruit, ix = f[0] + 118, iy = f[1] - 6, R = 40 * a; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(f[0] + f[2] * 0.9, f[1]); ctx.lineTo(ix - R * 1.16, iy); ctx.stroke(); ctx.setLineDash([]); tomatoCut(ctx, ix, iy, R); if (a > 0.9) A.label(ctx, 'semințe', ix, iy + R * 1.16 + ls * 0.95, { size: ls * 0.9, bg: A.LABEL_BG }); }
            /* albina: vine de la floarea vecină, zăbovește pe floare, apoi pleacă */
            if (C && g > 0.66 && g < 0.87) {
              const u = (g - 0.66) / 0.21, inn = smooth(u / 0.4), outt = smooth((u - 0.8) / 0.2), hov = inn * (1 - outt);
              const hx = C.x + 20 + Math.sin(t * 1.7) * 9 * (1.4 - hov), hy = C.y - 24 + Math.cos(t * 2.3) * 6 * (1.4 - hov);
              let bx = lerp(770, hx, inn), by = lerp(gy - 150, hy, inn) - Math.sin(inn * PI) * 40; bx = lerp(bx, 120, outt); by = lerp(by, 110, outt);
              ctx.fillStyle = '#f2c62a'; for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.26; ctx.globalAlpha = hov * 0.9; ctx.beginPath(); ctx.arc(C.x + Math.cos(a) * (8 + i * 2), C.y - 8 + Math.sin(a * 1.3) * 6, 1.8, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
              bee(ctx, bx, by, 40, t, outt > 0.02 || inn < 1 ? -1 : -1);
            }
            A.label(ctx, noEmoji(STG[si][1]), 16, 16 + ls, { size: ls * 1.2, bg: A.LABEL_BG, align: 'left', color: '#ffe08a' });
            /* linia timpului, cu cele șase etape */
            const ty = 566, ts = Math.max(14, 12.5 / V.k), x0 = 80, dx = 168;
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x0 + dx * 5, ty); ctx.stroke();
            let px = x0; STG.forEach((s, i) => { if (g >= s[0]) { const nx = i < 5 ? STG[i + 1][0] : 1; px = x0 + dx * (i + clamp((g - s[0]) / (nx - s[0]), 0, 1) * (i < 5 ? 1 : 0)); } });
            ctx.strokeStyle = '#7fd66a'; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(px, ty); ctx.stroke();
            STG.forEach((s, i) => { const x = x0 + i * dx, on = g >= s[0]; ctx.beginPath(); ctx.arc(x, ty, i === si ? 10 : 7.5, 0, TAU); ctx.fillStyle = on ? '#7fd66a' : '#6a5a4a'; ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); A.text(ctx, noEmoji(s[1]), x, ty + (i % 2 ? ts * 1.25 : -ts * 1.25), { size: ts, color: i === si ? '#ffe08a' : on ? '#ffffff' : 'rgba(255,255,255,0.7)' }); });
          } else {
            const rate = Math.min(light, water); hl = A.damp(hl, clamp(rate * 1.3, 0, 1), 3, dt); const health = hl;
            /* cu puțină lumină se întunecă, cu puțină apă solul se usucă */
            ctx.fillStyle = 'rgba(8,14,44,' + (1 - light) * 0.55 + ')'; ctx.fillRect(X0, Y0, XW, gy + 6 - Y0);
            ctx.fillStyle = water > 0.5 ? 'rgba(20,40,90,' + (water - 0.5) * 0.36 + ')' : 'rgba(236,214,170,' + (0.5 - water) * 0.4 + ')'; ctx.fillRect(X0, gy + 6, XW, 900);
            sun(ctx, 140, 84, 36, light);
            const cx = 500, P = plant(cx, gy, 0.6, t, health); crown(P, 0.6 - (1 - health) * 0.04, t);
            const leafL = P.tips[4] || [cx - 50, gy - 170], leafR = P.tips[1] || [cx + 50, gy - 120], leafO = P.tips[3] || [cx + 50, gy - 170], top = P.top || [cx, gy - 240];
            /* lumina: raze de la Soare la frunze */
            for (let i = 0; i < 3; i++) { const tip = P.tips[i * 2] || leafL; flow(ctx, [[176 + i * 8, 112 + i * 16], [tip[0] - 26, tip[1] - 14 - i * 2]], '#ffd84a', 6, light, t, 60); }
            /* apa: din sol în rădăcini și în sus, prin tulpină */
            flow(ctx, [[cx - 200, gy + 150], [cx - 116, gy + 134], [cx - 46, gy + 98]], '#4aa8f0', 7, water, t, 40);
            flow(ctx, [[cx - 34, gy + 58], [cx - 38, gy - 20], [cx - 36, gy - 96]], '#4aa8f0', 6, water, t, 40);
            const SPs = P.SP ? A.pathSampler([P.tap(0.9), P.tap(0.5), P.tap(0), P.SP[2], P.SP[5], P.SP[8]], false, 12) : null;
            if (SPs) for (let i = 0; i < 7; i++) { const u = (t * 0.1 * (0.3 + water) + i / 7) % 1, q = SPs.at(u), a = water * Math.sin(u * PI); ctx.fillStyle = 'rgba(120,200,255,' + a + ')'; ctx.strokeStyle = 'rgba(20,80,160,' + a + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q.x, q.y, 3.4, 0, TAU); ctx.fill(); ctx.stroke(); }
            /* dioxidul de carbon intră în frunze, oxigenul iese */
            flow(ctx, [[cx + 330, gy - 86], [cx + 200, gy - 92], [leafR[0] + 30, leafR[1] + 2]], '#c9d2e0', 7, 0.92, t, 34);
            flow(ctx, [[leafO[0] + 26, leafO[1] - 16], [cx + 200, gy - 236], [cx + 318, gy - 252]], '#5fe0b0', 7, 0.25 + rate * 0.75, t, 20 + 50 * rate);
            const fs = ls * 0.95;
            A.label(ctx, 'lumină', 262, 150 + fs * 0.9, { size: fs, bg: A.LABEL_BG, color: '#ffe36a' });
            A.label(ctx, 'dioxid de carbon (CO₂)', Math.min(cx + 330, 1000 - fs * 6.4), gy - 86 + fs * 1.5, { size: fs, bg: A.LABEL_BG, color: '#e3e9f4' });
            A.label(ctx, 'oxigen (O₂)', Math.min(cx + 330, 1000 - fs * 3.6), gy - 252 + fs * 1.5, { size: fs, bg: A.LABEL_BG, color: '#8ff0c8' });
            A.label(ctx, 'rădăcinile beau apă', Math.max(fs * 5.4, cx - 230), gy + 150 + fs * 1.4, { size: fs, bg: A.LABEL_BG, color: '#9fd4ff' });
            /* rețeta fotosintezei */
            const lx = 780, ly = 508, cw = Math.min(430, fs * 15.5), ch = fs * 5.6; A.panel(ctx, lx - cw / 2, ly - ch / 2, cw, ch, { r: 14 });
            A.text(ctx, 'lumină + apă + CO₂', lx, ly - fs * 1.75, { size: fs, halo: false });
            ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = Math.max(2, fs * 0.14); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly - fs * 1.05); ctx.lineTo(lx, ly - fs * 0.35); ctx.stroke(); ctx.beginPath(); ctx.moveTo(lx, ly - fs * 0.1); ctx.lineTo(lx - fs * 0.34, ly - fs * 0.56); ctx.lineTo(lx + fs * 0.34, ly - fs * 0.56); ctx.closePath(); ctx.fill();
            A.text(ctx, 'zahăr (hrană) + oxigen', lx, ly + fs * 0.75, { size: fs, color: '#b0ffcc', halo: false });
            A.meter(ctx, lx - cw * 0.36, ly + fs * 1.7, cw * 0.72, Math.max(10, fs * 0.5), rate, '#4ade80');
            A.label(ctx, health > 0.6 ? 'Planta e sănătoasă și verde' : health > 0.3 ? 'Planta crește încet' : 'Planta se ofilește: are nevoie de ' + (light < water ? 'lumină' : 'apă'), 590, 14 + ls, { size: ls * 1.05, bg: A.LABEL_BG, color: health > 0.6 ? '#b0ffcc' : health > 0.3 ? '#ffe08a' : '#ffb4a0' });
          }
          ctx.restore();
        }
      };
    }
  });
})();
