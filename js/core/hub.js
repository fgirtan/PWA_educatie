/* ============================================================
   TABLOUL — meniul principal e o singură ilustrație: o secțiune prin lume.
   Cerul = Spațiul · copilul cu „ecranul de radiografie” = Corpul omenesc ·
   atelierul = Cum funcționează · solul tăiat = Planeta Pământ.
   Fundalul se pictează o dată (la redimensionare); se mișcă doar ce e viu:
   stelele, inelul, inima, roțile, avionul, magma. Zona atinsă prinde viață.
   ============================================================ */
(function () {
  const A = window.Art, TAU = Math.PI * 2, { lerp, clamp } = A;
  const P = { night: '#121638', indigo: '#262758', plum: '#54356b', wine: '#8f4468', coral: '#d9654f', apricot: '#f29b5b', gold: '#f8c56f', cream: '#fdf0cf', ink: '#17152b', teal: '#1f5c5a', moss: '#3f7a4a', leaf: '#6fa24c', deep: '#143f43', brick: '#b94a3b', steel: '#a9bcc4', soil: ['#8a4f33', '#b06f3f', '#d09a56', '#7a4a4a', '#4b3148', '#2f2140'] };
  let cv, ctx, W = 0, H = 0, D = 1, L = null, back = null, raf = 0, last = 0, T = 0, dirty = true;
  const hot = { space: 0, body: 0, how: 0, earth: 0 }; let want = null;
  const spinA = { v: 0 };

  const grain = (c, x0, y0, x1, y1, d, l) => A.grainFill(c, x0, y0, x1, y1, { dark: d, light: l });
  function disc(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }
  function curve(c, pts, yb) { c.beginPath(); c.moveTo(pts[0][0], yb); c.lineTo(pts[0][0], pts[0][1]); A.smoothPath(c, pts, false, 0.5); }
  function land(c, fn, yb, col, d, l, y0, y1) { c.beginPath(); c.moveTo(-4, yb); for (let x = -4; x <= W + 8; x += 6) c.lineTo(x, fn(x)); c.lineTo(W + 8, yb); c.closePath(); c.fillStyle = col; c.fill(); if (d || l) grain(c, 0, y0, 0, y1, d, l); }
  function spark(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.28 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }

  function layout() {
    const wide = W > 820 && W > H * 1.05, u = wide ? Math.min(H / 700, W / 1120) : Math.min(W / 400, H / 640), gy = wide ? H * 0.735 : H * 0.75;
    const g = (x) => gy + Math.sin(x / W * 2.6 + 0.5) * 16 * u - 20 * u * Math.exp(-Math.pow((x - W * (wide ? 0.49 : 0.27)) / (150 * u), 2));
    L = wide ? { wide, u, gy, g, planet: [W * 0.235, H * 0.41, 84 * u], kid: [W * 0.475, 265 * u], shop: [W * 0.795, 1.05 * u], moon: [W * 0.945, H * 0.3, 25 * u], sun: [W * 0.5, gy], volc: W * 0.075, plane: H * 0.02 }
      : { wide, u, gy, g, planet: [W * 0.76, H * 0.245, 46 * u], kid: [W * 0.25, 176 * u], shop: [W * 0.735, 0.56 * u], moon: [W * 0.94, H * 0.15, 11 * u], sun: [W * 0.4, gy], volc: -W, plane: H * 0.375 };
  }

  /* ---------- fundalul pictat ---------- */
  function paintBack() {
    layout(); const c0 = back || (back = document.createElement('canvas')); c0.width = Math.round(W * D); c0.height = Math.round(H * D); const c = c0.getContext('2d'); c.scale(D, D);
    const { u, gy, g } = L;
    /* cerul: cercuri de lumină în jurul soarelui care apune, ca pe un afiș tipărit în straturi */
    c.fillStyle = P.night; c.fillRect(0, 0, W, H); const R = L.wide ? Math.hypot(W * 0.5, gy) : gy * 1.02, sx = L.sun[0], sy = L.sun[1] + 20 * u;
    [[0.93, '#1a1c48'], [0.79, P.indigo], [0.655, '#3b2d63'], [0.53, P.plum], [0.415, '#733c6c'], [0.315, P.wine], [0.235, '#b8535c'], [0.17, P.coral], [0.115, P.apricot]].forEach(([k, col]) => { disc(c, sx, sy, R * k, col); grain(c, sx, sy - R * k, sx, sy, 0, 0.1); });
    disc(c, sx, sy - 6 * u, R * 0.062, P.cream);
    c.beginPath(); c.rect(0, 0, W, gy + 30 * u); grain(c, 0, gy, 0, -H * 0.1, 0.34, 0);
    /* stele fixe */
    let s = 91; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (L.wide ? 210 : 120); i++) { const x = rnd() * W, y = Math.pow(rnd(), 1.4) * gy * 0.72, dd = Math.hypot(x - sx, y - sy) / R; if (dd < 0.45) continue; c.globalAlpha = clamp((dd - 0.4) * 2.2, 0.15, 0.95); disc(c, x, y, (0.5 + Math.pow(rnd(), 3) * 1.5) * Math.max(0.8, u), rnd() < 0.2 ? P.gold : P.cream); } c.globalAlpha = 1;
    /* Carul Mare, desenat ca pe hărțile vechi */
    const bx = L.wide ? W * 0.53 : W * 0.43, by = L.wide ? H * 0.055 : H * 0.155, bs = (L.wide ? 1 : 0.62) * u, B = [[0, 22], [34, 8], [62, 18], [94, 26], [104, 58], [152, 60], [162, 20]].map((p) => [bx + p[0] * bs, by + p[1] * bs]);
    c.strokeStyle = 'rgba(248,197,111,0.6)'; c.lineWidth = 1.3 * Math.max(1, u); c.setLineDash([5 * u, 4 * u]); c.beginPath(); B.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineTo(B[3][0], B[3][1]); c.stroke(); c.setLineDash([]); B.forEach((p) => spark(c, p[0], p[1], 5.5 * u, P.cream));
    /* luna */
    const [mx, my, mr] = L.moon; disc(c, mx, my, mr, '#f3e3bd'); grain(c, mx - mr, my - mr, mx + mr, my + mr, 0.45, 0.3); c.fillStyle = 'rgba(120,90,110,0.35)';[[-0.3, -0.25, 0.22], [0.25, 0.1, 0.28], [-0.2, 0.42, 0.16], [0.35, -0.42, 0.12]].forEach((q) => { c.beginPath(); c.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); c.fill(); });
    /* munți și dealuri */
    const ridge = (amp, f, sd) => (x) => gy - amp * u * (0.55 + 0.75 * Math.abs(A.noise1(x / W * f + sd)) + 0.12 * A.noise1(x / W * f * 5 + sd));
    land(c, ridge(86, 7, 3.3), gy + 40 * u, '#6b3560', 0.3, 0.18, gy - 130 * u, gy + 20 * u);
    land(c, ridge(58, 9, 8.1), gy + 40 * u, '#41305c', 0.32, 0.12, gy - 90 * u, gy + 20 * u);
    if (L.wide) volcano(c);
    land(c, (x) => gy - 20 * u - 22 * u * (0.5 + 0.5 * Math.sin(x / W * 9 + 1)), gy + 60 * u, P.deep, 0.3, 0.1, gy - 60 * u, gy + 20 * u);
    for (let i = 0; i < (L.wide ? 26 : 12); i++) { const x = rnd() * W; if (L.wide && Math.abs(x - L.kid[0]) < 90 * u) continue; fir(c, x, gy - 14 * u - 18 * u * (0.5 + 0.5 * Math.sin(x / W * 9 + 1)), (26 + rnd() * 26) * u, i % 2 ? '#1c4d4d' : '#235a52'); }
    strata(c, rnd);
    if (L.wide) { oak(c, W * 0.315, g(W * 0.315) + 3 * u, 128 * u); oak(c, W * 0.965, g(W * 0.965) + 3 * u, 92 * u); } else oak(c, W * 0.03, g(0) + 3 * u, 74 * u);
    workshop(c); dirty = false;
  }
  function fir(c, x, y, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - h); for (let i = 1; i <= 4; i++) { c.lineTo(x + h * 0.085 * i, y - h * (1 - i * 0.24)); c.lineTo(x + h * 0.05 * i, y - h * (1 - i * 0.24)); } for (let i = 4; i >= 1; i--) { c.lineTo(x - h * 0.05 * i, y - h * (1 - i * 0.24)); c.lineTo(x - h * 0.085 * i, y - h * (1 - i * 0.24)); } c.closePath(); c.fill(); grain(c, x - h * 0.3, 0, x + h * 0.4, 0, 0.4, 0.1); c.fillRect(x - h * 0.03, y - h * 0.05, h * 0.06, h * 0.12); }
  function oak(c, x, y, h) {
    c.fillStyle = '#5a3530'; c.beginPath(); c.moveTo(x - h * 0.07, y); c.quadraticCurveTo(x - h * 0.02, y - h * 0.3, x - h * 0.05, y - h * 0.6); c.lineTo(x + h * 0.05, y - h * 0.6); c.quadraticCurveTo(x + h * 0.03, y - h * 0.3, x + h * 0.09, y); c.closePath(); c.fill(); grain(c, x - h * 0.06, 0, x + h * 0.08, 0, 0.5, 0.1);
    [[0, -0.62, 0.3, '#2f6b46'], [-0.24, -0.55, 0.2, '#37784a'], [0.25, -0.58, 0.21, '#2c6443'], [-0.1, -0.8, 0.23, '#4a8a4c'], [0.14, -0.84, 0.19, '#418049']].forEach((b, i) => { A.blob(c, x + b[0] * h, y + b[1] * h, b[2] * h, 0, { seed: i * 3 + 1, amp: 0.22, points: 11 }); c.fillStyle = b[3]; c.fill(); grain(c, x + (b[0] - b[2] * 0.5) * h, y + (b[1] - b[2]) * h, x + (b[0] + b[2] * 0.5) * h, y + (b[1] + b[2]) * h, 0.5, 0.34); });
  }
  function volcano(c) {
    const { u, gy } = L, x = L.volc, h = 168 * u, w = 150 * u, y = gy - 4 * u;
    c.beginPath(); c.moveTo(x - w, y + 20 * u); c.bezierCurveTo(x - w * 0.5, y - h * 0.25, x - w * 0.28, y - h * 0.7, x - w * 0.17, y - h); c.quadraticCurveTo(x, y - h * 0.93, x + w * 0.17, y - h); c.bezierCurveTo(x + w * 0.3, y - h * 0.7, x + w * 0.5, y - h * 0.25, x + w, y + 20 * u); c.closePath(); c.fillStyle = '#5c3a4f'; c.fill(); grain(c, x - w * 0.5, 0, x + w * 0.6, 0, 0.6, 0.25);
    c.fillStyle = '#e8603c'; c.beginPath(); c.moveTo(x - w * 0.15, y - h * 0.985); c.quadraticCurveTo(x, y - h * 0.92, x + w * 0.15, y - h * 0.985); c.quadraticCurveTo(x + w * 0.16, y - h * 0.8, x + w * 0.24, y - h * 0.58); c.quadraticCurveTo(x + w * 0.1, y - h * 0.72, x + w * 0.05, y - h * 0.5); c.quadraticCurveTo(x - w * 0.02, y - h * 0.74, x - w * 0.1, y - h * 0.66); c.closePath(); c.fill(); grain(c, 0, y - h, 0, y - h * 0.5, 0, 0.5);
  }
  /* solul tăiat: straturi, fosile, rădăcini, magmă */
  function strata(c, rnd) {
    const { u, gy, g } = L, dep = H - gy, w1 = (k, a, f, sd) => (x) => gy + 24 * u + dep * k + A.noise1(x / W * f + sd) * a * u;
    land(c, g, H + 4, '#3c7a44', 0, 0.25, gy - 30 * u, gy + 30 * u);
    land(c, (x) => g(x) + 11 * u + A.noise1(x / (34 * u)) * 3 * u, H + 4, P.soil[0], 0.42, 0.06, gy, gy + dep * 0.45);
    [[0.14, 10, 6, 1, 1], [0.34, 12, 5, 4, 2], [0.56, 11, 7, 9, 3], [0.74, 12, 6, 12, 4]].forEach(([k, a, f, sd, i]) => land(c, w1(k, a, f, sd), H + 4, P.soil[i], 0.38, 0.16, gy + 20 * u + dep * k, gy + dep * (k + 0.42)));
    /* pietre în straturi */
    for (let i = 0; i < (L.wide ? 90 : 44); i++) { const x = rnd() * W, k = 0.08 + rnd() * 0.85, y = gy + 26 * u + dep * k, r = (2 + rnd() * 6) * u; c.fillStyle = A.rgba(k < 0.35 ? '#5f3527' : '#f3c988', k < 0.35 ? 0.5 : 0.22); c.beginPath(); c.ellipse(x, y, r * 1.5, r * 0.8, rnd() * 0.8 - 0.4, 0, TAU); c.fill(); }
    /* fire de iarbă pe margine */
    c.strokeStyle = '#58964c'; c.lineWidth = 1.6 * u; c.lineCap = 'round'; c.beginPath(); for (let x = 2; x < W; x += 7 * u + rnd() * 9 * u) { const y = g(x) + 3 * u, h = (4 + rnd() * 9) * u; c.moveTo(x, y); c.quadraticCurveTo(x + 1 * u, y - h * 0.6, x + (rnd() - 0.4) * 6 * u, y - h); } c.stroke();
    /* camera magmatică și coșul spre vulcan */
    if (L.wide) { const x = L.volc, y = H + 6 * u; c.fillStyle = '#e8603c'; c.beginPath(); c.moveTo(x - 7 * u, gy - 20 * u); c.lineTo(x + 7 * u, gy - 20 * u); c.quadraticCurveTo(x + 8 * u, gy + dep * 0.5, x + 120 * u, H - 22 * u); c.lineTo(x + 170 * u, y); c.lineTo(-10, y); c.lineTo(-10, H - 30 * u); c.quadraticCurveTo(x - 10 * u, gy + dep * 0.5, x - 7 * u, gy - 20 * u); c.closePath(); c.fill(); grain(c, 0, H + 8 * u, 0, gy - 24 * u, 0, 0.8); }
    /* fosile */
    const bone = '#f6e6c4'; c.lineCap = 'round'; c.lineJoin = 'round';
    const fx = L.wide ? W * 0.66 : W * 0.6, fy = gy + dep * (L.wide ? 0.62 : 0.5), fs = (L.wide ? 1.22 : 0.62) * u; fossil(c, fx, fy, fs, bone);
    ammon(c, L.wide ? W * 0.525 : W * 0.9, gy + dep * (L.wide ? 0.8 : 0.72), (L.wide ? 25 : 15) * u, bone); ammon(c, L.wide ? W * 0.945 : W * 0.14, gy + dep * (L.wide ? 0.42 : 0.8), (L.wide ? 17 : 10) * u, '#e9b273');
    /* cristale */
    const gx = L.wide ? W * 0.865 : W * 0.95, yy = H - 2;[[-26, 44, -0.25, '#7fb7c4'], [0, 62, 0.02, '#a8d6d6'], [24, 40, 0.3, '#5f9db3'], [-46, 24, -0.5, '#8cc5cd']].forEach(([dx, h, a, col]) => { c.save(); c.translate(gx + dx * u, yy); c.rotate(a); c.beginPath(); c.moveTo(-10 * u, 4); c.lineTo(-10 * u, -h * u * 0.72); c.lineTo(0, -h * u); c.lineTo(10 * u, -h * u * 0.72); c.lineTo(10 * u, 4); c.closePath(); c.fillStyle = col; c.fill(); grain(c, -10 * u, 0, 12 * u, 0, 0.45, 0.3); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(-2 * u, 2); c.lineTo(-2 * u, -h * u * 0.7); c.lineTo(0, -h * u); c.stroke(); c.restore(); });
    /* rădăcini */
    c.strokeStyle = '#5a3530'; const rx = L.wide ? W * 0.315 : W * 0.03;[[-34, 46, 5], [-12, 62, 6], [16, 54, 5], [40, 34, 4]].forEach(([dx, dy, lw]) => { c.lineWidth = lw * u * 0.7; c.beginPath(); c.moveTo(rx + dx * 0.1 * u, g(rx) + 4 * u); c.quadraticCurveTo(rx + dx * 0.9 * u, g(rx) + dy * 0.4 * u, rx + dx * u, g(rx) + dy * u); c.stroke(); });
  }
  function ammon(c, x, y, r, col) { c.save(); c.translate(x, y); c.strokeStyle = col; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU * 2.4, q = r * Math.exp(-i * 0.045); c.lineWidth = Math.max(1, q * 0.13); c.beginPath(); c.moveTo(Math.cos(a) * q * 0.66, Math.sin(a) * q * 0.66); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); c.stroke(); } c.restore(); }
  /* scheletul unui dinozaur culcat în strat */
  function fossil(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; const sp = (t) => [-150 + t * 290, 8 - Math.sin(t * Math.PI * 0.95) * 34 + Math.pow(t, 3) * -14];
    for (let i = 0; i <= 34; i++) { const t = i / 34, p = sp(t), q = 1.6 + Math.sin(Math.PI * clamp(t * 1.05, 0, 1)) * 3.2; c.beginPath(); c.ellipse(p[0], p[1], 3, q, 0, 0, TAU); c.fill(); }
    c.lineWidth = 2.6; for (let i = 0; i < 9; i++) { const t = 0.5 + i * 0.035, p = sp(t), l = 30 - Math.abs(i - 4) * 3; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - 9, p[1] + l * 0.6, p[0] + 3, p[1] + l); c.stroke(); }
    c.lineWidth = 6; c.beginPath(); c.moveTo(-18, -22); c.lineTo(8, 10); c.lineTo(-14, 32); c.lineTo(-4, 46); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-34, 8); c.lineTo(-22, 34); c.lineTo(-36, 44); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-4, 46); c.lineTo(12, 47); c.moveTo(-4, 46); c.lineTo(10, 53); c.moveTo(-36, 44); c.lineTo(-22, 50); c.moveTo(74, -6); c.lineTo(84, 10); c.lineTo(94, 6); c.stroke();
    /* craniul */
    c.translate(138, -12); c.beginPath(); c.moveTo(-6, -10); c.quadraticCurveTo(10, -24, 32, -16); c.quadraticCurveTo(58, -12, 66, -2); c.quadraticCurveTo(66, 6, 58, 7); c.lineTo(20, 8); c.lineTo(4, 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(2, 15); c.lineTo(22, 12); c.lineTo(58, 16); c.quadraticCurveTo(54, 24, 34, 24); c.quadraticCurveTo(12, 26, 2, 15); c.fill();
    c.fillStyle = P.soil[2]; c.beginPath(); c.ellipse(17, -8, 5, 4.5, 0, 0, TAU); c.ellipse(36, -6, 6, 3.6, 0.2, 0, TAU); c.fill(); c.fillStyle = col; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(22 + i * 5.6, 7); c.lineTo(24.6 + i * 5.6, 13); c.lineTo(27 + i * 5.6, 7); c.fill(); }
    c.restore();
  }
  /* atelierul: acoperiș în dinți de ferăstrău, perete de cărămidă, vitrină cu mecanismul */
  function workshop(c) {
    const [x, k] = L.shop, y = L.g(x) + 6 * L.u; c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = '#6d3240'; c.fillRect(104, -262, 26, 120); grain(c, 104, 0, 134, 0, 0.6, 0.2); c.fillStyle = '#f3dfb4'; c.fillRect(100, -268, 34, 9);
    c.beginPath(); c.rect(-150, -140, 300, 142); c.fillStyle = P.brick; c.fill(); grain(c, -150, -200, 130, 30, 0.45, 0.22);
    c.strokeStyle = 'rgba(70,20,35,0.32)'; c.lineWidth = 1.4; c.beginPath(); for (let j = 0; j < 12; j++) { const yy = -140 + j * 12; c.moveTo(-150, yy); c.lineTo(150, yy); for (let i = 0; i < 13; i++) { const xx = -150 + i * 25 + (j % 2) * 12.500; if (xx < 150) { c.moveTo(xx, yy); c.lineTo(xx, yy + 12); } } } c.stroke();
    for (let i = 0; i < 3; i++) { const a = -156 + i * 104; c.beginPath(); c.moveTo(a, -136); c.lineTo(a, -196); c.lineTo(a + 104, -136); c.closePath(); c.fillStyle = '#2f3f66'; c.fill(); grain(c, a, -200, a + 80, -120, 0.4, 0.25); c.beginPath(); c.moveTo(a + 7, -140); c.lineTo(a + 7, -181); c.lineTo(a + 34, -165); c.lineTo(a + 34, -140); c.closePath(); c.fillStyle = P.gold; c.fill(); grain(c, 0, -185, 0, -130, 0, 0.5); }
    c.fillStyle = '#f3dfb4'; c.fillRect(-158, -140, 316, 9);
    /* vitrina */
    A.roundRectPath(c, -128, -118, 192, 106, 4); c.fillStyle = '#f3dfb4'; c.fill(); A.roundRectPath(c, -122, -112, 180, 94, 2); c.fillStyle = '#1c2f4e'; c.fill(); grain(c, 0, -30, 0, -160, 0.4, 0);
    c.fillStyle = 'rgba(248,197,111,0.2)'; c.beginPath(); c.moveTo(-40, -112); c.lineTo(-104, -18); c.lineTo(30, -18); c.closePath(); c.fill();
    /* ușa */
    c.fillStyle = '#f3dfb4'; c.fillRect(80, -96, 54, 98); c.fillStyle = '#235a5a'; c.fillRect(85, -91, 44, 93); c.beginPath(); c.rect(85, -91, 44, 93); grain(c, 85, 0, 135, 0, 0.5, 0.2); c.fillStyle = P.gold; c.fillRect(92, -84, 30, 26); disc(c, 122, -44, 3, P.gold); c.restore();
  }
  function gear(c, x, y, r, n, a, col, hub) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); const st = TAU / n; for (let i = 0; i < n; i++) { const b = i * st; c.lineTo(Math.cos(b - st * 0.27) * r * 0.9, Math.sin(b - st * 0.27) * r * 0.9); c.lineTo(Math.cos(b - st * 0.16) * r * 1.1, Math.sin(b - st * 0.16) * r * 1.1); c.lineTo(Math.cos(b + st * 0.16) * r * 1.1, Math.sin(b + st * 0.16) * r * 1.1); c.lineTo(Math.cos(b + st * 0.27) * r * 0.9, Math.sin(b + st * 0.27) * r * 0.9); } c.closePath();
    for (let i = 0; i < 5; i++) { const b = i / 5 * TAU; c.moveTo(Math.cos(b) * r * 0.52 + r * 0.17, Math.sin(b) * r * 0.52); c.arc(Math.cos(b) * r * 0.52, Math.sin(b) * r * 0.52, r * 0.17, 0, TAU, true); }
    c.fillStyle = col; c.fill(); c.rotate(-a); grain(c, -r, -r, r, r, 0.45, 0.3); disc(c, 0, 0, r * 0.2, hub || P.ink); disc(c, 0, 0, r * 0.08, P.cream); c.restore();
  }

  /* ---------- copilul cu ecranul de radiografie ---------- */
  function kid(c, x, y, h, t) {
    const k = h / 200, e = hot.body, skin = '#eda978', skd = '#cf8058', hair = '#4a2530', br = Math.sin(t * 1.5) * 0.8; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(20,20,40,0.28)'; c.beginPath(); c.ellipse(4, 1, 44, 6, 0, 0, TAU); c.fill();
    /* picioare */
    [[-13, -1], [13, 1]].forEach(([dx, s]) => { c.strokeStyle = skin; c.lineWidth = 15; c.beginPath(); c.moveTo(dx, -52); c.lineTo(dx + s * 2, -16); c.stroke(); c.strokeStyle = '#f6ecd6'; c.lineWidth = 15.500; c.beginPath(); c.moveTo(dx + s * 2, -19); c.lineTo(dx + s * 2, -12); c.stroke(); c.beginPath(); c.moveTo(dx + s * 2 - 9, 0); c.lineTo(dx + s * 2 - 9, -9); c.quadraticCurveTo(dx + s * 2, -15, dx + s * 2 + 8, -10); c.quadraticCurveTo(dx + s * 2 + 8 + (s > 0 ? 9 : 2), -6, dx + s * 2 + 8 + (s > 0 ? 8 : 2), 0); c.closePath(); c.fillStyle = '#d8453c'; c.fill(); grain(c, 0, -14, 0, 4, 0.4, 0.2); });
    /* pantaloni scurți */
    c.beginPath(); c.moveTo(-25, -84); c.lineTo(25, -84); c.lineTo(27, -43); c.lineTo(3, -43); c.lineTo(0, -58); c.lineTo(-3, -43); c.lineTo(-27, -43); c.closePath(); c.fillStyle = '#254b7a'; c.fill(); grain(c, -20, -90, 20, -36, 0.5, 0.15);
    /* tricou */
    c.beginPath(); c.moveTo(-15, -126 + br); c.quadraticCurveTo(-31, -123 + br, -32, -106); c.lineTo(-26, -78); c.lineTo(26, -78); c.lineTo(32, -106); c.quadraticCurveTo(31, -123 + br, 15, -126 + br); c.closePath(); c.fillStyle = '#f0b443'; c.fill(); grain(c, -20, -130, 20, -72, 0.4, 0.3);
    /* ecranul: coaste, plămâni, inimă care bate */
    const sx = -31, sy = -119 + br, sw = 62, sh = 53; A.roundRectPath(c, sx - 4, sy - 4, sw + 8, sh + 8, 5); c.fillStyle = '#f3ead2'; c.fill(); grain(c, 0, sy - 6, 0, sy + sh + 8, 0.35, 0); A.roundRectPath(c, sx, sy, sw, sh, 2.5); c.fillStyle = '#12393f'; c.fill(); grain(c, 0, sy + sh, 0, sy - 20, 0.45, 0);
    c.save(); A.roundRectPath(c, sx, sy, sw, sh, 2.5); c.clip(); c.translate(0, sy);
    c.fillStyle = 'rgba(126,196,190,0.28)'; c.beginPath(); c.ellipse(-13, 26, 11, 19, 0.1, 0, TAU); c.ellipse(13, 26, 11, 19, -0.1, 0, TAU); c.fill();
    c.strokeStyle = '#e9f4e6'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, 56); c.stroke(); c.lineWidth = 2.3; for (let i = 0; i < 5; i++) { const yy = 8 + i * 8.5, w = 17 + Math.sin((i + 0.6) / 5 * Math.PI) * 9; c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(-w * 0.7, yy - 5, -w * 1.15, yy + 4, -w * 0.72, yy + 9); c.moveTo(0, yy); c.bezierCurveTo(w * 0.7, yy - 5, w * 1.15, yy + 4, w * 0.72, yy + 9); c.stroke(); } c.lineWidth = 2.8; c.beginPath(); c.moveTo(-24, 3); c.quadraticCurveTo(-10, 0, 0, 5); c.quadraticCurveTo(10, 0, 24, 3); c.stroke();
    const ph = (t * (1.1 + e * 0.7)) % 1, pu = Math.exp(-Math.pow((ph - 0.12) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.32) / 0.07, 2)), q = 1 + pu * 0.13; c.translate(5, 27); c.fillStyle = 'rgba(255,90,80,' + (0.18 + 0.25 * pu) + ')'; c.beginPath(); c.arc(0, 0, 15 * q, 0, TAU); c.fill(); c.scale(q * 0.62, q * 0.62); c.beginPath(); c.moveTo(0, 17); c.bezierCurveTo(-22, 2, -14, -16, 0, -7); c.bezierCurveTo(14, -16, 22, 2, 0, 17); c.fillStyle = '#f0503f'; c.fill(); grain(c, -8, -12, 8, 18, 0.35, 0.35); c.restore();
    /* brațe care țin rama */
    c.strokeStyle = '#f0b443'; c.lineWidth = 15; c.beginPath(); c.moveTo(-27, -115 + br); c.lineTo(-40, -99 + br); c.moveTo(27, -115 + br); c.lineTo(40, -99 + br); c.stroke(); c.strokeStyle = skin; c.lineWidth = 11; c.beginPath(); c.moveTo(-41, -97 + br); c.lineTo(-37, -84 + br); c.moveTo(41, -97 + br); c.lineTo(37, -84 + br); c.stroke(); disc(c, -34, -81 + br, 7.5, skin); disc(c, 34, -81 + br, 7.5, skin); c.strokeStyle = skd; c.lineWidth = 1.5; c.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { c.moveTo(s * 28, -83 + i * 4 + br); c.lineTo(s * 33, -83 + i * 4 + br); } c.stroke();
    /* capul, privind spre stele */
    const ta = -0.09 + Math.sin(t * 0.6) * 0.03; c.translate(0, -126 + br); c.fillStyle = skd; c.fillRect(-7, -9, 14, 13); c.rotate(ta); c.translate(0, -33);
    disc(c, -30, 5, 7.5, skin); disc(c, 30, 5, 7.5, skin); c.beginPath(); c.moveTo(-30, -4); c.bezierCurveTo(-31, -36, 31, -36, 30, -4); c.bezierCurveTo(31, 20, 16, 30, 0, 30); c.bezierCurveTo(-16, 30, -31, 20, -30, -4); c.fillStyle = skin; c.fill(); grain(c, -18, -30, 20, 34, 0.24, 0.3);
    c.beginPath(); c.moveTo(-32, 0); c.bezierCurveTo(-40, -34, -14, -46, 2, -40); c.quadraticCurveTo(0, -50, 12, -50); c.quadraticCurveTo(10, -44, 15, -40); c.bezierCurveTo(36, -34, 36, -12, 32, 1); c.quadraticCurveTo(27, -8, 25, -15); c.quadraticCurveTo(10, -11, -1, -21); c.quadraticCurveTo(-9, -11, -24, -12); c.quadraticCurveTo(-30, -7, -32, 0); c.fillStyle = hair; c.fill(); grain(c, -20, -46, 20, 4, 0.35, 0.22);
    const bl = (t % 4.3) < 0.13 ? 0.12 : 1; c.fillStyle = '#fffaf0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 12, 2, 6.6, 7.6 * bl, 0, 0, TAU); c.fill(); } c.fillStyle = '#2b1a2b'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 12 - 1.8, 2 - 2.4 * bl, 4.1, 4.6 * bl, 0, 0, TAU); c.fill(); } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 12 - 3, 2 - 4.2 * bl, 1.5 * bl, 0, TAU); c.fill(); }
    c.strokeStyle = hair; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-18, -9); c.quadraticCurveTo(-13, -12.500, -7, -10); c.moveTo(18, -9); c.quadraticCurveTo(13, -12.500, 7, -10); c.stroke(); c.strokeStyle = skd; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-1.5, 9); c.quadraticCurveTo(2, 12, 4, 9); c.stroke();
    c.fillStyle = 'rgba(224,90,70,0.34)'; c.beginPath(); c.ellipse(-19, 13, 6.5, 4.2, 0, 0, TAU); c.ellipse(19, 13, 6.5, 4.2, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-9, 16); c.quadraticCurveTo(0, 20, 9, 16); c.quadraticCurveTo(6, 26, 0, 26); c.quadraticCurveTo(-6, 26, -9, 16); c.fillStyle = '#8a2b38'; c.fill(); c.beginPath(); c.ellipse(0, 24, 4.5, 2.3, 0, 0, TAU); c.fillStyle = '#ef8d80'; c.fill(); c.restore();
  }
  function planet(c, t) {
    const [x, y, r0] = L.planet, e = hot.space, r = r0 * (1 + e * 0.05), tl = -0.36 + Math.sin(t * 0.25) * 0.02, rg = (f) => { c.save(); c.translate(x, y); c.rotate(tl); for (const [a, lw, col] of [[1.98, 0.17, '#f2c883'], [1.66, 0.2, '#d98a62'], [1.42, 0.08, '#f6e0b0']]) { c.beginPath(); c.ellipse(0, 0, r * a, r * a * (0.27 + e * 0.03), 0, f ? 0 : Math.PI, f ? Math.PI : TAU); c.strokeStyle = col; c.lineWidth = r * lw * (f ? 0.62 : 0.5); c.stroke(); } c.restore(); };
    rg(0); c.save(); c.translate(x, y); c.rotate(tl); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#e58a55'; c.fill(); c.save(); c.clip(); [[-0.98, 0.3, '#c9603f'], [-0.56, 0.16, '#f5c27c'], [-0.3, 0.2, '#db7449'], [0.02, 0.24, '#f8d69c'], [0.4, 0.14, '#cf6743'], [0.68, 0.4, '#b04f43']].forEach((b, i) => { c.beginPath(); c.moveTo(-r, b[0] * r); for (let q = -1; q <= 1.02; q += 0.1) c.lineTo(q * r, b[0] * r + Math.sin(q * 5 + i * 2 + t * 0.3) * r * 0.025); for (let q = 1; q >= -1.02; q -= 0.1) c.lineTo(q * r, (b[0] + b[1]) * r + Math.sin(q * 4 + i * 3 + t * 0.35) * r * 0.03); c.closePath(); c.fillStyle = b[2]; c.fill(); }); c.fillStyle = 'rgba(60,20,50,0.28)'; c.beginPath(); c.ellipse(0, r * 0.1, r * 1.9, r * 0.56, 0, 0, TAU); c.ellipse(0, r * 0.02, r * 1.9, r * 0.43, 0, 0, TAU, true); c.fill(); c.restore(); c.rotate(-tl); c.beginPath(); c.arc(0, 0, r, 0, TAU); grain(c, -r * 0.5, -r * 1.1, r * 0.85, r * 0.95, 0.72, 0.3); c.restore(); rg(1);
    const a = t * 0.35, mx = x + Math.cos(a) * r * 2.5, my = y + Math.sin(a) * r * 0.9; if (Math.sin(a) > 0 || Math.abs(Math.cos(a) * 2.5) > 1) { disc(c, mx, my, r * 0.13, '#bcd0d3'); grain(c, mx - r * 0.1, my - r * 0.1, mx + r * 0.12, my + r * 0.12, 0.6, 0.3); }
  }
  /* biplan în stilul pionierilor */
  function biplane(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.rotate(-0.05 + Math.sin(t * 1.3) * 0.03); c.scale(s, s); c.lineCap = 'round'; c.strokeStyle = '#5a3530'; c.lineWidth = 2; c.beginPath(); for (const q of [-16, 2, 20]) { c.moveTo(q - 4, -20); c.lineTo(q, 8); } c.stroke();
    c.beginPath(); c.moveTo(-58, -4); c.quadraticCurveTo(-20, -12, 26, -9); c.quadraticCurveTo(38, -4, 36, 4); c.quadraticCurveTo(28, 10, 6, 10); c.quadraticCurveTo(-24, 9, -58, 0); c.closePath(); c.fillStyle = '#d8453c'; c.fill(); grain(c, 0, -12, 0, 12, 0.45, 0.3); c.beginPath(); c.moveTo(-60, 0); c.lineTo(-70, -22); c.lineTo(-56, -20); c.lineTo(-44, -3); c.closePath(); c.fillStyle = P.cream; c.fill(); grain(c, 0, -22, 0, 4, 0.3, 0);
    disc(c, -2, -13, 5, '#eda978'); c.beginPath(); c.arc(-2, -14.500, 5.6, Math.PI * 0.95, TAU); c.fillStyle = '#5a3530'; c.fill(); c.fillStyle = P.cream; for (const [yy, x0, w] of [[-24, -30, 64], [6, -26, 58]]) { A.roundRectPath(c, x0, yy, w, 6, 3); c.fill(); grain(c, 0, yy, 0, yy + 7, 0.4, 0); c.fillStyle = P.cream; } c.strokeStyle = P.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 11); c.lineTo(16, 20); c.stroke(); disc(c, 16, 21, 5, P.ink); disc(c, 16, 21, 2, P.cream); disc(c, 37, -2, 3.4, P.ink); c.fillStyle = 'rgba(253,240,207,0.4)'; c.beginPath(); c.ellipse(39, -2, 2.6, 20, 0, 0, TAU); c.fill(); c.restore();
  }
  function smoke(c, x, y, s, t, col, n) { for (let i = 0; i < n; i++) { const p = ((t * 0.11 + i / n) % 1), a = (1 - p) * Math.min(1, p * 6); c.globalAlpha = a * 0.85; A.blob(c, x + (p * 46 + Math.sin(p * 5 + i) * 6) * s, y - p * 92 * s, (7 + p * 21) * s, t, { seed: i * 2.1, amp: 0.3, points: 8 }); c.fillStyle = col; c.fill(); } c.globalAlpha = 1; }

  function frame(now) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!visible()) return; if (dirty) paintBack(); T += dt;
    for (const k in hot) hot[k] += ((want === k ? 1 : 0) - hot[k]) * (1 - Math.exp(-7 * dt)); spinA.v += dt * (0.35 + hot.how * 1.9); draw(T);
  }
  function draw(t) {
    const c = ctx, { u } = L; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(D, 0, 0, D, 0, 0);
    /* stele care clipesc */
    for (let i = 0; i < 9; i++) { const x = ((i * 0.377 + 0.07) % 1) * W, y = ((i * 0.213 + 0.04) % 0.4) * L.gy, a = 0.5 + 0.5 * Math.sin(t * (0.9 + i * 0.13) + i * 2); if (Math.hypot(x - L.sun[0], y - L.sun[1]) < L.gy * 0.75) continue; c.globalAlpha = a; spark(c, x, y, (3.5 + a * 4 + hot.space * 3) * Math.max(0.8, u), P.cream); } c.globalAlpha = 1;
    /* cometa */
    { const p = (t * 0.035 + 0.15) % 1, x = lerp(W * 0.02, W * 0.9, p), y = L.gy * (0.1 + 0.16 * Math.pow(p - 0.4, 2) * 4), a = Math.sin(p * Math.PI) * 0.9; c.globalAlpha = a; c.beginPath(); c.moveTo(x, y - 3.4 * u); c.lineTo(x - 92 * u, y - 9 * u); c.lineTo(x, y + 3.4 * u); c.closePath(); const g = c.createLinearGradient(x, 0, x - 92 * u, 0); g.addColorStop(0, 'rgba(253,240,207,0.85)'); g.addColorStop(1, 'rgba(253,240,207,0)'); c.fillStyle = g; c.fill(); disc(c, x, y, 3.8 * u, P.cream); c.globalAlpha = 1; }
    planet(c, t);
    if (L.wide) { smoke(c, L.volc, L.gy - 170 * u, 1.05 * u, t, '#7d4a68', 7); if (hot.earth > 0.02) { c.globalAlpha = hot.earth; for (let i = 0; i < 9; i++) { const p = (t * 0.9 + i / 9) % 1, a = -Math.PI / 2 + (i - 4) * 0.17; disc(c, L.volc + Math.cos(a) * p * 95 * u, L.gy - 166 * u + Math.sin(a) * p * 125 * u + p * p * 130 * u, (4.5 - p * 2.5) * u, i % 2 ? P.gold : '#f0603c'); } c.globalAlpha = 1; } const pl = 0.25 + 0.2 * Math.sin(t * 1.3) + hot.earth * 0.5; A.glow(c, L.volc + 20 * u, H, 190 * u, '#ffb255', clamp(pl, 0, 1)); }
    /* atelierul viu: roți dințate care se angrenează, fum, avion */
    { const [x, k] = L.shop, y = L.g(x) + 6 * u; c.save(); c.translate(x, y); c.scale(k, k); smoke(c, 117, -272, 0.85, t + 3, '#cfa39a', 6); c.save(); c.beginPath(); c.rect(-122, -112, 180, 94); c.clip(); const a = spinA.v, r1 = 37, n1 = 16, r2 = 23.1, n2 = 10, r3 = 27.700, n3 = 12; const p1 = [-54, -58], th = 0.42, p2 = [p1[0] + Math.cos(th) * (r1 + r2), p1[1] + Math.sin(th) * (r1 + r2)], th2 = -0.95, p3 = [p2[0] + Math.cos(th2) * (r2 + r3), p2[1] + Math.sin(th2) * (r2 + r3)];
      const a2 = Math.PI + th + Math.PI / n2 - (a - th) * n1 / n2, a3 = Math.PI + th2 + Math.PI / n3 - (a2 - th2) * n2 / n3; gear(c, p1[0], p1[1], r1, n1, a, '#e9a83f'); gear(c, p3[0], p3[1], r3, n3, a3, '#cf5b43'); gear(c, p2[0], p2[1], r2, n2, a2, P.steel); c.restore(); c.restore(); }
    { const p = (t * 0.022 + 0.62) % 1.25, x = L.wide ? lerp(W * 0.6, W * 1.1, p) : lerp(W * 0.3, W * 1.2, p), y = L.plane + Math.sin(t * 0.8) * 5 * u; if (L.wide) biplane(c, x, y + H * 0.07, 0.86 * u * (1 + hot.how * 0.1), t); }
    /* palele de iarbă din fața copilului vin din fundal; copilul, cu un mic salt de bucurie la atingere */
    kid(c, L.kid[0], L.g(L.kid[0]) + 4 * u - Math.abs(Math.sin(t * 5)) * 7 * u * hot.body, L.kid[1], t);
  }
  const visible = () => cv && cv.offsetParent !== null && !document.hidden;
  function resize() { if (!cv) return; const w = cv.clientWidth, h = cv.clientHeight; if (w < 40 || h < 40) return; const d = Math.min(2, window.devicePixelRatio || 1); if (w === W && h === H && d === D) return; W = w; H = h; D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); dirty = true; if (still) { paintBack(); draw(0.2); } }
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('DOMContentLoaded', () => {
    cv = document.getElementById('hub-scene'); if (!cv) return; ctx = cv.getContext('2d');
    document.querySelectorAll('.sec-tile').forEach((b) => { const id = b.getAttribute('data-section'), on = () => { want = id; }, offf = () => { if (want === id) want = null; }; b.addEventListener('pointerenter', on); b.addEventListener('focus', on); b.addEventListener('pointerleave', offf); b.addEventListener('blur', offf); });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); window.addEventListener('resize', resize); resize(); if (!still) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
})();
