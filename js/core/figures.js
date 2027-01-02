/* Figuri comune, tăiate din hârtie: mașina, roata ei, fețele de la geamuri */
(function () {
  const A = window.Art, TAU = Math.PI * 2, INK = '#3a2440';
  const line = (c, w, col) => { c.strokeStyle = col || INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  /* dreptunghi rotunjit, plat, cu granulație și contur */
  function box(c, x, y, w, h, r, col, lw, o) {
    o = o || {}; A.roundRectPath(c, x, y, w, h, r); c.fillStyle = col; c.fill();
    if (w > 8 && h > 8) A.grainFill(c, x, y, x + Math.min(w, h) * 0.5, y + h * 1.2, { dark: o.dark === undefined ? 0.26 : o.dark, light: 0.28 });
    if (lw !== 0) { A.roundRectPath(c, x, y, w, h, r); line(c, lw || 1.8, o.line); }
  }
  /* geam cu o față în el (fața e tăiată de ramă) */
  function pane(c, shape, t, face, o) {
    o = o || {}; c.save(); c.beginPath(); shape(c); c.fillStyle = o.col || '#bfe6f2'; c.fill(); c.clip();
    if (face) { c.fillStyle = face.shirt || '#3f9a94'; c.beginPath(); c.ellipse(face.x, face.y + face.r * 1.75, face.r * 1.15, face.r, 0, 0, TAU); c.fill(); window.People.head(c, face.x, face.y, face.r, t, face.o || {}); }
    c.fillStyle = 'rgba(255,255,255,0.3)'; const b = o.glint; if (b) { c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] + b[2], b[1]); c.lineTo(b[0] + b[2] - b[3] * 0.5, b[1] + b[3]); c.lineTo(b[0] - b[3] * 0.5, b[1] + b[3]); c.fill(); }
    c.restore(); c.beginPath(); shape(c); line(c, o.lw || 2, o.line);
  }
  function carWheel(c, x, r, ang) {
    c.beginPath(); c.arc(x, -r, r, 0, TAU); c.fillStyle = '#3b3346'; c.fill(); A.grainFill(c, x - r, -2 * r, x + r, 0, { dark: 0.3, light: 0.25 });
    c.beginPath(); c.arc(x, -r, r * 0.7, 0, TAU); c.fillStyle = '#fff3d6'; c.fill();
    c.beginPath(); c.arc(x, -r, r * 0.54, 0, TAU); c.fillStyle = '#c9d3da'; c.fill(); line(c, r * 0.05);
    c.save(); c.translate(x, -r); c.rotate(ang); c.fillStyle = INK; for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.ellipse(0, -r * 0.34, r * 0.1, r * 0.07, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.arc(0, 0, r * 0.17, 0, TAU); c.fillStyle = '#ffc23d'; c.fill(); line(c, r * 0.04); c.restore();
  }
  /* mașina modelată 3D (documentar/surse/ob/masina.py): 104 unități = 1 metru; interiorul și oamenii stau în spatele geamurilor fumurii */
  function masina3(c, col, o, t, wr, xr, xf) {
    const q = A.hex(col) || [200, 60, 40], n = q[1] > q[0] ? 'auto_verde' : 'auto_rosu';
    /* umbra de sub podea, pasajele roților */
    c.fillStyle = '#07080a'; c.beginPath(); c.moveTo(-190, -40); c.lineTo(190, -40); c.lineTo(176, -19); c.lineTo(-176, -19); c.fill();
    /* interiorul: plafon, scaune, volan, călătorii */
    const g = c.createLinearGradient(0, -150, 0, -90); g.addColorStop(0, '#1a1d22'); g.addColorStop(1, '#3a3d44'); c.fillStyle = g; c.beginPath(); c.moveTo(-136, -98); c.lineTo(-100, -136); c.lineTo(-30, -149); c.lineTo(40, -147); c.lineTo(104, -96); c.closePath(); c.fill(); c.save(); c.clip();
    for (const [x, a] of [[-98, -0.2], [4, -0.16]]) { c.save(); c.translate(x, -90); c.rotate(a); const s = c.createLinearGradient(-9, 0, 9, 0); s.addColorStop(0, '#23262c'); s.addColorStop(0.5, '#5a5f69'); s.addColorStop(1, '#24272d'); c.fillStyle = s; A.roundRectPath(c, -9, -38, 17, 44, 7); c.fill(); A.roundRectPath(c, -6, -52, 12, 15, 5); c.fill(); c.restore(); }
    for (const [x, y, r, sh, po] of [[-68, -112, 12.5, '#d8a63a', { age: 'child', hair: '#4a2530', seed: 2, look: [0.6, -0.1] }], [34, -117, 13.5, '#3f6fb0', { age: 'adult', hair: '#5a3220', seed: 5, look: [0.8, 0] }]]) { const b = c.createLinearGradient(x - 14, 0, x + 14, 0); b.addColorStop(0, A.shade(sh, -0.45)); b.addColorStop(0.5, sh); b.addColorStop(1, A.shade(sh, -0.5)); c.fillStyle = b; c.beginPath(); c.ellipse(x, y + r * 2.1, r * 1.05, r * 1.15, 0, 0, TAU); c.fill(); window.People.head(c, x, y, r, t, po); }
    c.strokeStyle = '#0c0d10'; c.lineWidth = 3; c.beginPath(); c.moveTo(66, -112); c.lineTo(75, -94); c.stroke(); c.restore();
    /* bagajele de pe acoperiș, prinse pe bare */
    if (o.rack) { c.strokeStyle = '#2a2d33'; c.lineWidth = 3; c.beginPath(); c.moveTo(-74, -150); c.lineTo(28, -157); c.stroke(); for (const [x, y, w, h, k] of [[-66, -182, 52, 28, '#7a4a26'], [-10, -178, 38, 22, '#2f5f63']]) { const b = c.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, A.shade(k, 0.28)); b.addColorStop(0.25, k); b.addColorStop(1, A.shade(k, -0.55)); c.fillStyle = b; A.roundRectPath(c, x, y, w, h, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x + w * 0.22, y, 3, h); c.fillRect(x + w * 0.74, y, 3, h); c.fillRect(x, y + h * 0.48, w, 1); c.fillStyle = 'rgba(235,225,200,0.5)'; c.fillRect(x + w * 0.22, y + h * 0.3, 3, 3); c.fillRect(x + w * 0.74, y + h * 0.3, 3, 3); } }
    A.ob(c, n, 0, -0.8 * 104, 4.6 * 104, 0, { ay: 0.5 });
    if (o.braking) { const b = c.createRadialGradient(-214, -88, 0, -214, -88, 46); b.addColorStop(0, 'rgba(255,60,40,0.95)'); b.addColorStop(0.3, 'rgba(255,40,30,0.45)'); b.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = b; c.fillRect(-262, -136, 96, 96); }
    if (o.cut) { c.save(); c.beginPath(); c.moveTo(-210, -24); c.lineTo(-222, -60); c.lineTo(-222, -100); c.lineTo(222, -100); c.lineTo(226, -45); c.lineTo(212, -22); c.closePath(); for (const x of [xr, xf]) { c.moveTo(x + 41, -wr); c.arc(x, -wr, 41, 0, TAU, true); } c.clip('evenodd'); o.cut(c); c.restore(); }
    for (const x of [xr, xf]) A.ob(c, 'auto_roata', x, -wr, 0.66 * 104, 0, { ay: 0.5, rot: o.wheelA || 0 });
  }
  /* mașina de familie: caroserie rotunjită; roțile stau la x = -132 și 134, raza 34 */
  const BODY = [[-212, -20], [-225, -46], [-212, -82], [-176, -98], [-130, -104], [-96, -140], [-24, -154], [46, -142], [84, -104], [146, -97], [198, -84], [224, -54], [216, -20]];
  function car(c, col, o) {
    o = o || {}; const wr = 34, xr = -132, xf = 134, t = performance.now() / 1000, viu = A.obImg && A.obImg('auto_rosu') && A.obImg('auto_verde') && A.obImg('auto_roata'), dk = A.shade(col, -0.28), lw = o.lw ? Math.max(1.4, o.lw * 1.2) : 2.4, body = () => { c.beginPath(); A.smoothPath(c, BODY, true, 0.35); };
    if (viu) { masina3(c, col, o, t, wr, xr, xf); return { xr: xr, xf: xf, wr: wr }; }
    /* bagajele de pe acoperiș */
    if (o.rack) { box(c, -82, -182, 52, 28, 5, '#c98f56', 2); box(c, -24, -176, 40, 22, 5, '#3f9a94', 2); c.strokeStyle = '#ffe2a6'; c.lineWidth = 3; c.beginPath(); c.moveTo(-68, -181); c.lineTo(-68, -155); c.moveTo(-44, -181); c.lineTo(-44, -155); c.stroke(); c.beginPath(); c.moveTo(-92, -152); c.lineTo(28, -152); line(c, 4); }
    /* barele de protecție */
    box(c, 200, -44, 34, 13, 6, '#fff3d6', 2); box(c, -236, -44, 34, 13, 6, '#fff3d6', 2);
    body(); c.fillStyle = col; c.fill(); A.grainFill(c, -60, -150, 60, 10, { dark: 0.34, light: 0.3 });
    c.save(); body(); c.clip();
    c.fillStyle = dk; c.fillRect(-240, -30, 480, 20); c.fillStyle = '#fff3d6'; c.beginPath(); c.moveTo(-230, -72); c.quadraticCurveTo(0, -84, 230, -66); c.lineTo(230, -59); c.quadraticCurveTo(0, -77, -230, -65); c.fill();
    if (o.cut) o.cut(c);
    c.restore();
    /* geamurile, cu familia în ele */
    pane(c, (q) => { q.moveTo(-112, -103); q.quadraticCurveTo(-88, -136, -34, -144); q.lineTo(-34, -103); q.closePath(); }, t, { x: -68, y: -110, r: 14, shirt: '#ffc23d', o: { age: 'child', hair: '#4a2530', seed: 2, look: [0.6, -0.1] } }, { glint: [-52, -146, 9, 44] });
    pane(c, (q) => { q.moveTo(-22, -145); q.quadraticCurveTo(34, -142, 68, -103); q.lineTo(-22, -103); q.closePath(); }, t, { x: 10, y: -115, r: 15, shirt: '#3f6fb0', o: { age: 'adult', hair: '#a8562a', seed: 5, look: [0.8, 0] } }, { glint: [-8, -146, 8, 44] });
    c.beginPath(); c.arc(36, -99, 11, Math.PI * 1.05, Math.PI * 1.9); line(c, 3);
    /* ușa, mânerul, oglinda */
    c.beginPath(); c.moveTo(-28, -98); c.lineTo(-28, -32); c.moveTo(74, -98); c.quadraticCurveTo(84, -62, 78, -32); c.moveTo(-116, -98); c.quadraticCurveTo(-112, -84, -106, -78); line(c, 1.8, dk);
    box(c, -18, -92, 20, 6, 3, '#fff3d6', 1.4); box(c, 64, -112, 17, 14, 6, col, 2);
    /* farul și stopul */
    c.beginPath(); c.arc(203, -68, 13, 0, TAU); c.fillStyle = '#fff3d6'; c.fill(); line(c, 2.2); c.beginPath(); c.arc(206, -68, 7.5, 0, TAU); c.fillStyle = '#ffdc6a'; c.fill();
    box(c, -222, -76, 13, 20, 6, o.braking ? '#ff4a35' : '#a52a2a', 2);
    body(); line(c, lw);
    /* aripile peste roți */
    for (const x of [xr, xf]) { c.beginPath(); c.arc(x, -wr, wr + 7, Math.PI, 0); c.lineTo(x + wr + 7, -14); c.lineTo(x - wr - 7, -14); c.closePath(); c.fillStyle = '#2b1f33'; c.fill(); c.beginPath(); c.arc(x, -wr, wr + 10, Math.PI * 0.98, Math.PI * 0.02); line(c, 8); c.beginPath(); c.arc(x, -wr, wr + 10, Math.PI * 0.98, Math.PI * 0.02); line(c, 4.6, dk); carWheel(c, x, wr, o.wheelA || 0); }
    return { xr: xr, xf: xf, wr: wr };
  }
  /* microb fioros și globulă albă cu cască: aceleași personaje în toate modulele corpului */
  function germ(ctx, x, y, r, t, col, face, a) {
    ctx.save(); ctx.globalAlpha = a === undefined ? 1 : a; ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const dk = A.shade(col, -0.55), lt = A.shade(col, 0.45), N = 8;
    /* ventuze groase, decupate */
    for (let k = 0; k < N; k++) { const an = k / N * TAU + t * 0.45, c = Math.cos(an), s = Math.sin(an), q = 1.36 + 0.07 * Math.sin(t * 3 + k * 2);
      ctx.strokeStyle = A.shade(col, -0.25); ctx.lineWidth = r * 0.24; ctx.beginPath(); ctx.moveTo(c * r * 0.8, s * r * 0.8); ctx.lineTo(c * r * q, s * r * q); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(c * r * (q + 0.08), s * r * (q + 0.08), r * 0.13, r * 0.27, an, 0, TAU); ctx.fillStyle = k % 2 ? '#f2b632' : lt; ctx.fill(); }
    A.blob(ctx, 0, 0, r, t + x * 0.01, { amp: 0.07, points: 8 }); ctx.fillStyle = col; ctx.fill(); if (r > 11) A.grainFill(ctx, -r, -r, r * 0.7, r, { dark: 0.4, light: 0.3 }); ctx.strokeStyle = dk; ctx.lineWidth = Math.max(1, r * 0.07); ctx.stroke();
    ctx.fillStyle = lt; for (const [dx, dy, rr] of [[0.56, 0.44, 0.15], [-0.58, 0.42, 0.11], [0.52, -0.58, 0.1]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, rr * r, 0, TAU); ctx.fill(); }
    if (face !== false) {
      /* ochi mari, sprâncene încruntate, gură știrbă */
      for (const q of [-1, 1]) { ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(q * r * 0.31, -r * 0.13, r * 0.27, 0, TAU); ctx.fill(); ctx.fillStyle = '#22162c'; ctx.beginPath(); ctx.arc(q * r * 0.27, -r * 0.08, r * 0.14, 0, TAU); ctx.fill();
        ctx.strokeStyle = dk; ctx.lineWidth = r * 0.13; ctx.beginPath(); ctx.moveTo(q * r * 0.62, -r * 0.52); ctx.lineTo(q * r * 0.14, -r * 0.34); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-r * 0.34, r * 0.36); ctx.quadraticCurveTo(0, r * 0.26, r * 0.34, r * 0.36); ctx.quadraticCurveTo(r * 0.24, r * 0.74, 0, r * 0.72); ctx.quadraticCurveTo(-r * 0.24, r * 0.74, -r * 0.34, r * 0.36); ctx.fillStyle = '#3a1830'; ctx.fill();
      ctx.fillStyle = '#fffaf0'; for (const q of [-0.17, 0.12]) ctx.fillRect(q * r, r * 0.31, r * 0.13, r * 0.14);
    }
    ctx.restore();
  }
  function wbc(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const w = Math.sin(t * 2.2 + x * 0.02), LN = '#4a4478';
    /* brațe moi care apucă microbii */
    for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(q * r * 0.7, r * 0.2); ctx.quadraticCurveTo(q * r * 1.25, r * 0.3, q * r * 1.3, r * (-0.12 - q * w * 0.14)); ctx.strokeStyle = LN; ctx.lineWidth = r * 0.34; ctx.stroke(); ctx.strokeStyle = '#e9e6fa'; ctx.lineWidth = r * 0.25; ctx.stroke(); }
    A.blob(ctx, 0, 0, r, t * 1.2 + x * 0.01, { amp: 0.09, points: 9 }); ctx.fillStyle = '#f7f4ff'; ctx.fill(); A.grainFill(ctx, 0, -r, 0, r * 1.2, { dark: 0.28, light: 0.1 }); ctx.strokeStyle = LN; ctx.lineWidth = Math.max(1.2, r * 0.055); ctx.stroke();
    /* nucleul cu trei lobi, ca un petic violet */
    ctx.beginPath(); for (const [dx, dy, rr] of [[-0.2, 0.62, 0.15], [0.02, 0.7, 0.16], [0.22, 0.58, 0.14]]) { ctx.moveTo((dx + rr) * r, dy * r); ctx.arc(dx * r, dy * r, rr * r, 0, TAU); } ctx.fillStyle = "#b9a0ea"; ctx.fill();
    /* cască de apărător, cu cruce */
    ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.42); ctx.quadraticCurveTo(-r * 0.66, -r * 1.2, 0, -r * 1.22); ctx.quadraticCurveTo(r * 0.66, -r * 1.2, r * 0.8, -r * 0.42); ctx.quadraticCurveTo(0, -r * 0.66, -r * 0.8, -r * 0.42); ctx.fillStyle = '#2f9aa0'; ctx.fill(); A.grainFill(ctx, -r, 0, r, 0, { dark: 0.4, light: 0.25 }); ctx.stroke();
    ctx.fillStyle = '#fff6df'; ctx.fillRect(-r * 0.07, -r * 1.06, r * 0.14, r * 0.38); ctx.fillRect(-r * 0.19, -r * 0.94, r * 0.38, r * 0.14);
    for (const q of [-1, 1]) { ctx.fillStyle = '#2c2148'; ctx.beginPath(); ctx.ellipse(q * r * 0.28, -r * 0.14, r * 0.11, r * 0.15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q * r * 0.28 - r * 0.03, -r * 0.19, r * 0.04, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(240,120,130,0.5)'; ctx.beginPath(); ctx.ellipse(q * r * 0.52, r * 0.08, r * 0.13, r * 0.08, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = '#2c2148'; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(0, r * 0.02, r * 0.18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }
  /* fereastră de casă: ramă, perdele, om în spate; lit = 0..1 lumina dinăuntru */
  function win(c, x, y, w, h, o) {
    o = o || {}; const lit = o.lit || 0; c.fillStyle = '#fff3da'; c.fillRect(x - w * 0.1, y - h * 0.1, w * 1.2, h * 1.2);
    c.fillStyle = A.mix('#8fd0dc', '#ffd873', lit); c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (o.who) { const r = h * 0.27; c.fillStyle = o.shirt || '#e8553c'; c.beginPath(); c.ellipse(x + w / 2, y + h * 1.08, r * 1.5, r * 1.1, 0, 0, TAU); c.fill(); window.People.head(c, x + w / 2, y + h * 0.56, r, o.t || 0, Object.assign({ mouth: 'smile' }, o.who)); }
    c.fillStyle = o.curtain || '#e8553c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(s < 0 ? x : x + w, y); c.lineTo(s < 0 ? x : x + w, y + h * 0.7); c.quadraticCurveTo(x + w / 2 + s * w * 0.36, y + h * 0.35, x + w / 2, y); c.fill(); } c.restore();
    c.strokeStyle = INK; c.lineWidth = Math.max(1, w * 0.035); c.strokeRect(x, y, w, h);
    c.fillStyle = '#b5723c'; c.fillRect(x - w * 0.14, y + h * 1.06, w * 1.28, h * 0.16); c.fillStyle = '#4a9a58'; c.beginPath(); for (let i = 0; i < 5; i++) { const q = x + w * (0.08 + i * 0.21); c.moveTo(q + h * 0.1, y + h * 1.02); c.arc(q, y + h * 1.02, h * 0.1, 0, TAU); } c.fill();
    c.fillStyle = '#f2b632'; c.beginPath(); for (let i = 0; i < 4; i++) { const q = x + w * (0.18 + i * 0.21); c.moveTo(q + h * 0.045, y + h * 0.96); c.arc(q, y + h * 0.96, h * 0.045, 0, TAU); } c.fill();
  }
  /* rachetă de carte pentru copii: burtă rotundă, hublou cu astronaut, aripioare; (x, y) = mijlocul, h = înălțimea */
  function rocket(c, x, y, h, fl, t, who) {
    c.save(); c.translate(x, y); c.scale(h / 200, h / 200); c.lineJoin = 'round'; c.lineCap = 'round'; const L = { line: INK, lw: 2.4 };
    if (fl > 0) for (const [w, l, col] of [[24, 100, '#e8553c'], [17, 74, '#f99a2c'], [9, 46, '#fff0a8']]) { const q = l * (0.5 + fl * 0.8) * (1 + 0.08 * Math.sin(t * 34 + w)); c.beginPath(); c.moveTo(-w, 90); c.quadraticCurveTo(-w * 1.5, 92 + q * 0.5, 0, 92 + q); c.quadraticCurveTo(w * 1.5, 92 + q * 0.5, w, 90); c.closePath(); c.fillStyle = col; c.fill(); }
    A.cut(c, [[-16, 78], [16, 78], [22, 94], [-22, 94]], '#5b4a6e', Object.assign({ t: 0 }, L));
    for (const s of [-1, 1]) A.cut(c, (q) => { q.moveTo(s * 30, 22); q.quadraticCurveTo(s * 64, 46, s * 62, 98); q.quadraticCurveTo(s * 46, 74, s * 24, 78); q.closePath(); }, '#2f8f98', Object.assign({ box: [-60, 0, 60, 0] }, L));
    const body = (q) => { q.moveTo(0, -100); q.bezierCurveTo(44, -62, 44, 30, 24, 82); q.lineTo(-24, 82); q.bezierCurveTo(-44, 30, -44, -62, 0, -100); q.closePath(); };
    A.cut(c, body, '#fbf1dc', Object.assign({ box: [-34, 0, 46, 0], dark: 0.4 }, L)); c.save(); c.beginPath(); body(c); c.clip();
    c.fillStyle = '#e8553c'; c.fillRect(-60, -110, 120, 50); c.fillRect(-60, 44, 120, 12); c.fillStyle = '#f2b632'; c.fillRect(-60, 60, 120, 6); A.grainFill(c, -34, 0, 46, 0, { dark: 0.34, light: 0.1 }); c.restore(); c.beginPath(); body(c); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.arc(0, -22, 25, 0, TAU); c.fillStyle = '#f2b632'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, -22, 19, 0, TAU); c.fillStyle = '#8fd0dc'; c.fill(); c.save(); c.clip(); window.People.head(c, 0, -17, 13, t || 0, Object.assign({ age: 'child', mouth: 'smile' }, who || {})); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-9, -32, 7, 3.4, -0.7, 0, TAU); c.fill(); c.restore(); c.stroke();
    c.beginPath(); c.arc(0, 26, 9, 0, TAU); c.fillStyle = '#8fd0dc'; c.fill(); c.stroke(); c.restore();
  }
  window.Fig = { win, rocket, germ, wbc, box: box, pane: pane, line: line, wheel: carWheel, car: car, INK: INK };
})();
