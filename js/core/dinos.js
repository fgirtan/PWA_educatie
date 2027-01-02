/* ============================================================
   DINOS — dinozauri și reptile preistorice desenați la scară (global Dino)
   Dino.draw(ctx, id, x, gy, ppm, t, o) — (x, gy) = punctul de pe sol sub șold, ppm = pixeli pe metru
     o.face = 1 (spre dreapta) | -1 (spre stânga) · o.walk = 0…1 (cât de repede merge) · o.alpha
   Dino.SPECIES[id] = { n, plan, L, H, top, … } — mărimi reale, în metri
   Stil: volum din gradient (spate închis, burtă deschisă), modele pe piele, contur mai închis decât umplerea.
   ============================================================ */
(function () {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const hx = (c) => { if (c[0] !== '#') { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; } const h = c.slice(1); const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; };
  const sh = (c, t) => t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t);
  const rgba = (c, a) => { const A = hx(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; };

  /* ---------- geometrie: tub neted cu grosime variabilă (corp, coadă, gât) ---------- */
  function spl(P, n) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; const c = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3); out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1]), lerp(p1[2], p2[2], t), lerp(p1[3], p2[3], t)]); }
    }
    out.push(P[P.length - 1].slice()); return out;
  }
  function tube(ctx, P) {
    const S = spl(P, 12), top = [], bot = [];
    for (let i = 0; i < S.length; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; top.push([S[i][0] + dy * S[i][2], S[i][1] - dx * S[i][2]]); bot.push([S[i][0] - dy * S[i][3], S[i][1] + dx * S[i][3]]); }
    const path = new Path2D(); path.moveTo(top[0][0], top[0][1]); for (const p of top) path.lineTo(p[0], p[1]); for (let i = bot.length - 1; i >= 0; i--) path.lineTo(bot[i][0], bot[i][1]); path.closePath();
    return { top: top, bot: bot, S: S, path: path };
  }
  const poly = (ctx, P, sx, sy, ox, oy) => { ctx.beginPath(); P.forEach((p, i) => { const x = (ox || 0) + p[0] * sx, y = (oy || 0) + p[1] * sy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
  function smoothPoly(ctx, P, sx, sy) { const n = P.length, q = new Path2D(); for (let i = 0; i <= n; i++) { const a = P[i % n], b = P[(i + 1) % n], mx = (a[0] + b[0]) / 2 * sx, my = (a[1] + b[1]) / 2 * sy; if (i === 0) q.moveTo(mx, my); else q.quadraticCurveTo(a[0] * sx, a[1] * sy, mx, my); } q.closePath(); return q; }

  /* ---------- pielea: gradient + model + contur ---------- */
  function skin(ctx, s, path, y0, y1, lw, o) {
    o = o || {}; const C = s.c, base = o.col || C[0];
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, o.dark || C[1]); g.addColorStop(0.42, base); g.addColorStop(0.78, mix(base, C[2], 0.55)); g.addColorStop(1, C[2]);
    ctx.fillStyle = g; ctx.fill(path);
    if (o.pattern !== false && s.pat) {
      ctx.save(); ctx.clip(path); const e = (y1 - y0) * 0.05; const pc = rgba(C[3] || C[1], o.patA || 0.42), span = (o.x1 || 30) - (o.x0 || -30);
      if (s.pat === 'stripes') { ctx.fillStyle = pc; const step = s.patStep || (y1 - y0) * 0.55; for (let x = (o.x0 || -30); x < (o.x1 || 30); x += step) { ctx.beginPath(); ctx.moveTo(x, y0 - e); ctx.lineTo(x + step * 0.32, y0 - e); ctx.lineTo(x + step * 0.12, lerp(y0, y1, 0.62)); ctx.lineTo(x - step * 0.05, lerp(y0, y1, 0.55)); ctx.closePath(); ctx.fill(); } }
      else if (s.pat === 'spots') { ctx.fillStyle = pc; const st = s.patStep || (y1 - y0) * 0.3; let k = 0; for (let x = (o.x0 || -30); x < (o.x1 || 30); x += st) for (let y = y0; y < lerp(y0, y1, 0.7); y += st * 0.8) { k++; const r = st * (0.18 + ((k * 37) % 10) / 40); ctx.beginPath(); ctx.ellipse(x + ((k * 13) % 7) / 7 * st * 0.5, y, r * 1.3, r, 0, 0, TAU); ctx.fill(); } }
      else if (s.pat === 'bands') { ctx.fillStyle = pc; const st = s.patStep || 0.6; for (let x = (o.x0 || -30); x < (o.x1 || 30); x += st) ctx.fillRect(x, y0 - e, st * 0.35, (y1 - y0) * 0.75); }
      else if (s.pat === 'scales') { ctx.strokeStyle = rgba(C[1], 0.25); ctx.lineWidth = lw * 0.6; const st = s.patStep || (y1 - y0) * 0.12; for (let y = y0; y < y1; y += st) for (let x = (o.x0 || -30) + ((Math.round(y / st) % 2) * st / 2); x < (o.x1 || 30); x += st) { ctx.beginPath(); ctx.arc(x, y, st * 0.5, 0.2, Math.PI - 0.2); ctx.stroke(); } }
      /* lumina de sus (rim) */
      const hl = ctx.createLinearGradient(0, y0, 0, lerp(y0, y1, 0.3)); hl.addColorStop(0, 'rgba(255,255,255,0.16)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.fillRect(o.x0 || -30, y0, span, (y1 - y0) * 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = sh(o.dark || C[1], -0.35); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(path);
  }
  /* membru: capsulă între a și b, cu raze ra → rb */
  function limb(ctx, a, b, ra, rb, col, lw) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6, an = Math.atan2(dy, dx), d = Math.asin(clamp((ra - rb) / L, -0.99, 0.99));
    ctx.beginPath(); ctx.arc(a[0], a[1], ra, an + Math.PI / 2 + d, an - Math.PI / 2 - d); ctx.arc(b[0], b[1], rb, an - Math.PI / 2 - d, an + Math.PI / 2 + d); ctx.closePath();
    const g = ctx.createLinearGradient(a[0] - ra, a[1], a[0] + ra, a[1]); g.addColorStop(0, sh(col, 0.12)); g.addColorStop(1, sh(col, -0.25)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = lw; ctx.stroke();
  }
  function eye(ctx, x, y, r, lw, col) {
    ctx.fillStyle = col || '#e8b640'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.85, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#1a140c'; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#120c06'; ctx.beginPath(); ctx.ellipse(x + r * 0.1, y, r * 0.32, r * 0.72, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.32, r * 0.24, 0, TAU); ctx.fill();
  }
  function teeth(ctx, x0, x1, y, h, n, up) { ctx.fillStyle = '#f6f0dc'; for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.5) / n), w = (x1 - x0) / n * 0.42; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w * 0.3, y + (up ? -h : h)); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); } }
  function feathers(ctx, pts, len, col, lw, t) { ctx.strokeStyle = col; ctx.lineCap = 'round'; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = p[2] + Math.sin(t * 2 + i) * 0.05; ctx.lineWidth = lw * 2.2; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + Math.cos(a) * len * 0.5, p[1] + Math.sin(a) * len * 0.5 - len * 0.1, p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len); ctx.stroke(); } }
  function featherFan(ctx, x, y, ang, len, n, spread, col, lw) { for (let i = 0; i < n; i++) { const a = ang + (i / (n - 1) - 0.5) * spread, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * len * 0.09, ny = Math.cos(a) * len * 0.09; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo((x + ex) / 2 + nx, (y + ey) / 2 + ny, ex, ey); ctx.quadraticCurveTo((x + ex) / 2 - nx, (y + ey) / 2 - ny, x, y); ctx.fillStyle = i % 2 ? col : sh(col, -0.12); ctx.fill(); ctx.strokeStyle = sh(col, -0.45); ctx.lineWidth = lw * 0.6; ctx.stroke(); } }

  /* ---------- capete (în sistemul capului: x înainte, lungime hl, adâncime hd) ---------- */
  const HEADS = {
    theropod: [[0, -0.5], [0.22, -0.62], [0.48, -0.56], [0.78, -0.4], [0.98, -0.16], [1.02, 0.06], [0.92, 0.22], [0.6, 0.32], [0.25, 0.44], [0, 0.42]],
    spino: [[0, -0.48], [0.18, -0.55], [0.38, -0.42], [0.7, -0.22], [0.98, -0.16], [1.06, -0.04], [1.0, 0.1], [0.62, 0.12], [0.3, 0.32], [0, 0.42]],
    ovi: [[0, -0.5], [0.2, -0.75], [0.4, -1.15], [0.58, -0.85], [0.8, -0.45], [1.0, 0.02], [0.86, 0.32], [0.45, 0.48], [0.12, 0.48], [0, 0.42]],
    beak: [[0, -0.5], [0.3, -0.62], [0.62, -0.5], [0.88, -0.3], [1.0, -0.06], [0.96, 0.18], [0.78, 0.3], [0.4, 0.42], [0, 0.42]],
    duck: [[0, -0.5], [0.3, -0.6], [0.6, -0.36], [0.9, -0.28], [1.05, -0.12], [1.05, 0.12], [0.86, 0.18], [0.55, 0.26], [0.2, 0.44], [0, 0.42]],
    sauro: [[0, -0.5], [0.3, -0.75], [0.6, -0.7], [0.88, -0.45], [1.0, -0.1], [0.96, 0.25], [0.6, 0.42], [0, 0.42]],
    small: [[0, -0.45], [0.35, -0.55], [0.75, -0.38], [1.0, -0.08], [0.94, 0.2], [0.5, 0.36], [0, 0.4]]
  };
  function head(ctx, s, t, lw) {
    const hl = s.hl, hd = s.hd * hl, ht = s.head || 'theropod', P = HEADS[s.headShape || ht] || HEADS.theropod, C = s.c;
    /* gulerul (frill) al ceratopsienilor, desenat în spatele capului */
    if (ht === 'cerato') { ctx.beginPath(); ctx.ellipse(-0.05 * hl, -0.55 * hd, 0.62 * hl, 1.05 * hd, -0.5, 0, TAU); const g = ctx.createRadialGradient(-0.05 * hl, -0.55 * hd, 0, -0.05 * hl, -0.55 * hd, hl * 0.8); g.addColorStop(0, sh(C[3] || C[0], 0.15)); g.addColorStop(1, sh(C[3] || C[0], -0.3)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.lineWidth = lw; ctx.stroke(); for (let i = 0; i < 9; i++) { const a = -0.5 + Math.PI * 0.55 + (i / 8) * Math.PI * 1.05, ex = -0.05 * hl + Math.cos(a) * 0.62 * hl, ey = -0.55 * hd + Math.sin(a) * 1.05 * hd; ctx.fillStyle = sh(C[1], -0.1); ctx.beginPath(); ctx.arc(ex, ey, hl * 0.045, 0, TAU); ctx.fill(); } }
    if (ht === 'dilo') for (const off of [0, 0.06]) { ctx.beginPath(); ctx.moveTo((0.12 + off) * hl, -0.55 * hd); ctx.bezierCurveTo((0.3 + off) * hl, -1.6 * hd, (0.62 + off) * hl, -1.5 * hd, (0.78 + off) * hl, -0.42 * hd); ctx.closePath(); ctx.fillStyle = off ? sh(C[3], -0.15) : C[3]; ctx.fill(); ctx.strokeStyle = sh(C[3], -0.5); ctx.lineWidth = lw; ctx.stroke(); }
    if (ht === 'sauro' && s.nasal) { ctx.beginPath(); ctx.ellipse(0.42 * hl, -0.72 * hd, 0.26 * hl, 0.38 * hd, 0, Math.PI, TAU); ctx.fillStyle = C[0]; ctx.fill(); ctx.strokeStyle = sh(C[1], -0.35); ctx.lineWidth = lw; ctx.stroke(); }
    skin(ctx, s, smoothPoly(ctx, P, hl, hd), -hd * 0.7, hd * 0.5, lw, { x0: -hl * 0.2, x1: hl * 1.2, pattern: s.pat === 'stripes', patA: 0.3 });
    /* gura */
    const carn = s.diet === 'c';
    if (ht === 'ovi' || ht === 'beak' || ht === 'duck' || ht === 'cerato' || ht === 'ankylo') { ctx.beginPath(); ctx.moveTo(0.72 * hl, -0.32 * hd); ctx.quadraticCurveTo(1.02 * hl, -0.05 * hd, 0.98 * hl, 0.12 * hd); ctx.quadraticCurveTo(0.85 * hl, 0.3 * hd, 0.7 * hl, 0.28 * hd); ctx.closePath(); ctx.fillStyle = ht === 'duck' ? '#8a7a5a' : '#3a3228'; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = sh(C[1], -0.55); ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.moveTo(0.22 * hl, 0.12 * hd); ctx.quadraticCurveTo(0.6 * hl, 0.18 * hd, (ht === 'spino' ? 1.02 : 0.96) * hl, (ht === 'spino' ? 0.02 : 0.06) * hd); ctx.stroke();
    if (carn) teeth(ctx, 0.3 * hl, 0.95 * hl, 0.13 * hd, hd * (ht === 'spino' ? 0.16 : 0.12), ht === 'spino' ? 10 : 8, false);
    if (ht === 'cerato') { const horn = (x, y, a, l, w, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.2, -l * 0.6, l * 0.12, -l); ctx.quadraticCurveTo(w * 0.4, -l * 0.5, w, 0); ctx.closePath(); const g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, sh(c, 0)); g.addColorStop(1, '#f4ecd4'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(c, -0.5); ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }; horn(0.35 * hl, -0.48 * hd, 0.55, 0.85 * hl, 0.07 * hl, '#b8a888'); horn(0.82 * hl, -0.3 * hd, 0.35, 0.3 * hl, 0.05 * hl, '#b8a888'); }
    if (ht === 'carno') for (const k of [0, 1]) { ctx.save(); ctx.translate((0.3 + k * 0.03) * hl, -0.55 * hd); ctx.rotate(-0.5 + k * 0.15); ctx.beginPath(); ctx.moveTo(-0.07 * hl, 0); ctx.quadraticCurveTo(-0.02 * hl, -0.3 * hl, 0.06 * hl, -0.32 * hl); ctx.quadraticCurveTo(0.05 * hl, -0.12 * hl, 0.08 * hl, 0); ctx.closePath(); ctx.fillStyle = k ? sh(C[1], 0.1) : C[1]; ctx.fill(); ctx.strokeStyle = sh(C[1], -0.5); ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }
    if (ht === 'allo') { ctx.beginPath(); ctx.moveTo(0.26 * hl, -0.58 * hd); ctx.lineTo(0.33 * hl, -0.82 * hd); ctx.lineTo(0.4 * hl, -0.56 * hd); ctx.closePath(); ctx.fillStyle = C[3]; ctx.fill(); ctx.strokeStyle = sh(C[3], -0.5); ctx.lineWidth = lw; ctx.stroke(); for (let i = 0; i < 5; i++) { ctx.fillStyle = sh(C[1], 0.05); ctx.beginPath(); ctx.arc((0.5 + i * 0.08) * hl, (-0.52 + i * 0.05) * hd, 0.025 * hl, 0, TAU); ctx.fill(); } }
    if (ht === 'spino') { ctx.beginPath(); ctx.ellipse(0.3 * hl, -0.5 * hd, 0.1 * hl, 0.12 * hd, 0, Math.PI, TAU); ctx.fillStyle = C[3]; ctx.fill(); }
    if (ht === 'ankylo') { for (const x of [0.05, 0.25]) { ctx.beginPath(); ctx.moveTo(x * hl, -0.4 * hd); ctx.lineTo((x - 0.12) * hl, -0.75 * hd); ctx.lineTo((x + 0.1) * hl, -0.5 * hd); ctx.closePath(); ctx.fillStyle = '#d8ccb0'; ctx.fill(); } }
    if (ht === 'theropod' && s.brow) { ctx.fillStyle = sh(C[1], -0.1); ctx.beginPath(); ctx.ellipse(0.3 * hl, -0.5 * hd, 0.09 * hl, 0.06 * hd, -0.2, 0, TAU); ctx.fill(); }
    eye(ctx, (ht === 'ovi' ? 0.36 : ht === 'spino' ? 0.24 : 0.3) * hl, (ht === 'ovi' ? -0.32 : -0.24) * hd, Math.max(0.05 * hd, hl * (s.eye || 0.05)), lw * 0.7, s.iris);
    ctx.fillStyle = 'rgba(20,10,5,0.6)'; ctx.beginPath(); ctx.ellipse((ht === 'spino' ? 0.85 : 0.9) * hl, -0.2 * hd, 0.025 * hl, 0.04 * hd, 0, 0, TAU); ctx.fill();
  }

  /* ---------- picioare de biped (cu cinematică după faza mersului) ---------- */
  function bipedLeg(H, ph, walk) {
    const L1 = 0.47 * H, L2 = 0.47 * H, L3 = 0.27 * H, sw = Math.sin(ph) * walk, lift = Math.max(0, Math.cos(ph)) * walk;
    const a1 = 0.18 + 0.42 * sw, a2 = a1 - 1.0 - 0.45 * lift, a3 = a2 + 1.25 + 0.25 * lift;
    const k = [Math.sin(a1) * L1, Math.cos(a1) * L1], an = [k[0] + Math.sin(a2) * L2, k[1] + Math.cos(a2) * L2], f = [an[0] + Math.sin(a3) * L3, an[1] + Math.cos(a3) * L3];
    return { k: k, an: an, f: f, toe: 0.18 * H * (1 - lift * 0.3) };
  }
  function drawBipedLeg(ctx, hip, lg, H, col, lw, s) {
    const P = (p) => [hip[0] + p[0], hip[1] + p[1]], k = P(lg.k), an = P(lg.an), f = P(lg.f);
    limb(ctx, hip, k, 0.17 * H * (s.thigh || 1), 0.075 * H, col, lw);
    limb(ctx, k, an, 0.07 * H, 0.045 * H, col, lw);
    limb(ctx, an, f, 0.045 * H, 0.035 * H, col, lw);
    ctx.strokeStyle = sh(col, -0.25); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = -0.25 + i * 0.25; ctx.lineWidth = 0.05 * H; ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[0] + Math.cos(a) * lg.toe, f[1] + Math.sin(a) * lg.toe * 0.3 + 0.01 * H); ctx.stroke(); ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.arc(f[0] + Math.cos(a) * lg.toe, f[1] + Math.sin(a) * lg.toe * 0.3 + 0.01 * H, 0.022 * H, 0, TAU); ctx.fill(); }
    if (s.sickle) { ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 0.035 * H; ctx.beginPath(); ctx.arc(f[0] + 0.05 * H, f[1] - 0.06 * H, 0.07 * H, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke(); if (s.sickle > 1) { ctx.beginPath(); ctx.arc(f[0] + 0.1 * H, f[1] - 0.04 * H, 0.055 * H, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke(); } }
  }

  /* ---------- planul biped: teropode și ornitopode ---------- */
  function biped(ctx, s, t, o, lw) {
    const H = s.H, L = s.L, tl = s.tl * L, hl = s.hl, nk = s.nk * L, bl = L - tl - hl - nk, b = s.bulk || 1;
    const ph = t * (s.cad || 2.2) * (0.4 + o.walk), walk = 0.25 + 0.75 * o.walk;
    const l1 = bipedLeg(H, ph, walk), l2 = bipedLeg(H, ph + Math.PI, walk), hipY = -Math.max(l1.f[1], l2.f[1]) - 0.015 * H;
    const sway = Math.sin(t * 1.3) * 0.05 * H, hip = [0, hipY], up = s.neckUp || 0.7;
    const sY = hipY + (s.lean || 0) * H;
    const P = [[-tl, hipY - 0.12 * H + sway, 0.008 * H, 0.008 * H], [-tl * 0.66, hipY - 0.08 * H + sway * 0.5, 0.05 * H * b, 0.05 * H * b], [-tl * 0.33, hipY - 0.03 * H, 0.11 * H * b, 0.12 * H * b], [0, hipY, 0.2 * H * b, 0.25 * H * b], [bl * 0.5, lerp(hipY, sY, 0.5) + 0.03 * H, 0.18 * H * b, 0.33 * H * b * (s.belly || 1)], [bl, sY, 0.15 * H * b, 0.24 * H * b], [bl + nk * 0.5, sY - nk * up * 0.55, 0.1 * H * b * (s.neckW || 1), 0.12 * H * b * (s.neckW || 1)], [bl + nk, sY - nk * up, 0.1 * H * b * (s.neckW || 1), 0.11 * H * b * (s.neckW || 1)]];
    const farCol = sh(s.c[0], -0.28), y0 = hipY - 0.6 * H, y1 = hipY + 0.45 * H;
    /* piciorul și brațul din spate */
    drawBipedLeg(ctx, [hip[0] - 0.02 * H, hip[1] + 0.03 * H], l2, H, farCol, lw, s);
    const arm = (near) => { const sx = bl * 0.92, sy = sY + 0.16 * H, al = (s.arm || 0.3) * H, a = 0.5 + Math.sin(ph + (near ? 0 : Math.PI)) * 0.15 * walk, e = [sx + Math.sin(a) * al * 0.5, sy + Math.cos(a) * al * 0.5], hnd = [e[0] + Math.sin(a + 0.9) * al * 0.5, e[1] + Math.cos(a + 0.9) * al * 0.5], col = near ? s.c[0] : farCol;
      if (s.wings) featherFan(ctx, e[0], e[1], a + 2.2, al * 0.9, 6, 0.9, near ? sh(s.c[3] || s.c[0], -0.05) : sh(s.c[3] || s.c[0], -0.3), lw);
      limb(ctx, [sx, sy], e, 0.045 * H * (s.armW || 1), 0.03 * H * (s.armW || 1), col, lw); limb(ctx, e, hnd, 0.03 * H * (s.armW || 1), 0.022 * H * (s.armW || 1), col, lw);
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 0.018 * H; ctx.lineCap = 'round'; for (let i = 0; i < (s.fingers || 2); i++) { ctx.beginPath(); ctx.moveTo(hnd[0], hnd[1]); ctx.lineTo(hnd[0] + 0.06 * H * Math.cos(1.2 + i * 0.4), hnd[1] + 0.06 * H * Math.sin(1.2 + i * 0.4)); ctx.stroke(); } };
    arm(false);
    /* vela (spinozaur) */
    if (s.sail) { const sp = spl(P.slice(1, 6), 10); ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1] - sp[0][2]); sp.forEach((p, i) => { const u = i / (sp.length - 1), hgt = Math.sin(clamp(u * 1.15 - 0.05, 0, 1) * Math.PI) * s.sail; ctx.lineTo(p[0], p[1] - p[2] - hgt); }); for (let i = sp.length - 1; i >= 0; i--) ctx.lineTo(sp[i][0], sp[i][1] - sp[i][2] * 0.6); ctx.closePath(); const g = ctx.createLinearGradient(0, hipY - s.sail - 0.2 * H, 0, hipY); g.addColorStop(0, s.c[3]); g.addColorStop(1, sh(s.c[0], -0.1)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(s.c[1], -0.4); ctx.lineWidth = lw; ctx.stroke(); ctx.strokeStyle = rgba(s.c[1], 0.45); ctx.lineWidth = lw * 0.8; sp.forEach((p, i) => { if (i % 4) return; const u = i / (sp.length - 1), hgt = Math.sin(clamp(u * 1.15 - 0.05, 0, 1) * Math.PI) * s.sail; ctx.beginPath(); ctx.moveTo(p[0], p[1] - p[2]); ctx.lineTo(p[0], p[1] - p[2] - hgt); ctx.stroke(); }); }
    /* corpul */
    if (s.wings) { const tp = P[0]; featherFan(ctx, tp[0] + 0.05 * L, tp[1], Math.PI + 0.1, tl * 0.32, 7, 0.7, sh(s.c[3] || s.c[0], -0.1), lw); }
    const T = tube(ctx, P); skin(ctx, s, T.path, y0, y1, lw, { x0: -tl, x1: bl + nk });
    if (s.wings || s.fuzz) { ctx.save(); ctx.clip(T.path); ctx.strokeStyle = rgba(sh(s.c[0], 0.3), 0.35); ctx.lineWidth = lw * 0.7; for (let i = 0; i < T.top.length; i += 3) { const p = T.top[i]; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(p[0], p[1] + k * 0.06 * H); ctx.lineTo(p[0] - 0.06 * H, p[1] + k * 0.06 * H + 0.05 * H); ctx.stroke(); } } ctx.restore(); feathers(ctx, T.top.filter((_, i) => i % 2 === 0 && i > 6 && i < T.top.length - 4).map((p) => [p[0], p[1] + 0.01 * H, -2.7]), 0.05 * H, sh(s.c[0], -0.12), lw * 0.8, t); }
    if (s.scutes) { ctx.fillStyle = sh(s.c[1], -0.05); T.top.forEach((p, i) => { if (i % 4 || i < 8 || i > T.top.length - 6) return; ctx.beginPath(); ctx.arc(p[0], p[1] + 0.015 * H, 0.035 * H, 0, TAU); ctx.fill(); }); }
    /* capul */
    const hb = P[P.length - 1];
    ctx.save(); ctx.translate(hb[0] - hl * 0.08, hb[1] - 0.02 * H); ctx.rotate(s.headTilt || 0.12); head(ctx, s, t, lw); ctx.restore();
    /* piciorul și brațul din față */
    drawBipedLeg(ctx, hip, l1, H, s.c[0], lw, s);
    arm(true);
  }

  /* ---------- planul patruped: sauropode, stegozauri, anchilozauri, ceratopsieni ---------- */
  function quadLeg(ctx, j, len, ph, walk, col, lw, w, front) {
    const a = Math.sin(ph) * 0.32 * walk, lift = Math.max(0, Math.cos(ph)) * walk, k = [j[0] + Math.sin(a) * len * 0.52, j[1] + Math.cos(a) * len * 0.52], b2 = a + (front ? -0.25 : 0.3) * (0.4 + lift), f = [k[0] + Math.sin(b2) * len * 0.48, k[1] + Math.cos(b2) * len * 0.48 - lift * len * 0.05];
    limb(ctx, j, k, w, w * 0.62, col, lw); limb(ctx, k, f, w * 0.62, w * 0.55, col, lw);
    ctx.beginPath(); ctx.ellipse(f[0] + w * 0.1, f[1], w * 0.75, w * 0.28, 0, 0, TAU); ctx.fillStyle = sh(col, -0.2); ctx.fill(); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#d8ccb0'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(f[0] + w * (0.3 + i * 0.22), f[1] + w * 0.05, w * 0.1, 0, TAU); ctx.fill(); }
  }
  function quad(ctx, s, t, o, lw) {
    const H = s.H, Hf = s.Hf || H, L = s.L, tl = s.tl * L, hl = s.hl, nk = s.nk * L, bl = L - tl - hl - nk * (s.plan === 'sauro' ? 0.7 : 1), b = s.bulk || 1;
    const ph = t * (s.cad || 1.4) * (0.4 + o.walk), walk = 0.2 + 0.6 * o.walk, sway = Math.sin(t * 1.1) * 0.05 * H;
    const hipY = -H, sY = -Hf, D = s.D || 0.5 * H, up = s.neckUp || 0.2, farCol = sh(s.c[0], -0.28), lw2 = (s.legW || 0.12) * Math.min(H, Hf);
    const sau = s.plan === 'sauro', nb = [bl + nk * (sau ? 0.18 : 0.2), sY - nk * up * (sau ? 0.25 : 0.3)], nh = [bl + nk * (sau ? 0.62 : 0.85), sY - nk * up];
    const P = [[-tl, hipY + (s.tailLow || 0.2) * H + sway, 0.01 * H, 0.01 * H], [-tl * 0.66, hipY + 0.05 * H + sway * 0.5, 0.07 * H * b, 0.08 * H * b], [-tl * 0.33, hipY - 0.02 * H, 0.16 * H * b, 0.17 * H * b], [0, hipY - (s.arch || 0) * H, 0.27 * H * b, 0.3 * H * b], [bl * 0.5, lerp(hipY, sY, 0.5) - (s.arch || 0) * H * 0.6, D * 0.55, D * 0.75], [bl, sY, 0.22 * Hf * b, 0.32 * Hf * b], [nb[0], nb[1], 0.16 * Hf * b * (s.neckW || 1), 0.17 * Hf * b * (s.neckW || 1)], [nh[0], nh[1], 0.08 * Hf * (s.neckW || 1), 0.09 * Hf * (s.neckW || 1)]];
    const legs = [[0, hipY + 0.1 * H, H * 0.95, 0, false], [bl * 0.92, sY + 0.12 * Hf, Hf * 0.92, Math.PI * 0.5, true]];
    legs.forEach(([x, y, len, off, fr]) => quadLeg(ctx, [x - 0.05, y], len, ph + off + Math.PI, walk, farCol, lw, lw2 * (fr ? 0.9 : 1.05), fr));
    /* plăcile stegozaurului (în spate) */
    if (s.plates) { const sp = spl(P.slice(1, 7), 8); sp.forEach((p, i) => { if (i % 3) return; const u = i / (sp.length - 1), hgt = Math.sin(clamp(u * 1.1, 0, 1) * Math.PI) * s.plates; if (hgt < 0.05) return; const x = p[0] + 0.15, y = p[1] - p[2] * 0.7; ctx.beginPath(); ctx.moveTo(x - hgt * 0.45, y); ctx.quadraticCurveTo(x - hgt * 0.35, y - hgt * 0.8, x, y - hgt); ctx.quadraticCurveTo(x + hgt * 0.4, y - hgt * 0.7, x + hgt * 0.45, y); ctx.closePath(); const g = ctx.createLinearGradient(0, y - hgt, 0, y); g.addColorStop(0, s.c[3]); g.addColorStop(1, sh(s.c[0], -0.2)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(s.c[1], -0.4); ctx.lineWidth = lw; ctx.stroke(); }); }
    const T = tube(ctx, P); skin(ctx, s, T.path, hipY - 0.45 * H, hipY + 0.45 * H, lw, { x0: -tl, x1: bl + nk });
    /* armura (anchilozauri): solzi osoși în rânduri + țepi pe laturi */
    if (s.armor) { ctx.save(); ctx.clip(T.path); for (let r = 0; r < 4; r++) T.top.forEach((p, i) => { if ((i + r) % 3 || i < 4 || i > T.top.length - 10) return; const bx = p[0], by = p[1] + (r + 0.4) * 0.12 * H; ctx.beginPath(); ctx.ellipse(bx, by, 0.09 * H, 0.06 * H, 0, 0, TAU); ctx.fillStyle = sh(s.c[3], -0.05 * r); ctx.fill(); ctx.strokeStyle = sh(s.c[1], -0.4); ctx.lineWidth = lw * 0.8; ctx.stroke(); }); ctx.restore();
      T.top.forEach((p, i) => { if (i % 5 || i < 10 || i > T.top.length - 12) return; const ln = s.armor === 'spikes' && i > T.top.length * 0.55 ? 0.42 * H : 0.16 * H; ctx.beginPath(); ctx.moveTo(p[0] - 0.06 * H, p[1] + 0.05 * H); ctx.lineTo(p[0] + 0.02 * H, p[1] - ln); ctx.lineTo(p[0] + 0.08 * H, p[1] + 0.05 * H); ctx.closePath(); ctx.fillStyle = '#e6dcc0'; ctx.fill(); ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = lw * 0.8; ctx.stroke(); }); }
    if (s.club) { const tp = P[0]; ctx.beginPath(); ctx.ellipse(tp[0] + 0.25 * H, tp[1], 0.32 * H, 0.2 * H, 0, 0, TAU); const g = ctx.createRadialGradient(tp[0] + 0.15 * H, tp[1] - 0.08 * H, 0, tp[0] + 0.25 * H, tp[1], 0.35 * H); g.addColorStop(0, '#efe6cc'); g.addColorStop(1, '#a8987a'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#5a4a32'; ctx.lineWidth = lw; ctx.stroke(); }
    if (s.thag) { const tp = P[1]; for (let i = 0; i < 4; i++) { const x = tp[0] - 0.3 + i * 0.25, y = tp[1] - 0.05; ctx.beginPath(); ctx.moveTo(x - 0.07, y); ctx.lineTo(x - 0.25 + (i < 2 ? -0.1 : 0.1), y - 0.75); ctx.lineTo(x + 0.07, y); ctx.closePath(); ctx.fillStyle = '#e6dcc0'; ctx.fill(); ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = lw; ctx.stroke(); } }
    ctx.save(); ctx.translate(nh[0] - hl * 0.05, nh[1]); ctx.rotate(s.headTilt === undefined ? 0.15 : s.headTilt); head(ctx, s, t, lw); ctx.restore();
    legs.forEach(([x, y, len, off, fr]) => quadLeg(ctx, [x, y], len, ph + off, walk, s.c[0], lw, lw2 * (fr ? 0.9 : 1.05), fr));
  }

  /* ---------- reptile marine și rechinul megalodon ---------- */
  function flipper(ctx, x, y, len, w, a, col, lw) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, -w * 0.5); ctx.quadraticCurveTo(len * 0.6, -w * 0.8, len, -w * 0.1); ctx.quadraticCurveTo(len * 0.7, w * 0.4, 0, w * 0.5); ctx.closePath(); const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, sh(col, -0.15)); g.addColorStop(1, sh(col, 0.15)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = lw; ctx.stroke(); ctx.restore(); }
  function marine(ctx, s, t, o, lw) {
    const L = s.L, D = s.D * L, k = s.kind, sw = Math.sin(t * 2.2) * 0.12, bob = Math.sin(t * 0.9) * 0.03 * L, C = s.c;
    ctx.save(); ctx.translate(0, -D * 0.6 + bob);
    const x0 = -L * 0.5, x1 = L * 0.5;
    if (k === 'shark') {
      flipper(ctx, -0.05 * L, D * 0.3, 0.2 * L, 0.06 * L, 0.7 + sw * 0.5, sh(C[0], -0.2), lw);
      const P = [[x0 + 0.14 * L, -0.02 * D, 0.03 * D, 0.03 * D], [x0 + 0.3 * L, 0, 0.3 * D, 0.28 * D], [0, 0, 0.5 * D, 0.48 * D], [0.3 * L, 0, 0.42 * D, 0.45 * D], [x1 - 0.04 * L, 0.05 * D, 0.12 * D, 0.06 * D]];
      /* coada (lobul de sus mai mare) */
      ctx.beginPath(); const tx = x0 + 0.15 * L; ctx.moveTo(tx, 0); ctx.quadraticCurveTo(tx - 0.08 * L, -0.4 * D, tx - 0.15 * L, -0.95 * D - sw * D); ctx.quadraticCurveTo(tx - 0.07 * L, -0.15 * D, tx - 0.02 * L, 0); ctx.quadraticCurveTo(tx - 0.07 * L, 0.2 * D, tx - 0.12 * L, 0.6 * D + sw * D * 0.6); ctx.quadraticCurveTo(tx - 0.03 * L, 0.2 * D, tx + 0.02 * L, 0.05 * D); ctx.closePath(); ctx.fillStyle = sh(C[0], -0.1); ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.02 * L, -0.45 * D); ctx.quadraticCurveTo(0.02 * L, -1.0 * D, 0.06 * L, -1.05 * D); ctx.quadraticCurveTo(0.08 * L, -0.7 * D, 0.12 * L, -0.42 * D); ctx.closePath(); ctx.fillStyle = sh(C[0], -0.15); ctx.fill(); ctx.stroke();
      const sharkPath = tube(ctx, P).path; skin(ctx, s, sharkPath, -0.5 * D, 0.5 * D, lw, { x0: x0, x1: x1, pattern: false });
      ctx.save(); ctx.clip(sharkPath); ctx.fillStyle = C[2]; ctx.beginPath(); ctx.moveTo(x0, 0.12 * D); for (let x = x0; x <= x1; x += L / 30) ctx.lineTo(x, 0.12 * D + Math.sin(x * 3) * 0.03 * D); ctx.lineTo(x1, D); ctx.lineTo(x0, D); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.strokeStyle = rgba(C[1], 0.6); ctx.lineWidth = lw; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0.18 * L + i * 0.022 * L, -0.15 * D); ctx.quadraticCurveTo(0.17 * L + i * 0.022 * L, 0, 0.18 * L + i * 0.022 * L, 0.18 * D); ctx.stroke(); }
      ctx.strokeStyle = '#3a1a1a'; ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.moveTo(0.36 * L, 0.2 * D); ctx.quadraticCurveTo(0.42 * L, 0.3 * D, 0.47 * L, 0.18 * D); ctx.stroke(); teeth(ctx, 0.37 * L, 0.46 * L, 0.22 * D, 0.08 * D, 7, false);
      flipper(ctx, 0.12 * L, 0.32 * D, 0.24 * L, 0.08 * L, 0.55 + sw * 0.4, C[0], lw); eye(ctx, 0.4 * L, -0.06 * D, 0.03 * D, lw, '#1a1a20');
    } else {
      const neck = k === 'plesio' ? s.neck * L : 0, body = L - neck;
      const bx0 = x0, bx1 = x0 + body, hx0 = bx1 - (k === 'plesio' ? 0.02 * L : 0.2 * L);
      /* înotătoarele din spate */
      const fl = (k === 'plesio' ? 0.2 : k === 'mosa' ? 0.1 : 0.08) * L, fw = fl * (k === 'plesio' ? 0.3 : 0.4), row = Math.sin(t * 1.6) * 0.35;
      flipper(ctx, bx0 + body * 0.35, D * 0.3, fl * (k === 'plesio' ? 0.9 : 1), fw, 0.6 + row, sh(C[0], -0.25), lw);
      flipper(ctx, bx0 + body * 0.72, D * 0.35, fl, fw, 0.6 - row, sh(C[0], -0.25), lw);
      let P;
      if (k === 'ichthy') P = [[bx0 + 0.1 * L, 0, 0.03 * D, 0.03 * D], [bx0 + 0.25 * L, 0, 0.22 * D, 0.2 * D], [-0.05 * L, 0, 0.5 * D, 0.5 * D], [0.22 * L, 0, 0.42 * D, 0.42 * D], [0.33 * L, -0.02 * D, 0.28 * D, 0.24 * D], [x1, 0.02 * D, 0.03 * D, 0.03 * D]];
      else if (k === 'mosa') P = [[bx0, -0.05 * D, 0.03 * D, 0.03 * D], [bx0 + 0.25 * L, 0, 0.25 * D, 0.25 * D], [-0.05 * L, 0, 0.5 * D, 0.5 * D], [0.22 * L, 0, 0.42 * D, 0.42 * D], [0.32 * L, -0.04 * D, 0.28 * D, 0.24 * D]];
      else P = [[bx0, 0, 0.03 * D, 0.03 * D], [bx0 + body * 0.25, 0, 0.3 * D, 0.32 * D], [bx0 + body * 0.55, 0, 0.5 * D, 0.5 * D], [bx1 - 0.02 * L, -0.05 * D, 0.32 * D, 0.3 * D], [bx1 + neck * 0.35, -0.25 * D - neck * 0.12, 0.13 * D, 0.13 * D], [bx1 + neck * 0.8, -0.35 * D - neck * 0.2, 0.1 * D, 0.1 * D]];
      /* coada cu înotătoare (ihtiozaur: semilună; mozazaur: lob în jos) */
      if (k === 'ichthy' || k === 'mosa') { const tx = P[0][0] + 0.05 * L; ctx.beginPath(); ctx.moveTo(tx, 0); if (k === 'ichthy') { ctx.quadraticCurveTo(tx - 0.06 * L, -0.5 * D, tx - 0.12 * L, -0.95 * D - sw * D); ctx.quadraticCurveTo(tx - 0.06 * L, -0.15 * D, tx - 0.04 * L, 0); } ctx.quadraticCurveTo(tx - 0.06 * L, 0.5 * D, tx - 0.12 * L, (k === 'ichthy' ? 0.95 : 1.1) * D + sw * D); ctx.quadraticCurveTo(tx - 0.03 * L, 0.3 * D, tx + 0.04 * L, 0.08 * D); ctx.closePath(); ctx.fillStyle = sh(C[0], -0.12); ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.lineWidth = lw; ctx.stroke(); }
      if (k === 'ichthy') { ctx.beginPath(); ctx.moveTo(-0.08 * L, -0.45 * D); ctx.quadraticCurveTo(-0.04 * L, -1.0 * D, 0.02 * L, -0.95 * D); ctx.quadraticCurveTo(0.04 * L, -0.6 * D, 0.08 * L, -0.42 * D); ctx.closePath(); ctx.fillStyle = sh(C[0], -0.15); ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.stroke(); }
      skin(ctx, s, tube(ctx, P).path, -0.55 * D, 0.55 * D, lw, { x0: x0, x1: x1 });
      if (k === 'mosa') { /* capul de mozazaur: lung, cu dinți conici */ ctx.save(); ctx.translate(0.3 * L, -0.06 * D); ctx.rotate(0.02); const hl = 0.18 * L, hd = 0.5 * D; skin(ctx, s, smoothPoly(ctx, [[0, -0.5], [0.4, -0.55], [0.85, -0.3], [1.02, -0.05], [0.95, 0.2], [0.5, 0.42], [0, 0.45]], hl, hd), -hd * 0.6, hd * 0.5, lw, { x0: 0, x1: hl, pattern: false }); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = lw * 1.3; ctx.beginPath(); ctx.moveTo(0.15 * hl, 0.12 * hd); ctx.lineTo(1.0 * hl, 0.04 * hd); ctx.stroke(); teeth(ctx, 0.25 * hl, 0.95 * hl, 0.1 * hd, 0.16 * hd, 11, false); eye(ctx, 0.3 * hl, -0.2 * hd, 0.08 * hd, lw * 0.7, '#d8a030'); ctx.restore(); }
      if (k === 'ichthy') { ctx.fillStyle = sh(C[0], -0.05); ctx.beginPath(); ctx.moveTo(0.4 * L, -0.12 * D); ctx.lineTo(x1, 0.02 * D); ctx.lineTo(0.4 * L, 0.12 * D); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0.36 * L, 0.04 * D); ctx.lineTo(x1 - 0.01 * L, 0.02 * D); ctx.stroke(); eye(ctx, 0.33 * L, -0.08 * D, 0.13 * D, lw * 0.7, '#e8c060'); ctx.strokeStyle = sh(C[1], -0.2); ctx.beginPath(); ctx.arc(0.33 * L, -0.08 * D, 0.17 * D, 0, TAU); ctx.stroke(); }
      if (k === 'plesio') { const hp = P[P.length - 1]; ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(0.15); const hl = 0.07 * L, hd = 0.22 * D; skin(ctx, s, smoothPoly(ctx, HEADS.small, hl, hd * 1.2), -hd, hd, lw, { x0: 0, x1: hl, pattern: false }); teeth(ctx, 0.3 * hl, 0.95 * hl, 0.1 * hd, 0.25 * hd, 6, false); eye(ctx, 0.35 * hl, -0.25 * hd, 0.16 * hd, lw * 0.6, '#d8a030'); ctx.restore(); }
      flipper(ctx, bx0 + body * 0.38, D * 0.42, fl, fw, 0.5 - row, C[0], lw);
      flipper(ctx, bx0 + body * 0.78, D * 0.45, fl * (k === 'plesio' ? 1.05 : 1), fw, 0.5 + row, C[0], lw);
    }
    ctx.restore();
  }

  /* ---------- pterozauri: în zbor (Pteranodon) sau pe sol (azhdarchide) ---------- */
  function ptero(ctx, s, t, o, lw) {
    const C = s.c, sp = s.span;
    if (s.kind === 'fly') {
      const f = Math.sin(t * 3.2), y = -s.flyH + Math.sin(t * 1.3) * 0.06 * sp, B = sp * 0.16;
      ctx.save(); ctx.translate(0, y);
      const wing = (near) => { const up = near ? f : f * 0.9, tip = [-0.18 * sp, -(0.12 + 0.3 * up) * sp * (near ? 1 : 0.85)], el = [0.0, -(0.05 + 0.12 * up) * sp], col = near ? s.c[3] : sh(s.c[3], -0.3);
        const q = new Path2D(); q.moveTo(0.05 * B, -0.02 * B); q.lineTo(el[0], el[1]); q.lineTo(tip[0], tip[1]); q.quadraticCurveTo(-0.16 * sp, (tip[1] + 0) * 0.35, -0.28 * B, 0.05 * B); q.closePath();
        const g = ctx.createLinearGradient(0, 0, tip[0], tip[1]); g.addColorStop(0, sh(col, 0.15)); g.addColorStop(1, sh(col, -0.2)); ctx.fillStyle = g; ctx.fill(q); ctx.strokeStyle = sh(s.c[1], -0.4); ctx.lineWidth = lw; ctx.stroke(q);
        ctx.strokeStyle = sh(s.c[1], -0.1); ctx.lineWidth = lw * 2; ctx.beginPath(); ctx.moveTo(0.05 * B, -0.02 * B); ctx.lineTo(el[0], el[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); };
      wing(false);
      const P = [[-0.45 * B, 0.03 * B, 0.03 * B, 0.03 * B], [-0.15 * B, 0, 0.14 * B, 0.16 * B], [0.2 * B, -0.02 * B, 0.12 * B, 0.12 * B], [0.42 * B, -0.12 * B, 0.07 * B, 0.07 * B]];
      skin(ctx, s, tube(ctx, P).path, -0.2 * B, 0.2 * B, lw, { x0: -B, x1: B, pattern: false });
      ctx.strokeStyle = sh(s.c[0], -0.3); ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.moveTo(-0.2 * B, 0.12 * B); ctx.lineTo(-0.4 * B, 0.25 * B); ctx.lineTo(-0.5 * B, 0.24 * B); ctx.stroke();
      /* capul cu creasta lungă */
      ctx.save(); ctx.translate(0.42 * B, -0.12 * B); ctx.rotate(0.12);
      const hd = new Path2D(); hd.moveTo(0, -0.06 * B); hd.lineTo(-0.55 * B, -0.24 * B); hd.lineTo(-0.02 * B, 0.0); hd.lineTo(0.9 * B, 0.03 * B); hd.lineTo(0.05 * B, 0.08 * B); hd.closePath();
      const g = ctx.createLinearGradient(0, -0.2 * B, 0, 0.1 * B); g.addColorStop(0, sh(s.c[0], -0.05)); g.addColorStop(1, s.c[2]); ctx.fillStyle = g; ctx.fill(hd); ctx.strokeStyle = sh(s.c[1], -0.4); ctx.lineWidth = lw; ctx.stroke(hd);
      ctx.fillStyle = '#c85a32'; ctx.beginPath(); ctx.moveTo(-0.05 * B, -0.07 * B); ctx.lineTo(-0.55 * B, -0.24 * B); ctx.lineTo(-0.12 * B, -0.03 * B); ctx.closePath(); ctx.fill();
      eye(ctx, 0.07 * B, -0.01 * B, 0.035 * B, lw * 0.6); ctx.restore();
      wing(true);
      ctx.restore();
    } else {
      /* azhdarchid pe sol, sprijinit pe aripile strânse */
      const H = s.H, ph = t * 1.2 * (0.3 + o.walk), walk = 0.2 + 0.5 * o.walk;
      const hip = [0, -0.42 * H], sh0 = [0.32 * H, -0.62 * H], farCol = sh(C[0], -0.25);
      const leg = (j, len, p, col, w) => { const a = Math.sin(p) * 0.3 * walk, k = [j[0] + Math.sin(a) * len * 0.5, j[1] + Math.cos(a) * len * 0.5], f = [k[0] + Math.sin(a - 0.3) * len * 0.5, k[1] + Math.cos(a - 0.3) * len * 0.5]; limb(ctx, j, k, w, w * 0.6, col, lw); limb(ctx, k, f, w * 0.6, w * 0.45, col, lw); return f; };
      leg(hip, 0.44 * H, ph + Math.PI, farCol, 0.04 * H); leg(sh0, 0.66 * H, ph + Math.PI * 0.5, sh(C[3], -0.3), 0.045 * H);
      /* aripa strânsă (membrana pliată) */
      ctx.beginPath(); ctx.moveTo(sh0[0], sh0[1]); ctx.lineTo(sh0[0] - 0.45 * H, sh0[1] - 0.18 * H); ctx.lineTo(hip[0] - 0.1 * H, hip[1] + 0.05 * H); ctx.closePath(); ctx.fillStyle = sh(C[3], -0.15); ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.lineWidth = lw; ctx.stroke();
      const P = [[-0.12 * H, hip[1] + 0.02 * H, 0.02 * H, 0.02 * H], [0, hip[1], 0.08 * H, 0.09 * H], [0.2 * H, -0.55 * H, 0.1 * H, 0.1 * H], [sh0[0] + 0.05 * H, sh0[1] - 0.04 * H, 0.07 * H, 0.08 * H], [sh0[0] + 0.15 * H, -0.85 * H, 0.05 * H, 0.05 * H], [sh0[0] + 0.24 * H, -1.0 * H, 0.045 * H, 0.045 * H]];
      skin(ctx, s, tube(ctx, P).path, -1.05 * H, -0.3 * H, lw, { x0: -0.2 * H, x1: 0.7 * H, pattern: false });
      ctx.strokeStyle = rgba(sh(C[0], 0.35), 0.4); ctx.lineWidth = lw * 0.6; for (let i = 0; i < 30; i++) { const x = -0.1 * H + (i % 10) * 0.05 * H, y = -0.6 * H + Math.floor(i / 10) * 0.05 * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 0.015 * H, y + 0.025 * H); ctx.stroke(); }
      /* capul uriaș cu cioc lung */
      const hp = P[P.length - 1], hl = s.hl; ctx.save(); ctx.translate(hp[0], hp[1]); ctx.rotate(0.55 + Math.sin(t * 0.7) * 0.05);
      ctx.beginPath(); ctx.moveTo(-0.05 * hl, -0.08 * hl); ctx.quadraticCurveTo(0.2 * hl, -0.2 * hl, 0.4 * hl, -0.1 * hl); ctx.lineTo(1.0 * hl, 0.02 * hl); ctx.lineTo(0.4 * hl, 0.06 * hl); ctx.quadraticCurveTo(0.1 * hl, 0.12 * hl, -0.05 * hl, 0.08 * hl); ctx.closePath(); const g = ctx.createLinearGradient(0, -0.2 * hl, 0, 0.12 * hl); g.addColorStop(0, sh(C[0], -0.1)); g.addColorStop(1, C[2]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(C[1], -0.4); ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = C[3]; ctx.beginPath(); ctx.moveTo(0.05 * hl, -0.12 * hl); ctx.quadraticCurveTo(0.2 * hl, -0.28 * hl, 0.36 * hl, -0.11 * hl); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0.18 * hl, 0.03 * hl); ctx.lineTo(0.98 * hl, 0.02 * hl); ctx.stroke(); eye(ctx, 0.1 * hl, -0.04 * hl, 0.03 * hl, lw * 0.6); ctx.restore();
      leg([hip[0] + 0.02 * H, hip[1]], 0.44 * H, ph, C[0], 0.042 * H); leg([sh0[0] + 0.03 * H, sh0[1]], 0.66 * H, ph - Math.PI * 0.5, C[3], 0.05 * H);
    }
  }

  /* ---------- catalogul speciilor ---------- */
  /* c = [culoare de bază, spate, burtă, accent/model] */
  const S = {
    trex: { n: 'Tyrannosaurus rex', plan: 'biped', diet: 'c', L: 12.3, H: 3.6, top: 4, tl: 0.42, nk: 0.09, hl: 1.45, hd: 0.58, head: 'theropod', brow: 1, arm: 0.22, armW: 0.9, fingers: 2, bulk: 1.15, belly: 1.15, c: ['#6f7a40', '#3c4422', '#d4c88e', '#3a3a1e'], pat: 'stripes', w: '8 tone (cât 5 mașini)', p: 'acum 68–66 milioane de ani', where: 'America de Nord', t: 'Regele dinozaurilor carnivori! Avea dinți cât o banană și o mușcătură de 10 ori mai puternică decât a unui leu. Lăbuțele din față erau mici, dar foarte puternice.' },
    allosaurus: { n: 'Allosaurus', plan: 'biped', diet: 'c', L: 9.5, H: 2.7, top: 3.3, tl: 0.46, nk: 0.1, hl: 0.95, hd: 0.45, head: 'allo', arm: 0.42, fingers: 3, c: ['#9a6a3c', '#5a3a1e', '#e0c89a', '#c0502a'], pat: 'stripes', w: '2,5 tone', p: 'acum 155–145 milioane de ani', where: 'America de Nord și Europa', t: 'Marele vânător din vremea stegozaurilor. Avea două corniţe mici deasupra ochilor și brațe puternice cu câte 3 gheare.' },
    carnotaurus: { n: 'Carnotaurus', plan: 'biped', diet: 'c', L: 8, H: 2.5, top: 3, tl: 0.45, nk: 0.11, hl: 0.6, hd: 0.7, head: 'carno', arm: 0.12, armW: 0.8, fingers: 1, c: ['#a04a30', '#5a2214', '#e2c0a0', '#3a1a10'], pat: 'scales', w: '1,5 tone', p: 'acum 72–69 milioane de ani', where: 'America de Sud', t: '„Taurul carnivor”: avea <b>două coarne</b> deasupra ochilor, ca un taur! Brațele erau minuscule, mai mici chiar decât ale lui T-rex. Era unul dintre cei mai rapizi dinozauri mari.' },
    spinosaurus: { n: 'Spinosaurus', plan: 'biped', diet: 'c', L: 15, H: 2.9, top: 4.5, tl: 0.47, nk: 0.12, hl: 1.7, hd: 0.33, head: 'spino', sail: 1.7, arm: 0.5, fingers: 3, lean: 0.05, c: ['#6a7a6a', '#344038', '#d8d0b0', '#c06040'], pat: 'bands', patStep: 0.8, w: '7 tone', p: 'acum 99–93 milioane de ani', where: 'Africa de Nord', t: 'Cel mai lung dinozaur carnivor, mai lung decât T-rex! Avea o <b>velă</b> mare pe spate și un bot lung, ca de crocodil. Stătea mult în apă și prindea <b>pești uriași</b>.' },
    dilophosaurus: { n: 'Dilophosaurus', plan: 'biped', diet: 'c', L: 7, H: 2, top: 2.4, tl: 0.47, nk: 0.12, hl: 0.6, hd: 0.36, head: 'dilo', arm: 0.4, fingers: 3, c: ['#7a8a4a', '#40481e', '#e4dcaa', '#d8642a'], pat: 'stripes', w: '400 kg', p: 'acum 193 de milioane de ani', where: 'America de Nord', t: 'Avea <b>două creste</b> subțiri pe cap, ca niște evantaie. Era unul dintre primii dinozauri carnivori mari. (În filme scuipă otravă, dar asta e doar poveste!)' },
    velociraptor: { n: 'Velociraptor', plan: 'biped', diet: 'c', L: 2, H: 0.5, top: 0.6, tl: 0.5, nk: 0.12, hl: 0.24, hd: 0.33, head: 'theropod', arm: 0.55, wings: 1, sickle: 1, fingers: 3, c: ['#a07a4a', '#5a4024', '#e6d4b0', '#6a4a2a'], pat: 'bands', patStep: 0.12, w: '15 kg (cât un câine)', p: 'acum 75–71 milioane de ani', where: 'Mongolia', t: 'Mic și rapid, cât un curcan mare. Avea <b>pene</b> și o gheară curbată ca o seceră la fiecare picior. Vâna probabil animale mici.' },
    bambiraptor: { n: 'Bambiraptor', plan: 'biped', diet: 'c', L: 1, H: 0.32, top: 0.4, tl: 0.5, nk: 0.13, hl: 0.12, hd: 0.36, head: 'theropod', arm: 0.6, wings: 1, sickle: 1, fingers: 3, eye: 0.08, c: ['#c09060', '#6a4a2a', '#f0e0c0', '#8a5a30'], pat: 'bands', patStep: 0.06, w: '2 kg (cât o găină)', p: 'acum 75 de milioane de ani', where: 'America de Nord', t: 'Un raptor <b>mititel</b>, cât o găină, cu pene. Fosila a fost găsită de un copil de 14 ani! Avea un creier mare pentru mărimea lui, ca păsările.' },
    oviraptor: { n: 'Oviraptor', plan: 'biped', diet: 'o', L: 1.6, H: 0.55, top: 0.8, tl: 0.42, nk: 0.17, hl: 0.17, hd: 0.55, head: 'ovi', arm: 0.6, wings: 1, fingers: 3, neckUp: 1.0, c: ['#7a6a8a', '#3e3448', '#e6dcef', '#d0603a'], pat: 'bands', patStep: 0.08, w: '30 kg', p: 'acum 75 de milioane de ani', where: 'Mongolia', t: 'Avea <b>cioc</b> fără dinți și o creastă pe cap. Numele înseamnă „hoț de ouă”, dar azi știm că stătea pe <b>propriile ouă</b> ca să le apere, ca o pasăre!' },
    brachiosaurus: { n: 'Brachiosaurus', plan: 'quad', qplan: 'sauro', diet: 'h', L: 22, H: 4.2, Hf: 5.8, top: 12, tl: 0.36, nk: 0.36, hl: 1.0, hd: 0.55, head: 'sauro', nasal: 1, neckUp: 0.8, neckW: 0.8, legW: 0.13, D: 2.4, c: ['#8a8a74', '#4a4a3a', '#d0ccb0', '#5a5a44'], pat: 'spots', patStep: 1.0, w: '40 de tone (cât 6 elefanți)', p: 'acum 154–150 milioane de ani', where: 'America de Nord', t: 'Unul dintre cele mai mari animale care au trăit pe uscat. Cu gâtul lung ajungea la frunzele din vârful copacilor, la înălțimea unei clădiri cu 4 etaje.' },
    stegosaurus: { n: 'Stegosaurus', plan: 'quad', qplan: 'stego', diet: 'h', L: 9, H: 2.6, Hf: 1.5, top: 4, tl: 0.42, nk: 0.1, hl: 0.55, hd: 0.4, head: 'beak', headShape: 'small', plates: 1.2, thag: 1, arch: 0.25, neckUp: -0.3, headTilt: 0.35, tailLow: -0.05, D: 1.3, c: ['#7a8a5a', '#3e4a2a', '#d8d4a8', '#c46a3a'], pat: 'spots', patStep: 0.45, w: '5 tone', p: 'acum 155–150 milioane de ani', where: 'America de Nord', t: 'Avea plăci mari pe spate și 4 țepi la coadă, cu care se apăra de carnivore. Creierul lui era mic, cât o nucă!' },
    triceratops: { n: 'Triceratops', plan: 'quad', qplan: 'cerato', diet: 'h', L: 8, H: 2.3, Hf: 1.9, top: 2.8, tl: 0.3, nk: 0.06, hl: 2.0, hd: 0.55, head: 'cerato', headShape: 'beak', neckUp: 0.1, headTilt: 0.25, D: 1.6, bulk: 1.1, c: ['#8a7a5a', '#4a3e2a', '#d8ccaa', '#b06a3a'], pat: 'scales', w: '9 tone', p: 'acum 68–66 milioane de ani', where: 'America de Nord', t: 'Avea 3 coarne și un „guler” mare de os pe ceafă. Era vecin cu T-rex și se apăra cu coarnele.' },
    ankylosaurus: { n: 'Ankylosaurus', plan: 'quad', qplan: 'ankylo', diet: 'h', L: 7, H: 1.6, Hf: 1.4, top: 1.7, tl: 0.38, nk: 0.06, hl: 0.65, hd: 0.5, head: 'ankylo', headShape: 'beak', armor: 1, club: 1, legW: 0.16, neckUp: 0, headTilt: 0.2, D: 1.0, bulk: 1.15, tailLow: -0.1, c: ['#7a6a4a', '#3e3424', '#c8b88a', '#a8987a'], pat: false, w: '6 tone', p: 'acum 68–66 milioane de ani', where: 'America de Nord', t: 'Un „tanc” viu! Tot spatele era acoperit cu plăci de os, iar la capătul cozii avea o <b>măciucă</b> de os cu care putea lovi un T-rex.' },
    pteranodon: { n: 'Pteranodon', plan: 'ptero', kind: 'fly', diet: 'p', span: 6, flyH: 1.8, L: 6, top: 2.6, c: ['#e8e0d0', '#8a7a6a', '#f8f4ec', '#c8a888'], w: '25 kg', p: 'acum 86–84 milioane de ani', where: 'America de Nord', t: 'Nu era chiar dinozaur, ci o „reptilă zburătoare”, rudă cu ei. Aripile lui întinse măsurau 6 metri, cât o mașină și jumătate!' },
    /* marea */
    ichthyosaurus: { n: 'Ichthyosaurus', plan: 'marine', kind: 'ichthy', diet: 'p', L: 3, D: 0.17, top: 0.6, c: ['#5a7a9a', '#2a3e5a', '#dce6ee', '#3a5070'], pat: false, w: '90 kg', p: 'acum 200–190 milioane de ani', where: 'mările Europei', t: 'Arăta ca un <b>delfin</b>, dar era o reptilă! Avea ochi uriași, ca să vadă în apele adânci și întunecate. Nu depunea ouă: puii se nășteau direct în apă.' },
    plesiosaurus: { n: 'Plesiosaurus', plan: 'marine', kind: 'plesio', diet: 'p', L: 3.5, D: 0.15, neck: 0.38, top: 0.6, c: ['#6a7a6a', '#344034', '#d8dcc8', '#3a4a3a'], pat: 'spots', patStep: 0.15, w: '450 kg', p: 'acum 199–175 milioane de ani', where: 'mările Europei', t: 'Avea gât lung, cap mic și <b>4 înotătoare</b> mari, cu care „zbura” prin apă ca o broască țestoasă. Prindea pești și calamari.' },
    mosasaurus: { n: 'Mosasaurus', plan: 'marine', kind: 'mosa', diet: 'c', L: 14, D: 0.14, top: 2, c: ['#4a6a7a', '#1e3440', '#d4dcd8', '#2a4450'], pat: 'bands', patStep: 1.2, w: '15 tone', p: 'acum 82–66 milioane de ani', where: 'mările lumii', t: 'Prădătorul de top al mărilor din vremea lui T-rex: o șopârlă uriașă de mare, rudă cu șerpii și cu șopârlele de azi. Avea fălci pline de dinți și înghițea aproape orice.' },
    megalodon: { n: 'Megalodon', plan: 'marine', kind: 'shark', diet: 'c', L: 15, D: 0.17, top: 3, c: ['#6a7a8a', '#3a4654', '#eef0f2', '#4a5664'], pat: false, w: '50 de tone', p: 'acum 23–3,6 milioane de ani', where: 'oceanele lumii', t: 'Cel mai mare rechin care a existat! Nu era dinozaur (a trăit mult după ei), dar e un monstru preistoric. Un singur dinte era cât palma unui om mare!' },
    /* România: Insula Hațeg și Bihorul */
    magyarosaurus: { ro: 1, n: 'Magyarosaurus dacus', plan: 'quad', qplan: 'sauro', diet: 'h', L: 6, H: 1.5, Hf: 1.6, top: 3, tl: 0.38, nk: 0.32, hl: 0.42, hd: 0.5, head: 'sauro', neckUp: 0.7, neckW: 0.9, legW: 0.14, D: 0.9, c: ['#a08a6a', '#5a4a34', '#e0d4b8', '#6a5a40'], pat: 'spots', patStep: 0.35, w: '~1 tonă', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului (Hunedoara)', t: 'Un sauropod <b>pitic</b>! Rudele lui de pe continente erau uriașe, dar el trăia pe o <b>insulă</b> (Insula Hațeg) și era cam cât un cal mare. Pe insule, hrana e puțină, așa că animalele mari se micșorează în timp.' },
    paludititan: { ro: 1, n: 'Paludititan nalatzensis', plan: 'quad', qplan: 'sauro', diet: 'h', L: 7, H: 1.7, Hf: 1.8, top: 3.3, tl: 0.38, nk: 0.3, hl: 0.45, hd: 0.5, head: 'sauro', neckUp: 0.65, neckW: 0.9, legW: 0.14, D: 1.0, c: ['#8a8a74', '#4a4a3a', '#d8d4bc', '#5a5a44'], pat: 'spots', patStep: 0.4, w: '~1–2 tone', p: 'acum 70–66 milioane de ani', where: 'Nălaț-Vad, Țara Hațegului', t: '„Titanul din mlaștină”: un alt sauropod mic de pe Insula Hațeg, găsit la <b>Nălaț-Vad</b>. Avea gât lung și mânca plante joase din mlaștini.' },
    telmatosaurus: { ro: 1, n: 'Telmatosaurus transsylvanicus', plan: 'biped', diet: 'h', L: 5, H: 1.4, top: 2, tl: 0.42, nk: 0.14, hl: 0.55, hd: 0.42, head: 'duck', arm: 0.75, fingers: 3, armW: 1.1, neckUp: 0.6, lean: 0.15, c: ['#7a8a5a', '#3e4a2a', '#e0dcb0', '#5a6a3a'], pat: 'stripes', w: '600 kg', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului', t: '„Șopârla din mlaștina Transilvaniei”: un dinozaur cu <b>cioc de rață</b> (hadrozaur), unul dintre cei mai vechi din familia lui. La <b>Tuștea</b>, lângă Hațeg, s-au găsit chiar și <b>cuiburi cu ouă</b> de dinozaur!' },
    zalmoxes: { ro: 1, n: 'Zalmoxes robustus', plan: 'biped', diet: 'h', L: 2.5, H: 0.75, top: 1, tl: 0.42, nk: 0.13, hl: 0.3, hd: 0.5, head: 'beak', arm: 0.6, fingers: 3, bulk: 1.15, c: ['#9a8a5a', '#544824', '#e8dcb0', '#6a5a30'], pat: 'bands', patStep: 0.18, w: '~50 kg', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului', t: 'Un dinozaur ierbivor mic și îndesat, cu cioc. A fost numit după <b>Zalmoxis</b>, zeul dacilor! Avea dinți puternici pentru plante tari.' },
    transylvanosaurus: { ro: 1, n: 'Transylvanosaurus platycephalus', plan: 'biped', diet: 'h', L: 2, H: 0.6, top: 0.8, tl: 0.43, nk: 0.13, hl: 0.24, hd: 0.36, head: 'beak', arm: 0.6, fingers: 3, c: ['#8a7a5a', '#4a3e28', '#e6dcbc', '#a06a3a'], pat: 'stripes', w: '~30 kg', p: 'acum 70 de milioane de ani', where: 'Valea Jiului / Hațeg', t: 'Descoperit oficial abia în <b>2022</b>! Numele înseamnă „șopârla din Transilvania cu cap plat”. Era un ierbivor mic, cu cioc, rudă cu Zalmoxes.' },
    struthiosaurus: { ro: 1, n: 'Struthiosaurus transylvanicus', plan: 'quad', qplan: 'ankylo', diet: 'h', L: 3, H: 0.8, Hf: 0.7, top: 1, tl: 0.38, nk: 0.07, hl: 0.32, hd: 0.5, head: 'ankylo', headShape: 'beak', armor: 'spikes', legW: 0.16, neckUp: 0, headTilt: 0.2, D: 0.5, bulk: 1.1, tailLow: -0.05, c: ['#8a7a5a', '#463a28', '#d0c098', '#b0a080'], pat: false, w: '~300 kg', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului', t: 'Un dinozaur cu <b>armură</b>, mic, cât o vacă. Avea plăci de os pe spate și țepi lungi pe umeri. Unul dintre cei mai mici dinozauri cu armură din lume.' },
    balaur: { ro: 1, n: 'Balaur bondoc', plan: 'biped', diet: 'c', L: 2, H: 0.55, top: 0.7, tl: 0.46, nk: 0.12, hl: 0.22, hd: 0.36, head: 'theropod', arm: 0.4, wings: 1, sickle: 2, bulk: 1.2, thigh: 1.15, fingers: 2, c: ['#6a5a4a', '#2e2620', '#dccab0', '#c0402a'], pat: 'bands', patStep: 0.12, w: '~15 kg', p: 'acum 70 de milioane de ani', where: 'Sebeș (Alba) și Hațeg', t: '„Balaur bondoc” înseamnă un dragon îndesat! Era un raptor cu pene, dar spre deosebire de rudele lui, avea <b>câte 2 gheare mari</b> la fiecare picior, nu doar una. Unii cercetători cred că era chiar o pasăre timpurie.' },
    elopteryx: { ro: 1, n: 'Elopteryx nopcsai', plan: 'biped', diet: 'c', L: 1, H: 0.33, top: 0.42, tl: 0.46, nk: 0.15, hl: 0.12, hd: 0.36, head: 'theropod', arm: 0.6, wings: 1, fingers: 3, eye: 0.07, c: ['#a08a6a', '#4a3e2e', '#ece0c8', '#5a4a3a'], pat: 'bands', patStep: 0.05, w: '~2 kg', p: 'acum 70–66 milioane de ani', where: 'Sânpetru, Țara Hațegului', t: 'Un teropod mic, cu pene, numit după baronul <b>Franz Nopcsa</b>, cel care a studiat dinozaurii din Hațeg acum peste 100 de ani. Din el s-au găsit doar câteva oase de picior, așa că nu știm exact cum arăta.' },
    hatzegopteryx: { ro: 1, n: 'Hatzegopteryx thambema', plan: 'ptero', kind: 'ground', diet: 'c', span: 11, H: 4.6, hl: 2.8, L: 11, top: 5, c: ['#b8a890', '#5a4a3a', '#f0e8d8', '#9a5a3a'], w: '~250 kg', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului', t: 'O reptilă zburătoare <b>uriașă</b>: aripile întinse aveau 10–12 metri, cât un autobuz! Stătea înaltă cât o girafă, iar capul avea aproape 3 metri. Era <b>prădătorul de top</b> al Insulei Hațeg și mânca dinozauri mici.' },
    albadraco: { ro: 1, n: 'Albadraco tharmisensis', plan: 'ptero', kind: 'ground', diet: 'c', span: 5, H: 2.1, hl: 1.1, L: 5, top: 2.4, c: ['#c0b098', '#5a4a3a', '#f4ecdc', '#6a7a9a'], w: '~50 kg', p: 'acum 70–66 milioane de ani', where: 'Țara Hațegului', t: '„Dragonul alb din Tărtăria”, o altă reptilă zburătoare din familia lui Hatzegopteryx, mai mică, cu aripi de vreo 5 metri.' },
    iguanodon_ro: { ro: 1, n: 'Iguanodontul de la Cornet', plan: 'biped', diet: 'h', L: 6, H: 1.7, top: 2.4, tl: 0.42, nk: 0.14, hl: 0.65, hd: 0.42, head: 'beak', arm: 0.8, fingers: 3, armW: 1.2, lean: 0.12, c: ['#7a8a6a', '#3e4a34', '#dcdcc0', '#5a6a4a'], pat: 'stripes', w: '~1 tonă', p: 'acum ~140 de milioane de ani', where: 'Cornet (Bihor)', t: 'În mina de bauxită de la <b>Cornet</b>, în Bihor, s-au găsit mii de oase de dinozauri ierbivori din familia lui <b>Iguanodon</b>, mult mai vechi decât cei din Hațeg. Aveau un „spin” în loc de degetul mare.' }
  };

  /* desenele în stilul vechi (Creatures), care arată mai bine: ID → [funcție, opțiuni] */
  const CRE = {trex: ['trex', { v: 'trex' }], allosaurus: ['trex', { v: 'allo' }], carnotaurus: ['theropod', { v: 'carno' }], spinosaurus: ['theropod', { v: 'spino' }], dilophosaurus: ['theropod', { v: 'dilo' }], velociraptor: ['theropod', { v: 'raptor' }], bambiraptor: ['theropod', { v: 'bambi' }], oviraptor: ['theropod', { v: 'ovi' }], brachiosaurus: ['sauropod', {}], stegosaurus: ['stego', {}], triceratops: ['trike', {}], ankylosaurus: ['ankylo', { v: 'club' }], pteranodon: ['ptero', {}], plesiosaurus: ['plesio', {}], megalodon: ['shark', {}], magyarosaurus: ['sauropod', { color: '#a08a6a' }], paludititan: ['sauropod', { color: '#8a8a74' }], telmatosaurus: ['theropod', { v: 'telmato' }], zalmoxes: ['theropod', { v: 'zalmox' }], transylvanosaurus: ['theropod', { v: 'transyl' }], struthiosaurus: ['ankylo', { v: 'spikes' }], balaur: ['theropod', { v: 'balaur' }], elopteryx: ['theropod', { v: 'elop' }], iguanodon_ro: ['theropod', { v: 'iguano' }] };
  for (const k in CRE) if (S[k]) S[k].cre = CRE[k];
  /* valori implicite */
  for (const k in S) { const s = S[k]; s.id = k; if (s.plan === 'quad' && !s.qplan) s.qplan = 'sauro'; if (s.H && !s.top) s.top = s.H * 1.2; }

  /* lungimea desenului ilustrat (pterozaurii: după anvergură) */
  const artL = (s) => s.artL || (s.plan === 'ptero' ? (s.kind === 'fly' ? s.span * 0.55 : s.span * 0.6) : s.L);
  window.Dino = {
    SPECIES: S,
    draw: function (ctx, id, x, gy, ppm, t, o) {
      const s = S[id]; if (!s) return; o = Object.assign({ face: 1, walk: 0.5 }, o || {});
      if (window.DinoArt && window.DinoArt.has(id)) { window.DinoArt.draw(ctx, id, x, gy - (s.kind === 'fly' ? s.flyH * ppm : 0), ppm, t, o, artL(s)); return; }
      ctx.save(); ctx.translate(x, gy); ctx.scale(ppm * o.face, ppm); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
      const lw = 1.3 / ppm; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (s.cre && window.CreatureH) { ctx.restore(); const hpx = s.top * ppm, yy = gy - (s.kind === 'fly' ? s.flyH * ppm : 0); window.CreatureH(s.cre[0], ctx, x, yy, hpx, t, Object.assign({ face: o.face, speed: s.plan === 'marine' ? 1 : 0.35 + o.walk }, s.cre[1])); return; }
      if (s.plan === 'biped') biped(ctx, s, t, o, lw); else if (s.plan === 'quad') { s.plan2 = s.qplan; quad(ctx, Object.assign({}, s, { plan: s.qplan }), t, o, lw); } else if (s.plan === 'marine') marine(ctx, s, t, o, lw); else ptero(ctx, s, t, o, lw);
      ctx.restore();
    },
    /* lungimea în metri de la coadă (stânga) la bot (dreapta), față de punctul de desen */
    extent: function (id) { const s = S[id]; if (window.DinoArt && window.DinoArt.has(id)) { const L = artL(s); return [-L / 2, L / 2]; } if (s.cre && window.CreatureW) { const w = window.CreatureW(s.cre[0], 100, s.cre[1]) / 100 * s.top; return [-w / 2, w / 2]; } if (s.plan === 'marine') return [-s.L / 2, s.L / 2]; if (s.plan === 'ptero') return s.kind === 'fly' ? [-s.span * 0.25, s.span * 0.25] : [-0.2 * s.H, 0.6 * s.H + s.hl * 0.9]; return [-s.tl * s.L, s.L * (1 - s.tl)]; }
  };
})();
