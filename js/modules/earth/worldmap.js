/* Modul: Harta lumii — continente, oceane, România (harta pictată vine din worlddata.js) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, WM = window.WorldMap, WORLD = window.WORLD;
  const sh = A.shade, rgba = A.rgba;

  /* ============================================================
     Animale desenate local (cele care nu există în Creatures).
     Toate: privesc spre dreapta, tălpile pe y = 0, unități proprii (vezi H/Wd din tabel).
     ============================================================ */
  let LW = 1;
  function bb(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1, y1]; }
  /* formă netedă cu volum (lumină de sus), burtă deschisă opțional, contur */
  function shp(ctx, pts, col, o) {
    o = o || {}; const b = bb(pts); ctx.beginPath(); A.smoothPath(ctx, pts, true, o.tension === undefined ? 0.5 : o.tension);
    const g = ctx.createLinearGradient(0, b[1], 0, b[3]); g.addColorStop(0, sh(col, o.hi === undefined ? 0.22 : o.hi)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -(o.lo === undefined ? 0.3 : o.lo))); ctx.fillStyle = g; ctx.fill();
    if (o.belly) { ctx.save(); ctx.clip(); const h = b[3] - b[1], bg = ctx.createLinearGradient(0, b[3] - h * 0.45, 0, b[3]); bg.addColorStop(0, rgba(o.belly, 0)); bg.addColorStop(1, rgba(o.belly, 0.85)); ctx.fillStyle = bg; ctx.fillRect(b[0] - 5, b[1], b[2] - b[0] + 10, h + 5); ctx.restore(); }
    if (o.line !== false) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke(); }
  }
  function taper(pts, w0, w1) { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); } return L.concat(R.reverse()); }
  const limb = (ctx, pts, w0, w1, col, o) => shp(ctx, taper(pts, w0, w1), col, Object.assign({ hi: 0.1, lo: 0.25 }, o || {}));
  function ell(ctx, x, y, rx, ry, col, rot, line) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (line) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke(); } }
  function eyeL(ctx, x, y, r, t, seed) { const bl = ((t + (seed || 0) * 1.7) % 5.3) < 0.12 ? 0.15 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(1, bl); ell(ctx, 0, 0, r, r, '#1a120c'); ell(ctx, -r * 0.3, -r * 0.3, r * 0.3, r * 0.3, 'rgba(255,255,255,0.8)'); ctx.restore(); }
  function furTop(ctx, pts, col, len, open) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = LW * 0.7; ctx.beginPath(); const n = pts.length; for (let i = 0; i < n - (open ? 1 : 0); i++) { const a = pts[i], b = pts[(i + 1) % n]; const k = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6)); for (let j = 0; j < k; j++) { const u = j / k, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), l = len * (0.6 + ((i * 7 + j * 3) % 5) * 0.1); ctx.moveTo(px, py); ctx.lineTo(px - l * 0.7, py + l * 0.5); } } ctx.stroke(); ctx.restore(); }
  function clipIn(ctx, pts, fn) { ctx.save(); ctx.beginPath(); A.smoothPath(ctx, pts, true, 0.5); ctx.clip(); fn(); ctx.restore(); }
  const paw = (ctx, x, col, w) => ell(ctx, x + w * 0.15, -w * 0.28, w * 0.7, w * 0.36, sh(col, -0.1), 0, true);

  const LOCAL = {
    bear: function (ctx, t, o) {
      const v = o.v || 'brown', col = o.color || (v === 'panda' ? '#f1eee4' : '#7b5536'), dk = v === 'panda' ? '#2b2b30' : sh(col, -0.22), legC = v === 'panda' ? dk : col;
      limb(ctx, [[-30, -30], [-34, -14], [-31, -3]], 15, 11, sh(legC, -0.25)); limb(ctx, [[22, -30], [26, -14], [24, -3]], 13, 10, sh(legC, -0.25));
      const B = [[-47, -34], [-43, -52], [-22, -60], [2, -59], [18, -63], [32, -56], [39, -44], [36, -28], [20, -20], [-10, -18], [-36, -22]];
      shp(ctx, B, col, { belly: sh(col, v === 'panda' ? -0.12 : 0.18) });
      if (v === 'panda') clipIn(ctx, B, () => { ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(12, -70); ctx.quadraticCurveTo(22, -40, 16, -10); ctx.lineTo(38, -10); ctx.quadraticCurveTo(40, -44, 32, -70); ctx.fill(); });
      furTop(ctx, B.slice(1, 6), rgba(sh(col, -0.45), 0.55), 2.4, true);
      limb(ctx, [[-36, -32], [-42, -14], [-38, -3]], 17, 12, legC); paw(ctx, -38, legC, 12); limb(ctx, [[26, -32], [30, -14], [28, -3]], 15, 11, legC); paw(ctx, 28, legC, 11);
      ell(ctx, 42, -59, 5.2, 5.2, dk, 0, true); ell(ctx, 42, -58.6, 2.6, 2.6, sh(dk, 0.2));
      const Hd = [[31, -52], [41, -59], [53, -55], [63, -47], [68, -43], [66, -37], [56, -34], [44, -35], [34, -40]]; shp(ctx, Hd, col);
      shp(ctx, [[55, -46], [66, -44], [67, -38], [58, -35], [53, -39]], v === 'panda' ? '#f6f3ea' : sh(col, 0.3), { line: false });
      ell(ctx, 67, -42.5, 2.6, 2, '#1f1612'); ctx.strokeStyle = '#3a2418'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(66, -38.5); ctx.quadraticCurveTo(61, -36, 56, -37.5); ctx.stroke();
      if (v === 'panda') ell(ctx, 53, -48, 3.6, 4.6, dk, -0.5);
      eyeL(ctx, 53.5, -48, 1.5, t, 3);
    },
    bison: function (ctx, t) {
      const col = '#6d4b33', dk = '#3d2a1e';
      limb(ctx, [[-36, -28], [-40, -13], [-37, -2]], 9, 6, sh(col, -0.3)); limb(ctx, [[18, -26], [20, -12], [19, -2]], 9, 6, sh(dk, -0.2));
      limb(ctx, [[-52, -44], [-58, -34], [-57, -22]], 3, 2, dk); ell(ctx, -57, -19, 2.4, 4.5, dk);
      const B = [[-53, -36], [-49, -52], [-30, -58], [-8, -62], [10, -74], [26, -76], [40, -66], [46, -50], [42, -32], [28, -22], [0, -22], [-30, -24], [-48, -28]]; shp(ctx, B, col);
      const M = [[2, -68], [14, -77], [28, -78], [42, -66], [48, -48], [44, -30], [30, -17], [14, -19], [9, -40]]; shp(ctx, M, dk, { hi: 0.16 }); furTop(ctx, M, rgba('#20140e', 0.55), 3.4);
      limb(ctx, [[-42, -30], [-46, -13], [-43, -2]], 11, 7, col); ell(ctx, -43, -1.6, 4, 2.2, '#2a1c14'); limb(ctx, [[24, -24], [26, -11], [25, -2]], 11, 7, dk); ell(ctx, 25, -1.6, 4, 2.2, '#20140e');
      const Hd = [[38, -60], [50, -58], [60, -47], [63, -35], [57, -26], [48, -27], [41, -38]]; shp(ctx, Hd, '#33231a');
      shp(ctx, [[46, -28], [57, -27], [52, -13]], '#2a1c14', { tension: 0.6 });
      limb(ctx, [[47, -56], [55, -60], [57, -68]], 4.5, 1.2, '#d9ceb6');
      ell(ctx, 61, -33, 2.2, 1.6, '#150e0a'); eyeL(ctx, 54.5, -43, 1.6, t, 1);
    },
    camel: function (ctx, t) {
      const col = '#c9a26a';
      limb(ctx, [[-30, -48], [-33, -26], [-30, -2]], 8, 5, sh(col, -0.22)); limb(ctx, [[18, -48], [21, -24], [18, -2]], 7, 5, sh(col, -0.22));
      limb(ctx, [[-42, -60], [-47, -50], [-47, -38]], 3, 1.6, sh(col, -0.2));
      const B = [[-43, -52], [-39, -66], [-24, -72], [-12, -88], [0, -91], [10, -78], [24, -70], [34, -60], [30, -48], [14, -42], [-14, -42], [-36, -45]]; shp(ctx, B, col, { belly: sh(col, 0.2) });
      shp(ctx, taper([[26, -58], [38, -62], [46, -76], [50, -92]], 17, 9), col, { hi: 0.15 });
      limb(ctx, [[-34, -50], [-40, -27], [-35, -2]], 10, 6, col); ell(ctx, -34, -1.6, 5, 2.4, sh(col, -0.25), 0, true); limb(ctx, [[22, -50], [25, -26], [22, -2]], 9, 5.5, col); ell(ctx, 23, -1.6, 5, 2.4, sh(col, -0.25), 0, true);
      ell(ctx, -39, -27, 2.6, 2.6, sh(col, -0.3)); ell(ctx, 25, -26, 2.4, 2.4, sh(col, -0.3));
      shp(ctx, [[45, -103], [47, -108], [51, -104]], sh(col, -0.1), { tension: 0.6 });
      const Hd = [[43, -97], [51, -102], [61, -99], [70, -94], [70, -88], [61, -86], [50, -87], [44, -90]]; shp(ctx, Hd, col);
      ell(ctx, 69, -92.5, 1.2, 0.9, '#3a2a1c'); ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(70, -89.5); ctx.quadraticCurveTo(64, -88, 59, -89.5); ctx.stroke();
      eyeL(ctx, 56, -96, 1.5, t, 5); ctx.strokeStyle = '#4a3420'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(53.6, -97.6); ctx.quadraticCurveTo(56, -99.2, 58.6, -97.4); ctx.stroke();
    },
    llama: function (ctx, t) {
      const col = '#e6d9c2', dk = '#b89468';
      limb(ctx, [[-18, -34], [-20, -16], [-18, -2]], 6, 4, sh(col, -0.25)); limb(ctx, [[14, -34], [15, -16], [14, -2]], 6, 4, sh(col, -0.25));
      shp(ctx, [[-30, -54], [-36, -50], [-34, -42], [-28, -46]], col, { tension: 0.6 });
      shp(ctx, taper([[14, -50], [21, -66], [23, -80], [24, -92]], 17, 10), col, { hi: 0.12 });
      const B = [[-31, -40], [-29, -56], [-12, -62], [10, -60], [22, -54], [25, -40], [14, -31], [-10, -29], [-25, -31]]; shp(ctx, B, col); furTop(ctx, B, rgba(dk, 0.7), 3);
      limb(ctx, [[-22, -36], [-25, -16], [-23, -2]], 7.5, 4.5, col); ell(ctx, -22.5, -1.4, 3.2, 1.8, '#5a4632'); limb(ctx, [[18, -36], [19, -16], [18, -2]], 7.5, 4.5, col); ell(ctx, 18.5, -1.4, 3.2, 1.8, '#5a4632');
      shp(ctx, [[20, -97], [18, -108], [22, -109], [24, -98]], dk, { tension: 0.6 }); shp(ctx, [[25, -98], [26, -109], [30, -108], [29, -96]], sh(dk, 0.15), { tension: 0.6 });
      const Hd = [[17, -93], [24, -99], [32, -96], [40, -91], [41, -87], [33, -84], [22, -85]]; shp(ctx, Hd, col);
      shp(ctx, [[33, -93], [40, -91], [41, -87], [34, -85]], dk, { line: false });
      ell(ctx, 40, -90, 1.1, 0.8, '#3a2a1c'); eyeL(ctx, 29.5, -92.5, 1.5, t, 2);
    },
    lion: function (ctx, t, o) {
      const jag = o.v === 'jaguar', col = jag ? '#dba84a' : '#cf9e58', mane = '#8a5a2c', tw = Math.sin(t * 1.6) * 3;
      limb(ctx, [[-34, -34], [-40, -18], [-36, -3]], 10, 6.5, sh(col, -0.25)); limb(ctx, [[20, -34], [22, -16], [21, -3]], 9, 6.5, sh(col, -0.25));
      limb(ctx, [[-45, -46], [-58, -42], [-65, -30 + tw * 0.4], [-63, -18 + tw]], 5, 2.6, col); if (!jag) ell(ctx, -63, -15 + tw, 3, 4.6, '#5a3a1c', 0.2);
      const B = [[-47, -40], [-43, -54], [-20, -58], [6, -58], [26, -60], [34, -48], [32, -34], [16, -27], [-10, -29], [-36, -30]]; shp(ctx, B, col, { belly: '#f1dcb4' });
      const spots = (P, n, x0, y0, w, h) => clipIn(ctx, P, () => { for (let i = 0; i < n; i++) { const x = x0 + ((i * 37) % 100) / 100 * w, y = y0 + ((i * 53) % 100) / 100 * h; ell(ctx, x, y, 2.5, 2, 'rgba(56,34,16,0.9)', i); ell(ctx, x + 0.2, y, 1.1, 0.8, 'rgba(190,120,40,0.95)', i); } });
      if (jag) spots(B, 34, -46, -58, 80, 24);
      limb(ctx, [[-38, -40], [-47, -20], [-40, -3]], 15, 7, col); paw(ctx, -40, col, 8); limb(ctx, [[26, -38], [28, -18], [27, -3]], 11, 7, col); paw(ctx, 27, col, 8);
      const Mn = [[12, -50], [16, -70], [30, -81], [46, -79], [54, -66], [50, -46], [38, -32], [22, -34]]; if (!jag) { shp(ctx, Mn, mane, { hi: 0.2 }); furTop(ctx, Mn, rgba('#4a2c12', 0.6), 3.6); } else shp(ctx, taper([[24, -52], [34, -58], [40, -62]], 20, 15), col, { line: false });
      ell(ctx, 38, -72, 4, 4, col, 0, true);
      const Hd = [[33, -66], [41, -73], [52, -69], [60, -61], [62, -55], [57, -49], [45, -49], [36, -54]]; shp(ctx, Hd, col); if (jag) spots(Hd, 8, 34, -72, 14, 14);
      shp(ctx, [[50, -61], [60, -60], [62, -55], [56, -50], [49, -52]], '#f1dcb4', { line: false });
      ell(ctx, 60.5, -59, 2.2, 1.6, '#3a2018'); ctx.strokeStyle = '#5a3420'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(61, -54.5); ctx.quadraticCurveTo(57, -52, 52, -53); ctx.stroke();
      eyeL(ctx, 48.5, -63, 1.6, t, 4);
    },
    kangaroo: function (ctx, t) {
      const col = '#b98459';
      limb(ctx, [[-14, -24], [-34, -11], [-54, -4], [-72, -2.5]], 15, 3.5, col);
      limb(ctx, [[16, -68], [25, -62], [30, -54]], 4.5, 2.8, sh(col, -0.25));
      ell(ctx, -1, -27, 15, 12, sh(col, -0.25), -0.5); limb(ctx, [[4, -3.4], [18, -2.6], [30, -2]], 5.5, 3.6, sh(col, -0.25));
      const B = [[-22, -22], [-24, -40], [-14, -58], [0, -72], [10, -81], [19, -77], [21, -62], [15, -44], [9, -28], [-4, -15], [-16, -13]]; shp(ctx, B, col, { belly: '#ecd9bd' });
      ell(ctx, -7, -25, 16.5, 13, col, -0.5, true); limb(ctx, [[-2, -17], [-12, -8], [-7, -3.5]], 8.5, 6, col); limb(ctx, [[-9, -3.6], [9, -2.8], [24, -2.2]], 6.5, 4, col);
      limb(ctx, [[13, -66], [23, -59], [28, -51]], 5.5, 3, col);
      shp(ctx, [[13, -92], [9, -106], [15, -109], [19, -94]], col, { tension: 0.6 }); shp(ctx, [[19, -94], [20, -109], [26, -108], [25, -93]], sh(col, 0.12), { tension: 0.6 });
      const Hd = [[7, -80], [11, -90], [20, -94], [30, -90], [38, -85], [39, -80], [31, -77], [18, -75]]; shp(ctx, Hd, col, { belly: '#ecd9bd' });
      ell(ctx, 38, -83.5, 2, 1.5, '#2a1a12'); eyeL(ctx, 26, -87.5, 1.6, t, 6);
    },
    koala: function (ctx, t) {
      const col = '#9a9fa6', bark = '#b9ab98';
      /* trunchi de eucalipt + o ramură cu frunze */
      ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(6, -104); ctx.lineTo(19, -104); ctx.lineTo(21, 0); ctx.closePath(); const g = ctx.createLinearGradient(5, 0, 21, 0); g.addColorStop(0, sh(bark, 0.2)); g.addColorStop(0.6, bark); g.addColorStop(1, sh(bark, -0.3)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = sh(bark, -0.5); ctx.lineWidth = LW; ctx.stroke();
      ctx.strokeStyle = rgba('#7a6a58', 0.6); ctx.lineWidth = LW * 0.8; for (const yy of [-12, -34, -58, -86]) { ctx.beginPath(); ctx.moveTo(8, yy); ctx.quadraticCurveTo(12, yy - 5, 11, yy - 12); ctx.stroke(); }
      limb(ctx, [[18, -84], [32, -94], [44, -98]], 5, 2, bark);
      for (const [lx, ly, a] of [[30, -92, 0.9], [38, -96, 1.2], [44, -98, 0.5], [34, -94, 2.0], [42, -97, 1.9], [24, -102, -0.3], [12, -104, -0.8]]) { ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + Math.sin(t * 1.2 + lx) * 0.05); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3.4, 7, 0, 15); ctx.quadraticCurveTo(-3.4, 7, 0, 0); ctx.fillStyle = '#6f9a62'; ctx.fill(); ctx.strokeStyle = '#3f6a3c'; ctx.lineWidth = LW * 0.7; ctx.stroke(); ctx.restore(); }
      const B = [[-25, -26], [-24, -48], [-11, -60], [3, -56], [8, -40], [6, -24], [-8, -18]]; shp(ctx, B, col, { belly: '#e6e8ea' }); furTop(ctx, B, rgba('#5a5f66', 0.55), 2.4);
      limb(ctx, [[-10, -25], [4, -25], [13, -28]], 9, 6, col); limb(ctx, [[-6, -47], [6, -50], [13, -48]], 8, 5.5, col);
      for (const ex of [-16, 8]) { ell(ctx, ex, -76, 8, 8, col, 0, true); ell(ctx, ex, -75.5, 4.6, 4.6, '#eceef0'); }
      shp(ctx, [[-17, -68], [-13, -79], [-4, -82], [6, -79], [10, -68], [6, -58], [-4, -55], [-13, -58]], col);
      ell(ctx, -1, -65, 3.4, 5.2, '#2a2a2e'); eyeL(ctx, -8.5, -69.5, 1.5, t, 2); eyeL(ctx, 4.5, -69.5, 1.5, t, 2);
    },
    croc: function (ctx, t) {
      const col = '#70804c', tw = Math.sin(t * 0.9) * 2;
      limb(ctx, [[-30, -12], [-50, -10], [-68, -6 + tw * 0.5], [-84, -3 + tw]], 16, 2.5, col);
      limb(ctx, [[-16, -9], [-20, -4], [-14, -1.5]], 6, 4.5, sh(col, -0.25)); limb(ctx, [[24, -9], [29, -4], [34, -1.5]], 6, 4.5, sh(col, -0.25));
      const B = [[-37, -8], [-34, -20], [-12, -24], [12, -23], [30, -20], [37, -12], [28, -5], [0, -4], [-24, -5]]; shp(ctx, B, col, { belly: '#d8d6a8' });
      const Hd = [[29, -19], [39, -22], [45, -23], [50, -19], [58, -15], [72, -13.5], [75, -10.5], [71, -7.5], [50, -6.5], [34, -6]]; shp(ctx, Hd, col, { belly: '#d8d6a8' });
      ctx.fillStyle = sh(col, -0.35); for (let x = -78; x < 28; x += 6) { const h = x < -34 ? 3 + (x + 84) * 0.04 : 3.6, y0 = x < -34 ? lerp(-4, -17, (x + 84) / 50) : -23 + Math.abs(x) * 0.02; ctx.beginPath(); ctx.moveTo(x - 2.6, y0 + 1); ctx.lineTo(x, y0 - h); ctx.lineTo(x + 2.6, y0 + 1); ctx.fill(); }
      ctx.strokeStyle = '#3a4426'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(75, -10.5); ctx.quadraticCurveTo(60, -9, 44, -11.5); ctx.stroke();
      ctx.fillStyle = '#f4f0e0'; for (let x = 48; x < 73; x += 4) { ctx.beginPath(); ctx.moveTo(x, -10.2); ctx.lineTo(x + 1, -7.6); ctx.lineTo(x + 2, -10.1); ctx.fill(); }
      limb(ctx, [[-22, -10], [-28, -4], [-21, -1.5]], 7.5, 5, col); limb(ctx, [[20, -10], [26, -4], [31, -1.5]], 7.5, 5, col);
      ell(ctx, 45, -20.5, 2.4, 2, '#c8b84a', 0, true); ell(ctx, 45, -20.5, 0.6, 1.7, '#14100a'); ell(ctx, 72.5, -13, 0.9, 0.7, '#28301a');
    },
    penguin: function (ctx, t, o) {
      const chick = o.v === 'chick', dk = chick ? '#8f969e' : '#2b303b', sw = Math.sin(t * 1.4) * 0.03;
      ctx.save(); ctx.rotate(sw);
      ell(ctx, 1, -1.6, 5, 2.2, '#3a3530', 0, true); ell(ctx, 9, -1.6, 5, 2.2, '#3a3530', 0, true);
      const B = [[-12, -4], [-16, -24], [-14, -46], [-8, -60], [0, -68], [8, -67], [13, -57], [15, -40], [15, -20], [10, -4]]; shp(ctx, B, dk, { hi: 0.25 });
      clipIn(ctx, B, () => { if (chick) { ctx.fillStyle = '#c9ced4'; ctx.beginPath(); A.smoothPath(ctx, [[-3, -3], [-1, -30], [3, -46], [14, -46], [18, -28], [14, -2]], true); ctx.fill(); ctx.fillStyle = '#24272e'; ctx.fillRect(-20, -72, 40, 13); ell(ctx, 6, -60.5, 6.5, 5.2, '#f4f4f2'); return; } const g = ctx.createLinearGradient(0, -58, 0, -6); g.addColorStop(0, '#f2c64a'); g.addColorStop(0.22, '#fbf3d8'); g.addColorStop(1, '#f4f2ec'); ctx.fillStyle = g; ctx.beginPath(); A.smoothPath(ctx, [[-3, -3], [-1, -30], [3, -50], [8, -57], [14, -50], [18, -28], [14, -2]], true); ctx.fill(); ell(ctx, 2, -58, 3.4, 5, '#f0b63a', 0.3); });
      shp(ctx, [[1, -49], [-5, -37], [-5, -19], [-1, -16], [4, -34]], dk, { hi: 0.3 });
      shp(ctx, taper([[9, -64.5], [17, -62.5], [24, -60]], 4.6, 0.8), '#2a2a30'); if (!chick) { ctx.strokeStyle = '#e8904a'; ctx.lineWidth = LW * 1.2; ctx.beginPath(); ctx.moveTo(11, -62.4); ctx.lineTo(20, -60.4); ctx.stroke(); } else furTop(ctx, B.slice(0, 5), 'rgba(90,96,104,0.5)', 2.2, true);
      eyeL(ctx, 6, -63.5, 1.3, t, 1);
      ctx.restore();
    },
    seal: function (ctx, t) {
      const col = '#8e949c';
      shp(ctx, [[-50, -9], [-65, -14], [-71, -6], [-64, -1.5], [-54, -2]], sh(col, -0.2));
      const B = [[-53, -6], [-40, -16], [-18, -24], [8, -26], [25, -28], [35, -36], [45, -39], [54, -33], [52, -22], [40, -13], [20, -4], [-10, -2], [-40, -2]]; shp(ctx, B, col, { belly: '#d9dcdf' });
      clipIn(ctx, B, () => { ctx.fillStyle = 'rgba(70,76,84,0.4)'; for (let i = 0; i < 26; i++) { const x = -44 + (i * 37) % 86, y = -24 + (i * 11) % 14; ctx.beginPath(); ctx.ellipse(x, y, 1.8 + (i % 3) * 0.6, 1.2, i, 0, TAU); ctx.fill(); } });
      shp(ctx, [[15, -11], [20, -2], [33, 0], [29, -9]], sh(col, -0.22));
      ell(ctx, 54, -33.5, 1.8, 1.4, '#1c1c20'); eyeL(ctx, 45.5, -34, 2, t, 3);
      ctx.strokeStyle = 'rgba(240,240,240,0.7)'; ctx.lineWidth = LW * 0.6; ctx.beginPath(); for (const a of [0.15, 0.4, 0.65]) { ctx.moveTo(51.5, -30.5); ctx.lineTo(51.5 + Math.cos(a) * 8, -30.5 + Math.sin(a) * 8); } ctx.stroke();
    }
  };
  /* dimensiunile desenelor locale: [înălțime, lățime, centrul pe x] */
  const DIM = { bear: [68, 118, 10], bison: [80, 124, 2], camel: [110, 120, 12], llama: [110, 80, 2], lion: [84, 132, -2], kangaroo: [110, 114, -16], koala: [106, 76, 10], croc: [26, 162, -4], penguin: [69, 42, 4], seal: [40, 128, -8] };
  /* zebră = calul din Creatures, cu dungi puse peste el */
  let zc = null;
  function zebra(ctx, x, y, hpx, t, k) {
    const S = Math.ceil(hpx * k * 1.9) + 8; if (!zc) zc = document.createElement('canvas'); if (zc.width !== S) { zc.width = S; zc.height = S; }
    const g = zc.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.setTransform(k, 0, 0, k, S / 2, S * 0.92);
    window.CreatureH('horse', g, 0, 0, hpx, t, { moving: false, color: '#f3efe6' });
    g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#26221f'; g.lineCap = 'round'; const u = hpx / 100;
    g.lineWidth = 3.3 * u; g.beginPath(); for (let i = -9; i < 11; i++) { const xx = i * 8.6 * u; g.moveTo(xx + 5 * u, -hpx * 1.05); g.quadraticCurveTo(xx - 3 * u, -hpx * 0.75, xx + 1.5 * u, -hpx * 0.47); } g.stroke();
    g.lineWidth = 2.4 * u; g.beginPath(); for (let yy = 0.42; yy > 0.06; yy -= 0.07) { g.moveTo(-hpx, -hpx * yy); g.lineTo(hpx, -hpx * yy - 2 * u); } g.stroke();
    g.globalCompositeOperation = 'source-over';
    ctx.drawImage(zc, x - S / 2 / k, y - S * 0.92 / k, S / k, S / k);
  }
  /* animalele fiecărui continent: [nume, sursă, mărime relativă, opțiuni] */
  const AN = {
    namerica: [['Vultur', 'c:bird', 0.5, { v: 'eagle', fly: 1 }], ['Urs grizzly', 'l:bear', 0.78, { color: '#6f4c30' }], ['Bizon', 'l:bison', 0.86]],
    samerica: [['Papagal', 'c:bird', 0.42, { color: '#d8452e', fly: 1 }], ['Jaguar', 'l:lion', 0.6, { v: 'jaguar' }], ['Lamă', 'l:llama', 0.92]],
    europe: [['Cerb', 'c:horse', 0.9, { v: 'deer' }], ['Urs brun', 'l:bear', 0.74], ['Bufniță', 'c:bird', 0.46, { v: 'owl', fly: 1 }]],
    asia: [['Urs panda', 'l:bear', 0.7, { v: 'panda' }], ['Tigru', 'c:cat', 0.62], ['Elefant', 'c:elephant', 1], ['Cămilă', 'l:camel', 0.96]],
    africa: [['Leu', 'l:lion', 0.66], ['Girafă', 'c:giraffe', 1.12], ['Elefant', 'c:elephant', 0.94], ['Zebră', 'z', 0.78]],
    australia: [['Cangur', 'l:kangaroo', 0.92], ['Koala', 'l:koala', 0.84], ['Șopârlă', 'c:lizard', 0.24], ['Crocodil', 'l:croc', 0.22]],
    greenland: [['Urs polar', 'l:bear', 0.8, { color: '#f2efe4' }]],
    antarctica: [['Pinguin imperial', 'l:penguin', 0.74], ['Pui de pinguin', 'l:penguin', 0.4, { flip: 1, v: 'chick' }], ['Focă', 'l:seal', 0.36]]
  };
  function animalW(a, h) { const src = a[1]; if (src === 'z') return window.CreatureW('horse', h, {}); if (src[0] === 'c') return window.CreatureW(src.slice(2), h, a[3] || {}); const d = DIM[src.slice(2)]; return h * d[1] / d[0]; }
  function drawAnimal(ctx, a, x, y, h, t, k, i) {
    const src = a[1], o = a[3] || {};
    if (src === 'z') return zebra(ctx, x, y, h, t, k);
    if (src[0] === 'c') return window.CreatureH(src.slice(2), ctx, x, o.fly ? y - h * 0.5 + Math.sin(t * 1.3 + i) * h * 0.06 : y, h, t + i * 1.7, Object.assign({ moving: false }, o));
    const nm = src.slice(2), d = DIM[nm], s = h / d[0], f = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(x - d[2] * s * f, y); ctx.scale(s * f, s * (1 + Math.sin(t * 1.6 + i * 2) * 0.008)); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; LW = Math.max(1.1, 0.95 / (s * k));
    LOCAL[nm](ctx, t + i * 1.3, o); ctx.restore();
  }

  const OCEANS = [['Oceanul Pacific', -150, 20], ['Oceanul Atlantic', -35, 24], ['Oceanul Indian', 78, -22], ['Oceanul Arctic', 0, 81.5], ['Oceanul Pacific', 168, 12], ['Oceanul Antarctic', -110, -62]];
  const NAMEPOS = { namerica: [-102, 46], samerica: [-58, -12], europe: [1, 65.5], asia: [96, 50], africa: [20, 9], australia: [134, -25], antarctica: [40, -79] };
  const MAIN = ['europe', 'asia', 'africa', 'namerica', 'samerica', 'australia', 'antarctica'];

  defineModule({
    id: 'worldmap', title: 'Harta lumii', sub: 'Continentele, oceanele și unde e România',
    start: function (api) {
      const ctx = api.ctx; let sel = null, selT = 0, selK = 0, roK = 0;
      const r = api.row(''), bs = {};
      MAIN.forEach((k) => { bs[k] = api.button(r, WORLD[k].n, () => pick(k)); });
      const br = api.button(r, '📍 România', () => { pick('europe'); selT = 0; ro = 1; api.say('<b>📍 România</b> e în sud-estul Europei. Are munți (Carpații), dealuri, câmpii, Delta Dunării și ieșire la <b>Marea Neagră</b>. Capitala e <b>București</b>.'); });
      let ro = 0;
      function pick(k) { sel = k; selT = 0; ro = 0; for (const q in bs) bs[q].classList.toggle('on', q === k); const w = WORLD[k]; api.say('<b>' + w.n + '.</b> ' + w.f); }
      api.say('Pe Pământ sunt <b>7 continente</b> (bucăți mari de uscat) și <b>5 oceane</b>. Atinge un continent ca să vezi ce animale trăiesc acolo!');
      let V = null, mapY = 0, stripH = 180;
      const MH = WM.H, GAP = 14;
      function layout() {
        const L = api.W >= 700 ? 80 : 6, ph = api.panel ? api.panel.offsetHeight : 0, fh = Math.max(120, 2 * (api.H - ph - api.cy) - 8), fw = Math.max(120, api.freeW - L - 8);
        stripH = clamp(fh / (fw / 1000) - MH - GAP, 170, 440); V = window.Fit(api, 1000, MH + (GAP + stripH) * selK);
      }
      api.pointer({ down: (x, y) => { if (!V) return; const p = V.inv(x, y), yy = p[1] - mapY; if (yy < 0 || yy > MH) return; const ll = WM.inv(p[0], yy), k = WM.hit(ll[0], ll[1]); if (k === 'greenland') pick('greenland'); else if (k) pick(k); } });

      /* lupa cu România: aceleași contururi, mărite */
      const RB = [16.5, 35.5, 42.2, 49.8], RAS = (RB[1] - RB[0]) * Math.cos(46 * Math.PI / 180) / (RB[3] - RB[2]);
      function roInset(w, h, s) {
        return A.cached('wm-ro' + Math.round(s * 10), w * s, h * s, (c) => {
          c.scale(s, s); const tf = (lo, la) => [(lo - RB[0]) / (RB[1] - RB[0]) * w, (RB[3] - la) / (RB[3] - RB[2]) * h], u = w / 330;
          const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a86c6'); g.addColorStop(1, '#2a6fb0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.lineJoin = 'round'; c.lineCap = 'round';
          for (const [lw, a] of [[16 * u, 0.12], [7 * u, 0.2]]) { c.strokeStyle = 'rgba(140,210,240,' + a + ')'; c.lineWidth = lw; WM.pathKeys(c, ['europe', 'asia'], tf); c.stroke(); }
          WM.pathKeys(c, ['europe', 'asia'], tf); c.fillStyle = '#b9c79c'; c.fill(); c.save(); c.clip();
          /* relieful din jur, discret */
          c.beginPath(); WM.trace(c, WM.ROMANIA, tf); const rg = c.createLinearGradient(0, tf(0, 48.3)[1], 0, tf(0, 43.6)[1]); rg.addColorStop(0, '#f6d77a'); rg.addColorStop(1, '#efc45a'); c.fillStyle = rg; c.fill();
          c.save(); c.clip();
          /* câmpii verzi în sud și est, podiș în mijloc */
          c.fillStyle = 'rgba(150,190,96,0.55)'; for (const [lo, la, rx, ry] of [[25.5, 44.3, 3.4, 0.7], [27.6, 46.6, 0.8, 1.4], [21.6, 46, 0.9, 1.3], [28.6, 44.6, 0.7, 0.7]]) { const p = tf(lo, la); c.beginPath(); c.ellipse(p[0], p[1], rx * w / (RB[1] - RB[0]), ry * h / (RB[3] - RB[2]), 0, 0, TAU); c.fill(); }
          c.restore();
          c.strokeStyle = '#8a6a2c'; c.lineWidth = 1.6 * u; c.beginPath(); WM.trace(c, WM.ROMANIA, tf); c.stroke();
          /* Dunărea */
          c.strokeStyle = '#3f8fd0'; c.lineWidth = 2.6 * u; c.beginPath(); A.smoothPath(c, [[13, 48.4], [16.4, 48.2], [18.9, 47.75], [19, 46.2], [19.4, 45.3], [20.6, 44.85], [21.6, 44.7], [22.6, 44.55], [22.8, 43.95], [24.2, 43.7], [25.4, 43.65], [26.1, 43.97], [27.2, 44.1], [27.9, 44.3], [28, 45.2], [28.4, 45.35], [29.6, 45.2]].map((q) => tf(q[0], q[1])), false); c.stroke();
          c.lineWidth = 1.5 * u; c.beginPath(); for (const e of [[29.65, 45.4], [29.7, 44.85]]) { const a = tf(28.75, 45.22), b = tf(e[0], e[1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
          /* Carpații: creste cu o față luminată */
          const S = A.pathSampler([[22.9, 48], [24.3, 47.7], [25.3, 47.2], [25.9, 46.5], [26.3, 45.75], [25.6, 45.45], [24.5, 45.5], [23.4, 45.35], [22.5, 45.2], [22, 44.75]].map((q) => tf(q[0], q[1])), false, 12);
          const pk = (x, y, hh) => { c.beginPath(); c.moveTo(x - hh * 0.85, y); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.1, y); c.closePath(); c.fillStyle = '#d8c9a8'; c.fill(); c.beginPath(); c.moveTo(x + hh * 0.1, y); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.9, y); c.closePath(); c.fillStyle = '#8c7658'; c.fill(); c.beginPath(); c.moveTo(x - hh * 0.3, y - hh * 0.64); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.28, y - hh * 0.64); c.lineTo(x, y - hh * 0.74); c.closePath(); c.fillStyle = '#fff'; c.fill(); };
          for (let i = 0; i <= 17; i++) { const p = S.at(i / 17), j = Math.sin(i * 7.7) * 0.5 + 0.5; pk(p.x + (j - 0.5) * 8 * u, p.y + 5 * u + (j - 0.5) * 6 * u, (10 + j * 6) * u); }
          for (const q of [[22.7, 46.6], [23.1, 46.3], [22.6, 46.1]]) { const p = tf(q[0], q[1]); pk(p[0], p[1], 9 * u); }
          c.restore();
          WM.pathKeys(c, ['europe', 'asia'], tf); c.strokeStyle = 'rgba(52,72,58,0.85)'; c.lineWidth = 1.2 * u; c.stroke();
          const b = tf(26.1, 44.43); c.fillStyle = '#d83a3a'; c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(b[0], b[1], 4.2 * u, 0, TAU); c.fill(); c.stroke();
        });
      }
      function pin(x, y, s, t) {
        const bob = -Math.abs(Math.sin(t * 2.2)) * s * 0.12;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.22, s * 0.08, 0, 0, TAU); ctx.fill();
        ctx.translate(x, y + bob); const r0 = s * 0.3, cy = -s * 0.7;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-r0 * 0.5, cy * 0.45, -r0 * 1.05, cy * 0.75, -r0, cy); ctx.arc(0, cy, r0, Math.PI, 0); ctx.bezierCurveTo(r0 * 1.05, cy * 0.75, r0 * 0.5, cy * 0.45, 0, 0); ctx.closePath();
        const g = ctx.createLinearGradient(-r0, cy - r0, r0, 0); g.addColorStop(0, '#ff7a70'); g.addColorStop(0.5, '#e5484d'); g.addColorStop(1, '#b4282e'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#7c1a20'; ctx.lineWidth = Math.max(1 / V.k, s * 0.04); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, cy, r0 * 0.42, 0, TAU); ctx.fill(); ctx.restore();
      }

      return {
        frame: function (dt, t) {
          selT += dt; selK = A.damp(selK, sel ? 1 : 0, 7, dt); roK = A.damp(roK, ro ? 1 : 0, 7, dt);
          layout();
          A.scene(ctx, api.W, api.H, 'lab');
          const k = V.k, px = (n) => n / k, LS = A.labelSize(api.unit), narrow = api.W < 700;
          const s = Math.min(2.4, k * api.DPR * 1.3), oc = WM.ocean(s), ld = WM.land(s);
          mapY = 0;
          ctx.save(); V.apply(ctx);
          const xa = 0, xb = 1000, o0 = 0;
          ctx.save(); ctx.translate(0, mapY);
          A.roundRectPath(ctx, -px(2), -px(2), 1000 + px(4), MH + px(4), px(14)); ctx.fillStyle = 'rgba(160,190,230,0.35)'; ctx.fill(); A.roundRectPath(ctx, 0, 0, 1000, MH, px(12)); ctx.clip();
          for (let o = o0; o < xb; o += 1000) ctx.drawImage(oc, o, 0, 1000, MH);
          /* Ecuatorul */
          const eq = WM.P(0, 0)[1]; ctx.strokeStyle = 'rgba(255,224,130,0.55)'; ctx.lineWidth = px(1.3); ctx.setLineDash([px(7), px(6)]); ctx.beginPath(); ctx.moveTo(xa, eq); ctx.lineTo(xb, eq); ctx.stroke(); ctx.setLineDash([]);
          for (let o = o0; o < xb; o += 1000) ctx.drawImage(ld, o, 0, 1000, MH);
          /* numele oceanelor */
          OCEANS.forEach((oc2, i) => { if (narrow && (i === 4 || i === 3)) return; const p = WM.P(oc2[1], oc2[2]); A.text(ctx, oc2[0], p[0], p[1], { size: px(Math.max(12, LS * 0.92)), color: 'rgba(222,240,255,0.92)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' }); });
          A.text(ctx, 'Ecuatorul', WM.P(-112, 0)[0], eq - px(9), { size: px(12), color: 'rgba(255,228,150,0.95)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' });
          /* continentul ales iese în evidență, restul hărții se estompează */
          if (sel && selK > 0.01) {
            ctx.fillStyle = 'rgba(8,18,42,' + (0.5 * selK).toFixed(3) + ')'; ctx.fillRect(xa, 0, xb - xa, MH);
            for (let o = o0; o < xb; o += 1000) {
              ctx.save(); ctx.translate(o, 0); ctx.beginPath(); ctx.rect(0, 0, 1000, MH); ctx.clip();
              WM.pathKeys(ctx, WM.GROUPS[sel]); ctx.save(); ctx.clip(); ctx.globalAlpha = selK; ctx.drawImage(ld, 0, 0, 1000, MH); ctx.restore();
              ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,244,205,' + selK.toFixed(3) + ')'; ctx.lineWidth = px(2.2); ctx.stroke(); ctx.restore();
            }
          }
          /* numele continentelor */
          for (const key of MAIN) {
            const on = key === sel, a = on ? 1 : (narrow ? 0 : 1 - selK); if (a < 0.03) continue;
            const p = WM.P(NAMEPOS[key][0], NAMEPOS[key][1]); ctx.save(); ctx.globalAlpha = a;
            A.label(ctx, WORLD[key].n, p[0], p[1], { size: px(on ? LS * 1.12 : LS), bg: A.LABEL_BG, color: on ? '#ffe08a' : '#fff' }); ctx.restore();
          }
          if (sel === 'greenland') { const p = WM.P(-41, 73); A.label(ctx, WORLD.greenland.n, p[0], p[1], { size: px(LS * 1.12), bg: A.LABEL_BG, color: '#ffe08a' }); }
          /* România */
          ctx.beginPath(); WM.trace(ctx, WM.ROMANIA, WM.P); ctx.fillStyle = '#ffd54a'; ctx.fill(); ctx.strokeStyle = '#b3541e'; ctx.lineWidth = px(1); ctx.stroke();
          const rp = WM.P(25, 45.9); pin(rp[0], rp[1], px(narrow ? 22 : 26), t);
          A.label(ctx, 'Aici suntem noi!', rp[0] + px(16), rp[1] - px(14), { size: px(ro ? LS * 1.1 : Math.max(12, LS * 0.9)), bg: A.LABEL_BG, color: '#ffd9de', align: 'left' });
          ctx.restore();

          /* sub hartă: animalele continentului ales sau lupa cu România */
          const sy = MH + GAP;
          if (sel && selK > 0.02) {
            ctx.save(); ctx.globalAlpha = clamp(selK * 1.3 - 0.3, 0, 1);
            const list = AN[sel] || [];
            if (roK < 0.98 && list.length) {
              ctx.save(); ctx.globalAlpha *= 1 - roK;
              A.panel(ctx, 0, sy, 1000, stripH, { r: px(14), bg: A.SCENE.day[0] });
              ctx.save(); A.roundRectPath(ctx, 0, sy, 1000, stripH, px(14)); ctx.clip(); const skg = ctx.createLinearGradient(0, sy, 0, sy + stripH); skg.addColorStop(0, A.SCENE.day[0]); skg.addColorStop(0.8, A.SCENE.day[1]); ctx.fillStyle = skg; ctx.fillRect(0, sy, 1000, stripH); ctx.restore();
              /* o fâșie de sol sub animale */
              const nameH = px(LS * 1.75) + px(12), gy = sy + stripH - nameH - px(8);
              ctx.save(); A.roundRectPath(ctx, 0, sy, 1000, stripH, px(14)); ctx.clip();
              const gg = ctx.createLinearGradient(0, gy - px(10), 0, sy + stripH); const gc = sel === 'antarctica' || sel === 'greenland' ? ['#eef4f9', '#b9cbdc'] : sel === 'africa' || sel === 'australia' ? ['#d9bd7c', '#a98a54'] : ['#8fb466', '#5d8446']; gg.addColorStop(0, gc[0]); gg.addColorStop(1, gc[1]); ctx.fillStyle = gg;
              ctx.beginPath(); ctx.moveTo(0, gy - px(4)); for (let x = 0; x <= 1000; x += 50) ctx.lineTo(x, gy - px(6) + Math.sin(x * 0.013 + 1) * px(3)); ctx.lineTo(1000, sy + stripH); ctx.lineTo(0, sy + stripH); ctx.fill(); ctx.restore();
              A.label(ctx, 'Animale din ' + WORLD[sel].n, px(12), sy + px(LS * 0.9 + 10), { size: px(LS), bg: A.LABEL_BG, align: 'left', color: '#ffe08a' });
              const n = list.length, slot = 1000 / n, hMax = Math.max(40, stripH - nameH - px(26));
              list.forEach((a, i) => {
                const ap = A.ease.out(clamp(selT * 2.2 - i * 0.25, 0, 1)); if (ap <= 0) return;
                let h = hMax * (0.3 + 0.7 * Math.min(1, a[2] / 1.12)); const w = animalW(a, h); if (w > slot * 0.86) h *= slot * 0.86 / w;
                const x = slot * (i + 0.5);
                A.groundShadow(ctx, x, gy, Math.min(slot * 0.4, h * 0.6), px(5), 0.22);
                ctx.save(); ctx.translate(x, gy); ctx.scale(ap, ap); drawAnimal(ctx, a, 0, 0, h, t, k * api.DPR, i); ctx.restore();
                A.label(ctx, a[0], x, sy + stripH - nameH / 2 - px(2), { size: px(LS), bg: A.LABEL_BG });
              });
              ctx.restore();
            }
            if (roK > 0.02) {
              ctx.save(); ctx.globalAlpha *= roK;
              let h = stripH + GAP + MH * 0.36, w = h * RAS; if (w > 1000) { w = 1000; h = w / RAS; } const x0 = (1000 - w) / 2, iy = sy + stripH - h, tf = (lo, la) => [x0 + (lo - RB[0]) / (RB[1] - RB[0]) * w, iy + (RB[3] - la) / (RB[3] - RB[2]) * h];
              /* de la ac la lupă */
              ctx.strokeStyle = 'rgba(255,220,225,0.7)'; ctx.lineWidth = px(1.5); ctx.setLineDash([px(5), px(5)]); const rq = WM.P(25, 45.9); ctx.beginPath(); ctx.moveTo(rq[0], rq[1] + mapY); ctx.lineTo(tf(25, 46)[0], iy); ctx.stroke(); ctx.setLineDash([]);
              ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = px(18); A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.fillStyle = '#2a6fb0'; ctx.fill(); ctx.restore();
              ctx.save(); A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.clip(); ctx.drawImage(roInset(w, h, Math.min(2.4, k * api.DPR)), x0, iy, w, h); ctx.restore();
              A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = px(1.5); ctx.stroke();
              const lb = (txt, lo, la, tlo, tla, o) => { const p = tf(lo, la), q = tlo === undefined ? null : tf(tlo, tla); A.label(ctx, txt, p[0], p[1], Object.assign({ size: px(LS), bg: A.LABEL_BG }, q ? { tx: q[0], ty: q[1] } : {}, o || {})); };
              lb('România', 24.3, 46.3, undefined, undefined, { size: px(LS * 1.2), color: '#ffe08a' });
              lb('Munții Carpați', 30.3, 48.8, 26.0, 46.7); lb('București', 27.4, 43.05, 26.1, 44.43); lb('Dunărea', 20.3, 43.2, 23.5, 43.82); lb('Delta Dunării', 32.2, 46.4, 29.4, 45.15);
              A.text(ctx, 'Marea Neagră', tf(32, 43.7)[0], tf(32, 43.7)[1], { size: px(Math.max(12, LS)), color: 'rgba(222,240,255,0.95)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' });
              ctx.restore();
            }
            ctx.restore();
          }
          ctx.restore();
        }
      };
    }
  });
})();
