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
  /* mașina de familie: caroserie rotunjită; roțile stau la x = -132 și 134, raza 34 */
  const BODY = [[-212, -20], [-225, -46], [-212, -82], [-176, -98], [-130, -104], [-96, -140], [-24, -154], [46, -142], [84, -104], [146, -97], [198, -84], [224, -54], [216, -20]];
  function car(c, col, o) {
    o = o || {}; const wr = 34, xr = -132, xf = 134, t = performance.now() / 1000, dk = A.shade(col, -0.28), lw = o.lw ? Math.max(1.4, o.lw * 1.2) : 2.4, body = () => { c.beginPath(); A.smoothPath(c, BODY, true, 0.35); };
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
  window.Fig = { box: box, pane: pane, line: line, wheel: carWheel, car: car, INK: INK };
})();
