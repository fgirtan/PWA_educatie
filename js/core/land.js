/* ============================================================
   LAND — decorul tipărit, comun tuturor scenelor în aer liber
     Art.land(ctx, x0, x1, gy, s, scroll, {kind, a})  dealurile din spate, pe trei planuri, cu parallax
        kind: 'sat'  = Carpații, ogoare în fâșii, căpițe, plopi și un sat cu biserică
              'wild' = munți și păduri, fără urme de om
     Art.field(ctx, x0, x1, gy, y1, s, scroll, {top, bot})  pajiștea din față
     Art.mat(ctx, x, y, w, h)    rama unei ilustrații (fotografie lipită / planșă / hârtie decupată)
     Art.card(ctx, x, y, w, h)   fișa de hârtie cu text; întoarce culorile cernelii {title, text, dim, line, acc}
   Planurile sunt pictate o singură dată, pe plăci care se repetă, apoi doar se mută.
   ============================================================ */
(function () {
  const A = window.Art, TAU = Math.PI * 2, TW = 1600, TH = 250, BASE = 240;
  const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  /* contur periodic: marginea din dreapta a plăcii se potrivește cu cea din stânga */
  const wave = (x, list) => { let v = 0; for (const [n, a, p] of list) v += a * Math.sin(x / TW * TAU * n + p); return v; };
  const tone = (c, col, y0, y1, d) => { c.fillStyle = col; c.fill(); A.grainFill(c, 0, y0, 0, y1, { dark: d || 0.3, light: 0.14 }); };

  function poplar(c, x, y, h, col) { c.fillStyle = '#4b3a2c'; c.fillRect(x - h * 0.02, y - h * 0.2, h * 0.04, h * 0.2); c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.15, y - h * 0.7, x + h * 0.14, y - h * 0.2, x, y - h * 0.12); c.bezierCurveTo(x - h * 0.14, y - h * 0.2, x - h * 0.15, y - h * 0.7, x, y - h); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(20,20,48,0.22)'; c.fillRect(x + h * 0.015, y - h, h, h); c.restore(); }
  function fir(c, x, y, h, col) { c.beginPath(); c.moveTo(x, y - h); for (const [dx, dy] of [[0.11, 0.66], [0.06, 0.66], [0.18, 0.34], [0.1, 0.34], [0.24, 0]]) c.lineTo(x + dx * h, y - dy * h); for (const [dx, dy] of [[0.24, 0], [0.1, 0.34], [0.18, 0.34], [0.06, 0.66], [0.11, 0.66]]) c.lineTo(x - dx * h, y - dy * h); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(20,20,48,0.2)'; c.fillRect(x, y - h, h, h); c.restore(); }
  function bush(c, x, y, r, col) { c.beginPath(); c.arc(x - r * 0.8, y - r * 0.5, r * 0.65, 0, TAU); c.arc(x, y - r * 0.95, r * 0.85, 0, TAU); c.arc(x + r * 0.85, y - r * 0.5, r * 0.6, 0, TAU); c.rect(x - r * 1.2, y - r * 0.5, r * 2.4, r * 0.5); tone(c, col, y - r * 1.8, y, 0.4); }
  function hay(c, x, y, h) { c.strokeStyle = '#6b4a2c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y - h * 1.16); c.lineTo(x, y); c.stroke(); c.beginPath(); c.moveTo(x - h * 0.36, y); c.quadraticCurveTo(x - h * 0.42, y - h * 0.6, x, y - h); c.quadraticCurveTo(x + h * 0.42, y - h * 0.6, x + h * 0.36, y); c.closePath(); tone(c, '#dcae55', y - h, y, 0.42); }
  function house(c, x, y, w, wall, roof) { c.fillStyle = wall; c.fillRect(x - w / 2, y - w * 0.5, w, w * 0.5); c.fillStyle = 'rgba(20,20,48,0.16)'; c.fillRect(x, y - w * 0.5, w / 2, w * 0.5); c.beginPath(); c.moveTo(x - w * 0.62, y - w * 0.48); c.lineTo(x - w * 0.34, y - w * 0.98); c.lineTo(x + w * 0.34, y - w * 0.98); c.lineTo(x + w * 0.62, y - w * 0.48); c.closePath(); c.fillStyle = roof; c.fill(); c.fillStyle = '#35405a'; c.fillRect(x - w * 0.3, y - w * 0.34, w * 0.16, w * 0.18); c.fillRect(x + w * 0.1, y - w * 0.34, w * 0.16, w * 0.18); }
  function church(c, x, y, h) { c.fillStyle = '#f2e7cf'; c.fillRect(x - h * 0.1, y - h * 0.62, h * 0.2, h * 0.62); c.fillRect(x + h * 0.08, y - h * 0.34, h * 0.42, h * 0.34); c.fillStyle = 'rgba(20,20,48,0.15)'; c.fillRect(x + h * 0.02, y - h * 0.62, h * 0.08, h * 0.62); c.fillStyle = '#7c3a34'; c.beginPath(); c.moveTo(x - h * 0.14, y - h * 0.6); c.lineTo(x, y - h * 0.94); c.lineTo(x + h * 0.14, y - h * 0.6); c.moveTo(x + h * 0.06, y - h * 0.33); c.lineTo(x + h * 0.14, y - h * 0.52); c.lineTo(x + h * 0.46, y - h * 0.52); c.lineTo(x + h * 0.54, y - h * 0.33); c.fill(); c.strokeStyle = '#7c3a34'; c.lineWidth = Math.max(1, h * 0.02); c.beginPath(); c.moveTo(x, y - h * 0.92); c.lineTo(x, y - h * 1.05); c.moveTo(x - h * 0.035, y - h * 1.0); c.lineTo(x + h * 0.035, y - h * 1.0); c.stroke(); c.fillStyle = '#35405a'; c.fillRect(x - h * 0.03, y - h * 0.5, h * 0.06, h * 0.1); }

  /* anotimpul / ora: fiecare drum are peisajul lui */
  const PAL = {
    vara: {},
    toamna: { '#8fb2b6': '#b79a94', '#86ab78': '#c19a58', '#6d9c58': '#a98542', '#4d7b62': '#7a5a3c', '#3f6c59': '#8f4a30', '#4f8550': '#c4632d', '#437650': '#a8472b', '#3c7256': '#d08a2c', '#4b8054': '#dca63c' },
    primavara: { '#8fb2b6': '#a9bccb', '#86ab78': '#a5c48b', '#6d9c58': '#8dbb66', '#4f8550': '#eba9b0', '#437650': '#f2c6c4', '#3c7256': '#6da35c', '#4b8054': '#86b665' },
    amurg: { '#8fb2b6': '#8d8fb4', '#86ab78': '#7f9a86', '#6d9c58': '#5f8768', '#4f8550': '#3f6a5c', '#437650': '#375d57', '#3c7256': '#2f5954', '#4b8054': '#3c6a5c' }
  };
  const toward = (col, q) => (k) => { const a = A.hex(k), b = A.hex(col); return a ? '#' + a.slice(0, 3).map((v, i) => Math.round(v + (b[i] - v) * q).toString(16).padStart(2, '0')).join('') : k; };
  PAL.iarna = toward('#eaf1f5', 0.66); PAL.furtuna = toward('#39485a', 0.6); PAL.vulcan = toward('#7d6a86', 0.55); PAL.lavanda = { '#8fb2b6': '#9a9cc4', '#86ab78': '#a58fc0', '#6d9c58': '#8a7fb4', '#4d7b62': '#4f7a66', '#4f8550': '#7c68ac', '#437650': '#6c5a9c', '#3c7256': '#4c7c5c', '#4b8054': '#5c8a60', '#c9bd6c': '#8f78b8', '#a7b964': '#a7b964', '#739b62': '#7a66a8', '#d9c98a': '#b39acb', '#94b06a': '#8f78b8', '#b89f58': '#c9b27a' };
  PAL.litoral = { '#8fb2b6': '#9cc4cf', '#86ab78': '#9dbb8a', '#6d9c58': '#8fae5e' };
  let PX = PAL.vara; const pc = (k) => typeof PX === 'function' ? PX(k) : PX[k] || k;
  const LAYER = {
    /* creasta: o siluetă cu fețe luminate */
    ridge(c) {
      const pk = [[0, 92], [130, 150], [230, 96], [330, 176], [470, 110], [600, 206], [730, 124], [860, 168], [980, 98], [1120, 186], [1270, 108], [1400, 154], [1510, 86], [1600, 92]];
      c.beginPath(); c.moveTo(0, TH); pk.forEach((p) => c.lineTo(p[0], BASE - p[1])); c.lineTo(TW, TH); c.closePath(); tone(c, pc('#8fb2b6'), BASE - 200, BASE, 0.1);
      c.fillStyle = 'rgba(38,58,96,0.17)'; for (let i = 1; i < pk.length - 1; i++) { const p = pk[i], a = pk[i - 1], b = pk[i + 1]; if (p[1] < a[1] || p[1] < b[1]) continue; c.beginPath(); c.moveTo(p[0], BASE - p[1]); c.lineTo(b[0], BASE - b[1]); c.lineTo(b[0], TH); c.lineTo(p[0] + 34, TH); c.lineTo(p[0] - 10, BASE - p[1] * 0.62); c.lineTo(p[0] + 14, BASE - p[1] * 0.72); c.closePath(); c.fill(); if (p[1] > 165) { c.save(); c.fillStyle = '#f4ecd8'; c.beginPath(); c.moveTo(p[0], BASE - p[1]); c.lineTo(p[0] + 24, BASE - p[1] + 21); c.lineTo(p[0] + 8, BASE - p[1] + 15); c.lineTo(p[0] - 2, BASE - p[1] + 26); c.lineTo(p[0] - 12, BASE - p[1] + 15); c.lineTo(p[0] - 24, BASE - p[1] + 21 * 0.9); c.closePath(); c.fill(); c.restore(); } }
    },
    /* dealuri cu ogoare în fâșii */
    fields(c, wild) {
      const top = (x) => BASE - 62 - wave(x, [[2, 22, 0.6], [5, 9, 2], [3, 8, 4]]); const path = () => { c.beginPath(); c.moveTo(0, TH); for (let x = 0; x <= TW; x += 10) c.lineTo(x, top(x)); c.lineTo(TW, TH); c.closePath(); };
      path(); tone(c, pc('#86ab78'), BASE - 95, BASE, 0.24);
      const r = rng(41);
      if (!wild) { c.save(); path(); c.clip(); const cols = ['#c9bd6c', '#a7b964', '#739b62', '#d9c98a', '#94b06a', '#b89f58'].map(pc);
        for (let i = 0; i < 9; i++) { const cx = 60 + i * 175 + r() * 60, n = 3 + Math.floor(r() * 3), w = 20 + r() * 15, y = top(cx) + 7; for (let j = 0; j < n; j++) { const x = cx + j * w; c.beginPath(); c.moveTo(x, y + j * 2); c.lineTo(x + w, y + j * 2 + 2); c.lineTo(x + w * 1.9 + j * 7, TH); c.lineTo(x + w * 0.7 + j * 7, TH); c.closePath(); c.fillStyle = cols[(i * 2 + j) % cols.length]; c.fill(); A.grainFill(c, 0, y, 0, BASE, { dark: 0.16, light: 0.08 }); } } c.restore(); }
      for (let i = 0; i < 46; i++) { const k = Math.floor(i / 6), x = (k * 215 + 130 + (i % 6) * (10 + r() * 6)) % (TW - 30) + 15; fir(c, x, top(x) + 5 + r() * 8, 15 + r() * 11, r() < 0.5 ? pc('#4d7b62') : pc('#3f6c59')); }
      if (!wild) { const vx = 1010; church(c, vx, top(vx) + 16, 54); [[-62, 19], [-34, 22], [52, 20], [84, 17], [112, 21], [-90, 16]].forEach(([d, w], i) => house(c, vx + d, top(vx + d) + 17 + (i % 3) * 5, w, i % 2 ? '#f1e4c6' : '#e7d3b2', i % 3 ? '#b4553c' : '#8f4337')); }
    },
    /* planul apropiat: pajiște, garduri vii, plopi, căpițe */
    near(c, wild) {
      const top = (x) => BASE - 20 - wave(x, [[3, 9, 1], [7, 3.5, 0], [2, 5, 3]]); c.beginPath(); c.moveTo(0, TH); for (let x = 0; x <= TW; x += 10) c.lineTo(x, top(x)); c.lineTo(TW, TH); c.closePath(); tone(c, pc('#6d9c58'), BASE - 38, BASE + 6, 0.3);
      const r = rng(wild ? 91 : 17);
      if (wild) for (let i = 0; i < 74; i++) { const x = 20 + (i * 211.7 + r() * 30) % (TW - 40), g = Math.sin(x / 120) > -0.2; if (!g) continue; r() < 0.72 ? fir(c, x, top(x) + 8, 34 + r() * 34, r() < 0.5 ? pc('#2f6450') : pc('#3c7256')) : bush(c, x, top(x) + 8, 11 + r() * 6, '#568a4c'); }
      else { for (let i = 0; i < 18; i++) { const x = 30 + i * 88 + r() * 30; bush(c, x, top(x) + 7, 6 + r() * 6, r() < 0.5 ? pc('#4f8550') : pc('#437650')); } [[140, 76], [166, 88], [191, 70], [760, 82], [786, 68], [1290, 74], [1316, 90], [1343, 78], [1368, 62]].forEach(([x, h]) => poplar(c, x, top(x) + 8, h, h % 4 ? pc('#3c7256') : pc('#4b8054'))); [[420, 30], [462, 25], [505, 28], [1010, 27], [1052, 31]].forEach(([x, h]) => hay(c, x, top(x) + 10, h)); }
    }
  };
  function tile(name, wild, res, pal) { PX = PAL[pal] || PAL.vara; return A.cached('land-' + name + (pal || '') + (wild ? 'w' : ''), TW * res, TH * res, (c, w) => { c.scale(w / TW, w / TW); LAYER[name](c, wild); }); }
  A.land = function (ctx, x0, x1, gy, s, scroll, o) {
    o = o || {}; const wild = o.kind === 'wild', T = ctx.getTransform(), res = Math.min(2.4, Math.max(0.25, Math.ceil(s * Math.hypot(T.a, T.b) * 4) / 4));
    for (const [nm, par] of [['ridge', 0.05], ['fields', 0.17], ['near', 0.45]]) {
      if (o.skip === nm || (o.only && o.only !== nm)) continue; const im = tile(nm, wild, res, o.pal), w = TW * s, off = (((scroll || 0) * par + (o.shift || 0) * s) % w + w) % w;
      for (let x = x0 - off; x < x1; x += w) if (x + w > x0) ctx.drawImage(im, x, gy - BASE * s, w, TH * s);
    }
  };
  A.field = function (ctx, x0, x1, gy, y1, s, scroll, o) {
    o = o || {}; const g = ctx.createLinearGradient(0, gy, 0, gy + 260 * s); g.addColorStop(0, o.top || '#7cab57'); g.addColorStop(1, o.bot || '#3f6f45');
    ctx.beginPath(); ctx.rect(x0, gy, x1 - x0, y1 - gy); ctx.fillStyle = g; ctx.fill(); A.grainFill(ctx, 0, gy - 20 * s, 0, gy + 340 * s, { dark: 0.3, light: 0.16 });
    const span = Math.ceil((x1 - x0) / (640 * s) + 1) * 640 * s; ctx.lineCap = 'round';
    for (let r = 0; r < 4; r++) { const y = gy + (14 + r * r * 15 + r * 18) * s; if (y > y1) break; const k = s * (0.8 + r * 0.42), n = Math.round(span / (74 * s)) ; ctx.strokeStyle = r % 2 ? 'rgba(36,74,52,0.55)' : 'rgba(196,214,120,0.5)'; ctx.lineWidth = 1.5 * k; ctx.beginPath();
      for (let i = 0; i < n; i++) { const h = Math.sin(i * 127.1 + r * 311.7) * 43758.5453, f = h - Math.floor(h), x = (((i + f) * span / n - (scroll || 0) * (1 + r * 0.22)) % span + span) % span + x0 - 20 * s, yy = y + f * 9 * k; if (x > x1 + 9) continue; ctx.moveTo(x - 3 * k, yy); ctx.quadraticCurveTo(x - 4 * k, yy - 4 * k, x - 6.5 * k, yy - 6 * k); ctx.moveTo(x, yy); ctx.lineTo(x + 0.5 * k, yy - 9 * k); ctx.moveTo(x + 3 * k, yy); ctx.quadraticCurveTo(x + 4 * k, yy - 4 * k, x + 7 * k, yy - 7 * k); } ctx.stroke(); }
  };
  /* ---------- hârtia ---------- */
  const INK = { space: { title: '#8a4a12', text: '#1a2336', dim: '#4b5467', acc: '#c27a1c', bg: '#f2e6c8' }, body: { title: '#b3261f', text: '#1d332d', dim: '#41574f', acc: '#c5322d', bg: '#fbf8ec' }, how: { title: '#1d4a75', text: '#1d2731', dim: '#4c5a66', acc: '#d2601f', bg: '#f6f3e6' }, earth: { title: '#96420f', text: '#26331f', dim: '#4d5a42', acc: '#d9822b', bg: '#fbf1d6' } };
  const cut = (ctx, x, y, w, h, j) => { ctx.beginPath(); [[0, j], [0.34, 0], [0.71, j * 0.8], [1, 0]].forEach(([u, d], i) => ctx[i ? 'lineTo' : 'moveTo'](x + w * u, y + d)); [[0, 0.48], [j * 0.6, 1]].forEach(([d, v]) => ctx.lineTo(x + w - d, y + h * v)); [[0.62, 0], [0.27, j * 0.8], [0, 0]].forEach(([u, d]) => ctx.lineTo(x + w * u, y + h - d)); ctx.lineTo(x + j * 0.5, y + h * 0.55); ctx.closePath(); };
  A.mat = function (ctx, x, y, w, h) {
    const k = A.world().id, b = k === 'body' ? 0 : 6; ctx.save(); ctx.fillStyle = 'rgba(8,16,24,0.32)'; ctx.fillRect(x - b + 2, y - b + 6, w + b * 2, h + b * 2);
    if (k === 'earth') { cut(ctx, x - b - 2, y - b - 2, w + b * 2 + 4, h + b * 2 + 4, 4); ctx.fillStyle = INK.earth.bg; ctx.fill(); } else { ctx.fillStyle = k === 'body' ? '#1d332d' : INK[k].bg; const e = b || 1.5; ctx.fillRect(x - e, y - e, w + e * 2, h + e * 2); } ctx.restore();
  };
  A.card = function (ctx, x, y, w, h) {
    const k = A.world().id, I = INK[k]; ctx.save(); ctx.fillStyle = 'rgba(8,16,24,0.3)'; ctx.fillRect(x + 3, y + 6, w - 4, h - 1);
    if (k === 'earth') cut(ctx, x, y, w, h, 5); else { ctx.beginPath(); ctx.rect(x, y, w, h); } ctx.fillStyle = I.bg; ctx.fill();
    if (k === 'body') { ctx.strokeStyle = I.text; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = I.text; ctx.fillRect(x, y, w, 5); } if (k === 'how') { ctx.fillStyle = I.acc; ctx.fillRect(x, y, 5, h); } ctx.restore(); return I;
  };
})();
