/* Modul: Drumul spre Lună — o misiune pas cu pas */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, sh = A.shade;
  const rng = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* metal alb / negru cu lumină din stânga, pentru corpuri cilindrice de lățime ±w */
  const bodyG = (ctx, w, c) => { const g = ctx.createLinearGradient(-w, 0, w, 0), k = c || '#eef0f4'; g.addColorStop(0, sh(k, -0.3)); g.addColorStop(0.28, sh(k, 0.5)); g.addColorStop(0.6, sh(k, -0.04)); g.addColorStop(1, sh(k, -0.46)); return g; };
  const darkG = (ctx, w) => { const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#14171e'); g.addColorStop(0.28, '#525a6c'); g.addColorStop(0.6, '#252a34'); g.addColorStop(1, '#0c0e13'); return g; };
  function puff(ctx, x, y, r, col, a) { if (a <= 0.004 || r <= 0.5) return; const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0, x, y, r); g.addColorStop(0, A.rgba(sh(col, 0.25), a)); g.addColorStop(0.55, A.rgba(col, a * 0.7)); g.addColorStop(1, A.rgba(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  /* fum natural: pufuri moi care se umflă, încetinesc și se sprijină pe sol */
  function smokeSystem(max) {
    const L = [];
    return {
      emit: function (p) { if (L.length >= max) L.shift(); p.age = 0; L.push(p); },
      shift: function (dy) { for (const p of L) { p.y += dy; if (p.floor !== undefined) p.floor += dy; } },
      update: function (dt) { for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.age += dt; if (p.age >= p.life) { L.splice(i, 1); continue; } const d = Math.exp(-(p.drag || 1) * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.size += p.grow * dt; if (p.floor !== undefined && p.y > p.floor - p.size * 0.35) { p.y = p.floor - p.size * 0.35; p.vx += (p.vx >= 0 ? 1 : -1) * Math.abs(p.vy) * 0.5; p.vy = -Math.abs(p.vy) * 0.08; } } },
      draw: function (ctx) { for (const p of L) { const k = p.age / p.life; puff(ctx, p.x, p.y, p.size, p.color, (p.a || 0.6) * (1 - k) * Math.min(1, k * 8)); } },
      clear: function () { L.length = 0; }
    };
  }
  /* flacără de motor: în jos din (0,y), lățime w, lungime len */
  function flame(ctx, y, w, len, t, vac) {
    if (len <= 1) return;
    const shape = (ww, ll, ph) => { ctx.beginPath(); ctx.moveTo(-ww, y); const n = 7; for (let i = 1; i <= n; i++) { const u = i / n; ctx.lineTo(-ww * (1 + 0.5 * Math.sin(u * 2.6)) * (1 - Math.pow(u, 1.7)) + A.noise1(t * 13 + u * 4 + ph) * ww * 0.16 * u, y + ll * u); } for (let i = n - 1; i >= 0; i--) { const u = i / n; ctx.lineTo(ww * (1 + 0.5 * Math.sin(u * 2.6)) * (1 - Math.pow(u, 1.7)) + A.noise1(t * 13 + u * 4 + ph + 9) * ww * 0.16 * u, y + ll * u); } ctx.closePath(); };
    const ll = len * (1 + 0.07 * A.noise1(t * 17));
    let g = ctx.createLinearGradient(0, y, 0, y + ll);
    if (vac) { g.addColorStop(0, 'rgba(235,244,255,0.85)'); g.addColorStop(0.4, 'rgba(170,205,255,0.4)'); g.addColorStop(1, 'rgba(140,180,255,0)'); }
    else { g.addColorStop(0, 'rgba(255,236,170,0.95)'); g.addColorStop(0.3, 'rgba(255,186,70,0.9)'); g.addColorStop(0.7, 'rgba(244,110,40,0.55)'); g.addColorStop(1, 'rgba(220,70,30,0)'); }
    shape(w, ll, 0); ctx.fillStyle = g; ctx.fill();
    g = ctx.createLinearGradient(0, y, 0, y + ll * 0.6); g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(0.5, vac ? 'rgba(220,235,255,0.45)' : 'rgba(255,244,190,0.7)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    shape(w * 0.5, ll * 0.6, 4); ctx.fillStyle = g; ctx.fill();
  }

  /* ---------- racheta cu 3 trepte (înălțime h, vârful sus). stages = câte trepte mai are (3, 2, 1, 0 = doar capsula) ---------- */
  const SEGS = A.REAL ? [[0.436, 1.0], [0.234, 0.92], [0.15, 0.8]] : [[0.42, 1.0], [0.28, 0.92], [0.16, 0.8]], VF = A.REAL ? 0.18 : 0.14, S23 = SEGS[1][0] + SEGS[2][0];       // [înălțime, lățime relativă]
  function bells(ctx, i, w, h, yb) {
    if (i === 0 && A.obImg('saturn5')) return;
    const n = i === 0 ? 3 : 1, bw = w * (i === 0 ? 0.3 : 0.42), bh = h * 0.03;
    for (let k = 0; k < n; k++) { const bx = (k - (n - 1) / 2) * w * 0.62; ctx.beginPath(); ctx.moveTo(bx - bw * 0.5, yb - bh * 0.2); ctx.quadraticCurveTo(bx - bw * 0.7, yb + bh * 0.5, bx - bw, yb + bh); ctx.lineTo(bx + bw, yb + bh); ctx.quadraticCurveTo(bx + bw * 0.7, yb + bh * 0.5, bx + bw * 0.5, yb - bh * 0.2); ctx.closePath(); const g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0); g.addColorStop(0, '#2a2e38'); g.addColorStop(0.35, '#7c8494'); g.addColorStop(1, '#1a1d24'); ctx.fillStyle = g; ctx.fill(); }
  }
  /* Saturn V, randată: fiecare treaptă e o fâșie din aceeași imagine */
  const SV = [[0.564, 1], [0.33, 0.564], [0.18, 0.33], [0, 0.18]];   // [sus, jos] pentru treapta 1, 2, 3 și vârf
  function bucata(ctx, i, yt, yb, h) { const q = A.obImg('saturn5'); if (!q) return false; const s = SV[i], sy = s[0] * q.height, sH = (s[1] - s[0]) * q.height, W = h * q.width / q.height; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q, 0, sy, q.width, sH, -W / 2, yt, W, yb - yt + 0.6); return true; }
  function stageBody(ctx, i, w, h, yb, lw) {
    if (bucata(ctx, i, yb - SEGS[i][0] * h, yb, h)) return yb - SEGS[i][0] * h;
    const sH = SEGS[i][0] * h, sw = w * SEGS[i][1], yt = yb - sH, topW = i < 2 ? w * SEGS[i + 1][1] : w * 0.7, tp = sH * (i === 2 ? 0.24 : 0.1);
    if (i === 0) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * sw, yb - sH * 0.3); ctx.quadraticCurveTo(s * sw * 1.25, yb - sH * 0.16, s * sw * 1.7, yb); ctx.lineTo(s * sw, yb); ctx.closePath(); ctx.fillStyle = s < 0 ? '#cfd5de' : '#8e96a6'; ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = lw; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-sw, yb); ctx.lineTo(-sw, yt + tp); ctx.lineTo(-topW, yt); ctx.lineTo(topW, yt); ctx.lineTo(sw, yt + tp); ctx.lineTo(sw, yb); ctx.closePath();
    ctx.fillStyle = bodyG(ctx, sw); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = darkG(ctx, sw);
    ctx.fillRect(-sw, yt, sw * 2, tp); ctx.fillRect(-sw, yb - sH * 0.2, sw * 2, sH * 0.07);
    if (i === 0) { ctx.fillRect(-sw, yb - sH * 0.74, sw * 0.5, sH * 0.26); ctx.fillRect(0, yb - sH * 0.74, sw * 0.5, sH * 0.26); ctx.fillRect(-sw * 0.5, yb - sH * 0.13, sw * 0.5, sH * 0.13); ctx.fillRect(sw * 0.5, yb - sH * 0.13, sw * 0.5, sH * 0.13); }
    if (i === 1) ctx.fillRect(-sw, yb - sH * 0.62, sw * 2, sH * 0.035);
    ctx.strokeStyle = 'rgba(70,80,100,0.3)'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); for (const f of [0.34, 0.48, 0.8]) { ctx.moveTo(-sw, yb - sH * f); ctx.lineTo(sw, yb - sH * f); } ctx.stroke();
    if (i === 0) { ctx.fillStyle = '#d0453a'; ctx.fillRect(-sw * 0.16, yb - sH * 0.45, sw * 0.32, sH * 0.08); }
    ctx.restore();
    ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    return yt;
  }
  function capsuleTop(ctx, w, h, yy, tower, lw) {
    if (bucata(ctx, 3, yy - h * VF, yy, h)) return;
    const cw = w * 0.7, ch = h * 0.14, ys = yy - ch * 0.42, yt = yy - ch * 0.95;
    ctx.beginPath(); ctx.rect(-cw, ys, cw * 2, ch * 0.42); ctx.fillStyle = bodyG(ctx, cw, '#c9d0da'); ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,70,90,0.4)'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(k * cw * 0.36, ys); ctx.lineTo(k * cw * 0.36, yy); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-cw, ys); ctx.lineTo(-cw * 0.26, yt + ch * 0.04); ctx.quadraticCurveTo(0, yt - ch * 0.06, cw * 0.26, yt + ch * 0.04); ctx.lineTo(cw, ys); ctx.closePath(); ctx.fillStyle = bodyG(ctx, cw, '#e8553c'); ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = lw; ctx.stroke();
    if (cw > 9) { const q = cw * 0.5, qy = ys - q * 0.72; ctx.beginPath(); ctx.arc(0, qy, q, 0, TAU); ctx.fillStyle = '#9ad6e6'; ctx.fill(); ctx.save(); ctx.clip(); window.People.head(ctx, 0, qy + q * 0.18, q * 0.68, performance.now() / 1000, { age: 'adult', mouth: 'smile', seed: 2 }); ctx.restore(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = lw * 1.3; ctx.stroke(); }
    if (tower) {
      const ty = yt - h * 0.035; ctx.strokeStyle = '#7a8494'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-cw * 0.24, yt + ch * 0.02); ctx.lineTo(0, ty); ctx.lineTo(cw * 0.24, yt + ch * 0.02); ctx.moveTo(-cw * 0.12, yt - h * 0.016); ctx.lineTo(cw * 0.12, yt - h * 0.016); ctx.stroke();
      const rw = Math.max(1, w * 0.13); ctx.beginPath(); ctx.moveTo(-rw, ty + h * 0.004); ctx.lineTo(-rw, ty - h * 0.036); ctx.lineTo(0, ty - h * 0.05); ctx.lineTo(rw, ty - h * 0.036); ctx.lineTo(rw, ty + h * 0.004); ctx.closePath(); ctx.fillStyle = bodyG(ctx, rw, '#f0f0f2'); ctx.fill(); ctx.fillStyle = '#d0453a'; ctx.fillRect(-rw, ty - h * 0.036, rw * 2, h * 0.006);
    }
  }
  function rocket(ctx, x, y, h, stages, fl, t, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    const w = h * 0.1, lw = Math.max(0.7, h * 0.0035), parts = [];
    for (let i = 3 - stages; i < 3; i++) parts.push(i);
    let total = VF; parts.forEach((i) => { total += SEGS[i][0]; });
    let yy = total * h / 2;                                                    // centrat; yy = baza treptelor rămase
    const bottom = yy;
    if (fl > 0) flame(ctx, bottom + h * 0.02, w * (A.REAL ? 0.55 : stages === 3 ? 0.9 : 0.55), h * 0.3 * fl, t, stages < 3);
    if (parts.length) bells(ctx, parts[0], w, h, bottom);
    for (const i of parts) yy = stageBody(ctx, i, w, h, yy, lw);
    capsuleTop(ctx, w, h, yy, stages > 0, lw);
    ctx.restore();
  }
  /* o treaptă goală care cade */
  function spentStage(ctx, x, y, h, i, rot, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a; const sH = SEGS[i][0] * h;
    bells(ctx, i, h * 0.1, h, sH / 2); stageBody(ctx, i, h * 0.1, h, sH / 2, Math.max(0.7, h * 0.0035));
    ctx.fillStyle = '#1a1d24'; ctx.beginPath(); ctx.ellipse(0, -sH / 2, h * 0.1 * (i < 2 ? SEGS[i + 1][1] : 0.7), h * 0.012, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* nava Apollo (modulul de comandă + de serviciu), vârful în sus; L = lungimea */
  function csm(ctx, x, y, L, fl, t, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(L / 100, L / 100); ctx.lineJoin = 'round'; const ik = '#2a1c3a', O = { line: ik, lw: 1.5 };
    if (A.obImg('apollo')) { if (fl > 0) flame(ctx, 56, 10, 80 * fl, t, true); A.ob(ctx, 'apollo', 0, 0, 118, 0, { ay: 0.5, rot: -Math.PI / 2 }); ctx.restore(); return; }
    if (fl > 0) flame(ctx, 50, 12, 80 * fl, t, true);
    A.cut(ctx, [[-8, 30], [8, 30], [17, 51], [-17, 51]], '#6b5a86', Object.assign({ t: 0 }, O));
    /* panouri mici și antenă */
    for (const s of [-1, 1]) { A.cut(ctx, [[s * 24, -2], [s * 46, -6], [s * 46, 16], [s * 24, 12]], '#2f6fd6', Object.assign({ t: 0 }, O)); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(s * 35, -4); ctx.lineTo(s * 35, 14); ctx.moveTo(s * 24, 5); ctx.lineTo(s * 46, 5); ctx.stroke(); }
    const B = (q) => { q.moveTo(-24, -22); q.lineTo(24, -22); q.lineTo(24, 24); q.quadraticCurveTo(24, 33, 14, 33); q.lineTo(-14, 33); q.quadraticCurveTo(-24, 33, -24, 24); q.closePath(); };
    A.cut(ctx, B, '#f3f0ea', Object.assign({ box: [-20, 0, 30, 0], dark: 0.5 }, O)); ctx.fillStyle = '#e8553c'; ctx.fillRect(-23, 17, 46, 6); ctx.fillStyle = '#f2b632'; ctx.fillRect(-23, 25, 46, 3);
    A.cut(ctx, (q) => { q.moveTo(-24, -22); q.quadraticCurveTo(-18, -44, -6, -50); q.quadraticCurveTo(0, -53, 6, -50); q.quadraticCurveTo(18, -44, 24, -22); q.closePath(); }, '#e8553c', Object.assign({ box: [-20, 0, 30, 0] }, O));
    /* hubloul: astronautul stă mereu cu capul în sus */
    ctx.beginPath(); ctx.arc(0, -4, 18, 0, TAU); ctx.fillStyle = '#f2b632'; ctx.fill(); ctx.strokeStyle = ik; ctx.lineWidth = 1.4; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -4, 14, 0, TAU); ctx.fillStyle = '#9ad6e6'; ctx.fill(); ctx.stroke();
    if (L > 30) { ctx.save(); ctx.clip(); ctx.translate(0, -4); ctx.rotate(-(rot || 0)); window.People.head(ctx, 0, 3, 9.5, t || 0, { age: 'adult', mouth: 'smile', seed: 2 }); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-6, -8, 5, 2.4, -0.7, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  /* modulul lunar: picioarele ating solul în (x,y); s = mărimea (≈ înălțimea) */
  function lander(ctx, x, y, s, fl, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
    if (fl > 0) flame(ctx, -13, 9, 24 + 30 * fl, t, true);
    if (A.ob(ctx, 'modul_lunar', 0, 3, 0, 112)) { ctx.restore(); return; }
    const strut = (pts, w, c) => { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = sh(c, -0.5); ctx.lineWidth = w + 1.6; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
    const pad = (px) => { ctx.beginPath(); ctx.ellipse(px, -1.5, 10, 3.2, 0, 0, TAU); const g = ctx.createLinearGradient(px - 10, 0, px + 10, 0); g.addColorStop(0, '#e8cf7a'); g.addColorStop(1, '#8f7226'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 1; ctx.stroke(); };
    /* picioarele din spate, apoi motorul */
    for (const d of [-1, 1]) { strut([[d * 30, -52], [d * 56, -4]], 3.2, '#b08a2a'); strut([[d * 34, -32], [d * 47, -20]], 2.2, '#b08a2a'); pad(d * 57); }
    ctx.beginPath(); ctx.moveTo(-6, -30); ctx.quadraticCurveTo(-8, -20, -12, -13); ctx.lineTo(12, -13); ctx.quadraticCurveTo(8, -20, 6, -30); ctx.closePath(); const eg = ctx.createLinearGradient(-12, 0, 12, 0); eg.addColorStop(0, '#30343e'); eg.addColorStop(0.35, '#8a92a2'); eg.addColorStop(1, '#1c1f26'); ctx.fillStyle = eg; ctx.fill();
    /* treapta de coborâre: folie aurie șifonată */
    const D = [[-34, -58], [34, -58], [41, -47], [41, -34], [31, -28], [-31, -28], [-41, -34], [-41, -47]];
    ctx.beginPath(); D.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); const dg = ctx.createLinearGradient(-41, -58, 41, -28); dg.addColorStop(0, '#f8e08a'); dg.addColorStop(0.45, '#d9b24a'); dg.addColorStop(1, '#8f6f1e'); ctx.fillStyle = dg; ctx.fill();
    ctx.save(); ctx.clip(); const r = rng(11);
    for (let i = 0; i < 16; i++) { const px = -41 + r() * 82, py = -58 + r() * 30; ctx.fillStyle = r() < 0.5 ? 'rgba(255,246,200,0.3)' : 'rgba(110,80,10,0.22)'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 6 + r() * 12, py + (r() - 0.5) * 10); ctx.lineTo(px + (r() - 0.5) * 10, py + 6 + r() * 8); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = '#23262e'; ctx.fillRect(-10, -56, 20, 26); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-10, -56, 6, 26);
    ctx.restore(); ctx.beginPath(); D.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round'; ctx.stroke();
    /* treapta de urcare: cabina cu fațete, geam, trapă, antene */
    const C = [[-25, -58], [-31, -72], [-22, -92], [-6, -98], [14, -97], [27, -86], [31, -68], [25, -58]];
    ctx.beginPath(); C.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); const cg = ctx.createLinearGradient(-31, -98, 31, -58); cg.addColorStop(0, '#f2f4f7'); cg.addColorStop(0.5, '#c2c8d2'); cg.addColorStop(1, '#7c8494'); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = 'rgba(70,80,96,0.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-22, -92); ctx.lineTo(-12, -72); ctx.lineTo(-25, -58); ctx.moveTo(-12, -72); ctx.lineTo(14, -72); ctx.lineTo(27, -86); ctx.moveTo(14, -72); ctx.lineTo(25, -58); ctx.moveTo(-6, -98); ctx.lineTo(-12, -72); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -84, 11.5, 0, TAU); ctx.fillStyle = '#9ad6e6'; ctx.fill(); ctx.save(); ctx.clip(); window.People.head(ctx, 0, -81.5, 7.6, t || 0, { age: 'adult', mouth: 'smile', seed: 4, hair: '#8a4a22' }); ctx.restore(); ctx.strokeStyle = '#2a1c3a'; ctx.lineWidth = 1.6; ctx.stroke();
    A.roundRectPath(ctx, -5, -70, 12, 11, 1.5); ctx.fillStyle = '#9aa2b0'; ctx.fill(); ctx.strokeStyle = '#2a1c3a'; ctx.stroke();
    for (const [qx, qy] of [[-32, -76], [32, -74]]) { ctx.strokeStyle = '#3a4252'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(qx - 4, qy); ctx.lineTo(qx + 4, qy); ctx.moveTo(qx, qy - 4); ctx.lineTo(qx, qy + 4); ctx.stroke(); }
    ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(16, -96); ctx.lineTo(22, -108); ctx.moveTo(-12, -96); ctx.lineTo(-14, -106); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(24, -111, 8, 3.2, -0.5, 0, TAU); ctx.fillStyle = '#e8ebf0'; ctx.fill(); ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#8a93a2'; ctx.beginPath(); ctx.arc(-14, -108, 2.6, 0, TAU); ctx.fill();
    /* piciorul din față, cu scara */
    strut([[0, -48], [0, -4]], 3.4, '#c9a23a'); pad(0);
    ctx.strokeStyle = '#d8dce4'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-4, -58); ctx.lineTo(-4, -8); ctx.moveTo(4, -58); ctx.lineTo(4, -8); for (let i = 0; i < 7; i++) { ctx.moveTo(-4, -54 + i * 7); ctx.lineTo(4, -54 + i * 7); } ctx.stroke();
    ctx.restore();
  }
  /* astronaut în costum alb (om din People + cască, rucsac, mănuși); (x,y) = tălpile, s ≈ 3/4 din înălțime */
  function astronaut(ctx, x, y, s, t, walk, o) {
    o = o || {}; const h = s * 1.34, f = o.flip ? -1 : 1, P = window.People;
    /* rucsacul cu aer (în spate) */
    ctx.save(); ctx.translate(x - f * h * 0.105, y - h * 0.63); A.roundRectPath(ctx, -h * 0.085, -h * 0.17, h * 0.17, h * 0.34, h * 0.035); const bg = ctx.createLinearGradient(-h * 0.085, 0, h * 0.085, 0); bg.addColorStop(0, '#f4f5f7'); bg.addColorStop(1, '#b4bac6'); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#7c8494'; ctx.lineWidth = Math.max(1, h * 0.008); ctx.stroke(); ctx.restore();
    const p = P.draw(ctx, x, y, h, t, Object.assign({ age: 'adult', pose: walk ? 'walk' : 'stand', turn: walk ? 0.75 : 0.25, flip: !!o.flip, seed: o.seed || 1, shirt: '#f1f3f6', pants: '#e9ecf0', shoes: '#c2c8d2', sleeve: 'long', hairStyle: 'short', hair: o.hair || '#4a3524', mouth: 'smile', phase: walk ? t * 4.8 : undefined }, o.pose || {}));
    const lw = Math.max(1, h * 0.008);
    /* mănuși, cizme, unitatea de control de pe piept */
    for (const m of [p.handL, p.handR]) A.sphere(ctx, m.x, m.y, h * 0.03, '#aeb5c2', { rim: false, gloss: false });
    for (const m of [p.footL, p.footR]) { ctx.beginPath(); ctx.ellipse(m.x + f * h * 0.012, m.y - h * 0.012, h * 0.05, h * 0.026, 0, 0, TAU); ctx.fillStyle = '#b7bdc9'; ctx.fill(); ctx.strokeStyle = '#7c8494'; ctx.lineWidth = lw; ctx.stroke(); }
    A.roundRectPath(ctx, p.chest.x - h * 0.04 + f * h * 0.02, p.chest.y - h * 0.005, h * 0.08, h * 0.06, h * 0.012); ctx.fillStyle = '#d5dae2'; ctx.fill(); ctx.strokeStyle = '#7c8494'; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#d0453a'; ctx.fillRect(p.chest.x - h * 0.025 + f * h * 0.02, p.chest.y + h * 0.008, h * 0.018, h * 0.014); ctx.fillStyle = '#3f76c8'; ctx.fillRect(p.chest.x + h * 0.005 + f * h * 0.02, p.chest.y + h * 0.008, h * 0.018, h * 0.014);
    /* casca: sferă de sticlă cu guler */
    const hr = p.head.r * 1.42, hx = p.head.x, hy = p.head.y - p.head.r * 0.06;
    ctx.beginPath(); ctx.ellipse(hx, hy + hr * 0.86, hr * 0.74, hr * 0.2, 0, 0, TAU); ctx.fillStyle = '#e4e7ec'; ctx.fill(); ctx.strokeStyle = '#7c8494'; ctx.lineWidth = lw; ctx.stroke();
    const gg = ctx.createRadialGradient(hx - hr * 0.35, hy - hr * 0.4, hr * 0.1, hx, hy, hr); gg.addColorStop(0, 'rgba(255,255,255,0.3)'); gg.addColorStop(0.6, 'rgba(190,215,240,0.1)'); gg.addColorStop(1, 'rgba(150,185,225,0.42)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e9ecf1'; ctx.lineWidth = lw * 2.2; ctx.stroke(); ctx.strokeStyle = '#7c8494'; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.arc(hx, hy, hr + lw * 1.1, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = lw * 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hx, hy, hr * 0.78, Math.PI * 1.08, Math.PI * 1.38); ctx.stroke();
    return p;
  }
  window.Astronaut = astronaut;

  /* ---------- Luna, ca glob (textură pre-randată: mări întunecate, cratere, raze) ---------- */
  const moonTex = () => (A.obImg && A.obImg('luna')) || A.cached('mt-moon', 512, 512, (c) => {
    const R = 256, r = rng(23); c.beginPath(); c.arc(R, R, R - 1, 0, TAU); c.clip();
    c.fillStyle = '#cdc9bf'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,252,240,0.07)' : 'rgba(110,104,96,0.07)'; c.beginPath(); c.ellipse(r() * 512, r() * 512, 20 + r() * 60, 14 + r() * 40, r() * 3, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(112,110,112,0.6)'; for (const [mx, my, mr, sy, sd] of [[170, 150, 70, 0.9, 1], [255, 120, 52, 0.8, 2], [300, 200, 60, 1.1, 3], [200, 250, 46, 0.8, 4], [130, 235, 38, 1.3, 5], [330, 300, 34, 0.9, 6], [240, 330, 30, 0.7, 7]]) { A.blob(c, mx, my, mr, 0, { seed: sd, amp: 0.3, sy: sy, points: 11 }); c.fill(); }
    for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 240, x = R + Math.cos(a) * d, y = R + Math.sin(a) * d, s = 2.5 + Math.pow(r(), 3) * 20; c.fillStyle = 'rgba(70,66,62,0.3)'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,36,32,0.42)'; c.lineWidth = Math.max(1, s * 0.2); c.beginPath(); c.arc(x, y, s, Math.PI * 0.95, Math.PI * 1.75); c.stroke(); c.strokeStyle = 'rgba(255,252,242,0.6)'; c.beginPath(); c.arc(x, y, s, -0.1, Math.PI * 0.7); c.stroke(); }
    for (const [tx, ty, ts] of [[230, 430, 12], [390, 180, 9]]) { c.strokeStyle = 'rgba(255,252,242,0.2)'; c.lineWidth = 2.5; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + r(), l = 60 + r() * 120; c.beginPath(); c.moveTo(tx + Math.cos(a) * ts, ty + Math.sin(a) * ts); c.lineTo(tx + Math.cos(a) * l, ty + Math.sin(a) * l); c.stroke(); } c.fillStyle = 'rgba(255,252,242,0.75)'; c.beginPath(); c.arc(tx, ty, ts, 0, TAU); c.fill(); c.fillStyle = 'rgba(90,86,80,0.5)'; c.beginPath(); c.arc(tx, ty, ts * 0.55, 0, TAU); c.fill(); }
  });
  function moonGlobe(ctx, x, y, r, lx, ly) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.drawImage(moonTex(), x - r, y - r, r * 2, r * 2);
    const g = ctx.createLinearGradient(x + lx * r, y + ly * r, x - lx * r, y - ly * r); g.addColorStop(0, 'rgba(6,8,20,0)'); g.addColorStop(0.42, 'rgba(6,8,20,0.05)'); g.addColorStop(0.72, 'rgba(6,8,20,0.7)'); g.addColorStop(1, 'rgba(6,8,20,0.9)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const rim = ctx.createRadialGradient(x, y, r * 0.7, x, y, r); rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,0.28)'); ctx.fillStyle = rim; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  /* solul Lunii cu adâncime: orizont curbat, dealuri, cratere, pietre (pre-randat; lumina vine din stânga) */
  function moonSurface(ctx, W, y, H, U) {
    const q = A.obImg && A.obImg('luna_sol'); if (q) { const gy = y + U * 0.1, h = Math.max(W * q.height / q.width, (H - gy) / 0.55, U * 0.9), w = h * q.width / q.height; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q, (W - w) / 2, gy - h * 0.45, w, h); return; }
    const hh = Math.max(40, Math.ceil(H - y + U * 0.2)), top = U * 0.2;
    const tex = A.cached('mt-surf-' + Math.round(U), W * 2, hh * 2, (c) => {
      c.scale(2, 2); const r = rng(77), hz = (x) => top + Math.pow((x - W / 2) / W, 2) * U * 0.16;
      /* dealuri îndepărtate (marginea unui crater mare) */
      const ridge = (amp, off, c0, c1) => { c.beginPath(); c.moveTo(0, hh); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, hz(x) - amp * (0.4 + 0.6 * Math.abs(A.noise1(x * 0.006 + off))) * (0.6 + 0.4 * Math.sin(x * 0.004 + off))); c.lineTo(W + 12, hh); c.closePath(); const g = c.createLinearGradient(0, top - amp, 0, top + 10); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fill(); };
      ridge(U * 0.13, 3, '#b9b6ae', '#8f8c86'); ridge(U * 0.06, 8, '#cfccc4', '#a9a69e');
      c.beginPath(); c.moveTo(0, hh); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, hz(x)); c.lineTo(W + 12, hh); c.closePath(); const g = c.createLinearGradient(0, top, 0, hh); g.addColorStop(0, '#d2cfc7'); g.addColorStop(0.25, '#b3b0a9'); g.addColorStop(1, '#75736f'); c.fillStyle = g; c.fill();
      /* pete de regolit */
      for (let i = 0; i < 90; i++) { const yy = top + 8 + Math.pow(r(), 1.4) * (hh - top), s = 0.3 + (yy - top) / (hh - top); c.fillStyle = r() < 0.5 ? 'rgba(255,253,244,0.07)' : 'rgba(60,58,54,0.08)'; c.beginPath(); c.ellipse(r() * W, yy, (30 + r() * 80) * s, (4 + r() * 8) * s, 0, 0, TAU); c.fill(); }
      /* cratere: perete umbrit spre lumină, perete luminat vizavi, buză deschisă */
      for (let i = 0; i < 22; i++) { const yy = top + 12 + Math.pow(r(), 1.3) * (hh - top - 20), s = 0.25 + (yy - top) / (hh - top), rx = (14 + r() * 46) * s, ry = rx * 0.26, x = r() * W;
        c.fillStyle = 'rgba(236,233,224,0.55)'; c.beginPath(); c.ellipse(x, yy + ry * 0.18, rx * 1.12, ry * 1.2, 0, 0, TAU); c.fill();
        const cg = c.createLinearGradient(x - rx, 0, x + rx, 0); cg.addColorStop(0, '#4f4d4a'); cg.addColorStop(0.55, '#817f7a'); cg.addColorStop(1, '#b5b2ab'); c.fillStyle = cg; c.beginPath(); c.ellipse(x, yy, rx, ry, 0, 0, TAU); c.fill();
        c.fillStyle = 'rgba(40,38,36,0.35)'; c.beginPath(); c.ellipse(x - rx * 0.15, yy - ry * 0.12, rx * 0.82, ry * 0.7, 0, 0, TAU); c.fill(); }
      /* pietre cu umbre lungi */
      for (let i = 0; i < 34; i++) { const yy = top + 10 + Math.pow(r(), 1.2) * (hh - top - 14), s = (0.25 + (yy - top) / (hh - top)) * (2 + r() * 6), x = r() * W; c.fillStyle = 'rgba(30,28,26,0.42)'; c.beginPath(); c.ellipse(x + s * 1.6, yy + s * 0.1, s * 2, s * 0.36, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - s, yy + s * 0.3); c.lineTo(x - s * 0.7, yy - s * 0.5); c.lineTo(x + s * 0.1, yy - s * 0.8); c.lineTo(x + s, yy - s * 0.1); c.lineTo(x + s * 0.9, yy + s * 0.35); c.closePath(); const sg = c.createLinearGradient(x - s, 0, x + s, 0); sg.addColorStop(0, '#e2dfd6'); sg.addColorStop(1, '#5e5c58'); c.fillStyle = sg; c.fill(); }
    });
    ctx.drawImage(tex, 0, y - top, W, hh);
  }
  /* steagul (pe Lună nu bate vântul: stă întins pe o tijă) */
  function flag(ctx, fx, gy, U) {
    const fw = U * 0.25, fh = U * 0.15, ty = gy - U * 0.5;
    ctx.fillStyle = 'rgba(30,28,26,0.35)'; ctx.beginPath(); ctx.ellipse(fx + U * 0.1, gy + 2, U * 0.11, 2.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8e96a4'; ctx.lineWidth = Math.max(2, U * 0.014); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(fx, gy); ctx.lineTo(fx, ty - 2); ctx.stroke(); ctx.strokeStyle = '#e8ebf0'; ctx.lineWidth = Math.max(1, U * 0.005); ctx.beginPath(); ctx.moveTo(fx - 1, gy); ctx.lineTo(fx - 1, ty - 2); ctx.stroke();
    ctx.strokeStyle = '#b8bfca'; ctx.lineWidth = Math.max(1.5, U * 0.008); ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + fw, ty); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx + fw, ty); ctx.quadraticCurveTo(fx + fw * 0.97, ty + fh * 0.5, fx + fw, ty + fh); ctx.quadraticCurveTo(fx + fw * 0.75, ty + fh * 0.93, fx + fw * 0.5, ty + fh * 1.02); ctx.quadraticCurveTo(fx + fw * 0.25, ty + fh * 0.95, fx, ty + fh); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#eef0f4'; ctx.fillRect(fx, ty, fw, fh * 1.1); ctx.fillStyle = '#d04040'; for (let i = 0; i < 4; i++) ctx.fillRect(fx, ty + fh * (0.02 + i * 0.28), fw, fh * 0.13); ctx.fillStyle = '#3a6ad0'; ctx.fillRect(fx, ty, fw * 0.4, fh * 0.55);
    const sg = ctx.createLinearGradient(fx, 0, fx + fw, 0); for (let i = 0; i <= 6; i++) sg.addColorStop(i / 6, i % 2 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.1)'); ctx.fillStyle = sg; ctx.fillRect(fx, ty, fw, fh * 1.1);
    ctx.restore();
  }
  /* capsula care se întoarce (baza lată = scutul termic, în jos); heat = cât de încins e scutul */
  function capsule(ctx, x, y, cw, heat, tilt) {
    if (A.obImg && A.obImg('capsula')) { ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0); A.ob(ctx, 'capsula', 0, cw * 0.1, cw * 2.1, 0); if (heat) { ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, cw * 0.1, 0, 0, cw * 0.1, cw * 1.2); g.addColorStop(0, 'rgba(255,150,60,' + 0.75 * heat + ')'); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -cw * 0.05, cw * 1.1, cw * 0.45, 0, 0, TAU); ctx.fill(); } ctx.restore(); return; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0); const ch = cw * 1.12;
    ctx.beginPath(); ctx.moveTo(-cw, -cw * 0.12); ctx.quadraticCurveTo(0, cw * 0.3, cw, -cw * 0.12); ctx.closePath(); ctx.fillStyle = A.mix('#4a3a30', '#ffb060', heat); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-cw, -cw * 0.12); ctx.lineTo(-cw * 0.26, -ch + cw * 0.06); ctx.quadraticCurveTo(0, -ch - cw * 0.1, cw * 0.26, -ch + cw * 0.06); ctx.lineTo(cw, -cw * 0.12); ctx.quadraticCurveTo(0, cw * 0.06, -cw, -cw * 0.12); ctx.closePath();
    ctx.fillStyle = bodyG(ctx, cw, A.mix('#d9dde4', '#e0a070', heat * 0.7)); ctx.fill(); ctx.strokeStyle = A.mix('#566070', '#7a4020', heat); ctx.lineWidth = Math.max(1, cw * 0.05); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,70,90,0.35)'; ctx.lineWidth = Math.max(0.8, cw * 0.03); ctx.beginPath(); ctx.moveTo(-cw * 0.72, -cw * 0.42); ctx.quadraticCurveTo(0, -cw * 0.3, cw * 0.72, -cw * 0.42); ctx.stroke();
    A.roundRectPath(ctx, -cw * 0.34, -cw * 0.78, cw * 0.3, cw * 0.2, cw * 0.05); ctx.fillStyle = '#25304a'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-cw * 0.31, -cw * 0.75, cw * 0.1, cw * 0.05);
    A.roundRectPath(ctx, cw * 0.08, -cw * 0.7, cw * 0.26, cw * 0.36, cw * 0.05); ctx.strokeStyle = 'rgba(60,70,90,0.5)'; ctx.stroke();
    ctx.restore();
  }
  function parachute(ctx, px, py, pr, col, cx, cy, a) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(240,240,244,0.85)'; ctx.lineWidth = Math.max(0.8, pr * 0.012); ctx.beginPath(); for (let i = 0; i <= 6; i++) { ctx.moveTo(px - pr + i * pr / 3, py + pr * 0.06 * (i % 2)); ctx.lineTo(cx, cy); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-pr + px, py); ctx.bezierCurveTo(px - pr * 1.02, py - pr * 0.75, px - pr * 0.5, py - pr * 1.02, px, py - pr * 1.02); ctx.bezierCurveTo(px + pr * 0.5, py - pr * 1.02, px + pr * 1.02, py - pr * 0.75, px + pr, py);
    for (let i = 5; i >= 0; i--) ctx.quadraticCurveTo(px - pr + (i + 0.5) * pr / 3, py - pr * 0.1, px - pr + i * pr / 3, py + (i % 2 ? pr * 0.05 : 0)); ctx.closePath();
    ctx.fillStyle = '#f4f4f6'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = col; for (let i = 0; i < 6; i += 2) { const x0 = (i / 6 - 0.5) * 2, x1 = ((i + 1) / 6 - 0.5) * 2; ctx.beginPath(); ctx.moveTo(px, py - pr * 1.04); ctx.quadraticCurveTo(px + x0 * pr * 1.1, py - pr * 0.9, px + x0 * pr, py + pr * 0.1); ctx.lineTo(px + x1 * pr, py + pr * 0.1); ctx.quadraticCurveTo(px + x1 * pr * 1.1, py - pr * 0.9, px, py - pr * 1.04); ctx.fill(); }
    const g = ctx.createRadialGradient(px - pr * 0.4, py - pr * 0.8, pr * 0.1, px, py - pr * 0.3, pr * 1.2); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,0.3)'); ctx.fillStyle = g; ctx.fillRect(px - pr, py - pr * 1.1, pr * 2, pr * 1.3);
    ctx.restore(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = Math.max(1, pr * 0.02); ctx.stroke();
    ctx.restore();
  }

  const STEPS = [
    ['🚀 Pe rampă', 'Racheta stă pe rampa de lansare. E înaltă cât un bloc de <b>36 de etaje</b> și e plină cu combustibil. Sus, în <b>capsulă</b>, stau 3 astronauți. Numărătoarea inversă: 10, 9, 8…'],
    ['🔥 Decolarea', 'Motoarele pornesc cu un foc uriaș! Gazele fierbinți sunt aruncate în jos, iar racheta e împinsă în sus. Urcă tot mai repede și cerul se face tot mai închis la culoare.'],
    ['✂️ Treptele se desprind', 'Când o treaptă își termină combustibilul, se desprinde și cade, ca racheta să fie mai ușoară. Apoi pornește motorul treptei următoare.'],
    ['🌍 În jurul Pământului', 'Am ajuns în spațiu! Nava se învârte în jurul Pământului, foarte repede: un tur durează doar o oră și jumătate.'],
    ['🌙 Spre Lună', 'Motorul pornește din nou și nava pleacă spre Lună. Drumul durează <b>3 zile</b>. Pământul se vede tot mai mic în urmă.'],
    ['🔄 În jurul Lunii', 'Nava se învârte în jurul Lunii. Doi astronauți trec în <b>modulul lunar</b>, care se desprinde și coboară. Al treilea rămâne sus și îi așteaptă.'],
    ['🛬 Aselenizarea', 'Modulul lunar coboară încet, cu motorul aprins ca o frână. Praful zboară… și picioarele ating solul Lunii: am aselenizat!'],
    ['👨‍🚀 Pe Lună', 'Astronauții ies afară! Pe Lună sunt de 6 ori mai ușori, așa că merg <b>țopăind</b>. Nu e aer, așa că poartă costume speciale. Urmele pașilor rămân acolo milioane de ani, pentru că nu bate vântul. Pe cer se vede Pământul.'],
    ['🪂 Acasă', 'După 3 zile de drum înapoi, capsula intră în aer atât de repede încât se înroșește de căldură. Apoi se deschid <b>parașutele</b> și capsula cade ușor în ocean. Bun venit acasă!']
  ];
  const NAMES = STEPS.map((s) => s[0].replace(/^\S+\s/, ''));        // pe canvas: titlul pasului, fără emoji

  defineModule({
    id: 'moontrip', title: 'Drumul spre Lună', sub: 'O misiune pas cu pas, de la rampă până pe Lună și înapoi',
    start: function (api) {
      const ctx = api.ctx; let step = 0, st = 0, auto = true;
      const r = api.row('');
      const prev = api.button(r, '◀', () => go(step - 1)), next = api.button(r, 'Pasul următor ▶', () => go(step + 1));
      const ab = api.button(r, '⏯ Automat', () => { auto = !auto; ab.classList.toggle('on', auto); }); ab.classList.add('on');
      api.button(r, '⟲ De la început', () => go(0));
      const DUR = [5, 7, 6, 7, 8, 7, 7, 9, 9];
      const smoke = smokeSystem(260); let lastGy = null;
      function go(i) { step = (i + STEPS.length) % STEPS.length; st = 0; smoke.clear(); lastGy = null; api.say('<b>' + STEPS[step][0] + '.</b> ' + STEPS[step][1]); }
      const padL = () => 8;
      const space = (t) => { A.scene(ctx, api.W, api.H, 'space'); A.stars(ctx, api.W, api.H, t); };

      /* rampa de lansare: mare în depărtare, câmpie, platformă, turn cu structură și brațe */
      function site(cx, gy, RH, t, arms) {
        const W = api.W, H = api.H, py = gy + RH * 0.06, lw = Math.max(1, RH * 0.006), hz = py - RH * 0.1;
        /* oceanul și malul îndepărtat */
        const r3 = A.obImg && A.obImg('turn_l') && A.obImg('hala') && A.obImg('brat_l');
        let g = ctx.createLinearGradient(0, hz, 0, py); g.addColorStop(0, '#8fbfe0'); g.addColorStop(1, '#4f8fc4'); ctx.fillStyle = g; ctx.fillRect(0, hz, W, py - hz + 2);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, hz, W, 1.5);
        ctx.fillStyle = '#7f9c86'; ctx.beginPath(); ctx.moveTo(0, py - RH * 0.035); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, py - RH * (0.04 + 0.012 * A.noise1(x * 0.02 + 3))); ctx.lineTo(W, py); ctx.lineTo(0, py); ctx.fill();
        /* hala de asamblare, în depărtare */
        if (r3) A.ob(ctx, 'hala', cx - RH * 0.8, py - RH * 0.015, RH * 0.36, 0); else {
        const vx = cx - RH * 0.95, vw = RH * 0.2, vh = RH * 0.22; ctx.beginPath(); ctx.rect(vx, py - RH * 0.03 - vh, vw, vh); g = ctx.createLinearGradient(vx, 0, vx + vw, 0); g.addColorStop(0, '#dfe5ea'); g.addColorStop(1, '#a9b4c0'); ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = 'rgba(70,84,104,0.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(vx + vw * (0.12 + i * 0.3), py - RH * 0.03 - vh * 0.82, vw * 0.16, vh * 0.82);
        ctx.fillStyle = '#b9c2cc'; ctx.fillRect(vx + vw, py - RH * 0.03 - vh * 0.4, vw * 0.5, vh * 0.4); }
        /* câmpia */
        g = ctx.createLinearGradient(0, py, 0, Math.max(py + 10, H)); g.addColorStop(0, '#8caa66'); g.addColorStop(0.4, '#6f9254'); g.addColorStop(1, '#4f7442'); ctx.fillStyle = g; ctx.fillRect(0, py - 1, W, H - py + 2);
        A.field(ctx, 0, W, py - 1, H, RH / 420, 0, { top: '#9db06a', bot: '#5d7a4c' });
        /* palmieri și tufe: coasta Floridei */
        const palm = (x, y, h, d) => { if (A.REAL && window.Creatures) { window.Creatures.draw('palm', ctx, x, y, h, t, { seed: d + 2 }); return; } ctx.strokeStyle = '#6a4f38'; ctx.lineWidth = h * 0.055; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * h * 0.02, y - h * 0.5, x + d * h * 0.14, y - h); ctx.stroke(); const tx = x + d * h * 0.14, ty = y - h; ctx.fillStyle = '#3f7350'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.02 + i * 0.16) + Math.sin(t * 0.9 + x + i) * 0.03, l = h * 0.46, ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.55 + l * 0.34; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.55, ty + Math.sin(a) * l * 0.9 - l * 0.1, ex, ey); ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.5, ty + Math.sin(a) * l * 0.5 + l * 0.1, tx, ty); ctx.fill(); } };
        for (const [dx, k, d] of [[-1.5, 0.3, 1], [-1.36, 0.23, -1], [0.92, 0.25, 1], [1.04, 0.33, -1], [1.52, 0.27, 1], [-2.2, 0.28, -1], [2.1, 0.3, 1]]) palm(cx + dx * RH, py + RH * 0.02, RH * k, d);
        /* drumul șenilatei și platforma de beton cu șanțul de flăcări */
        ctx.fillStyle = '#c9bfa6'; ctx.beginPath(); ctx.moveTo(cx - RH * 0.16, py); ctx.lineTo(cx + RH * 0.16, py); ctx.lineTo(cx + RH * 0.5, H + 4); ctx.lineTo(cx - RH * 0.5, H + 4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx - RH * 0.5, py + RH * 0.07); ctx.lineTo(cx - RH * 0.4, py - RH * 0.005); ctx.lineTo(cx + RH * 0.48, py - RH * 0.005); ctx.lineTo(cx + RH * 0.58, py + RH * 0.07); ctx.closePath(); g = ctx.createLinearGradient(0, py, 0, py + RH * 0.07); g.addColorStop(0, '#c4c8ce'); g.addColorStop(1, '#8e949e'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6a7180'; ctx.lineWidth = lw; ctx.stroke();
        ctx.fillStyle = '#3a3f4a'; ctx.beginPath(); ctx.moveTo(cx - RH * 0.1, py + RH * 0.07); ctx.lineTo(cx - RH * 0.08, py + RH * 0.012); ctx.lineTo(cx + RH * 0.08, py + RH * 0.012); ctx.lineTo(cx + RH * 0.1, py + RH * 0.07); ctx.fill();
        /* turnul: doi stâlpi, grinzi, contravântuiri, platforme */
        const tx = cx + RH * 0.19, tw = RH * 0.09, n = 13, lh = RH * 0.082, top = py - n * lh;
        if (r3) { for (let i = 0; i < 4; i++) { const ay = py - RH * (0.22 + i * 0.24), x1 = lerp(cx + RH * (i > 2 ? 0.05 : 0.085), tx - tw * 0.1, arms); if (tx + tw * 0.3 - x1 > 2) A.ob(ctx, 'brat_l', x1, ay + lh * 0.42, tx + tw * 0.3 - x1, lh * 0.5, { ax: 0 }); } A.ob(ctx, 'turn_l', tx + tw * 0.5, py, 0, RH * 1.3, { ax: 0.55 }); } else {
        ctx.fillStyle = 'rgba(40,20,14,0.14)'; ctx.fillRect(tx + tw * 0.2, top, tw * 0.8, n * lh);                      // fața din spate
        ctx.lineCap = 'round'; ctx.strokeStyle = '#8a2a1c'; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i < n; i++) { const y1 = py - i * lh; ctx.moveTo(tx + tw * 0.25, y1); ctx.lineTo(tx + tw * 1.02, y1 - lh); } ctx.stroke();
        ctx.strokeStyle = '#c8442e'; ctx.lineWidth = lw * 1.3; ctx.beginPath(); for (let i = 0; i < n; i++) { const y1 = py - i * lh; ctx.moveTo(tx, y1); ctx.lineTo(tx + tw, y1 - lh); ctx.moveTo(tx + tw, y1); ctx.lineTo(tx, y1 - lh); } ctx.stroke();
        for (const [px, c] of [[tx, '#e2644a'], [tx + tw, '#a83422']]) { ctx.strokeStyle = sh(c, -0.4); ctx.lineWidth = lw * 3.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, top); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = lw * 2.2; ctx.stroke(); }
        for (let i = 1; i <= n; i++) { const y1 = py - i * lh; ctx.fillStyle = '#6a7180'; ctx.fillRect(tx - tw * 0.16, y1 - lw, tw * 1.32, lw * 2.2); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(tx - tw * 0.16, y1 - lw, tw * 1.32, lw * 0.7); }
        /* macaraua din vârf și paratrăsnetul */
        ctx.strokeStyle = '#a83422'; ctx.lineWidth = lw * 2; ctx.beginPath(); ctx.moveTo(tx - tw * 1.5, top - lh * 0.35); ctx.lineTo(tx + tw * 1.9, top - lh * 0.35); ctx.moveTo(tx + tw * 0.5, top); ctx.lineTo(tx + tw * 0.5, top - lh * 1.9); ctx.stroke();
        ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(tx - tw * 1.5, top - lh * 0.35); ctx.lineTo(tx + tw * 0.5, top - lh * 1.2); ctx.lineTo(tx + tw * 1.9, top - lh * 0.35); ctx.moveTo(tx - tw * 1.3, top - lh * 0.35); ctx.lineTo(tx - tw * 1.3, top + lh * 0.2); ctx.stroke();
        ctx.fillStyle = '#5b6272'; ctx.fillRect(tx + tw * 1.4, top - lh * 0.55, tw * 0.5, lh * 0.4);
        /* brațele care țin racheta (se retrag la decolare) */
        for (let i = 0; i < 4; i++) { const ay = py - RH * (0.22 + i * 0.24), x1 = lerp(cx + RH * (i > 2 ? 0.05 : 0.085), tx - tw * 0.1, arms); ctx.strokeStyle = '#5b6272'; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.moveTo(tx, ay); ctx.lineTo(x1, ay); ctx.moveTo(tx, ay + lh * 0.3); ctx.lineTo(x1, ay + lh * 0.3); ctx.stroke(); ctx.lineWidth = lw * 0.9; ctx.beginPath(); const m = 3; for (let k = 0; k < m; k++) { const a0 = lerp(tx, x1, k / m), a1 = lerp(tx, x1, (k + 1) / m); ctx.moveTo(a0, ay + lh * 0.3); ctx.lineTo(a1, ay); } ctx.stroke(); if (arms < 0.5) { ctx.fillStyle = '#8e96a4'; ctx.fillRect(x1 - lw * 1.5, ay - lw, lw * 3, lh * 0.3 + lw * 2); } }
        }
        /* masa de lansare de sub rachetă */
        ctx.beginPath(); ctx.rect(cx - RH * 0.17, gy + RH * 0.012, RH * 0.46, RH * 0.05); g = ctx.createLinearGradient(0, gy, 0, gy + RH * 0.062); g.addColorStop(0, '#aab1bc'); g.addColorStop(1, '#6a7180'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4e5566'; ctx.lineWidth = lw; ctx.stroke();
        ctx.fillStyle = '#2a2e38'; ctx.fillRect(cx - RH * 0.085, gy + RH * 0.012, RH * 0.17, RH * 0.02);
      }
      /* marginea curbată a Pământului, văzută de sus */
      function earthLimb(cx, topY) {
        const W = api.W, H = api.H, R = Math.max(W, H) * 1.5, cy = topY + R;
        const q = A.obImg && A.obImg('orizont'); if (q) { const m = 0.14, h = Math.max(W * q.height / q.width, (H - topY + 20) / (1 - m)), w = h * q.width / q.height; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q, cx - w / 2, topY - h * m, w, h); return; }
        const at = ctx.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.03); at.addColorStop(0, 'rgba(130,195,255,0.65)'); at.addColorStop(1, 'rgba(130,195,255,0)'); ctx.fillStyle = at; ctx.beginPath(); ctx.arc(cx, cy, R * 1.03, 0, TAU); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
        const g = ctx.createLinearGradient(0, topY, 0, H + 40); g.addColorStop(0, '#5aa4e4'); g.addColorStop(0.25, '#2f76c4'); g.addColorStop(1, '#17508f'); ctx.fillStyle = g; ctx.fillRect(0, topY - 4, W, H - topY + 60);
        ctx.fillStyle = '#4f9a58'; A.blob(ctx, cx - W * 0.22, topY + (H - topY) * 0.75, W * 0.12, 0, { seed: 3, amp: 0.4, sy: 0.4 }); ctx.fill(); ctx.fillStyle = '#c9b06a'; A.blob(ctx, cx - W * 0.19, topY + (H - topY) * 0.8, W * 0.05, 0, { seed: 6, amp: 0.4, sy: 0.4 }); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 9; i++) { const x = (i * 0.137 % 1) * W * 1.2 - W * 0.1, y = topY + 16 + ((i * 53) % 100) / 100 * Math.max(10, H - topY); A.blob(ctx, x, y, W * (0.03 + (i % 3) * 0.014), 0, { seed: i + 10, amp: 0.4, sy: 0.24 }); ctx.fill(); }
        ctx.restore();
      }
      /* marea, cu valuri în perspectivă */
      function ocean(hy, t) {
        const W = api.W, H = api.H; if (A.mare && A.mare(ctx, W, hy, H, t)) return; const g = ctx.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#6ab0dc'); g.addColorStop(0.12, '#2f84c4'); g.addColorStop(1, '#144a80'); ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, hy, W, 1.5); ctx.lineCap = 'round';
        for (let j = 0; j < 9; j++) { const u = (j + 0.5) / 9, y = hy + Math.pow(u, 1.7) * (H - hy), amp = 1 + u * 5, wl = 40 + u * 120; ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 + 0.2 * u) + ')'; ctx.lineWidth = 1 + u * 1.6; ctx.beginPath(); for (let x = -wl + ((t * (8 + u * 26) + j * 57) % wl); x < W + wl; x += wl) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + wl * 0.22, y - amp * 1.6, x + wl * 0.44, y); } ctx.stroke(); }
      }
      go(0);
      return {
        frame: function (dt, t) {
          st += dt; if (auto && st > DUR[step]) go(step + 1);
          const W = api.freeW, H = api.H, U = api.unit, cx = padL() + (W - padL()) / 2, k = clamp(st / DUR[step], 0, 1);
          const RH = Math.min(U * 1.3, H * 0.55), LF = A.labelSize(U), LB = A.LABEL_BG;
          if (step <= 2) {
            const alt = step === 0 ? 0 : step === 1 ? Math.pow(k, 2) : 1;
            const sky = step === 2 ? 1 : alt;
            const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, A.mix(A.DAY.moontrip[0], '#02040c', sky)); g.addColorStop(1, A.mix(A.DAY.moontrip[1], '#0d1a40', sky)); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, H);
            if (sky > 0.6) A.stars(ctx, api.W, H, t, { alpha: (sky - 0.6) * 2.5 });
            const gy = api.cy + RH * 0.55 + alt * H * 1.2;
            if (step === 1 && lastGy !== null) smoke.shift(gy - lastGy); lastGy = step === 1 ? gy : null;
            /* norii rămân în urmă pe măsură ce urcăm */
            if (step < 2) for (let i = 0; i < 6; i++) { const yy = gy - RH * (step === 0 ? 1.25 : 1.3) - i * RH * 0.5 - (i % 2) * RH * 0.2, xx = (i * 0.37 % 1) * api.W + Math.sin(t * 0.05 + i) * 12; if (yy > -U && yy < H + U && (step === 1 || i < 2)) A.cloud(ctx, i === 0 ? cx - RH * 0.85 : i === 1 ? cx + RH * 1.0 : xx, yy, U * (0.16 + (i % 3) * 0.05), 0.9 * (1 - sky)); }
            if (step === 2) earthLimb(cx, H - U * 0.42 + k * U * 0.1);
            if (gy < H + RH * 0.4) site(cx, gy, RH, t, step === 0 ? clamp((st - (DUR[0] - 1.4)) / 1.2, 0, 1) * 0.5 : 1);
            const py = gy + RH * 0.06;
            const shake = step === 1 && k < 0.3 ? Math.sin(t * 60) * 2 : 0;
            const stages = step === 2 ? (k < 0.45 ? 2 : 1) : 3;
            let ry = step === 0 ? api.cy + RH * 0.05 : api.cy + RH * 0.05 - Math.min(k * 3, 1) * RH * 0.1;
            if (step === 2) ry = api.cy - RH * 0.55 + (VF + (stages === 2 ? S23 : SEGS[2][0])) * RH / 2;      // vârful rămâne pe loc când cade o treaptă
            /* fumul: abur pe rampă, apoi coloana de gaze care se lovește de sol și se întinde */
            if (step === 0 && st > DUR[0] - 1.2) for (let i = 0; i < 3; i++) smoke.emit({ x: cx + (Math.random() - 0.5) * RH * 0.2, y: gy + RH * 0.03, vx: (Math.random() - 0.5) * RH * 1.1, vy: -Math.random() * RH * 0.05, size: RH * (0.03 + Math.random() * 0.04), grow: RH * 0.09, life: 2.6, color: '#eef0f2', drag: 1.3, floor: py + RH * 0.05, a: 0.7 });
            if (step === 1) for (let i = 0; i < 3; i++) smoke.emit({ x: cx + (Math.random() - 0.5) * RH * 0.07, y: ry + RH * (0.6 + Math.random() * 0.15), vx: (Math.random() - 0.5) * RH * 0.5, vy: RH * (0.5 + Math.random() * 0.5), size: RH * (0.035 + Math.random() * 0.03), grow: RH * 0.1, life: 2.4, color: alt > 0.5 ? '#aab0c0' : '#eceef2', drag: 1.5, floor: alt < 0.3 ? py + RH * 0.05 : undefined, a: 0.65 });
            smoke.update(dt); smoke.draw(ctx);
            /* treapta care cade */
            if (step === 2) { const first = k < 0.45, fk = first ? k / 0.45 : (k - 0.45) / 0.55, e = fk * fk, by = ry + (VF + (first ? S23 : SEGS[2][0])) * RH / 2; spentStage(ctx, cx - e * RH * 0.35, by + SEGS[first ? 0 : 1][0] * RH / 2 + RH * 0.02 + e * RH * 1.0, RH, first ? 0 : 1, e * 1.3, 1 - fk * 0.75); if (fk < 0.25) puff(ctx, cx, by + RH * 0.02, RH * (0.04 + fk * 0.5), '#dfe4f0', 0.5 * (1 - fk * 4)); }
            const fl = step === 0 ? (st > DUR[0] - 1 ? 0.5 : 0) : step === 2 ? ((k < 0.45 ? k / 0.45 : (k - 0.45) / 0.55) > 0.25 ? 1 : 0.15) : 1;
            if (fl > 0.3 && step < 2 && alt < 0.5) A.glow(ctx, cx, ry + RH * 0.56, RH * 0.3, '#ffb040', 0.35 * fl * (1 - alt * 2));
            rocket(ctx, cx + shake, ry, RH, stages, fl, t, 0);
            if (step === 0) { const n = Math.max(0, Math.ceil(10 - st * 10 / (DUR[0] - 0.5))); A.text(ctx, n > 0 ? String(n) : 'Start!', padL() + (W - padL()) * 0.18, api.cy, { size: n > 0 ? A.fs(U, 0.3, 40) : A.fs(U, 0.14, 24), color: '#fff' }); }
            else A.label(ctx, 'Altitudine: ' + Math.round(step === 1 ? alt * 70 : 70 + k * 100) + ' km', padL() + 110, api.cy - U * 0.6, { size: LF, bg: LB });
          } else if (step === 3) {
            space(t);
            const R = U * 0.55, a = st * 1.1, ex = cx + Math.cos(a) * R * 1.35, ey = api.cy + Math.sin(a) * R * 0.5, front = Math.sin(a) > 0;
            const ship = () => rocket(ctx, ex, ey, U * 0.6 * (1 + 0.18 * Math.sin(a)), 1, 0, t, a + Math.PI);
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.ellipse(cx, api.cy, R * 1.35, R * 0.5, 0, Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]);
            if (!front) ship();
            window.EarthGlobe(ctx, cx, api.cy, R, t * 20, [-0.8, -0.3], 0.2, { lights: true });
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.ellipse(cx, api.cy, R * 1.35, R * 0.5, 0, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
            if (front) ship();
          } else if (step === 4) {
            space(t);
            const x0 = padL() + U * 0.35, x1 = W - U * 0.35, yy = api.cy;
            window.EarthGlobe(ctx, x0, yy, U * 0.28 * (1 - k * 0.3), t * 20, [-1, 0], 0, {}); moonGlobe(ctx, x1, yy, U * 0.1 + k * U * 0.08, -1, -0.15);
            const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([lerp(x0 + U * 0.3, x1 - U * 0.2, u), yy - Math.sin(u * Math.PI) * U * 0.35]); }
            ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 6]); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
            const f = clamp(k, 0, 0.9999) * 60, i = Math.floor(f), p = pts[i], q = pts[i + 1], fr = f - i;
            csm(ctx, lerp(p[0], q[0], fr), lerp(p[1], q[1], fr), U * 0.38, k < 0.1 ? 1 - k * 4 : 0, t, Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2);
            A.label(ctx, 'Ziua ' + (1 + Math.floor(k * 2.99)) + ' din 3', cx, yy + U * 0.55, { size: LF, bg: LB });
          } else if (step === 5) {
            space(t);
            const R = U * 0.4, my = api.cy + R * 0.2, a = st * 0.9, ex = cx + Math.cos(a) * R * 1.4, ey = my + Math.sin(a) * R * 0.45, front = Math.sin(a) > 0;
            const d = k > 0.5 ? (k - 0.5) * 2 : 0, e = A.ease.inOut(d);
            const ship = () => { csm(ctx, ex, ey, U * 0.34 * (1 + 0.15 * Math.sin(a)), 0, t, a + Math.PI); };
            const lm = () => { if (k > 0.5) lander(ctx, lerp(ex, cx + R * 0.1, e), lerp(ey + U * 0.03, my - R * 0.55, e) + U * 0.05, U * 0.11 * (1 - e * 0.45), 0.4, t); };
            if (!front) ship();
            moonGlobe(ctx, cx, my, R, -0.85, -0.3);
            if (front) ship();
            lm();
          } else if (step === 6) {
            space(t);
            const gy = api.cy + U * 0.55; window.EarthGlobe(ctx, padL() + (W - padL()) * 0.82, api.cy - U * 0.62, U * 0.11, t * 10, [-1, 0.2], 0, {});
            moonSurface(ctx, api.W, gy - U * 0.1, H, U);
            const ly = lerp(api.cy - U * 0.9, gy, A.ease.out(clamp(k * 1.25, 0, 1))), near = clamp(1 - (gy - ly) / (U * 0.8), 0, 1);
            A.groundShadow(ctx, cx + U * 0.1 * (1 - near), gy + 2, U * 0.3 * (0.5 + near * 0.5), U * 0.03, 0.5 * near);
            if (k < 0.8 && near > 0) for (let i = 0; i < 2; i++) smoke.emit({ x: cx + (Math.random() - 0.5) * U * 0.1, y: gy - 2, vx: (Math.random() < 0.5 ? -1 : 1) * U * (0.5 + Math.random() * 1.1) * near, vy: -Math.random() * U * 0.12, size: U * (0.02 + Math.random() * 0.03), grow: U * 0.08, life: 1.5, color: '#c9c6be', drag: 0.7, a: 0.5 });
            smoke.update(dt); smoke.draw(ctx);
            lander(ctx, cx, ly, U * 0.42, k < 0.8 ? 1 : 0, t);
            if (k > 0.82) A.label(ctx, 'Am aselenizat!', cx, api.cy - U * 0.6, { size: A.fs(U, 0.06, 15), bg: LB, color: '#b8ffcf' });
          } else if (step === 7) {
            space(t);
            const ex = W - U * 0.4, eyy = api.cy - U * 0.55; window.EarthGlobe(ctx, ex, eyy, U * 0.16, t * 10, [-1, 0.2], 0, {});
            const gy = api.cy + U * 0.55; moonSurface(ctx, api.W, gy - U * 0.1, H, U);
            const lx = padL() + U * 0.45; A.groundShadow(ctx, lx + U * 0.12, gy + 2, U * 0.34, U * 0.03, 0.5); lander(ctx, lx, gy, U * 0.42, 0, t);
            const fx = cx + U * 0.45; flag(ctx, fx, gy, U);
            /* al doilea astronaut, lângă modul, face cu mâna */
            const a2x = lx + U * 0.42; A.groundShadow(ctx, a2x + U * 0.05, gy + 3, U * 0.1, U * 0.014, 0.45); astronaut(ctx, a2x, gy + 2, U * 0.2, t, false, { seed: 5, hair: '#2a1c14', pose: { pose: 'wave', turn: 0.15 } });
            /* astronautul țopăie, lasă urme */
            const ax = lerp(padL() + U * 0.75, cx + U * 0.25, (st / DUR[7])), hop = Math.abs(Math.sin(st * 2.4)) * U * 0.12;
            for (let i = 0; i < 14; i++) { const fxp = padL() + U * 0.75 + i * U * 0.06; if (fxp < ax - 10) { const yy = gy + 6 + (i % 2) * 4; ctx.fillStyle = 'rgba(60,58,56,0.6)'; ctx.beginPath(); ctx.ellipse(fxp, yy, U * 0.016, U * 0.006, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(236,233,224,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(fxp, yy + 0.6, U * 0.016, U * 0.006, 0, 0.2, Math.PI - 0.2); ctx.stroke(); } }
            A.groundShadow(ctx, ax + U * 0.06 + hop * 0.3, gy + 5, U * 0.11 * (1 - hop / (U * 0.3)), U * 0.015, 0.5 * (1 - hop / (U * 0.25)));
            astronaut(ctx, ax, gy + 2 - hop, U * 0.24, st, true, { pose: { legL: hop > U * 0.03 ? -0.25 : undefined, legR: hop > U * 0.03 ? 0.3 : undefined, kneeR: hop > U * 0.03 ? -0.5 : undefined, armL: -0.5, armR: 0.6, elbowR: -0.5 } });
            A.label(ctx, 'Pământul', ex, eyy + U * 0.16 + LF * 1.3, { size: LF, bg: LB, color: '#bfe0ff' });
          } else {
            const reentry = k < 0.4, sea = !reentry, kr = k / 0.4;
            const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, reentry ? A.mix('#040814', '#0c2a5c', kr) : A.SCENE.day[0]); g.addColorStop(1, reentry ? A.mix('#1c2c5c', '#6a9ad8', kr) : A.SCENE.day[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, H);
            if (reentry) { A.stars(ctx, api.W, H, t, { alpha: 1 - kr }); for (let i = 0; i < 5; i++) A.cloud(ctx, (i * 0.23 + 0.06) * api.W, H + U * 0.5 - kr * U * (0.75 + (i % 2) * 0.2), U * (0.3 + (i % 3) * 0.08), 0.55 * kr); }
            const cw = U * 0.1, hy = api.cy + U * 0.3, wy = api.cy + U * 0.5;
            const fall = clamp((k - 0.4) / 0.5, 0, 1), landed = k >= 0.9, bob = landed ? Math.sin(t * 2.2) * U * 0.008 : 0;
            const cy0 = reentry ? lerp(api.cy - U * 0.6, api.cy, kr) : lerp(api.cy - U * 0.4, wy, fall) + bob;
            if (sea) { A.cloud(ctx, padL() + U * 0.4, api.cy - U * 0.5, U * 0.15); A.cloud(ctx, W - U * 0.4, api.cy - U * 0.3, U * 0.12); A.cloud(ctx, cx + U * 0.2, api.cy - U * 0.85, U * 0.1, 0.7); ocean(hy, t); }
            if (reentry) {
              /* plasma: o teacă incandescentă în jurul scutului și o dâră lungă în urmă */
              const L = U * (0.9 + 0.06 * A.noise1(t * 9)), w0 = cw * 1.5;
              const tg = ctx.createLinearGradient(0, cy0 + cw * 0.3, 0, cy0 - L); tg.addColorStop(0, 'rgba(255,240,200,0.95)'); tg.addColorStop(0.2, 'rgba(255,170,80,0.7)'); tg.addColorStop(0.6, 'rgba(240,100,50,0.25)'); tg.addColorStop(1, 'rgba(200,80,50,0)');
              ctx.fillStyle = tg; ctx.beginPath(); ctx.moveTo(cx - w0, cy0 - cw * 0.05); ctx.quadraticCurveTo(cx, cy0 + cw * 0.75, cx + w0, cy0 - cw * 0.05);
              for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(cx + w0 * (1 - u * 0.9) + A.noise1(t * 8 + u * 5) * cw * 0.3 * u, cy0 - L * u); } for (let i = 8; i >= 1; i--) { const u = i / 8; ctx.lineTo(cx - w0 * (1 - u * 0.9) + A.noise1(t * 8 + u * 5 + 7) * cw * 0.3 * u, cy0 - L * u); } ctx.closePath(); ctx.fill();
              A.glow(ctx, cx, cy0 + cw * 0.1, cw * 2.6, '#ff9a4a', 0.5);
            } else {
              const pr = U * 0.22, open = A.ease.out(clamp((k - 0.4) / 0.08, 0, 1)), sink = landed ? (k - 0.9) / 0.1 : 0;
              if (A.obImg && A.obImg('parasute')) { const pw = pr * 3.4 * (0.25 + 0.75 * open); ctx.save(); ctx.globalAlpha = 1 - sink * 0.85; ctx.translate(cx, cy0 - cw * 1.12); ctx.rotate(Math.sin(t * 0.9) * 0.02 * (1 - sink)); ctx.scale(1, (0.6 + 0.4 * open) * (1 - sink * 0.45)); A.ob(ctx, 'parasute', 0, 0, pw, 0); ctx.restore(); } else for (const i of [-1, 1, 0]) parachute(ctx, cx + i * pr * 0.95 * open, cy0 - U * (0.55 + (i === 0 ? 0.06 : 0)) + sink * U * 0.2, pr * 0.6 * (0.3 + 0.7 * open), i === 0 ? '#f08a3a' : '#e8642e', cx, cy0 - cw * 1.15, 1 - sink * 0.85);
            }
            capsule(ctx, cx, cy0, cw, reentry ? 0.9 : 0, landed ? Math.sin(t * 1.7) * 0.05 : 0);
            if (sea && fall > 0.93) {
              /* apa din fața capsulei și stropii */
              const sp = clamp((k - 0.865) / 0.1, 0, 1);
              ctx.fillStyle = '#2a78b8'; ctx.beginPath(); ctx.moveTo(cx - cw * 2.2, wy + cw * 0.5); ctx.quadraticCurveTo(cx - cw, wy - cw * 0.22, cx, wy - cw * 0.06); ctx.quadraticCurveTo(cx + cw, wy - cw * 0.22, cx + cw * 2.2, wy + cw * 0.5); ctx.closePath(); ctx.fill();
              ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - cw * 1.7, wy + cw * 0.14); ctx.quadraticCurveTo(cx - cw, wy - cw * 0.22, cx, wy - cw * 0.06); ctx.quadraticCurveTo(cx + cw, wy - cw * 0.22, cx + cw * 1.7, wy + cw * 0.14); ctx.stroke();
              if (sp < 1) for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.12 + 0.76 * i / 9), d = cw * (0.8 + sp * 2.6); puff(ctx, cx + Math.cos(a) * d * 1.2, wy + Math.sin(a) * d - cw * 0.1 + sp * sp * cw * 1.6, cw * (0.3 + sp * 0.25), '#ffffff', 0.8 * (1 - sp)); }
              ctx.strokeStyle = 'rgba(255,255,255,' + 0.5 * (1 - sp) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, wy + cw * 0.2, cw * (1.6 + sp * 3), cw * (0.3 + sp * 0.5), 0, 0, TAU); ctx.stroke();
            }
            if (k > 0.9) A.label(ctx, 'Bun venit acasă!', cx, api.cy - U * 0.75, { size: A.fs(U, 0.06, 15), bg: LB, color: '#ffe08a' });
          }
          /* bara cu pași */
          const n = STEPS.length, bw = Math.min(W - padL() - 30, 520), bx = padL() + (W - padL() - bw) / 2, by = api.H < 420 ? 20 : 26;
          for (let i = 0; i < n; i++) { const x = bx + bw * i / (n - 1); ctx.fillStyle = i < step ? 'rgba(139,123,255,0.9)' : i === step ? '#ffcf4a' : 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(x, by, i === step ? 7 : 5, 0, TAU); ctx.fill(); if (i < n - 1) { ctx.fillStyle = i < step ? 'rgba(139,123,255,0.6)' : 'rgba(255,255,255,0.15)'; ctx.fillRect(x + 7, by - 1, bw / (n - 1) - 14, 2); } }
          A.text(ctx, NAMES[step], bx + bw / 2, by + 22, { size: A.fs(U, 0.045, 13) });
        }
      };
    }
  });
})();
