/* Modul: Viața pe Stația Spațială */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;
  const SUIT = '#3a66b0';
  const CREW = { age: 'adult', shirt: SUIT, pants: SUIT, sleeve: 'long', shoes: '#f2f1ec', hairStyle: 'short', hair: '#4a2e1a', seed: 1 };
  const ink = A.ink;

  /* bară (mâner, tijă) cu volum */
  function bar(c, x0, y0, x1, y1, w, col) {
    c.save(); c.lineCap = 'round';
    c.strokeStyle = ink(col); c.lineWidth = w + Math.max(1.5, w * 0.25); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = Math.max(1, w * 0.25); c.beginPath(); c.moveTo(x0 - w * 0.18, y0 - w * 0.2); c.lineTo(x1 - w * 0.18, y1 - w * 0.2); c.stroke();
    c.restore();
  }
  function box3(c, x, y, w, h, r, col, lw) {
    A.roundRectPath(c, x, y, w, h, r); const g = c.createLinearGradient(x, y, x + w * 0.4, y + h); g.addColorStop(0, A.shade(col, 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, A.shade(col, -0.25));
    c.fillStyle = g; c.fill(); c.strokeStyle = ink(col); c.lineWidth = lw || 1; c.stroke();
  }
  function screw(c, x, y, r) { c.fillStyle = '#98a1b0'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(60,68,84,0.7)'; c.lineWidth = Math.max(0.6, r * 0.3); c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.3); c.lineTo(x + r * 0.6, y + r * 0.3); c.stroke(); }
  /* laptop / ecran prins de perete */
  function screen(c, x, y, w, h, col, lw) {
    box3(c, x, y, w, h, h * 0.08, '#2c313c', lw);
    c.fillStyle = '#0f1a2c'; c.fillRect(x + w * 0.06, y + h * 0.09, w * 0.88, h * 0.82);
    c.fillStyle = col; c.fillRect(x + w * 0.1, y + h * 0.16, w * 0.5, h * 0.09);
    c.strokeStyle = col; c.lineWidth = Math.max(1, h * 0.03); c.beginPath(); for (let i = 0; i <= 8; i++) { const px = x + w * (0.1 + i * 0.1), py = y + h * (0.62 - 0.14 * Math.sin(i * 1.3) - 0.01 * i); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 3; i++) c.fillRect(x + w * 0.66, y + h * (0.18 + i * 0.1), w * 0.24, h * 0.04);
  }
  /* sac de depozitare alb, cu chingi */
  function bag(c, x, y, w, h, lw) {
    box3(c, x, y, w, h, h * 0.16, '#eceae2', lw);
    c.strokeStyle = '#3f67a8'; c.lineWidth = Math.max(1.5, h * 0.07); c.beginPath(); c.moveTo(x + w * 0.28, y + 1); c.lineTo(x + w * 0.28, y + h - 1); c.moveTo(x + w * 0.72, y + 1); c.lineTo(x + w * 0.72, y + h - 1); c.stroke();
    c.fillStyle = '#f7f6f2'; c.fillRect(x + w * 0.38, y + h * 0.36, w * 0.24, h * 0.26); c.strokeStyle = 'rgba(90,96,110,0.6)'; c.lineWidth = 1; c.strokeRect(x + w * 0.38, y + h * 0.36, w * 0.24, h * 0.26);
  }

  /* interiorul modulului, în secțiune (static → cache) */
  function paintInterior(c, W, H, G) {
    const U = G.U, yc = G.yc, yf = G.yf, x0 = G.x0, x1 = G.x1, lw = Math.max(1, U * 0.006), bw = x1 - x0, bh = yf - yc;
    /* peretele din spate */
    let g = c.createLinearGradient(0, yc, 0, yf); g.addColorStop(0, '#cfd4dc'); g.addColorStop(0.18, '#e8ebf0'); g.addColorStop(0.8, '#e1e4ea'); g.addColorStop(1, '#c2c8d2');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const pw = Math.max(90, U * 0.66), ym = (yc + yf) / 2, xs = ((x0 % pw) + pw) % pw - pw;
    for (let i = 0, x = xs; x < W; x += pw, i++) {
      for (let r = 0; r < 2; r++) {
        const py = r ? ym : yc, ph = bh / 2, m = U * 0.016;
        A.roundRectPath(c, x + m, py + m, pw - m * 2, ph - m * 2, U * 0.03);
        const pg = c.createLinearGradient(x, py, x + pw, py + ph); pg.addColorStop(0, 'rgba(255,255,255,0.4)'); pg.addColorStop(1, 'rgba(160,170,186,0.16)'); c.fillStyle = pg; c.fill();
        c.strokeStyle = 'rgba(112,122,142,0.55)'; c.lineWidth = lw; c.stroke();
        for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) screw(c, x + m * 2.6 + sx * (pw - m * 5.2), py + m * 2.6 + sy * (ph - m * 5.2), Math.max(1.4, U * 0.008));
        const k = ((i * 5 + r * 3) % 7 + 7) % 7, ix = x + pw * 0.2, iy = py + ph * 0.3, iw = pw * 0.6, ih = ph * 0.4;
        if (k === 0) { box3(c, ix, iy, iw, ih, U * 0.02, '#b3bac6', lw); c.strokeStyle = 'rgba(60,68,84,0.6)'; c.lineWidth = Math.max(1, ih * 0.035); c.beginPath(); for (let j = 1; j < 7; j++) { c.moveTo(ix + iw * 0.1, iy + ih * j / 7); c.lineTo(ix + iw * 0.9, iy + ih * j / 7); } c.stroke(); }
        else if (k === 2) bag(c, ix, iy + ih * 0.1, iw, ih * 0.8, lw);
        else if (k === 4) { for (let j = 0; j < 3; j++) { box3(c, ix, iy + j * ih * 0.36, iw, ih * 0.3, U * 0.012, '#dfe2e8', lw); bar(c, ix + iw * 0.35, iy + j * ih * 0.36 + ih * 0.15, ix + iw * 0.65, iy + j * ih * 0.36 + ih * 0.15, Math.max(2, U * 0.012), '#8d96a6'); } }
        else if (k === 5) { c.fillStyle = '#f2c94c'; A.roundRectPath(c, ix + iw * 0.15, iy + ih * 0.3, iw * 0.7, ih * 0.3, 3); c.fill(); c.strokeStyle = ink('#f2c94c'); c.lineWidth = lw; c.stroke(); c.fillStyle = 'rgba(60,50,20,0.7)'; for (let j = 0; j < 2; j++) c.fillRect(ix + iw * 0.22, iy + ih * (0.37 + j * 0.1), iw * (0.56 - j * 0.2), ih * 0.04); }
      }
    }
    /* tavanul și podeaua: dulapuri cu echipamente (rack-uri) */
    const band = (ya, yb, top) => {
      const bg = c.createLinearGradient(0, ya, 0, yb); bg.addColorStop(0, top ? '#8e97a7' : '#b4bbc8'); bg.addColorStop(1, top ? '#b4bbc8' : '#8b94a4'); c.fillStyle = bg; c.fillRect(0, ya, W, yb - ya);
      const rw = Math.max(70, U * 0.5), hh = Math.min(yb - ya, U * 0.34), yy = top ? yb - hh : ya;
      for (let i = 0, x = xs + pw * 0.2; x < W; x += rw, i++) {
        box3(c, x + 3, yy + hh * 0.14, rw - 6, hh * 0.72, U * 0.02, '#c9cfd9', lw);
        if (top && i % 2 === 0) { A.roundRectPath(c, x + rw * 0.14, yy + hh * 0.34, rw * 0.72, hh * 0.3, hh * 0.1); c.fillStyle = '#fff6dc'; c.fill(); c.strokeStyle = '#b9b294'; c.lineWidth = lw; c.stroke(); }
        else if (i % 3 === 1) { for (let j = 0; j < 4; j++) { c.fillStyle = ['#5fbf7a', '#e8b54a', '#5fbf7a', '#d9645a'][j]; c.beginPath(); c.arc(x + rw * (0.2 + j * 0.09), yy + hh * 0.36, Math.max(1.6, U * 0.01), 0, TAU); c.fill(); } c.fillStyle = 'rgba(60,68,84,0.5)'; c.fillRect(x + rw * 0.2, yy + hh * 0.52, rw * 0.6, hh * 0.05); c.fillRect(x + rw * 0.2, yy + hh * 0.64, rw * 0.42, hh * 0.05); }
        else { bar(c, x + rw * 0.3, yy + hh * 0.5, x + rw * 0.7, yy + hh * 0.5, Math.max(2, U * 0.014), '#8d96a6'); }
      }
      const ye = top ? yb : ya; c.fillStyle = '#5f6878'; c.fillRect(0, ye - (top ? U * 0.012 : 0), W, U * 0.012); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(0, ye + (top ? 0 : -U * 0.012 - 1.5), W, 1.5);
    };
    band(0, yc, true); band(yf, H, false);
    /* umbră blândă sub tavan */
    g = c.createLinearGradient(0, yc, 0, yc + U * 0.12); g.addColorStop(0, 'rgba(40,50,70,0.22)'); g.addColorStop(1, 'rgba(40,50,70,0)'); c.fillStyle = g; c.fillRect(0, yc, W, U * 0.12);
    /* mânere albastre de-a lungul pereților */
    const hl = Math.max(50, U * 0.42), hw = Math.max(3, U * 0.022);
    for (let x = xs + pw * 0.5; x < W; x += hl * 1.9) for (const yy of [yc + U * 0.06, yf - U * 0.06]) {
      bar(c, x, yy, x, yy + (yy < ym ? -1 : 1) * U * 0.05, hw * 0.7, '#7d8696'); bar(c, x + hl, yy, x + hl, yy + (yy < ym ? -1 : 1) * U * 0.05, hw * 0.7, '#7d8696');
      bar(c, x - hw, yy, x + hl + hw, yy, hw, '#2f5fb5');
    }
    /* cabluri prinse în cleme */
    const cab = (xa, xb, y, col, w) => { const n = Math.max(2, Math.round((xb - xa) / (U * 0.5))), pts = []; for (let i = 0; i <= n; i++) { const x = lerp(xa, xb, i / n); pts.push([x, y]); if (i < n) pts.push([x + (xb - xa) / n / 2, y + U * 0.035]); } A.tube(c, pts, w, col, { gloss: 0.2 }); for (let i = 0; i <= n; i++) { c.fillStyle = '#7d8696'; c.fillRect(lerp(xa, xb, i / n) - w * 0.6, y - w, w * 1.2, w * 2); } };
    cab(x0 + bw * 0.04, x0 + bw * 0.62, yc + U * 0.15, '#d9d4c6', Math.max(2.5, U * 0.013)); cab(x0 + bw * 0.3, x1 + U * 0.6, yc + U * 0.19, '#c2553f', Math.max(2, U * 0.009));
    /* laptop pe braț, lângă peretele din stânga */
    const lx = x0 + bw * 0.07, ly = yc + bh * 0.27, lwd = Math.max(54, U * 0.3);
    bar(c, lx + lwd * 0.5, yc + 2, lx + lwd * 0.5, ly + 2, Math.max(3, U * 0.016), '#6d7686'); screen(c, lx, ly, lwd, lwd * 0.64, '#58b0f0', lw);
    box3(c, lx - lwd * 0.04, ly + lwd * 0.66, lwd * 1.08, lwd * 0.12, 3, '#c4cad4', lw);
    /* rama hubloului */
    const P = G.port; c.beginPath(); c.arc(P.x, P.y, P.r * 1.3, 0, TAU); g = c.createLinearGradient(P.x - P.r, P.y - P.r, P.x + P.r, P.y + P.r); g.addColorStop(0, '#f1f3f6'); g.addColorStop(0.5, '#aab2bf'); g.addColorStop(1, '#6f7888'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4f5868'; c.lineWidth = lw; c.stroke();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.2; screw(c, P.x + Math.cos(a) * P.r * 1.15, P.y + Math.sin(a) * P.r * 1.15, Math.max(1.5, P.r * 0.05)); }
    c.beginPath(); c.arc(P.x, P.y, P.r * 1.02, 0, TAU); c.fillStyle = '#2b313d'; c.fill();
  }
  /* Pământul văzut prin hublou */
  function porthole(ctx, P, at) {
    const r = P.r; ctx.save(); ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#05070f'; ctx.fillRect(P.x - r, P.y - r, r * 2, r * 2);
    const ey = P.y + r * 2.15, er = r * 2.5; let g = ctx.createRadialGradient(P.x - r * 0.4, ey - er, r * 0.2, P.x, ey, er); g.addColorStop(0, '#4f9be2'); g.addColorStop(1, '#17569c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(P.x, ey, er, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(P.x, ey, er, 0, TAU); ctx.clip();
    for (let i = 0; i < 5; i++) { const u = ((i * 0.31 + at * 0.03) % 1.5) - 0.25, x = P.x - r + u * r * 2, y = P.y + r * (0.05 + (i % 3) * 0.28); if (i % 2) { ctx.fillStyle = '#5f9d55'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.42, r * 0.13, 0.1, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.12, r * 0.34, r * 0.06, -0.1, 0, TAU); ctx.ellipse(x + r * 0.05, y + r * 0.2, r * 0.2, r * 0.045, 0.1, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(150,205,255,0.7)'; ctx.lineWidth = Math.max(1.5, r * 0.05); ctx.beginPath(); ctx.arc(P.x, ey, er, 0, TAU); ctx.stroke();
    /* reflexul sticlei */
    ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.beginPath(); ctx.moveTo(P.x - r, P.y - r * 0.2); ctx.lineTo(P.x - r * 0.1, P.y - r); ctx.lineTo(P.x + r * 0.25, P.y - r); ctx.lineTo(P.x - r, P.y + r * 0.35); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#1c212b'; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.beginPath(); ctx.arc(P.x, P.y, r, 0, TAU); ctx.stroke();
  }

  /* ---------- obiectele care plutesc (s = mărimea de bază) ---------- */
  function drawThing(ctx, it, x, y, s, t) {
    const lw = Math.max(1, s * 0.035);
    ctx.save(); ctx.translate(x, y); ctx.rotate(it.a); ctx.lineJoin = 'round';
    if (it.k === 'pencil') {
      const h = s * 0.15; let g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#ffe07a'); g.addColorStop(0.45, '#f5c12e'); g.addColorStop(1, '#c08a12');
      ctx.fillStyle = g; ctx.fillRect(-s * 0.85, -h, s * 1.45, h * 2); ctx.strokeStyle = 'rgba(140,96,10,0.55)'; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(-s * 0.85, -h * 0.3); ctx.lineTo(s * 0.6, -h * 0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.6, -h); ctx.lineTo(s * 1.02, 0); ctx.lineTo(s * 0.6, h); ctx.closePath(); g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#f6dcb4'); g.addColorStop(1, '#c99a66'); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 0.9, -h * 0.3); ctx.lineTo(s * 1.02, 0); ctx.lineTo(s * 0.9, h * 0.3); ctx.closePath(); ctx.fillStyle = '#3a3a40'; ctx.fill();
      g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#e6e9ee'); g.addColorStop(1, '#8a92a0'); ctx.fillStyle = g; ctx.fillRect(-s * 1.0, -h, s * 0.16, h * 2);
      A.roundRectPath(ctx, -s * 1.2, -h, s * 0.22, h * 2, h * 0.6); g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#ffb0bd'); g.addColorStop(1, '#d9687c'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = ink('#f5c12e'); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-s * 1.0, -h); ctx.lineTo(s * 0.6, -h); ctx.lineTo(s * 1.02, 0); ctx.lineTo(s * 0.6, h); ctx.lineTo(-s * 1.0, h); ctx.stroke();
    } else if (it.k === 'apple') {
      const r = s * 0.46; ctx.beginPath(); ctx.moveTo(0, -r * 0.72); ctx.bezierCurveTo(r * 0.5, -r * 1.15, r * 1.2, -r * 0.7, r * 1.0, r * 0.15); ctx.bezierCurveTo(r * 0.85, r * 0.95, r * 0.3, r * 1.1, 0, r * 0.92); ctx.bezierCurveTo(-r * 0.3, r * 1.1, -r * 0.85, r * 0.95, -r * 1.0, r * 0.15); ctx.bezierCurveTo(-r * 1.2, -r * 0.7, -r * 0.5, -r * 1.15, 0, -r * 0.72); ctx.closePath();
      const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.25); g.addColorStop(0, '#f47a6a'); g.addColorStop(0.45, '#d9343c'); g.addColorStop(1, '#8e1a26'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6e1420'; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = 'rgba(90,20,24,0.45)'; ctx.beginPath(); ctx.ellipse(0, -r * 0.68, r * 0.3, r * 0.1, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.3, r * 0.14, r * 0.3, 0.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = Math.max(1.5, r * 0.11); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -r * 0.68); ctx.quadraticCurveTo(r * 0.02, -r * 1.05, r * 0.16, -r * 1.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 1.02); ctx.quadraticCurveTo(r * 0.45, -r * 1.5, r * 0.85, -r * 1.2); ctx.quadraticCurveTo(r * 0.5, -r * 0.9, r * 0.1, -r * 1.02); ctx.closePath(); ctx.fillStyle = '#5aa846'; ctx.fill(); ctx.strokeStyle = ink('#5aa846'); ctx.lineWidth = lw * 0.8; ctx.stroke();
    } else if (it.k === 'can') {                                             /* tableta */
      const w = s * 1.25, h = s * 0.86; box3(ctx, -w / 2, -h / 2, w, h, s * 0.09, '#30353f', lw);
      const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#3d6fb6'); g.addColorStop(1, '#1c3766'); ctx.fillStyle = g; ctx.fillRect(-w * 0.44, -h * 0.4, w * 0.88, h * 0.8);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(-w * 0.38, -h * 0.3, w * 0.34, h * 0.1); ctx.fillStyle = 'rgba(255,255,255,0.45)'; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.38, -h * 0.1 + i * h * 0.13, w * (0.5 - i * 0.1), h * 0.06);
      ctx.fillStyle = '#f2b84a'; A.roundRectPath(ctx, w * 0.14, -h * 0.12, w * 0.24, h * 0.4, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(-w * 0.44, -h * 0.4); ctx.lineTo(w * 0.1, -h * 0.4); ctx.lineTo(-w * 0.44, h * 0.3); ctx.closePath(); ctx.fill();
    } else if (it.k === 'candy') {                                           /* picătură de apă */
      const r = s * (0.15 + 0.03 * Math.sin(it.c.length + it.a)); const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r); g.addColorStop(0, 'rgba(235,248,255,0.95)'); g.addColorStop(0.5, 'rgba(120,190,245,0.75)'); g.addColorStop(1, 'rgba(40,115,200,0.85)');
      ctx.rotate(-it.a); ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + 0.06 * Math.sin(t * 3 + it.a)), r * (1 - 0.06 * Math.sin(t * 3 + it.a)), 0, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(30,90,170,0.7)'; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-r * 0.38, -r * 0.42, r * 0.22, r * 0.12, -0.6, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0.5, 1.5); ctx.stroke();
    } else if (it.k === 'book') {
      const w = s * 1.0, h = s * 0.74, d = s * 0.1;
      ctx.fillStyle = '#f3efe4'; ctx.beginPath(); ctx.moveTo(-w / 2 + d, -h / 2 + d); ctx.lineTo(w / 2 + d, -h / 2 + d); ctx.lineTo(w / 2 + d, h / 2 + d); ctx.lineTo(-w / 2 + d, h / 2 + d); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#9a927e'; ctx.lineWidth = lw * 0.7; ctx.stroke();
      ctx.beginPath(); for (let i = 1; i < 4; i++) { ctx.moveTo(w / 2 + d * i / 4, -h / 2 + d * i / 4 + 2); ctx.lineTo(w / 2 + d * i / 4, h / 2 + d * i / 4); ctx.moveTo(-w / 2 + d * i / 4 + 2, h / 2 + d * i / 4); ctx.lineTo(w / 2 + d * i / 4, h / 2 + d * i / 4); } ctx.stroke();
      box3(ctx, -w / 2, -h / 2, w, h, s * 0.03, '#7a52c8', lw); ctx.fillStyle = A.shade('#7a52c8', -0.3); ctx.fillRect(-w / 2, -h / 2, w * 0.1, h);
      ctx.fillStyle = '#f4d77a'; ctx.beginPath(); ctx.arc(w * 0.08, -h * 0.08, h * 0.16, 0, TAU); ctx.fill(); ctx.strokeStyle = '#f4d77a'; ctx.lineWidth = Math.max(1, s * 0.025); ctx.beginPath(); ctx.ellipse(w * 0.08, -h * 0.08, h * 0.3, h * 0.09, -0.4, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-w * 0.2, h * 0.24, w * 0.56, h * 0.07);
    } else {                                                                  /* lingura */
      let g = ctx.createLinearGradient(0, -s * 0.06, 0, s * 0.06); g.addColorStop(0, '#f1f3f6'); g.addColorStop(1, '#8b93a1');
      ctx.beginPath(); ctx.moveTo(-s * 0.75, -s * 0.05); ctx.quadraticCurveTo(-s * 0.2, -s * 0.03, s * 0.2, -s * 0.03); ctx.lineTo(s * 0.2, s * 0.03); ctx.quadraticCurveTo(-s * 0.2, s * 0.03, -s * 0.75, s * 0.05); ctx.quadraticCurveTo(-s * 0.82, 0, -s * 0.75, -s * 0.05); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#59616f'; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 0.4, 0, s * 0.26, s * 0.16, 0, 0, TAU); g = ctx.createRadialGradient(s * 0.32, -s * 0.06, s * 0.02, s * 0.4, 0, s * 0.27); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#b9c0cb'); g.addColorStop(1, '#727a88'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(70,78,92,0.5)'; ctx.beginPath(); ctx.ellipse(s * 0.41, s * 0.01, s * 0.19, s * 0.1, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  /* bilă de apă care tremură */
  function waterBall(ctx, x, y, r, t) {
    ctx.save(); A.blob(ctx, x, y, r, t * 2.2, { amp: 0.07, points: 10 });
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.05, x, y, r * 1.1); g.addColorStop(0, 'rgba(236,249,255,0.95)'); g.addColorStop(0.45, 'rgba(128,196,248,0.7)'); g.addColorStop(0.85, 'rgba(52,128,212,0.8)'); g.addColorStop(1, 'rgba(30,96,180,0.9)');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(28,90,170,0.75)'; ctx.lineWidth = Math.max(1, r * 0.035); ctx.stroke(); ctx.clip();
    /* imaginea răsturnată a camerei, văzută prin apă (ca printr-o lupă) */
    ctx.fillStyle = 'rgba(235,240,246,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.5, r * 0.75, r * 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(20,70,150,0.25)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.55, r * 0.8, r * 0.25, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.1, -0.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0.4, 1.3); ctx.stroke();
  }
  function tortilla(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.78);
    ctx.beginPath(); ctx.arc(0, r * 0.08, r, 0, TAU); ctx.fillStyle = '#b98f52'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#f8e8be'); g.addColorStop(1, '#e2c588'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#a8804a'; ctx.lineWidth = Math.max(1, r * 0.04); ctx.stroke();
    for (let i = 0; i < 9; i++) { const a = i * 2.4, d = r * (0.2 + (i * 0.37) % 0.6); ctx.fillStyle = 'rgba(176,120,56,' + (0.35 + (i % 3) * 0.12) + ')'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * (0.06 + (i % 3) * 0.03), r * (0.04 + (i % 2) * 0.03), a, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function pouch(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    /* paiul cu clemă */
    ctx.strokeStyle = '#8a93a2'; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -s * 0.48); ctx.lineTo(s * 0.12, -s * 0.95); ctx.stroke(); ctx.strokeStyle = '#f4f6f9'; ctx.lineWidth = s * 0.07; ctx.stroke();
    ctx.fillStyle = '#3f67a8'; ctx.fillRect(-s * 0.06, -s * 0.62, s * 0.2, s * 0.08);
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.5); ctx.lineTo(s * 0.3, -s * 0.5); ctx.quadraticCurveTo(s * 0.42, 0, s * 0.34, s * 0.5); ctx.lineTo(-s * 0.34, s * 0.5); ctx.quadraticCurveTo(-s * 0.42, 0, -s * 0.3, -s * 0.5); ctx.closePath();
    const g = ctx.createLinearGradient(-s * 0.4, 0, s * 0.4, 0); g.addColorStop(0, '#e9edf2'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(0.6, '#c2c9d4'); g.addColorStop(1, '#98a1af'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6c7584'; ctx.lineWidth = Math.max(1, s * 0.035); ctx.stroke();
    A.roundRectPath(ctx, -s * 0.24, -s * 0.12, s * 0.48, s * 0.44, s * 0.04); ctx.fillStyle = '#f39a3d'; ctx.fill(); ctx.strokeStyle = ink('#f39a3d'); ctx.stroke();
    ctx.fillStyle = '#fbe3bd'; ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.12, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(110,120,136,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.4); ctx.lineTo(s * 0.3, -s * 0.4); ctx.stroke();
    ctx.restore();
  }

  const ACT = {
    float: ['🧑‍🚀 Plutim!', 'Pe Stația Spațială totul <b>plutește</b>: oamenii, creioanele, picăturile de apă. Stația cade mereu în jurul Pământului, așa că nimic nu are „greutate”. Atinge ecranul ca să împingi obiectele!'],
    sleep: ['😴 Somnul', 'Astronauții dorm într-un <b>sac de dormit prins de perete</b>, ca să nu plutească prin stație. Nu există „sus” și „jos”, așa că poți dormi și cu capul în jos!'],
    eat: ['🍽️ Masa', 'Mâncarea vine în pungi și cutii. Pâinea face firimituri care ar pluti peste tot, de aceea se mănâncă <b>lipii (tortilla)</b>. Băuturile se beau cu paiul din pungi. Sarea și piperul sunt lichide!'],
    water: ['💧 Apa', 'Apa nu curge: se adună într-o <b>bilă</b> care plutește și tremură. Astronauții se spală cu un prosop ud, iar apa se recuperează și se refolosește (chiar și din transpirație!).'],
    gym: ['🏋️ Sportul', 'Fără greutate, mușchii și oasele slăbesc. De aceea astronauții fac sport <b>2 ore pe zi</b>: aleargă pe o bandă, legați cu elastice ca să nu plutească.'],
    window: ['🪟 Fereastra', 'Prin cupola cu ferestre se vede Pământul. Stația zboară cu <b>28.000 km/h</b> și face un tur al Pământului în <b>90 de minute</b>, așa că astronauții văd <b>16 răsărituri</b> într-o singură zi!']
  };
  /* uscaturi care trec pe sub stație (în vederea din Cupolă): [poziție, adâncime, mărime, tip] */
  const LANDS = [[0.0, 0.2, 0.34, 0], [0.24, 0.62, 0.26, 1], [0.5, 0.3, 0.4, 0], [0.8, 0.75, 0.3, 0], [1.05, 0.25, 0.22, 1], [1.3, 0.55, 0.36, 0], [1.55, 0.18, 0.2, 0]];

  defineModule({
    id: 'isslife', title: 'Viața pe Stația Spațială', sub: 'Cum dorm, mănâncă și se spală astronauții',
    start: function (api) {
      const ctx = api.ctx; let act = 'float', at = 0;
      const r = api.row(''), bs = {};
      for (const k in ACT) bs[k] = api.button(r, ACT[k][0], () => set(k));
      function set(k) { act = k; at = 0; for (const q in bs) bs[q].classList.toggle('on', q === k); api.say(ACT[k][1]); }
      const items = [];
      const ITEM = ['pencil', 'apple', 'can', 'candy', 'candy', 'candy', 'book', 'spoon'];
      function reset() { items.length = 0; ITEM.forEach((k, i) => items.push({ k: k, x: 0.2 + Math.random() * 0.6, y: 0.25 + Math.random() * 0.5, vx: (Math.random() - 0.5) * 0.04, vy: (Math.random() - 0.5) * 0.04, a: Math.random() * TAU, va: (Math.random() - 0.5) * 1.2, c: ['#ff5a6a', '#ffcf4a', '#4ade80', '#5aa8f0'][i % 4] })); }
      reset();
      let box = { x: 0, y: 0, w: 1, h: 1 };
      api.pointer({ down: (x, y) => { const px = (x - box.x) / box.w, py = (y - box.y) / box.h; for (const it of items) { const dx = it.x - px, dy = it.y - py, d = Math.hypot(dx, dy) + 0.02; if (d < 0.35) { it.vx += dx / d * 0.25 * (0.35 - d); it.vy += dy / d * 0.25 * (0.35 - d); it.va += (Math.random() - 0.5) * 4; } } } });
      const padL = () => api.W >= 700 ? 84 : 8;
      const P = window.People;

      /* vederea din Cupolă */
      function cupola(dt, t) {
        const W = api.freeW, U = api.unit, cx = padL() + (W - padL()) / 2, cy = api.cy, R = U * 0.92, lw = A.lineW(U);
        /* peretele modulului din jurul cupolei (în penumbră) */
        const wg = ctx.createLinearGradient(0, 0, 0, api.H); wg.addColorStop(0, '#39404e'); wg.addColorStop(1, '#262b36'); ctx.fillStyle = wg; ctx.fillRect(0, 0, api.W, api.H);
        ctx.strokeStyle = 'rgba(150,160,180,0.16)'; ctx.lineWidth = lw; const pw = Math.max(90, U * 0.7); ctx.beginPath(); for (let x = ((cx % pw) + pw) % pw - pw / 2; x < api.W; x += pw) { ctx.moveTo(x, 0); ctx.lineTo(x, api.H); } ctx.moveTo(0, cy); ctx.lineTo(api.W, cy); ctx.stroke();
        /* rama metalică */
        ctx.beginPath(); ctx.arc(cx, cy, R * 1.1, 0, TAU); const fg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); fg.addColorStop(0, '#dfe3e9'); fg.addColorStop(0.5, '#a3abb8'); fg.addColorStop(1, '#646d7d'); ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = '#3f4756'; ctx.lineWidth = lw * 1.5; ctx.stroke();
        /* ferestrele: una rotundă în mijloc și șase în jur */
        const gap = 0.085, win = () => { ctx.beginPath(); ctx.arc(cx, cy, R * 0.4, 0, TAU); for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU - PI / 2 - PI / 6 + gap, a1 = a0 + PI / 3 - gap * 2, ri = R * 0.52, ro = R * 0.98; ctx.moveTo(cx + Math.cos(a0 + 0.06) * ri, cy + Math.sin(a0 + 0.06) * ri); ctx.lineTo(cx + Math.cos(a0) * ro, cy + Math.sin(a0) * ro); ctx.lineTo(cx + Math.cos(a1) * ro, cy + Math.sin(a1) * ro); ctx.lineTo(cx + Math.cos(a1 - 0.06) * ri, cy + Math.sin(a1 - 0.06) * ri); ctx.closePath(); } };
        ctx.save(); win(); ctx.clip();
        const day = (Math.sin(at * 0.7) + 1) / 2;
        ctx.fillStyle = '#03050c'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.75 - 0.4 * day) + ')'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(cx - R + ((i * 0.618) % 1) * R * 2, cy - R + ((i * 0.377) % 1) * R * 0.7, 0.6 + (i % 3) * 0.4, 0, TAU); ctx.fill(); }
        /* Pământul: orizont curbat, ocean, uscat, nori */
        const hz = cy - R * 0.38, ER = R * 3.1, ey = hz + ER;
        ctx.save(); ctx.beginPath(); ctx.arc(cx, ey, ER, 0, TAU); ctx.clip();
        const og = ctx.createLinearGradient(0, hz, 0, cy + R); og.addColorStop(0, A.mix('#0a1a36', '#6db4ee', day)); og.addColorStop(0.12, A.mix('#081630', '#2f7fd0', day)); og.addColorStop(1, A.mix('#050e22', '#16559e', day)); ctx.fillStyle = og; ctx.fillRect(cx - R, hz, R * 2, R * 1.5);
        const xOf = (u) => cx - R * 1.3 + (((u + at * 0.045) % 1.75 + 1.75) % 1.75) / 1.75 * R * 2.9, persp = (v) => 0.16 + v * 0.62;
        { const WM = window.WorldMap, im = WM && WM.land(2), n = 46, sp = (at * 0.012 + 0.44) % 1;      // stația trece peste Africa, Europa, Asia…
          if (im) { ctx.save(); for (let i = 0; i < n; i++) { const v = i / n, v2 = (i + 1) / n, y = hz + R * 1.5 * v, hh = R * 1.5 / n + 1, lat = 0.17 + 0.52 * Math.pow(v, 0.72), lat2 = 0.17 + 0.52 * Math.pow(v2, 0.72), span = 0.46 - 0.2 * v, sw = im.width * span, sy = im.height * lat, sh = Math.max(1, im.height * (lat2 - lat)); let sx = ((sp - span / 2 + 1) % 1) * im.width; const x0 = cx - R * 1.05, dw = R * 2.1, p1 = Math.min(1, (im.width - sx) / sw); ctx.drawImage(im, sx, sy, sw * p1, sh, x0, y, dw * p1 + 0.5, hh); if (p1 < 1) ctx.drawImage(im, 0, sy, sw * (1 - p1), sh, x0 + dw * p1, y, dw * (1 - p1), hh); }
            ctx.restore(); if (day < 0.98) { ctx.fillStyle = 'rgba(5,12,34,' + 0.78 * (1 - day) + ')'; ctx.fillRect(cx - R, hz, R * 2, R * 1.5); }
            if (day < 0.4) { ctx.fillStyle = 'rgba(255,214,130,' + (0.9 - day * 2) + ')'; for (let i = 0; i < 40; i++) { const v = (i * 0.37) % 1, x = xOf(i * 0.173), y = hz + R * (0.12 + v); ctx.fillRect(x, y, Math.max(1.4, R * 0.008), Math.max(1.4, R * 0.008)); } } } }
        ctx.fillStyle = 'rgba(255,255,255,' + (0.1 + 0.55 * day) + ')';
        for (let i = 0; i < 11; i++) { const v = (i * 0.37) % 1, x = xOf(i * 0.173 + 0.07) + Math.sin(i) * R * 0.1, y = hz + R * (0.1 + v * 1.05), s = R * (0.055 + (i % 3) * 0.022); ctx.save(); ctx.translate(x, y); ctx.scale(1, persp(v) * 0.8); A.blob(ctx, 0, 0, s, 0, { seed: i * 1.9 + 20, amp: 0.45, points: 9, sx: 2.2 }); ctx.fill(); A.blob(ctx, s * 1.6, s * 0.5, s * 0.55, 0, { seed: i + 40, amp: 0.4, points: 8, sx: 2 }); ctx.fill(); ctx.restore(); }
        ctx.restore();
        /* atmosfera: o dungă subțire, albastră, pe marginea Pământului */
        ctx.strokeStyle = A.rgba('#8ecbff', 0.35 + 0.5 * day); ctx.lineWidth = Math.max(2.5, R * 0.022); ctx.beginPath(); ctx.arc(cx, ey, ER + ctx.lineWidth * 0.4, 0, TAU); ctx.stroke();
        /* răsăritul: Soarele apare de după marginea Pământului */
        const rise = Math.cos(at * 0.7);                                                   // > 0 când se luminează
        if (day > 0.25 && day < 0.9 && rise > 0) { const sx = cx - R * 0.45, k = (day - 0.25) / 0.65, sy = hz + R * 0.1 - k * R * 0.24; const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, R * 0.32); sg.addColorStop(0, 'rgba(255,246,214,' + (1 - k * 0.5) + ')'); sg.addColorStop(0.18, 'rgba(255,214,130,' + 0.6 * (1 - k) + ')'); sg.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, R * 0.32, 0, TAU); ctx.fill(); }
        ctx.restore();
        /* marginile ferestrelor, șuruburi, mânere */
        win(); ctx.strokeStyle = '#2c333f'; ctx.lineWidth = Math.max(2, R * 0.016); ctx.lineJoin = 'round'; ctx.stroke();
        win(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(1, R * 0.005); ctx.stroke();
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; screw(ctx, cx + Math.cos(a) * R * 1.045, cy + Math.sin(a) * R * 1.045, Math.max(1.6, R * 0.013)); }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - PI / 2 + PI / 6; screw(ctx, cx + Math.cos(a) * R * 0.46, cy + Math.sin(a) * R * 0.46, Math.max(1.6, R * 0.013)); }
        const hx = cx + R * 0.84, hy = cy + R * 0.88; bar(ctx, hx - R * 0.2, hy, hx + R * 0.14, hy - R * 0.16, Math.max(4, R * 0.03), '#2f5fb5');
        /* astronautul privește pe fereastră */
        P.draw(ctx, cx + R * 1.0, cy + R * 0.62 + Math.sin(t * 0.7) * U * 0.02, U * 0.95, t, Object.assign({}, CREW, { pose: 'float', flip: true, turn: 0.7, rot: -0.35 + Math.sin(t * 0.5) * 0.05, look: [0.8, -0.35], reachR: [hx - R * 0.04, hy - R * 0.07], gripR: true }));
        const rs = Math.floor(at * 0.7 / TAU + 0.6);
        const LS = A.labelSize(U), side = cx - R * 1.1 - padL() > LS * 11;
        A.label(ctx, 'Răsărituri văzute: ' + rs, side ? padL() + 10 : cx, side ? cy - R * 0.92 : Math.max(84, cy - R * 1.1 - LS), { size: LS, bg: A.LABEL_BG, align: side ? 'left' : undefined });
      }

      set('float');
      return {
        frame: function (dt, t) {
          at += dt;
          if (act === 'window') { cupola(dt, t); return; }
          const W = api.freeW, U = api.unit, lw = A.lineW(U), LS = A.labelSize(U), LB = { size: LS, bg: A.LABEL_BG };
          /* interiorul modulului */
          const x0 = padL() + 10, x1 = W - 10, y0 = api.cy - U * 0.78, y1 = api.cy + U * 0.78;
          box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
          const yc = y0 - U * 0.02, yf = y1 + U * 0.02, port = { x: lerp(x0, x1, 0.86), y: lerp(yc, yf, 0.3), r: Math.max(26, U * 0.17) };
          const dpr = Math.min(2, api.DPR || 1), G = { U: U, yc: yc, yf: yf, x0: x0, x1: x1, port: port };
          const bg = A.cached('iss-in|' + [Math.round(x0), Math.round(x1), Math.round(yc), Math.round(yf), dpr].join(','), api.W * dpr, api.H * dpr, (c) => { c.scale(dpr, dpr); paintInterior(c, api.W, api.H, G); });
          ctx.drawImage(bg, 0, 0, api.W, api.H);
          porthole(ctx, port, t);
          const cx = (x0 + x1) / 2, cy = api.cy, S = U * 0.62, HA = S * 1.55, LBL = [], lab = function () { LBL.push(arguments); };
          if (act === 'sleep') {
            /* cabina de dormit: o nișă în perete, cu sacul prins în chingi */
            const cw = S * 1.15, cxl = cx - cw / 2, ct = yc + U * 0.04, cb = yf - U * 0.04;
            A.roundRectPath(ctx, cxl, ct, cw, cb - ct, U * 0.06); const ng = ctx.createLinearGradient(cxl, 0, cxl + cw, 0); ng.addColorStop(0, '#8d8f9c'); ng.addColorStop(0.2, '#b9bac4'); ng.addColorStop(0.8, '#b3b4be'); ng.addColorStop(1, '#878996'); ctx.fillStyle = ng; ctx.fill(); ctx.strokeStyle = '#555a68'; ctx.lineWidth = lw * 2; ctx.stroke();
            A.roundRectPath(ctx, cxl + cw * 0.06, ct + cw * 0.06, cw * 0.88, cb - ct - cw * 0.12, U * 0.04); ctx.fillStyle = '#d9d6cf'; ctx.fill(); ctx.strokeStyle = 'rgba(90,96,110,0.5)'; ctx.lineWidth = lw; ctx.stroke();
            /* lucruri personale: o fotografie și o lampă mică */
            const fx = cxl + cw * 0.13, fy = ct + cw * 0.14, fw = cw * 0.2; ctx.fillStyle = '#fff'; ctx.fillRect(fx, fy, fw, fw * 0.8); ctx.fillStyle = '#8fc4ee'; ctx.fillRect(fx + 2, fy + 2, fw - 4, fw * 0.5); ctx.fillStyle = '#6aa85a'; ctx.fillRect(fx + 2, fy + fw * 0.5, fw - 4, fw * 0.3 - 2); ctx.strokeStyle = 'rgba(90,96,110,0.7)'; ctx.lineWidth = 1; ctx.strokeRect(fx, fy, fw, fw * 0.8);
            box3(ctx, cxl + cw * 0.7, ct + cw * 0.13, cw * 0.17, cw * 0.09, 3, '#f1ead0', lw);
            const br = Math.sin(t * 0.9) * 0.012, bw = S * 0.56, bh = Math.min(S * 1.5, (cb - ct) * 0.74), bx = cx, by = (ct + cb) / 2 + bh * 0.1;
            ctx.save(); ctx.translate(bx, by); ctx.rotate(0.05 + Math.sin(t * 0.35) * 0.015);
            /* chingile care țin sacul de perete */
            ctx.strokeStyle = '#3f4756'; ctx.lineWidth = Math.max(2, U * 0.012); for (const sy of [-0.3, 0.3]) for (const sx of [-1, 1]) { ctx.strokeStyle = '#3f4756'; ctx.lineWidth = Math.max(2, U * 0.012); ctx.beginPath(); ctx.moveTo(sx * bw * 0.45, sy * bh); ctx.lineTo(sx * cw * 0.42, sy * bh - bh * 0.03); ctx.stroke(); box3(ctx, sx * cw * 0.42 - U * 0.016, sy * bh - bh * 0.03 - U * 0.016, U * 0.032, U * 0.032, 2, '#c9a84a', 1); }
            /* gluga / perna din spatele capului */
            const hr = bw * 0.3, hy = -bh * 0.5 - hr * 0.25;
            A.roundRectPath(ctx, -bw * 0.44, hy - hr * 1.5, bw * 0.88, hr * 3, hr * 0.9); ctx.fillStyle = '#2a6b55'; ctx.fill(); ctx.strokeStyle = ink('#2f7d62'); ctx.lineWidth = lw * 1.4; ctx.stroke();
            A.roundRectPath(ctx, -bw * 0.34, hy - hr * 1.2, bw * 0.68, hr * 2.2, hr * 0.7); ctx.fillStyle = '#e6e2d6'; ctx.fill();
            P.head(ctx, 0, hy, hr, t, Object.assign({}, CREW, { eyes: 0, mouth: 'neutral', smile: 0.35, look: [0, 0.3] }));
            /* sacul */
            ctx.scale(1 + br, 1 + br);
            A.roundRectPath(ctx, -bw / 2, -bh * 0.5 + hr * 0.62, bw, bh, bw * 0.34); const sg = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0); sg.addColorStop(0, '#2c7159'); sg.addColorStop(0.3, '#43a07e'); sg.addColorStop(0.6, '#35896b'); sg.addColorStop(1, '#215543'); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#173d30'; ctx.lineWidth = lw * 1.4; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(18,52,40,0.45)'; ctx.lineWidth = lw; for (let i = 1; i < 7; i++) { const yy = -bh * 0.5 + hr * 0.62 + bh * i / 7; ctx.beginPath(); ctx.moveTo(-bw / 2, yy); ctx.quadraticCurveTo(0, yy + bh * 0.03, bw / 2, yy); ctx.stroke(); }
            ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = bw * 0.1; ctx.beginPath(); ctx.moveTo(-bw * 0.26, -bh * 0.3); ctx.lineTo(-bw * 0.26, bh * 0.5); ctx.stroke(); ctx.restore();
            ctx.strokeStyle = '#d9c26a'; ctx.lineWidth = Math.max(1.5, U * 0.007); ctx.setLineDash([U * 0.012, U * 0.01]); ctx.beginPath(); ctx.moveTo(bw * 0.05, -bh * 0.5 + hr * 0.75); ctx.lineTo(bw * 0.05, bh * 0.45 + hr * 0.62); ctx.stroke(); ctx.setLineDash([]);
            /* gulerul sacului */
            A.roundRectPath(ctx, -bw * 0.4, -bh * 0.5 + hr * 0.5, bw * 0.8, hr * 0.5, hr * 0.25); ctx.fillStyle = '#4aa884'; ctx.fill(); ctx.strokeStyle = '#173d30'; ctx.lineWidth = lw; ctx.stroke();
            ctx.restore();
            for (let i = 0; i < 3; i++) { const ph = (t * 0.25 + i / 3) % 1; A.text(ctx, 'z', cx + bw * 0.5 + ph * U * 0.14, by - bh * 0.62 - ph * U * 0.2, { size: Math.max(13, U * (0.045 + i * 0.012)), color: 'rgba(52,72,128,' + (1 - ph) * 0.9 + ')', halo: false }); }
            lab(ctx, 'sac de dormit prins de perete', cx + cw * 0.5 + 12 + (x1 - cx - cw * 0.5 > LS * 16 ? 0 : -cw * 0.5), yf - U * 0.14, Object.assign({ align: x1 - cx - cw * 0.5 > LS * 16 ? 'left' : undefined, tx: cx + bw * 0.42, ty: by + bh * 0.3 }, LB));
          } else if (act === 'gym') {
            /* banda de alergat, prinsă de podea */
            const gy = yf - U * 0.07, tw = S * 1.7, th = Math.max(10, U * 0.07), tx0 = cx - tw / 2;
            box3(ctx, tx0 - U * 0.04, gy + th * 0.5, tw + U * 0.08, th * 1.1, 4, '#6f7888', lw);
            A.roundRectPath(ctx, tx0, gy, tw, th, th / 2); ctx.fillStyle = '#23262d'; ctx.fill(); ctx.strokeStyle = '#0f1115'; ctx.lineWidth = lw * 1.4; ctx.stroke();
            ctx.save(); A.roundRectPath(ctx, tx0, gy, tw, th, th / 2); ctx.clip(); ctx.fillStyle = '#3d424c'; ctx.fillRect(tx0, gy, tw, th * 0.3); ctx.strokeStyle = 'rgba(160,168,182,0.5)'; ctx.lineWidth = Math.max(1.5, U * 0.008); const sp = tw / 12; ctx.beginPath(); for (let x = tx0 - ((at * U * 1.1) % sp); x < tx0 + tw + sp; x += sp) { ctx.moveTo(x, gy + 1); ctx.lineTo(x - th * 0.3, gy + th * 0.34); } ctx.stroke(); ctx.restore();
            for (const sx of [0, 1]) { const rx = tx0 + th / 2 + sx * (tw - th); A.sphere(ctx, rx, gy + th / 2, th * 0.34, '#9aa3b1', { rim: false }); ctx.save(); ctx.translate(rx, gy + th / 2); ctx.rotate(-at * 9); ctx.strokeStyle = '#4b5361'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-th * 0.3, 0); ctx.lineTo(th * 0.3, 0); ctx.moveTo(0, -th * 0.3); ctx.lineTo(0, th * 0.3); ctx.stroke(); ctx.restore(); }
            /* stâlpul cu mâner și ecran */
            const px = tx0 + tw + U * 0.01; bar(ctx, px, gy + th * 0.6, px - U * 0.02, gy - HA * 0.52, Math.max(4, U * 0.022), '#8d96a6'); bar(ctx, px - U * 0.02, gy - HA * 0.52, px - U * 0.16, gy - HA * 0.5, Math.max(4, U * 0.02), '#2f5fb5'); screen(ctx, px - U * 0.03, gy - HA * 0.78, U * 0.2, U * 0.13, '#5fbf7a', lw);
            const bobY = Math.abs(Math.sin(at * 8)) * U * 0.012;
            const O = Object.assign({}, CREW, { pose: 'walk', phase: at * 8, turn: 0.8, lean: 0.1, shirt: '#e2603f', pants: '#2f3a55', shorts: true, sleeve: 'short', shoes: '#e9e6e0', mouth: 'smile' });
            /* elasticele din spate, omul, apoi hamul și elasticele din față */
            const hipG = [cx - S * 0.02, gy - HA * 0.47 - bobY];
            ctx.strokeStyle = '#c59a2a'; ctx.lineWidth = Math.max(2, U * 0.011); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hipG[0] - HA * 0.07, hipG[1]); ctx.lineTo(cx - S * 0.5, gy + th * 0.3); ctx.stroke();
            const B = P.draw(ctx, cx, gy + 1 - bobY, HA, t, O);
            const hp = B.hip, sL = B.shoulderL, sR = B.shoulderR, hw = HA * 0.075;
            ctx.strokeStyle = '#30384a'; ctx.lineWidth = Math.max(3, HA * 0.022); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(sL.x + hw * 0.1, sL.y - hw * 0.2); ctx.lineTo(hp.x - hw * 0.5, hp.y - hw * 0.4); ctx.moveTo(sR.x - hw * 0.1, sR.y - hw * 0.2); ctx.lineTo(hp.x + hw * 0.7, hp.y - hw * 0.4); ctx.stroke();
            ctx.lineWidth = Math.max(4, HA * 0.036); ctx.beginPath(); ctx.moveTo(hp.x - hw * 1.15, hp.y - hw * 0.5); ctx.quadraticCurveTo(hp.x, hp.y - hw * 0.2, hp.x + hw * 1.15, hp.y - hw * 0.5); ctx.stroke();
            box3(ctx, hp.x + hw * 0.5, hp.y - hw * 0.75, hw * 0.5, hw * 0.5, 2, '#c9a84a', 1);
            const ex = cx + S * 0.52, eyy = gy + th * 0.3; ctx.strokeStyle = '#e8ba3a'; ctx.lineWidth = Math.max(2.5, U * 0.013); ctx.beginPath(); ctx.moveTo(hp.x + hw * 0.75, hp.y - hw * 0.4); ctx.lineTo(ex, eyy); ctx.stroke();
            ctx.strokeStyle = 'rgba(120,84,10,0.6)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(hp.x + hw * 0.75, hp.y - hw * 0.4); ctx.lineTo(ex, eyy); ctx.stroke(); ctx.setLineDash([]);
            for (const q of [cx - S * 0.5, ex]) box3(ctx, q - U * 0.018, gy + th * 0.12, U * 0.036, U * 0.036, 2, '#8d96a6', 1);
            const lxp = Math.max(x0 + LS * 8, cx - S * 1.15);
            lab(ctx, 'elastice care îl țin pe bandă', lxp, gy - HA * 0.2, Object.assign({ tx: lerp(hp.x + hw * 0.75, ex, 0.55), ty: lerp(hp.y, eyy, 0.55) }, LB));
          } else {
            const wb = Math.sin(t * 0.6) * 0.08, ax = cx - S * 0.2, ay = cy + Math.sin(t * 0.8) * U * 0.03;
            if (act === 'float') {
              P.draw(ctx, ax, ay, HA, t, Object.assign({}, CREW, { pose: 'float', rot: wb + t * 0.15, mouth: 'smile' }));
            } else if (act === 'eat') {
              /* masa de pe perete: pungile stau prinse cu elastice */
              const mx = cx + S * 0.55, my = yf - U * 0.3, mw = Math.min(S * 1.1, x1 - mx - 8), mh = U * 0.2;
              bar(ctx, mx + mw * 0.5, my + mh, mx + mw * 0.5, yf, Math.max(4, U * 0.022), '#8d96a6');
              box3(ctx, mx, my, mw, mh, 5, '#cfd4dc', lw);
              const pc = ['#e9e4d2', '#d8e6d0', '#f0d9b0', '#dcd6e8']; for (let i = 0; i < 4; i++) { box3(ctx, mx + mw * (0.06 + i * 0.23), my + mh * 0.16, mw * 0.19, mh * 0.66, 3, pc[i], 1); ctx.fillStyle = ['#c9643f', '#5a9a52', '#c9903a', '#7a62b0'][i]; ctx.fillRect(mx + mw * (0.09 + i * 0.23), my + mh * 0.3, mw * 0.13, mh * 0.16); }
              ctx.strokeStyle = '#3f67a8'; ctx.lineWidth = Math.max(2, U * 0.01); ctx.beginPath(); ctx.moveTo(mx, my + mh * 0.62); ctx.lineTo(mx + mw, my + mh * 0.62); ctx.stroke();
              const tx = cx + S * 0.5 + Math.sin(t) * U * 0.012, ty = cy - S * 0.32 + Math.cos(t * 0.8) * U * 0.012, tr = S * 0.2;
              P.draw(ctx, ax, ay, HA, t, Object.assign({}, CREW, { pose: 'float', rot: wb + 0.12, mouth: 'open', look: [0.7, -0.2], reachR: [tx - tr * 0.75, ty + tr * 0.25], openR: true }));
              tortilla(ctx, tx, ty, tr, Math.sin(t * 0.3) * 0.5);
              lab(ctx, 'lipie', tx, ty - tr - LS * 1.1, LB);
              const px = Math.min(cx + S * 0.95, x1 - S * 0.25), py = cy + S * 0.05 + Math.sin(t * 0.9) * U * 0.015;
              pouch(ctx, px, py, S * 0.4, Math.sin(t * 0.4) * 0.25 + 0.2);
              lab(ctx, 'suc în pungă', Math.min(px, x1 - LS * 4.2), py + S * 0.36, LB);
            } else {
              const wx = cx + S * 0.6, wy = cy - S * 0.12 + Math.sin(t * 0.7) * U * 0.01, wr = S * 0.24;
              P.draw(ctx, ax, ay, HA, t, Object.assign({}, CREW, { pose: 'float', rot: wb + 0.2, mouth: 'smile', look: [0.8, -0.1], reachR: [wx - wr * 1.5, wy + wr * 0.7], openR: true }));
              waterBall(ctx, wx, wy, wr, t);
              for (let i = 0; i < 6; i++) { const a = t * 0.4 + i * 1.05, d = wr * (1.7 + 0.3 * Math.sin(t + i)); drawThing(ctx, { k: 'candy', a: i * 1.3, c: i % 2 ? 'ab' : 'abc' }, wx + Math.cos(a) * d, wy + Math.sin(a) * d * 0.85, S * (0.28 + (i % 3) * 0.12), t); }
              lab(ctx, 'o bilă de apă care plutește', Math.min(wx, x1 - LS * 7.5), wy + wr * 2.2 + LS, LB);
            }
          }
          /* obiectele care plutesc */
          if (act === 'float' || act === 'eat') for (const it of items) {
            it.x += it.vx * dt; it.y += it.vy * dt; it.a += it.va * dt; it.va *= 0.995;
            if (it.x < 0.05 || it.x > 0.95) { it.vx *= -0.8; it.x = clamp(it.x, 0.05, 0.95); } if (it.y < 0.08 || it.y > 0.92) { it.vy *= -0.8; it.y = clamp(it.y, 0.08, 0.92); }
            drawThing(ctx, it, lerp(x0, x1, it.x), lerp(y0, y1, it.y), U * 0.18, t);
          }
          for (const l of LBL) A.label.apply(null, l);
          if (act === 'float') A.label(ctx, 'Atinge ca să împingi obiectele', cx, Math.min(y1 + U * 0.1, api.H - (api.panel ? api.panel.offsetHeight : 0) - LS * 1.2), LB);
        }
      };
    }
  });
})();
