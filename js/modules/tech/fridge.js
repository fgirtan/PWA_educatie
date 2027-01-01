/* Modul: Frigiderul — cum „mută” căldura din interior afară */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const LW = 1.5, DX = 46;
  const rr = (c, x, y, w, h, r) => A.roundRectPath(c, x, y, w, h, r);
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  /* umple drumul curent cu gradient de volum + contur în culoarea formei */
  function vol(c, col, x0, y0, x1, y1, o) {
    o = o || {}; A.volumeFill(c, x0, y0, x1, y1, col, { hi: o.hi === undefined ? 0.3 : o.hi, lo: o.lo === undefined ? 0.28 : o.lo });
    if (o.line !== false) { c.strokeStyle = A.ink(col); c.lineWidth = o.lw || LW; c.stroke(); }
  }
  const shadow = (c, x, y, rx) => A.groundShadow(c, x, y, rx, Math.max(2, rx * 0.14), 0.22);

  /* ---------- geometria carcasei (în secțiune, văzută din lateral; ușa e în stânga) ---------- */
  const SHELL = [[250, 50], [650, 50], [650, 470], [556, 470], [556, 560], [250, 560], [250, 534], [530, 534], [530, 444], [624, 444], [624, 76], [250, 76]];
  const FOAM = [[252, 55], [645, 55], [645, 465], [551, 465], [551, 555], [252, 555], [252, 539], [535, 539], [535, 449], [629, 449], [629, 71], [252, 71]];
  const INSIDE = [[250, 76], [624, 76], [624, 444], [530, 444], [530, 534], [250, 534]];
  const SHELVES = [232, 328, 430];

  /* ---------- traseul agentului frigorific ---------- */
  function bez(out, p0, p1, p2, p3, n) { for (let i = 1; i <= n; i++) { const t = i / n, m = 1 - t; out.push([m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]); } }
  /* serpentină: n treceri între xa și xb, cu coturi rotunde */
  function serp(out, xa, xb, y0, dy, n) {
    let y = y0; out.push([xa, y]);
    for (let i = 0; i < n; i++) {
      const to = i % 2 === 0 ? xb : xa, from = i % 2 === 0 ? xa : xb, dir = Math.sign(to - from), r = dy / 2;
      for (let k = 1; k <= 6; k++) out.push([lerp(from, to, k / 6), y]);
      if (i < n - 1) { for (let k = 1; k <= 8; k++) { const a = k / 8 * Math.PI; out.push([to + dir * Math.sin(a) * Math.abs(r), y + r - Math.cos(a) * r]); } y += dy; }
    }
  }
  const HOT = [[628, 506]]; bez(HOT, [628, 506], [676, 506], [662, 430], [690, 430], 14); serp(HOT, 690, 762, 430, -36, 10);       // refulare + condensator
  const CAP = [[690, 106]]; for (let k = 1; k <= 8; k++) CAP.push([lerp(690, 606, k / 8), 106]);                                   // tub capilar (subțire)
  const EVA = []; serp(EVA, 606, 452, 106, 28, 4);                                                                                // evaporator
  const SUC = [[606, 190]]; bez(SUC, [606, 190], [630, 190], [637, 200], [637, 226], 8); for (let k = 1; k <= 10; k++) SUC.push([637, lerp(226, 440, k / 10)]); bez(SUC, [637, 440], [637, 476], [612, 470], [604, 496], 10);   // aspirație
  const SECT = [
    { p: HOT, w: 9, c: (u) => A.mix('#e23a2a', '#f29a3e', u) },
    { p: CAP, w: 4.5, c: (u) => A.mix('#f29a3e', '#58b4f2', u) },
    { p: EVA, w: 9, c: (u) => A.mix('#3f9eee', '#86ccff', u) },
    { p: SUC, w: 8, c: (u) => A.mix('#86ccff', '#a9b6d2', u) }
  ];
  const LOOP = HOT.concat(CAP.slice(1), EVA.slice(1), SUC.slice(1));
  function tubes(c, live) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const s of SECT) {
      const P = s.p, n = P.length - 1, base = '#bf8a58';
      c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      c.strokeStyle = live ? A.ink(s.c(0.5)) : A.ink(base); c.lineWidth = s.w + 2.6; c.stroke();
      if (!live) { c.strokeStyle = base; c.lineWidth = s.w; c.stroke(); }
      else for (let i = 0; i < n; i++) { c.strokeStyle = s.c(i / n); c.lineWidth = s.w; c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[i + 1][0], P[i + 1][1]); c.stroke(); }
      c.save(); c.translate(-s.w * 0.2, -s.w * 0.2); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = Math.max(1, s.w * 0.22); c.stroke(); c.restore();
    }
    c.restore();
  }

  /* ---------- alimentele (baza în (0,0) = suprafața raftului) ---------- */
  function milk(c) {
    shadow(c, 0, 0, 20);
    c.beginPath(); c.moveTo(-15, -2); c.quadraticCurveTo(-15, 0, -12, 0); c.lineTo(12, 0); c.quadraticCurveTo(15, 0, 15, -2); c.lineTo(15, -50); c.bezierCurveTo(15, -60, 7, -60, 7, -68); c.lineTo(7, -76); c.lineTo(-7, -76); c.lineTo(-7, -68); c.bezierCurveTo(-7, -60, -15, -60, -15, -50); c.closePath();
    c.save(); c.clip(); c.fillStyle = 'rgba(214,232,244,0.75)'; c.fillRect(-16, -80, 32, 82);
    const g = c.createLinearGradient(-15, 0, 15, 0); g.addColorStop(0, '#fbfdff'); g.addColorStop(0.6, '#f1f3f6'); g.addColorStop(1, '#cfd6e0'); c.fillStyle = g; c.fillRect(-16, -65, 32, 66);
    c.fillStyle = '#3d7fd6'; c.fillRect(-16, -40, 32, 20); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -30, 7, 5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-11, -56, 3, 52); c.restore();
    c.strokeStyle = '#7f98b0'; c.lineWidth = LW; c.stroke();
    rr(c, -8.5, -83, 17, 8, 2.5); vol(c, '#3d7fd6', 0, -83, 0, -75);
  }
  function cheese(c) {
    shadow(c, 0, 0, 40);
    poly(c, [[-38, 0], [38, 0], [38, -24], [-38, -24]]); vol(c, '#f2c23c', 0, -24, 0, 2, { hi: 0.1, lo: 0.25 });
    poly(c, [[-38, -24], [38, -24], [22, -37], [-8, -37]]); vol(c, '#fbe07a', 0, -37, 0, -24, { hi: 0.25, lo: 0.05 });
    c.fillStyle = '#d99e22'; for (const [x, y, r] of [[-22, -12, 5.5], [-2, -7, 3.6], [14, -14, 4.6], [28, -6, 3]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.85, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#e8b93a'; c.beginPath(); c.ellipse(8, -31, 5, 2.4, 0, 0, TAU); c.fill();
  }
  function eggs(c) {
    shadow(c, 0, 0, 34);
    for (const x of [-14, 14]) { c.beginPath(); c.ellipse(x, -22, 11.5, 15, 0, 0, TAU); const g = c.createRadialGradient(x - 4, -28, 1, x, -22, 16); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.6, '#f1dfc4'); g.addColorStop(1, '#c9ae8a'); c.fillStyle = g; c.fill(); c.strokeStyle = '#a88c68'; c.lineWidth = LW; c.stroke(); }
    c.beginPath(); c.moveTo(-31, 0); c.lineTo(-29, -13); c.quadraticCurveTo(-14, -6, 0, -13); c.quadraticCurveTo(14, -6, 29, -13); c.lineTo(31, 0); c.closePath(); vol(c, '#b9b3a6', 0, -14, 0, 1, { hi: 0.15, lo: 0.2 });
  }
  function jar(c) {
    shadow(c, 0, 0, 22);
    rr(c, -17, -44, 34, 44, 6); c.save(); c.clip(); c.fillStyle = 'rgba(214,232,244,0.7)'; c.fillRect(-18, -46, 36, 48);
    const g = c.createLinearGradient(-17, 0, 17, 0); g.addColorStop(0, '#d8454c'); g.addColorStop(0.5, '#b82a36'); g.addColorStop(1, '#7c1a26'); c.fillStyle = g; c.fillRect(-18, -36, 36, 38);
    c.fillStyle = '#fbf6ea'; c.fillRect(-18, -29, 36, 17); c.fillStyle = '#c23340'; c.beginPath(); c.arc(0, -20.5, 5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-12, -42, 3, 38); c.restore();
    c.strokeStyle = '#7f98b0'; c.lineWidth = LW; c.stroke();
    rr(c, -18.5, -52, 37, 9, 2.5); vol(c, '#d9a93c', 0, -52, 0, -43);
  }
  function apple(c) {
    shadow(c, 0, 0, 26);
    c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(-10, -47, -26, -42, -25, -24); c.bezierCurveTo(-24, -8, -12, 1, -3, -1); c.quadraticCurveTo(0, 0, 3, -1); c.bezierCurveTo(12, 1, 24, -8, 25, -24); c.bezierCurveTo(26, -42, 10, -47, 0, -40); c.closePath();
    const g = c.createRadialGradient(-9, -31, 2, 0, -22, 30); g.addColorStop(0, '#f77a62'); g.addColorStop(0.45, '#d62f33'); g.addColorStop(1, '#8c1420'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6e101a'; c.lineWidth = LW; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-12, -32, 3.2, 6.5, 0.5, 0, TAU); c.fill();
    c.strokeStyle = '#5a3a1e'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -39); c.quadraticCurveTo(1, -46, 5, -50); c.stroke();
    c.beginPath(); c.moveTo(4, -46); c.quadraticCurveTo(14, -55, 22, -48); c.quadraticCurveTo(12, -42, 4, -46); vol(c, '#5aa83e', 4, -54, 20, -42, { lw: 1 });
  }
  function melon(c) {
    shadow(c, 0, 0, 34);
    const R = 38, cy = -38;
    c.beginPath(); c.arc(0, cy, R, 0, Math.PI); c.closePath(); vol(c, '#2f8a3c', 0, cy, 0, 0, { hi: 0.2, lo: 0.3 });
    c.beginPath(); c.arc(0, cy, R - 4.5, 0, Math.PI); c.closePath(); c.fillStyle = '#eef6d8'; c.fill();
    c.beginPath(); c.arc(0, cy, R - 8, 0, Math.PI); c.closePath(); const g = c.createLinearGradient(0, cy, 0, 0); g.addColorStop(0, '#f2545e'); g.addColorStop(1, '#d42f44'); c.fillStyle = g; c.fill();
    c.fillStyle = '#2a1a16'; for (const [x, y, a] of [[-18, 8, 0.4], [-6, 15, 0.1], [8, 13, -0.2], [19, 6, -0.5], [-2, 5, 0], [10, 3, -0.2], [-11, 2, 0.3]]) { c.save(); c.translate(x, cy + y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 1.6, 2.8, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-R + 9, cy + 1.5); c.lineTo(R - 9, cy + 1.5); c.stroke();
  }
  function juice(c) {
    shadow(c, 2, 0, 24);
    poly(c, [[16, 0], [24, -5], [24, -55], [16, -52]]); vol(c, '#d77d1e', 16, 0, 25, 0, { hi: 0, lo: 0.3 });
    poly(c, [[-16, -52], [16, -52], [24, -55], [-8, -55]]); vol(c, '#ffd27a', 0, -56, 0, -52, { hi: 0.2, lo: 0 });
    rr(c, -16, -52, 32, 52, 1.5); vol(c, '#f59a2c', -16, 0, 16, 0, { hi: 0.25, lo: 0.15 });
    c.fillStyle = '#fff4dc'; c.beginPath(); c.ellipse(0, -28, 11, 12, 0, 0, TAU); c.fill(); A.sphere(c, 0, -28, 7.5, '#f28a1e', { rim: false });
    c.fillStyle = '#4c9a3a'; c.beginPath(); c.ellipse(4, -36, 4.5, 2, -0.5, 0, TAU); c.fill();
    c.strokeStyle = '#f3f5f8'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(6, -53); c.lineTo(9, -66); c.lineTo(16, -70); c.stroke(); c.strokeStyle = '#e2434e'; c.lineWidth = 1; c.beginPath(); c.moveTo(7, -57); c.lineTo(8.6, -64); c.stroke();
  }
  function icecream(c) {
    shadow(c, 0, 0, 22);
    A.sphere(c, -8, -38, 13, '#f4a9c0', { rim: false }); A.sphere(c, 9, -38, 13, '#f6e7c4', { rim: false }); A.sphere(c, 0, -50, 12.5, '#9a6a44', { rim: false });
    poly(c, [[-15, 0], [15, 0], [21, -32], [-21, -32]]); vol(c, '#f7f3ea', -21, 0, 21, 0, { hi: 0.1, lo: 0.2 });
    c.save(); poly(c, [[-15, 0], [15, 0], [21, -32], [-21, -32]]); c.clip(); c.fillStyle = '#e8627e'; for (let i = -3; i <= 3; i += 2) { poly(c, [[i * 5 - 2.4, 0], [i * 5 + 2.4, 0], [i * 7 + 3.3, -32], [i * 7 - 3.3, -32]]); c.fill(); } c.restore();
    rr(c, -23, -35, 46, 5, 2); vol(c, '#fbf8f0', 0, -35, 0, -30, { hi: 0.1, lo: 0.15 });
  }
  function carrot(c) {
    shadow(c, 4, 0, 44);
    c.strokeStyle = '#3d8a34'; c.lineWidth = 3.4; c.lineCap = 'round'; for (const [x, y, q] of [[-66, -22, -6], [-70, -12, 0], [-64, -3, 6]]) { c.beginPath(); c.moveTo(-40, -11); c.quadraticCurveTo(-52, -11 + q, x, y); c.stroke(); }
    c.beginPath(); c.moveTo(-40, -19); c.bezierCurveTo(-10, -22, 26, -14, 46, -8); c.quadraticCurveTo(50, -7, 46, -5); c.bezierCurveTo(24, -1, -12, 0, -40, -3); c.quadraticCurveTo(-45, -11, -40, -19); c.closePath();
    vol(c, '#f08a2a', 0, -21, 0, 0, { hi: 0.3, lo: 0.3 });
    c.strokeStyle = 'rgba(150,70,10,0.5)'; c.lineWidth = 1; for (const x of [-26, -12, 2, 16, 28]) { c.beginPath(); c.moveTo(x, -17 + (x + 40) * 0.09); c.quadraticCurveTo(x + 2, -13 + (x + 40) * 0.08, x + 1, -10 + (x + 40) * 0.06); c.stroke(); }
  }

  /* ---------- tot ce nu se mișcă: carcasa, izolația, rafturile, alimentele, condensatorul ---------- */
  function drawStatic(c) {
    A.groundShadow(c, 470, 572, 290, 12, 0.35);
    /* interiorul */
    poly(c, INSIDE); const ig = c.createLinearGradient(0, 76, 0, 534); ig.addColorStop(0, '#cfe6f6'); ig.addColorStop(1, '#e9f3fa'); c.fillStyle = ig; c.fill();
    c.save(); poly(c, INSIDE); c.clip(); const bw = c.createLinearGradient(540, 0, 624, 0); bw.addColorStop(0, 'rgba(90,120,150,0)'); bw.addColorStop(1, 'rgba(90,120,150,0.22)'); c.fillStyle = bw; c.fillRect(540, 76, 84, 460);
    const cw = c.createLinearGradient(0, 76, 0, 120); cw.addColorStop(0, 'rgba(90,120,150,0.18)'); cw.addColorStop(1, 'rgba(90,120,150,0)'); c.fillStyle = cw; c.fillRect(250, 76, 374, 44); c.restore();
    /* carcasa: tablă emailată + spumă izolatoare + căptușeală */
    poly(c, SHELL); const sg = c.createLinearGradient(250, 50, 650, 560); sg.addColorStop(0, '#f0745c'); sg.addColorStop(1, '#d9533f'); c.fillStyle = sg; c.fill();
    poly(c, FOAM); c.fillStyle = '#eedc9c'; c.fill();
    c.save(); poly(c, FOAM); c.clip(); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) { const x = 250 + rnd() * 400, y = 50 + rnd() * 510, r = 1.2 + rnd() * 2.2; c.fillStyle = rnd() < 0.5 ? 'rgba(255,248,214,0.7)' : 'rgba(196,166,92,0.38)'; c.beginPath(); c.ellipse(x, y, r, r * 0.8, rnd() * 3, 0, TAU); c.fill(); }
    c.restore();
    /* pe frigider: un radio și un bol cu fructe */
    c.save(); c.translate(258, 0); rr(c, 300, 12, 84, 38, 9); vol(c, '#3f9a94', 300, 12, 384, 50); c.fillStyle = '#fff3d6'; rr(c, 308, 20, 36, 22, 4); c.fill(); c.strokeStyle = '#a8653a'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(313 + i * 6.5, 24); c.lineTo(313 + i * 6.5, 38); } c.stroke(); for (const kx of [356, 372]) { c.fillStyle = '#ffcf5a'; c.beginPath(); c.arc(kx, 31, 5.5, 0, TAU); c.fill(); }
    c.restore(); c.save(); c.translate(-215, 0);
    for (const [fx, fy, q, col] of [[508, 22, 13, '#e8412f'], [532, 17, 13, '#f5a12e'], [556, 23, 12, '#9ac23e']]) { c.beginPath(); c.arc(fx, fy, q, 0, TAU); vol(c, col, fx - q, fy - q, fx + q, fy + q); }
    c.beginPath(); c.moveTo(482, 24); c.lineTo(582, 24); c.quadraticCurveTo(574, 50, 546, 50); c.lineTo(518, 50); c.quadraticCurveTo(490, 50, 482, 24); c.closePath(); vol(c, '#5a86c9', 482, 24, 582, 50); c.restore();
    poly(c, SHELL); c.strokeStyle = A.ink('#d9533f'); c.lineWidth = LW * 1.2; c.lineJoin = 'round'; c.stroke();
    /* picioare */
    for (const x of [262, 520]) { rr(c, x, 560, 26, 11, 3); vol(c, '#3a3f4a', 0, 560, 0, 571); }
    /* lampa din tavan */
    rr(c, 288, 76, 30, 9, 3); vol(c, '#f4f0dc', 0, 76, 0, 85, { hi: 0.1, lo: 0.15 });
    /* placa evaporatorului (aluminiu, brumată) */
    rr(c, 438, 88, 180, 120, 7); vol(c, '#cfdbe8', 438, 88, 618, 208, { hi: 0.35, lo: 0.2 });
    c.save(); rr(c, 438, 88, 180, 120, 7); c.clip(); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 150; i++) { const x = 438 + rnd() * 180, y = 88 + rnd() * 120; c.beginPath(); c.arc(x, y, 0.6 + rnd() * 1.3, 0, TAU); c.fill(); } c.restore();
    for (const y of [96, 200]) { rr(c, 616, y - 3, 10, 6, 2); c.fillStyle = '#9aa7b8'; c.fill(); }
    /* condensatorul: grătar de sârme + suporturi */
    c.strokeStyle = '#2f343d'; c.lineWidth = 1.6; for (let x = 696; x <= 758; x += 7.75) { c.beginPath(); c.moveTo(x, 92); c.lineTo(x, 444); c.stroke(); }
    for (const y of [124, 412]) { rr(c, 648, y - 4, 44, 8, 2); vol(c, '#7b8596', 0, y - 4, 0, y + 4); }
    /* țevile, fără agent (cupru) */
    tubes(c, false);
    /* alimentele de pe rafturi */
    const put = (fn, x, y) => { c.save(); c.translate(x, y); fn(c); c.restore(); };
    put(jar, 318, 232);
    put(milk, 312, 328); put(cheese, 398, 328); put(eggs, 500, 328);
    put(apple, 320, 430); put(melon, 428, 430); put(juice, 548, 430);
    put(icecream, 318, 530); put(carrot, 432, 530);
    /* sertarul de legume (transparent) */
    rr(c, 260, 452, 262, 80, 6); c.fillStyle = 'rgba(214,236,250,0.22)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = LW; c.stroke();
    rr(c, 258, 448, 266, 8, 3); c.fillStyle = 'rgba(248,251,255,0.95)'; c.fill(); c.strokeStyle = 'rgba(140,160,185,0.8)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(268, 462, 4, 62);
    /* rafturile de sticlă */
    for (const y of SHELVES) {
      const x1 = 618;
      const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, 'rgba(236,248,255,0.95)'); g.addColorStop(0.35, 'rgba(150,200,226,0.7)'); g.addColorStop(1, 'rgba(110,165,200,0.75)');
      c.fillStyle = g; c.fillRect(262, y, x1 - 262, 7); c.strokeStyle = 'rgba(80,125,160,0.8)'; c.lineWidth = 1; c.strokeRect(262, y, x1 - 262, 7);
      rr(c, 257, y - 2, 9, 11, 2.5); vol(c, '#f3f6fa', 0, y - 2, 0, y + 9, { hi: 0, lo: 0.15, lw: 1 });
      rr(c, x1 - 2, y + 1, 8, 6, 1.5); c.fillStyle = '#aab6c6'; c.fill();
    }
  }

  defineModule({
    id: 'fridge', title: 'Frigiderul', sub: 'Cum scoate căldura din interior',
    start: function (api) {
      const ctx = api.ctx; let on = true, door = 0, doorT = 0, temp = 4, run = 1, flow = 0;
      const r = api.row('');
      const bo = api.button(r, '⚡ Oprește frigiderul', () => { on = !on; bo.innerHTML = on ? '⚡ Oprește frigiderul' : '⚡ Pornește frigiderul'; });
      const bd = api.button(r, '🚪 Deschide ușa', () => { doorT = doorT ? 0 : 1; bd.innerHTML = doorT ? '🚪 Închide ușa' : '🚪 Deschide ușa'; if (doorT) api.say('Ușa deschisă lasă <b>aerul cald</b> din cameră să intre, iar frigiderul trebuie să muncească mai mult. De aceea nu ținem ușa deschisă!'); });
      api.say('Frigiderul nu „face” frig: el <b>mută căldura</b> din interior afară! Prin niște țevi circulă un lichid special. Înăuntru, el <b>se evaporă</b> și ia căldura cu el (la fel cum te răcorești când ieși ud din apă). Apoi <b>compresorul</b> îl strânge și îl trimite în spate, unde lasă căldura afară. Pune mâna pe spatele frigiderului: e cald!');

      const pick = (k) => { const S = clamp(Math.ceil(k * (window.devicePixelRatio || 1) * 2) / 2, 1, 2.5); return S; };
      const layer = (name, S, fn) => A.cached('fridge-' + name + '-' + S, 1000 * S, 620 * S, (c) => { c.scale(S, S); c.translate(0, 10); fn(c); });

      /* ușa: închisă se vede pe muchie (în secțiune); deschisă, se rotește spre spate și i se vede fața */
      function drawDoor() {
        const th = door * 1.3, sn = Math.sin(th), cs = Math.cos(th), Wd = 150, ew = 34 * cs, xe = 250 - ew;
        if (sn > 0.01) {
          ctx.save(); ctx.transform(-sn, -0.1 * sn, 0, 1, xe, 0);
          rr(ctx, 0, 50, Wd, 510, 9); const g = ctx.createLinearGradient(0, 0, Wd, 0); g.addColorStop(0, A.shade('#f0745c', -0.06 * sn)); g.addColorStop(1, A.shade('#e0604a', -0.16 * sn)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = A.ink('#d9533f'); ctx.lineWidth = LW * 1.2; ctx.stroke();
          /* desenul copilului, prins cu magneți */
          ctx.save(); ctx.translate(58, 190); ctx.rotate(-0.05); ctx.fillStyle = '#fff8e6'; ctx.fillRect(-36, -44, 72, 88); ctx.fillStyle = '#8fd0ea'; ctx.fillRect(-30, -38, 60, 44); ctx.fillStyle = '#7ab85a'; ctx.fillRect(-30, 6, 60, 32); ctx.fillStyle = '#ffcf3d'; ctx.beginPath(); ctx.arc(16, -24, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8654f'; ctx.fillRect(-20, -6, 26, 22); ctx.fillStyle = '#8a4636'; ctx.beginPath(); ctx.moveTo(-25, -6); ctx.lineTo(-7, -23); ctx.lineTo(11, -6); ctx.fill(); ctx.fillStyle = '#3f9a94'; ctx.beginPath(); ctx.arc(0, -43, 6, 0, TAU); ctx.fill(); ctx.restore();
          rr(ctx, Wd - 30, 200, 11, 130, 5); vol(ctx, '#aab4c4', Wd - 30, 0, Wd - 19, 0, { hi: 0.5, lo: 0.4 });
          ctx.restore();
        }
        /* muchia ușii: tablă, spumă, garnitură */
        rr(ctx, xe, 50, ew, 510, Math.min(8, ew / 2)); const sg = ctx.createLinearGradient(xe, 50, xe + ew, 560); sg.addColorStop(0, '#f0745c'); sg.addColorStop(1, '#d9533f'); ctx.fillStyle = sg; ctx.fill();
        if (ew > 12) { ctx.fillStyle = '#eedc9c'; ctx.fillRect(xe + 5, 56, ew - 10, 498); ctx.fillStyle = 'rgba(196,166,92,0.35)'; for (let i = 0; i < 46; i++) { const y = 62 + i * 10.6, x = xe + 6 + ((i * 37) % 100) / 100 * (ew - 14); ctx.beginPath(); ctx.ellipse(x, y, 2, 1.5, i, 0, TAU); ctx.fill(); } }
        rr(ctx, xe, 50, ew, 510, Math.min(8, ew / 2)); ctx.strokeStyle = A.ink('#d9533f'); ctx.lineWidth = LW * 1.2; ctx.stroke();
        if (door < 0.5) { ctx.globalAlpha = 1 - door * 2; rr(ctx, 205, 210, 11, 110, 5); vol(ctx, '#aab4c4', 205, 0, 216, 0, { hi: 0.5, lo: 0.4 }); ctx.globalAlpha = 1; }
        ctx.fillStyle = '#5b6370'; ctx.fillRect(247.5, 58, 3.5, 494 * (1 - door));
      }
      function drawCompressor(t) {
        const vib = run * Math.sin(t * 46) * 0.45, x = 600, y = 522 + vib;
        rr(ctx, 558, 552, 92, 6, 2); vol(ctx, '#596274', 0, 552, 0, 558);
        for (const fx of [574, 626]) { rr(ctx, fx - 7, 543, 14, 10, 3); ctx.fillStyle = '#1c1f26'; ctx.fill(); }
        ctx.beginPath(); ctx.moveTo(x - 36, y + 22); ctx.lineTo(x - 36, y - 4); ctx.bezierCurveTo(x - 36, y - 36, x + 36, y - 36, x + 36, y - 4); ctx.lineTo(x + 36, y + 22); ctx.quadraticCurveTo(x + 36, y + 27, x + 30, y + 27); ctx.lineTo(x - 30, y + 27); ctx.quadraticCurveTo(x - 36, y + 27, x - 36, y + 22); ctx.closePath();
        const g = ctx.createLinearGradient(x - 36, y - 30, x + 36, y + 26); g.addColorStop(0, '#6f8fd0'); g.addColorStop(0.35, '#4a69ad'); g.addColorStop(1, '#2c437c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1a2750'; ctx.lineWidth = LW; ctx.stroke();
        rr(ctx, x - 40, y + 2, 80, 6, 3); vol(ctx, '#ffcf5a', 0, y + 2, 0, y + 8, { hi: 0.35, lo: 0.4 });
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 25, y - 6); ctx.quadraticCurveTo(x - 23, y - 22, x - 6, y - 25); ctx.stroke();
        rr(ctx, x + 6, y + 11, 22, 13, 2.5); vol(ctx, '#8d96a8', 0, y + 11, 0, y + 24, { lw: 1 });
        for (const px of [x + 4, x + 28]) { rr(ctx, px - 4.5, y - 31, 9, 9, 2); vol(ctx, '#b98552', px - 4.5, 0, px + 4.5, 0, { lw: 1 }); }
      }
      function drawThermo(k, LS) {
        const x = 62, yb = 404, y0 = 380, y1 = 170, yT = lerp(y0, y1, clamp((temp + 5) / 30, 0, 1)), col = temp > 8 ? '#ef4a34' : '#2f86e6';
        rr(ctx, 34, 146, 72, 290, 12); vol(ctx, '#ffdf8e', 34, 146, 106, 436, { hi: 0.2, lo: 0.14 });
        ctx.fillStyle = '#8a8f99'; for (const y of [158, 424]) { ctx.beginPath(); ctx.arc(70, y, 2.6, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#4a5160'; ctx.lineCap = 'butt';
        for (let d = -5; d <= 25; d += 5) { const y = lerp(y0, y1, (d + 5) / 30), big = d % 10 === 0; ctx.lineWidth = big ? 1.8 : 1.1; ctx.beginPath(); ctx.moveTo(73, y); ctx.lineTo(big ? 84 : 80, y); ctx.stroke(); if (big && k > 0.62) A.text(ctx, String(d), 87, y, { size: Math.max(15, 12 / k), align: 'left', color: '#39404c', halo: false, weight: 700 }); }
        /* tubul de sticlă și lichidul */
        rr(ctx, 54, 160, 16, 240, 8); ctx.fillStyle = 'rgba(226,238,246,0.95)'; ctx.fill(); ctx.strokeStyle = '#8fa3b6'; ctx.lineWidth = LW; ctx.stroke();
        ctx.fillStyle = col; ctx.fillRect(58.5, yT, 7, yb - yT);
        A.sphere(ctx, x, yb + 6, 15, col, { rim: false }); ctx.strokeStyle = A.ink(col); ctx.lineWidth = LW; ctx.beginPath(); ctx.arc(x, yb + 6, 15, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(56.5, 168, 2.2, 222);
      }
      /* săgeată de căldură: mică, unduită, care se stinge pe drum */
      function heat(x0, y0, x1, y1, u, a, col, w) {
        const e = A.ease.sine(u), xa = lerp(x0, x1, e * 0.55), ya = lerp(y0, y1, e * 0.55), xb = lerp(x0, x1, e * 0.55 + 0.45), yb = lerp(y0, y1, e * 0.55 + 0.45);
        const al = a * Math.sin(u * Math.PI); if (al < 0.02) return;
        A.arrow(ctx, xa, ya, xb, yb, { color: 'rgba(' + col + ',' + al.toFixed(3) + ')', width: w || 3.2, bend: 0.22 * Math.sin(u * 5 + x0) });
      }

      return {
        frame: function (dt, t) {
          door = A.damp(door, doorT, 4, dt); run = A.damp(run, on ? 1 : 0, 2.2, dt);
          const target = on ? (door > 0.5 ? 12 : 4) : 21; temp = A.damp(temp, target, door > 0.5 ? 0.5 : 0.25, dt);
          const warm = clamp((temp - 4) / 17, 0, 1);
          flow += dt * 46 * run;
          A.scene(ctx, api.W, api.H, 'lab');
          const v = window.Fit(api, 1000, 600), S = pick(v.k), LS = clamp(12.5 / v.k, 15, 32);
          ctx.save(); v.apply(ctx);
          ctx.save(); ctx.translate(-22, 0); drawThermo(v.k, LS); ctx.restore();
          ctx.save(); ctx.translate(DX, 0);
          drawDoor();
          ctx.drawImage(layer('static', S, drawStatic), 0, -10, 1000, 620);
          /* agentul frigorific: rece (albastru) în evaporator, cald (roșu) în condensator */
          if (run > 0.01) { ctx.globalAlpha = run; ctx.drawImage(layer('live', S, (c) => tubes(c, true)), 0, -10, 1000, 620); ctx.globalAlpha = 1; }
          ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([7, 25]); ctx.lineDashOffset = -flow; ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + 0.5 * run).toFixed(3) + ')'; ctx.lineWidth = 3;
          ctx.beginPath(); LOOP.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
          drawCompressor(t);
          /* interiorul se încălzește: o tentă caldă peste tot ce e înăuntru */
          if (warm > 0.01) { ctx.save(); poly(ctx, INSIDE); ctx.clip(); ctx.fillStyle = 'rgba(255,176,96,' + (0.3 * warm).toFixed(3) + ')'; ctx.fillRect(250, 76, 380, 460); ctx.restore(); }
          /* lampa se aprinde când ușa e deschisă */
          if (door > 0.05) { ctx.save(); poly(ctx, INSIDE); ctx.clip(); const lg = ctx.createRadialGradient(303, 86, 2, 303, 86, 190); lg.addColorStop(0, 'rgba(255,244,190,' + (0.5 * door).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,244,190,0)'); ctx.fillStyle = lg; ctx.fillRect(250, 76, 380, 460); ctx.restore(); }
          /* căldura: din alimente spre evaporator, apoi din condensator spre cameră */
          if (run > 0.03) {
            [[366, 316, 396, 246], [462, 300, 484, 236], [588, 316, 578, 240]].forEach(([x0, y0, x1, y1], i) => heat(x0, y0, x1, y1, (t * 0.3 + i / 3) % 1, 0.75 * run, '240,120,50', 3));
            for (let i = 0; i < 4; i++) heat(776, 396 - i * 88, 872, 366 - i * 88, (t * 0.28 + i * 0.27) % 1, 0.85 * run, '255,120,70', 3.6);
          }
          /* aerul cald din cameră intră pe ușa deschisă */
          if (door > 0.05) for (let i = 0; i < 3; i++) heat(120, 170 + i * 130, 300, 186 + i * 130, (t * 0.32 + i * 0.31) % 1, 0.85 * door, '255,150,80', 4.2);
          ctx.restore();
          /* etichete */
          const lab = (s, x, y, o) => { ctx.save(); ctx.font = A.font(LS, 700); const w = ctx.measureText(s).width + LS * 1.1; ctx.restore(); const cx = clamp(x, 4 + w / 2, 996 - w / 2); A.label(ctx, s, cx, y, Object.assign({ size: LS, bg: A.LABEL_BG }, o || {})); return { x0: cx - w / 2, x1: cx + w / 2, w: w }; };
          const big = LS > 22;
          const lc = lab('În spate: lasă căldura afară', 990, big ? 14 : 62, { tx: 764 + DX, ty: big ? 104 : 142 });
          ctx.save(); ctx.font = A.font(LS, 700); const we = ctx.measureText('Evaporatorul: ia căldura').width + LS * 1.1; ctx.restore();
          lab('Evaporatorul: ia căldura', big ? 4 : Math.min(450 + DX, lc.x0 - 10 - we / 2), big ? -LS * 1.5 : 22, { tx: 500 + DX, ty: 108 });
          lab('Compresorul', 900, big ? 600 : 528, { tx: 638 + DX, ty: 528 });
          lab('Înăuntru: ' + Math.round(temp) + '°C', 48, big ? 478 : 116, { color: temp > 8 ? '#ffb0b8' : '#b0e0ff' });
          if (!on) lab('Frigiderul e oprit: mâncarea se încălzește', 440 + DX, big ? 600 + LS * 2 : 592, { color: '#ffe08a' });
          ctx.restore();
        }
      };
    }
  });
})();
