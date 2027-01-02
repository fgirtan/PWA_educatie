/* Modul: Internetul — drumul unui mesaj până la bunica */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, sh = A.shade;
  const KIND = { msg: ['💬', 'un mesaj', 6, '#7dffb0'], photo: ['🖼️', 'o poză', 18, '#ffcf4a'], video: ['📹', 'un apel video', 40, '#ff8ac0'] };
  const GY = 440;                                   // linia solului (în desenul de 1000×600)
  const rr = (ctx, x, y, w, h, r) => A.roundRectPath(ctx, x, y, w, h, r);
  /* umple + contur (conturul = culoarea, mai închisă) */
  const INK = '#2f2140';
  function paper(ctx, col, x0, y0, x1, y1, lw) { ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, x0, y0, x1, y1, { dark: 0.36, light: 0.3 }); ctx.strokeStyle = INK; ctx.lineWidth = lw || 2.2; ctx.lineJoin = 'round'; ctx.stroke(); }
  function fillH(ctx, x0, x1, col) { paper(ctx, col, x0, 0, x1, 0, Math.abs(x1 - x0) < 16 ? 1.8 : 2.2); }
  function fillV(ctx, y0, y1, col) { paper(ctx, col, 0, y0, 0, y1, Math.abs(y1 - y0) < 12 ? 1.8 : 2.2); }
  function face(ctx, x, y, s, o) { if (Art.REAL) return;
    o = o || {}; ctx.save(); ctx.strokeStyle = ctx.fillStyle = o.col || INK; ctx.lineWidth = Math.max(1.2, s * 0.28); ctx.lineCap = 'round';
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + q * s, y, s * 0.28, s * 0.4, 0, 0, TAU); ctx.fill(); }
    ctx.beginPath(); if (o.open) { ctx.ellipse(x, y + s * 0.9, s * 0.34, s * 0.4, 0, 0, TAU); ctx.fill(); } else { ctx.arc(x, y + s * 0.4, s * 0.6, 0.3, Math.PI - 0.3); ctx.stroke(); } ctx.restore();
  }

  /* ---------- drumurile pachetelor (aceleași puncte desenează și cablurile) ---------- */
  const TAB = [124, 385], ROUTER = [213, 377], RACK = [482, 392], DISH = [528, 316], SAT = [590, 74], TOP = [820, 226], TDISH = [829, 262], GPHONE = [900, 377];
  const CITY = [[226, 389], [231, 420], [238, 456], [262, 486], [330, 492], [420, 492], [452, 478], [466, 440], RACK];
  const SEA = [RACK, [528, 418], [548, 452], [576, 478], [612, 500], [662, 552], [735, 552], [784, 500], [806, 470], [820, 438]];
  const R_CABLE = [TAB, ROUTER].concat(CITY, SEA.slice(1), [[820, 330], TOP, GPHONE]);
  const R_SAT = [TAB, ROUTER].concat(CITY, [DISH, SAT, TDISH, TOP, GPHONE]);

  /* ---------- obiecte ---------- */
  function house(ctx, x, w, wallH, roofH, wall, roof, o) {
    o = o || {}; const top = GY - wallH;
    A.groundShadow(ctx, x + w / 2 + 6, GY + 2, w * 0.62, 7, 0.28);
    if (A.ob(ctx, x < 500 ? 'casa_m' : 'casa_m2', x + w / 2, GY + 3, w * 1.19)) return true;
    if (o.chimney) { ctx.beginPath(); ctx.rect(x + w * o.chimney, top - roofH - 12, 14, 34); fillH(ctx, x + w * o.chimney, x + w * o.chimney + 14, '#a8644a'); }
    ctx.beginPath(); ctx.rect(x, top, w, wallH); fillH(ctx, x, x + w, wall, 0.14, -0.16);
    ctx.fillStyle = 'rgba(40,30,20,0.16)'; ctx.fillRect(x, top, w, 7);                 // umbra streșinii
    ctx.beginPath(); ctx.rect(x - 2, GY - 9, w + 4, 9); fillH(ctx, x, x + w, '#8f8a84', 0.1, -0.2);
    /* acoperiș ușor lăsat, cu țigle-solzi */
    const roofP = () => { ctx.beginPath(); ctx.moveTo(x - 14, top + 4); ctx.quadraticCurveTo(x + 10, top - roofH * 0.4, x + 20, top - roofH); ctx.lineTo(x + w - 20, top - roofH); ctx.quadraticCurveTo(x + w - 10, top - roofH * 0.4, x + w + 14, top + 4); ctx.closePath(); };
    roofP(); fillV(ctx, top - roofH, top, roof);
    ctx.save(); roofP(); ctx.clip(); ctx.strokeStyle = sh(roof, -0.4); ctx.lineWidth = 1.6; for (let i = 1; i < 5; i++) { const yy = top - roofH + roofH * i / 5; ctx.beginPath(); for (let k = -1; k < w / 14 + 2; k++) ctx.arc(x - 12 + k * 14 + (i % 2) * 7, yy, 7, Math.PI, 0, true); ctx.stroke(); } ctx.restore();
    roofP(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    /* jardinieră cu flori sub fereastră */
    if (o.box) { const [bx, by, bw] = o.box; ctx.beginPath(); ctx.rect(bx, by, bw, 9); fillH(ctx, bx, bx + bw, '#a8653a'); for (let i = 0; i < 5; i++) { const fx = bx + 6 + i * (bw - 12) / 4; ctx.beginPath(); ctx.arc(fx, by - 4 - (i % 2) * 3, 4.4, 0, TAU); paper(ctx, ['#e8553c', '#ffc23d', '#f48aa8'][i % 3], fx - 4, by - 9, fx + 4, by, 1.6); } }
  }
  function door(ctx, x, w, h, col) {
    ctx.beginPath(); ctx.rect(x - 3, GY - h - 12, w + 6, h + 3); fillH(ctx, x, x + w, '#f1ece2', 0.05, -0.12);
    rr(ctx, x, GY - h - 9, w, h, 3); fillH(ctx, x, x + w, col, 0.16, -0.2);
    rr(ctx, x + 8, GY - h - 2, w - 16, h * 0.32, 8); ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#e8c860'; ctx.beginPath(); ctx.arc(x + w - 6, GY - h * 0.5 - 9, 2.2, 0, TAU); ctx.fill();
  }
  function win(ctx, x, y, w, h, warm) {
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 2); fillH(ctx, x, x + w, '#f4f0e8', 0.05, -0.12);
    ctx.fillStyle = warm ? '#ffd98a' : '#a8d4e0'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(x, y, w, h);
  }
  function mullion(ctx, x, y, w, h) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + w * 0.4, y + 2); ctx.lineTo(x + 2, y + h * 0.6); ctx.fill(); }
  function router(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-15, -17); ctx.moveTo(11, 2); ctx.lineTo(15, -17); ctx.stroke();
    rr(ctx, -17, 1, 34, 11, 3.5); fillV(ctx, 1, 12, '#f2f4f8', 0.1, -0.22);
    for (let i = 0; i < 4; i++) { const on = i === 0 || Math.sin(t * (5 + i * 2.3) + i) > -0.2; ctx.fillStyle = on ? (i === 0 ? '#4ad06a' : '#5ad0ff') : '#9aa6b4'; ctx.beginPath(); ctx.arc(-9 + i * 6, 6.5, 1.5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function cabinet(ctx, x) {
    A.groundShadow(ctx, x + 4, GY + 2, 30, 5, 0.3); if (A.REAL && A.obk && A.obk(ctx, 'dulap', x, GY + 2, 106, [250, 320, 125, 307.72, 455.96])) return;
    ctx.beginPath(); ctx.rect(x - 24, GY - 5, 48, 5); fillH(ctx, x - 24, x + 24, '#8a8f98');
    rr(ctx, x - 21, GY - 62, 42, 58, 5); fillH(ctx, x - 21, x + 21, '#3f9a94');
    ctx.beginPath(); ctx.moveTo(x - 24, GY - 61); ctx.lineTo(x - 20, GY - 67); ctx.lineTo(x + 20, GY - 67); ctx.lineTo(x + 24, GY - 61); ctx.closePath(); fillV(ctx, GY - 67, GY - 61, '#ffc23d');
    face(ctx, x, GY - 42, 7, { col: '#fff6e3' });
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(x - 12, GY - 23 + i * 5); ctx.lineTo(x + 12, GY - 23 + i * 5); } ctx.stroke();
  }
  function dataCenter(ctx, t, busy) {
    const x = 418, w = 150, top = GY - 112;
    A.groundShadow(ctx, x + w / 2 + 8, GY + 2, w * 0.6, 8, 0.28);
    if (A.REAL && A.obk && A.obk(ctx, 'centru', x, GY, 100, [896, 900, 35.88, 891.18, 549.49])) {
      for (let k = 0; k < 4; k++) for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) { const q = Math.sin(t * (busy ? 9 : 2.2) * (0.6 + ((k * 7 + j * 3 + i * 5) % 7) * 0.13) + k * 2.1 + j * 1.3 + i * 4.7); if (q < 0) continue; const lx = x + 18 + 30 * k + 5 + i * 4.2, ly = GY - 17.5 - j * 6.6; ctx.fillStyle = i ? (busy ? 'rgba(255,190,70,' : 'rgba(90,190,255,') + (0.5 + q * 0.5) + ')' : 'rgba(80,255,150,' + (0.5 + q * 0.5) + ')'; ctx.fillRect(lx, ly - 0.9, 2, 1.8); }
      return;
    }
    /* aparate de răcire și antena parabolică de pe acoperiș */
    for (const ax of [x + 14, x + 46]) { rr(ctx, ax, top - 17, 26, 17, 2); fillH(ctx, ax, ax + 26, '#fff3d6'); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(ax + 4, top - 13 + i * 3.4); ctx.lineTo(ax + 22, top - 13 + i * 3.4); ctx.stroke(); } }
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(DISH[0] - 6, top); ctx.lineTo(DISH[0] - 2, DISH[1] + 8); ctx.stroke();
    ctx.save(); ctx.translate(DISH[0], DISH[1]); ctx.rotate(0.28);
    ctx.beginPath(); ctx.ellipse(0, 4, 21, 9, 0, 0, Math.PI); ctx.closePath(); fillV(ctx, 0, 13, '#e8553c');
    ctx.beginPath(); ctx.ellipse(0, 4, 21, 5, 0, 0, TAU); fillV(ctx, -1, 9, '#f6f8fa', 0.05, -0.18);
    ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(0, -14); ctx.lineTo(12, 4); ctx.stroke(); ctx.fillStyle = '#3a4150'; ctx.beginPath(); ctx.arc(0, -14, 2.6, 0, TAU); ctx.fill();
    ctx.restore();
    /* clădirea */
    ctx.beginPath(); ctx.rect(x, top, w, 112); paper(ctx, '#f08a2e', x + w * 0.3, top, x + w * 0.5, GY);
    ctx.beginPath(); ctx.rect(x - 5, top - 5, w + 10, 9); fillV(ctx, top - 5, top + 4, '#ffc23d');
    ctx.beginPath(); ctx.rect(x - 2, GY - 8, w + 4, 8); fillH(ctx, x, x + w, '#8a8f98', 0.1, -0.2);
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(x + 1, top + 10, w - 2, 5);
    /* sala serverelor, văzută printr-un perete de sticlă */
    const ix = x + 12, iy = top + 24, iw = w - 24, ih = 72;
    rr(ctx, ix - 3, iy - 3, iw + 6, ih + 6, 2); fillH(ctx, ix, ix + iw, '#eef1f5', 0.05, -0.15);
    ctx.fillStyle = '#2b3a66'; ctx.fillRect(ix, iy, iw, ih);
    ctx.fillStyle = '#46526e'; ctx.fillRect(ix, iy + ih - 6, iw, 6);
    const n = 4, rw = 24, gap = (iw - n * rw) / (n + 1);
    for (let k = 0; k < n; k++) {
      const rx = ix + gap + k * (rw + gap), ry = iy + 8, rh = ih - 14;
      /* servere cu față: la muncă deschid gura și le clipesc luminițele */
      const hop = busy ? Math.abs(Math.sin(t * 7 + k * 1.3)) * 2 : 0;
      rr(ctx, rx, ry - hop, rw, rh, 4); paper(ctx, ['#3f9a94', '#f48aa8', '#ffc23d', '#8fd06a'][k], rx, ry, rx + rw, ry + 8);
      face(ctx, rx + rw / 2, ry + 12 - hop, 5, { open: busy && Math.sin(t * 7 + k * 1.3) > 0 });
      for (let j = 0; j < 4; j++) { const yy = ry + 26 - hop + j * 7.4; ctx.fillStyle = INK; ctx.fillRect(rx + 4, yy, rw - 8, 4.6); for (let i = 0; i < 3; i++) { const q = Math.sin(t * (busy ? 9 : 2.2) * (0.6 + ((k * 7 + j * 3 + i * 5) % 7) * 0.13) + k * 2.1 + j * 1.3 + i * 4.7); ctx.fillStyle = q > 0.1 ? (i === 2 ? '#ffc23d' : '#7dffb0') : '#4a5a72'; ctx.fillRect(rx + 6 + i * 4.6, yy + 1.2, 2.6, 2.4); } }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(ix + iw * 0.45, iy); ctx.lineTo(ix + iw * 0.15, iy + ih); ctx.lineTo(ix, iy + ih); ctx.fill();
    ctx.strokeStyle = '#eef1f5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ix + iw / 2, iy); ctx.lineTo(ix + iw / 2, iy + ih); ctx.stroke();
  }
  function tower(ctx, x, top) {
    const H = GY - top, bw = 46, tw = 9;
    A.groundShadow(ctx, x + 4, GY + 2, 34, 6, 0.3); if (A.REAL && A.ob && A.ob(ctx, 'turn_t', x, GY + 2, 0, H * 1.04)) return;
    ctx.beginPath(); ctx.rect(x - 28, GY - 5, 56, 5); fillH(ctx, x - 28, x + 28, '#9a9fa8');
    const L = (u) => lerp(x - bw / 2, x - tw / 2, u), R = (u) => lerp(x + bw / 2, x + tw / 2, u), Y = (u) => lerp(GY - 4, top + 22, u);
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
    const n = 6; for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n; ctx.moveTo(L(u0), Y(u0)); ctx.lineTo(R(u1), Y(u1)); ctx.moveTo(R(u0), Y(u0)); ctx.lineTo(L(u1), Y(u1)); ctx.moveTo(L(u1), Y(u1)); ctx.lineTo(R(u1), Y(u1)); }
    ctx.stroke();
    ctx.lineWidth = 7.5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(L(0), Y(0)); ctx.lineTo(L(1), Y(1)); ctx.moveTo(R(0), Y(0)); ctx.lineTo(R(1), Y(1)); ctx.stroke(); ctx.lineWidth = 3.8; ctx.strokeStyle = '#e8553c'; ctx.beginPath(); ctx.moveTo(L(0), Y(0)); ctx.lineTo(L(1), Y(1)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(R(0), Y(0)); ctx.lineTo(R(1), Y(1)); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L(0) - 1, Y(0)); ctx.lineTo(L(1) - 1, Y(1)); ctx.stroke();
    ctx.strokeStyle = '#5b6272'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, Y(1)); ctx.lineTo(x, top - 10); ctx.stroke();
    ctx.restore();
    for (const d of [-1, 0, 1]) { const ax = x + d * 9 - 3.2; rr(ctx, ax, top - 4, 6.4, 28, 2.4); fillH(ctx, ax, ax + 6.4, '#eef0f4', 0.05, -0.28); }
    /* antena parabolică (legătura cu satelitul) */
    ctx.save(); ctx.translate(TDISH[0], TDISH[1]); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 6, 0, 0, Math.PI); ctx.closePath(); fillV(ctx, 0, 9, '#ffc23d');
    ctx.beginPath(); ctx.ellipse(0, 3, 13, 3.4, 0, 0, TAU); fillV(ctx, 0, 6, '#f6f8fa', 0.05, -0.18);
    ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-7, 3); ctx.lineTo(0, -8); ctx.lineTo(7, 3); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#d93a3a'; ctx.beginPath(); ctx.arc(x, top - 12, 3, 0, TAU); ctx.fill();
  }
  function satellite(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 0.6) * 3); ctx.rotate(-0.18 + Math.sin(t * 0.4) * 0.03); if (A.ob(ctx, 'sat', 0, 4, 136, 0, { ay: 0.5 })) { ctx.restore(); return; }
    for (const s of [-1, 1]) {
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 13, 0); ctx.lineTo(s * 22, 0); ctx.stroke();
      const px = s > 0 ? 22 : -68; ctx.beginPath(); ctx.rect(px, -13, 46, 26); paper(ctx, '#2f6fd6', px, -13, px + 30, 16, 2.6);
      ctx.strokeStyle = '#bfe0f4'; ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = 1; i < 6; i++) { ctx.moveTo(px + i * 46 / 6, -13); ctx.lineTo(px + i * 46 / 6, 13); } ctx.moveTo(px, 0); ctx.lineTo(px + 46, 0); ctx.stroke();
    }
    rr(ctx, -16, -18, 32, 36, 7); paper(ctx, '#ffc23d', -14, -18, 12, 18, 2.8); face(ctx, 0, -4, 7);
    /* antena, îndreptată spre Pământ */
    ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 17); ctx.lineTo(0, 24); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 24, 13, 7, 0, Math.PI, TAU); ctx.closePath(); fillV(ctx, 17, 24, '#e8ecf2', 0.1, -0.3);
    ctx.beginPath(); ctx.ellipse(0, 24, 13, 3.2, 0, 0, TAU); fillV(ctx, 21, 27, '#f8fafc', 0, -0.2);
    ctx.strokeStyle = '#6a7384'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-7, 24); ctx.lineTo(0, 34); ctx.lineTo(7, 24); ctx.stroke();
    ctx.restore();
  }
  /* fronturi de undă radio care pleacă din (x,y) în direcția a */
  function waves(ctx, x, y, a, t, col, n, reach) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
    for (let i = 0; i < n; i++) { const k = ((t * 0.55 + i / n) % 1); ctx.strokeStyle = A.rgba(col, 0.75 * Math.sin(k * Math.PI)); ctx.beginPath(); ctx.arc(x, y, 8 + k * reach, a - 0.55, a + 0.55); ctx.stroke(); }
    ctx.restore();
  }
  function envelope(ctx, x, y, col, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(ctx, -11, -7.5, 22, 15, 2.5); ctx.fillStyle = sh(col, 0.15); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, -6.5); ctx.lineTo(0, 1.5); ctx.lineTo(10, -6.5); ctx.stroke();
    ctx.restore();
  }
  /* ce a sosit la bunica: un balon cu mesajul / poza, desenate */
  function arrived(ctx, x, y, kind, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-8, 22); ctx.lineTo(-14, 36); ctx.lineTo(4, 22); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    rr(ctx, -30, -24, 60, 47, 9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    if (kind === 'photo') {
      ctx.save(); rr(ctx, -23, -17, 46, 33, 3); ctx.clip();
      const g = ctx.createLinearGradient(0, -17, 0, 16); g.addColorStop(0, '#6ab0ee'); g.addColorStop(1, '#d6ecfb'); ctx.fillStyle = g; ctx.fillRect(-23, -17, 46, 33);
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(12, -7, 5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a9a56'; ctx.beginPath(); ctx.moveTo(-23, 16); ctx.quadraticCurveTo(-8, -6, 6, 8); ctx.quadraticCurveTo(14, 2, 23, 10); ctx.lineTo(23, 16); ctx.fill();
      ctx.restore(); ctx.strokeStyle = '#8a93a2'; ctx.lineWidth = 1; rr(ctx, -23, -17, 46, 33, 3); ctx.stroke();
    } else {
      ctx.strokeStyle = '#4a8a64'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [[-19, -11, 17], [-19, 0, 19], [-19, 11, 4]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, b); ctx.stroke(); });
    }
    ctx.restore();
  }
  /* ecran cu apel video: chipul celuilalt */
  function videoBubble(ctx, x, y, t, who) {
    ctx.save(); ctx.translate(x, y);
    rr(ctx, -27, -31, 54, 60, 8); ctx.fillStyle = '#20283c'; ctx.fill(); ctx.strokeStyle = '#0e1320'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); rr(ctx, -23, -27, 46, 52, 5); ctx.clip();
    const g = ctx.createLinearGradient(0, -27, 0, 25); g.addColorStop(0, who === 'kid' ? '#bfe0f4' : '#f4e3c4'); g.addColorStop(1, who === 'kid' ? '#8fbfe0' : '#e0c49a'); ctx.fillStyle = g; ctx.fillRect(-23, -27, 46, 52);
    if (who === 'kid') { ctx.fillStyle = '#3f8fd8'; ctx.beginPath(); ctx.ellipse(0, 30, 21, 14, 0, 0, TAU); ctx.fill(); window.People.head(ctx, 0, -1, 17, t, { age: 'child', hairStyle: 'short', hair: '#5a3824', mouth: 'smile', seed: 2 }); }
    else { ctx.fillStyle = '#9a5fb0'; ctx.beginPath(); ctx.ellipse(0, 31, 22, 14, 0, 0, TAU); ctx.fill(); window.People.head(ctx, 0, -1, 17, t, { age: 'elder', hairStyle: 'bun', hair: '#d9d9de', glasses: true, mouth: 'smile', seed: 7 }); }
    ctx.restore();
    ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(17, -21, 3, 0, TAU); ctx.fill();
    ctx.restore();
  }

  defineModule({
    id: 'internet', title: 'Internetul', sub: 'Cum ajunge un mesaj de la tine la bunica',
    start: function (api) {
      const ctx = api.ctx; let packets = [], kind = 'msg', sent = 0, got = 0, stream = false, slow = true;
      const r = api.row('');
      api.button(r, '💬 Trimite un mesaj', () => send('msg'));
      api.button(r, '🖼️ Trimite o poză', () => send('photo'));
      const bv = api.button(r, '📹 Apel video', () => { stream = !stream; bv.classList.toggle('on', stream); kind = 'video'; api.say('La un <b>apel video</b>, telefonul trimite fără oprire <b>zeci de imagini pe secundă</b>, fiecare tăiată în pachete. Ele zboară încontinuu, așa că bunica te vede în direct!'); });
      const bs = api.button(r, '🐢 Încetinit', () => { slow = !slow; bs.classList.toggle('on', slow); }); bs.classList.add('on');
      function send(k) { kind = k; sent = KIND[k][2]; got = 0; const n = KIND[k][2]; for (let i = 0; i < n; i++) packets.push({ u: -i * 0.035, route: i % 2, k: k, id: i }); api.say(k === 'msg' ? 'Mesajul tău e transformat în <b>cifre (0 și 1)</b> și tăiat în <b>pachete mici</b>, ca niște plicuri. Fiecare pachet are scrisă adresa bunicii. Ele pot merge pe drumuri diferite și se adună la loc pe telefonul ei!' : 'O poză e mult mai mare decât un mesaj, așa că e tăiată în <b>mult mai multe pachete</b>.'); }
      api.say('Internetul e o <b>rețea uriașă</b> de calculatoare legate între ele prin cabluri, unde radio și sateliți. Apasă <b>Trimite un mesaj</b> și urmărește drumul lui!');
      const routes = [R_CABLE, R_SAT].map((p) => A.pathSampler(p, false, 40));
      let vt = 0, pop = 0, vid = 0;

      /* peisajul: dealuri îndepărtate, iarbă, sol în secțiune, marea cu adâncime */
      function land(t) {
        const X0 = -1600, X1 = 2600;
        /* dealuri îndepărtate, desaturate */
        A.land(ctx, X0, X1, GY + 2, 1.1, 0, { shift: 300 });
        ctx.fillStyle = '#8fb09a'; ctx.beginPath(); ctx.moveTo(X0, GY); for (let x = X0; x <= X1; x += 50) ctx.lineTo(x, GY - 26 - 16 * Math.sin(x * 0.009 + 4) - 7 * Math.sin(x * 0.023 + 2)); ctx.lineTo(X1, GY); ctx.fill();
        /* solul în secțiune */
        ctx.fillStyle = '#9a6a42'; ctx.fillRect(X0, GY, X1 - X0, 1400);
        for (const [yy, ph, col] of [[500, 0, '#84563a'], [575, 2, '#6c4434'], [660, 4, '#54342e']]) { ctx.beginPath(); ctx.moveTo(X0, 1900); for (let x = X0; x <= X1; x += 40) ctx.lineTo(x, yy + 9 * Math.sin(x * 0.011 + ph) + 4 * Math.sin(x * 0.031 + ph)); ctx.lineTo(X1, 1900); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, 0, yy + 90, 0, yy - 12, { dark: 0.3, light: 0.14 }); }
        for (let i = 0; i < 30; i++) { const x = X0 + ((i * 397) % (X1 - X0)), y = GY + 34 + ((i * 131) % 220), r = 5 + (i % 4) * 2; if (A.REAL && A.ob && A.ob(ctx, 'piatra' + (i % 3 + 1), x, y, r * 2.2, 0, { ay: 0.5 })) continue; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, (i % 5) * 0.4, 0, TAU); paper(ctx, ['#d9b98a', '#b88a66', '#c9a0a0'][i % 3], x - r, y - r, x + r, y + r, 1.6); }
        /* un vierme și un os, printre cabluri */
        if (!(A.REAL && A.ob && A.ob(ctx, 'vierme', 195, 488, 56, 0))) { ctx.lineCap = 'round'; for (const [c, w] of [[INK, 11], ['#f48aa8', 7]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const wx = 168 + i * 4.4, wy = 478 + Math.sin(i * 0.9 + t * 1.6) * 4.5; i ? ctx.lineTo(wx, wy) : ctx.moveTo(wx, wy); } ctx.stroke(); } face(ctx, 221, 477 + Math.sin(12 * 0.9 + t * 1.6) * 4.5, 2.4); ctx.lineCap = 'butt'; }
        /* marea: bazinul și apa */
        const bed = [[566, GY], [588, 462], [620, 508], [662, 560], [735, 560], [782, 508], [806, 462], [816, GY]];
        ctx.save(); ctx.beginPath(); ctx.moveTo(566, GY); A.smoothPath(ctx, bed, false); ctx.closePath();
        ctx.fillStyle = '#3fa0c8'; ctx.fill(); ctx.clip();
        for (const [yy, col] of [[476, '#2f84b8'], [518, '#22649c']]) { ctx.beginPath(); ctx.moveTo(540, 600); for (let x = 540; x <= 840; x += 8) ctx.lineTo(x, yy + 3 * Math.sin(x * 0.06 + t * 0.8 + yy)); ctx.lineTo(840, 600); ctx.fillStyle = col; ctx.fill(); }
        /* raze de lumină blânde și valuri la suprafață */
        ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(610 + i * 62, GY); ctx.lineTo(634 + i * 62, GY); ctx.lineTo(606 + i * 62, 560); ctx.lineTo(590 + i * 62, 560); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 560; x <= 822; x += 6) { const y = GY + 2.2 + 1.6 * Math.sin(x * 0.11 + t * 1.6); x === 560 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
        ctx.restore();
        if (!A.REAL) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); A.smoothPath(ctx, bed, false); ctx.stroke(); }
        /* peștii se uită la cablu */
        for (const [k, yy, col, sp, r] of [[0, 468, '#f08a2e', 0.5, 9], [1, 500, '#ffc23d', -0.36, 8]]) { const ph = t * sp + k * 2, fx = 692 + Math.sin(ph) * (k ? 44 : 62), dir = Math.cos(ph) * sp > 0 ? 1 : -1; ctx.save(); ctx.translate(fx, yy + Math.sin(t * 1.3 + k) * 3); if (A.REAL && window.CreatureH) { window.CreatureH('fish', ctx, 0, 8, 17, t, { face: dir }); ctx.restore(); continue; } ctx.scale(dir, 1); ctx.beginPath(); ctx.moveTo(r * 1.4, 0); ctx.quadraticCurveTo(0, -r * 1.2, -r, 0); ctx.lineTo(-r * 2, -r * 0.8); ctx.lineTo(-r * 2, r * 0.8); ctx.lineTo(-r, 0); ctx.quadraticCurveTo(0, r * 1.2, r * 1.4, 0); ctx.closePath(); paper(ctx, col, -r, -r, r, r, 2); ctx.beginPath(); ctx.arc(r * 0.6, -r * 0.15, 2.2, 0, TAU); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
        /* nisip pe fund */
        ctx.strokeStyle = '#d9c08a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); A.smoothPath(ctx, bed.slice(2, 6).map((p) => [p[0], p[1] - 1]), false); ctx.stroke(); ctx.lineCap = 'butt';
        /* iarba (două maluri) */
        for (const [a, b] of [[X0, 568], [814, X1]]) {
          if (A.REAL) { A.field(ctx, a, b, GY - 14, GY + 10, 0.5, 0); continue; }
          ctx.fillStyle = '#6fae52'; ctx.fillRect(a, GY - 14, b - a, 22);
          ctx.fillStyle = '#467a3a'; ctx.fillRect(a, GY + 6, b - a, 3);
        }
        ctx.strokeStyle = 'rgba(60,110,50,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = X0 + ((i * 211) % (X1 - X0)); if (x > 560 && x < 822) continue; const y = GY - 9 + (i % 4) * 4; ctx.moveTo(x - 3, y); ctx.lineTo(x - 4, y - 5); ctx.moveTo(x, y); ctx.lineTo(x, y - 6); ctx.moveTo(x + 3, y); ctx.lineTo(x + 4, y - 5); } ctx.stroke();
      }

      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600), fsz = (px) => Math.max(px, 12 / v.k), F = fsz(14), LB = A.LABEL_BG; ctx.save(); v.apply(ctx);
          const sp = slow ? 0.14 : 0.9; vt += dt;
          A.cloud(ctx, 150 + Math.sin(t * 0.05) * 20, 90, 34, 0.85); A.cloud(ctx, 400 + Math.sin(t * 0.04 + 2) * 20, 150, 24, 0.75); A.cloud(ctx, 960 + Math.sin(t * 0.045 + 4) * 20, 120, 30, 0.8);
          land(t);
          /* cablurile: fibra din oraș (îngropată) și cablul gros de pe fundul mării */
          const cable = (pts, w, col) => { ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; for (const [c, q] of [[INK, w + 5], [col, w]]) { ctx.beginPath(); A.smoothPath(ctx, pts, false); ctx.strokeStyle = c; ctx.lineWidth = q; ctx.stroke(); } ctx.restore(); };
          cable(CITY, 5, '#ffc23d'); cable(SEA, 7, '#e8553c');
          ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 9]); ctx.beginPath(); A.smoothPath(ctx, SEA, false); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = '#30343e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(820, 438); ctx.lineTo(820, GY - 4); ctx.stroke();
          /* legăturile radio (prin aer), discrete */
          ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 8]); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(DISH[0], DISH[1] - 12); ctx.lineTo(SAT[0] - 2, SAT[1] + 36); ctx.moveTo(SAT[0] + 6, SAT[1] + 36); ctx.lineTo(TDISH[0], TDISH[1] - 8); ctx.stroke(); ctx.restore();

          /* casa copilului, cu routerul la fereastră */
          house(ctx, 150, 150, 124, 52, '#f0dcb4', '#b8553e', { chimney: 0.7, box: [168, GY - 42, 68] });
          if (!A.obImg('casa_m')) { door(ctx, 248, 38, 88, '#7a5236'); win(ctx, 172, GY - 100, 60, 52, true); mullion(ctx, 172, GY - 100, 60, 52); ctx.fillStyle = '#c9a070'; ctx.fillRect(172, ROUTER[1] + 12, 60, 3); } router(ctx, ROUTER[0], ROUTER[1] + 1, t);
          waves(ctx, ROUTER[0], ROUTER[1] - 6, Math.atan2(TAB[1] - ROUTER[1], TAB[0] - ROUTER[0]), t, '#2f7fe0', 3, 60);
          /* dulapul de stradă cu fibra orașului */
          cabinet(ctx, 330);
          ctx.strokeStyle = '#f0a232'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(330, 490); ctx.lineTo(330, GY + 6); ctx.stroke();
          window.Creatures.draw('tree', ctx, 388, GY - 2, 78, t, { seed: 3 });
          dataCenter(ctx, t, packets.length > 0);
          waves(ctx, DISH[0] + 2, DISH[1] - 14, -Math.PI / 2 + 0.25, t, '#ffffff', 2, 34);
          satellite(ctx, SAT[0], SAT[1], t);
          /* malul bunicii: antena de telefonie și casa */
          house(ctx, 862, 150, 118, 48, '#e6e9d8', '#5f7a94', { chimney: 0.25, box: [876, GY - 40, 56] });
          if (!A.obImg('casa_m2')) { door(ctx, 952, 38, 88, '#3f6a5a'); win(ctx, 880, GY - 94, 48, 48, false); mullion(ctx, 880, GY - 94, 48, 48); }
          tower(ctx, 820, TOP[1]);
          waves(ctx, TOP[0], TOP[1] + 8, Math.atan2(GPHONE[1] - TOP[1], GPHONE[0] - TOP[0]), t, '#2f7fe0', 3, 70);

          /* copilul, pe bancă, cu tableta */
          const sy = GY - 26;
          ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(66, sy + 4); ctx.lineTo(64, GY - 2); ctx.moveTo(124, sy + 4); ctx.lineTo(126, GY - 2); ctx.stroke(); ctx.lineCap = 'butt';
          rr(ctx, 56, sy, 78, 7, 3); fillV(ctx, sy, sy + 7, '#b98a56', 0.2, -0.25);
          A.groundShadow(ctx, 96, GY, 50, 6, 0.25);
          const kd = window.People.draw(ctx, 92, sy, 94, t, { age: 'child', pose: 'sit', seed: 2, hair: '#5a3824', hairStyle: 'short', shirt: '#3f8fd8', pants: '#3d4a6a', shoes: '#e8e8ee', reachL: [TAB[0] - 6, TAB[1] + 8], reachR: [TAB[0] + 3, TAB[1] + 10], look: [0.6, 0.55], mouth: 'smile' });
          ctx.save(); ctx.translate(TAB[0], TAB[1]); ctx.rotate(-0.42);
          rr(ctx, -12, -16, 24, 32, 3.5); fillH(ctx, -12, 12, '#3a4254', 0.25, -0.3); rr(ctx, -9.5, -13.5, 19, 27, 2); ctx.fillStyle = stream ? '#f4e3c4' : '#9fd0f4'; ctx.fill();
          ctx.restore();
          /* bunica, în fața casei, cu telefonul */
          A.groundShadow(ctx, 922, GY + 1, 34, 5, 0.25);
          window.People.draw(ctx, 922, GY, 128, t, { age: 'elder', flip: true, turn: 0.55, seed: 7, glasses: true, hair: '#d9d9de', hairStyle: 'bun', shirt: '#9a5fb0', sleeve: 'long', skirt: true, pants: '#5a4a72', shoes: '#4a3a34', reachL: [GPHONE[0] + 2, GPHONE[1] + 9], look: [-0.6, 0.35], mouth: 'smile' });
          ctx.save(); ctx.translate(GPHONE[0], GPHONE[1]); ctx.rotate(0.2); rr(ctx, -6, -11, 12, 22, 2.5); fillH(ctx, -6, 6, '#2c3242', 0.3, -0.3); rr(ctx, -4.3, -9, 8.6, 18, 1.5); ctx.fillStyle = stream ? '#bfe0f4' : '#8fd0a8'; ctx.fill(); ctx.restore();

          /* pachetele */
          if (stream && Math.random() < dt * 10) packets.push({ u: 0, route: Math.random() < 0.5 ? 0 : 1, k: 'video', id: 0 });
          for (const p of packets) { p.u += dt * sp; if (p.u >= 1 && !p.done) { p.done = true; if (p.k !== 'video') got++; } if (p.u < 0 || p.done) continue; const q = routes[p.route].at(p.u); envelope(ctx, q.x, q.y - 3, KIND[p.k][3], Math.min(1, p.u * 30, (1 - p.u) * 30) * (1.15 + 0.06 * Math.sin(vt * 6 + p.id))); }
          packets = packets.filter((p) => !p.done || p.k !== 'video');
          if (packets.length > 300) packets.splice(0, packets.length - 300);

          /* apel video: fiecare îl vede pe celălalt */
          vid = A.damp(vid, stream ? 1 : 0, 6, dt);
          if (vid > 0.02) { ctx.save(); ctx.globalAlpha = vid; videoBubble(ctx, 60, GY - 150, t, 'gran'); videoBubble(ctx, 968, GY - 215, t, 'kid'); ctx.restore(); }
          /* ce a sosit la bunica */
          const done = sent > 0 && got >= sent && kind !== 'video'; pop = A.damp(pop, done ? 1 : 0, 7, dt);
          if (pop > 0.02 && !stream) arrived(ctx, 968, GY - 215, kind, pop);

          /* etichete */
          const lab = (s, x, y, tx, ty, al) => A.label(ctx, s, x, y, { size: F, bg: LB, tx: tx, ty: ty, align: al });
          const r1 = GY + 38, r2 = r1 + Math.max(50, F * 1.85), r3 = r2 + Math.max(35, F * 1.55), r4 = r3 + Math.max(27, F * 1.3);
          lab('tu, cu tableta', 6, r1, undefined, undefined, 'left');
          lab('bunica, cu telefonul', 994, r1, undefined, undefined, 'right');
          lab('routerul Wi-Fi', 6, GY - 222, ROUTER[0], ROUTER[1] - 14, 'left');
          lab('cablul din oraș', 330, r2, 330, 494);
          lab('cablu sub mare', 700, r2, 700, 556);
          lab('centrul de date', 470, GY - 172 - F, 470, GY - 118);
          lab('satelit', SAT[0], SAT[1] + 46 + F * 0.9);
          lab('antena de telefonie', 994, TOP[1] - 34 - F, TOP[0] + 4, TOP[1] - 14, 'right');
          /* contorul pachetelor sosite */
          if (sent) { const k = got / sent, pw = F * 11.5, phh = F * 4.2; A.panel(ctx, 8, 14, pw, phh, { r: 12 }); A.text(ctx, 'pachete sosite: ' + got + '/' + sent, 8 + pw / 2, 14 + phh * 0.33, { size: F * 0.95 }); A.meter(ctx, 8 + F, 14 + phh * 0.62, pw - 2 * F, F * 0.8, k, KIND[kind][3]); }
          A.text(ctx, '0110 1001 0111 …', 330, r3, { size: fsz(16), color: 'rgba(160,255,200,0.85)' });
          A.text(ctx, slow ? '(încetinit: în realitate drumul durează mai puțin de o secundă!)' : 'viteză reală: aproape cât lumina', 500, r4, { size: F, color: 'rgba(255,255,255,0.9)' });
          ctx.restore();
        }
      };
    }
  });
})();
