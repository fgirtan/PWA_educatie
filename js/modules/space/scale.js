/* Modul: Cât de mari sunt lucrurile — de la furnică la galaxie */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  /* măsoară o creatură desenată (cât de înaltă e la size = 100) */
  const MEAS = {};
  function measure(name) {
    if (MEAS[name]) return MEAS[name];
    const c = document.createElement('canvas'); c.width = 600; c.height = 600; const x = c.getContext('2d');
    window.Creatures.draw(name, x, 300, 400, 100, 0, { speed: 0 });
    const d = x.getImageData(0, 0, 600, 600).data; let y0 = 600, y1 = 0, x0 = 600, x1 = 0;
    for (let yy = 0; yy < 600; yy += 2) for (let xx = 0; xx < 600; xx += 2) if (d[(yy * 600 + xx) * 4 + 3] > 20) { if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
    return (MEAS[name] = { h: Math.max(1, y1 - y0), w: Math.max(1, x1 - x0), base: y1 - 400 });
  }
  const crt = (name, opt) => function (ctx, x, y, hpx, t) { const m = measure(name), s = 100 * hpx / m.h; A.groundShadow(ctx, x, y, hpx * m.w / m.h * 0.5, Math.max(1, hpx * 0.05), 0.22); window.Creatures.draw(name, ctx, x, y - m.base * s / 100, s, t, Object.assign({ speed: 0 }, opt)); };
  /* elipsă cu volum (lumină din stânga-sus) */
  function ell(ctx, x, y, rx, ry, col, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(-rx * 0.35, -rx * 0.45, rx * 0.05, 0, 0, rx); g.addColorStop(0, A.shade(col, 0.4)); g.addColorStop(0.5, col); g.addColorStop(1, A.shade(col, -0.45));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  const disc = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const poly = (ctx, pts, x, y, s) => { ctx.beginPath(); pts.forEach((p, i) => { const X = x + p[0] * s, Y = y - p[1] * s; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath(); };

  /* ---------- furnica ---------- */
  function ant(ctx, x, y, h, t) {
    const s = h, col = '#4a2a1a', lw = Math.max(0.6, s * 0.045);
    A.groundShadow(ctx, x, y, s * 1.1, Math.max(1, s * 0.07), 0.25);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = A.shade(col, -0.25); ctx.lineWidth = lw;
    const legs = (far) => { for (let i = -1; i <= 1; i++) { const w = Math.sin(t * 2 + i * 2 + (far ? 1.5 : 0)) * s * 0.03, hx = x + s * (0.06 + i * 0.13), hy = y - s * 0.42, kx = hx + s * (i * 0.34 + (far ? 0.1 : -0.02)) + w, ky = y - s * (0.78 - Math.abs(i) * 0.06), fx = hx + s * (i * 0.62 + (far ? 0.16 : -0.04)) + w * 2; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, y - s * 0.01); ctx.stroke(); } };
    ctx.globalAlpha = 0.7; legs(true); ctx.globalAlpha = 1;
    ell(ctx, x - s * 0.62, y - s * 0.52, s * 0.44, s * 0.33, col, -0.12);                 // abdomenul
    ctx.strokeStyle = 'rgba(255,220,180,0.12)'; ctx.lineWidth = lw * 0.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x - s * (0.78 - i * 0.16), y - s * 0.52, s * 0.1, s * 0.3, -0.12, -1.3, 1.3); ctx.stroke(); }
    ell(ctx, x - s * 0.14, y - s * 0.46, s * 0.09, s * 0.08, col);                           // talia subțire
    ell(ctx, x + s * 0.1, y - s * 0.5, s * 0.3, s * 0.2, col, 0.1);                          // toracele
    ell(ctx, x + s * 0.62, y - s * 0.56, s * 0.25, s * 0.23, col);                           // capul
    ctx.strokeStyle = A.shade(col, -0.25); ctx.lineWidth = lw; legs(false);
    const aw = Math.sin(t * 3) * s * 0.03;
    ctx.lineWidth = lw * 0.75; ctx.beginPath(); for (const k of [0, 1]) { ctx.moveTo(x + s * 0.72, y - s * 0.72); ctx.lineTo(x + s * (0.86 + k * 0.08), y - s * (1.02 - k * 0.06) + aw); ctx.lineTo(x + s * (1.14 + k * 0.06), y - s * (0.8 - k * 0.1) + aw * 2); } ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.82, y - s * 0.46); ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.4, x + s * 0.9, y - s * 0.32); ctx.stroke();
    ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.ellipse(x + s * 0.7, y - s * 0.6, s * 0.06, s * 0.075, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; disc(ctx, x + s * 0.685, y - s * 0.625, s * 0.018); ctx.fill();
    ctx.restore();
  }
  /* ---------- copilul ---------- */
  function child(ctx, x, y, h, t) { window.People.draw(ctx, x, y, h, t, { age: 'child', pose: 'wave', shadow: true, shirt: '#ee5a68', shorts: true, pants: '#3a6ad0', seed: 4 }); }
  /* ---------- casa ---------- */
  function house(ctx, x, y, h) {
    const w = h * 1.1, wh = h * 0.58, L = x - w / 2, T = y - wh, lw = Math.max(0.6, h * 0.006), det = h > 60;
    A.groundShadow(ctx, x + w * 0.05, y, w * 0.62, Math.max(1, h * 0.03), 0.25);
    /* coșul */
    ctx.fillStyle = '#a5533c'; ctx.fillRect(x + w * 0.2, y - h * 0.97, w * 0.1, h * 0.3); ctx.fillStyle = '#7e3d2c'; ctx.fillRect(x + w * 0.26, y - h * 0.97, w * 0.04, h * 0.3); ctx.fillStyle = '#6b6f78'; ctx.fillRect(x + w * 0.185, y - h * 0.99, w * 0.13, h * 0.03);
    /* pereții */
    const wg = ctx.createLinearGradient(L, 0, L + w, 0); wg.addColorStop(0, '#f6ecd6'); wg.addColorStop(0.7, '#ead9b8'); wg.addColorStop(1, '#cdb994'); ctx.fillStyle = wg; ctx.fillRect(L, T, w, wh);
    const eg = ctx.createLinearGradient(0, T, 0, T + wh * 0.16); eg.addColorStop(0, 'rgba(70,50,30,0.35)'); eg.addColorStop(1, 'rgba(70,50,30,0)'); ctx.fillStyle = eg; ctx.fillRect(L, T, w, wh * 0.16);
    ctx.fillStyle = '#8d8a84'; ctx.fillRect(L - w * 0.01, y - h * 0.05, w * 1.02, h * 0.05); ctx.strokeStyle = A.ink('#ead9b8'); ctx.lineWidth = lw; ctx.strokeRect(L, T, w, wh);
    /* acoperișul cu țigle */
    const roof = () => { ctx.beginPath(); ctx.moveTo(L - w * 0.08, T + h * 0.012); ctx.lineTo(x - w * 0.02, y - h); ctx.lineTo(x + w * 0.02, y - h); ctx.lineTo(L + w * 1.08, T + h * 0.012); ctx.closePath(); };
    roof(); const rg = ctx.createLinearGradient(L, y - h, L + w, T); rg.addColorStop(0, '#cf6a48'); rg.addColorStop(0.5, '#b5452f'); rg.addColorStop(1, '#8a3222'); ctx.fillStyle = rg; ctx.fill();
    if (det) { ctx.save(); roof(); ctx.clip(); ctx.strokeStyle = 'rgba(70,20,10,0.35)'; ctx.lineWidth = lw; const rows = 9, rhh = (h - wh) / rows; for (let i = 1; i < rows; i++) { const yy = y - h + i * rhh; ctx.beginPath(); ctx.moveTo(L - w * 0.1, yy); ctx.lineTo(L + w * 1.1, yy); ctx.stroke(); ctx.beginPath(); for (let k = 0; k < 40; k++) { const xx = L - w * 0.1 + (k + (i % 2) * 0.5) * w * 0.032; ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + rhh); } ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; } ctx.restore(); }
    roof(); ctx.strokeStyle = A.ink('#b5452f'); ctx.lineWidth = lw * 1.3; ctx.stroke();
    /* ferestrele */
    for (const fx of [-0.36, 0.14]) { const X = x + w * fx, Y = y - h * 0.46, ww = w * 0.22, hh = h * 0.2; ctx.fillStyle = '#fbfaf5'; ctx.fillRect(X - ww * 0.07, Y - hh * 0.07, ww * 1.14, hh * 1.14); const gg = ctx.createLinearGradient(X, Y, X + ww, Y + hh); gg.addColorStop(0, '#bfe0f6'); gg.addColorStop(0.5, '#7fb4dc'); gg.addColorStop(1, '#4f86b4'); ctx.fillStyle = gg; ctx.fillRect(X, Y, ww, hh); if (det) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(X, Y + hh * 0.7); ctx.lineTo(X + ww * 0.5, Y); ctx.lineTo(X + ww * 0.75, Y); ctx.lineTo(X, Y + hh); ctx.fill(); } ctx.fillStyle = '#fbfaf5'; ctx.fillRect(X + ww * 0.47, Y, ww * 0.06, hh); ctx.fillRect(X, Y + hh * 0.46, ww, hh * 0.07); ctx.fillStyle = '#d9d2c2'; ctx.fillRect(X - ww * 0.1, Y + hh * 1.07, ww * 1.2, hh * 0.08); ctx.strokeStyle = 'rgba(90,70,40,0.5)'; ctx.lineWidth = lw; ctx.strokeRect(X - ww * 0.07, Y - hh * 0.07, ww * 1.14, hh * 1.14); }
    /* ușa */
    const dx = x - w * 0.075, dw = w * 0.15, dh = h * 0.33, dy = y - h * 0.05 - dh; const dg = ctx.createLinearGradient(dx, 0, dx + dw, 0); dg.addColorStop(0, '#9a6238'); dg.addColorStop(1, '#6f4424'); ctx.fillStyle = '#fbfaf5'; ctx.fillRect(dx - dw * 0.1, dy - dh * 0.04, dw * 1.2, dh * 1.04); ctx.fillStyle = dg; ctx.fillRect(dx, dy, dw, dh);
    if (det) { ctx.strokeStyle = 'rgba(50,25,10,0.45)'; ctx.lineWidth = lw; ctx.strokeRect(dx + dw * 0.14, dy + dh * 0.08, dw * 0.72, dh * 0.36); ctx.strokeRect(dx + dw * 0.14, dy + dh * 0.52, dw * 0.72, dh * 0.4); ctx.fillStyle = '#e6c25a'; disc(ctx, dx + dw * 0.84, dy + dh * 0.5, dw * 0.05); ctx.fill(); }
    ctx.fillStyle = '#a9a69f'; ctx.fillRect(dx - dw * 0.2, y - h * 0.05, dw * 1.4, h * 0.025);
  }
  /* ---------- Turnul Eiffel ---------- */
  function eiffel(ctx, x, y, h) {
    const hw = (u) => h * (0.19 * Math.exp(-3.6 * u) + 0.0035), col = '#8a6c52';
    A.groundShadow(ctx, x, y, h * 0.24, Math.max(1, h * 0.012), 0.25);
    const sil = () => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 0.955; ctx.lineTo(x - hw(u), y - u * h); } for (let i = 40; i >= 0; i--) { const u = i / 40 * 0.955; ctx.lineTo(x + hw(u), y - u * h); } ctx.closePath(); ctx.moveTo(x - h * 0.118, y); ctx.bezierCurveTo(x - h * 0.1, y - h * 0.17, x + h * 0.1, y - h * 0.17, x + h * 0.118, y); ctx.closePath(); ctx.moveTo(x - h * 0.03, y - h * 0.205); ctx.quadraticCurveTo(x, y - h * 0.4, x + h * 0.03, y - h * 0.205); ctx.closePath(); };
    sil(); const g = ctx.createLinearGradient(x - h * 0.19, 0, x + h * 0.19, 0); g.addColorStop(0, A.shade(col, 0.22)); g.addColorStop(0.45, col); g.addColorStop(1, A.shade(col, -0.4)); ctx.fillStyle = g; ctx.fill('evenodd');
    if (h > 110) { ctx.save(); sil(); ctx.clip('evenodd'); ctx.lineWidth = Math.max(0.6, h * 0.0022); const st = Math.max(5, h * 0.022); for (const d of [-1, 1]) { ctx.strokeStyle = d < 0 ? 'rgba(40,24,12,0.5)' : 'rgba(255,230,200,0.22)'; ctx.beginPath(); for (let k = -h; k < h; k += st) { ctx.moveTo(x + k, y); ctx.lineTo(x + k + d * h, y - h); } ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = A.shade(col, -0.3); for (const [u, t2] of [[0.172, 0.014], [0.348, 0.011], [0.836, 0.008]]) { const ww = hw(u) * 1.14; ctx.fillRect(x - ww, y - u * h - h * t2, ww * 2, h * t2); }
    ctx.fillStyle = A.shade(col, 0.1); for (const [u, t2] of [[0.172, 0.004], [0.348, 0.003]]) { const ww = hw(u) * 1.14; ctx.fillRect(x - ww, y - u * h - h * 0.014, ww * 2, h * t2); }
    ctx.fillStyle = A.shade(col, -0.2); ctx.fillRect(x - h * 0.004, y - h * 0.97, h * 0.008, h * 0.02); ctx.fillRect(x - h * 0.0015, y - h, h * 0.003, h * 0.05);
    sil(); ctx.strokeStyle = A.ink(col); ctx.lineWidth = Math.max(0.6, h * 0.003); ctx.stroke();
  }
  /* ---------- zgârie-norul (Burj Khalifa) ---------- */
  function burj(ctx, x, y, h) {
    A.groundShadow(ctx, x, y, h * 0.1, Math.max(1, h * 0.008), 0.25);
    const L = [], R = []; let l = 0.072, r = 0.072; const n = 13;
    for (let i = 0; i <= n; i++) { const u = i / n * 0.8; L.push([-l, u]); R.push([r, u]); if (i % 2) l = Math.max(0.006, l - 0.0115); else r = Math.max(0.006, r - 0.0115); if (i < n) { L.push([-l, u]); R.push([r, u]); } }
    const pts = L.concat([[-0.004, 0.86], [-0.0015, 1], [0.0015, 1], [0.004, 0.86]], R.reverse());
    poly(ctx, pts, x, y, h); const g = ctx.createLinearGradient(x - h * 0.072, 0, x + h * 0.072, 0); g.addColorStop(0, '#7f93ab'); g.addColorStop(0.3, '#e6eef7'); g.addColorStop(0.55, '#a9bbd0'); g.addColorStop(1, '#55677f'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); poly(ctx, pts, x, y, h); ctx.clip();
    const vg = ctx.createLinearGradient(0, y - h, 0, y); vg.addColorStop(0, 'rgba(255,255,255,0.35)'); vg.addColorStop(0.5, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(20,40,70,0.25)'); ctx.fillStyle = vg; ctx.fillRect(x - h * 0.1, y - h, h * 0.2, h);
    if (h > 140) { ctx.strokeStyle = 'rgba(30,50,80,0.16)'; ctx.lineWidth = Math.max(0.5, h * 0.0012); ctx.beginPath(); const st = Math.max(3, h / 82); for (let yy = y; yy > y - h * 0.86; yy -= st) { ctx.moveTo(x - h * 0.08, yy); ctx.lineTo(x + h * 0.08, yy); } for (const k of [-0.045, -0.02, 0.02, 0.045]) { ctx.moveTo(x + h * k, y); ctx.lineTo(x + h * k * 0.2, y - h * 0.84); } ctx.stroke(); }
    ctx.restore();
    poly(ctx, pts, x, y, h); ctx.strokeStyle = A.ink('#a9bbd0'); ctx.lineWidth = Math.max(0.6, h * 0.0022); ctx.stroke();
    ctx.fillStyle = '#6f7f95'; ctx.fillRect(x - h * 0.1, y - h * 0.012, h * 0.2, h * 0.012);
  }
  /* ---------- Everestul ---------- */
  const EV = [[-1.3, 0], [-1.08, 0.17], [-0.93, 0.3], [-0.8, 0.27], [-0.62, 0.5], [-0.47, 0.62], [-0.35, 0.57], [-0.2, 0.8], [-0.08, 0.93], [0, 1], [0.07, 0.9], [0.17, 0.86], [0.27, 0.7], [0.41, 0.62], [0.53, 0.44], [0.67, 0.4], [0.81, 0.26], [0.99, 0.2], [1.3, 0]];
  function everest(ctx, x, y, h) {
    poly(ctx, EV, x, y, h); const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#9aa2b2'); g.addColorStop(0.6, '#737b8a'); g.addColorStop(1, '#5a6a5c'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); poly(ctx, EV, x, y, h); ctx.clip();
    /* zăpada, cu marginea de jos zimțată */
    const snow = [[-1.3, 1.1], [-0.72, 0.36], [-0.62, 0.42], [-0.55, 0.34], [-0.46, 0.5], [-0.38, 0.4], [-0.3, 0.56], [-0.22, 0.46], [-0.14, 0.66], [-0.06, 0.55], [0.02, 0.7], [0.1, 0.58], [0.18, 0.68], [0.25, 0.5], [0.33, 0.55], [0.4, 0.42], [0.47, 0.48], [0.55, 0.3], [0.64, 0.34], [0.7, 0.22], [1.3, 1.1]];
    poly(ctx, snow, x, y, h); const sg = ctx.createLinearGradient(x - h, 0, x + h, 0); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#d5e0ee'); ctx.fillStyle = sg; ctx.fill();
    /* fețele dinspre dreapta, în umbră */
    ctx.fillStyle = 'rgba(40,55,90,0.26)';
    for (const f of [[[0, 1], [0.07, 0.9], [0.17, 0.86], [0.27, 0.7], [0.41, 0.62], [0.3, 0.3], [0.12, 0.42], [0.04, 0.7]], [[-0.47, 0.62], [-0.35, 0.57], [-0.3, 0.2], [-0.42, 0.34]], [[0.67, 0.4], [0.81, 0.26], [0.99, 0.2], [1.3, 0], [0.8, 0]], [[-0.93, 0.3], [-0.8, 0.27], [-0.7, 0], [-0.86, 0.1]]]) { poly(ctx, f, x, y, h); ctx.fill(); }
    if (h > 80) { ctx.strokeStyle = 'rgba(40,50,70,0.3)'; ctx.lineWidth = Math.max(0.6, h * 0.004); ctx.beginPath(); for (const rdg of [[[0, 1], [-0.06, 0.74], [-0.02, 0.5], [-0.1, 0.25]], [[-0.2, 0.8], [-0.26, 0.55], [-0.2, 0.3]], [[-0.62, 0.5], [-0.66, 0.3], [-0.6, 0.12]], [[0.41, 0.62], [0.46, 0.4], [0.42, 0.18]]]) rdg.forEach((p, i) => { if (i) ctx.lineTo(x + p[0] * h, y - p[1] * h); else ctx.moveTo(x + p[0] * h, y - p[1] * h); }); ctx.stroke(); }
    const fg = ctx.createLinearGradient(0, y - h * 0.22, 0, y); fg.addColorStop(0, 'rgba(84,116,84,0)'); fg.addColorStop(1, 'rgba(84,116,84,0.9)'); ctx.fillStyle = fg; ctx.fillRect(x - h * 1.3, y - h * 0.22, h * 2.6, h * 0.22);
    ctx.restore();
    poly(ctx, EV, x, y, h); ctx.strokeStyle = 'rgba(50,58,74,0.7)'; ctx.lineWidth = Math.max(0.6, h * 0.004); ctx.lineJoin = 'round'; ctx.stroke();
  }
  /* ---------- corpuri cerești ---------- */
  function shadeBall(ctx, x, cy, r, a) { const g = ctx.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.2, x, cy, r * 1.02); g.addColorStop(0, 'rgba(255,255,255,' + a * 0.25 + ')'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,' + a + ')'); ctx.fillStyle = g; disc(ctx, x, cy, r); ctx.fill(); }
  const JB = [[-1, 0.2, '#b8a48c'], [-0.8, 0.16, '#d9c3a2'], [-0.64, 0.14, '#a97a56'], [-0.5, 0.2, '#ead8ba'], [-0.3, 0.16, '#b5744c'], [-0.14, 0.26, '#f0e3c8'], [0.12, 0.16, '#a86a46'], [0.28, 0.2, '#e5d2b2'], [0.48, 0.14, '#b98660'], [0.62, 0.18, '#d6c0a0'], [0.8, 0.2, '#a8947c']];
  function jupiter(ctx, x, y, h, t) {
    const r = h / 2, cy = y - r;
    ctx.save(); disc(ctx, x, cy, r); ctx.clip(); ctx.fillStyle = '#d8b890'; ctx.fillRect(x - r, cy - r, h, h);
    for (const b of JB) { ctx.fillStyle = b[2]; ctx.beginPath(); ctx.moveTo(x - r, cy + b[0] * r); for (let i = 0; i <= 12; i++) ctx.lineTo(x - r + i / 12 * h, cy + (b[0] + Math.sin(i * 1.7 + b[0] * 9) * 0.012) * r); for (let i = 12; i >= 0; i--) ctx.lineTo(x - r + i / 12 * h, cy + (b[0] + b[1] + Math.sin(i * 1.3 + b[0] * 5) * 0.014) * r); ctx.fill(); }
    ctx.fillStyle = '#c45a3a'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, cy + r * 0.36, r * 0.17, r * 0.095, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(240,220,190,0.6)'; ctx.lineWidth = Math.max(0.6, r * 0.014); ctx.stroke(); ctx.fillStyle = 'rgba(150,50,30,0.5)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, cy + r * 0.36, r * 0.09, r * 0.045, 0, 0, TAU); ctx.fill();
    shadeBall(ctx, x, cy, r, 0.6); ctx.restore();
  }
  function sun(ctx, x, y, h) {
    const r = h / 2, cy = y - r; A.glow(ctx, x, cy, r * 1.35, '#ffb84a', 0.4);
    const g = ctx.createRadialGradient(x, cy, r * 0.1, x, cy, r); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.6, '#ffd257'); g.addColorStop(0.92, '#ffa42a'); g.addColorStop(1, '#ee7f16'); ctx.fillStyle = g; disc(ctx, x, cy, r); ctx.fill();
    if (r > 30) { for (const [dx, dy, k] of [[-0.3, -0.18, 0.05], [0.25, 0.3, 0.038], [0.36, 0.24, 0.022]]) { ctx.fillStyle = 'rgba(190,90,20,0.55)'; ctx.beginPath(); ctx.ellipse(x + dx * r, cy + dy * r, k * r * 1.7, k * r * 1.3, 0.4, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(90,35,10,0.8)'; ctx.beginPath(); ctx.ellipse(x + dx * r, cy + dy * r, k * r, k * r * 0.75, 0.4, 0, TAU); ctx.fill(); } }
  }
  function betelgeuse(ctx, x, y, h) {
    const r = h / 2, cy = y - r; A.glow(ctx, x, cy, r * 1.3, '#ff6a3a', 0.35);
    const g = ctx.createRadialGradient(x - r * 0.2, cy - r * 0.25, r * 0.1, x, cy, r); g.addColorStop(0, '#ffd9a8'); g.addColorStop(0.5, '#f08040'); g.addColorStop(0.9, '#cf4a1c'); g.addColorStop(1, 'rgba(170,50,20,0.0)'); ctx.fillStyle = g; disc(ctx, x, cy, r); ctx.fill();
    if (r > 20) { ctx.save(); disc(ctx, x, cy, r * 0.94); ctx.clip(); for (const [dx, dy, k, c] of [[-0.4, -0.3, 0.45, 'rgba(255,225,170,0.22)'], [0.3, -0.45, 0.35, 'rgba(150,40,15,0.2)'], [0.4, 0.3, 0.5, 'rgba(255,200,140,0.16)'], [-0.35, 0.45, 0.4, 'rgba(140,35,12,0.2)'], [0, 0.05, 0.3, 'rgba(255,235,190,0.16)']]) { const bg = ctx.createRadialGradient(x + dx * r, cy + dy * r, 0, x + dx * r, cy + dy * r, k * r); bg.addColorStop(0, c); bg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = bg; ctx.fillRect(x - r, cy - r, h, h); } ctx.restore(); }
  }
  const PL = [[0.39, '#b0a698', 1], [0.72, '#e8c98a', 1.4], [1, '#5aa0ee', 1.5], [1.52, '#d8704a', 1.2], [5.2, '#d8b48c', 3], [9.58, '#e6d2a0', 2.6], [19.2, '#9fe0e6', 2], [30.07, '#5a7fe6', 2]];
  function solarSystem(ctx, x, y, h, t) {
    const r = h / 2, cy = y - r, k = r / 30.07;
    A.glow(ctx, x, cy, Math.max(4, r * 0.05), '#ffcc55', 0.9); ctx.fillStyle = '#fff3c0'; disc(ctx, x, cy, Math.max(1.2, r * 0.008)); ctx.fill();
    PL.forEach((p, i) => { const rr = p[0] * k; if (rr < 1.5) return; ctx.strokeStyle = 'rgba(190,210,255,' + (i > 3 ? 0.5 : 0.34) + ')'; ctx.lineWidth = 1; disc(ctx, x, cy, rr); ctx.stroke(); const a = i * 2.4 + t * 0.6 / Math.pow(p[0], 1.5), pr = Math.max(1.3, p[2] * r * 0.006); ctx.fillStyle = p[1]; disc(ctx, x + Math.cos(a) * rr, cy + Math.sin(a) * rr, pr); ctx.fill(); if (i === 5 && pr > 2) { ctx.strokeStyle = 'rgba(230,210,160,0.8)'; ctx.lineWidth = Math.max(0.6, pr * 0.3); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * rr, cy + Math.sin(a) * rr, pr * 1.9, pr * 0.6, -0.3, 0, TAU); ctx.stroke(); } });
  }
  /* galaxia spirală, pictată o singură dată */
  function galaxyTex() {
    return A.cached('scale-galaxy2', 720, 720, (c, w) => {
      let sd = 4242; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, gs = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, R = w / 2;
      c.translate(R, R); c.globalCompositeOperation = 'lighter';
      const halo = c.createRadialGradient(0, 0, 0, 0, 0, R); halo.addColorStop(0, 'rgba(255,236,200,0.6)'); halo.addColorStop(0.3, 'rgba(170,175,235,0.26)'); halo.addColorStop(0.7, 'rgba(120,135,220,0.1)'); halo.addColorStop(1, 'rgba(90,110,200,0)'); c.fillStyle = halo; c.fillRect(-R, -R, w, w);
      const arm = (a0, len, wd, n, br) => { for (let i = 0; i < n; i++) { const u = Math.pow(rnd(), 0.8), th = a0 + u * len, rr = R * (0.1 + 0.84 * u) + gs() * R * wd * (0.5 + u), a = th + gs() * 0.1, px = Math.cos(a) * rr, py = Math.sin(a) * rr, hot = rnd(); c.fillStyle = hot > 0.93 ? 'rgba(255,150,170,' + 0.5 * br + ')' : hot > 0.5 ? 'rgba(190,210,255,' + (0.5 - u * 0.25) * br + ')' : 'rgba(255,240,215,' + (0.4 - u * 0.2) * br + ')'; c.beginPath(); c.arc(px, py, 0.6 + rnd() * rnd() * 2.8, 0, TAU); c.fill(); } };
      for (let k = 0; k < 4; k++) {
        const a0 = k * TAU / 4, major = k % 2 === 0;
        c.strokeStyle = 'rgba(130,155,240,' + (major ? 0.085 : 0.05) + ')'; c.lineCap = 'round';
        for (const lw of [78, 46, 22]) { c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, th = a0 + u * 4.6, rr = R * (0.1 + 0.84 * u); c.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); } c.stroke(); }
        arm(a0, 4.6, 0.065, major ? 3600 : 2000, major ? 1 : 0.75);
      }
      for (let i = 0; i < 1500; i++) { const rr = Math.abs(gs()) * R * 0.9, a = rnd() * TAU; c.fillStyle = 'rgba(255,235,205,' + 0.12 + ')'; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, 0.5 + rnd(), 0, TAU); c.fill(); }
      c.save(); c.rotate(0.5); c.scale(1, 0.42); const bar = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.3); bar.addColorStop(0, 'rgba(255,240,205,0.95)'); bar.addColorStop(0.4, 'rgba(255,215,160,0.4)'); bar.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = bar; c.beginPath(); c.arc(0, 0, R * 0.3, 0, TAU); c.fill(); c.restore();
      const core = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.14); core.addColorStop(0, 'rgba(255,250,235,1)'); core.addColorStop(0.5, 'rgba(255,225,170,0.5)'); core.addColorStop(1, 'rgba(255,210,150,0)'); c.fillStyle = core; c.beginPath(); c.arc(0, 0, R * 0.14, 0, TAU); c.fill();
    });
  }
  function galaxy(ctx, x, y, h, t) { const r = h / 2, tex = galaxyTex(); ctx.save(); ctx.translate(x, y - r); ctx.rotate(t * 0.012); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(tex, -r, -r, h, h); ctx.restore(); }

  const OBJ = [
    { n: 'Furnica', h: 0.005, w: 0.009, f: ant },
    { n: 'Șoarecele', h: 0.05, w: 0.1, f: crt('mouse') },
    { n: 'Pisica', h: 0.25, w: 0.45, f: crt('cat', { v: 'house' }) },
    { n: 'Copilul', h: 1.15, w: 0.4, f: child },
    { n: 'Elefantul', h: 3.2, w: 5, f: crt('elephant') },
    { n: 'Girafa', h: 5.5, w: 3, f: crt('giraffe') },
    { n: 'Casa', h: 9, w: 10, f: house },
    { n: 'Turnul Eiffel', h: 330, w: 125, f: eiffel },
    { n: 'Zgârie-norul cel mai înalt', h: 828, w: 120, f: burj },
    { n: 'Muntele Everest', h: 8849, w: 25000, f: everest },
    { n: 'Luna', h: 3.474e6, w: 3.474e6, f: function (ctx, x, y, h) { window.MoonFace ? window.MoonFace(ctx, x, y - h / 2, h / 2, 180) : A.sphere(ctx, x, y - h / 2, h / 2, '#ccc'); } },
    { n: 'Pământul', h: 1.2742e7, w: 1.2742e7, f: function (ctx, x, y, h, t) { if (window.EarthGlobe) window.EarthGlobe(ctx, x, y - h / 2, h / 2, t * 10, [-0.7, -0.5], 0, {}); else A.sphere(ctx, x, y - h / 2, h / 2, '#2a7ad0'); } },
    { n: 'Jupiter', h: 1.398e8, w: 1.398e8, f: jupiter },
    { n: 'Soarele', h: 1.3927e9, w: 1.3927e9, f: sun },
    { n: 'Steaua Betelgeuse', h: 1.06e12, w: 1.06e12, f: betelgeuse },
    { n: 'Sistemul Solar', h: 9e12, w: 9e12, f: solarSystem },
    { n: 'Galaxia noastră (Calea Lactee)', h: 9.46e20, w: 9.46e20, f: galaxy }
  ];
  function fmtLen(m) {
    if (m >= 9e15) return Math.round(m / 9.46e15).toLocaleString('ro-RO') + ' de ani-lumină';
    if (m >= 1e12) return (m / 1e12).toLocaleString('ro-RO', { maximumFractionDigits: 1 }) + ' miliarde de km';
    if (m >= 1e9) return (m / 1e9).toLocaleString('ro-RO', { maximumFractionDigits: 1 }) + ' milioane de km';
    if (m >= 1e6) return Math.round(m / 1e3).toLocaleString('ro-RO') + ' km';
    if (m >= 1000) return (m / 1000).toLocaleString('ro-RO', { maximumFractionDigits: 1 }) + ' km';
    if (m >= 1) return m.toLocaleString('ro-RO', { maximumFractionDigits: 1 }) + ' m';
    if (m >= 0.01) return Math.round(m * 100) + ' cm';
    return Math.round(m * 1000) + ' mm';
  }
  const times = (n) => n >= 1e6 ? (n / 1e6).toLocaleString('ro-RO', { maximumFractionDigits: 0 }) + ' milioane' : n >= 1000 ? Math.round(n).toLocaleString('ro-RO') : n >= 10 ? Math.round(n) : n.toLocaleString('ro-RO', { maximumFractionDigits: 1 });
  const hash = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* peisajul: dealuri îndepărtate, pajiște, fire de iarbă la mărimea lor reală (uriașe lângă furnică, puf lângă copil) */
  function landscape(ctx, FW, H, gy, U, ppm, camX, cxs, s, t, a) {
    ctx.save(); ctx.globalAlpha = a;
    A.cloud(ctx, FW * 0.18 + Math.sin(t * 0.03) * 20, gy - U * 1.25, U * 0.2, 0.75 * a); A.cloud(ctx, FW * 0.62 + Math.sin(t * 0.025 + 2) * 20, gy - U * 1.05, U * 0.15, 0.6 * a);
    const hill = (amp, f, off, c0, c1) => { const g = ctx.createLinearGradient(0, gy - amp, 0, gy); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, gy + 1); for (let x = 0; x <= FW + 24; x += 24) ctx.lineTo(x, gy - amp * (0.45 + 0.4 * A.noise1(x * f + off) + 0.15 * A.noise1(x * f * 3.1 + off * 2))); ctx.lineTo(FW + 24, gy + 1); ctx.fill(); };
    hill(U * 0.3, 0.0021, s * 0.35 + 3, '#a9bfd6', '#bcd0df'); hill(U * 0.17, 0.0038, s * 0.8 + 9, '#93b79a', '#a9c9a0');
    const g = ctx.createLinearGradient(0, gy, 0, H); g.addColorStop(0, '#7dbb58'); g.addColorStop(0.12, '#63a548'); g.addColorStop(1, '#3f7f36'); ctx.fillStyle = g; ctx.fillRect(0, gy, FW, H - gy);
    /* firele de iarbă: 6 cm înălțime, la scara lumii */
    const bh = 0.06 * ppm, ba = clamp((bh - 7) / 12, 0, 1) * clamp((H * 14 - bh) / (H * 6), 0, 1);
    if (ba > 0.01) {
      const sp = 0.011 * Math.max(1, Math.ceil((FW / ppm) / 0.011 / 130)), i0 = Math.floor((camX - cxs / ppm) / sp) - 2, i1 = Math.ceil((camX + (FW - cxs) / ppm) / sp) + 2;
      ctx.lineCap = 'round';
      for (let i = i0; i <= i1; i++) { const r1 = hash(i), r2 = hash(i + 0.5), bx = cxs + (i * sp + (r1 - 0.5) * sp - camX) * ppm, hh = bh * (0.55 + r2 * 0.75), bend = (r1 - 0.5) * hh * 0.5 + Math.sin(t * 1.1 + i) * hh * 0.035, wd = Math.max(1.6, bh * 0.085 * (0.7 + r2 * 0.6)); const far = clamp((wd - 10) / 60, 0, 1), col = r1 > 0.5 ? [96, 158, 70] : [70, 134, 56]; ctx.fillStyle = 'rgba(' + Math.round(lerp(col[0], 150, far * 0.5)) + ',' + Math.round(lerp(col[1], 196, far * 0.5)) + ',' + Math.round(lerp(col[2], 130, far * 0.5)) + ',' + ba * (1 - far * 0.25) + ')'; ctx.beginPath(); ctx.moveTo(bx - wd / 2, gy + 2); ctx.quadraticCurveTo(bx - wd * 0.35 + bend * 0.25, gy - hh * 0.6, bx + bend, gy - hh); ctx.quadraticCurveTo(bx + wd * 0.35 + bend * 0.25, gy - hh * 0.6, bx + wd / 2, gy + 2); ctx.closePath(); ctx.fill(); if (wd > 14) { ctx.strokeStyle = 'rgba(220,240,190,' + 0.35 * ba + ')'; ctx.lineWidth = Math.max(1, wd * 0.04); ctx.beginPath(); ctx.moveTo(bx, gy + 2); ctx.quadraticCurveTo(bx + bend * 0.25, gy - hh * 0.6, bx + bend, gy - hh); ctx.stroke(); } }
    }
    /* marginea de sus a pajiștii: iarbă măruntă, mereu */
    ctx.strokeStyle = 'rgba(58,120,48,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = (-(s * 300) % 9) - 9; x < FW; x += 9) { const k = hash(Math.round(x / 9 + s * 33.4)); ctx.moveTo(x, gy + 1); ctx.lineTo(x + (k - 0.5) * 5, gy - 2 - k * 4); } ctx.stroke();
    ctx.restore();
  }
  /* copaci și un adult lângă casă, ca repere de mărime */
  function props(ctx, ppm, camX, cxs, gy, FW, t) {
    const hx = OBJ[6].x, K = window.Creatures;
    for (const [dx, hm, kind] of [[9.5, 11, 'conifer'], [16, 7.5, 'tree'], [24, 9, 'tree'], [33, 12, 'conifer'], [41, 8, 'tree']]) { const hp = hm * ppm, xp = cxs + (hx + dx - camX) * ppm; if (hp < 5 || hp > 2600 || xp < -hp || xp > FW + hp) continue; A.groundShadow(ctx, xp, gy, hp * 0.35, Math.max(1, hp * 0.03), 0.2); K.draw(kind, ctx, xp, gy, hp, t, {}); }
    const ah = 1.75 * ppm, ax = cxs + (hx + 6.6 - camX) * ppm; if (ah > 9 && ah < 1200 && ax > -ah && ax < FW + ah) window.People.draw(ctx, ax, gy, ah, t, { age: 'adult', hairStyle: 'long', hair: '#7a4a24', shirt: '#3f9a8a', pants: '#3a4668', shadow: true, seed: 7, flip: true });
  }

  defineModule({
    id: 'scale', title: 'Cât de mari sunt lucrurile', sub: 'De la o furnică până la galaxie', ownZoom: true,
    start: function (api) {
      const ctx = api.ctx; let s = 3, target = 3, play = false;
      const N = OBJ.length;
      let x = 0; OBJ.forEach((o, i) => { if (i) x += Math.max(o.w, OBJ[i - 1].w) * 0.35; o.x = x + o.w / 2; x += o.w; });
      const r = api.row('');
      api.button(r, '◀ Mai mic', () => { target = Math.max(0, Math.round(target) - 1); play = false; pb.classList.remove('on'); });
      api.button(r, 'Mai mare ▶', () => { target = Math.min(N - 1, Math.round(target) + 1); play = false; pb.classList.remove('on'); });
      const pb = api.button(r, '🚀 Călătorie automată', () => { play = !play; pb.classList.toggle('on', play); if (play && target >= N - 1) { target = 0; s = 0; } });
      const sl = api.slider(r, { label: 'Mărimea', min: 0, max: N - 1, step: 0.01, value: s, fmt: (v) => OBJ[Math.round(v)].n, onInput: (v) => { target = v; play = false; pb.classList.remove('on'); } });
      api.say('Hai să comparăm mărimile! Începem cu un <b>copil</b> și mergem spre lucruri tot mai mari: munți, Luna, Pământul, Soarele… până la toată <b>galaxia</b>. Apasă <b>Mai mare</b> sau trage cu degetul pe ecran.');
      let drag = null;
      api.pointer({ down: (px) => { drag = { x: px, s: target }; }, move: (px) => { if (drag) { target = clamp(drag.s - (px - drag.x) / 120, 0, N - 1); play = false; } }, up: () => { drag = null; } });
      const lh = (i) => Math.log(OBJ[clamp(i, 0, N - 1)].h);
      return {
        frame: function (dt, t) {
          if (play) { target = Math.min(N - 1, target + dt * 0.35); if (target >= N - 1) { play = false; pb.classList.remove('on'); } }
          s = A.damp(s, target, 4, dt); sl.set(s);
          const W = api.freeW, U = api.unit, H = api.H;
          const i = Math.floor(s), f = s - i, lgH = lerp(lh(i), lh(i + 1), f);
          const viewH = Math.exp(lgH) / 0.5;                      // metri pe înălțimea zonei de desen
          const ppm = (U * 1.6) / viewH;                          // pixeli pe metru
          const camX = Math.exp(lerp(Math.log(OBJ[i].x), Math.log(OBJ[Math.min(N - 1, i + 1)].x), f));
          const space = clamp((s - 9) / 0.9, 0, 1);
          const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, A.mix(A.SCENE.day[0], '#03050e', space)); g.addColorStop(1, A.mix(A.SCENE.day[1], A.SCENE.space[0], space)); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, H);
          if (space > 0.2) A.stars(ctx, api.W, H, t, { alpha: space });
          const gy = api.cy + U * 0.6, cxs = W / 2;
          if (space < 1) landscape(ctx, api.W, H, gy, U, ppm, camX, cxs, s, t, 1 - space);
          else { ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(api.W, gy); ctx.stroke(); }
          if (space < 0.5) props(ctx, ppm, camX, cxs, gy, api.W, t);
          const labs = [];
          for (let k = 0; k < N; k++) {
            const o = OBJ[k], hp = o.h * ppm, xp = cxs + (o.x - camX) * ppm;
            if (hp < 0.6 || xp + o.w * ppm < -50 || xp - o.w * ppm > api.W + 50 || hp > H * 40) continue;
            ctx.save(); o.f(ctx, xp, gy, hp, t); ctx.restore();
            if (hp > 14 && hp < H * 3) labs.push([k, xp, hp]);
          }
          for (const [k, xp, hp] of labs) A.label(ctx, OBJ[k].n, xp, Math.max(gy - Math.min(hp, H) - 18, 100), { size: A.labelSize(U) * (k === Math.round(s) ? 1 : 0.92), color: k === Math.round(s) ? '#ffe08a' : '#fff', bg: A.LABEL_BG });
          const cur = OBJ[Math.round(s)], prev = OBJ[Math.round(s) - 1];
          const bw = Math.min(W - 30, 520), bx = (W - bw) / 2, by = gy + 14;
          A.panel(ctx, bx, by, bw, 62, { r: 12 });
          const fit = (txt, sz) => { ctx.save(); ctx.font = A.font(sz, 700); const w = ctx.measureText(txt).width; ctx.restore(); return w > bw - 20 ? Math.max(12, sz * (bw - 20) / w) : sz; };
          const t1 = cur.n + ': ' + fmtLen(cur.h), t2 = prev ? 'E de ' + times(cur.h / prev.h) + ' ori mai mare decât ' + prev.n.toLowerCase() : '';
          A.text(ctx, t1, W / 2, by + 20, { size: fit(t1, A.fs(U, 0.05, 14)), color: '#ffe08a' });
          if (prev) A.text(ctx, t2, W / 2, by + 44, { size: fit(t2, A.fs(U, 0.036, 12)), color: '#fff' });
        }
      };
    }
  });
})();
