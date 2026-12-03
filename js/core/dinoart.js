/* ============================================================
   DINOART — dinozauri în stil ilustrat (contur gros, burtă crem, pete, umbră în două tonuri)
   DinoArt.draw(ctx, id, x, gy, ppm, t, o) · DinoArt.has(id)
   Fiecare desen e făcut într-un spațiu de lucru cu solul la y = 232; lățimea de lucru (W) = lungimea reală L.
   ============================================================ */
(function () {
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function smooth(P, closed) {
    const p = new Path2D(), n = P.length, at = (i) => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
    p.moveTo(P[0][0], P[0][1]); const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), k = 1 / 6; p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]); }
    if (closed) p.closePath(); return p;
  }
  const rot = (P, cx, cy, a) => P.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
  const shift = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
  const hx = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#000000', t), light = (c, t) => mix(c, '#ffffff', t);
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  /* ---------- unelte de desen comune ---------- */
  function Pen(ctx, lw, C) {
    const P = {
      ink: (path, w) => { ctx.strokeStyle = C.ink; ctx.lineWidth = (w || 1) * lw; ctx.stroke(path); },
      fill: (path, col) => { ctx.fillStyle = col; ctx.fill(path); },
      line: (pts, w, col) => { ctx.strokeStyle = col || 'rgba(20,30,12,0.55)'; ctx.lineWidth = (w || 0.55) * lw; ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); },
      curve: (a, b, bend, w, col) => { ctx.strokeStyle = col || 'rgba(20,30,12,0.55)'; ctx.lineWidth = (w || 0.55) * lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend, b[0], b[1]); ctx.stroke(); },
      /* umbră: tot ce e sub o curbă devine mai închis */
      shadeBelow: (path, pts, col) => { ctx.save(); ctx.clip(path); ctx.fillStyle = col; const s = smooth(pts.concat([[pts[pts.length - 1][0], 400], [pts[0][0], 400]]), true); ctx.fill(s); ctx.restore(); },
      gloss: (path, x, y, rx, ry, a, alpha) => { ctx.save(); ctx.clip(path); ctx.globalAlpha = alpha || 0.5; ctx.fillStyle = C.light; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a || 0, 0, TAU); ctx.fill(); ctx.restore(); },
      dots: (path, x0, y0, x1, y1, n, seed, col, r) => { ctx.save(); ctx.clip(path); ctx.fillStyle = col || 'rgba(20,40,10,0.22)'; const R = rng(seed || 7); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), (r || 0.8) * (0.7 + R() * 0.8), 0, TAU); ctx.fill(); } ctx.restore(); },
      spots: (list) => { for (const [x, y, rx, ry] of list) { ctx.fillStyle = C.spot; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,50,15,0.45)'; ctx.lineWidth = lw * 0.4; ctx.stroke(); } },
      claws: (pts, s) => { for (const [x, y, a] of pts) { ctx.save(); ctx.translate(x, y); ctx.rotate(a || 0); ctx.beginPath(); ctx.moveTo(-4 * s, -3 * s); ctx.quadraticCurveTo(6 * s, -4 * s, 7 * s, 3 * s); ctx.quadraticCurveTo(1 * s, 3 * s, -4 * s, 3 * s); ctx.closePath(); ctx.fillStyle = C.claw || '#f2e6b8'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.55; ctx.stroke(); ctx.restore(); } },
      nails: (pts, s) => { for (const [x, y] of pts) { ctx.beginPath(); ctx.ellipse(x, y, 4 * s, 2.6 * s, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = C.claw || '#f2e6b8'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.5; ctx.stroke(); } },
      teeth: (a, b, dir, n, h) => { ctx.fillStyle = '#fbf6e2'; ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.42; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), hh = (h || 6) + (i % 2) * 1.6, w = (h || 6) * 0.38; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + 0.4, y + hh * dir); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } },
      eye: (x, y, r, col) => { ctx.fillStyle = col || '#f4c040'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, -0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.fillStyle = '#1a1206'; ctx.beginPath(); ctx.ellipse(x + r * 0.15, y, r * 0.28, r * 0.66, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.28, r * 0.2, 0, TAU); ctx.fill(); },
      brow: (a, b, lift) => { ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 1.05; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - (lift || 4), b[0], b[1]); ctx.stroke(); },
      nostril: (x, y, r) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r, -0.4, 0, TAU); ctx.fill(); },
      band: (path, outer, inner) => { const b = smooth(outer.concat(inner.slice().reverse()), true); ctx.save(); ctx.clip(path); ctx.fillStyle = C.belly; ctx.fill(b); ctx.strokeStyle = C.bellyShade || dark(C.belly, 0.12); ctx.lineWidth = lw * 0.55; for (let i = 1; i < inner.length - 1; i++) { const o = outer[Math.round(i / (inner.length - 1) * (outer.length - 1))], q = inner[i]; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(lerp(q[0], o[0], 0.75), lerp(q[1], o[1], 0.75)); ctx.stroke(); } ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.65; ctx.stroke(smooth(inner, false)); ctx.restore(); }
    };
    return P;
  }
  function limb(ctx, pen, pts, col, shadeCol, lw) { const p = smooth(pts, true); pen.fill(p, col); if (shadeCol) { const ys = pts.map((q) => q[1]), ymin = Math.min.apply(null, ys), ymax = Math.max.apply(null, ys), xs = pts.map((q) => q[0]); pen.shadeBelow(p, [[Math.min.apply(null, xs) - 20, lerp(ymin, ymax, 0.45)], [Math.max.apply(null, xs) + 20, lerp(ymin, ymax, 0.58)]], shadeCol); } pen.ink(p); return p; }

  /* ============ 1) TEROPODE și ORNITOPODE (după T-rex-ul aprobat) ============ */
  const TAIL_TOP = [[14, 114], [60, 104], [110, 96], [150, 90], [190, 84], [230, 84], [265, 88], [292, 86]];
  const UNDER = [[289, 162], [262, 168], [238, 166], [215, 160], [190, 150], [165, 138], [130, 127], [90, 121], [50, 118], [16, 117]];
  const HEADS = {
    rex: { top: [[312, 72], [326, 54], [338, 40], [352, 28], [372, 18], [392, 16], [405, 20], [418, 26], [423, 34]], edge: [[410, 41], [392, 47], [374, 53]], jaw: [[366, 50], [400, 56], [420, 60], [419, 66], [398, 70], [372, 70], [358, 62]], eye: [381, 30], brow: [[372, 24], [392, 25]], nose: [414, 27], teeth: [[377, 52], [419, 37], 8], lteeth: 6, hs: 1.24 },
    allo: { top: [[312, 72], [326, 56], [340, 42], [356, 32], [376, 25], [396, 25], [412, 29], [424, 35], [427, 41]], edge: [[412, 45], [394, 48], [376, 53]], jaw: [[368, 51], [400, 56], [422, 60], [421, 66], [398, 69], [372, 69], [360, 62]], eye: [382, 35], brow: [[374, 30], [392, 30]], nose: [418, 33], teeth: [[378, 52], [423, 42], 9], lteeth: 7, hs: 1.12, horn: [383, 26] },
    carno: { top: [[312, 70], [326, 52], [340, 36], [354, 24], [370, 18], [386, 19], [398, 26], [406, 36], [408, 44]], edge: [[398, 48], [384, 51], [370, 55]], jaw: [[364, 52], [386, 56], [404, 58], [404, 64], [386, 69], [368, 69], [358, 62]], eye: [372, 31], brow: [[364, 26], [382, 26]], nose: [402, 34], teeth: [[372, 54], [406, 46], 6], lteeth: 5, hs: 1.22, horns: [[362, 20], [372, 18]] },
    dilo: { top: [[312, 72], [326, 56], [340, 44], [356, 35], [376, 29], [398, 29], [414, 33], [426, 39], [429, 44]], edge: [[414, 47], [396, 49], [376, 53]], jaw: [[368, 51], [400, 55], [422, 59], [421, 64], [398, 67], [372, 67], [360, 61]], eye: [380, 38], brow: [[372, 33], [390, 33]], nose: [421, 38], teeth: [[378, 52], [425, 45], 9], lteeth: 7, hs: 1.08, crest: 1 },
    spino: { top: [[312, 72], [326, 58], [340, 46], [356, 38], [374, 34], [396, 35], [422, 38], [444, 40], [452, 45]], edge: [[436, 49], [410, 49], [388, 50], [372, 54]], jaw: [[366, 52], [400, 54], [446, 54], [446, 59], [404, 62], [372, 64], [360, 59]], eye: [372, 40], brow: [[364, 35], [382, 35]], nose: [430, 41], teeth: [[380, 51], [448, 47], 13], lteeth: 10, hs: 1.05, crestBump: [372, 33] },
    raptor: { top: [[312, 72], [326, 58], [340, 46], [356, 36], [376, 31], [398, 31], [416, 35], [428, 41], [430, 46]], edge: [[416, 49], [396, 50], [376, 54]], jaw: [[368, 52], [400, 55], [424, 58], [423, 62], [398, 65], [372, 65], [360, 60]], eye: [382, 39], brow: [[374, 34], [392, 34]], nose: [424, 40], teeth: [[378, 53], [428, 47], 9], lteeth: 7, hs: 1.12, bigEye: 1.3 },
    beak: { top: [[312, 72], [326, 56], [340, 42], [356, 30], [376, 24], [396, 26], [410, 33], [418, 42], [416, 50]], edge: [[404, 52], [388, 53], [372, 56]], jaw: [[366, 53], [392, 57], [410, 57], [408, 63], [388, 66], [370, 66], [360, 61]], eye: [380, 33], brow: [[372, 28], [390, 28]], nose: [410, 37], beak: [[402, 33], [418, 42], [414, 52], [400, 52]], hs: 1.12, herb: 1 },
    duck: { top: [[312, 72], [326, 56], [340, 42], [356, 30], [376, 26], [398, 30], [414, 36], [428, 39], [432, 47]], edge: [[420, 51], [398, 51], [376, 55]], jaw: [[368, 53], [398, 56], [426, 56], [424, 62], [396, 65], [370, 65], [360, 61]], eye: [378, 34], brow: [[370, 29], [388, 29]], nose: [416, 38], beak: [[414, 37], [432, 44], [428, 52], [412, 51]], hs: 1.12, herb: 1, duck: 1 },
    ovi: { top: [[312, 72], [326, 56], [340, 40], [350, 24], [356, 10], [368, 8], [378, 16], [392, 26], [402, 38], [404, 46]], edge: [[394, 50], [380, 53], [368, 56]], jaw: [[364, 53], [384, 57], [400, 56], [398, 63], [382, 66], [366, 65], [358, 61]], eye: [372, 32], brow: [[364, 27], [380, 27]], nose: [392, 33], beak: [[390, 30], [404, 42], [400, 50], [388, 50]], hs: 1.15, herb: 1, crestCol: 1 }
  };
  function theropod(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), H = HEADS[P.head || 'rex'];
    const breathe = Math.sin(t * 1.8) * 1.2, tail = Math.sin(t * 1.1) * 7, head = Math.sin(t * 0.9) * 2.5, roar = P.herb || H.herb ? 0 : Math.pow(Math.max(0, Math.sin(t * 0.55 + (P.seed || 0))), 4), step = Math.sin(t * 1.5) * 0.04 * (o.walk === undefined ? 0.6 : o.walk);
    const slim = P.slim || 1, ny = 118;
    const HS = H.hs || 1.2, hk = (px) => clamp((px - 322) / 26, 0, 1);
    const deform = (Q) => Q.map(([px0, py0]) => { const w = hk(px0) * (HS - 1); let px = px0 + (px0 - 345) * w, py = py0 + (py0 - 58) * w; if (px0 < 320) py = ny + (py - ny) * slim; let dx = 0, dy = 0; if (px0 < 200) dy += tail * Math.pow((200 - px0) / 186, 1.6); if (px0 > 300) { const k = Math.min(1, (px0 - 300) / 60); dy += head * k - roar * 6 * k; dx += roar * 3 * k; } if (px0 > 230 && px0 < 330 && py0 > 120) dy += breathe * ((py0 - 120) / 50); return [px + dx, py + dy]; });
    const up = (a, b) => deform([[a, b]])[0];
    const THROAT = [[H.edge[H.edge.length - 1][0] - 6, 66], [357, 88], [343, 110], [326, 131], [307, 149]];
    const BODY = TAIL_TOP.concat(H.top, H.edge, THROAT, UNDER);
    const LEG_N = shift([[198, 110], [234, 102], [262, 116], [277, 144], [270, 167], [263, 190], [259, 211], [272, 221], [293, 225], [289, 232], [250, 233], [238, 229], [236, 213], [232, 190], [221, 173], [199, 161], [189, 138]].map(([x, y]) => [222 + (x - 222) * (P.legW || 1), y]), 0, 0);
    const LEG_F = [[180, 118], [206, 121], [203, 150], [182, 175], [163, 195], [154, 213], [168, 223], [182, 227], [177, 232], [140, 232], [131, 226], [137, 205], [150, 180], [164, 153], [170, 132]].map(([x, y]) => [188 + (x - 188) * (P.legW || 1), y]);
    const am = P.arm || 1, ARM = [[296, 136], [296 + 16 * am, 141 + 1 * am], [296 + 27 * am, 150 + 4 * am], [296 + 31 * am, 157 + 6 * am], [296 + 24 * am, 159 + 6 * am], [296 + 14 * am, 151 + 2 * am], [297, 148]].map(([x, y]) => [x, y + (P.herb ? (x - 296) * 0.5 : 0)]);
    /* picior din spate, braț din spate */
    const lf = limb(ctx, pen, rot(LEG_F, 188, 128, -step), C.shade, 'rgba(0,0,0,0.12)', lw);
    pen.claws(rot([[180, 229], [168, 230], [154, 231]], 188, 128, -step), 0.85);
    const af = smooth(deform(ARM.map(([a, b]) => [a + 10, b - 6])), true); pen.fill(af, C.shade); pen.ink(af);
    if (P.feathers) feathersArm(ctx, deform(ARM.map(([a, b]) => [a + 10, b - 6])), dark(P.feathers, 0.25), lw, C);
    /* vela */
    if (P.sail) { const base = deform([[140, 96], [180, 88], [220, 86], [260, 88], [300, 84]]), top = deform([[150, 70], [185, 40], [220, 30], [255, 38], [290, 70]]); const sp = smooth(base.concat(top.slice().reverse()), true); pen.fill(sp, P.sailCol || '#d8662a'); ctx.save(); ctx.clip(sp); ctx.fillStyle = dark(P.sailCol || '#d8662a', 0.25); for (let i = 0; i < 6; i++) { const q = deform([[150 + i * 28, 40]])[0]; ctx.fillRect(q[0], 0, 5, 200); } ctx.restore(); pen.ink(sp); }
    if (P.feathers) { const tp = deform([[14, 115]])[0]; fan(ctx, tp[0] + 8, tp[1], Math.PI, 26, 7, 0.6, P.feathers, lw, C); }
    /* falca de jos */
    const piv = up(H.jaw[0][0] + 4, H.jaw[0][1] + 2), jawP = rot(deform(H.jaw), piv[0], piv[1], roar * 0.3 + (H.herb ? 0.02 : 0.08));
    if (!H.herb) pen.teeth(jawP[0], jawP[2], -1, H.lteeth || 6, 5);
    const jaw = smooth(jawP, true); pen.fill(jaw, C.base); ctx.save(); ctx.clip(jaw); ctx.fillStyle = C.belly; ctx.fillRect(jawP[0][0] - 20, jawP[0][1] + 6, 200, 100); ctx.restore(); pen.ink(jaw);
    /* corpul */
    const bp = deform(BODY), body = smooth(bp, true);
    pen.fill(body, C.base);
    pen.shadeBelow(body, deform([[0, 125], [120, 135], [200, 150], [260, 175]]), C.shade);
    ctx.save(); ctx.clip(body); ctx.fillStyle = C.shade; ctx.beginPath(); ctx.ellipse(250, 150, 60, 22, -0.2, 0, TAU); ctx.fill(); ctx.restore();
    pen.gloss(body, 180, 96, 120, 7, -0.06, 0.55);
    if (P.stripes) { ctx.save(); ctx.clip(body); ctx.fillStyle = P.stripes; for (let i = 0; i < 12; i++) { const q = deform([[40 + i * 24, 96 - Math.min(i, 8)]])[0]; ctx.beginPath(); ctx.moveTo(q[0] - 3, q[1] - 30); ctx.lineTo(q[0] + 6, q[1] - 30); ctx.quadraticCurveTo(q[0] + 4, q[1] + 6, q[0] + 1, q[1] + 14); ctx.quadraticCurveTo(q[0] - 2, q[1] + 6, q[0] - 3, q[1] - 30); ctx.fill(); } ctx.restore(); }
    pen.band(body, deform([[H.edge[H.edge.length - 1][0] - 4, 62], [359, 88], [345, 111], [328, 132], [308, 151], [289, 162], [262, 170], [236, 168]]), deform([[356, 64], [344, 82], [332, 102], [318, 121], [301, 138], [283, 150], [262, 157], [240, 156]]));
    pen.spots((P.spots || [[232, 96, 6, 4], [246, 92, 3.5, 2.5], [255, 101, 4, 3], [205, 92, 4, 3], [100, 104, 4, 2.5], [120, 100, 2.5, 2], [160, 96, 5, 3], [330, 62, 4, 3], [170, 104, 2.5, 2]]).map(([a, b, rx, ry]) => { const q = up(a, b); return [q[0], q[1], rx, ry]; }));
    pen.dots(body, 10, 70, 360, 180, 520, 7, 'rgba(20,40,10,0.2)', 0.9);
    [[150, 110, 190, 118], [120, 112, 150, 116], [268, 112, 286, 128], [282, 102, 300, 112], [318, 92, 330, 104], [324, 84, 334, 92]].forEach(([a, b, c, d]) => pen.curve(up(a, b), up(c, d), -0.15));
    for (let i = 0; i < 16; i++) pen.line([up(30 + i * 10, 112 + i * 0.4), up(33 + i * 10, 122 + i * 1.2)], 0.45, 'rgba(20,30,12,0.3)');
    if (P.feathers) { ctx.save(); ctx.clip(body); ctx.strokeStyle = dark(C.base, 0.25); ctx.lineWidth = lw * 0.5; const R = rng(3); for (let i = 0; i < 260; i++) { const x = 20 + R() * 330, y = 80 + R() * 80, q = up(x, y); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 3, q[1] + 3); ctx.stroke(); } ctx.restore(); }
    pen.ink(body);
    if (P.feathers) { const pts = deform([[60, 104], [90, 99], [120, 95], [150, 90], [180, 86], [210, 84], [240, 85], [270, 88], [295, 84], [312, 72], [326, 56]]); ctx.strokeStyle = P.feathers; ctx.lineWidth = lw * 1.2; pts.forEach((q, i) => { ctx.beginPath(); ctx.moveTo(q[0], q[1] + 1); ctx.quadraticCurveTo(q[0] - 3, q[1] - 5, q[0] - 7, q[1] - 6); ctx.stroke(); }); }
    /* cap: dinți de sus, gingii, detalii */
    if (!H.herb) pen.teeth(up(H.teeth[0][0], H.teeth[0][1]), up(H.teeth[1][0], H.teeth[1][1]), 1, H.teeth[2], 6);
    if (!H.herb) { const g0 = up(H.teeth[0][0] - 1, H.teeth[0][1]), g1 = up(H.teeth[1][0], H.teeth[1][1]); ctx.strokeStyle = '#b8505a'; ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.stroke(); ctx.beginPath(); ctx.moveTo(jawP[0][0] + 2, jawP[0][1] + 0.5); ctx.lineTo(jawP[2][0] - 2, jawP[2][1] - 0.5); ctx.stroke(); }
    if (H.beak) { const b = smooth(deform(H.beak), true); pen.fill(b, H.duck ? '#a8946a' : '#4a3e30'); pen.ink(b, 0.8); }
    if (H.horn) { const a = up(H.horn[0] - 4, H.horn[1] + 2), b = up(H.horn[0], H.horn[1] - 8), c = up(H.horn[0] + 5, H.horn[1] + 2); const hp = smooth([a, b, c], true); pen.fill(hp, '#c8502a'); pen.ink(hp, 0.7); }
    if (H.horns) for (const [hxp, hyp] of H.horns) { const hp = smooth([up(hxp - 5, hyp + 3), up(hxp - 7, hyp - 12), up(hxp + 4, hyp + 2)], true); pen.fill(hp, dark(C.base, 0.35)); pen.ink(hp, 0.7); }
    if (H.crest) for (const d of [0, 4]) { const cp = smooth([up(356 + d, 34), up(364 + d, 14), up(384 + d, 8), up(402 + d, 16), up(410 + d, 32)], true); pen.fill(cp, d ? '#c0582a' : '#e06a2a'); ctx.save(); ctx.clip(cp); ctx.strokeStyle = 'rgba(80,30,10,0.4)'; ctx.lineWidth = lw * 0.5; for (let i = 0; i < 5; i++) { const q = up(362 + i * 9 + d, 30); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + 2, q[1] - 22); ctx.stroke(); } ctx.restore(); pen.ink(cp, 0.8); }
    if (H.crestCol) { const cp = smooth([up(350, 26), up(354, 6), up(366, 2), up(376, 14), up(372, 26)], true); pen.fill(cp, P.crestCol || '#e0603a'); pen.ink(cp, 0.8); }
    if (H.crestBump) { const cp = smooth([up(H.crestBump[0] - 8, H.crestBump[1] + 3), up(H.crestBump[0], H.crestBump[1] - 5), up(H.crestBump[0] + 8, H.crestBump[1] + 3)], true); pen.fill(cp, P.sailCol || '#d8662a'); pen.ink(cp, 0.7); }
    { const hp = deform(H.top.slice(2).concat(H.edge)); const hpath = smooth(hp, true); pen.dots(hpath, hp[0][0] - 10, hp[0][1] - 30, hp[0][0] + 110, hp[0][1] + 40, 70, 11, 'rgba(20,40,10,0.28)', 1); }
    pen.curve(up(H.edge[H.edge.length - 1][0] - 2, H.edge[H.edge.length - 1][1] - 9), up(H.edge[0][0], H.edge[0][1] - 7), 0.02, 0.55, 'rgba(20,30,12,0.7)');
    const e = up(H.eye[0], H.eye[1]); pen.eye(e[0], e[1], 4.6 * (H.bigEye || 1), H.herb ? '#c08840' : '#f4c040');
    pen.brow(up(H.brow[0][0], H.brow[0][1]), up(H.brow[1][0], H.brow[1][1]), H.herb ? 2 : 4);
    for (let i = 0; i < 3; i++) pen.line([up(H.eye[0] - 9 - i * 2, H.eye[1] + 3 + i * 3), up(H.eye[0] - 15 - i * 2, H.eye[1] + 5 + i * 3)], 0.55, 'rgba(20,30,12,0.7)');
    const n = up(H.nose[0], H.nose[1]); pen.nostril(n[0], n[1], 1.2);
    /* picior din față, braț din față */
    const ln = smooth(rot(LEG_N, 222, 120, step), true); pen.fill(ln, C.base);
    pen.shadeBelow(ln, [[180, 150], [215, 170], [245, 175], [280, 160]], C.shade);
    pen.gloss(ln, 238, 122, 22, 9, 0.3, 0.6); pen.spots([[250, 135, 3.5, 2.5], [259, 142, 2.2, 1.8]].map(([a, b, rx, ry]) => { const q = rot([[a, b]], 222, 120, step)[0]; return [q[0], q[1], rx, ry]; }));
    pen.dots(ln, 190, 100, 300, 235, 90, 5, 'rgba(20,40,10,0.22)', 0.8); pen.ink(ln);
    const R = (Q) => rot(Q, 222, 120, step);
    [[[258, 168], [266, 176]], [[244, 200], [252, 201]], [[244, 205], [253, 206]], [[262, 222], [264, 228]], [[270, 223], [272, 229]], [[230, 130], [246, 160]]].forEach((Q) => pen.line(R(Q), 0.55));
    pen.claws(R([[292, 228], [278, 230], [263, 231]]), 1);
    const an = smooth(deform(ARM), true); pen.fill(an, C.base); pen.ink(an);
    if (P.feathers) feathersArm(ctx, deform(ARM), P.feathers, lw, C);
    const hc = deform([ARM[3], ARM[4]]); pen.claws([[hc[0][0] + 2, hc[0][1] + 1, 0.6], [hc[1][0] + 1, hc[1][1] + 2, 0.8]], 0.45);
    if (P.sickle) { const f = R([[262, 222]])[0]; ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.arc(f[0] + 2, f[1] - 4, 6, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke(); if (P.sickle > 1) { ctx.beginPath(); ctx.arc(f[0] + 9, f[1] - 2, 5, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke(); } }
  }
  function fan(ctx, x, y, ang, len, n, spread, col, lw, C) { for (let i = 0; i < n; i++) { const a = ang + (i / (n - 1) - 0.5) * spread, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * len * 0.12, ny = Math.cos(a) * len * 0.12, p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo((x + ex) / 2 + nx, (y + ey) / 2 + ny, ex, ey); p.quadraticCurveTo((x + ex) / 2 - nx, (y + ey) / 2 - ny, x, y); ctx.fillStyle = i % 2 ? col : dark(col, 0.15); ctx.fill(p); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.5; ctx.stroke(p); } }
  function feathersArm(ctx, A, col, lw, C) { const e = A[2]; for (let i = 0; i < 5; i++) fan(ctx, lerp(A[1][0], e[0], i / 4), lerp(A[1][1], e[1], i / 4), 1.9 + i * 0.08, 12 + i * 2, 1, 0, col, lw, C); }


  /* picior organic pentru patrupede: coapsă/umăr musculos, genunchi sau cot, gleznă, labă cu unghii */
  function leg4(ctx, pen, C, lw, hip, L, w, front, ph, far) {
    const sw = Math.sin(ph) * 0.07, lift = Math.max(0, Math.cos(ph)) * 0.06 * L;
    const H = front
      ? [[-0.44 * w, -0.22 * w], [0.4 * w, -0.28 * w], [0.52 * w, 0.22 * L], [0.38 * w, 0.46 * L], [0.31 * w, 0.72 * L], [0.36 * w, 0.88 * L], [0.56 * w, L], [0.1 * w, L + 0.02 * w], [-0.46 * w, L], [-0.38 * w, 0.86 * L], [-0.34 * w, 0.66 * L], [-0.5 * w, 0.44 * L], [-0.52 * w, 0.2 * L]]
      : [[-0.58 * w, -0.28 * w], [0.44 * w, -0.4 * w], [0.66 * w, 0.2 * L], [0.5 * w, 0.42 * L], [0.36 * w, 0.52 * L], [0.3 * w, 0.74 * L], [0.36 * w, 0.88 * L], [0.6 * w, L], [0.1 * w, L + 0.02 * w], [-0.46 * w, L], [-0.44 * w, 0.88 * L], [-0.32 * w, 0.72 * L], [-0.38 * w, 0.52 * L], [-0.6 * w, 0.32 * L], [-0.66 * w, 0.1 * L]];
    const pts = H.map(([x, y]) => { const ly = y > 0.6 * L ? lift * (y - 0.6 * L) / (0.4 * L) : 0; const a = sw * Math.min(1, Math.max(0, y) / L); return [hip[0] + x * Math.cos(a) - y * Math.sin(a) * 0.4 + y * sw * 0.5, hip[1] + y - ly]; });
    const p = smooth(pts, true), col = far ? C.shade : C.base;
    pen.fill(p, col);
    pen.shadeBelow(p, [[hip[0] - w, hip[1] + 0.5 * L], [hip[0] + w, hip[1] + 0.62 * L]], far ? 'rgba(0,0,0,0.14)' : C.shade);
    if (!far) { pen.gloss(p, hip[0] - 0.05 * w, hip[1] + 0.12 * L, 0.32 * w, 0.18 * L, 0.2, 0.5); pen.dots(p, hip[0] - w, hip[1] - w * 0.4, hip[0] + w, hip[1] + L, Math.round(L * 0.7), Math.round(hip[0]), 'rgba(20,40,10,0.22)', 0.9); }
    pen.ink(p);
    const at = (fx, fy) => { const q = pts[0]; return [hip[0] + fx * w + fy * sw * 0.5, hip[1] + fy - (fy > 0.6 * L ? lift * (fy - 0.6 * L) / (0.4 * L) : 0)]; };
    /* mușchiul coapsei / umărului și ridurile de la încheieturi */
    pen.curve(at(-0.25, 0.08 * L), at(0.15, 0.4 * L), 0.12, 0.55);
    for (let i = 0; i < 3; i++) pen.line([at(-0.22, (0.5 + i * 0.04) * L), at(0.18, (0.51 + i * 0.04) * L)], 0.45);
    for (let i = 0; i < 2; i++) pen.line([at(-0.25, (0.86 + i * 0.035) * L), at(0.2, (0.87 + i * 0.035) * L)], 0.45);
    /* unghiile de la labă */
    const n = front ? 3 : 3; for (let i = 0; i < n; i++) { const q = at(0.08 + i * 0.17, L - 0.03 * w); ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.11 * w, 0.075 * w, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = far ? dark(C.claw || '#f2e6b8', 0.2) : (C.claw || '#f2e6b8'); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.5; ctx.stroke(); }
    return p;
  }

  /* ============ 2) SAUROPODE (gât lung) ============ */
  function sauropod(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), nk = P.neck || 1, sw = Math.sin(t * 1.0) * 6, nod = Math.sin(t * 0.7) * 3, step = Math.sin(t * 1.2) * 0.03;
    const N = (Q) => Q.map(([x, y]) => { if (x > 280) { const k = clamp((x - 280) / 30, 0, 1); y = 84 + (y - 84) * lerp(1, nk, k); x = x + (1 - nk) * (x - 280) * 0.25 * k; y += nod * k; } if (x < 150) y += sw * Math.pow((150 - x) / 140, 1.5); return [x, y]; });
    const BODY = N([[10, 150], [60, 130], [110, 112], [150, 98], [190, 90], [230, 88], [270, 84], [292, 72], [312, 48], [328, 26], [340, 14], [356, 8], [370, 10], [380, 18], [380, 26], [368, 30], [354, 30], [344, 40], [332, 66], [320, 96], [310, 118], [298, 140], [260, 158], [220, 162], [180, 154], [150, 140], [110, 136], [60, 146], [12, 154]]);
    const ph = t * 1.2, legH = (dx, far, o2) => leg4(ctx, pen, C, lw, [206 + dx, 124], 108, 46, false, ph + o2, far), legF = (dx, far, o2) => leg4(ctx, pen, C, lw, [292 + dx, 134], 98, 36, true, ph + o2, far);
    legH(-16, true, Math.PI); legF(-14, true, Math.PI * 1.5);
    const body = smooth(BODY, true); pen.fill(body, C.base);
    pen.shadeBelow(body, [[0, 140], [150, 128], [250, 140], [320, 120]], C.shade);
    pen.gloss(body, 220, 96, 80, 8, -0.05, 0.5);
    pen.band(body, N([[344, 40], [332, 66], [320, 96], [310, 118], [298, 140], [260, 158], [220, 162]]), N([[336, 40], [324, 66], [312, 94], [300, 114], [288, 132], [256, 148], [222, 152]]));
    pen.spots([[200, 104, 7, 4], [220, 98, 4, 3], [240, 104, 5, 3], [170, 104, 4, 3], [120, 116, 5, 3], [260, 98, 4, 3]].map(([a, b, rx, ry]) => { const q = N([[a, b]])[0]; return [q[0], q[1], rx, ry]; }));
    pen.dots(body, 0, 0, 390, 200, 520, 9, 'rgba(20,40,10,0.2)', 1);
    for (let i = 0; i < 6; i++) { const a = N([[300 + i * 7, 104 - i * 14]])[0], b = N([[312 + i * 7, 110 - i * 14]])[0]; pen.line([a, b], 0.5); }
    pen.ink(body);
    const e = N([[364, 16]])[0]; pen.eye(e[0], e[1], 3.4, '#c08840'); pen.brow([e[0] - 5, e[1] - 4], [e[0] + 5, e[1] - 4], 2);
    const nn = N([[376, 17]])[0]; pen.nostril(nn[0], nn[1], 1.1); pen.curve(N([[366, 26]])[0], N([[378, 24]])[0], 0.05, 0.6, 'rgba(20,30,12,0.7)');
    if (P.nasal) { const ns = smooth(N([[352, 10], [358, 0], [368, 2], [372, 10]]), false); pen.ink(ns, 0.8); }
    legH(0, false, 0); legF(0, false, Math.PI * 0.5);
  }

  /* ============ 3) STEGOZAUR ============ */
  function stego(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), sw = Math.sin(t * 1.1) * 5, step = Math.sin(t * 1.3) * 0.035, nod = Math.sin(t * 0.8) * 2;
    const T = (Q) => Q.map(([x, y]) => [x, y + (x < 140 ? sw * Math.pow((140 - x) / 130, 1.5) : 0) + (x > 290 ? nod : 0)]);
    const BODY = T([[10, 170], [60, 150], [110, 122], [150, 98], [182, 88], [218, 92], [252, 116], [286, 148], [306, 162], [326, 166], [342, 170], [354, 178], [350, 187], [332, 190], [312, 188], [292, 186], [270, 192], [230, 192], [190, 186], [150, 174], [100, 170], [50, 178], [12, 176]]);
    const plate = (x, y, h, col) => { const p = smooth([[x - h * 0.45, y + 6], [x - h * 0.42, y - h * 0.5], [x, y - h], [x + h * 0.42, y - h * 0.5], [x + h * 0.45, y + 6]], true); pen.fill(p, col); ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(60,20,8,0.35)'; ctx.lineWidth = lw * 0.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * h * 0.12, y + 4); ctx.lineTo(x + i * h * 0.06, y - h * 0.8); ctx.stroke(); } ctx.restore(); pen.ink(p, 0.8); };
    const back = [[90, 136, 18], [120, 112, 26], [148, 96, 34], [178, 86, 40], [208, 88, 38], [236, 102, 32], [262, 124, 26], [286, 144, 18], [304, 156, 12]];
    T(back.map(([x, y]) => [x + 12, y])).forEach((q, i) => plate(q[0], q[1] + 4, back[i][2] * 0.85, P.plate2 || '#8a3a1a'));
    const ph = t * 1.3, legH = (dx, far, o2) => leg4(ctx, pen, C, lw, [190 + dx, 142], 88, 44, false, ph + o2, far), legF = (dx, far, o2) => leg4(ctx, pen, C, lw, [274 + dx, 176], 56, 28, true, ph + o2, far);
    legH(-14, true, Math.PI); legF(-12, true, Math.PI * 1.5);
    /* țepii de la coadă */
    const tp = T([[34, 164]])[0]; [[-22, -34], [-8, -38], [4, -36], [16, -30]].forEach(([dx, dy], i) => { const bx = tp[0] + i * 9, by = tp[1] - i * 3; const sp = smooth([[bx - 4, by + 2], [bx + dx, by + dy], [bx + 4, by + 1]], true); pen.fill(sp, i % 2 ? '#e8dcb8' : (C.claw || '#f2e6b8')); pen.ink(sp, 0.7); });
    const body = smooth(BODY, true); pen.fill(body, C.base);
    pen.shadeBelow(body, [[0, 160], [150, 150], [250, 165], [340, 182]], C.shade); pen.gloss(body, 180, 104, 70, 8, 0, 0.5);
    pen.band(body, T([[350, 187], [332, 190], [312, 188], [292, 186], [270, 192], [230, 192], [190, 186]]), T([[344, 180], [328, 182], [310, 180], [290, 178], [268, 182], [230, 182], [192, 176]]));
    pen.spots([[180, 112, 7, 4], [200, 118, 4, 3], [150, 120, 5, 3], [230, 124, 5, 3], [110, 140, 4, 3], [260, 140, 4, 3]].map(([a, b, rx, ry]) => { const q = T([[a, b]])[0]; return [q[0], q[1], rx, ry]; }));
    pen.dots(body, 0, 80, 360, 200, 420, 4, 'rgba(20,40,10,0.2)', 0.9); pen.ink(body);
    T(back).forEach((q, i) => plate(q[0], q[1] + 4, back[i][2], P.plate || '#d8662a'));
    const e = T([[334, 174]])[0]; pen.eye(e[0], e[1], 2.8, '#c08840'); pen.brow([e[0] - 4, e[1] - 3], [e[0] + 4, e[1] - 3], 1.5);
    const bk = smooth(T([[346, 176], [355, 180], [352, 186], [343, 185]]), true); pen.fill(bk, '#4a3e30'); pen.ink(bk, 0.7);
    pen.curve(T([[322, 182]])[0], T([[344, 184]])[0], 0.02, 0.55, 'rgba(20,30,12,0.7)');
    legH(0, false, 0); legF(0, false, Math.PI * 0.5);
  }

  /* ============ 4) TRICERATOPS ============ */
  function cerato(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), sw = Math.sin(t * 1.1) * 5, step = Math.sin(t * 1.3) * 0.035, nod = Math.sin(t * 0.8) * 2;
    const T = (Q) => Q.map(([x, y]) => [x, y + (x < 140 ? sw * Math.pow((140 - x) / 130, 1.5) : 0) + (x > 290 ? nod : 0)]);
    const ph = t * 1.3, legH = (dx, far, o2) => leg4(ctx, pen, C, lw, [172 + dx, 146], 84, 44, false, ph + o2, far), legF = (dx, far, o2) => leg4(ctx, pen, C, lw, [266 + dx, 162], 68, 34, true, ph + o2, far);
    legH(-14, true, Math.PI); legF(-12, true, Math.PI * 1.5);
    const BODY = T([[10, 165], [60, 150], [110, 130], [160, 112], [210, 108], [250, 116], [290, 132], [300, 160], [298, 178], [270, 186], [220, 190], [170, 184], [120, 170], [60, 172], [12, 170]]);
    const body = smooth(BODY, true); pen.fill(body, C.base); pen.shadeBelow(body, [[0, 160], [150, 150], [250, 158], [300, 170]], C.shade); pen.gloss(body, 200, 118, 60, 7, 0, 0.5);
    pen.band(body, T([[298, 178], [270, 186], [220, 190], [170, 184]]), T([[292, 170], [268, 176], [220, 180], [172, 174]]));
    pen.spots([[200, 122, 6, 4], [220, 126, 4, 3], [170, 124, 4, 3], [130, 138, 4, 3], [240, 130, 4, 3]].map(([a, b, rx, ry]) => { const q = T([[a, b]])[0]; return [q[0], q[1], rx, ry]; }));
    pen.dots(body, 0, 90, 310, 200, 380, 2, 'rgba(20,40,10,0.2)', 1); pen.ink(body);
    /* gulerul (frill) */
    const fr = smooth(T([[272, 150], [262, 110], [276, 70], [304, 52], [330, 62], [342, 96], [334, 140], [310, 160]]), true); pen.fill(fr, P.frill || '#b8622a');
    ctx.save(); ctx.clip(fr); ctx.fillStyle = dark(P.frill || '#b8622a', 0.25); const fc = T([[304, 104]])[0]; for (let i = 0; i < 8; i++) { const a = -Math.PI * 0.95 + i * 0.28; ctx.beginPath(); ctx.moveTo(fc[0], fc[1] + 30); ctx.lineTo(fc[0] + Math.cos(a) * 80, fc[1] + 30 + Math.sin(a) * 80); ctx.lineTo(fc[0] + Math.cos(a + 0.12) * 80, fc[1] + 30 + Math.sin(a + 0.12) * 80); ctx.closePath(); ctx.fill(); } ctx.restore(); pen.ink(fr);
    T([[268, 116], [270, 92], [282, 70], [300, 58], [320, 58], [336, 76], [342, 100]]).forEach((q) => { const k = smooth([[q[0] - 4, q[1] + 2], [q[0], q[1] - 6], [q[0] + 4, q[1] + 2]], true); pen.fill(k, C.claw || '#f2e6b8'); pen.ink(k, 0.5); });
    /* capul */
    const HD = T([[300, 150], [318, 138], [342, 138], [362, 148], [380, 156], [392, 170], [388, 180], [370, 184], [348, 186], [320, 182], [300, 178]]); const hd = smooth(HD, true); pen.fill(hd, C.base); pen.shadeBelow(hd, T([[290, 172], [400, 176]]), C.shade);
    ctx.save(); ctx.clip(hd); ctx.fillStyle = C.belly; const jb = smooth(T([[330, 178], [388, 176], [390, 200], [320, 200]]), true); ctx.fill(jb); ctx.restore(); pen.dots(hd, 300, 130, 395, 190, 60, 5, 'rgba(20,40,10,0.25)', 0.9); pen.ink(hd);
    const bk = smooth(T([[378, 158], [396, 168], [392, 182], [378, 180]]), true); pen.fill(bk, '#4a3e30'); pen.ink(bk, 0.7);
    const horn = (a, b, c, col) => { const hp = smooth(T([a, b, c]), true); pen.fill(hp, col); pen.ink(hp, 0.8); };
    horn([334, 142], [372, 92], [346, 146], '#f2e6c8'); horn([326, 144], [356, 98], [336, 148], '#e0d2ae'); horn([364, 152], [374, 134], [372, 156], '#f2e6c8');
    const e = T([[338, 152]])[0]; pen.eye(e[0], e[1], 3.4, '#c08840'); pen.brow([e[0] - 5, e[1] - 4], [e[0] + 5, e[1] - 5], 2);
    pen.curve(T([[340, 176]])[0], T([[384, 178]])[0], 0.02, 0.6, 'rgba(20,30,12,0.7)'); const nn = T([[374, 162]])[0]; pen.nostril(nn[0], nn[1], 1.2);
    legH(0, false, 0); legF(0, false, Math.PI * 0.5);
  }

  /* ============ 5) ANCHILOZAURI ============ */
  function ankylo(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), sw = Math.sin(t * 1.0) * 5, step = Math.sin(t * 1.4) * 0.04;
    const T = (Q) => Q.map(([x, y]) => [x, y + (x < 140 ? sw * Math.pow((140 - x) / 120, 1.5) : 0)]);
    const ph = t * 1.4, legH = (dx, far, o2) => leg4(ctx, pen, C, lw, [172 + dx, 184], 48, 40, false, ph + o2, far), legF = (dx, far, o2) => leg4(ctx, pen, C, lw, [276 + dx, 190], 42, 30, true, ph + o2, far);
    legH(-12, true, Math.PI); legF(-10, true, Math.PI * 1.5);
    if (P.club) { const c = T([[22, 186]])[0]; const cl = smooth([[c[0] - 20, c[1]], [c[0] - 12, c[1] - 12], [c[0] + 6, c[1] - 13], [c[0] + 16, c[1] - 2], [c[0] + 8, c[1] + 11], [c[0] - 12, c[1] + 10]], true); pen.fill(cl, '#d8c8a0'); pen.dots(cl, c[0] - 20, c[1] - 14, c[0] + 20, c[1] + 12, 20, 3, 'rgba(60,40,20,0.3)', 1.2); pen.ink(cl); }
    const BODY = T([[34, 188], [70, 182], [110, 170], [160, 152], [210, 146], [260, 150], [292, 160], [314, 168], [334, 170], [346, 180], [342, 192], [320, 196], [290, 198], [250, 204], [200, 206], [150, 200], [110, 194], [70, 196], [36, 196]]);
    const body = smooth(BODY, true); pen.fill(body, C.base); pen.shadeBelow(body, T([[20, 192], [150, 186], [260, 190], [340, 186]]), C.shade);
    ctx.save(); ctx.clip(body); for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const x = 70 + i * 17 + (r % 2) * 8, y = 152 + r * 11 + Math.abs(x - 210) * 0.05; if (x > 300) continue; const q = T([[x, y]])[0]; ctx.beginPath(); ctx.ellipse(q[0], q[1], 7, 5, 0, 0, TAU); ctx.fillStyle = r % 2 ? dark(P.armor || '#c8b890', 0.1) : (P.armor || '#c8b890'); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,240,0.35)'; ctx.beginPath(); ctx.ellipse(q[0] - 2, q[1] - 2, 2.5, 1.5, 0, 0, TAU); ctx.fill(); } ctx.restore();
    pen.band(body, T([[320, 196], [290, 198], [250, 204], [200, 206], [150, 200]]), T([[316, 190], [290, 192], [250, 198], [200, 200], [152, 194]]));
    pen.ink(body);
    for (let i = 0; i < 9; i++) { const x = 80 + i * 24, q = T([[x, 190 - Math.abs(x - 200) * 0.02]])[0], L = P.spikes && x > 200 ? 34 : 10; const sp = smooth([[q[0] - 5, q[1] + 2], [q[0] + (P.spikes ? 6 : 2), q[1] - L], [q[0] + 5, q[1] + 2]], true); pen.fill(sp, C.claw || '#f2e6b8'); pen.ink(sp, 0.6); }
    if (P.spikes) for (let i = 0; i < 3; i++) { const sp = smooth([[244 + i * 16, 152 + i * 2], [254 + i * 18, 108 + i * 4], [258 + i * 16, 151 + i * 2]], true); pen.fill(sp, C.claw || '#f2e6b8'); pen.ink(sp, 0.7); }
    const hh = smooth([[326, 172], [320, 162], [332, 166]], true); pen.fill(hh, C.claw || '#f2e6b8'); pen.ink(hh, 0.6);
    const e = [334, 178]; pen.eye(e[0], e[1], 2.6, '#c08840'); pen.brow([e[0] - 4, e[1] - 3], [e[0] + 4, e[1] - 3], 1.5);
    const bk = smooth([[340, 180], [348, 184], [344, 192], [336, 190]], true); pen.fill(bk, '#4a3e30'); pen.ink(bk, 0.6);
    legH(0, false, 0); legF(0, false, Math.PI * 0.5);
  }

  /* ============ 6) PTEROZAURI ============ */
  function pteroFly(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), f = Math.sin(t * 3), yb = Math.sin(t * 1.3) * 6;
    ctx.save(); ctx.translate(0, yb);
    const wing = (near) => { const k = near ? 1 : 0.8, tip = [120 - (near ? 0 : 10), 168 - (70 + 50 * f) * k], el = [186, 160 - (26 + 18 * f) * k]; const W = smooth([[206, 162], el, tip, [150, 156], [160, 174]], true); pen.fill(W, near ? P.wing || '#c89060' : dark(P.wing || '#c89060', 0.25)); ctx.save(); ctx.clip(W); ctx.strokeStyle = 'rgba(80,40,20,0.35)'; ctx.lineWidth = lw * 0.6; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(lerp(206, el[0], i / 4), lerp(162, el[1], i / 4)); ctx.lineTo(lerp(160, 150, i / 4), lerp(174, 156, i / 4)); ctx.stroke(); } ctx.restore(); pen.ink(W); pen.line([[206, 162], el, tip], 1.4, C.ink); };
    wing(false);
    const B = smooth([[150, 168], [180, 160], [210, 156], [236, 150], [248, 140], [254, 146], [246, 160], [224, 172], [190, 178], [160, 176]], true); pen.fill(B, C.base); pen.shadeBelow(B, [[140, 170], [260, 160]], C.shade); pen.ink(B);
    const HD = smooth([[246, 142], [214, 120], [252, 134], [270, 138], [330, 146], [270, 150], [252, 152]], true); pen.fill(HD, C.base); ctx.save(); ctx.clip(HD); ctx.fillStyle = P.crest || '#d0502a'; ctx.beginPath(); ctx.moveTo(214, 110); ctx.lineTo(258, 136); ctx.lineTo(214, 140); ctx.closePath(); ctx.fill(); ctx.restore(); pen.ink(HD);
    pen.eye(256, 141, 2.6, '#f4c040'); pen.line([[262, 146], [326, 146]], 0.6, 'rgba(20,30,12,0.7)');
    pen.line([[170, 176], [150, 196], [140, 196]], 1.2, dark(C.base, 0.3));
    wing(true);
    ctx.restore();
  }
  function pteroStand(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), nod = Math.sin(t * 0.8) * 4, step = Math.sin(t * 1.2) * 0.04;
    const N = (Q) => Q.map(([x, y]) => [x, y + (x > 200 ? nod * (x - 200) / 160 : 0)]);
    const legs = (dx, col, ph) => { limb(ctx, pen, shift(rot([[110, 150], [126, 152], [128, 190], [132, 228], [120, 232], [114, 229], [114, 190]], 118, 152, ph), dx, 0), col, null, lw); limb(ctx, pen, shift(rot([[176, 108], [192, 110], [190, 168], [200, 228], [186, 232], [180, 229], [176, 168]], 184, 110, -ph), dx, 0), col, null, lw); };
    legs(-10, C.shade, step);
    const W = smooth([[186, 112], [150, 98], [124, 118], [130, 134], [160, 124]], true); pen.fill(W, dark(P.wing || '#a86a48', 0.15)); pen.ink(W);
    const B = smooth(N([[92, 150], [100, 132], [130, 118], [170, 104], [196, 100], [212, 84], [226, 56], [238, 36], [248, 30], [254, 38], [240, 62], [226, 92], [208, 116], [176, 136], [140, 154], [106, 158]]), true); pen.fill(B, C.base); pen.shadeBelow(B, N([[80, 150], [200, 120], [250, 60]]), C.shade);
    pen.band(B, N([[254, 38], [240, 62], [226, 92], [208, 116], [176, 136], [140, 154]]), N([[246, 40], [232, 64], [218, 90], [200, 112], [172, 130], [140, 146]]));
    pen.dots(B, 90, 30, 260, 160, 160, 4, 'rgba(20,40,10,0.2)', 0.8); pen.ink(B);
    const HD = smooth(N([[236, 34], [254, 18], [280, 22], [380, 46], [282, 42], [256, 46]]), true); pen.fill(HD, C.base); ctx.save(); ctx.clip(HD); ctx.fillStyle = C.belly; const q = N([[250, 40]])[0]; ctx.fillRect(q[0], q[1], 140, 20); ctx.restore(); pen.ink(HD);
    const cr = smooth(N([[252, 22], [262, 4], [286, 14], [278, 24]]), true); pen.fill(cr, P.crest || '#c84a2a'); pen.ink(cr, 0.7);
    const e = N([[262, 28]])[0]; pen.eye(e[0], e[1], 3, '#f4c040'); pen.brow([e[0] - 4, e[1] - 4], [e[0] + 5, e[1] - 4], 2); pen.curve(N([[266, 38]])[0], N([[372, 46]])[0], 0.01, 0.6, 'rgba(20,30,12,0.7)');
    legs(0, C.base, -step);
    const W2 = smooth([[192, 114], [160, 100], [140, 122], [148, 136], [172, 126]], true); pen.fill(W2, P.wing || '#a86a48'); pen.ink(W2);
  }

  /* ============ 7) REPTILE MARINE și RECHINUL ============ */
  function flip(ctx, pen, pts, col, piv, a) { const p = smooth(rot(pts, piv[0], piv[1], a), true); pen.fill(p, col); pen.ink(p); return p; }
  function plesio(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), row = Math.sin(t * 1.6) * 0.3, nk = Math.sin(t * 0.8) * 4;
    const N = (Q) => Q.map(([x, y]) => [x, y + (x > 260 ? nk * (x - 260) / 140 : 0)]);
    flip(ctx, pen, [[156, 166], [130, 184], [98, 204], [82, 214], [96, 216], [136, 198], [164, 182]], C.shade, [158, 174], row); flip(ctx, pen, [[244, 168], [226, 190], [200, 214], [188, 224], [202, 224], [234, 204], [252, 182]], C.shade, [246, 176], -row);
    const B = smooth(N([[60, 172], [100, 160], [150, 144], [210, 140], [262, 146], [290, 136], [312, 116], [332, 92], [350, 72], [366, 62], [380, 64], [384, 72], [370, 78], [352, 92], [334, 118], [312, 150], [280, 178], [230, 190], [170, 192], [120, 188], [80, 182]]), true);
    pen.fill(B, C.base); pen.shadeBelow(B, N([[50, 176], [180, 172], [290, 160], [380, 70]]), C.shade);
    pen.band(B, N([[370, 78], [352, 92], [334, 118], [312, 150], [280, 178], [230, 190], [170, 192], [120, 188]]), N([[364, 72], [346, 86], [326, 112], [304, 142], [276, 166], [230, 178], [170, 180], [122, 178]]));
    pen.spots([[180, 150, 6, 4], [210, 148, 4, 3], [150, 156, 4, 3], [240, 152, 4, 3], [300, 132, 3, 2.4], [330, 100, 3, 2.2]].map(([a, b, rx, ry]) => { const q = N([[a, b]])[0]; return [q[0], q[1], rx, ry]; }));
    pen.dots(B, 50, 50, 390, 200, 300, 8, 'rgba(10,30,40,0.2)', 0.9); pen.ink(B);
    const e = N([[372, 66]])[0]; pen.eye(e[0], e[1], 2.6, '#f4c040'); pen.curve(N([[370, 74]])[0], N([[384, 71]])[0], 0.02, 0.6, 'rgba(20,30,12,0.7)'); pen.teeth(N([[372, 74]])[0], N([[384, 71]])[0], 1, 4, 3);
    flip(ctx, pen, [[166, 176], [140, 196], [106, 218], [90, 228], [106, 230], [146, 210], [174, 192]], C.base, [168, 184], -row); flip(ctx, pen, [[256, 178], [238, 202], [212, 226], [200, 236], [216, 236], [248, 214], [264, 192]], C.base, [258, 186], row);
  }
  function ichthy(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), tf = Math.sin(t * 2.2) * 0.12, row = Math.sin(t * 1.6) * 0.25;
    flip(ctx, pen, [[234, 186], [216, 204], [196, 216], [204, 220], [226, 208], [242, 194]], C.shade, [236, 190], row);
    const tail = smooth(rot([[70, 170], [30, 120], [44, 168], [30, 214]], 70, 170, tf), true); pen.fill(tail, C.shade); pen.ink(tail);
    const fin = smooth([[190, 136], [214, 104], [236, 134]], true); pen.fill(fin, C.shade); pen.ink(fin);
    const B = smooth([[64, 168], [120, 150], [180, 136], [250, 136], [300, 148], [330, 158], [400, 164], [330, 170], [300, 178], [250, 192], [180, 194], [120, 186]], true); pen.fill(B, C.base); pen.shadeBelow(B, [[60, 172], [200, 170], [330, 166]], C.shade);
    pen.band(B, [[330, 170], [300, 178], [250, 192], [180, 194], [120, 186]], [[326, 166], [300, 172], [250, 182], [180, 184], [122, 178]]);
    pen.dots(B, 60, 130, 400, 200, 260, 6, 'rgba(10,30,40,0.18)', 0.8); pen.ink(B);
    pen.eye(306, 156, 6, '#f4c040'); ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.arc(306, 156, 8, 0, TAU); ctx.stroke();
    pen.line([[318, 166], [396, 164]], 0.6, 'rgba(20,30,12,0.7)'); pen.teeth([330, 166], [394, 164], 1, 10, 3);
    flip(ctx, pen, [[274, 176], [254, 198], [234, 212], [242, 216], [266, 202], [282, 186]], C.base, [276, 182], -row); flip(ctx, pen, [[164, 184], [150, 198], [136, 206], [142, 210], [160, 200], [172, 190]], C.base, [166, 188], row);
  }
  function mosa(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), tf = Math.sin(t * 1.8) * 0.12, row = Math.sin(t * 1.4) * 0.25;
    flip(ctx, pen, [[154, 178], [134, 198], [110, 212], [118, 218], [142, 206], [162, 190]], C.shade, [156, 184], row); flip(ctx, pen, [[284, 176], [264, 198], [242, 212], [250, 218], [274, 204], [292, 188]], C.shade, [286, 182], -row);
    const tail = smooth(rot([[34, 170], [10, 160], [6, 214], [22, 176]], 34, 170, tf), true); pen.fill(tail, C.shade); pen.ink(tail);
    const B = smooth([[30, 170], [80, 160], [140, 150], [220, 146], [290, 150], [330, 152], [360, 150], [400, 156], [404, 164], [380, 170], [340, 172], [300, 182], [220, 190], [140, 186], [80, 178]], true); pen.fill(B, C.base); pen.shadeBelow(B, [[20, 172], [200, 172], [400, 164]], C.shade);
    if (P.stripes) { ctx.save(); ctx.clip(B); ctx.fillStyle = P.stripes; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 24, 140); ctx.lineTo(70 + i * 24, 140); ctx.lineTo(64 + i * 24, 166); ctx.closePath(); ctx.fill(); } ctx.restore(); }
    pen.band(B, [[380, 170], [340, 172], [300, 182], [220, 190], [140, 186], [80, 178]], [[376, 166], [340, 166], [300, 174], [220, 180], [140, 176], [82, 170]]);
    pen.dots(B, 30, 140, 400, 195, 280, 9, 'rgba(10,30,40,0.18)', 0.8); pen.ink(B);
    pen.eye(352, 155, 3.2, '#f4c040'); pen.brow([346, 151], [358, 151], 1.5); pen.line([[340, 164], [402, 161]], 0.7, 'rgba(20,30,12,0.8)'); pen.teeth([342, 164], [400, 161], 1, 12, 4); pen.teeth([344, 164], [398, 162], -1, 10, 3.4);
    flip(ctx, pen, [[164, 184], [144, 206], [120, 220], [128, 226], [152, 212], [172, 196]], C.base, [166, 190], -row); flip(ctx, pen, [[296, 180], [276, 204], [254, 218], [262, 224], [286, 210], [304, 192]], C.base, [298, 186], row);
  }
  function shark(ctx, P, t, o, lw, C) {
    const pen = Pen(ctx, lw, C), tf = Math.sin(t * 2.0) * 0.1;
    const tail = smooth(rot([[72, 166], [30, 104], [52, 160], [36, 204]], 72, 166, tf), true); pen.fill(tail, C.shade); pen.ink(tail);
    const df = smooth([[200, 136], [226, 92], [246, 136]], true); pen.fill(df, C.shade); pen.ink(df);
    flip(ctx, pen, [[150, 182], [140, 198], [128, 204], [146, 186]], C.shade, [150, 182], 0);
    const B = smooth([[66, 166], [120, 150], [190, 136], [270, 136], [330, 146], [370, 156], [384, 166], [372, 176], [330, 186], [270, 194], [190, 192], [120, 182]], true); pen.fill(B, C.base);
    ctx.save(); ctx.clip(B); ctx.fillStyle = C.belly; const bl = smooth([[60, 170], [140, 172], [220, 168], [300, 170], [372, 170], [400, 230], [40, 230]], true); ctx.fill(bl); ctx.restore();
    pen.dots(B, 60, 130, 384, 170, 160, 6, 'rgba(10,20,30,0.15)', 0.8); pen.ink(B); pen.ink(smooth([[66, 170], [140, 172], [220, 168], [300, 170], [372, 171]], false), 0.6);
    for (let i = 0; i < 5; i++) pen.curve([300 + i * 7, 152], [302 + i * 7, 174], 0.08, 0.6, 'rgba(20,30,40,0.7)');
    pen.eye(352, 158, 2.4, '#1a1a20'); pen.line([[336, 178], [376, 172]], 0.8, '#3a1a1a'); pen.teeth([338, 177], [374, 172], 1, 8, 4);
    flip(ctx, pen, [[280, 178], [262, 206], [240, 220], [272, 186]], C.base, [280, 178], 0);
  }

  /* ---------- catalogul: plan + culori + mărime de lucru ---------- */
  const PAL = (base, belly, spot, extra) => Object.assign({ base: base, shade: dark(base, 0.22), light: light(base, 0.25), belly: belly || '#f3ecc8', spot: spot || light(base, 0.45), ink: '#1d2a12', claw: '#f2e6b8' }, extra || {});
  const A = {
    trex: { plan: theropod, head: 'rex', W: [14, 423], pal: PAL('#6aa83a', '#f3ecc8', '#c9dc74') },
    allosaurus: { plan: theropod, head: 'allo', W: [14, 427], pal: PAL('#b8763a', '#f4e4c4', '#e4b878'), stripes: 'rgba(110,50,20,0.5)' },
    carnotaurus: { plan: theropod, head: 'carno', W: [14, 408], arm: 0.55, pal: PAL('#c0503a', '#f2dcc4', '#e89a7a') },
    spinosaurus: { plan: theropod, head: 'spino', W: [14, 452], arm: 1.5, sail: 1, sailCol: '#e0642a', pal: PAL('#c06a3a', '#f4e6c8', '#e8a870'), stripes: 'rgba(110,40,15,0.45)' },
    dilophosaurus: { plan: theropod, head: 'dilo', W: [14, 429], slim: 0.85, pal: PAL('#7aa83a', '#f0ecc4', '#d8e070'), stripes: 'rgba(50,80,20,0.4)' },
    velociraptor: { plan: theropod, head: 'raptor', W: [14, 430], slim: 0.7, legW: 0.75, arm: 1.7, feathers: '#8a5a30', sickle: 1, pal: PAL('#c09a5a', '#f4e8cc', '#e4c890') },
    bambiraptor: { plan: theropod, head: 'raptor', W: [14, 430], slim: 0.7, legW: 0.75, arm: 1.7, feathers: '#a06a3a', sickle: 1, pal: PAL('#d0a870', '#f6ecd4', '#ecd0a0') },
    oviraptor: { plan: theropod, head: 'ovi', W: [14, 404], slim: 0.75, legW: 0.8, arm: 1.7, feathers: '#e0603a', crestCol: '#e0603a', pal: PAL('#8a7aa8', '#efe8f4', '#c8b8e0') },
    balaur: { plan: theropod, head: 'raptor', W: [14, 430], slim: 0.8, legW: 0.95, arm: 1.3, feathers: '#c0402a', sickle: 2, pal: PAL('#7a6a5a', '#ece0cc', '#b8a890') },
    elopteryx: { plan: theropod, head: 'raptor', W: [14, 430], slim: 0.7, legW: 0.75, arm: 1.6, feathers: '#5a4a3a', pal: PAL('#b09a7a', '#f0e8d8', '#d8c8a8') },
    telmatosaurus: { plan: theropod, head: 'duck', W: [14, 432], arm: 2.2, herb: 1, pal: PAL('#7a9a5a', '#f0ecc8', '#c8d898'), stripes: 'rgba(50,70,30,0.35)' },
    zalmoxes: { plan: theropod, head: 'beak', W: [14, 418], arm: 2.0, herb: 1, slim: 0.95, pal: PAL('#a8945a', '#f4ead0', '#dcc890') },
    transylvanosaurus: { plan: theropod, head: 'beak', W: [14, 418], arm: 1.9, herb: 1, slim: 0.9, pal: PAL('#9a845a', '#f2e8d0', '#d4c098'), stripes: 'rgba(90,60,30,0.35)' },
    iguanodon_ro: { plan: theropod, head: 'beak', W: [14, 418], arm: 2.4, herb: 1, pal: PAL('#7a9a6a', '#ecebd0', '#c4d4a8') },
    brachiosaurus: { plan: sauropod, W: [10, 380], neck: 1, nasal: 1, pal: PAL('#8a9a7a', '#ecead6', '#c4ccb0') },
    magyarosaurus: { plan: sauropod, W: [10, 380], neck: 0.6, pal: PAL('#a8906a', '#f0e6d0', '#d4c098') },
    paludititan: { plan: sauropod, W: [10, 380], neck: 0.62, pal: PAL('#8a9078', '#ecead8', '#c0c4ac') },
    stegosaurus: { plan: stego, W: [10, 355], pal: PAL('#7aa84a', '#f0ecc4', '#c8dc80'), plate: '#e06a2a', plate2: '#8a3a1a' },
    triceratops: { plan: cerato, W: [10, 396], pal: PAL('#9a8a68', '#f0e6d0', '#c8b898'), frill: '#c0622a' },
    ankylosaurus: { plan: ankylo, W: [2, 348], club: 1, pal: PAL('#8a7a5a', '#ece0c4', '#b8a888'), armor: '#c8b890' },
    struthiosaurus: { plan: ankylo, W: [34, 348], spikes: 1, pal: PAL('#9a8a68', '#ece2c8', '#c4b490'), armor: '#d0c09a' },
    pteranodon: { plan: pteroFly, W: [80, 330], pal: PAL('#e8dcc8', '#faf6ee', '#d8c8b0'), wing: '#d09a6a', crest: '#d0502a' },
    hatzegopteryx: { plan: pteroStand, W: [92, 380], pal: PAL('#c8b8a0', '#f6f0e4', '#b8a888'), wing: '#a8704a', crest: '#c84a2a' },
    albadraco: { plan: pteroStand, W: [92, 380], pal: PAL('#d0c4b0', '#f8f4ec', '#c0b4a0'), wing: '#7a8aaa', crest: '#5a6a9a' },
    plesiosaurus: { plan: plesio, W: [50, 386], pal: PAL('#3a88b8', '#eef2ec', '#7ab4d8', { ink: '#0e2230' }) },
    ichthyosaurus: { plan: ichthy, W: [30, 400], pal: PAL('#4a7aa8', '#eef2f4', '#8ab0d0', { ink: '#0e2230' }) },
    mosasaurus: { plan: mosa, W: [6, 404], pal: PAL('#3a6a7a', '#eef0e8', '#7aa0aa', { ink: '#0e2230' }), stripes: 'rgba(20,40,50,0.35)' },
    megalodon: { plan: shark, W: [30, 384], pal: PAL('#6a7a8a', '#f2f4f6', '#a0aab8', { ink: '#141c26' }) }
  };
  window.DinoArt = {
    has: (id) => !!A[id],
    /* x = mijlocul animalului, gy = solul; lungimea reală L (m) dă scara */
    draw: function (ctx, id, x, gy, ppm, t, o, L) {
      const P = A[id]; if (!P) return; o = o || {};
      const w = P.W[1] - P.W[0], S = ppm * L / w, face = o.face || 1;
      ctx.save(); ctx.translate(x, gy); ctx.scale(S * face, S); ctx.translate(-(P.W[0] + P.W[1]) / 2, -232);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const lw = Math.max(2.2, Math.min(3, 2.6)) / S * (o.ink || 1);
      P.plan(ctx, P, t, o, lw, P.pal);
      ctx.restore();
    },
    workH: function (id) { const P = A[id]; return P ? P.W[1] - P.W[0] : 1; }
  };
})();
