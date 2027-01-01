/* Modul: Ciclul de viață — fluturele, broasca, găina */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const sh = (c, t) => window.Creatures.shade(c, t), rgba = (c, a) => window.Creatures.rgba(c, a);

  /* ==========================================================
     TRUSA DE DESEN (aceleași unelte ca în core/creatures.js)
     cadru local: 100 de unități; lumină de sus, contur mai închis
     ========================================================== */
  let LW = 1.5;
  function unit(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100); LW = clamp(110 / s, 0.7, 2.2); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
  function path(ctx, pts, closed, tension) { ctx.beginPath(); A.smoothPath(ctx, pts, closed !== false, tension); }
  function bb(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return [x0, y0, x1, y1]; }
  function gloss(ctx, x, y, rx, ry, a) { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
  function paint(ctx, col, y0, y1, o) {
    o = o || {}; const g = ctx.createLinearGradient(0, y0, 0, y1);
    if (o.grad) o.grad.forEach((c, i) => g.addColorStop(i / (o.grad.length - 1), c));
    else { g.addColorStop(0, sh(col, o.hi === undefined ? 0.28 : o.hi)); g.addColorStop(0.55, col); g.addColorStop(1, sh(col, -(o.lo === undefined ? 0.36 : o.lo))); }
    ctx.fillStyle = g; ctx.fill();
    if (o.belly) { ctx.save(); ctx.clip(); const h = y1 - y0, b = ctx.createLinearGradient(0, y1 - h * 0.45, 0, y1); b.addColorStop(0, rgba(o.belly, 0)); b.addColorStop(1, rgba(o.belly, 0.85)); ctx.fillStyle = b; ctx.fillRect(-300, y0 - 10, 600, h + 20); ctx.restore(); }
    if (o.line !== false) { ctx.strokeStyle = o.stroke || sh(col, -0.5); ctx.lineWidth = LW * (o.lw || 1); ctx.stroke(); }
    if (o.sheen) { ctx.save(); ctx.clip(); const s = o.sheen; gloss(ctx, s[0], s[1], s[2], s[3], s[4] === undefined ? 0.16 : s[4]); ctx.restore(); }
  }
  function shape(ctx, pts, col, o) { o = o || {}; path(ctx, pts, o.closed, o.tension); const b = bb(pts); if (o.sheen === true) o = Object.assign({}, o, { sheen: [lerp(b[0], b[2], 0.4), lerp(b[1], b[3], 0.28), (b[2] - b[0]) * 0.33, (b[3] - b[1]) * 0.22, 0.16] }); paint(ctx, col, b[1], b[3], o); return b; }
  function taper(pts, w0, w1) {
    const n = pts.length, L = [], R = [], wf = typeof w0 === 'function' ? w0 : (u) => lerp(w0, w1, u);
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = wf(i / (n - 1)) / 2; L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
    return L.concat(R.reverse());
  }
  function stroke2(ctx, pts, w, col, o) { o = o || {}; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); A.smoothPath(ctx, pts, false); if (o.line !== false) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = w + LW * 1.6; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
  function eye(ctx, x, y, r, t, o) {
    o = o || {}; const per = o.period || 5.3, bl = o.noBlink ? 1 : (((t + (o.seed || 0) * 1.7) % per + per) % per) < 0.12 ? 0.15 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, bl);
    if (o.iris) { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, sh(o.iris, 0.25)); g.addColorStop(1, sh(o.iris, -0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#0c0806'; ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, TAU); ctx.fill(); }
    else { const g = ctx.createRadialGradient(0, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#3a2a20'); g.addColorStop(1, '#0e0a08'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(20,12,8,0.6)'; ctx.lineWidth = Math.max(LW * 0.6, r * 0.18); ctx.beginPath(); ctx.arc(0, 0, r * 1.02, PI * 1.08, PI * 1.92); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.32, Math.max(r * 0.22, 0.35), 0, TAU); ctx.fill(); ctx.restore();
  }
  function clipDraw(ctx, pts, fn, tension) { ctx.save(); path(ctx, pts, true, tension); ctx.clip(); fn(); ctx.restore(); }
  const ell = (ctx, x, y, rx, ry, rot) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
  const dot = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const seg = (ctx, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
  const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  /* ---------- FLUTURELE ---------- */
  /* frunză cu nervuri, de-a lungul axei x (de la -len la +len) */
  function leaf(ctx, x, y, len, rot, col, wk) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const w = len * (wk || 0.36);
    ctx.strokeStyle = sh(col, -0.35); ctx.lineWidth = LW * 3; seg(ctx, -len, 0, -len * 1.22, w * 0.16);
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.bezierCurveTo(-len * 0.5, -w * 1.25, len * 0.45, -w * 1.05, len, 0); ctx.bezierCurveTo(len * 0.45, w * 1.05, -len * 0.5, w * 1.25, -len, 0);
    const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, sh(col, 0.24)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.26)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke();
    ctx.strokeStyle = rgba(sh(col, 0.5), 0.85); ctx.lineWidth = LW * 1.5; seg(ctx, -len * 0.97, 0, len * 0.94, 0);
    ctx.lineWidth = LW * 0.8; ctx.strokeStyle = rgba(sh(col, 0.45), 0.6);
    for (let i = -3; i <= 3; i++) { const bx = i * len * 0.24 - len * 0.08, k = 1 - Math.abs(i) * 0.17; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, 0); ctx.quadraticCurveTo(bx + len * 0.1, sd * w * 0.32, bx + len * 0.2, sd * w * 0.74 * k); ctx.stroke(); } }
    ctx.restore();
  }
  /* 1. ouă mărunte, cu dungi fine, lipite pe frunză */
  function bEggs(ctx, t, big) {
    if (big) leaf(ctx, 30, 44, 74, 0.5, '#4f9a44');
    leaf(ctx, 0, 6, 84, -0.22, '#5aa84a');
    ctx.save(); ctx.translate(0, 6); ctx.rotate(-0.22);
    for (const [ex, ey] of [[-34, -5], [-17, 6], [0, -7], [17, 5], [34, -4]]) {
      ctx.fillStyle = 'rgba(30,70,30,0.22)'; ell(ctx, ex + 1.5, ey + 5, 5.4, 2); ctx.fill();
      ell(ctx, ex, ey, 5.2, 6.4); const g = ctx.createRadialGradient(ex - 1.6, ey - 2.4, 0.5, ex, ey, 6.6); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.7, '#efe7bf'); g.addColorStop(1, '#c9bd84'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#8f8450'; ctx.lineWidth = LW * 0.8; ctx.stroke();
      ctx.strokeStyle = 'rgba(150,138,80,0.55)'; ctx.lineWidth = LW * 0.5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex + k * 1.4, ey - 5.6); ctx.quadraticCurveTo(ex + k * 3.6, ey, ex + k * 1.4, ey + 5.6); ctx.stroke(); }
    }
    ctx.restore();
  }
  /* 2. omida: dungi negre, albe și galbene; merge „în valuri” */
  function caterpillar(ctx, t, big) {
    leaf(ctx, 0, 14, 86, 0.06, '#5aa84a', 0.4);
    ctx.save(); ctx.translate(Math.sin(t * 0.5) * 5, 0);
    const n = 16, P = [];
    for (let i = 0; i <= n; i++) { const u = i / n; P.push([lerp(-46, 36, u), 1 - Math.max(0, Math.sin(t * 2.6 - u * 7)) * 4.2]); }
    ctx.fillStyle = '#1c1a18'; for (let i = 2; i < n - 1; i += 2) { ell(ctx, P[i][0], P[i][1] + 8.6, 2.1, 3.2); ctx.fill(); }
    ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = LW * 1.4; const sw = Math.sin(t * 2.2) * 2;
    for (const [bx, by, ex, ey] of [[P[n - 1][0], P[n - 1][1] - 6, P[n][0] + 9 + sw, P[n][1] - 19], [P[n - 1][0] + 2, P[n - 1][1] - 6, P[n][0] + 15 + sw, P[n][1] - 15], [P[1][0], P[1][1] - 6, P[0][0] - 6 - sw * 0.5, P[0][1] - 13]]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(lerp(bx, ex, 0.4), ey - 2, ex, ey); ctx.stroke(); }
    const O = taper(P, (u) => 15.5 * (u < 0.1 ? 0.62 + u * 3.8 : u > 0.94 ? 0.82 : 1));
    path(ctx, O, true, 0.4); ctx.fillStyle = '#f6f3e6'; ctx.fill();
    clipDraw(ctx, O, () => { for (let xx = -48; xx < 40; xx += 6.2) { ctx.fillStyle = '#1c1a18'; ctx.fillRect(xx, -30, 2.3, 50); ctx.fillStyle = '#f0c92e'; ctx.fillRect(xx + 3.2, -30, 1.9, 50); } const g = ctx.createLinearGradient(0, -12, 0, 10); g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; ctx.fillRect(-60, -30, 120, 50); }, 0.4);
    path(ctx, O, true, 0.4); ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = LW; ctx.stroke();
    const hx = P[n][0] + 3.6, hy = P[n][1] + 1.6;
    ell(ctx, hx, hy, 6.2, 6.6); ctx.fillStyle = '#f0c92e'; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(hx - 4, hy + 8, 9 + k * 4.4, -1.5, 0.2); ctx.stroke(); } ctx.restore(); ell(ctx, hx, hy, 6.2, 6.6); ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = LW; ctx.stroke();
    ctx.restore();
  }
  /* 3. crisalida: verde ca jadul, cu o dungă de punctișoare aurii */
  function chrysalis(ctx, t, big) {
    stroke2(ctx, [[-82, -58], [-30, -52], [30, -57], [82, -50]], 6.5, '#7a5634');
    stroke2(ctx, [[34, -57], [52, -70], [60, -80]], 3, '#7a5634'); leaf(ctx, 62, -84, 16, -0.9, '#5aa84a', 0.42);
    ctx.fillStyle = '#efece0'; ell(ctx, 0, -50.5, 6, 2.4); ctx.fill();
    ctx.save(); ctx.translate(0, -50); ctx.rotate(Math.sin(t * 0.9) * 0.05);
    ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 2.2; seg(ctx, 0, 0, 0, 7);
    const C = [[-3, 6], [-14, 13], [-18.5, 30], [-15, 50], [-8, 66], [0, 75], [8, 66], [15, 50], [18.5, 30], [14, 13], [3, 6]];
    shape(ctx, C, '#74c08c', { tension: 0.5, grad: ['#a9e2b6', '#74c08c', '#4d9c70'], sheen: [-5, 34, 9, 22, 0.35], stroke: '#2f6e4c' });
    clipDraw(ctx, C, () => {
      ctx.strokeStyle = 'rgba(40,100,70,0.4)'; ctx.lineWidth = LW * 0.8; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-20, 36 + k * 8); ctx.quadraticCurveTo(0, 41 + k * 8, 20, 36 + k * 8); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(2, 22); ctx.quadraticCurveTo(13, 40, 3, 64); ctx.stroke();
      ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-20, 17.5); ctx.quadraticCurveTo(0, 22, 20, 17.5); ctx.stroke();
      ctx.fillStyle = '#e9c545'; for (let k = -3; k <= 3; k++) dot(ctx, k * 4.6, 20.6 - Math.abs(k) * 0.5, 1.25);
      for (const [gx, gy] of [[-7, 48], [6, 54], [-2, 62]]) dot(ctx, gx, gy, 1.1);
    }, 0.5);
    ctx.restore();
  }
  /* 4. fluturele monarh: aripi portocalii, nervuri negre, margine cu puncte albe */
  function butterfly(ctx, t, big) {
    ctx.save(); ctx.translate(0, Math.sin(t * 1.3) * 2.5);
    const f = 0.62 + 0.38 * Math.sin(t * 2.1);
    const FW = [[2, -6], [14, -34], [38, -56], [62, -63], [79, -51], [71, -26], [44, -6], [4, 2]], HW = [[2, 0], [40, -3], [61, 13], [59, 40], [37, 57], [15, 47], [4, 22]];
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.scale(sd * f, 1);
      for (const W of [HW, FW]) {
        path(ctx, W, true, 0.5); const g = ctx.createRadialGradient(4, 0, 4, 20, -6, 82); g.addColorStop(0, '#f9b23a'); g.addColorStop(1, '#e3691a'); ctx.fillStyle = g; ctx.fill();
        ctx.save(); ctx.clip(); ctx.strokeStyle = '#1b1512'; ctx.lineWidth = 12; ctx.lineJoin = 'round'; path(ctx, W, true, 0.5); ctx.stroke();
        ctx.lineWidth = 1.7; for (let i = 1; i < W.length - 1; i++) { ctx.beginPath(); ctx.moveTo(3, W === FW ? -3 : 3); ctx.quadraticCurveTo(lerp(3, W[i][0], 0.5), lerp(0, W[i][1], 0.5) - 2, W[i][0], W[i][1]); ctx.stroke(); }
        const cx = W.reduce((a, p) => a + p[0], 0) / W.length, cy = W.reduce((a, p) => a + p[1], 0) / W.length;
        ctx.fillStyle = '#fbf6ea'; for (let i = 1; i < W.length - 1; i++) for (const u of [0.25, 0.75]) { const a = W[i], b = W[Math.min(W.length - 2, i + 1)], px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), d = Math.hypot(cx - px, cy - py) || 1; dot(ctx, px + (cx - px) / d * 3.4, py + (cy - py) / d * 3.4, 1.35); }
        ctx.restore(); path(ctx, W, true, 0.5); ctx.strokeStyle = '#1b1512'; ctx.lineWidth = LW; ctx.stroke();
      }
      ctx.restore();
    }
    ctx.strokeStyle = '#1b1512'; ctx.lineWidth = LW * 1.1; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 1.2, -17); ctx.quadraticCurveTo(sd * 5, -30, sd * 12, -38); ctx.stroke(); ctx.fillStyle = '#1b1512'; ell(ctx, sd * 12.4, -38.6, 1.5, 2.3, sd * 0.6); ctx.fill(); }
    ell(ctx, 0, 14, 3.5, 17); paint(ctx, '#2a221e', -3, 31, {}); ell(ctx, 0, -5, 4.8, 9.4); paint(ctx, '#2a221e', -14, 4, {}); ell(ctx, 0, -16.5, 3.7, 3.5); paint(ctx, '#2a221e', -20, -13, {});
    ctx.fillStyle = '#f4efe2'; for (const [px, py] of [[-1.8, -9], [1.8, -9], [-2, -4], [2, -4], [-1.6, -17.6], [1.6, -17.6]]) dot(ctx, px, py, 0.75);
    ctx.restore();
  }

  /* ---------- BROASCA ---------- */
  /* 1. icrele: mărgele moi și transparente, fiecare cu un punct negru (viitorul mormoloc) */
  function spawn(ctx, t, big) {
    stroke2(ctx, [[-46, 80], [-42, 10], [-48, -70]], 5, '#5d9a4a'); stroke2(ctx, [[-30, 80], [-28, 30], [-20, -40]], 3.6, '#4d8a42');
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4, d = Math.sqrt(j + 0.4) * 10.5, ex = 6 + Math.cos(a) * d + Math.sin(t * 0.8 + j) * 0.8, ey = 2 + Math.sin(a) * d * 0.82 + Math.cos(t * 0.7 + j * 1.3) * 0.8;
      ell(ctx, ex, ey, 8, 8); const g = ctx.createRadialGradient(ex - 2.5, ey - 3, 0.5, ex, ey, 8); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.6, 'rgba(226,244,238,0.42)'); g.addColorStop(1, 'rgba(190,226,222,0.6)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = LW * 0.7; ctx.stroke();
      ctx.fillStyle = '#26241e'; ell(ctx, ex + 0.6, ey + 0.8, 3, 2.5, j); ctx.fill();
    }
  }
  /* 2–4. mormolocul: st = 1 (doar coadă), 2 (picioare în spate), 3 (broscuță cu coada scurtă) */
  function tadpole(ctx, t, st) {
    ctx.save(); ctx.translate(Math.sin(t * 0.7) * 6, Math.sin(t * 1.1) * 3);
    const col = ['', '#504c3a', '#5a6a3c', '#62903c'][st], bel = st === 3 ? '#e4eaa8' : '#cfcaa6', tl = st === 3 ? 30 : 66, bx = st === 3 ? 4 : 20, wag = st === 3 ? 0.5 : 1;
    const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([bx - 16 - u * tl, Math.sin(t * 6.5 - u * 5) * 8 * u * wag]); }
    ctx.save(); ctx.globalAlpha = 0.42; shape(ctx, taper(P, (u) => (st === 3 ? 13 : 27) * Math.sin(Math.min(1, u * 1.15 + 0.12) * PI) + 2), col, { tension: 0.5 }); ctx.restore();
    shape(ctx, taper(P, st === 3 ? 10 : 12, 1.4), col, { tension: 0.5 });
    const kick = Math.sin(t * 3) * 3;
    if (st >= 2) { const k = st === 3 ? 1.25 : 1; stroke2(ctx, [[bx - 13, 7], [bx - 25 - kick * 0.5, 17 * k], [bx - 13, 23 * k + kick * 0.3], [bx - 27 - kick, 29 * k]], 3.6 * k, sh(col, -0.08)); ctx.strokeStyle = sh(col, -0.3); ctx.lineWidth = 1.3; for (let i = -1; i <= 1; i++) seg(ctx, bx - 27 - kick, 29 * k, bx - 33 - kick, 29 * k + i * 3.4); }
    const B = st === 3 ? [[bx + 30, -2], [bx + 22, -13], [bx + 4, -18], [bx - 14, -13], [bx - 22, 0], [bx - 14, 11], [bx + 4, 14], [bx + 24, 8]] : [[bx + 23, 0], [bx + 16, -12.5], [bx, -17], [bx - 14, -12], [bx - 20, 0], [bx - 14, 10.5], [bx, 14.5], [bx + 16, 10.5]];
    shape(ctx, B, col, { tension: 0.5, belly: bel, sheen: [bx + 2, -10, 15, 5, 0.22] });
    clipDraw(ctx, B, () => { ctx.fillStyle = 'rgba(30,40,20,0.3)'; for (let i = 0; i < 7; i++) dot(ctx, bx - 12 + rnd(i, 1) * 26, -13 + rnd(i, 2) * 12, 1.2 + rnd(i, 3)); }, 0.5);
    if (st === 3) { stroke2(ctx, [[bx + 13, 9], [bx + 16, 19], [bx + 24, 22]], 3.2, col); ctx.strokeStyle = sh(col, -0.3); ctx.lineWidth = 1.2; for (let i = -1; i <= 1; i++) seg(ctx, bx + 24, 22, bx + 29, 22 + i * 2.8); ell(ctx, bx + 15, -13, 5.2, 4.8); paint(ctx, col, -18, -8, {}); }
    else { ctx.strokeStyle = rgba(sh(col, -0.5), 0.6); ctx.lineWidth = LW; ctx.beginPath(); ctx.arc(bx + 3, 0, 9, -0.8, 0.8); ctx.stroke(); }
    eye(ctx, st === 3 ? bx + 16 : bx + 13, st === 3 ? -13 : -6.5, st === 3 ? 3.2 : 3, t, { iris: '#e3c044', seed: st });
    ctx.strokeStyle = sh(col, -0.55); ctx.lineWidth = LW; ctx.beginPath(); if (st === 3) { ctx.moveTo(bx + 29.5, -0.5); ctx.quadraticCurveTo(bx + 22, 3, bx + 13, 0.5); } else { ctx.moveTo(bx + 22.5, 2); ctx.quadraticCurveTo(bx + 19, 5, bx + 16, 3.6); } ctx.stroke();
    ctx.restore();
  }
  function lilypad(ctx, x, y, rx) {
    ctx.fillStyle = 'rgba(20,70,80,0.25)'; ell(ctx, x + 2, y + 4, rx, rx * 0.26); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.26, 0, 0.32, TAU - 0.05); ctx.lineTo(x + rx * 0.2, y); ctx.closePath(); const g = ctx.createLinearGradient(0, y - rx * 0.26, 0, y + rx * 0.26); g.addColorStop(0, '#6fb858'); g.addColorStop(1, '#3f8a3e'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2a6230'; ctx.lineWidth = LW; ctx.stroke();
    ctx.strokeStyle = 'rgba(210,240,180,0.45)'; ctx.lineWidth = LW * 0.8; for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.66; seg(ctx, x + rx * 0.2, y, x + Math.cos(a) * rx * 0.92, y + Math.sin(a) * rx * 0.24); }
  }
  function frogAdult(ctx, t, big) { lilypad(ctx, 0, 34, 74); window.Creatures.draw('frog', ctx, -4, 36, 118, t, { speed: 0, seed: 1 }); }

  /* ---------- GĂINA ---------- */
  function egg(ctx, x, y, r, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    const P = [[0, -1.32], [0.62, -0.95], [0.96, -0.1], [0.8, 0.66], [0, 1], [-0.8, 0.66], [-0.96, -0.1], [-0.62, -0.95]].map((p) => [p[0] * r, p[1] * r]);
    path(ctx, P, true, 0.5); const g = ctx.createRadialGradient(-r * 0.35, -r * 0.6, r * 0.1, 0, 0, r * 1.5); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.55, col || '#f0dcbc'); g.addColorStop(1, sh(col || '#f0dcbc', -0.3)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#9a7f58'; ctx.lineWidth = LW; ctx.stroke();
    ctx.restore();
  }
  function straw(ctx, x0, y0, w, h, n, seed) { const cols = ['#ecd592', '#c79a48', '#9a7430', '#dcbc6c']; ctx.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + rnd(i, seed) * w, y = y0 + rnd(i, seed + 1) * h, a = (rnd(i, seed + 2) - 0.5) * 1.5, l = 12 + rnd(i, seed + 3) * 16; ctx.strokeStyle = cols[i % 4]; ctx.lineWidth = 1.4 + rnd(i, seed + 4) * 1.3; seg(ctx, x - Math.cos(a) * l, y - Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.5); } }
  /* 1. ouă în cuibul de paie */
  function nest(ctx, t, big) {
    ctx.fillStyle = 'rgba(70,50,20,0.25)'; ell(ctx, 0, 42, 78, 10); ctx.fill();
    ell(ctx, 0, 8, 68, 23); ctx.fillStyle = '#a17a38'; ctx.fill(); ctx.strokeStyle = '#6a4c1e'; ctx.lineWidth = LW; ctx.stroke();
    ell(ctx, 0, 9, 55, 15); ctx.fillStyle = '#5c4320'; ctx.fill();
    egg(ctx, -24, -1, 15, -0.3); egg(ctx, 24, 1, 15, 0.35); egg(ctx, 0, -6, 16.5, 0.04);
    ctx.beginPath(); ctx.moveTo(-70, 8); ctx.bezierCurveTo(-64, 54, 64, 54, 70, 8); ctx.bezierCurveTo(46, 30, -46, 30, -70, 8); const g = ctx.createLinearGradient(0, 10, 0, 46); g.addColorStop(0, '#d3aa58'); g.addColorStop(1, '#94702e'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6a4c1e'; ctx.lineWidth = LW; ctx.stroke();
    ctx.save(); ctx.clip(); straw(ctx, -66, 14, 132, 30, 70, 3); ctx.restore();
    straw(ctx, -74, 6, 148, 8, 16, 9);
  }
  /* capul unui pui pufos */
  function chickHead(ctx, x, y, r, t, peep) {
    ell(ctx, x, y, r, r * 0.96); const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05); g.addColorStop(0, '#fff2a6'); g.addColorStop(0.6, '#f6d24c'); g.addColorStop(1, '#dba52c'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a87a1c'; ctx.lineWidth = LW; ctx.stroke();
    ctx.strokeStyle = '#e9bd3a'; ctx.lineWidth = LW * 1.1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 2 + i * 2.4, y - r * 0.92); ctx.quadraticCurveTo(x - 4 + i * 3, y - r * 1.22, x - 1 + i * 3.4, y - r * 1.32); ctx.stroke(); }
    const op = peep ? Math.max(0, Math.sin(t * 7)) * r * 0.2 : 0, bx = x + r * 0.86, by = y + r * 0.08;
    ctx.fillStyle = '#e88a2a'; ctx.strokeStyle = '#9a5210'; ctx.lineWidth = LW * 0.8;
    ctx.beginPath(); ctx.moveTo(bx - r * 0.1, by - r * 0.2); ctx.lineTo(bx + r * 0.52, by - op * 0.6); ctx.lineTo(bx - r * 0.1, by + r * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - r * 0.1, by + r * 0.02); ctx.lineTo(bx + r * 0.4, by + r * 0.06 + op); ctx.lineTo(bx - r * 0.1, by + r * 0.24); ctx.closePath(); ctx.fill(); ctx.stroke();
    eye(ctx, x + r * 0.34, y - r * 0.2, r * 0.16, t, { seed: 2, period: 3.4 });
  }
  /* 2. puiul sparge coaja și iese din ou */
  function hatch(ctx, t, big) {
    ctx.fillStyle = 'rgba(70,50,20,0.22)'; ell(ctx, 4, 42, 64, 8); ctx.fill();
    straw(ctx, -70, 36, 140, 10, 22, 5);
    const bob = Math.abs(Math.sin(t * 2.4)) * 4, sc = '#f0dcbc';
    ell(ctx, 0, 0, 27, 8); ctx.fillStyle = '#cdb994'; ctx.fill();
    ctx.save(); ctx.translate(0, -bob);
    ell(ctx, -2, -2, 22, 20); ctx.fillStyle = '#f2cc48'; ctx.fill(); ctx.strokeStyle = '#a87a1c'; ctx.lineWidth = LW; ctx.stroke();
    chickHead(ctx, 0, -27, 18, t, true);
    ctx.restore();
    const zig = [[-28, -2], [-21, -11], [-14, -1], [-7, -10], [0, 0], [8, -9], [15, 0], [22, -9], [28, -2]];
    ctx.beginPath(); ctx.moveTo(zig[0][0], zig[0][1]); for (const p of zig) ctx.lineTo(p[0], p[1]); ctx.bezierCurveTo(31, 22, 20, 42, 0, 42); ctx.bezierCurveTo(-20, 42, -31, 22, -28, -2); ctx.closePath();
    const g = ctx.createRadialGradient(-10, 8, 2, 0, 16, 40); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.6, sc); g.addColorStop(1, sh(sc, -0.3)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#9a7f58'; ctx.lineWidth = LW; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,96,60,0.6)'; ctx.lineWidth = LW * 0.8; ctx.beginPath(); ctx.moveTo(-7, -10); ctx.lineTo(-10, 4); ctx.lineTo(-5, 12); ctx.moveTo(8, -9); ctx.lineTo(12, 6); ctx.stroke();
    /* căpăcelul de coajă, căzut alături */
    ctx.save(); ctx.translate(52, 30); ctx.rotate(1.9); const cap = [[-20, 4], [-14, -4], [-7, 5], [0, -4], [7, 5], [14, -4], [20, 4]]; ctx.beginPath(); ctx.moveTo(cap[0][0], cap[0][1]); for (const p of cap) ctx.lineTo(p[0], p[1]); ctx.bezierCurveTo(20, -20, 8, -28, 0, -28); ctx.bezierCurveTo(-8, -28, -20, -20, -20, 4); ctx.closePath(); ctx.fillStyle = sh(sc, -0.06); ctx.fill(); ctx.strokeStyle = '#9a7f58'; ctx.lineWidth = LW; ctx.stroke(); ctx.restore();
    for (const [fx, fy, r] of [[-46, 38, 0.4], [-36, 42, 1.2], [30, 44, 2]]) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(0, -3); ctx.lineTo(5, 1); ctx.lineTo(1, 3); ctx.closePath(); ctx.fillStyle = '#f6ead2'; ctx.fill(); ctx.strokeStyle = '#9a7f58'; ctx.lineWidth = LW * 0.7; ctx.stroke(); ctx.restore(); }
  }
  function birdLeg(ctx, x, y0, y1, w, col) { ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = w + LW * 1.4; seg(ctx, x, y0, x, y1); for (let i = -1; i <= 1; i++) seg(ctx, x, y1, x + 2 + i * w * 1.6 + w, y1 + (i === 0 ? 0 : -0.6) + 0.5); ctx.strokeStyle = col; ctx.lineWidth = w; seg(ctx, x, y0, x, y1); for (let i = -1; i <= 1; i++) seg(ctx, x, y1, x + 2 + i * w * 1.6 + w, y1 + (i === 0 ? 0 : -0.6) + 0.5); }
  /* 3. puiul: puf galben, apoi primele pene pe aripi */
  function chick(ctx, t, big) {
    ctx.fillStyle = 'rgba(70,50,20,0.22)'; ell(ctx, 0, 42, 44, 6); ctx.fill();
    ctx.fillStyle = '#c99a3c'; for (const [gx, gy] of [[48, 40], [56, 43], [42, 44], [62, 40]]) { ell(ctx, gx, gy, 2.2, 1.4, 0.4); ctx.fill(); }
    const pk = Math.pow(Math.max(0, Math.sin(t * 1.4)), 6), br = Math.sin(t * 2) * 0.5;
    birdLeg(ctx, -9, 20, 41, 2.6, '#e8922c'); birdLeg(ctx, 5, 20, 41, 2.6, '#e8922c');
    shape(ctx, [[-30, -4], [-40, -14], [-36, 2]], '#e9bc3a', { tension: 0.4 });
    ell(ctx, -4, 4, 28, 24 + br); const g = ctx.createRadialGradient(-12, -8, 3, -4, 4, 32); g.addColorStop(0, '#fff2a6'); g.addColorStop(0.6, '#f6d24c'); g.addColorStop(1, '#d8a12a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a87a1c'; ctx.lineWidth = LW; ctx.stroke();
    ctx.strokeStyle = 'rgba(190,140,30,0.55)'; ctx.lineWidth = LW * 0.8; for (let i = 0; i < 16; i++) { const a = PI * 0.15 + i * 0.2, px = -4 + Math.cos(a) * 27, py = 4 + Math.sin(a) * 23.5; seg(ctx, px, py, px + Math.cos(a + 0.6) * 4, py + Math.sin(a + 0.6) * 4); }
    const W = [[-22, -2], [-6, -8], [6, 2], [0, 14], [-16, 13]]; shape(ctx, W, '#f0c440', { tension: 0.5, stroke: '#b98a22', lo: 0.2 });
    clipDraw(ctx, W, () => { ctx.strokeStyle = 'rgba(170,120,30,0.45)'; ctx.lineWidth = LW * 0.9; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-20 + i * 5, -6); ctx.quadraticCurveTo(-14 + i * 5, 6, -8 + i * 4, 16); ctx.stroke(); } }, 0.5);
    ctx.save(); ctx.translate(14, -8); ctx.rotate(pk * 1.05); chickHead(ctx, 6, -16, 16, t, false); ctx.restore();
  }
  /* 4. găina */
  function hen(ctx, t, big) {
    ctx.fillStyle = 'rgba(70,50,20,0.22)'; ell(ctx, -2, 44, 58, 7); ctx.fill();
    const col = '#b5672f', br = Math.sin(t * 1.6) * 0.5, bob = Math.sin(t * 1.9) * 1.6 + A.noise1(t * 0.7) * 1.4;
    birdLeg(ctx, -8, 20, 43, 3.2, '#e0a02c'); birdLeg(ctx, 9, 20, 43, 3.2, '#e0a02c');
    /* coada */
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-38, -14); ctx.rotate(-2.3 + i * 0.26 + Math.sin(t * 1.2 + i) * 0.015); shape(ctx, [[0, -5], [22, -7], [38, -2], [40, 3], [22, 5], [0, 5]], i % 2 ? '#6e3d1e' : '#834a22', { tension: 0.5 }); ctx.restore(); }
    const B = [[-46, -8], [-42, -24], [-28, -22], [-10, -19], [8, -24], [20, -36], [31, -38], [36, -24], [31, 2], [12, 22], [-12, 25], [-36, 12]];
    shape(ctx, B, col, { tension: 0.5, belly: '#d99a5a', sheen: [-6, -12, 26, 9, 0.2] });
    clipDraw(ctx, B, () => { ctx.strokeStyle = 'rgba(80,40,14,0.4)'; ctx.lineWidth = LW * 0.9; for (let r = 0; r < 6; r++) for (let i = 0; i < 12; i++) { const px = -46 + i * 8 + (r % 2) * 4, py = -24 + r * 8; ctx.beginPath(); ctx.arc(px, py, 4.4, 0.25, PI - 0.25); ctx.stroke(); } const g = ctx.createLinearGradient(8, 0, 36, 0); g.addColorStop(0, 'rgba(226,170,90,0)'); g.addColorStop(1, 'rgba(226,170,90,0.75)'); ctx.fillStyle = g; ctx.fillRect(8, -44, 34, 40); }, 0.5);
    const W = [[-30, -10 + br], [-8, -14 + br], [10, -4], [4, 12], [-18, 13], [-34, 4]];
    shape(ctx, W, sh(col, -0.14), { tension: 0.5 });
    clipDraw(ctx, W, () => { ctx.strokeStyle = 'rgba(60,30,10,0.5)'; ctx.lineWidth = LW; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(8 - i * 7, -12); ctx.quadraticCurveTo(-2 - i * 8, 2, -16 - i * 6, 14); ctx.stroke(); } }, 0.5);
    /* gâtul și capul */
    ctx.save(); ctx.translate(bob * 0.7, -Math.abs(bob) * 0.3);
    shape(ctx, taper([[26, -24], [29, -40], [31, -52]], 17, 12), '#cf8a42', { tension: 0.5 });
    ctx.fillStyle = '#d22f2a'; ctx.strokeStyle = '#8a1614'; ctx.lineWidth = LW * 0.8;
    ctx.beginPath(); ctx.moveTo(24, -60); ctx.bezierCurveTo(22, -70, 28, -71, 29, -65); ctx.bezierCurveTo(30, -73, 36, -73, 35, -65); ctx.bezierCurveTo(38, -71, 42, -67, 39, -59); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -49); ctx.bezierCurveTo(44, -46, 43, -37, 39, -37); ctx.bezierCurveTo(35, -38, 35, -45, 38, -49); ctx.fill(); ctx.stroke();
    ell(ctx, 32, -55, 9.6, 9.2); paint(ctx, '#cf8a42', -64, -46, { sheen: [29, -59, 5, 4, 0.2] });
    ctx.fillStyle = '#e9b83a'; ctx.strokeStyle = '#96701a'; ctx.beginPath(); ctx.moveTo(40, -58.5); ctx.lineTo(51, -53.5); ctx.lineTo(40.4, -50.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(40.4, -54.2); ctx.lineTo(48, -53.6); ctx.stroke();
    ctx.fillStyle = '#f3e3d2'; ell(ctx, 28.5, -50.5, 2.2, 2.8); ctx.fill();
    eye(ctx, 35, -57, 2.1, t, { iris: '#e0862a', seed: 4, period: 3.8 });
    ctx.restore();
  }

  const DRAWS = {
    butterfly: [bEggs, caterpillar, chrysalis, butterfly],
    frog: [spawn, (c, t) => tadpole(c, t, 1), (c, t) => tadpole(c, t, 2), (c, t) => tadpole(c, t, 3), frogAdult],
    chicken: [nest, hatch, chick, hen]
  };
  /* fundalul unui medalion */
  const MED = { butterfly: ['#eaf5fb', '#cfe8c6'], frog: ['#bfe4ee', '#6fb6cc'], chicken: ['#f7f0dc', '#e6d3a4'] };

  /* fundalurile pentru vederea mare (pictate o singură dată) */
  function sceneBig(kind, w, h) {
    return A.cached('lifecycle-big-' + kind, w, h, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, A.SCENE.day[0]); sky.addColorStop(1, A.SCENE.day[1]);
      if (kind === 'butterfly') {
        c.fillStyle = sky; c.fillRect(0, 0, w, h);
        const hill = (y0, amp, col, sd) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 - amp * (0.5 + 0.5 * A.noise1(x * 0.006 + sd))); c.lineTo(w, h); c.closePath(); c.fillStyle = col; c.fill(); };
        hill(h * 0.6, h * 0.1, '#a9cbb4', 2); hill(h * 0.72, h * 0.08, '#8fc07a', 7);
        const g = c.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, '#7fb964'); g.addColorStop(1, '#4f9442'); c.fillStyle = g; c.fillRect(0, h * 0.76, w, h * 0.24);
        c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * w, y = h * (0.78 + rnd(i, 2) * 0.22), l = h * (0.03 + rnd(i, 3) * 0.05); c.strokeStyle = i % 2 ? 'rgba(60,120,50,0.5)' : 'rgba(170,215,120,0.55)'; c.lineWidth = w * 0.006; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.2, y - l * 0.6, x + (rnd(i, 4) - 0.5) * l, y - l); c.stroke(); }
      } else if (kind === 'frog') {
        const wl = h * 0.3;
        c.fillStyle = sky; c.fillRect(0, 0, w, wl);
        c.fillStyle = '#8fc07a'; c.beginPath(); c.moveTo(0, wl); for (let x = 0; x <= w; x += 8) c.lineTo(x, wl - h * 0.07 - h * 0.03 * A.noise1(x * 0.01 + 3)); c.lineTo(w, wl); c.fill();
        c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = rnd(i, 5) * w, l = h * (0.08 + rnd(i, 6) * 0.1); c.strokeStyle = i % 2 ? '#5d9a4a' : '#4a8440'; c.lineWidth = w * 0.008; c.beginPath(); c.moveTo(x, wl); c.quadraticCurveTo(x + 4, wl - l * 0.5, x + (rnd(i, 7) - 0.5) * 16, wl - l); c.stroke(); }
        const g = c.createLinearGradient(0, wl, 0, h); g.addColorStop(0, '#8ccfd6'); g.addColorStop(0.5, '#4f9fb2'); g.addColorStop(1, '#2d7388'); c.fillStyle = g; c.fillRect(0, wl, w, h - wl);
        c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, wl - 1, w, 2.5);
        c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const x = rnd(i, 8) * w, y = wl + 5 + rnd(i, 9) * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + rnd(i, 10) * 30, y); c.stroke(); }
        /* fundul bălții */
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.9 - h * 0.03 * A.noise1(x * 0.012 + 9)); c.lineTo(w, h); c.closePath(); const m = c.createLinearGradient(0, h * 0.86, 0, h); m.addColorStop(0, '#7a6a46'); m.addColorStop(1, '#4e4228'); c.fillStyle = m; c.fill();
        for (let i = 0; i < 14; i++) A.sphere(c, rnd(i, 11) * w, h * (0.925 + rnd(i, 12) * 0.06), 3 + rnd(i, 13) * 5, ['#8f8674', '#a39a84', '#6f6858'][i % 3], { rim: false });
        for (let i = 0; i < 5; i++) { const x = w * (0.06 + i * 0.22 + rnd(i, 14) * 0.06), top = h * (0.5 + rnd(i, 15) * 0.2); c.strokeStyle = i % 2 ? 'rgba(60,130,70,0.75)' : 'rgba(50,110,64,0.75)'; c.lineWidth = w * 0.012; c.beginPath(); c.moveTo(x, h * 0.92); c.bezierCurveTo(x - 14, h * 0.8, x + 14, h * 0.66, x - 4, top); c.stroke(); }
      } else {
        c.fillStyle = sky; c.fillRect(0, 0, w, h);
        c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.5 - h * 0.05 * A.noise1(x * 0.006 + 4)); c.lineTo(w, h); c.closePath(); c.fillStyle = '#9cc77c'; c.fill();
        /* gard de lemn */
        const fy = h * 0.4; for (const yy of [fy + h * 0.05, fy + h * 0.13]) { const g = c.createLinearGradient(0, yy, 0, yy + h * 0.028); g.addColorStop(0, '#c59a64'); g.addColorStop(1, '#8f6a3c'); c.fillStyle = g; c.fillRect(0, yy, w, h * 0.028); c.strokeStyle = '#6a4a26'; c.lineWidth = 1; c.strokeRect(-2, yy, w + 4, h * 0.028); }
        for (let x = w * 0.08; x < w; x += w * 0.21) { const g = c.createLinearGradient(x, 0, x + w * 0.045, 0); g.addColorStop(0, '#d1a66e'); g.addColorStop(1, '#94703f'); c.fillStyle = g; c.beginPath(); c.moveTo(x, h * 0.62); c.lineTo(x, fy + 6); c.lineTo(x + w * 0.0225, fy - 4); c.lineTo(x + w * 0.045, fy + 6); c.lineTo(x + w * 0.045, h * 0.62); c.closePath(); c.fill(); c.strokeStyle = '#6a4a26'; c.lineWidth = 1; c.stroke(); }
        const g = c.createLinearGradient(0, h * 0.58, 0, h); g.addColorStop(0, '#d9c08a'); g.addColorStop(1, '#b3935a'); c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * 0.6 - h * 0.012 * A.noise1(x * 0.02)); c.lineTo(w, h); c.closePath(); c.fillStyle = g; c.fill();
        c.save(); c.scale(w / 380, w / 380); straw(c, 0, h * 0.63 * 380 / w, 380, h * 0.37 * 380 / w, 80, 21); c.restore();
        for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(120,90,40,0.35)'; c.beginPath(); c.arc(rnd(i, 31) * w, h * (0.64 + rnd(i, 32) * 0.34), 1.5 + rnd(i, 33) * 2, 0, TAU); c.fill(); }
      }
    });
  }

  const CYC = {
    butterfly: { n: '🦋 Fluturele', bg: 'day', st: [['Oul', 'Fluturele depune <b>ouă</b> mititele pe o frunză, exact pe planta pe care o va mânca omida.'], ['Omida', 'Din ou iese o <b>omidă</b>. Ea mănâncă frunze toată ziua și crește foarte repede: își schimbă pielea de mai multe ori!'], ['Crisalida', 'Omida se agață de o crenguță și își face o „cutiuță”: <b>crisalida</b>. Înăuntru, ea se transformă complet.'], ['Fluturele', 'După câteva săptămâni, din crisalidă iese un <b>fluture</b>! Își usucă aripile și zboară după nectarul florilor. Apoi depune ouă și ciclul începe din nou.']] },
    frog: { n: '🐸 Broasca', bg: 'day', st: [['Ouăle', 'Broasca depune în apă sute de <b>ouă</b> moi, ca o gelatină, numite icre.'], ['Mormolocul', 'Din ou iese un <b>mormoloc</b>: are coadă, trăiește doar în apă și respiră prin branhii, ca un pește.'], ['Picioarele', 'Mormolocului îi cresc mai întâi <b>picioarele din spate</b>, apoi pe cele din față.'], ['Broscuța', 'Coada se micșorează până dispare, iar broscuța începe să respire aer și iese pe mal.'], ['Broasca', 'Broasca adultă trăiește și pe uscat, și în apă. Prinde insecte cu limba ei lungă și lipicioasă!']] },
    chicken: { n: '🐔 Găina', bg: 'day', st: [['Oul', 'Găina depune un <b>ou</b> și stă pe el ca să-l țină cald, cam 3 săptămâni.'], ['Puișorul', 'Puiul sparge coaja cu un dințișor special de pe cioc și iese din ou: <b>pip-pip</b>!'], ['Puiul', 'Puiul crește, îi cad pufulețul galben și îi cresc pene adevărate.'], ['Găina', 'După câteva luni se face <b>găină</b> (sau cocoș) și poate face și ea ouă.']] }
  };
  defineModule({
    id: 'lifecycle', title: 'Ciclul de viață', sub: 'Cum se transformă fluturele, broasca și găina',
    start: function (api) {
      const ctx = api.ctx; let ck = 'butterfly', si = 0, st = 0, auto = true;
      const r = api.row(''), bs = {};
      for (const k in CYC) bs[k] = api.button(r, CYC[k].n, () => set(k));
      const r2 = api.row('');
      api.button(r2, '◀', () => go(si - 1)); api.button(r2, 'Următorul ▶', () => go(si + 1));
      const ab = api.button(r2, '⏯ Automat', () => { auto = !auto; ab.classList.toggle('on', auto); }); ab.classList.add('on');
      const grow = {};
      function set(k) { ck = k; for (const q in bs) bs[q].classList.toggle('on', q === k); go(0); }
      function go(i) { const n = CYC[ck].st.length; si = (i + n) % n; st = 0; const s = CYC[ck].st[si]; api.say('<b>' + (si + 1) + '. ' + s[0] + '.</b> ' + s[1]); }
      /* un stadiu desenat în cadrul de 100 de unități, centrat în (x, y) */
      function stage(k, i, x, y, s, t, big) { unit(ctx, x, y, s); DRAWS[k][i](ctx, t + i * 1.7, big); ctx.restore(); }
      set('butterfly');
      return {
        frame: function (dt, t) {
          st += dt; if (auto && st > 5) go(si + 1);
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600); ctx.save(); v.apply(ctx);
          const c = CYC[ck], n = c.st.length, cx = 285, cy = 292, R = 196, ls = Math.max(15, A.labelSize(api.unit) / v.k);
          /* cercul ciclului, cu săgeți între stadii */
          ctx.strokeStyle = '#b3653a'; ctx.lineWidth = 4; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
          for (let i = 0; i < n; i++) {
            const gap = 74 / R, a0 = -PI / 2 + i / n * TAU + gap, a1 = -PI / 2 + (i + 1) / n * TAU - gap;
            ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.stroke();
            const hx = cx + Math.cos(a1) * R, hy = cy + Math.sin(a1) * R; ctx.save(); ctx.translate(hx, hy); ctx.rotate(a1 + PI / 2); ctx.fillStyle = '#b3653a'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -10); ctx.lineTo(-3, 0); ctx.lineTo(-7, 10); ctx.closePath(); ctx.fill(); ctx.restore();
          }
          ctx.setLineDash([]);
          for (let i = 0; i < n; i++) {
            const a = -PI / 2 + i / n * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === si, key = ck + i;
            grow[key] = A.damp(grow[key] === undefined ? 0 : grow[key], on ? 1 : 0, 9, dt); const g = grow[key], rr = 55 + 13 * g;
            ctx.fillStyle = 'rgba(20,40,70,0.16)'; ctx.beginPath(); ctx.arc(x, y + 4, rr + 2, 0, TAU); ctx.fill();
            const bg = ctx.createLinearGradient(0, y - rr, 0, y + rr); bg.addColorStop(0, MED[ck][0]); bg.addColorStop(1, MED[ck][1]); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
            ctx.save(); ctx.beginPath(); ctx.arc(x, y, rr - 1, 0, TAU); ctx.clip(); stage(ck, i, x, y + (ck === 'butterfly' && i === 2 ? rr * 0.3 : ck === 'chicken' ? -rr * 0.06 : 0), rr * (ck === 'chicken' && i === 3 ? 0.86 : 1.02), t, false); ctx.restore();
            ctx.strokeStyle = A.mix('#6a5a3a', '#e08a1e', g); ctx.lineWidth = 3 + 3 * g; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke();
            const below = Math.sin(a) > -0.3;
            A.label(ctx, (i + 1) + '. ' + c.st[i][0], x, below ? y + rr + ls * 1.05 : y - rr - ls * 1.05, { size: ls * (0.9 + 0.1 * g), bg: A.LABEL_BG, color: on ? '#ffe08a' : '#ffffff' });
          }
          A.text(ctx, c.n.replace(/^\S+\s/, ''), cx, cy, { size: Math.max(26, ls * 1.3), weight: 800, color: '#3a4a2a', halo: false });
          /* stadiul curent, mare */
          const px = 590, py = 60, pw = 385, ph = 430, dpr = Math.min(2, (api.DPR || 1)) * Math.max(1, Math.min(2, v.k * 1.4));
          ctx.fillStyle = 'rgba(20,40,70,0.2)'; A.roundRectPath(ctx, px + 2, py + 6, pw, ph, 30); ctx.fill();
          ctx.save(); A.roundRectPath(ctx, px, py, pw, ph, 30); ctx.clip();
          ctx.drawImage(sceneBig(ck, Math.round(pw * dpr), Math.round(ph * dpr)), px, py, pw, ph);
          const fr = ck === 'frog', mx = px + pw / 2;
          let sy = py + ph * 0.5, ss = 215;
          if (ck === 'butterfly') { sy = py + ph * (si === 2 ? 0.44 : si === 3 ? 0.4 : 0.5); if (si === 3) { window.Creatures.draw('flower', ctx, mx - 6, py + ph + 6, 250, t, { color: '#f08ab4', seed: 2 }); ss = 185; } }
          else if (fr) { sy = py + ph * (si === 4 ? 0.215 : 0.6); ss = si === 4 ? 150 : 205; lilypad2(ctx, px + pw * 0.8, py + ph * 0.3, 46); if (si !== 4) lilypad2(ctx, px + pw * 0.22, py + ph * 0.3, 54); }
          else { sy = py + ph * 0.66; ss = si === 3 ? 215 : 195; }
          ctx.globalAlpha = Math.min(1, st * 4); stage(ck, si, mx, sy, ss, t, true); ctx.globalAlpha = 1;
          ctx.restore();
          ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 2; A.roundRectPath(ctx, px, py, pw, ph, 4); ctx.stroke();
          A.label(ctx, (si + 1) + '. ' + c.st[si][0], mx, py + ph + ls * 1.5, { size: ls * 1.25, bg: A.LABEL_BG, color: '#ffe08a' });
          ctx.restore();
        }
      };
      function lilypad2(c, x, y, rx) { unit(c, x, y, 100); lilypad(c, 0, 0, rx); c.restore(); }
    }
  });
})();
