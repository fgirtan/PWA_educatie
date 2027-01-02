/* Fit — încadrează un desen de mărime fixă (ex. 1000×600) în zona liberă a modulului.
   const v = Fit(api, 1000, 600); ctx.save(); v.apply(ctx); …desen…; ctx.restore();  v.inv(x, y) → coordonate în desen */
(function () {
  window.Fit = function (api, dw, dh, o) {
    o = o || {};
    const L = 6, fh = Math.max(120, api.H - 8);   /* desenul are zona lui: nici panoul, nici uneltele nu-i iau din loc */
    const fw = Math.max(120, api.freeW - L - 8);
    const k = Math.min(fw / dw, fh / dh);
    const ox = L + (fw - dw * k) / 2, oy = api.cy - (dh / 2 + (o.dy || 0)) * k;
    return { k: k, ox: ox, oy: oy, apply: function (ctx) { ctx.translate(ox, oy); ctx.scale(k, k); }, inv: function (x, y) { return [(x - ox) / k, (y - oy) / k]; } };
  };
  /* semnal nervos: puncte luminoase care merg de-a lungul unui drum */
  window.NervePulse = function (ctx, pts, t, o) {
    o = o || {}; const A = window.Art, S = A.pathSampler(pts, false, 80), n = o.n || 3, col = o.color || '#ffe36a', sp = o.speed || 0.8;
    ctx.save(); ctx.strokeStyle = o.nerve || 'rgba(255,220,120,0.55)'; ctx.lineWidth = o.width || 4; ctx.lineCap = 'round'; ctx.beginPath(); A.smoothPath(ctx, pts, false); ctx.stroke(); ctx.restore();
    if (o.active === false) return;
    for (let i = 0; i < n; i++) { const u = ((t * sp + i / n) % 1), p = S.at(u); A.glow(ctx, p.x, p.y, (o.r || 10) * 1.8, col, 0.9); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, (o.r || 10) * 0.35, 0, Math.PI * 2); ctx.fill(); }
  };
  /* creier mic (simbol), văzut din lateral */
  window.MiniBrain = function (ctx, x, y, r, glow, t) {
    const A = window.Art; if (glow > 0) A.glow(ctx, x, y, r * 2.2, '#ffe36a', 0.6 * glow);
    if (A.ob && A.ob(ctx, 'c_creier', x, y + r * 0.1, r * 2.35, 0, { ay: 0.5 })) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* trunchiul, cerebelul și emisfera cu marginea ondulată */
    A.cut(ctx, [[0.18, 0.5], [0.44, 0.46], [0.5, 0.8], [0.42, 1.12], [0.24, 1.1], [0.2, 0.8]], '#c9688a', { line: '#7a2c52', lw: 0.05 });
    A.cut(ctx, [[0.42, 0.42], [0.72, 0.3], [1.0, 0.38], [1.02, 0.66], [0.74, 0.84], [0.44, 0.74]], '#e07a9a', { line: '#7a2c52', lw: 0.05 });
    ctx.strokeStyle = '#a84570'; ctx.lineWidth = 0.05; ctx.beginPath(); for (const q of [0.48, 0.6, 0.72]) { ctx.moveTo(0.52, q - 0.02); ctx.quadraticCurveTo(0.76, q + 0.05, 0.98, q - 0.06); } ctx.stroke();
    A.cut(ctx, [[-1.12, 0.1], [-1.1, -0.28], [-0.84, -0.5], [-0.66, -0.76], [-0.3, -0.8], [0.02, -0.94], [0.36, -0.82], [0.7, -0.76], [0.9, -0.46], [1.14, -0.24], [1.14, 0.1], [0.96, 0.36], [0.66, 0.38], [0.42, 0.56], [0.06, 0.52], [-0.2, 0.62], [-0.5, 0.5], [-0.74, 0.46], [-0.86, 0.3]], '#ff9db0', { line: '#7a2c52', lw: 0.06, dark: 0.34 });
    ctx.strokeStyle = '#c04f74'; ctx.lineWidth = 0.075;
    for (const q of [[-0.84, -0.14, -0.6, -0.36, -0.4, -0.12, -0.52, 0.1], [-0.56, -0.58, -0.3, -0.5, -0.3, -0.3, -0.14, -0.22], [-0.9, 0.2, -0.5, 0.34, -0.2, 0.06, 0.16, 0.2], [0.02, -0.72, -0.06, -0.4, 0.22, -0.34, 0.1, -0.08], [0.4, -0.64, 0.3, -0.38, 0.62, -0.38, 0.5, -0.1], [0.84, -0.3, 0.7, -0.06, 0.98, 0.06, 0.74, 0.18], [0.3, 0.08, 0.4, 0.26, 0.56, 0.08, 0.6, 0.22]]) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.bezierCurveTo(q[2], q[3], q[4], q[5], q[6], q[7]); ctx.stroke(); }
    ctx.restore();
  };
  /* bulă de gând (de la creier) */
  window.ThinkBubble = function (ctx, x, y, s, txt, a) {
    const A = window.Art; ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.font = A.font(s, 800); const w = ctx.measureText(txt).width + s * 1.4, h = s * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; A.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - w * 0.3, y + h * 0.65, s * 0.25, 0, Math.PI * 2); ctx.arc(x - w * 0.38, y + h * 0.95, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b1f33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 1); ctx.restore();
  };
})();
/* desenează o creatură cu o înălțime dată în pixeli, cu picioarele pe y */
(function () {
  const M = {};
  function measure(name, o) {
    const key = name + (o && o.v ? ':' + o.v : '');
    if (M[key]) return M[key];
    const c = document.createElement('canvas'); c.width = 700; c.height = 700; const x = c.getContext('2d');
    window.Creatures.draw(name, x, 350, 500, 100, 0, Object.assign({}, o || {}, { face: 1 }));
    const d = x.getImageData(0, 0, 700, 700).data; let y0 = 700, y1 = 0, x0 = 700, x1 = 0;
    for (let yy = 0; yy < 700; yy += 2) for (let xx = 0; xx < 700; xx += 2) if (d[(yy * 700 + xx) * 4 + 3] > 30) { if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
    return (M[key] = { h: Math.max(1, y1 - y0), w: Math.max(1, x1 - x0), base: y1 - 500, cx: (x0 + x1) / 2 - 350 });
  }
  window.CreatureH = function (name, ctx, x, y, hpx, t, o) {
    o = o || {}; const m = measure(name, o), s = 100 * hpx / m.h, f = o.face === undefined ? 1 : o.face;
    window.Creatures.draw(name, ctx, x - m.cx * s / 100 * f, y - m.base * s / 100, s, t, o);
    return { w: m.w * s / 100, h: hpx };
  };
  window.CreatureW = function (name, hpx, o) { const m = measure(name, o); return m.w * hpx / m.h; };
  window.Emoji = function (ctx, e, x, y, s, rot) { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.font = Math.round(s) + 'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, 0, 0); ctx.restore(); };
})();
