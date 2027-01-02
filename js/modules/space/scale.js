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
  const ob3 = (n, f, o) => function (ctx, x, y, h, t) { if (A.obImg && A.obImg(n) && h > 3) { ctx.imageSmoothingQuality = 'high'; A.ob(ctx, n, x, y, 0, h * ((o && o.k) || 1), o); } else f(ctx, x, y, h, t); };
  const crt = (name, opt) => function (ctx, x, y, hpx, t) { if (window.CreatureH && window.Fauna3) { A.groundShadow(ctx, x, y, hpx * window.CreatureW(name, 1, opt) * 0.45, Math.max(1, hpx * 0.04), 0.22); window.CreatureH(name, ctx, x, y, hpx, t, opt || {}); return; } const m = measure(name), s = 100 * hpx / m.h; A.groundShadow(ctx, x, y, hpx * m.w / m.h * 0.5, Math.max(1, hpx * 0.05), 0.22); window.Creatures.draw(name, ctx, x, y - m.base * s / 100, s, t, Object.assign({ speed: 0 }, opt)); };
  /* elipsă cu volum (lumină din stânga-sus) */
  function ell(ctx, x, y, rx, ry, col, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(1, ry / rx);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); A.grainFill(ctx, -rx, -rx, rx, rx, { dark: 0.28, light: 0.3 }); ctx.strokeStyle = INK; ctx.lineWidth = lwOf(rx * 2); ctx.stroke(); ctx.restore();
  }
  const INK = '#2f2140', lwOf = (h) => clamp(h * 0.012, 0.8, 3.4);
  /* umple drumul curent: culoare plată + grăunte + contur */
  const paper = (ctx, col, x0, y0, x1, y1, h, rule) => { ctx.fillStyle = col; ctx.fill(rule || 'nonzero'); if (h > 24) { ctx.save(); ctx.clip(rule || 'nonzero'); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); A.grainFill(ctx, x0, y0, x1, y1, { dark: 0.22, light: 0.26 }); ctx.restore(); } };
  const edge = (ctx, h) => { ctx.strokeStyle = INK; ctx.lineWidth = lwOf(h); ctx.lineJoin = 'round'; ctx.stroke(); };
  const disc = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const poly = (ctx, pts, x, y, s) => { ctx.beginPath(); pts.forEach((p, i) => { const X = x + p[0] * s, Y = y - p[1] * s; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath(); };

  /* ---------- furnica ---------- */
  function ant(ctx, x, y, h, t) {
    const s = h, col = '#a8442c', lw = Math.max(0.6, s * 0.045);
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
    A.face(ctx, x + s * 0.66, y - s * 0.6, s * 0.075, 'smile', '#1a0c10', 'rgba(255,170,140,0.6)'); if (false) { ctx.beginPath(); ctx.ellipse(x + s * 0.7, y - s * 0.6, s * 0.06, s * 0.075, 0.3, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; }
    ctx.restore();
  }
  /* ---------- copilul ---------- */
  function child(ctx, x, y, h, t) { window.People.draw(ctx, x, y, h, t, { age: 'child', pose: 'wave', shadow: true, shirt: '#ee5a68', shorts: true, pants: '#3a6ad0', seed: 4 }); }
  /* ---------- casa ---------- */
  function house(ctx, x, y, h) {
    const w = h * 1.1, wh = h * 0.58, L = x - w / 2, T = y - wh, lw = Math.max(0.6, h * 0.006), det = h > 60;
    A.groundShadow(ctx, x + w * 0.05, y, w * 0.62, Math.max(1, h * 0.03), 0.25);
    const R = (X, Y, W, H, col) => { ctx.beginPath(); ctx.rect(X, Y, W, H); paper(ctx, col, X, Y, X + W, Y + H, h); edge(ctx, h); };
    R(x + w * 0.2, y - h * 0.97, w * 0.11, h * 0.34, '#b56a5a'); R(x + w * 0.185, y - h * 0.995, w * 0.14, h * 0.045, '#7a5a78');
    R(L, T, w, wh, '#fff3d6'); R(L - w * 0.015, y - h * 0.055, w * 1.03, h * 0.055, '#7a5a78');
    const roof = () => { ctx.beginPath(); ctx.moveTo(L - w * 0.09, T + h * 0.02); ctx.lineTo(x - w * 0.03, y - h); ctx.lineTo(x + w * 0.03, y - h); ctx.lineTo(L + w * 1.09, T + h * 0.02); ctx.closePath(); };
    roof(); paper(ctx, '#e8553c', L - w * 0.1, y - h, L + w * 1.1, T + h * 0.02, h);
    if (det) { ctx.save(); roof(); ctx.clip(); ctx.strokeStyle = '#a8321f'; ctx.lineWidth = lwOf(h) * 0.8; const n = 5, rh = (h - wh) / n; for (let i = 0; i < n; i++) { const yy = y - h + (i + 1) * rh, tw = w * 0.085; ctx.beginPath(); for (let k = -1; k < 15; k++) { const X = L - w * 0.1 + (k + (i % 2) * 0.5) * tw; ctx.moveTo(X, yy - rh * 0.35); ctx.quadraticCurveTo(X + tw / 2, yy + rh * 0.35, X + tw, yy - rh * 0.35); } ctx.stroke(); } ctx.restore(); }
    roof(); edge(ctx, h * 1.2);
    /* ferestre cu obloane și jardiniere */
    for (const fx of [-0.37, 0.15]) { const X = x + w * fx, Y = y - h * 0.47, ww = w * 0.22, hh = h * 0.2; R(X - ww * 0.3, Y - hh * 0.04, ww * 0.26, hh * 1.08, '#3f9a94'); R(X + ww * 1.04, Y - hh * 0.04, ww * 0.26, hh * 1.08, '#3f9a94'); R(X, Y, ww, hh, '#9fd6ee'); ctx.beginPath(); ctx.moveTo(X + ww / 2, Y); ctx.lineTo(X + ww / 2, Y + hh); ctx.moveTo(X, Y + hh / 2); ctx.lineTo(X + ww, Y + hh / 2); ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = lwOf(h) * 1.5; ctx.stroke(); R(X - ww * 0.06, Y + hh, ww * 1.12, hh * 0.24, '#b56a5a'); if (det) for (let k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? '#ffc23d' : '#f48aa8'; disc(ctx, X + ww * (0.06 + k * 0.22), Y + hh * 0.96, hh * 0.1); ctx.fill(); } }
    const dx = x - w * 0.075, dw = w * 0.15, dh = h * 0.35, dy = y - h * 0.05 - dh; ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx, dy + dw / 2); ctx.arc(dx + dw / 2, dy + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw, dy + dh); ctx.closePath(); paper(ctx, '#2f6fd6', dx, dy, dx + dw, dy + dh, h); edge(ctx, h);
    ctx.fillStyle = '#ffc23d'; disc(ctx, dx + dw * 0.78, dy + dh * 0.58, dw * 0.08); ctx.fill(); R(dx - dw * 0.2, y - h * 0.05, dw * 1.4, h * 0.05, '#f6e2b4');
  }
  /* ---------- Turnul Eiffel ---------- */
  function eiffel(ctx, x, y, h) {
    const hw = (u) => h * (0.19 * Math.exp(-3.6 * u) + 0.0035), col = '#b8683f';
    A.groundShadow(ctx, x, y, h * 0.24, Math.max(1, h * 0.012), 0.25);
    const sil = () => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 0.955; ctx.lineTo(x - hw(u), y - u * h); } for (let i = 40; i >= 0; i--) { const u = i / 40 * 0.955; ctx.lineTo(x + hw(u), y - u * h); } ctx.closePath(); ctx.moveTo(x - h * 0.118, y); ctx.bezierCurveTo(x - h * 0.1, y - h * 0.17, x + h * 0.1, y - h * 0.17, x + h * 0.118, y); ctx.closePath(); ctx.moveTo(x - h * 0.03, y - h * 0.205); ctx.quadraticCurveTo(x, y - h * 0.4, x + h * 0.03, y - h * 0.205); ctx.closePath(); };
    sil(); paper(ctx, col, x - h * 0.2, y - h, x + h * 0.2, y, h, 'evenodd');
    if (h > 110) { ctx.save(); sil(); ctx.clip('evenodd'); ctx.lineWidth = Math.max(0.9, h * 0.005); const st = Math.max(7, h * 0.034); for (const d of [-1, 1]) { ctx.strokeStyle = d < 0 ? '#7a3a28' : '#f0a86a'; ctx.beginPath(); for (let k = -h; k < h; k += st) { ctx.moveTo(x + k, y); ctx.lineTo(x + k + d * h, y - h); } ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = A.shade(col, -0.3); for (const [u, t2] of [[0.172, 0.014], [0.348, 0.011], [0.836, 0.008]]) { const ww = hw(u) * 1.14; ctx.fillRect(x - ww, y - u * h - h * t2, ww * 2, h * t2); }
    ctx.fillStyle = A.shade(col, 0.1); for (const [u, t2] of [[0.172, 0.004], [0.348, 0.003]]) { const ww = hw(u) * 1.14; ctx.fillRect(x - ww, y - u * h - h * 0.014, ww * 2, h * t2); }
    ctx.fillStyle = A.shade(col, -0.2); ctx.fillRect(x - h * 0.004, y - h * 0.97, h * 0.008, h * 0.02); ctx.fillRect(x - h * 0.0015, y - h, h * 0.003, h * 0.05);
    sil(); edge(ctx, h * 0.6); if (h > 90) { ctx.fillStyle = '#e8553c'; ctx.beginPath(); ctx.moveTo(x, y - h * 1.005); ctx.lineTo(x + h * 0.06, y - h * 0.985); ctx.lineTo(x, y - h * 0.965); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  /* ---------- zgârie-norul (Burj Khalifa) ---------- */
  function burj(ctx, x, y, h) {
    A.groundShadow(ctx, x, y, h * 0.1, Math.max(1, h * 0.008), 0.25);
    const L = [], R = []; let l = 0.072, r = 0.072; const n = 13;
    for (let i = 0; i <= n; i++) { const u = i / n * 0.8; L.push([-l, u]); R.push([r, u]); if (i % 2) l = Math.max(0.006, l - 0.0115); else r = Math.max(0.006, r - 0.0115); if (i < n) { L.push([-l, u]); R.push([r, u]); } }
    const pts = L.concat([[-0.004, 0.86], [-0.0015, 1], [0.0015, 1], [0.004, 0.86]], R.reverse());
    poly(ctx, pts, x, y, h); paper(ctx, '#8fc4de', x - h * 0.08, y - h, x + h * 0.08, y, h);
    ctx.save(); poly(ctx, pts, x, y, h); ctx.clip(); ctx.fillStyle = '#5c93bd'; ctx.fillRect(x + h * 0.022, y - h, h * 0.1, h); ctx.fillStyle = '#dff1f6'; ctx.fillRect(x - h * 0.05, y - h, h * 0.022, h);
    if (h > 140) { ctx.strokeStyle = 'rgba(47,33,64,0.45)'; ctx.lineWidth = Math.max(0.8, h * 0.003); ctx.beginPath(); const st = Math.max(6, h / 34); for (let yy = y; yy > y - h * 0.86; yy -= st) { ctx.moveTo(x - h * 0.08, yy); ctx.lineTo(x + h * 0.08, yy); } for (const k of [-0.045, -0.02, 0.02, 0.045]) { ctx.moveTo(x + h * k, y); ctx.lineTo(x + h * k * 0.2, y - h * 0.84); } ctx.stroke(); }
    ctx.restore();
    poly(ctx, pts, x, y, h); edge(ctx, h * 0.6);
    ctx.fillStyle = '#7a5a78'; ctx.fillRect(x - h * 0.1, y - h * 0.014, h * 0.2, h * 0.014);
  }
  /* ---------- Everestul ---------- */
  const EV = [[-1.3, 0], [-1.08, 0.17], [-0.93, 0.3], [-0.8, 0.27], [-0.62, 0.5], [-0.47, 0.62], [-0.35, 0.57], [-0.2, 0.8], [-0.08, 0.93], [0, 1], [0.07, 0.9], [0.17, 0.86], [0.27, 0.7], [0.41, 0.62], [0.53, 0.44], [0.67, 0.4], [0.81, 0.26], [0.99, 0.2], [1.3, 0]];
  function everest(ctx, x, y, h) {
    poly(ctx, EV, x, y, h); paper(ctx, '#7a6a9a', x - h * 1.3, y - h, x + h * 1.3, y, h);
    ctx.save(); poly(ctx, EV, x, y, h); ctx.clip();
    /* zăpada, cu marginea de jos zimțată */
    const snow = [[-1.3, 1.1], [-0.72, 0.36], [-0.62, 0.42], [-0.55, 0.34], [-0.46, 0.5], [-0.38, 0.4], [-0.3, 0.56], [-0.22, 0.46], [-0.14, 0.66], [-0.06, 0.55], [0.02, 0.7], [0.1, 0.58], [0.18, 0.68], [0.25, 0.5], [0.33, 0.55], [0.4, 0.42], [0.47, 0.48], [0.55, 0.3], [0.64, 0.34], [0.7, 0.22], [1.3, 1.1]];
    poly(ctx, snow, x, y, h); paper(ctx, '#fff8e6', x - h * 1.3, y - h, x + h * 1.3, y, h); edge(ctx, h * 0.7);
    /* fețele dinspre dreapta, în umbră */
    ctx.fillStyle = 'rgba(72,58,120,0.3)';
    for (const f of [[[0, 1], [0.07, 0.9], [0.17, 0.86], [0.27, 0.7], [0.41, 0.62], [0.3, 0.3], [0.12, 0.42], [0.04, 0.7]], [[-0.47, 0.62], [-0.35, 0.57], [-0.3, 0.2], [-0.42, 0.34]], [[0.67, 0.4], [0.81, 0.26], [0.99, 0.2], [1.3, 0], [0.8, 0]], [[-0.93, 0.3], [-0.8, 0.27], [-0.7, 0], [-0.86, 0.1]]]) { poly(ctx, f, x, y, h); ctx.fill(); }
    if (h > 80) { ctx.strokeStyle = 'rgba(40,50,70,0.3)'; ctx.lineWidth = Math.max(0.6, h * 0.004); ctx.beginPath(); for (const rdg of [[[0, 1], [-0.06, 0.74], [-0.02, 0.5], [-0.1, 0.25]], [[-0.2, 0.8], [-0.26, 0.55], [-0.2, 0.3]], [[-0.62, 0.5], [-0.66, 0.3], [-0.6, 0.12]], [[0.41, 0.62], [0.46, 0.4], [0.42, 0.18]]]) rdg.forEach((p, i) => { if (i) ctx.lineTo(x + p[0] * h, y - p[1] * h); else ctx.moveTo(x + p[0] * h, y - p[1] * h); }); ctx.stroke(); }
    [[0.2, '#5f9a6a', 5], [0.1, '#3f7a5a', 8]].forEach(([k, c, n]) => { ctx.beginPath(); ctx.moveTo(x - h * 1.4, y); for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(x + h * (u * 2.8 - 1.4), y - h * (k + 0.035 * Math.sin(u * n * 6.28 + n))); } ctx.lineTo(x + h * 1.4, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); edge(ctx, h * 0.6); });
    ctx.restore();
    poly(ctx, EV, x, y, h); edge(ctx, h); if (h > 60) A.face(ctx, x - h * 0.02, y - h * 0.72, h * 0.055, 'smile', INK, 'rgba(244,138,168,0.7)');
  }
  /* ---------- corpuri cerești ---------- */
  function shadeBall(ctx, x, cy, r) { ctx.save(); disc(ctx, x, cy, r); ctx.clip(); A.grainFill(ctx, x - r, cy - r, x + r, cy + r, { dark: 0.22, light: 0.26 }); ctx.beginPath(); ctx.arc(x, cy, r * 1.3, 0, TAU); ctx.arc(x - r * 0.3, cy - r * 0.26, r * 1.16, 0, TAU, true); ctx.fillStyle = 'rgba(47,20,64,0.3)'; ctx.fill(); ctx.restore(); disc(ctx, x, cy, r); ctx.strokeStyle = INK; ctx.lineWidth = lwOf(r * 2); ctx.stroke(); }
  const JB = [[-1, 0.2, '#b56a5a'], [-0.8, 0.16, '#f6e2b4'], [-0.64, 0.14, '#e07f4e'], [-0.5, 0.2, '#fff3d6'], [-0.3, 0.16, '#e8553c'], [-0.14, 0.26, '#fff3d6'], [0.12, 0.16, '#c9584a'], [0.28, 0.2, '#f6e2b4'], [0.48, 0.14, '#eab86e'], [0.62, 0.18, '#fff3d6'], [0.8, 0.2, '#b56a5a']];
  function jupiter(ctx, x, y, h, t) {
    const r = h / 2, cy = y - r;
    ctx.save(); disc(ctx, x, cy, r); ctx.clip(); ctx.fillStyle = '#d8b890'; ctx.fillRect(x - r, cy - r, h, h);
    for (const b of JB) { ctx.fillStyle = b[2]; ctx.beginPath(); ctx.moveTo(x - r, cy + b[0] * r); for (let i = 0; i <= 12; i++) ctx.lineTo(x - r + i / 12 * h, cy + (b[0] + Math.sin(i * 1.7 + b[0] * 9) * 0.012) * r); for (let i = 12; i >= 0; i--) ctx.lineTo(x - r + i / 12 * h, cy + (b[0] + b[1] + Math.sin(i * 1.3 + b[0] * 5) * 0.014) * r); ctx.fill(); }
    ctx.fillStyle = '#c45a3a'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, cy + r * 0.36, r * 0.17, r * 0.095, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(240,220,190,0.6)'; ctx.lineWidth = Math.max(0.6, r * 0.014); ctx.stroke(); ctx.fillStyle = 'rgba(150,50,30,0.5)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, cy + r * 0.36, r * 0.09, r * 0.045, 0, 0, TAU); ctx.fill();
    ctx.restore(); shadeBall(ctx, x, cy, r); if (r > 14) A.face(ctx, x - r * 0.12, cy - r * 0.08, r * 0.17, 'smile', INK, 'rgba(232,85,60,0.5)');
  }
  function sun(ctx, x, y, h) {
    const r = h / 2, cy = y - r; A.glow(ctx, x, cy, r * 1.35, '#ffb84a', 0.4);
    if (r < 5) { ctx.fillStyle = '#ffd65a'; disc(ctx, x, cy, r); ctx.fill(); return; } if (A.ob && A.ob(ctx, 'sun', x, y, h, h)) return; A.star(ctx, x, cy, r, performance.now() / 1000, ['#ffd65a', '#ffb340', '#ffa63d', '#f07a30'], { len: 0.22, face: true });
  }
  function betelgeuse(ctx, x, y, h) {
    if (h > 10 && A.obImg && A.obImg('sun')) { const q = A.cached('scale-betel2', 700, 700, (c) => { c.drawImage(A.obImg('sun'), 0, 0, 700, 700); c.globalCompositeOperation = 'source-atop'; c.globalCompositeOperation = 'multiply'; c.beginPath(); c.arc(350, 350, 349, 0, TAU); c.fillStyle = '#ff6a38'; c.fill(); const g = c.createRadialGradient(350, 350, 180, 350, 350, 350); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a83a20'); c.fillStyle = g; c.beginPath(); c.arc(350, 350, 349, 0, TAU); c.fill(); }); A.glow(ctx, x, y - h / 2, h * 0.72, '#ff5a2a', 0.45); ctx.drawImage(q, x - h / 2, y - h, h, h); return; }
    const r = h / 2, cy = y - r; if (r < 5) { ctx.fillStyle = '#f07a3c'; disc(ctx, x, cy, r); ctx.fill(); return; }
    A.star(ctx, x, cy, r * 0.94, performance.now() / 1600, ['#f48a4a', '#e8653c', '#d84a30', '#a8325a'], { len: 0.16 }); A.face(ctx, x, cy, r * 0.17, 'sleep', '#5a1526', 'rgba(255,210,120,0.5)');
  }
  const PL = [[0.39, '#b0a698', 1], [0.72, '#e8c98a', 1.4], [1, '#5aa0ee', 1.5], [1.52, '#d8704a', 1.2], [5.2, '#d8b48c', 3], [9.58, '#e6d2a0', 2.6], [19.2, '#9fe0e6', 2], [30.07, '#5a7fe6', 2]];
  function solarSystem(ctx, x, y, h, t) {
    const r = h / 2, cy = y - r, k = r / 30.07;
    if (A.obImg && A.obImg('saturn') && r > 30) {
      const NP = ['mercury', 'venus', null, 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
      PL.forEach((p, i) => { const rr = p[0] * k; if (rr < 1.5) return; ctx.strokeStyle = 'rgba(190,210,255,' + (i > 3 ? 0.4 : 0.3) + ')'; ctx.lineWidth = 1; disc(ctx, x, cy, rr); ctx.stroke(); const a = i * 2.4 + t * 0.6 / Math.pow(p[0], 1.5), pr = Math.max(1.3, p[2] * r * (p[0] > 4 ? 0.026 : 0.005)), X = x + Math.cos(a) * rr, Y = cy + Math.sin(a) * rr;
        if (pr > 2.5 && NP[i]) { const ring = (m) => { ctx.strokeStyle = 'rgba(226,206,160,0.85)'; ctx.lineWidth = pr * 0.3; ctx.beginPath(); ctx.ellipse(X, Y, pr * 1.8, pr * 0.5, -0.35, m, m + Math.PI); ctx.stroke(); }; if (i === 5) ring(Math.PI); A.ob(ctx, NP[i], X, Y, pr * 2, pr * 2, { ay: 0.5 }); if (i === 5) ring(0); } else { ctx.fillStyle = p[1]; disc(ctx, X, Y, pr); ctx.fill(); } });
      A.glow(ctx, x, cy, r * 0.13, '#ffc24a', 0.8); A.ob(ctx, 'sun', x, cy, r * 0.09, r * 0.09, { ay: 0.5 }); return;
    }
    if (r > 60) A.burst(ctx, x, cy, r * 0.03, '#ffc23d', 10, t * 0.3, '#f07a30', 1.2); else { ctx.fillStyle = '#ffc23d'; disc(ctx, x, cy, Math.max(1.2, r * 0.02)); ctx.fill(); }
    if (r > 40) PL.slice(4).reverse().forEach((p, i) => { disc(ctx, x, cy, p[0] * k); ctx.fillStyle = ['#1f2450', '#2a2f66', '#38407e', '#4a5296'][i]; ctx.fill(); A.grainFill(ctx, x - r, cy - r, x + r, cy + r, { dark: 0.2, light: 0.16 }); });
    if (r > 60) A.burst(ctx, x, cy, r * 0.055, '#ffc23d', 10, t * 0.3, '#f07a30', 1.4);
    PL.forEach((p, i) => { const rr = p[0] * k; if (rr < 1.5) return; ctx.strokeStyle = 'rgba(190,210,255,' + (i > 3 ? 0.5 : 0.34) + ')'; ctx.lineWidth = 1; disc(ctx, x, cy, rr); ctx.stroke(); const a = i * 2.4 + t * 0.6 / Math.pow(p[0], 1.5), pr = Math.max(1.3, p[2] * r * (p[0] > 4 ? 0.026 : 0.005)); ctx.fillStyle = p[1]; disc(ctx, x + Math.cos(a) * rr, cy + Math.sin(a) * rr, pr); ctx.fill(); if (i === 5 && pr > 2) { ctx.strokeStyle = 'rgba(230,210,160,0.8)'; ctx.lineWidth = Math.max(0.6, pr * 0.3); ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * rr, cy + Math.sin(a) * rr, pr * 1.9, pr * 0.6, -0.3, 0, TAU); ctx.stroke(); } });
  }
  /* galaxia spirală, pictată o singură dată */
  const galaxyTex = () => A.cached('scale-galaxy3', 900, 900, (c, w) => { c.translate(w / 2, w / 2); A.galaxy(c, w / 2, ['#2f6fd6', '#a9ccff', '#ffc23d', '#fff3c8'], { arms: 4, ink: '#1a1230', dots: 60 }); });
  function galaxy(ctx, x, y, h, t) { const r = h / 2; if (A.REAL && A.ob && A.ob(ctx, 'galaxie', x, y - r, h * 1.06, h * 1.06, { ay: 0.5, rot: -t * 0.012 })) return; const tex = galaxyTex(); ctx.save(); ctx.translate(x, y - r); ctx.rotate(t * 0.012); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(tex, -r, -r, h, h); ctx.restore(); if (r > 20 && !A.REAL) A.face(ctx, x, y - r - r * 0.03, r * 0.085, 'smile', INK, 'rgba(232,85,60,0.5)'); }

  const OBJ = [
    { n: 'Furnica', h: 0.005, w: 0.009, f: ob3('furnica', ant) },
    { n: 'Șoarecele', h: 0.05, w: 0.1, f: crt('mouse') },
    { n: 'Pisica', h: 0.25, w: 0.45, f: crt('cat', { v: 'house' }) },
    { n: 'Copilul', h: 1.15, w: 0.4, f: child },
    { n: 'Elefantul', h: 3.2, w: 5, f: crt('elephant') },
    { n: 'Girafa', h: 5.5, w: 3, f: crt('giraffe') },
    { n: 'Casa', h: 9, w: 10, f: ob3('casa', house, { k: 1.12 }) },
    { n: 'Turnul Eiffel', h: 330, w: 125, f: ob3('eiffel', eiffel, { k: 1.02 }) },
    { n: 'Zgârie-norul cel mai înalt', h: 828, w: 120, f: ob3('burj', burj) },
    { n: 'Muntele Everest', h: 8849, w: 25000, f: (c, x, y, h, t) => { if (!(A.munte && A.obImg('munte_everest') && A.munte(c, 'everest', x, y + h * 0.05, h * 1.05) !== false)) everest(c, x, y, h, t); } },
    { n: 'Luna', h: 3.474e6, w: 3.474e6, f: function (ctx, x, y, h) { if (A.REAL && A.ob && A.ob(ctx, 'luna', x, y, 0, h)) return; window.MoonFace ? window.MoonFace(ctx, x, y - h / 2, h / 2, 180) : A.sphere(ctx, x, y - h / 2, h / 2, '#ccc'); } },
    { n: 'Pământul', h: 1.2742e7, w: 1.2742e7, f: function (ctx, x, y, h, t) { if (window.EarthGlobe) window.EarthGlobe(ctx, x, y - h / 2, h / 2, t * 10, [-0.7, -0.5], 0, {}); else A.sphere(ctx, x, y - h / 2, h / 2, '#2a7ad0'); } },
    { n: 'Jupiter', h: 1.398e8, w: 1.398e8, f: ob3('jupiter', jupiter) },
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
    A.land(ctx, 0, FW, gy + 4, U / 430, s * 260, { kind: 'wild', shift: 80, pal: 'primavara' }); A.field(ctx, 0, FW, gy, H, U / 430, s * 260);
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
