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

  /* vulpe; v: 'arctic' → vulpe polară */
  function fox(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const arc = o.v === 'arctic', col = o.color || (arc ? '#e9edf1' : '#d8702c'), wht = arc ? '#ffffff' : '#f7ecdb', sock = arc ? '#cfd6de' : '#3b2a22', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'pad', thigh: 1.5, haunch: 2.3, hup: 0.3 };
    const lg = (hx, c, fx, bend, dark) => { const r = leg(ctx, hx, -31, 31.7, 4.4, c, Object.assign({ fx: fx, bend: bend, pad: dark }, L)); ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = dark; ctx.lineWidth = 4.4; seg(ctx, lerp(r[0], r[2], 0.25), lerp(r[1], r[3], 0.25), r[2], r[3] - 2.4); ctx.restore(); };
    lg(-25, sh(col, -0.25), -3, 1, sh(sock, -0.2)); lg(15, sh(col, -0.25), 3, -1, sh(sock, -0.2));
    const tw = I.tw * 2.2;
    const T = [[-30, -41], [-44, -47 + tw * 0.3], [-62, -46 + tw], [-78, -37 + tw], [-67, -27 + tw * 0.7], [-46, -30 + tw * 0.2], [-32, -33]];
    shape(ctx, T, col, { tension: 0.5 });
    clipDraw(ctx, T, () => { const g = ctx.createLinearGradient(-60, 0, -74, 0); g.addColorStop(0, rgba(wht, 0)); g.addColorStop(1, wht); ctx.fillStyle = g; ctx.fillRect(-95, -80, 40, 90); }, 0.5);
    fur(ctx, T, rgba(sh(col, -0.4), 0.6), 3, 1);
    const B = brz([[-35, -37], [-29, -46], [-7, -46], [13, -48], [24, -43], [23, -31], [10, -26], [-12, -27], [-29, -29]], I);
    shape(ctx, B, col, { belly: wht, sheen: [-6, -44, 22, 5, 0.28] }); fur(ctx, B, rgba(sh(col, -0.4), 0.55), 2.2, -1);
    clipDraw(ctx, B, () => { ctx.fillStyle = rgba(wht, 0.9); ell(ctx, 25, -30, 7, 11, 0.3); ctx.fill(); });
    ctx.save(); ctx.translate(27, -48); ctx.rotate(I.nod);
    const eh = arc ? 9 : 13;
    for (const [ex, ey, r] of [[-3, -7, -0.25], [4, -8, 0.1]]) { ctx.save(); ctx.translate(ex, ey); ctx.rotate(r); shape(ctx, [[-3.6, 1], [-1, -eh], [3.6, 0]], arc ? col : '#3b2a22', { tension: 0.25 }); shape(ctx, [[-1.8, 0], [-0.6, -eh * 0.65], [2, -0.5]], arc ? '#e8cfc8' : '#f1dccb', { tension: 0.25, line: false }); ctx.restore(); }
    const Hd = [[-7, -5], [0, -10], [8, -8.5], [14, -3.5], [23, 0.5], [23.6, 3.6], [13, 7.5], [3, 8.5], [-6, 5]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    clipDraw(ctx, Hd, () => { ctx.fillStyle = wht; ctx.beginPath(); ctx.moveTo(26, 2.2); ctx.quadraticCurveTo(13, 3, 7, 1); ctx.quadraticCurveTo(-1, 2, -9, 9); ctx.lineTo(-9, 13); ctx.lineTo(26, 13); ctx.closePath(); ctx.fill(); }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#1c1412'; ell(ctx, 23, 1.6, 1.9, 1.5); ctx.fill();
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(22.5, 3.6); ctx.quadraticCurveTo(17, 6.4, 12, 5.6); ctx.stroke();
    eye(ctx, 9.5, -2.6, 1.7, t, { seed: s0, iris: arc ? '#8a5a2a' : '#c8822a' });
    ctx.restore();
    lg(-21, col, -1, 1, sock); lg(18, col, 1, -1, sock);
    end(ctx);
  }

  /* urs; v: 'polar' */
  function bear(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const pol = o.v === 'polar', col = o.color || (pol ? '#f1eee3' : '#7b4e2b'), s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'pad', thigh: 1.35, haunch: 2.0, hup: 0.4 };
    const lg = (hx, c, fx, bend) => { const r = leg(ctx, hx, -27, 27.8, 10.5, c, Object.assign({ fx: fx, bend: bend }, L)); ctx.strokeStyle = pol ? '#55524c' : '#22160e'; ctx.lineWidth = LW * 1.3; for (let i = 0; i < 3; i++) seg(ctx, r[2] + 9 + i * 1.1, r[3] - 3.4 + i * 1.2, r[2] + 12 + i * 0.6, r[3] - 2.4 + i * 1.1); };
    lg(-28, sh(col, pol ? -0.14 : -0.28), -4, 1); lg(17, sh(col, pol ? -0.14 : -0.28), 4, -1);
    shape(ctx, [[-41, -45], [-47, -43], [-46, -36], [-40, -36]], col, { tension: 0.5 });
    const B = brz([[-43, -33], [-39, -50], [-21, -58], [-1, -55], [15, -60], [30, -55], [37, -42], [32, -27], [10, -20], [-16, -20], [-37, -23]], I, 0.8);
    shape(ctx, B, col, { lo: pol ? 0.2 : 0.38, sheen: [-4, -52, 28, 7, 0.25] }); fur(ctx, B, rgba(sh(col, -0.4), pol ? 0.4 : 0.6), 3, -1);
    ctx.save(); ctx.translate(pol ? 41 : 37, pol ? -48 : -46); ctx.rotate(0.12 + I.nod * 0.8);
    for (const [ex, ey] of [[-5, -11], [4, -13]]) { ell(ctx, ex, ey, 4.6, 4.6); paint(ctx, col, ey - 5, ey + 5, {}); ctx.fillStyle = pol ? '#c9b6a2' : sh(col, -0.45); dot(ctx, ex, ey + 0.4, 2.3); }
    const Hd = pol ? [[-12, -9], [-2, -14], [9, -13], [18, -7.5], [30, -4.5], [32, 1.5], [22, 8], [5, 11], [-10, 7]] : [[-11, -10], [-2, -15], [9, -14], [17, -7], [25, -3.5], [27, 2.5], [18, 8.5], [4, 11], [-9, 7]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true, lo: pol ? 0.2 : 0.38 });
    const nx = pol ? 31 : 26;
    if (!pol) clipDraw(ctx, Hd, () => { ctx.fillStyle = 'rgba(222,188,146,0.78)'; ell(ctx, 22, 3.5, 9.5, 6.5); ctx.fill(); }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#1a1210'; ell(ctx, nx - 0.6, -1, 3, 2.3); ctx.fill();
    ctx.strokeStyle = pol ? '#5a5048' : '#2a1a10'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(nx - 0.5, 1.4); ctx.lineTo(nx - 1.5, 4); ctx.quadraticCurveTo(nx - 7, 7.6, nx - 13, 5.6); ctx.stroke();
    eye(ctx, 9, -4.6, 1.6, t, { seed: s0 });
    ctx.restore();
    lg(-23, col, -1, 1); lg(21, col, 1, -1);
    end(ctx);
  }

  /* cerb (cu coarne) */
  function deer(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#a9693a', wht = '#f3e6d0', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'hoof', thigh: 1.6, haunch: 2.9, hup: 0.2, hoof: '#2a1c14' };
    const lg = (hx, c, fx, bend) => leg(ctx, hx, -44, 44.8, 3.5, c, Object.assign({ fx: fx, bend: bend }, L));
    lg(-26, sh(col, -0.28), -3, 1); lg(15, sh(col, -0.28), 3, -1);
    shape(ctx, [[-33, -57], [-39, -55], [-39 + I.tw * 0.6, -47], [-34, -49]], wht, { tension: 0.5 });
    const B = brz([[-35, -48], [-31, -58], [-9, -58], [8, -61], [16, -70], [21, -85], [29, -84], [28, -70], [26, -56], [22, -44], [10, -38], [-12, -38], [-30, -40]], I, 0.4);
    shape(ctx, B, col, { belly: wht, sheen: [-6, -55, 22, 5, 0.28] }); fur(ctx, B, rgba(sh(col, -0.4), 0.5), 2, -1);
    clipDraw(ctx, B, () => { ctx.fillStyle = rgba(wht, 0.85); ell(ctx, -36, -49, 5, 9); ctx.fill(); const g = ctx.createLinearGradient(14, 0, 30, 0); g.addColorStop(0, rgba(sh(col, -0.3), 0)); g.addColorStop(1, rgba(sh(col, -0.3), 0.55)); ctx.fillStyle = g; ctx.fillRect(12, -82, 20, 36); });
    ctx.save(); ctx.translate(26, -87); ctx.rotate(I.nod);
    const antler = (dx, c, rot) => { ctx.save(); ctx.translate(dx, 0); ctx.rotate(rot || 0); stroke2(ctx, [[0, -6], [-6, -18], [-5, -32], [3, -43]], 2.3, c); stroke2(ctx, [[-2, -10], [5, -15], [8, -22]], 1.7, c); stroke2(ctx, [[-6, -22], [2, -27], [5, -34]], 1.6, c); stroke2(ctx, [[-5, -33], [-11, -38], [-12, -45]], 1.5, c); ctx.restore(); };
    antler(5, '#a8926c', 0.42);
    shape(ctx, [[-3, -5], [-12, -11], [-13, -6], [-5, -1]], col, { tension: 0.5 });
    const Hd = [[-6, -5], [1, -8.5], [8, -6], [17, -1], [18.6, 2.5], [14, 5.6], [3, 6.5], [-5, 3]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true, belly: wht });
    ctx.fillStyle = '#1e1410'; ell(ctx, 17.6, 1, 1.9, 1.6); ctx.fill();
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(17.5, 3.6); ctx.quadraticCurveTo(14, 5, 11, 4.4); ctx.stroke();
    eye(ctx, 6.5, -2.4, 1.8, t, { seed: s0 });
    antler(0, '#d6c39c');
    ctx.restore();
    lg(-22, col, -1, 1); lg(18, col, 1, -1);
    end(ctx);
  }

  /* zebră */
  function zebra(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = '#f3f0e8', blk = '#25211f', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'hoof', thigh: 1.5, haunch: 2.6, hup: 0.2, hoof: '#1c1816' };
    const lg = (hx, c, fx, bend) => { const r = leg(ctx, hx, -46, 46.8, 4.6, c, Object.assign({ fx: fx, bend: bend }, L)); ctx.save(); ctx.strokeStyle = blk; ctx.lineWidth = 1.5; ctx.lineCap = 'butt'; for (let i = 1; i < 6; i++) { const u = i / 6, px = lerp(r[0], r[2], u), py = lerp(r[1], r[3], u); seg(ctx, px - 2.4, py - 0.5, px + 2.4, py + 0.5); } for (let i = 2; i < 5; i++) { const u = i / 5, px = lerp(hx, r[0], u), py = lerp(-46, r[1], u); seg(ctx, px - 3.2, py - 0.8, px + 3.2, py + 0.8); } ctx.restore(); };
    lg(-27, '#cfcbc2', -3, 1); lg(16, '#cfcbc2', 3, -1);
    stroke2(ctx, [[-36, -55], [-41, -46], [-42 + I.tw, -36]], 2.2, col); shape(ctx, [[-43 + I.tw, -37], [-45 + I.tw * 1.6, -26], [-40 + I.tw * 1.6, -26], [-40 + I.tw, -37]], blk, { tension: 0.4 });
    /* coama dreaptă */
    const M = taper([[7, -64], [15, -75], [21, -89], [25, -95]], 7, 5).map((p) => [p[0] - 2.6, p[1] - 1.6]);
    shape(ctx, M, blk, { tension: 0.4 }); clipDraw(ctx, M, () => { ctx.strokeStyle = col; ctx.lineWidth = 1.5; for (let i = 0; i < 7; i++) seg(ctx, 2 + i * 3, -62 - i * 5, 10 + i * 3, -68 - i * 5); }, 0.4);
    const B = brz([[-37, -50], [-32, -61], [-9, -61], [8, -63], [17, -72], [23, -87], [33, -86], [32, -72], [29, -58], [25, -46], [10, -39], [-12, -39], [-32, -41]], I, 0.4);
    shape(ctx, B, col, { lo: 0.16, sheen: [-6, -58, 22, 5, 0.2] });
    clipDraw(ctx, B, () => {
      ctx.strokeStyle = blk; ctx.lineCap = 'butt';
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -80, 73, 60); ctx.clip(); ctx.lineWidth = 2.3;
      for (let i = 0; i < 9; i++) { const xx = -36 + i * 5.6, lean = (i < 3 ? (3 - i) * 2.4 : 0); ctx.beginPath(); ctx.moveTo(xx + 2 + lean, -66); ctx.quadraticCurveTo(xx + 4 - lean * 0.3, -52, xx - lean, -36); ctx.stroke(); }
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(13, -100, 40, 70); ctx.clip(); ctx.lineWidth = 2.1;
      for (let i = 0; i < 9; i++) { const yy = -40 - i * 6; ctx.beginPath(); ctx.moveTo(8, yy - 9); ctx.quadraticCurveTo(22, yy - 3, 38, yy + 6); ctx.stroke(); }
      ctx.restore();
    });
    path(ctx, B, true); ctx.strokeStyle = '#4a4540'; ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); ctx.translate(28, -89); ctx.rotate(0.5 + I.nod);
    shape(ctx, [[-5, -5], [-7, -16], [-1, -7]], col, { tension: 0.4, lo: 0.15 }); ctx.fillStyle = blk; ell(ctx, -5.6, -13.5, 1.3, 2.2, -0.2); ctx.fill();
    const Hd = [[-7, -6], [2, -9], [12, -7.5], [23, -3.5], [26.5, 1], [24, 5.6], [12, 6], [-4, 5]];
    shape(ctx, Hd, col, { tension: 0.5, lo: 0.16 });
    clipDraw(ctx, Hd, () => { ctx.strokeStyle = blk; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 4.2, -10); ctx.quadraticCurveTo(-3 + i * 4, -2, -8 + i * 4.6, 7); ctx.stroke(); } ctx.fillStyle = '#2a2422'; ell(ctx, 25.5, 1.5, 6.4, 7); ctx.fill(); }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = '#4a4540'; ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#0c0a0a'; ell(ctx, 24.5, 0.2, 1, 0.7, 0.4); ctx.fill();
    eye(ctx, 6, -2.6, 1.8, t, { seed: s0 });
    ctx.restore();
    lg(-23, col, -1, 1); lg(19, col, 1, -1);
    end(ctx);
  }

  /* cămilă cu o cocoașă (dromader) */
  function camel(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#c9a16b', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'pad', thigh: 1.5, haunch: 2.8, hup: 0.16, split: 0.48 };
    const lg = (hx, c, fx, bend) => { const r = leg(ctx, hx, -50, 50.8, 4.4, c, Object.assign({ fx: fx, bend: bend }, L)); ctx.fillStyle = sh(c, -0.22); ell(ctx, r[0], r[1], 3.1, 3.4); ctx.fill(); };
    lg(-27, sh(col, -0.26), -3, 1); lg(13, sh(col, -0.26), 3, -1);
    stroke2(ctx, [[-36, -57], [-41, -49], [-42 + I.tw, -39]], 2, col); ctx.fillStyle = sh(col, -0.4); ell(ctx, -42 + I.tw * 1.3, -36, 1.8, 3.4, 0.1); ctx.fill();
    const nk = I.nod * 20;
    const B = brz([[-37, -54], [-33, -64], [-21, -69], [-9, -84], [3, -86], [11, -73], [19, -66], [26, -60], [32, -56], [37, -62 + nk * 0.3], [39, -76 + nk * 0.6], [40, -91 + nk], [47, -91 + nk], [48, -74 + nk * 0.6], [47, -57], [40, -46], [28, -42], [12, -43], [-10, -42], [-31, -45]], I, 0.3);
    shape(ctx, B, col, { tension: 0.5, belly: '#e4cba0', sheen: [-4, -76, 16, 8, 0.28] });
    fur(ctx, B.slice(1, 7), rgba(sh(col, -0.4), 0.5), 2.4, -1);
    clipDraw(ctx, B, () => { ctx.strokeStyle = rgba(sh(col, -0.35), 0.45); ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(22, -64); ctx.quadraticCurveTo(17, -54, 22, -44); ctx.moveTo(-26, -66); ctx.quadraticCurveTo(-21, -56, -27, -45); ctx.stroke(); }, 0.5);
    ctx.save(); ctx.translate(43.5, -94 + nk); ctx.rotate(-0.05 + I.nod * 0.6);
    ell(ctx, -4.5, -5.5, 2.6, 3.2, -0.3); paint(ctx, col, -9, -2, {});
    const Hd = [[-6, -4], [1, -7.5], [9, -6], [17, -3], [20.5, 1], [17, 5.6], [6, 5.4], [-5, 3.6]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    ctx.strokeStyle = '#4a3420'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(20, 2.4); ctx.quadraticCurveTo(15, 3.4, 10, 2.6); ctx.moveTo(18.4, -1.6); ctx.lineTo(16.6, -0.4); ctx.stroke();
    eye(ctx, 6.5, -2.6, 1.7, t, { seed: s0 });
    ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW * 1.4; ctx.beginPath(); ctx.arc(6.5, -2.6, 2.2, PI * 1.05, PI * 1.9); ctx.stroke();
    ctx.restore();
    lg(-23, col, -1, 1); lg(17, col, 1, -1);
    end(ctx);
  }

  /* felină mare; v: 'lion' | 'jaguar' */
  function bigcat(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const lion = o.v !== 'jaguar', col = o.color || (lion ? '#cfa15c' : '#dba646'), wht = '#f6ead2', dk = '#2a1a10', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'pad', thigh: 1.5, haunch: 2.5, hup: 0.3 };
    const spots = (n, x0, y0, w, h, r) => { for (let i = 0; i < n; i++) { const px = x0 + ((i * 37) % 97) / 97 * w, py = y0 + ((i * 53) % 89) / 89 * h; ctx.fillStyle = 'rgba(160,96,28,0.6)'; dot(ctx, px, py, r * 0.62); ctx.strokeStyle = dk; ctx.lineWidth = r * 0.52; const a0 = (i * 2.1) % TAU; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(px, py, r, a0 + k * 2.1, a0 + k * 2.1 + 1.45); ctx.stroke(); } } };
    const lg = (hx, c, fx, bend) => { const r = leg(ctx, hx, -34, 34.8, 7.4, c, Object.assign({ fx: fx, bend: bend }, L)); if (!lion) { ctx.fillStyle = dk; for (let i = 0; i < 6; i++) { const u = 0.15 + i * 0.14; dot(ctx, lerp(r[0], r[2], u) + (i % 2 ? 1.6 : -1.6), lerp(r[1], r[3], u), 0.95); dot(ctx, lerp(hx, r[0], u) + (i % 2 ? -2 : 2), lerp(-34, r[1], u), 1.1); } } };
    lg(-29, sh(col, -0.28), -3, 1); lg(17, sh(col, -0.28), 3, -1);
    const tw = I.tw * 3, TP = [[-38, -46], [-52, -42], [-61, -31 + tw * 0.5], [-68, -22 + tw]], T = taper(TP, 5.6, 3.6);
    shape(ctx, T, col, { tension: 0.5 });
    if (lion) { ctx.fillStyle = '#5a3a1e'; ell(ctx, -69.5, -20.5 + tw, 4.6, 3.3, 0.8); ctx.fill(); } else clipDraw(ctx, T, () => { ctx.fillStyle = dk; for (let i = 1; i < 9; i++) { const u = i / 9, k = u * 3, a = TP[Math.min(2, Math.floor(k))], b = TP[Math.min(3, Math.floor(k) + 1)], f = k - Math.floor(k); dot(ctx, lerp(a[0], b[0], f), lerp(a[1], b[1], f), 1.3); } }, 0.5);
    const B = brz([[-41, -40], [-35, -51], [-9, -51], [13, -55], [27, -49], [27, -33], [10, -27], [-14, -28], [-33, -31]], I);
    shape(ctx, B, col, { belly: wht, sheen: [-6, -49, 24, 5, 0.28] }); fur(ctx, B, rgba(sh(col, -0.4), 0.5), 2, -1);
    if (!lion) clipDraw(ctx, B, () => spots(30, -40, -50, 68, 20, 1.9));
    ctx.save(); ctx.translate(31, -50); ctx.rotate(I.nod);
    if (lion) {
      const M = [[-2, -17], [-13, -15], [-21, -6], [-23, 6], [-19, 18], [-9, 26], [1, 27], [8, 20], [11, 10], [2, 4], [4, -8]];
      shape(ctx, M, '#8b5a28', { tension: 0.5, lo: 0.45 });
      clipDraw(ctx, M, () => { ctx.strokeStyle = 'rgba(60,34,12,0.32)'; ctx.lineWidth = LW * 0.9; ctx.beginPath(); for (let i = 0; i < 22; i++) { const a = 1.3 + i * 0.19, r0 = 9 + (i % 3) * 3.4, cx = -5, cy = 3; ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.1); ctx.quadraticCurveTo(cx + Math.cos(a + 0.12) * (r0 + 4), cy + Math.sin(a + 0.12) * (r0 + 4) * 1.1 + 1, cx + Math.cos(a + 0.2) * (r0 + 8), cy + Math.sin(a + 0.2) * (r0 + 8) * 1.15 + 3); } ctx.stroke(); }, 0.5);
    }
    for (const [ex, ey] of [[-3, -9.5], [5, -10.5]]) { ell(ctx, ex, ey, 3.8, 3.8); paint(ctx, col, ey - 4, ey + 4, {}); ctx.fillStyle = lion ? '#6a4420' : dk; dot(ctx, ex, ey + 0.3, 1.8); }
    const Hd = [[-8, -7], [0, -12], [10, -10], [17, -4], [19.5, 2.5], [15, 8.5], [4, 10], [-7, 6]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    clipDraw(ctx, Hd, () => { ctx.fillStyle = rgba(wht, 0.9); ell(ctx, 15, 5.5, 7.5, 5.5); ctx.fill(); if (!lion) { ctx.fillStyle = dk; for (let i = 0; i < 9; i++) dot(ctx, -6 + ((i * 7) % 13), -10 + ((i * 5) % 9), 0.75); } }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#6a3a30'; ctx.beginPath(); ctx.moveTo(17.4, -0.6); ctx.lineTo(20.2, 0.4); ctx.lineTo(18.6, 2.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a2a18'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(18.6, 2.8); ctx.quadraticCurveTo(16, 6.6, 10.5, 5.4); ctx.stroke();
    ctx.fillStyle = 'rgba(60,40,20,0.6)'; for (const [wx, wy] of [[13, 3], [15, 4.4], [12.4, 5]]) dot(ctx, wx, wy, 0.35);
    eye(ctx, 9, -3.4, 1.8, t, { seed: s0, iris: lion ? '#c8962a' : '#b8c05a' });
    ctx.restore();
    lg(-24, col, -1, 1); lg(21, col, 1, -1);
    end(ctx);
  }

  /* rinocer */
  function rhino(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#8f8a84', s0 = o.seed || 0, I = idle(t, s0);
    const L = { foot: 'stump', thigh: 1.25, haunch: 1.7, hup: 0.4, split: 0.55 };
    const lg = (hx, c, fx, bend) => leg(ctx, hx, -24, 24.7, 10.5, c, Object.assign({ fx: fx, bend: bend }, L));
    lg(-29, sh(col, -0.25), -4, 1); lg(15, sh(col, -0.25), 4, -1);
    stroke2(ctx, [[-45, -44], [-49, -36], [-49 + I.tw, -28]], 1.8, col); ctx.fillStyle = sh(col, -0.5); ell(ctx, -49 + I.tw * 1.3, -26, 1.4, 2.6); ctx.fill();
    const B = brz([[-46, -31], [-43, -48], [-27, -56], [-5, -54], [13, -58], [29, -53], [35, -40], [30, -25], [8, -19], [-18, -19], [-40, -22]], I, 0.6);
    shape(ctx, B, col, { belly: '#b5b0a6', sheen: [-6, -50, 28, 6, 0.22] });
    clipDraw(ctx, B, () => { ctx.strokeStyle = rgba(sh(col, -0.5), 0.5); ctx.lineWidth = LW * 1.2; ctx.beginPath(); ctx.moveTo(14, -60); ctx.quadraticCurveTo(7, -40, 15, -18); ctx.moveTo(-24, -58); ctx.quadraticCurveTo(-17, -40, -27, -18); ctx.moveTo(-40, -38); ctx.quadraticCurveTo(-34, -34, -32, -26); ctx.stroke(); });
    ctx.save(); ctx.translate(34, -41); ctx.rotate(0.34 + I.nod * 0.6);
    for (const [ex, c] of [[-7, sh(col, -0.2)], [-2, col]]) shape(ctx, [[ex - 2.6, -9], [ex - 2.4, -20], [ex + 3.4, -11]], c, { tension: 0.4 });
    shape(ctx, [[13, -7], [16.5, -17], [20.5, -6.4]], '#cfc6b4', { tension: 0.25 });
    shape(ctx, [[22.5, -5], [28.6, -24], [32.5, -2.6]], '#d9d0bd', { tension: 0.25 });
    const Hd = [[-10, -10], [0, -13], [10, -9.5], [22, -6], [31, -3.5], [33, 4], [25, 9.5], [8, 10.5], [-8, 8]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    ctx.strokeStyle = rgba(sh(col, -0.55), 0.7); ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(32.4, 5); ctx.quadraticCurveTo(26, 6.6, 20, 5.4); ctx.moveTo(29.6, -0.6); ctx.lineTo(28, 0.8); ctx.moveTo(2, -12); ctx.quadraticCurveTo(-1, -2, 3, 9); ctx.stroke();
    eye(ctx, 9.5, -3.4, 1.5, t, { seed: s0 });
    ctx.restore();
    lg(-24, col, -1, 1); lg(20, col, 1, -1);
    end(ctx);
  }

  /* veveriță așezată, cu o ghindă în lăbuțe — size ≈ înălțimea */
  function squirrel(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#b9582a', wht = '#f5e6cd', s0 = o.seed || 0, I = idle(t, s0), tw = I.tw * 1.6;
    const T = [[-7, -4], [-21, -8], [-33, -28], [-37 + tw, -56], [-28 + tw * 1.4, -76], [-13 + tw * 1.4, -79], [-7 + tw, -67], [-15 + tw * 0.6, -55], [-17, -37], [-10, -20]];
    shape(ctx, T, col, { tension: 0.5, hi: 0.3 }); fur(ctx, T, rgba(sh(col, -0.4), 0.6), 3.4, 1); fur(ctx, T, rgba(sh(col, 0.4), 0.5), 3, -1);
    shape(ctx, [[-10, -4], [-15, -24], [-10 + I.br * 0.3, -43], [1, -51], [11, -45], [14, -26], [10, -5], [0, -2]], col, { tension: 0.5 });
    ctx.save(); path(ctx, [[-10, -4], [-15, -24], [-10, -43], [1, -51], [11, -45], [14, -26], [10, -5], [0, -2]], true, 0.5); ctx.clip(); ctx.fillStyle = wht; ell(ctx, 11, -26, 6.5, 20, 0.05); ctx.fill(); ctx.restore();
    shape(ctx, [[-11, -16], [-3, -23], [9, -19], [13, -9], [8, -2], [-6, -2]], col, { tension: 0.5, sheen: true });
    shape(ctx, [[3, -5.5], [12, -5], [19, -3], [19, 0], [4, 0.4]], sh(col, -0.1), { tension: 0.4 });
    ctx.save(); ctx.translate(5, -57); ctx.rotate(I.nod * 0.8);
    shape(ctx, [[-6, -8], [-7.5, -22], [-0.5, -10]], col, { tension: 0.3 }); ctx.strokeStyle = sh(col, -0.35); ctx.lineWidth = LW * 0.8; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-7 + i * 0.8, -20); ctx.lineTo(-9 + i * 1.5, -27 + i); } ctx.stroke();
    const Hd = [[-9, -4], [-5, -11], [4, -12], [12, -7], [18, -0.5], [15, 5.5], [5, 8], [-6, 5]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    clipDraw(ctx, Hd, () => { ctx.fillStyle = wht; ell(ctx, 11, 6, 10, 5, -0.2); ctx.fill(); }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.fillStyle = '#2a1612'; ell(ctx, 17.6, -0.4, 1.3, 1.1); ctx.fill();
    eye(ctx, 6.5, -3.4, 2.4, t, { seed: s0 });
    ctx.restore();
    /* lăbuțele din față țin o ghindă */
    const nib = Math.sin(t * 9 + s0) > 0.6 ? 0.6 : 0;
    stroke2(ctx, [[6, -40], [12, -35], [17, -41 - nib]], 3.4, col);
    ctx.save(); ctx.translate(19.5, -44 - nib); ctx.rotate(0.3); ell(ctx, 0, 0, 3.2, 4.2); paint(ctx, '#b98a3e', -4, 4, {}); ctx.fillStyle = '#6a4a26'; ctx.beginPath(); ctx.arc(0, -1.2, 3.5, PI, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    end(ctx);
  }

  /* maimuță așezată pe o creangă — size ≈ înălțimea */
  function monkey(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#8a5e36', skin = '#e6c39c', s0 = o.seed || 0, I = idle(t, s0), tw = I.tw * 3;
    stroke2(ctx, [[-11, -6], [-20, 6], [-23 + tw * 0.4, 24], [-16 + tw, 37], [-7 + tw, 33], [-9 + tw, 25]], 3.4, col);
    const B = [[-12, -4], [-16, -24], [-11 + I.br * 0.3, -43], [0, -49], [9, -43], [11, -24], [7, -4]];
    shape(ctx, B, col, { tension: 0.5, belly: '#c9a276' }); fur(ctx, B, rgba(sh(col, -0.4), 0.5), 2.4, -1);
    /* piciorul îndoit și laba care ține creanga */
    shape(ctx, [[-11, -15], [-2, -24], [11, -22], [18, -13], [14, -4], [0, -2], [-9, -4]], col, { tension: 0.5, sheen: true });
    stroke2(ctx, [[14, -10], [17, -3], [23, 0]], 4, col); shape(ctx, [[19, -2.5], [27, -2], [28, 1.6], [19, 2]], skin, { tension: 0.4 });
    /* brațul sprijinit pe genunchi */
    stroke2(ctx, [[3, -41], [7, -29], [15, -21]], 4.6, col); ctx.fillStyle = skin; ell(ctx, 16.5, -20, 2.6, 2); ctx.fill(); ctx.strokeStyle = sh(skin, -0.45); ctx.lineWidth = LW * 0.8; ctx.stroke();
    ctx.save(); ctx.translate(2, -58); ctx.rotate(I.nod);
    ell(ctx, -8.5, 0, 3.6, 4.2); paint(ctx, skin, -4, 4, {});
    const Hd = [[-10, -2], [-8, -10], [0, -13.5], [9, -10], [12, -2], [10, 6], [2, 9], [-7, 6]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true }); fur(ctx, Hd, rgba(sh(col, -0.4), 0.5), 2, -1);
    const F = [[-2, -1], [1, -8], [8, -8.5], [12.4, -2], [13.5, 4], [9, 8.6], [2, 8], [-2, 4]];
    shape(ctx, F, skin, { tension: 0.5, lo: 0.25 });
    ctx.fillStyle = '#4a2e20'; dot(ctx, 11.6, 1.6, 0.5); dot(ctx, 9.8, 1.9, 0.5);
    ctx.strokeStyle = '#6a4630'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(12.4, 4.8); ctx.quadraticCurveTo(9, 6.6, 5, 5.2); ctx.stroke();
    eye(ctx, 8.4, -3, 1.6, t, { seed: s0, iris: '#7a4a20' }); eye(ctx, 2.6, -3, 1.6, t, { seed: s0, iris: '#7a4a20' });
    ctx.restore();
    end(ctx);
  }

  /* bufniță așezată — size ≈ înălțimea */
  function owl(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#8b6b47', pale = '#e9dcc0', s0 = o.seed || 0, I = idle(t, s0), tn = Math.sin(t * 0.45 + s0) * 2.4;
    ctx.strokeStyle = '#b89a48'; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; for (const fx of [-6, 6]) for (let i = -1; i <= 1; i++) seg(ctx, fx + i * 1.2, -3, fx + i * 2.8, 1.5);
    shape(ctx, [[-13, -22], [-9, -2], [-2, 12], [4, 12], [9, -2], [12, -22]], sh(col, -0.2), { tension: 0.4 });
    const B = [[-16, -6], [-20.5 - I.br * 0.2, -32], [-15, -54], [0, -60], [15, -54], [20.5 + I.br * 0.2, -32], [16, -6], [0, -1]];
    shape(ctx, B, col, { tension: 0.5 });
    clipDraw(ctx, B, () => { ctx.fillStyle = pale; ell(ctx, 0, -22, 12.5, 25); ctx.fill(); ctx.strokeStyle = rgba(sh(col, -0.35), 0.75); ctx.lineWidth = 1.3; for (let r = 0; r < 6; r++) for (let i = -2; i <= 2; i++) { const px = i * 4.6 + (r % 2) * 2.3, py = -40 + r * 6.6; if (Math.abs(px) > 11.5) continue; ctx.beginPath(); ctx.arc(px, py, 1.9, 0.2, PI - 0.2); ctx.stroke(); } }, 0.5);
    for (const sd of [-1, 1]) { const W = [[sd * 15, -50], [sd * 22, -30], [sd * 18, -8], [sd * 12, -22], [sd * 12, -44]]; shape(ctx, W, sh(col, -0.14), { tension: 0.5 }); clipDraw(ctx, W, () => { ctx.strokeStyle = rgba(sh(col, -0.5), 0.5); ctx.lineWidth = LW; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sd * 12, -44 + i * 8); ctx.quadraticCurveTo(sd * 18, -38 + i * 8, sd * 23, -40 + i * 9); ctx.stroke(); } }, 0.5); }
    /* capul */
    ctx.save(); ctx.translate(0, -58);
    for (const sd of [-1, 1]) shape(ctx, [[sd * 8, -11], [sd * 15, -22], [sd * 16, -8]], sh(col, -0.1), { tension: 0.3 });
    const Hd = [[-18, 0], [-15, -13], [0, -17], [15, -13], [18, 0], [10, 11], [0, 13], [-10, 11]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true });
    clipDraw(ctx, Hd, () => { for (const sd of [-1, 1]) { ell(ctx, sd * 7.4 + tn, 0, 8.6, 9.6); ctx.fillStyle = pale; ctx.fill(); ctx.strokeStyle = rgba(sh(col, -0.4), 0.8); ctx.lineWidth = LW * 1.2; ctx.stroke(); } }, 0.5);
    for (const sd of [-1, 1]) eye(ctx, sd * 7 + tn * 1.2, -0.5, 4.4, t, { seed: s0, iris: '#f0b21e', pupil: 0.55, period: 4.1 });
    ctx.fillStyle = '#c9a23e'; ctx.strokeStyle = '#6a5220'; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.moveTo(-2.2 + tn * 1.3, 3); ctx.quadraticCurveTo(tn * 1.3, 4, 2.2 + tn * 1.3, 3); ctx.lineTo(tn * 1.3, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    end(ctx);
  }

  /* papagal ara, așezat — size ≈ înălțimea corpului (coada atârnă sub creangă) */
  function parrot(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const red = '#d63a2c', blue = '#2c62c6', yel = '#f2c230', s0 = o.seed || 0, I = idle(t, s0);
    const tl = I.tw * 1.2;
    shape(ctx, taper([[-5, -12], [-12 + tl * 0.4, 22], [-18 + tl, 56]], 11, 2.5), blue, { tension: 0.5 });
    shape(ctx, taper([[-3, -12], [-7 + tl * 0.4, 20], [-11 + tl, 46]], 8, 2), red, { tension: 0.5 });
    ctx.strokeStyle = '#55504a'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; for (let i = -1; i <= 1; i++) seg(ctx, 1 + i * 1.4, -4, 2 + i * 3, 1.5);
    const B = [[-10, -8], [-14.5, -30], [-9, -50], [3, -58], [12, -50], [12.5 + I.br * 0.3, -28], [5, -7]];
    shape(ctx, B, red, { tension: 0.5, sheen: [0, -44, 9, 10, 0.3] });
    const W = [[-10, -46], [-16, -24], [-13, -2], [-8, 8], [-1, -14], [1, -40]];
    shape(ctx, W, blue, { tension: 0.5 });
    clipDraw(ctx, W, () => { ctx.fillStyle = red; ell(ctx, -5, -46, 10, 9); ctx.fill(); ctx.fillStyle = yel; ctx.beginPath(); ctx.moveTo(-18, -36); ctx.quadraticCurveTo(-6, -30, 4, -34); ctx.lineTo(4, -24); ctx.quadraticCurveTo(-6, -19, -18, -24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(16,36,90,0.55)'; ctx.lineWidth = LW; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-13 + i * 3.4, -22); ctx.quadraticCurveTo(-12 + i * 3, -8, -10 + i * 1.6, 6); ctx.stroke(); } }, 0.5);
    path(ctx, W, true, 0.5); ctx.strokeStyle = sh(blue, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); ctx.translate(4, -59); ctx.rotate(I.nod * 1.6);
    const Hd = [[-10, 2], [-9, -8], [0, -13], [9, -9], [11, 0], [8, 8], [-2, 10]];
    shape(ctx, Hd, red, { tension: 0.5, sheen: true });
    clipDraw(ctx, Hd, () => { ctx.fillStyle = '#f7f1e8'; ell(ctx, 7, 0, 6.4, 6.6); ctx.fill(); ctx.strokeStyle = 'rgba(120,40,40,0.4)'; ctx.lineWidth = 0.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(2.5, 1 + i * 2); ctx.lineTo(9, 2 + i * 2); ctx.stroke(); } }, 0.5);
    path(ctx, Hd, true, 0.5); ctx.strokeStyle = sh(red, -0.5); ctx.lineWidth = LW; ctx.stroke();
    shape(ctx, [[9.5, 4], [14.6, 5.4], [14, 10.5], [9.6, 9]], '#2c2826', { tension: 0.4 });
    shape(ctx, [[9, -6], [16, -5.6], [20.5, 0.6], [18.6, 9.6], [15.4, 4], [9.6, 3.6]], '#efe5cf', { tension: 0.45 });
    eye(ctx, 6, -2.4, 1.7, t, { seed: s0, iris: '#f2e6a8', pupil: 0.45 });
    ctx.restore();
    end(ctx);
  }

  /* șarpe; v: 'green' (de junglă) | 'rattle' (cu clopoței) — size ≈ lungimea desenului */
  function snake(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const rat = o.v === 'rattle', col = o.color || (rat ? '#c9a878' : '#5fae3c'), s0 = o.seed || 0, I = idle(t, s0), ph = t * (rat ? 1.1 : 0.7) + s0;
    const P = [], n = 22;
    for (let i = 0; i <= n; i++) { const u = i / n, lift = Math.pow(clamp((u - 0.74) / 0.26, 0, 1), 1.4); P.push([lerp(-48, 30, u) + lift * 6, -5 - Math.sin(u * 9.5 - ph) * 5.5 * (1 - lift) * (0.5 + u * 0.6) - lift * 22 + I.nod * 20 * lift]); }
    const wf = (u) => (u < 0.12 ? lerp(1.6, 6.5, u / 0.12) : u > 0.86 ? lerp(8.4, 6.2, (u - 0.86) / 0.14) : lerp(6.5, 8.4, Math.sin((u - 0.12) / 0.74 * PI)));
    if (rat) { const a = P[0], sk = Math.sin(t * 38) * 0.8; for (let i = 0; i < 5; i++) { ell(ctx, a[0] - 1.4 - i * 2.3, a[1] - i * 1.5 + (i % 2 ? sk : -sk), 1.9 - i * 0.14, 2.3 - i * 0.2, -0.5); paint(ctx, '#e3d3ac', a[1] - 8, a[1] + 3, {}); } }
    const O = taper(P, wf);
    shape(ctx, O, col, { tension: 0.4, grad: rat ? [sh(col, 0.2), col, '#ead9b4'] : [sh(col, 0.25), col, '#d9e68a'] });
    clipDraw(ctx, O, () => {
      if (rat) { for (let i = 2; i < n - 1; i += 2) { const p = P[i], q = P[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]); ctx.save(); ctx.translate(p[0], p[1] - 1.2); ctx.rotate(a); ctx.fillStyle = '#7a5630'; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.moveTo(-3.3, 0); ctx.lineTo(0, -3.3); ctx.lineTo(3.3, 0); ctx.lineTo(0, 3.3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
      else { ctx.fillStyle = 'rgba(30,90,30,0.5)'; for (let i = 1; i < n; i++) { const p = P[i]; dot(ctx, p[0], p[1] - 1.6, 1.1); dot(ctx, p[0] + 1.8, p[1] + 0.6, 0.7); } }
    }, 0.4);
    path(ctx, O, true, 0.4); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    const h = P[n], g = P[n - 1], ha = Math.atan2(h[1] - g[1], h[0] - g[0]) * 0.35;
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ha + 0.1);
    const fl = ((t * 0.5 + s0) % 1) < 0.22 ? Math.sin(((t * 0.5 + s0) % 1) / 0.22 * PI) : 0;
    if (fl > 0) { ctx.strokeStyle = '#c8303a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(10, 1.6); ctx.lineTo(10 + fl * 7, 2); ctx.lineTo(10 + fl * 9.5, 0.4); ctx.moveTo(10 + fl * 7, 2); ctx.lineTo(10 + fl * 9.5, 3.6); ctx.stroke(); }
    const Hd = rat ? [[-5, -4.4], [2, -5.6], [9, -3], [12, 0.6], [9, 4], [1, 4.8], [-5, 3.4]] : [[-5, -3.8], [2, -4.8], [9, -2.6], [12, 0.6], [9, 3.4], [1, 4], [-5, 3]];
    shape(ctx, Hd, col, { tension: 0.5, sheen: true, belly: rat ? '#ead9b4' : '#d9e68a' });
    ctx.strokeStyle = sh(col, -0.55); ctx.lineWidth = LW * 0.9; ctx.beginPath(); ctx.moveTo(11.6, 1.6); ctx.quadraticCurveTo(6, 2.6, 0, 1.8); ctx.stroke();
    eye(ctx, 5, -1.6, 1.5, t, { seed: s0, iris: rat ? '#d8b040' : '#e8c83a', slit: true, noBlink: true });
    ctx.restore();
    end(ctx);
  }

  /* scorpion de deșert (din profil) */
  function scorp(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#b98a44', dk = sh(col, -0.3), s0 = o.seed || 0, I = idle(t, s0), tw = I.tw * 1.2, pc = Math.sin(t * 1.4 + s0) * 1.2;
    const legs = (c, dx) => { for (let i = 0; i < 4; i++) { const bx = -9 + i * 6.4 + dx; stroke2(ctx, [[bx, -8], [bx + (i - 1.5) * 3.6, -15], [bx + (i - 1.5) * 7.4, -0.6]], 1.7, c); } };
    const claw = (c, dy) => { stroke2(ctx, [[15, -9], [23, -14 + dy], [30, -11 + dy + pc * 0.4]], 2.6, c); ctx.save(); ctx.translate(31, -11 + dy + pc * 0.4); shape(ctx, [[-3, -2.6], [5, -4.6], [13, -2 - pc * 0.4], [6, -0.6], [-2, 1]], c, { tension: 0.45 }); shape(ctx, [[-2, 0], [6, 0.6], [12.5, 1 + pc * 0.5], [5, 3.6], [-2.6, 2.6]], c, { tension: 0.45 }); ctx.restore(); };
    legs(dk, 2); claw(dk, -4);
    const TP = [[-19, -8], [-29, -10], [-37, -18], [-38 + tw * 0.4, -29], [-32 + tw * 0.8, -38], [-22 + tw, -40]], T = taper(TP, 6.4, 4.6);
    shape(ctx, T, col, { tension: 0.5 });
    clipDraw(ctx, T, () => { ctx.strokeStyle = rgba(sh(col, -0.55), 0.7); ctx.lineWidth = LW; for (let i = 1; i < 5; i++) { const a = TP[i], b = TP[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; seg(ctx, mx - Math.cos(an) * 5, my - Math.sin(an) * 5, mx + Math.cos(an) * 5, my + Math.sin(an) * 5); } }, 0.5);
    ell(ctx, -17.5 + tw, -39.5, 4.4, 3.4, 0.2); paint(ctx, col, -43, -36, {});
    shape(ctx, [[-14.5 + tw, -41], [-9.5 + tw, -37], [-11 + tw, -32], [-13.6 + tw, -37.4]], '#4a2e18', { tension: 0.4 });
    const B = [[-22, -8], [-14, -13.5], [0, -14.5], [12, -12.5], [19, -8.5], [12, -4], [0, -3], [-14, -4]];
    shape(ctx, B, col, { tension: 0.5, sheen: true });
    clipDraw(ctx, B, () => { ctx.strokeStyle = rgba(sh(col, -0.55), 0.65); ctx.lineWidth = LW; for (let i = 0; i < 6; i++) { const xx = -16 + i * 4.6; ctx.beginPath(); ctx.moveTo(xx, -15); ctx.quadraticCurveTo(xx - 1.6, -9, xx, -2); ctx.stroke(); } }, 0.5);
    ctx.fillStyle = '#1a120c'; dot(ctx, 14, -10.4, 0.8); dot(ctx, 11.6, -11.4, 0.6);
    legs(col, 0); claw(col, 0);
    end(ctx);
  }

  /* focă întinsă pe gheață */
  function seal(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#8b9198', bel = '#d9d5c8', s0 = o.seed || 0, I = idle(t, s0), up = I.nod * 18;
    const fl = Math.sin(t * 1.3 + s0) * 2;
    shape(ctx, [[-42, -7], [-55, -14 + fl], [-61, -8 + fl], [-55, -3], [-60, 2 - fl * 0.5], [-52, 2], [-43, -1]], sh(col, -0.2), { tension: 0.45 });
    const B = brz([[-47, -5], [-35, -15], [-13, -24], [9, -27], [22, -32], [29, -43 + up], [36, -50 + up], [44, -46 + up], [43, -34 + up * 0.6], [38, -20], [28, -7], [10, -1.5], [-14, -1], [-35, -1.5]], I, 0.9);
    shape(ctx, B, col, { tension: 0.5, belly: bel, sheen: [-4, -20, 26, 6, 0.3] });
    clipDraw(ctx, B, () => { ctx.fillStyle = 'rgba(60,66,74,0.4)'; for (let i = 0; i < 22; i++) { const px = -40 + ((i * 37) % 71), py = -25 + ((i * 53) % 17); ell(ctx, px, py, 1.2 + (i % 3) * 0.6, 0.9 + (i % 2) * 0.5, i); ctx.fill(); } }, 0.5);
    shape(ctx, [[14, -9], [20, 0], [31, 2.4], [33, 0], [25, -5], [20, -13]], sh(col, -0.22), { tension: 0.45 });
    /* fața */
    ctx.save(); ctx.translate(38, -46 + up);
    ctx.fillStyle = rgba(bel, 0.7); ell(ctx, 4.4, 2.6, 4.4, 3.4); ctx.fill();
    ctx.fillStyle = '#1c1816'; ell(ctx, 7, 0.6, 1.5, 1.1); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.45; for (let i = 0; i < 4; i++) seg(ctx, 5.4, 2.6 + i * 0.5, 13, 0.6 + i * 2);
    ctx.strokeStyle = '#3a342e'; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.moveTo(7, 1.8); ctx.quadraticCurveTo(5.6, 4.2, 2.6, 4); ctx.stroke();
    eye(ctx, 0.5, -2.4, 2.1, t, { seed: s0 });
    ctx.restore();
    end(ctx);
  }

  /* pinguin imperial — size ≈ înălțimea */
  function penguin(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const blk = '#252a33', wht = '#f8f6ee', s0 = o.seed || 0, I = idle(t, s0);
    ctx.rotate(Math.sin(t * 1.1 + s0 * 2) * 0.025);
    for (const fx of [-6, 6]) { ell(ctx, fx + 1.5, -1.4, 6.4, 2.4); paint(ctx, '#4a4a4c', -4, 1, {}); }
    const fw = Math.sin(t * 1.6 + s0) * 0.08;
    ctx.save(); ctx.translate(-13, -58); ctx.rotate(0.12 + fw); shape(ctx, [[0, 0], [-7, 22], [-5, 36], [0, 24], [3, 4]], blk, { tension: 0.5 }); ctx.restore();
    const S = [[-12, -3], [-18 - I.br * 0.2, -28], [-15, -56], [-8, -72], [2, -79], [10, -73], [13, -58], [16.5 + I.br * 0.2, -30], [12, -3], [0, -1]];
    shape(ctx, S, blk, { tension: 0.5, hi: 0.18 });
    clipDraw(ctx, S, () => { ctx.fillStyle = wht; ell(ctx, 5, -30, 12.5, 31, 0.03); ctx.fill(); const g = ctx.createLinearGradient(0, -68, 0, -42); g.addColorStop(0, 'rgba(242,190,60,0.95)'); g.addColorStop(1, 'rgba(242,190,60,0)'); ctx.fillStyle = g; ell(ctx, 6, -52, 10, 13); ctx.fill(); ctx.fillStyle = blk; ell(ctx, 2, -73, 11, 9.5); ctx.fill(); ctx.fillStyle = '#f0b83a'; ell(ctx, -4.5, -66, 3.6, 5.6, 0.5); ctx.fill(); const s = ctx.createLinearGradient(8, 0, 20, 0); s.addColorStop(0, 'rgba(120,140,170,0)'); s.addColorStop(1, 'rgba(120,140,170,0.4)'); ctx.fillStyle = s; ctx.fillRect(6, -62, 14, 62); }, 0.5);
    path(ctx, S, true, 0.5); ctx.strokeStyle = '#0e1016'; ctx.lineWidth = LW; ctx.stroke();
    shape(ctx, [[9, -76.5], [21, -72.6], [9.6, -70.4]], '#2a2a30', { tension: 0.3 }); ctx.strokeStyle = '#e88a3a'; ctx.lineWidth = 1; seg(ctx, 11, -72.2, 17.5, -72.4);
    eye(ctx, 5.4, -75, 1.4, t, { seed: s0 });
    ctx.save(); ctx.translate(12, -57); ctx.rotate(-0.1 - fw); shape(ctx, [[0, 0], [7, 22], [5, 36], [0, 24], [-3, 4]], blk, { tension: 0.5, hi: 0.2 }); ctx.restore();
    end(ctx);
  }

  /* pește-clovn — (x, y) = centrul */
  function clown(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = '#f07c1e', s0 = o.seed || 0, ph = t * 5 + s0 * 3;
    const wv = (xx) => Math.sin(ph - (xx + 50) * 0.06) * 2.2 * Math.pow(clamp((46 - xx) / 92, 0, 1.3), 1.6);
    const W = (pts) => pts.map((p) => [p[0], p[1] + wv(p[0])]);
    const fin = (pts) => { const P = W(pts); shape(ctx, P, col, { tension: 0.5 }); ctx.save(); path(ctx, P, true, 0.5); ctx.clip(); ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 4.4; ctx.stroke(); ctx.restore(); path(ctx, P, true, 0.5); ctx.strokeStyle = '#1c1410'; ctx.lineWidth = LW; ctx.stroke(); };
    fin([[-34, -5], [-50, -15], [-58, 0], [-50, 15], [-34, 5]]);
    fin([[20, -17], [8, -29], [-6, -24], [-16, -28], [-27, -13]]);
    fin([[4, 15], [-2, 27], [-12, 24], [-10, 14]]); fin([[-18, 12], [-24, 21], [-31, 17], [-27, 9]]);
    const B = W([[46, 0], [39, -11], [21, -19], [-4, -19], [-26, -12], [-38, -4.5], [-38, 4.5], [-26, 11], [-4, 17], [21, 16], [39, 9]]);
    shape(ctx, B, col, { grad: ['#d8601a', '#f58a26', '#f8b060'], sheen: [10, -9, 24, 7, 0.35], stroke: '#7a3008' });
    clipDraw(ctx, B, () => { for (const [bx, bw] of [[24, 8], [-5, 10], [-31, 6]]) { ctx.beginPath(); ctx.moveTo(bx - bw / 2, -24); ctx.quadraticCurveTo(bx - bw / 2 - 4, wv(bx), bx - bw / 2, 24); ctx.lineTo(bx + bw / 2, 24); ctx.quadraticCurveTo(bx + bw / 2 + 4, wv(bx), bx + bw / 2, -24); ctx.closePath(); ctx.fillStyle = '#fbf8f0'; ctx.fill(); ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 2; ctx.stroke(); } });
    path(ctx, B, true); ctx.strokeStyle = '#7a3008'; ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); ctx.translate(13, 6 + wv(13)); ctx.rotate(0.5 + Math.sin(ph * 0.9) * 0.3); fin([[0, -2], [-12, 1], [-15, 8], [-3, 6]]); ctx.restore();
    ctx.strokeStyle = '#7a3008'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(45, 2.6); ctx.quadraticCurveTo(41, 5.6, 37, 4.4); ctx.stroke();
    eye(ctx, 36, -3.6, 3.4, t, { seed: s0, white: '#fbf8f0', noBlink: true });
    end(ctx);
  }

  /* caracatiță așezată pe fund — size ≈ lățimea */
  function octopus(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#c75f4c', s0 = o.seed || 0, I = idle(t, s0);
    const arm = (i, c) => { const sd = i < 4 ? -1 : 1, j = i < 4 ? i : 7 - i, P = []; let px = sd * (3 + j * 2.6), py = -14, a = (sd < 0 ? PI : 0) + sd * (0.95 - j * 0.3); const L = 6.6 + j * 0.5; for (let k = 0; k <= 8; k++) { P.push([px, Math.min(py, -1.2)]); const u = k / 8; a += sd * (-0.34 + u * u * 0.95 * (j % 2 ? 1 : -0.4)) + Math.sin(t * 0.9 + i * 1.7 + k * 0.55 + s0) * 0.07 * (1 + k * 0.2); px += Math.cos(a) * L; py += Math.sin(a) * L; }
      const O = taper(P, 7.2, 1.3); shape(ctx, O, c, { tension: 0.5, belly: '#f0c8b8' });
      ctx.fillStyle = 'rgba(250,226,214,0.85)'; for (let k = 2; k < 8; k++) dot(ctx, P[k][0], P[k][1] + 1.5 - k * 0.12, 1.15 - k * 0.1); };
    for (const i of [1, 2, 5, 6]) arm(i, sh(col, -0.22));
    const pu = I.br * 0.9;
    const M = [[-14, -15], [-19 - pu * 0.3, -33], [-13, -51 - pu], [2, -58 - pu], [15, -50 - pu], [19 + pu * 0.3, -32], [14, -15], [0, -11]];
    shape(ctx, M, col, { tension: 0.5, sheen: [-3, -44, 12, 9, 0.4] });
    clipDraw(ctx, M, () => { ctx.fillStyle = 'rgba(120,40,34,0.3)'; for (let i = 0; i < 16; i++) dot(ctx, -13 + ((i * 37) % 27), -54 + ((i * 53) % 24), 0.9 + (i % 3) * 0.4); }, 0.5);
    for (const i of [0, 3, 4, 7]) arm(i, col);
    for (const ex of [-6.5, 8]) { ell(ctx, ex, -23, 4.2, 3.8); paint(ctx, sh(col, 0.12), -27, -19, {}); eye(ctx, ex + 0.4, -23, 2.6, t, { seed: s0, iris: '#e8cf7a', bar: true, period: 6 }); }
    end(ctx);
  }

  /* anemonă de mare pe o piatră */
  function anemone(ctx, x, y, size, t, o) {
    o = o || {}; begin(ctx, x, y, size, o);
    const col = o.color || '#d98aa6', s0 = o.seed || 0;
    shape(ctx, [[-20, 0], [-22, -14], [0, -19], [22, -14], [20, 0]], sh(col, -0.3), { tension: 0.4 });
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 13; i++) { if ((i % 2) !== pass) continue; const u = i / 12, bx = lerp(-19, 19, u), a = -PI / 2 + (u - 0.5) * 1.5, sw = Math.sin(t * 1.1 + i * 0.9 + s0) * 4, L = 34 + (i % 3) * 5; const P = [[bx, -13], [bx + Math.cos(a) * L * 0.5 + sw * 0.4, -13 + Math.sin(a) * L * 0.5], [bx + Math.cos(a) * L + sw, -13 + Math.sin(a) * L]]; stroke2(ctx, P, 4.2, pass ? col : sh(col, -0.16)); ctx.fillStyle = '#f9e6ee'; dot(ctx, P[2][0], P[2][1], 2.1); }
    end(ctx);
  }

  const PERCH = { owl: 1, squirrel: 1, monkey: 1, parrot: 1 };
  const DRAW = { fox, bear, deer, zebra, camel, bigcat, rhino, squirrel, monkey, owl, parrot, snake, scorp, seal, penguin, clown, octopus };
  function drawAnimal(ctx, a, x, y, s, t) {
    const f = DRAW[a.k]; if (f) f(ctx, x, y, s, t, a.o); else window.Creatures.draw(a.k, ctx, x, y, s, t, a.o);
  }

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
  function sunDisc(c, x, y, r) { const g = c.createRadialGradient(x, y, r * 0.6, x, y, r * 3.4); g.addColorStop(0, 'rgba(255,244,200,0.5)'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.4, 0, TAU); c.fill(); const d = c.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, '#fffbe6'); d.addColorStop(1, '#ffe9a0'); c.fillStyle = d; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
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
      for (const [x, w] of [[330, 260], [860, 300], [-60, 220]]) { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(150,95,40,0.22)'); g.addColorStop(1, 'rgba(150,95,40,0)'); c.fillStyle = g; c.fillRect(x, 440, w, 70); }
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
        const dpr = Math.min(2, api.DPR || window.devicePixelRatio || 1), key = [hk, api.W, api.H, dpr, V.k.toFixed(4), Math.round(V.ox), Math.round(V.oy)].join('|');
        if (key === bgKey && bg) return bg;
        if (!bg) bg = document.createElement('canvas');
        bg.width = Math.max(1, Math.round(api.W * dpr)); bg.height = Math.max(1, Math.round(api.H * dpr));
        const c = bg.getContext('2d'); c.save(); c.scale(dpr, dpr); c.translate(V.ox, V.oy); c.scale(V.k, V.k);
        BG[hk](c, { x0: -V.ox / V.k - 2, x1: (api.W - V.ox) / V.k + 2, y0: -V.oy / V.k - 2, y1: (api.H - V.oy) / V.k + 2 }); c.restore();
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
            if (a.k === 'clown') anemone(ctx, 330, 512, 96, t, { seed: 2 });
            if (a.k === 'penguin') { penguin(ctx, a.ax - 40, a.ay - 12, a.s * 0.86, t, { seed: 4, flip: true }); penguin(ctx, a.ax + 34, a.ay - 8, a.s * 0.9, t, { seed: 7 }); }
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
