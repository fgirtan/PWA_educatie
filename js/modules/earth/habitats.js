/* Modul: Habitatele lumii — unde trăiesc animalele și de ce sunt așa */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const sh = (c, t) => window.Creatures.shade(c, t), rgba = (c, a) => window.Creatures.rgba(c, a), mix = (a, b, t) => window.Creatures.mix(a, b, t);

  /* ==========================================================
     TRUSA DE DESEN — aceleași unelte ca în core/creatures.js
     (cadru local: 100 unități = size, animalul privește spre dreapta,
     tălpile pe y = 0; lumină de sus, contur mai închis decât umplerea)
     ========================================================== */
  let LW = 1.5;
  function begin(ctx, x, y, size, o) {
    const s = size / 100; let f = o.face !== undefined ? o.face : (o.flip ? -1 : 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s); if (o.rot) ctx.rotate(o.rot);
    LW = Math.max(1.2, 0.95 / s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; return s;
  }
  const end = (ctx) => ctx.restore();
  function path(ctx, pts, closed, tension) { ctx.beginPath(); A.smoothPath(ctx, pts, closed !== false, tension); }
  function bb(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }
  function gloss(ctx, x, y, rx, ry, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(255,255,255,' + (a === undefined ? 0.35 : a) * 0.45 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  function paint(ctx, col, y0, y1, o) {
    o = o || {}; const g = ctx.createLinearGradient(0, y0, 0, y1);
    if (o.grad) o.grad.forEach((c, i) => g.addColorStop(i / (o.grad.length - 1), c));
    else { g.addColorStop(0, sh(col, o.hi === undefined ? 0.28 : o.hi)); g.addColorStop(0.55, col); g.addColorStop(1, sh(col, -(o.lo === undefined ? 0.38 : o.lo))); }
    ctx.fillStyle = g; ctx.fill();
    if (o.belly) { ctx.save(); ctx.clip(); const h = y1 - y0, b = ctx.createLinearGradient(0, y1 - h * 0.42, 0, y1); b.addColorStop(0, rgba(o.belly, 0)); b.addColorStop(1, rgba(o.belly, 0.8)); ctx.fillStyle = b; ctx.fillRect(-300, y0 - 10, 600, h + 20); ctx.restore(); }
    if (o.line !== false) { ctx.strokeStyle = o.stroke || sh(col, -0.5); ctx.lineWidth = LW * (o.lw || 1); ctx.stroke(); }
    if (o.sheen) { ctx.save(); ctx.clip(); const s = o.sheen; gloss(ctx, s[0], s[1], s[2], s[3], s[4]); ctx.restore(); }
  }
  function shape(ctx, pts, col, o) {
    o = o || {}; path(ctx, pts, o.closed, o.tension); const b = bb(pts);
    if (o.sheen === true) o = Object.assign({}, o, { sheen: [lerp(b[0], b[2], 0.42), lerp(b[1], b[3], 0.28), (b[2] - b[0]) * 0.33, (b[3] - b[1]) * 0.22, 0.32] });
    paint(ctx, col, b[1], b[3], o); return b;
  }
  /* contur de tub cu grosime variabilă: w0 → w1, sau o funcție w(u) */
  function taper(pts, w0, w1) {
    const n = pts.length, L = [], R = [], wf = typeof w0 === 'function' ? w0 : (u) => lerp(w0, w1, u);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d, w = wf(i / (n - 1)) / 2;
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    return L.concat(R.reverse());
  }
  function stroke2(ctx, pts, w, col, o) {
    o = o || {}; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); A.smoothPath(ctx, pts, false);
    if (o.line !== false) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = w + LW * 1.6; ctx.stroke(); }
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore();
  }
  function eye(ctx, x, y, r, t, o) {
    o = o || {}; const per = o.period || 5.3, bl = o.noBlink ? 1 : (((t + (o.seed || 0) * 1.7) % per + per) % per) < 0.12 ? 0.15 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, bl);
    if (o.white) { ctx.fillStyle = o.white === true ? 'rgba(40,28,20,0.55)' : rgba(o.white, 0.9); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 1.12, 0, 0, TAU); ctx.fill(); }
    if (o.iris) { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, sh(o.iris, 0.25)); g.addColorStop(1, sh(o.iris, -0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0806'; ctx.beginPath(); if (o.slit) ctx.ellipse(0, 0, r * 0.22, r * 0.8, 0, 0, TAU); else if (o.bar) ctx.ellipse(0, 0, r * 0.8, r * 0.26, 0, 0, TAU); else ctx.arc(0, 0, r * (o.pupil || 0.5), 0, TAU); ctx.fill(); }
    else { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#0e0a08'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(20,12,8,0.6)'; ctx.lineWidth = Math.max(LW * 0.6, r * 0.18); ctx.beginPath(); ctx.arc(0, 0, r * 1.02, PI * 1.08, PI * 1.92); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.32, Math.max(r * 0.2, 0.35), 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* blană: fire scurte pe marginea de sus a unui contur (dir = -1: conturul merge spre dreapta) */
  function fur(ctx, pts, col, len, dir) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = LW * 0.7; ctx.beginPath();
    const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if ((b[0] - a[0]) * (dir || 1) >= 0) continue; const k = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); for (let j = 0; j < k; j++) { const u = j / k, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), l = len * (0.6 + ((i * 7 + j * 3) % 5) * 0.1); ctx.moveTo(px, py + 0.5); ctx.lineTo(px - l * 0.7, py - l * 0.5); } }
    ctx.stroke(); ctx.restore();
  }
  function seg(ctx, a, b, c, d) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  /* picior cu două segmente (IK), talpa pe sol; întoarce [genunchi x, y, talpă x, y] */
  function leg(ctx, hx, hy, len, w, col, o) {
    o = o || {}; const fx = hx + (o.fx || 0), fy = 0;
    let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const L1 = len * (o.split || 0.5), L2 = len - L1;
    if (d > len * 0.995) { const k = len * 0.995 / d; dx *= k; dy *= k; d = len * 0.995; }
    const a = Math.atan2(dy, dx), c = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * (o.bend || 1);
    const kx = hx + Math.cos(a + c) * L1, ky = hy + Math.sin(a + c) * L1, ex = hx + dx, ey = hy + dy;
    const w1 = w * (o.thigh || 1.3);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = w1 + LW * 2; seg(ctx, hx, hy, kx, ky); ctx.lineWidth = w + LW * 2; seg(ctx, kx, ky, ex, ey);
    ctx.strokeStyle = col; ctx.lineWidth = w1; seg(ctx, hx, hy, kx, ky); ctx.lineWidth = w; seg(ctx, kx, ky, ex, ey);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = w * 0.28; seg(ctx, hx - w * 0.25, hy, kx - w * 0.25, ky); seg(ctx, kx - w * 0.22, ky, ex - w * 0.22, ey - w * 0.3);
    if (o.haunch) { const hp = taper([[hx + (o.hdx || 0), hy - len * (o.hup || 0.32)], [hx, hy], [lerp(hx, kx, 0.72), lerp(hy, ky, 0.72)]], w * o.haunch, w * 1.25); path(ctx, hp, true, 0.5); const b = bb(hp), g = ctx.createLinearGradient(0, b[1], 0, b[3]); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.45, rgba(col, 1)); g.addColorStop(1, sh(col, -0.18)); ctx.fillStyle = g; ctx.fill(); }
    const ft = o.foot;
    if (ft === 'hoof') { ctx.fillStyle = o.hoof || sh(col, -0.6); ctx.beginPath(); ctx.ellipse(ex + w * 0.12, ey - w * 0.2, w * 0.66, w * 0.46, 0, 0, TAU); ctx.fill(); }
    else if (ft === 'pad') { ctx.fillStyle = o.pad || sh(col, -0.12); ctx.strokeStyle = sh(o.pad || col, -0.5); ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(ex + w * 0.25, ey - w * 0.2, w * 0.85, w * 0.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    else if (ft === 'stump') { ctx.fillStyle = sh(col, 0.1); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(ex, ey - w * 0.12, w * 0.62, w * 0.2, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = sh(col, 0.35); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(ex + i * w * 0.34 + w * 0.12, ey - w * 0.1, w * 0.13, w * 0.1, 0, 0, TAU); ctx.fill(); } }
    ctx.restore();
    return [kx, ky, ex, ey];
  }
  function clipDraw(ctx, pts, fn, tension) { ctx.save(); path(ctx, pts, true, tension); ctx.clip(); fn(); ctx.restore(); }
  /* mișcarea de pe loc: respirație, clătinatul capului, coada */
  function idle(t, s0) { return { br: Math.sin(t * 1.5 + s0 * 2.3), nod: Math.sin(t * 0.7 + s0 * 1.9) * 0.04 + A.noise1(t * 0.35 + s0 * 7) * 0.04, tw: Math.sin(t * 1.2 + s0 * 3.1) + A.noise1(t * 0.5 + s0 * 3) * 0.5 }; }
  /* corpul „respiră”: spinarea urcă foarte puțin */
  const brz = (P, I, k) => { const b = bb(P), h = b[3] - b[1]; return P.map((p) => [p[0], p[1] - (b[3] - p[1]) / h * I.br * (k || 0.5)]); };
  const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const ell = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };

  /* ==========================================================
     ANIMALELE CARE NU SUNT ÎN Creatures
     ========================================================== */

  const PERCH = { owl: 1, squirrel: 1, monkey: 1, parrot: 1 };
  /* animalele: core/fauna.js */
  function drawAnimal(ctx, a, x, y, s, t) { window.Fauna[a.k](ctx, x, y, s, t, a.o); }

  /* ==========================================================
     PEISAJELE (pictate o dată, într-un canvas ascuns)
     b = marginile vizibile, în coordonatele desenului (1000 × 600)
     ========================================================== */
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
  const SKY = A.SCENE.day;
  function sky(c, b, yh, haze, top) { const g = c.createLinearGradient(0, Math.min(b.y0, -120), 0, yh); g.addColorStop(0, top || SKY[0]); g.addColorStop(0.55, mix(top || SKY[0], SKY[1], 0.55)); g.addColorStop(1, haze || SKY[1]); c.fillStyle = g; c.fillRect(b.x0, b.y0, b.x1 - b.x0, yh - b.y0 + 60); }
  /* tot ce e sub linia fy(x), umplut cu un degrade vertical */
  function land(c, b, fy, ya, yb, cols, step) {
    c.beginPath(); c.moveTo(b.x0 - 4, b.y1 + 4); for (let x = b.x0 - 4; x <= b.x1 + 14; x += (step || 10)) c.lineTo(x, fy(x)); c.lineTo(b.x1 + 14, b.y1 + 4); c.closePath();
    const g = c.createLinearGradient(0, ya, 0, yb); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); c.fillStyle = g; c.fill();
  }
  const ridge = (base, amp, f, seed) => (x) => base - amp * (0.5 + 0.5 * A.noise1(x * f + seed)) - amp * 0.3 * A.noise1(x * f * 2.7 + seed * 3);
  function sunDisc(c, x, y, r) { A.star(c, x, y, r, 0.6, ['#ffe08a', '#ffc65a', '#ffbf58', '#f59a4a'], { len: 0.8, face: true }); }
  function rock(c, x, y, w, h, col, seed) {
    const R = rng(seed), P = [[-w / 2, 0], [-w * 0.46, -h * (0.5 + R() * 0.2)], [-w * 0.18, -h * (0.9 + R() * 0.1)], [w * 0.2, -h * (0.8 + R() * 0.2)], [w * 0.47, -h * (0.4 + R() * 0.2)], [w / 2, 0]].map((p) => [x + p[0], y + p[1]]);
    c.beginPath(); A.smoothPath(c, P, false, 0.5); c.closePath(); const g = c.createLinearGradient(x - w * 0.3, y - h, x + w * 0.3, y); g.addColorStop(0, sh(col, 0.3)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.35)); c.fillStyle = g; c.fill(); c.strokeStyle = sh(col, -0.5); c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = rgba(sh(col, -0.5), 0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(x - w * 0.1, y - h * 0.85); c.quadraticCurveTo(x, y - h * 0.5, x - w * 0.14, y - h * 0.15); c.moveTo(x + w * 0.2, y - h * 0.7); c.lineTo(x + w * 0.28, y - h * 0.3); c.stroke();
  }
  /* fire de iarbă: mai mici și mai dese în depărtare */
  function blades(c, b, y0, cols, n, seed, len) {
    const R = rng(seed), yb = Math.min(b.y1, y0 + 420); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const d = Math.pow(R(), 1.5), x = lerp(b.x0, b.x1, R()), y = lerp(y0 + 3, yb, d), l = (len || 5) * (0.5 + d * 2.2); c.strokeStyle = cols[i % cols.length]; c.lineWidth = 0.8 + d * 1.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.2, y - l * 0.6, x + (R() - 0.5) * l, y - l); c.stroke(); }
  }
  function cactus(c, x, y, h) {
    const col = '#5e9a52', w = h * 0.2;
    const col1 = (cx, top, bot, ww) => { A.roundRectPath(c, cx - ww / 2, top, ww, bot - top, ww / 2); const g = c.createLinearGradient(cx - ww / 2, 0, cx + ww / 2, 0); g.addColorStop(0, sh(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, sh(col, -0.38)); c.fillStyle = g; c.fill(); c.strokeStyle = sh(col, -0.5); c.lineWidth = 1.3; c.stroke(); c.strokeStyle = rgba(sh(col, -0.45), 0.5); c.lineWidth = 1; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(cx + i * ww * 0.25, top + ww * 0.35); c.lineTo(cx + i * ww * 0.25, bot - 2); c.stroke(); } c.strokeStyle = 'rgba(250,244,220,0.7)'; c.lineWidth = 0.8; for (let yy = top + ww * 0.6; yy < bot - 4; yy += ww * 0.42) for (let i = -1; i <= 1; i++) { const px = cx + i * ww * 0.25; c.beginPath(); c.moveTo(px - 2, yy - 2); c.lineTo(px + 2, yy); c.moveTo(px + 2, yy - 2); c.lineTo(px - 2, yy); c.stroke(); } };
    const arm = (sd, ay, len, up) => { const ax = x + sd * (w * 0.5 + len); c.fillStyle = col; A.roundRectPath(c, Math.min(x, ax) - 2, ay - w * 0.34, Math.abs(ax - x) + 4, w * 0.68, w * 0.34); const g = c.createLinearGradient(0, ay - w * 0.34, 0, ay + w * 0.34); g.addColorStop(0, sh(col, 0.15)); g.addColorStop(1, sh(col, -0.35)); c.fillStyle = g; c.fill(); c.strokeStyle = sh(col, -0.5); c.lineWidth = 1.3; c.stroke(); col1(ax, ay - up, ay + w * 0.34, w * 0.68); };
    c.fillStyle = 'rgba(120,70,20,0.22)'; c.beginPath(); c.ellipse(x + h * 0.16, y, h * 0.3, h * 0.035, 0, 0, TAU); c.fill();
    arm(-1, y - h * 0.42, w * 0.9, h * 0.3); arm(1, y - h * 0.56, w * 0.8, h * 0.26);
    col1(x, y - h, y + 2, w);
    c.fillStyle = '#f2a0b8'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(x + i * 3, y - h - 1, 2.6, 4, i * 0.5, 0, TAU); c.fill(); } c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x, y - h, 1.8, 0, TAU); c.fill();
  }
  function clouds(c, list) { for (const q of list) A.cloud(c, q[0], q[1], q[2], q[3] === undefined ? 0.85 : q[3]); }
  const CRT = (name, c, x, y, s, o) => window.Creatures.draw(name, c, x, y, s, 0, o || {});

  const BG = {
    forest: function (c, b) {
      sky(c, b, 440); clouds(c, [[170, 120, 40], [610, 70, 30, 0.75], [930, 170, 28, 0.7]]);
      land(c, b, ridge(408, 84, 0.004, 3), 320, 440, ['#a9c2d8', '#b9cfd9']);
      land(c, b, ridge(424, 42, 0.007, 9), 380, 440, ['#8fb0a4', '#9dbd9f']);
      /* pădurea din depărtare */
      const R = rng(11); c.fillStyle = '#6f9a7c';
      for (let x = b.x0 - 10; x < b.x1 + 20; x += 9 + R() * 8) { const h = 24 + R() * 30, y = 440; c.beginPath(); c.moveTo(x - h * 0.26, y); c.lineTo(x - h * 0.1, y - h * 0.5); c.lineTo(x - h * 0.2, y - h * 0.5); c.lineTo(x, y - h); c.lineTo(x + h * 0.2, y - h * 0.5); c.lineTo(x + h * 0.1, y - h * 0.5); c.lineTo(x + h * 0.26, y); c.fill(); }
      c.save(); c.globalAlpha = 0.72; for (const [x, s] of [[420, 150], [560, 130], [790, 120], [-30, 150], [1010, 150], [215, 120]]) CRT('conifer', c, x, 446, s, { color: '#4f8262' }); c.restore();
      land(c, b, (x) => 440 + Math.sin(x * 0.006) * 3, 440, 720, ['#86b862', '#5c9a45', '#427a34']);
      const R2 = rng(5); for (let i = 0; i < 26; i++) { const d = R2(), x = lerp(b.x0, b.x1, R2()), y = 455 + d * 150; c.fillStyle = 'rgba(40,90,40,0.13)'; c.beginPath(); c.ellipse(x, y, 60 + d * 80, 6 + d * 12, 0, 0, TAU); c.fill(); }
      blades(c, b, 440, ['rgba(50,105,45,0.55)', 'rgba(150,200,105,0.6)', 'rgba(70,130,55,0.5)'], 900, 21, 5);
      for (const [x, y, rx] of [[120, 470, 62], [300, 454, 52], [690, 464, 66], [880, 452, 46]]) { c.fillStyle = 'rgba(25,60,30,0.28)'; c.beginPath(); c.ellipse(x + 8, y, rx, rx * 0.16, 0, 0, TAU); c.fill(); }
      rock(c, 560, 552, 70, 30, '#8f9088', 4); rock(c, 615, 558, 40, 18, '#9a9a90', 6); rock(c, 60, 498, 46, 20, '#8a8c84', 8);
      /* ciuperci */
      for (const [x, y, s] of [[350, 560, 1], [366, 566, 0.7], [960, 520, 0.8]]) { c.fillStyle = '#f1e7d2'; A.roundRectPath(c, x - 3 * s, y - 12 * s, 6 * s, 13 * s, 2.5 * s); c.fill(); c.beginPath(); c.ellipse(x, y - 12 * s, 11 * s, 7.5 * s, 0, PI, 0); c.closePath(); const g = c.createLinearGradient(x - 8 * s, y - 20 * s, x + 8 * s, y - 12 * s); g.addColorStop(0, '#d9604a'); g.addColorStop(1, '#a8382c'); c.fillStyle = g; c.fill(); c.strokeStyle = '#6a2018'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#fbf3e4'; for (const [dx, dy] of [[-5, -15], [1, -17.5], [5, -14.5]]) { c.beginPath(); c.arc(x + dx * s, y + dy * s, 1.5 * s, 0, TAU); c.fill(); } }
    },
    jungle: function (c, b) {
      sky(c, b, 360, '#d3ead9');
      const bump = (base, amp, seed, cols, r0) => { const R = rng(seed), f = ridge(base, amp, 0.006, seed); land(c, b, f, base - amp, base + 90, cols); c.fillStyle = cols[0]; for (let x = b.x0 - 20; x < b.x1 + 30; x += r0 * (0.7 + R() * 0.5)) { c.beginPath(); c.arc(x, f(x) + r0 * 0.25, r0 * (0.7 + R() * 0.6), 0, TAU); c.fill(); } };
      bump(322, 60, 2, ['#a3c9b3', '#b5d5bf'], 26); bump(372, 54, 7, ['#74ac88', '#86b996'], 30); bump(418, 60, 13, ['#4b8b5d', '#3f7a52'], 34);
      const R = rng(3); for (let x = b.x0; x < b.x1; x += 26 + R() * 40) { c.strokeStyle = 'rgba(34,66,44,0.5)'; c.lineWidth = 3 + R() * 5; c.beginPath(); c.moveTo(x, 400 + R() * 20); c.lineTo(x + (R() - 0.5) * 10, 474); c.stroke(); }
      const m = c.createLinearGradient(0, 400, 0, 470); m.addColorStop(0, 'rgba(225,240,228,0)'); m.addColorStop(0.6, 'rgba(225,240,228,0.42)'); m.addColorStop(1, 'rgba(225,240,228,0)'); c.fillStyle = m; c.fillRect(b.x0, 400, b.x1 - b.x0, 70);
      land(c, b, (x) => 462 + Math.sin(x * 0.008) * 4, 462, 720, ['#4f8246', '#3b6b38', '#2c5530']);
      const R2 = rng(8); for (let i = 0; i < 30; i++) { const d = R2(), x = lerp(b.x0, b.x1, R2()), y = 474 + d * 140; c.fillStyle = 'rgba(20,50,28,0.2)'; c.beginPath(); c.ellipse(x, y, 60 + d * 90, 6 + d * 12, 0, 0, TAU); c.fill(); }
      /* frunze căzute */
      const R3 = rng(17); for (let i = 0; i < 90; i++) { const d = Math.pow(R3(), 1.3), x = lerp(b.x0, b.x1, R3()), y = 470 + d * Math.min(b.y1 - 470, 300), s = 3 + d * 6; c.save(); c.translate(x, y); c.rotate(R3() * PI); c.fillStyle = ['rgba(150,110,50,0.5)', 'rgba(90,140,60,0.5)', 'rgba(170,140,60,0.45)'][i % 3]; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.45, s, 0); c.quadraticCurveTo(0, s * 0.45, -s, 0); c.fill(); c.restore(); }
      blades(c, b, 462, ['rgba(34,84,40,0.55)', 'rgba(110,170,80,0.5)'], 420, 31, 5);
      for (const [x, y, rx] of [[60, 472, 46], [285, 470, 70], [655, 460, 40], [800, 474, 76]]) { c.fillStyle = 'rgba(14,40,22,0.3)'; c.beginPath(); c.ellipse(x + 8, y, rx, rx * 0.16, 0, 0, TAU); c.fill(); }
      /* liane */
      for (const [x, yb, sg] of [[205, 250, 30], [452, 190, -24], [648, 260, 26], [945, 300, -30]]) { c.strokeStyle = '#2f6a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, Math.min(b.y0, -40)); c.bezierCurveTo(x + sg, yb * 0.3, x - sg, yb * 0.7, x + sg * 0.4, yb); c.stroke(); for (let k = 0; k < 7; k++) { const u = 0.25 + k * 0.11, yy = yb * u, xx = x + Math.sin(u * 4) * sg * 0.5; c.save(); c.translate(xx, yy); c.rotate((k % 2 ? 1 : -1) * 0.9); c.fillStyle = k % 2 ? '#4d9a4a' : '#3d8440'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(7, -6, 16, 0); c.quadraticCurveTo(7, 6, 0, 0); c.fill(); c.restore(); } }
    },
    desert: function (c, b) {
      sky(c, b, 410, '#f7e6c2'); sunDisc(c, 815, 105, 32);
      /* stânci și platouri în depărtare */
      const mesa = (x, w, h, col) => { c.beginPath(); c.moveTo(x - w * 0.62, 410); c.bezierCurveTo(x - w * 0.5, 410 - h * 0.3, x - w * 0.48, 410 - h, x - w * 0.36, 410 - h); c.lineTo(x + w * 0.34, 410 - h * 0.96); c.bezierCurveTo(x + w * 0.46, 410 - h * 0.9, x + w * 0.5, 410 - h * 0.3, x + w * 0.66, 410); c.closePath(); const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, sh(col, 0.12)); g.addColorStop(1, sh(col, -0.14)); c.fillStyle = g; c.fill(); c.strokeStyle = rgba(sh(col, -0.3), 0.35); c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w * 0.46, 410 - h * i * 0.24); c.lineTo(x + w * 0.5, 410 - h * i * 0.23); c.stroke(); } };
      mesa(210, 250, 92, '#d7ab8e'); mesa(610, 170, 60, '#dcb598'); mesa(1010, 230, 78, '#d3a686'); mesa(-120, 200, 70, '#d7ab8e');
      land(c, b, (x) => 408 - 10 * Math.sin(x * 0.0052 + 1), 395, 450, ['#efcf98', '#e9c486']);
      land(c, b, (x) => 432 - 16 * Math.sin(x * 0.0041 + 2.4) - 6 * Math.sin(x * 0.011), 410, 500, ['#e9c27c', '#e0b56c']);
      const near = (x) => 462 - 14 * Math.sin(x * 0.0036 + 0.6) - 5 * Math.sin(x * 0.009 + 2);
      land(c, b, near, 448, 760, ['#e6bb6c', '#d7a658', '#c08e46']);
      /* umbra din spatele dunelor */
      c.save(); c.beginPath(); c.moveTo(b.x0, b.y1); for (let x = b.x0; x <= b.x1 + 10; x += 10) c.lineTo(x, near(x)); c.lineTo(b.x1 + 10, b.y1); c.clip();
      for (const [x, w] of [[330, 260], [860, 300], [-60, 220]]) { c.fillStyle = 'rgba(150,95,40,0.16)'; c.beginPath(); c.moveTo(x - 40, 448); c.quadraticCurveTo(x + w * 0.35, 462, x + w, 512); c.quadraticCurveTo(x + w * 0.3, 500, x - 60, 530); c.closePath(); c.fill(); }
      /* valurile de nisip făcute de vânt */
      const R = rng(4); c.strokeStyle = 'rgba(160,110,50,0.3)'; c.lineCap = 'round';
      for (let i = 0; i < 70; i++) { const d = Math.pow(R(), 1.2), y = 480 + d * Math.min(b.y1 - 480, 300), x = lerp(b.x0, b.x1, R()), w = 50 + d * 130; c.lineWidth = 1 + d * 1.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.5, y - 4 - d * 5, x + w, y); c.stroke(); }
      c.restore();
      for (const [x, y, s] of [[420, 560, 1], [680, 520, 0.7], [820, 572, 1.1], [60, 530, 0.8]]) { c.fillStyle = 'rgba(130,80,30,0.22)'; c.beginPath(); c.ellipse(x + 3, y + 1, 9 * s, 2.4 * s, 0, 0, TAU); c.fill(); A.sphere(c, x, y - 3 * s, 4.5 * s, '#b99a72', { rim: false }); A.sphere(c, x + 9 * s, y - 2 * s, 3 * s, '#c7aa84', { rim: false }); }
      c.fillStyle = 'rgba(120,70,20,0.22)'; c.beginPath(); c.ellipse(190, 548, 62, 7, 0, 0, TAU); c.fill();
      rock(c, 165, 548, 86, 46, '#b58a60', 7); rock(c, 118, 550, 44, 22, '#c09a70', 9);
      cactus(c, 100, 476, 150); cactus(c, 655, 452, 96); cactus(c, 950, 486, 172);
      /* tufe uscate */
      for (const [x, y, s] of [[560, 540, 1], [300, 476, 0.6], [790, 470, 0.6]]) { c.strokeStyle = '#9a8048'; c.lineWidth = 1.3 * s; for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.26; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 12 * s, y - 14 * s, x + Math.cos(a) * 26 * s, y + Math.sin(a) * 26 * s); c.stroke(); } }
    },
    arctic: function (c, b) {
      sky(c, b, 410, '#eef4f9', '#7fa9d2'); clouds(c, [[220, 110, 44, 0.7], [760, 150, 36, 0.6]]);
      /* munți de gheață */
      const berg = (x, w, h, seed) => { const R = rng(seed), P = [[x - w / 2, 412]]; for (let i = 1; i < 6; i++) P.push([x - w / 2 + w * i / 6 + (R() - 0.5) * w * 0.08, 412 - h * (0.45 + R() * 0.55) * Math.sin(i / 6 * PI)]); P.push([x + w / 2, 412]); c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); const g = c.createLinearGradient(0, 412 - h, 0, 412); g.addColorStop(0, '#fbfdff'); g.addColorStop(1, '#c4d9ea'); c.fillStyle = g; c.fill(); c.fillStyle = 'rgba(120,165,205,0.35)'; for (let i = 1; i < P.length - 1; i += 2) { c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[i + 1][0], P[i + 1][1]); c.lineTo(P[i][0] + w * 0.05, 412); c.closePath(); c.fill(); } };
      berg(140, 330, 120, 2); berg(520, 260, 86, 5); berg(880, 380, 138, 9); berg(-180, 300, 100, 4); berg(1220, 300, 110, 6);
      const w0 = c.createLinearGradient(0, 410, 0, 440); w0.addColorStop(0, '#5f97c0'); w0.addColorStop(1, '#3f7dab'); c.fillStyle = w0; c.fillRect(b.x0, 410, b.x1 - b.x0, 32);
      c.fillStyle = 'rgba(245,250,255,0.9)'; const R0 = rng(6); for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(lerp(b.x0, b.x1, R0()), 416 + R0() * 16, 10 + R0() * 26, 1.6 + R0() * 1.4, 0, 0, TAU); c.fill(); }
      /* banchiza: zăpadă deasupra, gheață albastră pe margine, apă dedesubt */
      const edge = (x) => 506 + 9 * Math.sin(x * 0.011 + 0.5) + 4 * Math.sin(x * 0.031);
      const wg = c.createLinearGradient(0, 500, 0, 660); wg.addColorStop(0, '#3a7cab'); wg.addColorStop(1, '#1d4c78'); c.fillStyle = wg; c.fillRect(b.x0, 480, b.x1 - b.x0, b.y1 - 480);
      c.beginPath(); c.moveTo(b.x0, 432); c.lineTo(b.x1, 432); for (let x = b.x1; x >= b.x0 - 10; x -= 10) c.lineTo(x, edge(x) + 17); c.closePath(); const ig = c.createLinearGradient(0, 500, 0, 532); ig.addColorStop(0, '#cfe4f2'); ig.addColorStop(1, '#7fb0d2'); c.fillStyle = ig; c.fill();
      c.beginPath(); c.moveTo(b.x0, 432); c.lineTo(b.x1, 432); for (let x = b.x1; x >= b.x0 - 10; x -= 10) c.lineTo(x, edge(x)); c.closePath(); const sg = c.createLinearGradient(0, 432, 0, 515); sg.addColorStop(0, '#e6eff7'); sg.addColorStop(1, '#fbfdff'); c.fillStyle = sg; c.fill();
      c.strokeStyle = 'rgba(110,160,200,0.5)'; c.lineWidth = 1; const R = rng(12); for (let x = b.x0; x < b.x1; x += 22 + R() * 40) { c.beginPath(); c.moveTo(x, edge(x) + 2); c.lineTo(x + (R() - 0.5) * 5, edge(x) + 15); c.stroke(); }
      for (let i = 0; i < 24; i++) { const x = lerp(b.x0, b.x1, R()), y = 440 + R() * 52; c.fillStyle = 'rgba(170,200,226,0.3)'; c.beginPath(); c.ellipse(x, y, 40 + R() * 70, 2.5 + R() * 4, 0, 0, TAU); c.fill(); }
      /* sloiuri și luciul apei */
      const floe = (x, y, rx, ry) => { c.fillStyle = '#8db9d8'; c.beginPath(); c.ellipse(x, y + ry * 0.5, rx, ry, 0, 0, TAU); c.fill(); c.fillStyle = '#f8fbfe'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
      floe(745, 562, 104, 15); floe(120, 574, 62, 9); floe(960, 590, 52, 8); floe(900, 650, 90, 12); floe(40, 660, 120, 14);
      c.strokeStyle = 'rgba(190,225,245,0.35)'; c.lineWidth = 1.2; for (let i = 0; i < 46; i++) { const x = lerp(b.x0, b.x1, R()), y = 540 + R() * Math.min(b.y1 - 540, 260), w = 14 + R() * 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
    },
    savanna: function (c, b) {
      sky(c, b, 430, '#f8e9c6'); sunDisc(c, 850, 128, 28); clouds(c, [[300, 120, 34, 0.6]]);
      /* munte îndepărtat cu zăpadă pe vârf */
      c.beginPath(); c.moveTo(150, 432); c.bezierCurveTo(280, 400, 330, 318, 400, 312); c.lineTo(520, 314); c.bezierCurveTo(590, 322, 640, 400, 780, 432); c.closePath(); c.fillStyle = '#b3b0c6'; c.fill();
      c.beginPath(); c.moveTo(352, 336); c.quadraticCurveTo(378, 314, 400, 312); c.lineTo(520, 314); c.quadraticCurveTo(546, 318, 566, 338); c.lineTo(540, 332); c.lineTo(516, 344); c.lineTo(486, 330); c.lineTo(452, 346); c.lineTo(420, 332); c.lineTo(388, 344); c.closePath(); c.fillStyle = '#f4f2f6'; c.fill();
      land(c, b, ridge(430, 26, 0.005, 5), 400, 440, ['#c7bd94', '#d2c68e']);
      c.save(); c.globalAlpha = 0.6; for (const [x, s] of [[330, 62], [470, 48], [640, 70], [1040, 60], [-40, 66]]) CRT('tree', c, x, 436, s, { v: 'acacia', color: '#7f9a56' }); c.restore();
      land(c, b, (x) => 434 + Math.sin(x * 0.005) * 2.5, 434, 740, ['#dfc878', '#cdb05a', '#b3953f']);
      const R = rng(9); for (let i = 0; i < 22; i++) { const d = R(), x = lerp(b.x0, b.x1, R()), y = 450 + d * 150; c.fillStyle = i % 3 ? 'rgba(150,115,40,0.13)' : 'rgba(240,225,160,0.2)'; c.beginPath(); c.ellipse(x, y, 60 + d * 90, 5 + d * 10, 0, 0, TAU); c.fill(); }
      blades(c, b, 434, ['rgba(150,120,45,0.55)', 'rgba(240,220,140,0.6)', 'rgba(120,130,60,0.4)'], 1000, 41, 6);
      for (const [x, y, rx] of [[130, 472, 70], [935, 468, 70]]) { c.fillStyle = 'rgba(90,70,20,0.25)'; c.beginPath(); c.ellipse(x + 10, y, rx, rx * 0.13, 0, 0, TAU); c.fill(); }
      rock(c, 420, 566, 54, 22, '#a39274', 3);
    },
    ocean: function (c, b) {
      const g = c.createLinearGradient(0, Math.min(b.y0, -100), 0, 570); g.addColorStop(0, '#49a8d8'); g.addColorStop(0.5, '#2278b4'); g.addColorStop(1, '#0f4c84'); c.fillStyle = g; c.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      /* lumina care coboară de la suprafață */
      for (const [x, w, a] of [[120, 90, 0.07], [330, 60, 0.05], [560, 110, 0.07], [800, 70, 0.05], [990, 90, 0.06]]) { const yt = Math.min(b.y0, -100), lg = c.createLinearGradient(0, yt, 0, 520); lg.addColorStop(0, 'rgba(255,255,255,' + a * 1.6 + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(x, yt); c.lineTo(x + w, yt); c.lineTo(x + w - 150, 520); c.lineTo(x - 190, 520); c.closePath(); c.fill(); }
      land(c, b, ridge(540, 90, 0.006, 4), 440, 570, ['#1d629c', '#17568c']);
      land(c, b, ridge(556, 50, 0.011, 8), 500, 580, ['#17568c', '#134a7c']);
      const bed = (x) => 562 + 8 * Math.sin(x * 0.012) + 3 * Math.sin(x * 0.04);
      land(c, b, bed, 555, 760, ['#dcc894', '#c2a56e', '#9a8052']);
      const R = rng(5); c.strokeStyle = 'rgba(140,110,60,0.35)'; c.lineWidth = 1.2;
      for (let i = 0; i < 50; i++) { const x = lerp(b.x0, b.x1, R()), y = 574 + Math.pow(R(), 1.3) * Math.min(b.y1 - 574, 240), w = 30 + R() * 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 4, x + w, y); c.stroke(); }
      for (let i = 0; i < 26; i++) { const x = lerp(b.x0, b.x1, R()), y = 572 + R() * 60; A.sphere(c, x, y, 2 + R() * 3, ['#b9a888', '#8f8674', '#e6dcc6'][i % 3], { rim: false }); }
      rock(c, 330, 570, 120, 62, '#6f7f8c', 3); rock(c, 262, 572, 60, 30, '#7d8b96', 5); rock(c, 705, 574, 90, 40, '#73828e', 8); rock(c, 965, 572, 110, 70, '#66768a', 2); rock(c, 30, 574, 90, 50, '#6f7f8c', 6);
    }
  };

  /* peisajele realiste: terenuri, plante, stânci și nori randate (documentar/vg, documentar/ob); false cât timp nu sunt încărcate */
  const umbra = (c, x, y, rx, a) => { c.save(); c.translate(x, y); c.scale(1, 0.13); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(10,18,10,' + (a || 0.5) + ')'); g.addColorStop(1, 'rgba(10,18,10,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  const piatra = (c, k, x, y, w, ton) => { umbra(c, x, y - 2, w * 0.62); A.ob(c, 'piatra' + k, x, y, w, 0, { ay: 0.96, flip: w % 2 > 1 }); };
  const ceata = (c, b, y0, y1, col, a) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, 0)); g.addColorStop(0.6, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(b.x0, y0, b.x1 - b.x0, y1 - y0); };
  /* rând de plante îndepărtate, pierdute în aer */
  function rand(c, b, nume, y, s, pas, seed, aer, a) { const w = Math.round(b.x1 - b.x0), h = Math.round(s * 2.1), q = document.createElement('canvas'); q.width = w * 2; q.height = h * 2; const x = q.getContext('2d'), R = rng(seed); x.scale(2, 2); for (let i = -pas; i < w + pas; i += pas * (0.6 + R() * 0.7)) { const n = nume[Math.floor(R() * nume.length)]; CRT(n[0], x, i, h - 2, s * (0.75 + R() * 0.45) * (n[2] || 1), Object.assign({ seed: Math.floor(R() * 9) }, n[1])); } x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgba(aer, a); x.fillRect(0, 0, w, h); c.drawImage(q, b.x0, y - h + 2, w, h); }
  const BG3 = {
    forest: (c, b) => {
      sky(c, b, 440); clouds(c, [[170, 120, 46], [610, 70, 34, 0.75], [930, 170, 32, 0.7]]);
      A.land(c, b.x0, b.x1, 446, 0.8, 300, { kind: 'wild', only: 'ridge' });
      rand(c, b, [['conifer', {}, 1.1], ['tree', {}]], 448, 92, 26, 4, '#9fc0c4', 0.42); rand(c, b, [['conifer', {}, 1.2], ['tree', {}]], 456, 132, 62, 9, '#6f9a94', 0.2);
      A.field(c, b.x0, b.x1, 446, b.y1, 0.9, 120); ceata(c, b, 400, 480, '#dcebe4', 0.25);
      for (const [x, y, rx] of [[120, 472, 90], [300, 456, 70], [690, 466, 92], [880, 454, 64]]) umbra(c, x + 8, y, rx, 0.55);
      piatra(c, 1, 560, 556, 92); piatra(c, 2, 626, 562, 44); piatra(c, 1, 60, 502, 55); A.ob(c, 'ciuperca', 356, 570, 0, 34); A.ob(c, 'ciuperca', 960, 526, 0, 26, { flip: 1 }); return true;
    },
    jungle: (c, b) => {
      sky(c, b, 430, '#dfeee0', '#8fc0c4');
      rand(c, b, [['tree', {}], ['palm', {}, 1.15]], 420, 190, 54, 3, '#b9d6c8', 0.62); ceata(c, b, 300, 440, '#e2f0e6', 0.4); rand(c, b, [['tree', {}, 1.1], ['palm', {}, 1.2]], 446, 250, 74, 8, '#6fa08a', 0.42); ceata(c, b, 340, 470, '#d6ebdc', 0.35); rand(c, b, [['tree', {}], ['fern', {}, 0.5], ['palm', {}]], 466, 260, 88, 15, '#1f4a34', 0.34);
      A.field(c, b.x0, b.x1, 456, b.y1, 0.9, 700, { top: '#1f4a2a', bot: '#12301c' }); ceata(c, b, 420, 500, '#cfe6d4', 0.3);
      /* raze de lumină printre frunze */
      c.save(); c.globalCompositeOperation = 'screen'; for (const [x, w] of [[180, 60], [420, 90], [700, 70], [900, 50]]) { const g = c.createLinearGradient(x, b.y0, x - 120, 500); g.addColorStop(0, 'rgba(255,248,200,0.30)'); g.addColorStop(1, 'rgba(255,248,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, b.y0); c.lineTo(x + w, b.y0); c.lineTo(x + w - 90, 500); c.lineTo(x - 150, 500); c.fill(); } c.restore();
      for (const [x, y, rx] of [[60, 474, 70], [285, 472, 100], [655, 462, 60], [800, 476, 110]]) umbra(c, x + 8, y, rx, 0.6); piatra(c, 1, 470, 572, 84); return true;
    },
    desert: (c, b) => {
      sky(c, b, 410, '#f3dfba', '#4f8fc4'); sunDisc(c, 815, 105, 32);
      if (!A.strat(c, 'nisip', b.x0, b.x1, 372, b.y1, 0.42, { off: 500, ton: ['rgba(240,214,170,0.5)', 'rgba(240,214,170,0.5)'] })) return false;
      ceata(c, b, 360, 440, '#f6e6c6', 0.5); A.strat(c, 'nisip', b.x0, b.x1, 404, b.y1, 0.95, { off: 240, ton: ['rgba(214,150,74,0.20)', 'rgba(150,92,40,0.24)'] });
      for (const [x, y, h] of [[100, 486, 158], [655, 458, 100], [950, 496, 180]]) { umbra(c, x + h * 0.14, y - 2, h * 0.4, 0.5); A.ob(c, 'saguaro', x, y, 0, h, { ay: 0.99, flip: x > 600 }); }
      piatra(c, 3, 165, 556, 110); piatra(c, 3, 110, 560, 50); piatra(c, 3, 690, 524, 40); piatra(c, 3, 830, 580, 62); return true;
    },
    arctic: (c, b) => {
      sky(c, b, 410, '#eaf2f8', '#6f9fca'); clouds(c, [[220, 110, 48, 0.7], [760, 150, 40, 0.6]]);
      if (!A.strat(c, 'gheata', b.x0, b.x1, 330, b.y1, 0.62, { off: 100, ton: ['rgba(150,190,222,0.30)', 'rgba(150,190,222,0.10)'] })) return false; ceata(c, b, 360, 440, '#eef6fb', 0.5);
      const edge = (x) => 512 + 9 * Math.sin(x * 0.011 + 0.5) + 5 * A.noise1(x * 0.05) + 3 * A.noise1(x * 0.17 + 7);
      c.save(); c.beginPath(); c.moveTo(b.x0, 380); c.lineTo(b.x1, 380); for (let x = b.x1; x >= b.x0 - 4; x -= 4) c.lineTo(x, edge(x)); c.closePath(); c.clip(); A.strat(c, 'gheata', b.x0, b.x1, 382, b.y1, 1.0, { off: 820 }); c.restore();
      /* apa: adâncă, cu unde și oglindirea ghețarului */
      c.save(); c.beginPath(); c.moveTo(b.x0, b.y1); for (let x = b.x0; x <= b.x1 + 4; x += 4) c.lineTo(x, edge(x)); c.lineTo(b.x1, b.y1); c.closePath(); c.clip();
      const wg = c.createLinearGradient(0, 500, 0, 690); wg.addColorStop(0, '#2c6c90'); wg.addColorStop(0.4, '#164a6e'); wg.addColorStop(1, '#0a2a46'); c.fillStyle = wg; c.fillRect(b.x0, 480, b.x1 - b.x0, b.y1 - 480);
      const R = rng(12); for (let i = 0; i < 420; i++) { const d = Math.pow(R(), 1.2), y = 522 + d * (b.y1 - 522), x = lerp(b.x0, b.x1, R()), w = 8 + d * 46, k = R(); c.fillStyle = k > 0.55 ? 'rgba(190,224,242,' + (0.05 + 0.16 * R()) + ')' : 'rgba(4,22,40,' + (0.08 + 0.14 * R()) + ')'; c.beginPath(); c.ellipse(x, y, w, 0.8 + d * 2.4, 0, 0, TAU); c.fill(); }
      c.restore();
      /* buza de gheață: albastră și translucidă, cu crăpături */
      for (let x = b.x0; x < b.x1; x += 2) { const y = edge(x), h = 15 + 7 * A.noise1(x * 0.06 + 3) + 3 * A.noise1(x * 0.4), g = c.createLinearGradient(0, y - 1, 0, y + h); const q = 0.5 + 0.5 * A.noise1(x * 0.22 + 40); g.addColorStop(0, '#f4fafd'); g.addColorStop(0.25, mix('#bcdcec', '#8fc2dc', q)); g.addColorStop(0.8, mix('#5fa3c8', '#3f86b0', q)); g.addColorStop(1, 'rgba(40,110,150,0)'); c.fillStyle = g; c.fillRect(x, y - 1, 2.4, h + 1); }
      const sloi = (x, y, rx, ry, sd) => { const P = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, q = 1 + 0.16 * A.noise1(i * 1.7 + sd * 9); P.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } const cale = (d) => { c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1] + d)); c.closePath(); }; cale(ry * 1.3); c.fillStyle = 'rgba(70,160,190,0.55)'; c.fill(); cale(ry * 0.6); c.fillStyle = '#7fb9d4'; c.fill(); c.save(); cale(0); c.clip(); A.strat(c, 'gheata', x - rx * 1.3, x + rx * 1.3, y - ry * 4, y + ry * 2, 0.3, { off: sd * 300 }); c.restore(); };
      sloi(745, 570, 104, 13, 1); sloi(120, 584, 62, 8, 2); sloi(960, 602, 52, 7, 3); sloi(900, 656, 90, 11, 4); sloi(40, 666, 120, 14, 5); return true;
    },
    savanna: (c, b) => {
      sky(c, b, 430, '#f4dfb4', '#5a9cc8'); sunDisc(c, 850, 128, 28); clouds(c, [[300, 120, 40, 0.6], [640, 90, 30, 0.5]]);
      A.land(c, b.x0, b.x1, 440, 0.62, 900, { kind: 'wild', only: 'ridge', pal: 'vara' }); c.save(); c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(0, 300, 0, 446); g.addColorStop(0, 'rgba(236,212,172,0)'); g.addColorStop(0.5, 'rgba(236,212,172,0.5)'); g.addColorStop(1, 'rgba(240,218,172,0.85)'); c.fillStyle = g; c.fillRect(b.x0, 300, b.x1 - b.x0, 146); c.restore();
      if (!A.strat(c, 'savana', b.x0, b.x1, 408, b.y1, 0.45, { off: 200, ton: ['rgba(240,214,160,0.45)', 'rgba(240,214,160,0.2)'] })) return false;
      rand(c, b, [['tree', { v: 'acacia' }]], 440, 64, 92, 5, '#d8c294', 0.42); ceata(c, b, 400, 470, '#f2dfb2', 0.4);
      A.strat(c, 'savana', b.x0, b.x1, 432, b.y1, 0.95, { off: 900, ton: ['rgba(238,206,130,0.18)', 'rgba(120,84,30,0.2)'] });
      for (const [x, y, rx] of [[130, 474, 110], [935, 470, 110]]) umbra(c, x + 10, y, rx, 0.5); piatra(c, 3, 420, 572, 74); piatra(c, 3, 470, 576, 34); return true;
    },
    ocean: (c, b) => {
      const g = c.createLinearGradient(0, Math.min(b.y0, -100), 0, 590); g.addColorStop(0, '#4fb4d8'); g.addColorStop(0.35, '#1f7fae'); g.addColorStop(0.8, '#0f4f7c'); g.addColorStop(1, '#0c3f66'); c.fillStyle = g; c.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      if (!A.strat(c, 'fund', b.x0, b.x1, 440, b.y1, 0.6, { off: 300, ton: ['rgba(24,104,148,0.84)', 'rgba(22,96,136,0.72)'] })) return false;
      ceata(c, b, 420, 600, '#1c6a98', 0.5); A.strat(c, 'nisip', b.x0, b.x1, 530, b.y1, 0.8, { off: 980, ton: ['rgba(28,104,142,0.55)', 'rgba(24,74,96,0.22)'] });
      /* rețeaua de lumină de pe nisip */
      c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round'; const R = rng(31); for (let i = 0; i < 150; i++) { const x = lerp(b.x0, b.x1, R()), y = 556 + Math.pow(R(), 1.2) * (b.y1 - 556), w = 14 + R() * 30; c.strokeStyle = 'rgba(190,236,240,' + (0.06 + R() * 0.12) + ')'; c.lineWidth = 1 + R() * 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.5, y - 5 + R() * 10, x + w, y + (R() - 0.5) * 7); c.stroke(); }
      for (const [x, w, a] of [[120, 90, 0.16], [330, 60, 0.11], [560, 110, 0.16], [800, 70, 0.11], [990, 90, 0.13]]) { const yt = Math.min(b.y0, -100), q = c.createLinearGradient(x, yt, x - 170, 540); q.addColorStop(0, 'rgba(210,244,250,' + a * 1.5 + ')'); q.addColorStop(1, 'rgba(210,244,250,0)'); c.fillStyle = q; for (const k of [1, 0.6, 0.3]) { c.beginPath(); c.moveTo(x + w * (0.5 - k / 2), yt); c.lineTo(x + w * (0.5 + k / 2), yt); c.lineTo(x - 170 + w * (0.5 + k * 0.9), 560); c.lineTo(x - 170 + w * (0.5 - k * 0.9), 560); c.fill(); } } c.restore();
      const roca = (k, x, y, w) => { piatra(c, k, x, y, w); }; roca(1, 330, 582, 170); roca(2, 258, 584, 70); roca(1, 705, 586, 130); roca(2, 970, 584, 140); roca(1, 28, 588, 130); return true;
    }
  };

  window.FundMarin = (c, b) => A.REAL && BG3.ocean(c, b);   // folosit și la reptilele marine

  /* ==========================================================
     HABITATELE: plante (vii, se leagănă), crengi și animale
     animal: e = emoji (doar în text), n = nume, x,y,r = zona de atingere,
             k = desenul, ax,ay = unde stă (tălpi / centru), s = mărimea
     ========================================================== */
  const H = {
    forest: { n: '🌳 Pădurea', temp: '-10…30°C', rain: 'multă', dark: false,
      plants: [['conifer', 300, 454, 290, { seed: 2 }], ['conifer', 880, 452, 250, { seed: 5 }], ['tree', 120, 470, 255, { seed: 1 }], ['tree', 690, 464, 275, { seed: 4 }], ['fern', 520, 506, 62, { seed: 3 }], ['fern', 955, 574, 86, { seed: 9 }], ['grass', 40, 560, 56, { seed: 2 }], ['flower', 640, 548, 50, { color: '#f4d04a', center: '#c8782a', seed: 3 }], ['grass', 330, 584, 60, { seed: 6 }], ['flower', 90, 590, 54, { color: '#c98ad8', seed: 8 }]],
      branches: [[160, 352, 238, 340], [730, 340, 822, 324]],
      an: [
        { e: '🦌', n: 'Cerbul', d: 'Mănâncă iarbă și frunze. Coarnele îi cad în fiecare iarnă și cresc la loc primăvara.', k: 'deer', ax: 432, ay: 512, s: 150, x: 438, y: 425, r: 78 },
        { e: '🐻', n: 'Ursul brun', d: 'Iarna doarme în bârlog, aproape fără să mănânce, până la primăvară.', k: 'bear', ax: 800, ay: 534, s: 170, x: 800, y: 480, r: 76 },
        { e: '🦊', n: 'Vulpea', d: 'Are coada stufoasă cu care se învelește când doarme.', k: 'fox', ax: 255, ay: 552, s: 112, x: 240, y: 518, r: 58 },
        { e: '🦉', n: 'Bufnița', d: 'Vânează noaptea: vede în întuneric și zboară fără niciun zgomot.', k: 'owl', ax: 800, ay: 326, s: 78, x: 800, y: 292, r: 46 },
        { e: '🐿️', n: 'Veverița', d: 'Strânge nuci și ghinde pentru iarnă și le ascunde prin pădure.', k: 'squirrel', ax: 222, ay: 340, s: 66, x: 212, y: 310, r: 44 }],
      t: 'Pădurile din România au <b>4 anotimpuri</b>. Copacii își pierd frunzele toamna, iar animalele se pregătesc de iarnă: unele dorm, altele își fac provizii.' },
    jungle: { n: '🌴 Jungla', temp: '25…32°C', rain: 'foarte multă', dark: false,
      plants: [['palm', 60, 474, 300, { seed: 1 }], ['tree', 285, 472, 310, { seed: 2, color: '#3f8f3e' }], ['palm', 655, 462, 240, { seed: 3, v: 'treefern' }], ['tree', 800, 476, 330, { seed: 4, color: '#3a8a44' }], ['fern', 905, 506, 84, { seed: 5 }], ['fern', 205, 500, 74, { seed: 6 }], ['fern', 700, 584, 100, { seed: 7 }], ['fern', 30, 590, 110, { seed: 8 }], ['flower', 380, 566, 56, { color: '#e8483a', seed: 2 }], ['flower', 990, 580, 60, { color: '#f08a2a', seed: 5 }]],
      branches: [[340, 306, 468, 290], [700, 300, 590, 282]],
      an: [
        { e: '🐒', n: 'Maimuța', d: 'Se cațără și sare din copac în copac. Coada o ajută să se țină.', k: 'monkey', ax: 438, ay: 293, s: 88, x: 438, y: 262, r: 54 },
        { e: '🦜', n: 'Papagalul', d: 'Are pene foarte colorate și un cioc puternic care sparge nuci.', k: 'parrot', o: { flip: true }, ax: 612, ay: 285, s: 84, x: 612, y: 262, r: 54 },
        { e: '🐆', n: 'Jaguarul', d: 'Cea mai mare pisică din America. Înoată foarte bine!', k: 'bigcat', o: { v: 'jaguar', seed: 2 }, ax: 520, ay: 540, s: 178, x: 518, y: 486, r: 74 },
        { e: '🐍', n: 'Șarpele', d: 'Se ascunde printre frunze. Unii șerpi de junglă sunt verzi ca frunzele.', k: 'snake', o: { v: 'green', seed: 1 }, ax: 205, ay: 566, s: 150, x: 195, y: 548, r: 58 },
        { e: '🐸', n: 'Broasca colorată', d: 'Culorile vii le spun dușmanilor: „Atenție, sunt otrăvitoare!”', k: 'frog', o: { color: '#e4472c', speed: 0, seed: 3 }, ax: 850, ay: 568, s: 62, x: 852, y: 550, r: 42 }],
      t: 'În junglă e <b>cald și plouă aproape în fiecare zi</b>. Aici trăiesc mai multe feluri de plante și animale decât oriunde altundeva pe Pământ!' },
    desert: { n: '🏜️ Deșertul', temp: '0…50°C', rain: 'aproape deloc', dark: false, plants: [], branches: [],
      an: [
        { e: '🐪', n: 'Cămila', d: 'Cocoașa ei e plină cu <b>grăsime</b>, nu cu apă! Poate merge zile întregi fără să bea.', k: 'camel', ax: 470, ay: 512, s: 200, x: 478, y: 420, r: 92 },
        { e: '🦂', n: 'Scorpionul', d: 'Ziua stă ascuns sub pietre, la umbră, și iese noaptea, când e răcoare.', k: 'scorp', ax: 262, ay: 560, s: 74, x: 258, y: 544, r: 44 },
        { e: '🦎', n: 'Șopârla', d: 'Ridică picioarele pe rând ca să nu se ardă pe nisipul fierbinte.', k: 'lizard', o: { speed: 0, color: '#b89a5a', seed: 2 }, ax: 720, ay: 566, s: 120, x: 716, y: 554, r: 48 },
        { e: '🐍', n: 'Șarpele cu clopoței', d: 'Se mișcă în lateral pe nisip, ca să atingă cât mai puțin solul fierbinte.', k: 'snake', o: { v: 'rattle', seed: 4 }, ax: 868, ay: 520, s: 132, x: 862, y: 502, r: 54 },
        { e: '🦅', n: 'Vulturul', d: 'Planează sus pe cer și caută de mâncare de la mare înălțime.', k: 'bird', o: { v: 'eagle', seed: 1 }, fly: 1, ax: 300, ay: 170, s: 120, x: 300, y: 165, r: 62 }],
      t: 'În deșert <b>plouă foarte rar</b>. Ziua e fierbinte, iar noaptea poate fi frig. Plantele (cactușii) își țin apa în tulpini groase, iar animalele se ascund de căldură.' },
    arctic: { n: '❄️ Arctica', temp: '-40…10°C', rain: 'zăpadă', dark: false, plants: [], branches: [],
      an: [
        { e: '🐻‍❄️', n: 'Ursul polar', d: 'Sub blana albă are pielea <b>neagră</b>, care adună căldura Soarelui, și un strat gros de grăsime.', k: 'bear', o: { v: 'polar', seed: 2 }, ax: 395, ay: 490, s: 195, x: 398, y: 428, r: 84 },
        { e: '🦭', n: 'Foca', d: 'Grăsimea groasă o ține caldă în apa înghețată.', k: 'seal', o: { seed: 1 }, ax: 748, ay: 566, s: 124, x: 745, y: 540, r: 58 },
        { e: '🐧', n: 'Pinguinul', d: 'Atenție: pinguinii trăiesc la <b>Polul Sud</b> (Antarctica), nu la Polul Nord! Stau strânși unii în alții ca să le fie cald.', k: 'penguin', o: { seed: 1 }, ax: 884, ay: 482, s: 82, x: 880, y: 444, r: 60 },
        { e: '🦊', n: 'Vulpea polară', d: 'Iarna e albă ca zăpada, iar vara se face maro, ca să nu fie văzută.', k: 'fox', o: { v: 'arctic', seed: 5 }, ax: 185, ay: 498, s: 100, x: 172, y: 468, r: 52 },
        { e: '🐋', n: 'Balena', d: 'Respiră aer, așa că iese la suprafață și suflă un jet de apă.', k: 'whale', o: { v: 'whale', speed: 0.15, seed: 1 }, sea: 1, ax: 420, ay: 584, s: 250, x: 440, y: 566, r: 70 }],
      t: 'La poli e <b>foarte frig</b>, iar marea e înghețată mare parte din an. Animalele de aici au <b>blană deasă și grăsime groasă</b> ca să nu le fie frig.' },
    savanna: { n: '🦁 Savana', temp: '20…35°C', rain: 'doar vara', dark: false,
      plants: [['tree', 130, 472, 240, { v: 'acacia', seed: 1 }], ['tree', 935, 468, 255, { v: 'acacia', seed: 4 }], ['grass', 420, 520, 46, { color: '#c9b04f', seed: 1 }], ['grass', 650, 590, 60, { color: '#bfa646', seed: 2 }], ['grass', 40, 505, 50, { color: '#c9b04f', seed: 3 }], ['grass', 985, 592, 60, { color: '#bfa646', seed: 5 }], ['grass', 230, 592, 56, { color: '#c4aa48', seed: 7 }]],
      branches: [],
      an: [
        { e: '🦁', n: 'Leul', d: 'Trăiește în grup. Leoaicele vânează, iar leul păzește teritoriul.', k: 'bigcat', o: { v: 'lion', seed: 1 }, ax: 318, ay: 540, s: 170, x: 318, y: 486, r: 72 },
        { e: '🦒', n: 'Girafa', d: 'Cel mai înalt animal: gâtul lung o ajută să mănânce frunze din vârful copacilor.', k: 'giraffe', o: { speed: 0, seed: 2 }, ax: 745, ay: 492, s: 205, x: 752, y: 360, r: 92 },
        { e: '🐘', n: 'Elefantul', d: 'Cel mai mare animal de pe uscat. Cu trompa bea apă, ia mâncare și se stropește!', k: 'elephant', o: { speed: 0, seed: 1 }, ax: 520, ay: 500, s: 180, x: 528, y: 424, r: 88 },
        { e: '🦓', n: 'Zebra', d: 'Dungile o ajută să se piardă în turmă: leul nu știe pe care s-o aleagă.', k: 'zebra', o: { seed: 3 }, ax: 118, ay: 570, s: 128, x: 122, y: 504, r: 66 },
        { e: '🦏', n: 'Rinocerul', d: 'Are pielea groasă ca o armură și unul sau două coarne pe nas.', k: 'rhino', o: { seed: 2 }, ax: 880, ay: 574, s: 158, x: 890, y: 528, r: 72 }],
      t: 'Savana din Africa e o câmpie uriașă cu iarbă înaltă și câțiva copaci. Aici trăiesc cele mai mari animale de pe uscat.' },
    ocean: { n: '🌊 Oceanul', temp: '-2…30°C', rain: '-', dark: true,
      plants: [['algae', 110, 572, 170, { seed: 1 }], ['coral', 235, 566, 84, { seed: 2 }], ['algae', 880, 574, 190, { seed: 3 }], ['coral', 730, 562, 96, { seed: 4, color: '#f2a03c' }], ['coral', 505, 572, 70, { seed: 6, color: '#c77bd0' }], ['algae', 980, 574, 120, { seed: 7, color: '#3f8a4a' }], ['coral', 60, 578, 64, { seed: 9, color: '#f06a8a' }]],
      branches: [],
      an: [
        { e: '🐠', n: 'Peștele clovn', d: 'Trăiește printre tentaculele anemonei, care îl apără de dușmani.', k: 'clown', o: { seed: 2 }, swim: 0.35, ax: 350, ay: 436, s: 78, x: 345, y: 452, r: 56 },
        { e: '🐙', n: 'Caracatița', d: 'Are 8 brațe și își schimbă culoarea ca să se ascundă.', k: 'octopus', o: { seed: 1 }, ax: 610, ay: 572, s: 120, x: 610, y: 532, r: 62 },
        { e: '🦈', n: 'Rechinul', d: 'Simte o picătură de sânge de la mare depărtare. Unii rechini sunt uriași, dar mănâncă doar plancton.', k: 'shark', o: { speed: 0.4, seed: 1 }, swim: 1, ax: 500, ay: 215, s: 235, x: 500, y: 212, r: 80 },
        { e: '🐢', n: 'Țestoasa de mare', d: 'Înoată mii de kilometri și se întoarce pe plaja unde s-a născut ca să-și depună ouăle.', k: 'turtle', o: { seed: 2 }, swim: 0.8, ax: 820, ay: 330, s: 150, x: 822, y: 328, r: 64 },
        { e: '🐬', n: 'Delfinul', d: 'Nu e pește, e mamifer! Respiră aer și e foarte inteligent.', k: 'dolphin', o: { speed: 0.5, seed: 3 }, swim: 0.9, ax: 195, ay: 190, s: 175, x: 195, y: 188, r: 68 }],
      t: 'Oceanul acoperă <b>aproape trei sferturi</b> din Pământ! În el trăiesc animale de la cele mai mici (plancton) până la cel mai mare animal din istorie: <b>balena albastră</b>.' }
  };
  for (const k in H) H[k].an.forEach((a, i) => { a.sc = 1; a.i = i; });

  /* creangă pe care stă un animal (iese din coroana copacului) */
  function branch(ctx, q, t, i) {
    const sw = Math.sin(t * 1.1 + i * 2) * 1.2, x0 = q[0], y0 = q[1], x1 = q[2], y1 = q[3] + sw, dx = x1 - x0, col = '#6a4a2e';
    const P = [[x0, y0], [x0 + dx * 0.4, lerp(y0, y1, 0.4) + 3], [x1, y1], [x1 + dx * 0.22, y1 - 5 + sw]], O = taper(P, 11, 3.5);
    ctx.save(); ctx.lineJoin = 'round'; LW = 1.4;
    shape(ctx, O, col, { tension: 0.5, hi: 0.2 });
    ctx.strokeStyle = 'rgba(40,24,12,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + dx * 0.1, y0 + 1); ctx.quadraticCurveTo(x0 + dx * 0.5, lerp(y0, y1, 0.5) + 4, x1, y1 + 1); ctx.stroke();
    const leafAt = (lx, ly, a, s) => { ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + sw * 0.03); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.5, -s * 0.42, s, 0); ctx.quadraticCurveTo(s * 0.5, s * 0.42, 0, 0); const g = ctx.createLinearGradient(0, -s * 0.4, 0, s * 0.4); g.addColorStop(0, '#6fb555'); g.addColorStop(1, '#3d8a3c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2a6230'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); };
    const ex = x1 + dx * 0.22, ey = y1 - 5 + sw, sg = dx > 0 ? 0 : PI;
    leafAt(ex, ey, sg - 0.5, 20); leafAt(ex, ey, sg + 0.35, 18); leafAt(ex - dx * 0.08, ey + 1, sg - 1.2, 16); leafAt(x0 + dx * 0.3, lerp(y0, y1, 0.3) + 5, sg + 1.2, 15);
    ctx.restore();
  }
  /* jetul balenei: abur care urcă și se risipește */
  function spout(ctx, x, y, t) {
    const u = (t * 0.22) % 1; if (u > 0.5) return; const k = u / 0.5, a = Math.sin(k * PI);
    ctx.save(); ctx.globalAlpha = a * 0.75;
    for (let i = 0; i < 7; i++) { const sp = (i - 3) * 0.16, h = (34 + (i % 3) * 14) * (1 - Math.pow(1 - Math.min(1, k * 1.6), 3)); const g = ctx.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 5 - Math.abs(i - 3) * 0.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sp * h * 0.4, y - h * 0.7, x + sp * h * 1.5, y - h + Math.abs(sp) * h * 1.6); ctx.stroke(); }
    ctx.restore();
  }
  function thermo(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = s * 0.07; ctx.strokeStyle = '#dfe6f2'; ctx.fillStyle = 'rgba(255,255,255,0.14)';
    A.roundRectPath(ctx, -s * 0.13, -s * 0.5, s * 0.26, s * 0.74, s * 0.13); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, s * 0.32, s * 0.22, 0, TAU); ctx.fillStyle = '#e8503a'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8503a'; ctx.fillRect(-s * 0.055, -s * 0.2, s * 0.11, s * 0.5); ctx.restore();
  }
  function drop(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.bezierCurveTo(s * 0.5, s * 0.05, s * 0.36, s * 0.5, 0, s * 0.5); ctx.bezierCurveTo(-s * 0.36, s * 0.5, -s * 0.5, s * 0.05, 0, -s * 0.5);
    const g = ctx.createLinearGradient(-s * 0.3, -s * 0.3, s * 0.3, s * 0.5); g.addColorStop(0, '#9fd6ff'); g.addColorStop(1, '#3a8fe0'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#dfe6f2'; ctx.lineWidth = s * 0.06; ctx.stroke(); ctx.restore();
  }

  defineModule({
    id: 'habitats', title: 'Habitatele lumii', sub: 'Pădure, junglă, deșert, Arctica, savană și ocean',
    start: function (api) {
      const ctx = api.ctx; let hk = 'forest', sel = null, selT = 0;
      const r = api.row(''), bs = {};
      for (const k in H) bs[k] = api.button(r, H[k].n, () => set(k));
      function set(k) { hk = k; sel = null; for (const q in bs) bs[q].classList.toggle('on', q === k); api.say('<b>' + H[k].n + '.</b> ' + H[k].t + ' Atinge un animal ca să afli cum s-a adaptat.'); }
      let V = null, bg = null, bgKey = '';
      api.pointer({ down: (x, y) => {
        if (!V) return; const p = V.inv(x, y); let best = null, bd = 1e9;
        for (const q of H[hk].an) { const d = Math.hypot((q.cx === undefined ? q.x : q.cx) - p[0], (q.cy === undefined ? q.y : q.cy) - p[1]); if (d < q.r && d / q.r < bd) { bd = d / q.r; best = q; } }
        if (best) { sel = best; selT = 0; api.say('<b>' + best.e + ' ' + best.n + '.</b> ' + best.d); }
      } });
      set('forest');
      function background() {
        const dpr = Math.min(2, api.DPR || window.devicePixelRatio || 1), key = [hk, api.W, api.H, dpr, V.k.toFixed(4), Math.round(V.ox), Math.round(V.oy), A.vgN, A.obN].join('|');
        if (key === bgKey && bg) return bg;
        if (!bg) bg = document.createElement('canvas');
        bg.width = Math.max(1, Math.round(api.W * dpr)); bg.height = Math.max(1, Math.round(api.H * dpr));
        const c = bg.getContext('2d'); c.save(); c.scale(dpr, dpr); c.translate(V.ox, V.oy); c.scale(V.k, V.k);
        const mar = { x0: -V.ox / V.k - 2, x1: (api.W - V.ox) / V.k + 2, y0: -V.oy / V.k - 2, y1: (api.H - V.oy) / V.k + 2 }; if (!(A.REAL && A.strat && A.obImg('piatra1') && BG3[hk](c, mar))) { c.clearRect(mar.x0, mar.y0, mar.x1 - mar.x0, mar.y1 - mar.y0); BG[hk](c, mar); } c.restore();
        bgKey = key; return bg;
      }
      return {
        frame: function (dt, t) {
          selT += dt; const h = H[hk];
          V = window.Fit(api, 1000, 600);
          ctx.drawImage(background(), 0, 0, api.W, api.H);
          ctx.save(); V.apply(ctx);
          const sea = hk === 'ocean';
          /* tot ce stă pe sol, de la cel mai îndepărtat la cel mai apropiat */
          const items = [];
          h.plants.forEach((p) => items.push({ y: p[2], p: p }));
          h.an.forEach((a) => items.push({ y: a.fly || a.swim ? -1e3 + a.ay : PERCH[a.k] ? 1e3 : a.ay, a: a }));
          h.branches.forEach((q, i) => items.push({ y: -1, b: q, i: i }));
          items.sort((p, q) => p.y - q.y);
          for (const it of items) {
            if (it.b) { branch(ctx, it.b, t, it.i); continue; }
            if (it.p) { const p = it.p; window.Creatures.draw(p[0], ctx, p[1], p[2], p[3], t, p[4] || {}); continue; }
            const a = it.a, on = sel === a; a.sc = A.damp(a.sc, on ? 1.12 : 1, 8, dt);
            let x = a.ax, y = a.ay;
            if (a.swim) { x += Math.sin(t * 0.45 + a.i * 2.1) * 20 * a.swim; y += Math.sin(t * 0.8 + a.i * 1.3) * 7 * a.swim; }
            if (a.fly) { x += Math.sin(t * 0.3) * 34; y += Math.sin(t * 0.5 + 1) * 12; }
            a.cx = a.x + (x - a.ax); a.cy = a.y + (y - a.ay);
            if (PERCH[a.k]) { const bi = h.branches.findIndex((q) => Math.min(q[0], q[2]) - 20 < a.ax && a.ax < Math.max(q[0], q[2]) + 30 && Math.abs(q[3] - a.ay) < 40); if (bi >= 0) y += Math.sin(t * 1.1 + bi * 2) * 1.2; }
            else if (!a.swim && !a.fly && !a.sea) { ctx.fillStyle = hk === 'arctic' ? 'rgba(90,130,170,0.22)' : 'rgba(30,30,10,0.22)'; ctx.beginPath(); ctx.ellipse(x, y - 1, a.s * (a.k === 'giraffe' ? 0.3 : 0.46) * a.sc, a.s * 0.045, 0, 0, TAU); ctx.fill(); }
            if (a.k === 'clown') window.Fauna.anemone(ctx, 330, 512, 96, t, { seed: 2 });
            if (a.k === 'penguin') { window.Fauna.penguin(ctx, a.ax - 40, a.ay - 12, a.s * 0.86, t, { seed: 4, flip: true }); window.Fauna.penguin(ctx, a.ax + 34, a.ay - 8, a.s * 0.9, t, { seed: 7 }); }
            if (a.sea) {
              /* balena iese la suprafață: se vede doar spinarea, restul e sub apă */
              const up = Math.sin(t * 0.22 * TAU - 0.6) * 4, WL = 578;
              ctx.save(); ctx.beginPath(); ctx.rect(-2000, -2000, 5000, 2000 + WL); ctx.clip(); drawAnimal(ctx, a, x, y - up, a.s * a.sc, t); ctx.restore();
              ctx.save(); ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.rect(-2000, WL, 5000, 200); ctx.clip(); drawAnimal(ctx, a, x, y - up, a.s * a.sc, t); ctx.restore();
              ctx.strokeStyle = 'rgba(235,246,252,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + 4, WL, a.s * 0.46, 3.5, 0, 0, TAU); ctx.stroke();
              spout(ctx, x + a.s * 0.3, WL - 8 - up, t);
            } else drawAnimal(ctx, a, x, y, a.s * a.sc, t);
          }
          if (sea) { /* câteva bule care urcă */
            for (let i = 0; i < 7; i++) { const u = (t * 0.07 + i / 7) % 1, x = 566 + Math.sin(u * 9 + i * 2) * 9 + (i % 2) * 14, y = 560 - u * 620, rr = 2.4 + (i % 3) * 1.2; ctx.strokeStyle = 'rgba(235,248,255,' + 0.6 * (1 - u * 0.5) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.22, 0, TAU); ctx.fill(); }
          }
          /* animalul ales: un inel discret și numele */
          const ls = Math.max(15, A.labelSize(api.unit) / V.k);
          if (sel) { const a = sel, px = a.cx === undefined ? a.x : a.cx, py = a.cy === undefined ? a.y : a.cy, al = 0.55 + 0.2 * Math.sin(selT * 2.2); ctx.strokeStyle = 'rgba(255,236,150,' + al + ')'; ctx.lineWidth = Math.max(2.5, 2 / V.k); ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.arc(px, py, a.r * 1.04, 0, TAU); ctx.stroke(); ctx.setLineDash([]); A.label(ctx, a.n, clamp(px, 90, 910), Math.max(ls, py - a.r - ls * 1.1), { size: ls, bg: A.LABEL_BG, color: '#ffe08a' }); }
          /* fișa habitatului */
          const fs = Math.max(15, 13 / V.k), pw = fs * 12.8, phh = fs * 3.9, px = 14, py = 12;
          A.panel(ctx, px, py, pw, phh, { r: fs * 0.7 });
          thermo(ctx, px + fs * 1.05, py + fs * 1.05, fs * 1.25); A.text(ctx, h.temp, px + fs * 2, py + fs * 1.1, { size: fs, align: 'left', halo: false });
          drop(ctx, px + fs * 1.05, py + fs * 2.8, fs * 1.05); A.text(ctx, 'Ploaie: ' + h.rain, px + fs * 2, py + fs * 2.85, { size: fs * 0.95, align: 'left', halo: false });
          if (!sel) A.label(ctx, 'Atinge un animal', 1000 - 14, py + fs * 1.05, { size: fs * 0.95, bg: A.LABEL_BG, align: 'right' });
          ctx.restore();
        }
      };
    }
  });
})();
