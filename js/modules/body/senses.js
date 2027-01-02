/* Modul: Cele 5 simțuri — văz, auz, miros, gust, pipăit (fără sunet: undele se văd) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const BR = [880, 110];
  const SKIN = '#f3bd95', BONE = '#efe6d2', NERVE = '#f0d070';

  /* ---------- ajutoare de desen (primesc ctx) ---------- */
  const sp = (c, pts, closed) => { c.beginPath(); A.smoothPath(c, pts, closed); };
  /* umple drumul curent cu volum (lumină → umbră între două puncte) + contur */
  function V(c, col, x0, y0, x1, y1, lw, hi, lo) {
    c.fillStyle = col; c.fill(); const k = Math.hypot(x1 - x0, y1 - y0); if (k > 14) A.grainFill(c, x0, y0, x1, y1, { dark: Math.min(0.42, (lo === undefined ? 0.3 : lo) * 1.3), light: Math.min(0.4, (hi === undefined ? 0.25 : hi) * 1.2) });
    if (lw !== 0) { c.strokeStyle = A.ink(col); c.lineWidth = lw || 2; c.stroke(); }
  }
  /* linie cu contur (tub subțire) */
  function line2(c, pts, w, col, inkW) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; sp(c, pts, false); c.strokeStyle = A.ink(col); c.lineWidth = w + (inkW === undefined ? 3 : inkW); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }
  /* strat static, desenat o singură dată la rezoluție dublă */
  function layer(ctx, key, x, y, w, h, draw) {
    const i3 = { ear: 'ureche', nose: 'nas', skin: 'piele', mouth: 'gura_limba' }[key], im3 = i3 && A.obImg && A.obImg(i3), q3 = { ear: [220, 20, 680, 580], nose: [350, 2, 492, 606], skin: [560, 335, 380, 225], mouth: [-100, -10, 960, 800] }[key]; if (im3) { ctx.save(); ctx.imageSmoothingQuality = 'high'; if (key === 'skin') { A.roundRectPath(ctx, 560, 335, 380, 225, 16); ctx.clip(); } ctx.drawImage(im3, q3[0], q3[1], q3[2], q3[3]); if (key === 'nose') { ctx.beginPath(); for (const p of [[842, 30], [842, 264], [724, 246], [700, 176], [500, 174], [470, 150], [470, 30]]) ctx.lineTo(p[0], p[1]); ctx.clip(); A.ob(ctx, 'c_creier', 680, 262, 330, 0, { ay: 0.9 }); } ctx.restore(); return; }
    const S = 2, cv = A.cached('senses-' + key, w * S, h * S, (c) => { c.scale(S, S); c.translate(-x, -y); c.lineJoin = 'round'; c.lineCap = 'round'; draw(c); });
    ctx.drawImage(cv, x, y, w, h);
  }

  /* ---------- obiectele-stimul (desenate în jurul lui 0,0, cam ±40) ---------- */
  function oFlowers(c, t) {
    if (A.REAL && window.Creatures && A.obImg && A.obImg('pizza')) { [['#ffd23c', -24, 46, 84, 1], ['#ff7fb0', 22, 47, 92, 2], ['#e8402e', 0, 50, 112, 3]].forEach(([col, x, y, h, q]) => { c.save(); c.translate(x * 0.35, y); c.rotate(x * 0.011 + Math.sin(t * 1.1 + q) * 0.03); window.Creatures.draw('flower', c, 0, 0, h, t, { color: col, seed: q }); c.restore(); }); return; }
    c.save(); c.lineCap = 'round';
    const F = [[-22, -12, -0.3], [0, -28, 0], [22, -10, 0.3]];
    F.forEach(([x, y]) => { c.strokeStyle = '#2f6e24'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, 42); c.quadraticCurveTo(x * 0.3, 10, x, y); c.stroke(); c.strokeStyle = '#4a9a3a'; c.lineWidth = 2.5; c.stroke(); });
    for (const s of [-1, 1]) { c.save(); c.translate(s * 9, 22); c.rotate(s * 0.9); c.beginPath(); c.ellipse(0, -8, 5, 11, 0, 0, TAU); V(c, '#4aa83a', -5, -19, 5, 3, 1.2); c.restore(); }
    F.forEach(([x, y, r], i) => {
      c.save(); c.translate(x, y); c.rotate(r + Math.sin(t * 1.2 + i * 1.7) * 0.05);
      for (let p = 0; p < 5; p++) { c.save(); c.rotate(p / 5 * TAU); c.beginPath(); c.ellipse(0, -11, 7.5, 11, 0, 0, TAU); V(c, '#ff8ac0', 0, -22, 0, 0, 1.1, 0.35, 0.18); c.restore(); }
      A.sphere(c, 0, 0, 5.5, '#f2c22a', { rim: false }); c.restore();
    });
    c.restore();
  }
  function oPizza(c) { if (A.ob(c, 'pizza', 0, 50, 0, 100)) return;
    c.save(); c.rotate(-0.25);
    c.beginPath(); c.moveTo(-40, -20); c.quadraticCurveTo(0, -46, 40, -20); c.lineTo(34, -10); c.quadraticCurveTo(0, -30, -34, -10); c.closePath(); V(c, '#d2944a', 0, -46, 0, -8, 1.5);
    c.beginPath(); c.moveTo(-34, -10); c.quadraticCurveTo(0, -30, 34, -10); c.lineTo(3, 42); c.quadraticCurveTo(0, 46, -3, 42); c.closePath(); V(c, '#f7c544', -30, -30, 20, 40, 1.5, 0.3, 0.2);
    c.strokeStyle = 'rgba(200,70,40,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-31, -8); c.quadraticCurveTo(0, -27, 31, -8); c.stroke();
    for (const [x, y, r] of [[-12, -6, 7], [12, -2, 7], [0, 15, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); V(c, '#c4412c', x - r, y - r, x + r, y + r, 1); c.fillStyle = 'rgba(255,220,200,0.35)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); c.fill(); }
    for (const [x, y, a] of [[-2, 2, 0.5], [8, 22, -0.6], [-16, 6, 1.2]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 4.5, 2.2, 0, 0, TAU); c.fillStyle = '#3f8a34'; c.fill(); c.restore(); }
    c.restore();
  }
  function oCheese(c) { if (A.ob(c, 'branza', 0, 30, 88)) return;
    c.beginPath(); c.moveTo(-40, -2); c.lineTo(36, -14); c.lineTo(36, 22); c.lineTo(-40, 30); c.closePath(); V(c, '#f2c23c', 0, -14, 0, 32, 1.5, 0.15, 0.25);
    c.beginPath(); c.moveTo(-40, -2); c.lineTo(10, -34); c.lineTo(36, -14); c.closePath(); V(c, '#ffe27a', -30, -34, 30, -2, 1.5, 0.3, 0.1);
    for (const [x, y, rx, ry] of [[-18, 14, 7, 6], [8, 6, 5, 4.5], [22, 14, 4, 3.5], [-4, 22, 3, 2.5], [8, -18, 5, 3]]) {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = '#c9951c'; c.fill();
      c.beginPath(); c.ellipse(x + rx * 0.15, y + ry * 0.2, rx * 0.75, ry * 0.7, 0, 0, TAU); c.fillStyle = '#e2b030'; c.fill();
    }
  }
  function oLemon(c) { if (A.ob(c, 'lamaie', 0, 34, 84)) return;
    c.save(); c.rotate(-0.3);
    sp(c, [[-45, 2], [-34, -15], [-10, -27], [16, -26], [34, -13], [46, -2], [36, 11], [16, 26], [-10, 28], [-32, 18]], true);
    const g = c.createRadialGradient(-10, -12, 4, 0, 0, 48); g.addColorStop(0, '#fff7a0'); g.addColorStop(0.5, '#f6d822'); g.addColorStop(1, '#c79c0e'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink('#e0b818'); c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(160,120,0,0.22)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(-26 + (i * 23) % 54, -14 + (i * 13) % 30, 1.1, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-12, -14, 12, 5, -0.3, 0, TAU); c.fill();
    c.save(); c.translate(-44, 0); c.rotate(-2.2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -9, 22, 0); c.quadraticCurveTo(10, 7, 0, 0); V(c, '#4aa83a', 0, -8, 0, 7, 1.2); c.restore();
    c.restore();
  }
  function oLolli(c) { if (A.ob(c, 'acadea', 0, 58, 0, 96)) return;
    line2(c, [[4, 14], [16, 58]], 5, '#f4f1ea', 2.5);
    A.sphere(c, 0, -8, 30, '#ff6aa8', { rim: false, gloss: false });
    c.save(); c.beginPath(); c.arc(0, -8, 29, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
    for (let a = 0; a < TAU * 2.6; a += 0.15) { const r = a * 1.75; c.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r); } c.stroke(); c.restore();
    c.strokeStyle = A.ink('#ff6aa8'); c.lineWidth = 1.6; c.beginPath(); c.arc(0, -8, 30, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(-11, -20, 9, 5, -0.6, 0, TAU); c.fill();
  }
  function oPretzel(c) { if (A.ob(c, 'covrig', 0, 36, 78)) return;
    c.save(); c.lineCap = 'round'; const col = '#c8843a';
    c.beginPath(); c.ellipse(0, 0, 28, 24, 0, 0, TAU); c.strokeStyle = A.ink(col); c.lineWidth = 21; c.stroke(); c.strokeStyle = col; c.lineWidth = 17.5; c.stroke();
    c.strokeStyle = 'rgba(110,60,20,0.35)'; c.lineWidth = 5; c.beginPath(); c.ellipse(1.5, 3, 28, 24, 0, 0.3, 2.6); c.stroke();
    c.strokeStyle = 'rgba(255,225,170,0.6)'; c.lineWidth = 4.5; c.beginPath(); c.ellipse(-1.5, -3, 28, 24, 0, 3.5, 5.3); c.stroke();
    c.fillStyle = '#fffdf4'; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.3, r = 1 + (i % 3 - 1) * 0.12; c.save(); c.translate(Math.cos(a) * 28 * r, Math.sin(a) * 24 * r); c.rotate(i * 1.3); c.fillRect(-1.8, -1.3, 3.6, 2.6); c.restore(); }
    c.restore();
  }
  /* ceașcă de cafea (cu farfurie) sau cană înaltă; aburul arată că e fierbinte */
  function oCup(c, t, mug) {
    const col = mug ? '#d6563e' : '#f2efe8', w = mug ? 26 : 30, h = mug ? 46 : 26, y0 = mug ? -20 : -12, k = mug ? 0.92 : 0.5;
    c.save(); c.lineCap = 'round';
    if (!mug) { c.beginPath(); c.ellipse(0, y0 + h + 3, 46, 8, 0, 0, TAU); V(c, '#e8e4da', 0, y0 + h - 5, 0, y0 + h + 11, 1.4); }
    c.beginPath(); c.ellipse(w + 3, y0 + h * 0.45, 11, h * 0.27, 0, -1.5, 1.5); c.strokeStyle = A.ink(col); c.lineWidth = 9; c.stroke(); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.moveTo(-w, y0); c.lineTo(w, y0); c.quadraticCurveTo(w, y0 + h * 0.95, w * k, y0 + h); c.lineTo(-w * k, y0 + h); c.quadraticCurveTo(-w, y0 + h * 0.95, -w, y0); c.closePath();
    const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, A.shade(col, -0.12)); g.addColorStop(0.3, A.shade(col, 0.35)); g.addColorStop(1, A.shade(col, -0.32)); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = 1.6; c.stroke();
    c.beginPath(); c.ellipse(0, y0, w, 6, 0, 0, TAU); c.fillStyle = A.shade(col, 0.3); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, y0 + 1, w - 4, 4, 0, 0, TAU); const cg = c.createLinearGradient(-w, 0, w, 0); cg.addColorStop(0, '#6a3e1e'); cg.addColorStop(1, '#2e1808'); c.fillStyle = cg; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 3;
    for (let i = -1; i <= 1; i++) { const ph = t * 1.6 + i * 2; c.beginPath(); c.moveTo(i * 10, y0 - 6); c.bezierCurveTo(i * 10 + Math.sin(ph) * 7, y0 - 16, i * 10 - Math.sin(ph) * 7, y0 - 26, i * 10 + Math.sin(ph + 1) * 4, y0 - 38); c.stroke(); }
    c.restore();
  }
  function oTomato(c) { if (A.ob(c, 'rosie', 0, 38, 82)) return;
    c.save(); c.scale(1.08, 0.95); A.sphere(c, 0, 4, 34, '#e23a2a', { rim: false }); c.strokeStyle = A.ink('#e23a2a'); c.lineWidth = 1.6; c.beginPath(); c.arc(0, 4, 34, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(120,10,10,0.22)'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -26); c.quadraticCurveTo(s * 24, -6, s * 16, 30); c.stroke(); }
    c.restore();
    for (let i = 0; i < 5; i++) { const a = -Math.PI + (i + 0.5) / 5 * Math.PI; c.save(); c.translate(0, -27); c.scale(1, 0.55); c.rotate(a); c.beginPath(); c.moveTo(0, -3.5); c.quadraticCurveTo(12, -6, 20, 0); c.quadraticCurveTo(12, 5, 0, 3.5); c.closePath(); V(c, '#3f8a34', 0, -6, 0, 5, 1.2); c.restore(); }
    line2(c, [[0, -28], [2, -38]], 3, '#3f7a2e', 2);
  }
  function oFeather(c, t) {
    if (A.obImg && A.obImg('pana')) { c.save(); c.rotate(0.3 - Math.sin(t * 2) * 0.05); A.ob(c, 'pana', 2, 0, 118, 0, { ay: 0.5, flip: true }); c.restore(); return; }
    c.save(); c.scale(-1, 1); c.rotate(-0.35 + Math.sin(t * 2) * 0.05);
    sp(c, [[-22, 0], [-8, -13], [14, -16], [34, -9], [46, 0], [34, 8], [12, 13], [-8, 10]], true);
    const g = c.createLinearGradient(0, -16, 0, 13); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c6d6ea'); c.fillStyle = g; c.fill(); c.strokeStyle = '#8fa2bc'; c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = 'rgba(110,130,160,0.4)'; c.lineWidth = 1; for (let x = -16; x <= 36; x += 5) { const f = 1 - Math.abs(x - 12) / 44; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 7, -13 * f); c.moveTo(x, 0); c.lineTo(x + 7, 10 * f); c.stroke(); }
    c.strokeStyle = '#b8a888'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-48, 3); c.quadraticCurveTo(0, 2, 45, 0); c.stroke();
    c.restore();
  }
  function oIce(c) {
    if (A.ob(c, 'gheata', 4, 36, 84)) return;
    c.save(); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(22, -20); c.lineTo(36, -34); c.lineTo(36, 14); c.lineTo(22, 28); c.closePath(); c.fillStyle = '#86bfe6'; c.fill(); c.strokeStyle = '#5f9cc8'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.moveTo(-28, -20); c.lineTo(-12, -34); c.lineTo(36, -34); c.lineTo(22, -20); c.closePath(); c.fillStyle = '#eaf7ff'; c.fill(); c.stroke();
    A.roundRectPath(c, -28, -20, 50, 48, 5); const g = c.createLinearGradient(-28, -20, 22, 28); g.addColorStop(0, '#d8f0ff'); g.addColorStop(1, '#9ccdee'); c.fillStyle = g; c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-21, -6); c.lineTo(-21, -13); c.lineTo(-12, -13); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-8, 18); c.lineTo(2, 4); c.lineTo(12, 10); c.moveTo(2, 4); c.lineTo(6, -8); c.stroke();
    c.restore();
  }
  function oCactus(c) { if (A.ob(c, 'cactus', 4, 50, 0, 100)) return;
    c.save(); c.lineCap = 'round';
    const sp1 = (x, y, a, l) => { c.strokeStyle = '#f4ecd0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); };
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = 4 + Math.cos(a) * 29, y = Math.sin(a) * 35; sp1(x, y, a - 0.25, 11); sp1(x, y, a + 0.25, 11); if (Math.cos(a) < -0.8) sp1(x, y, a, 15); }
    c.beginPath(); c.ellipse(4, 0, 30, 36, 0, 0, TAU); const g = c.createRadialGradient(-8, -12, 4, 4, 0, 40); g.addColorStop(0, '#7cc468'); g.addColorStop(0.6, '#4a9a48'); g.addColorStop(1, '#2a6a34'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink('#4a9a48'); c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = 'rgba(20,70,30,0.35)'; c.lineWidth = 1.5; for (const k of [-0.62, -0.2, 0.25, 0.68]) { c.beginPath(); c.ellipse(4, 0, Math.abs(k) * 30, 36, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); }
    for (const k of [-0.62, -0.2, 0.25, 0.68]) for (const yy of [-20, 0, 20]) { const x = 4 + k * 30 * Math.sqrt(1 - yy * yy / 1296), a = k < 0 ? Math.PI : 0; c.fillStyle = '#e8dcb0'; c.beginPath(); c.arc(x, yy, 2, 0, TAU); c.fill(); sp1(x, yy, a - 0.5 + (k < 0 ? Math.PI * 0 : 0), 6); }
    c.restore();
  }
  /* toba (sursa sunetului): x = centru, y = fața de sus */
  function drum(c, x, y, t, amp, pitch) {
    const bw = 46, bh = 62, col = '#c0392b';
    if (A.obImg && A.obImg('toba') && A.obImg('bat_toba')) {
      const be = Math.sin(t * lerp(8, 30, pitch)), v = Math.abs(be) * amp;
      A.ob(c, 'toba', x, y + bh + 14, bw * 2.5); c.strokeStyle = 'rgba(120,95,60,' + (0.1 + 0.4 * v) + ')'; c.lineWidth = 1.5; for (const k of [0.35, 0.65, 0.9]) { c.beginPath(); c.ellipse(x, y - 15, 50 * k, 13 * k, 0, 0, TAU); c.stroke(); }
      for (const s of [-1, 1]) { const up = Math.max(0, s * be) * 18 * (0.4 + amp * 0.6); c.save(); c.translate(x + s * 15, y - 17 - up); c.rotate(Math.PI + s * 0.62 + s * up * 0.01); A.ob(c, 'bat_toba', 0, 0, 0, 92, { ay: 0.02 }); c.restore(); }
      return;
    }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    A.groundShadow(c, x, y + bh + 12, 60, 8, 0.35);
    c.beginPath(); c.moveTo(x - bw, y); c.lineTo(x - bw, y + bh); c.ellipse(x, y + bh, bw, 13, 0, Math.PI, 0, true); c.lineTo(x + bw, y); c.closePath();
    const g = c.createLinearGradient(x - bw, 0, x + bw, 0); g.addColorStop(0, A.shade(col, -0.2)); g.addColorStop(0.3, A.shade(col, 0.3)); g.addColorStop(1, A.shade(col, -0.45)); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = '#f0deb0'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI - i / 6 * Math.PI, px = x + Math.cos(a) * bw, top = i % 2 === 0; const py = top ? y + Math.sin(a) * 12 + 4 : y + bh + Math.sin(a) * 13 - 3; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
    c.strokeStyle = A.ink('#e0b040'); c.lineWidth = 8; c.beginPath(); c.ellipse(x, y + bh, bw, 13, 0, 0, Math.PI); c.stroke(); c.strokeStyle = '#e0b040'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.ellipse(x, y, bw, 13, 0, 0, TAU); c.fillStyle = '#e0b040'; c.fill(); c.strokeStyle = A.ink('#e0b040'); c.lineWidth = 1.6; c.stroke();
    c.beginPath(); c.ellipse(x, y - 1, bw - 5, 10.5, 0, 0, TAU); const hg = c.createLinearGradient(x - bw, 0, x + bw, 0); hg.addColorStop(0, '#fffaf0'); hg.addColorStop(1, '#e2d6bc'); c.fillStyle = hg; c.fill();
    const beat = Math.sin(t * lerp(8, 30, pitch)), vib = Math.abs(beat) * amp;
    c.strokeStyle = 'rgba(150,120,80,' + (0.15 + 0.45 * vib) + ')'; c.lineWidth = 1.5; for (const k of [0.35, 0.65]) { c.beginPath(); c.ellipse(x + 8, y - 1, (bw - 5) * k, 10.5 * k, 0, 0, TAU); c.stroke(); }
    /* bețele */
    for (const s of [-1, 1]) { const up = Math.max(0, s * beat) * 16 * (0.4 + amp * 0.6); c.save(); c.translate(x + 8 + s * 10, y - 3 - up); c.rotate(-0.9 + s * 0.25); line2(c, [[0, 0], [0, -62]], 4.5, '#d8b07a', 2); A.sphere(c, 0, 0, 5, '#e8c890', { rim: false }); c.restore(); }
    c.restore();
  }

  defineModule({
    id: 'senses', title: 'Cele 5 simțuri', sub: 'Cum vedem, auzim, mirosim, gustăm și simțim',
    start: function (api) {
      const ctx = api.ctx; let sense = 'eye', st = 0, light = 0.5, loud = 0.6, pitch = 0.5, smell = 0, taste = 0, touch = 0;
      let LS = 15, VX0 = 0, VX1 = 1000;                       // mărimea etichetelor și marginile vizibile (în coordonatele desenului)
      const r1 = api.row(''), bs = {};
      [['eye', '👁️ Văzul'], ['ear', '👂 Auzul'], ['nose', '👃 Mirosul'], ['tongue', '👅 Gustul'], ['skin', '✋ Pipăitul']].forEach(([k, s]) => { bs[k] = api.button(r1, s, () => set(k)); });
      const rows = { eye: api.row(''), ear: api.row(''), nose: api.row(''), tongue: api.row(''), skin: api.row('') };
      api.slider(rows.eye, { label: 'Lumina', min: 0, max: 1, step: 0.01, value: light, fmt: (v) => v < 0.3 ? 'întuneric 🌙' : v > 0.7 ? 'soare puternic ☀️' : 'normală', onInput: (v) => { light = v; } });
      api.slider(rows.ear, { label: 'Cât de tare', min: 0.1, max: 1, step: 0.01, value: loud, fmt: (v) => v < 0.35 ? 'încet (șoaptă)' : v > 0.75 ? 'foarte tare' : 'normal', onInput: (v) => { loud = v; } });
      api.slider(rows.ear, { label: 'Gros sau subțire', min: 0, max: 1, step: 0.01, value: pitch, fmt: (v) => v < 0.35 ? 'gros (tobă)' : v > 0.7 ? 'subțire (fluier)' : 'mijlociu', onInput: (v) => { pitch = v; } });
      const SM = [['🌸', 'flori', '#ff8ac0'], ['🍕', 'pizza', '#ffb43d'], ['🧀', 'brânză', '#ffe066'], ['🍋', 'lămâie', '#c8f04a']];
      SM.forEach(([e, n], i) => api.button(rows.nose, e + ' ' + n, () => { smell = i; st = 0; }));
      const TS = [['🍭', 'Dulce', '#ff8ac0', 'acadeaua'], ['🥨', 'Sărat', '#ffffff', 'covrigul'], ['🍋', 'Acru', '#d4f04a', 'lămâia'], ['☕', 'Amar', '#9a6a3a', 'cafeaua'], ['🍅', 'Gustos (umami)', '#ff5a3a', 'roșia']];
      TS.forEach(([e, n], i) => api.button(rows.tongue, e + ' ' + n, () => { taste = i; st = 0; }));
      const TO = [['🪶', 'pană', 'atingere ușoară', '#7dffb0'], ['🧊', 'gheață', 'rece!', '#7ad0ff'], ['☕', 'cană fierbinte', 'fierbinte!', '#ff7a4a'], ['🌵', 'țeapă', 'au, doare!', '#ff4d6d']];
      TO.forEach(([e, n], i) => api.button(rows.skin, e + ' ' + n, () => { touch = i; st = 0; }));
      const MSG = {
        eye: '<b>Văzul.</b> Lumina intră în ochi prin <b>pupilă</b> (gaura neagră). <b>Cristalinul</b> e ca o lupă: face o imagine pe fundul ochiului, pe <b>retină</b>, dar <b>răsturnată</b>! Nervul optic o duce la creier, care o întoarce la loc. Schimbă lumina și vezi cum se strânge pupila.',
        ear: '<b>Auzul.</b> Sunetul e aer care <b>vibrează</b>. Undele intră în ureche și fac să vibreze <b>timpanul</b>, ca pielea unei tobe. Trei oscioare mititele (cele mai mici din corp!) duc vibrația la <b>melc</b>, unde niște firișoare o transformă în semnal pentru creier.',
        nose: '<b>Mirosul.</b> Din flori, mâncare sau orice altceva zboară bucățele <b>invizibile</b> prin aer. Când respiri, ele ajung sus, în nas, unde sunt celule speciale care le „recunosc” și anunță creierul. Nasul poate deosebi mii de mirosuri!',
        tongue: '<b>Gustul.</b> Pe limbă ai mii de <b>papile gustative</b>. Ele simt 5 gusturi: <b>dulce, sărat, acru, amar și gustos (umami)</b>. Fiecare parte a limbii le simte pe toate. Știai că mirosul ajută mult la gust? De aceea, când ești răcit, mâncarea pare fără gust.',
        skin: '<b>Pipăitul.</b> Pielea e cel mai mare organ! În ea sunt senzori pentru <b>atingere, apăsare, cald, rece și durere</b>. Când atingi ceva fierbinte, mâna se retrage <b>singură</b>, înainte să te gândești: e un <b>reflex</b> care te apără.'
      };
      function set(k) { sense = k; st = 0; for (const q in bs) bs[q].classList.toggle('on', q === k); for (const q in rows) rows[q].style.display = q === k ? '' : 'none'; api.say(MSG[k]); api.layout(); }

      /* ---------- text și etichete (rămân în zona vizibilă) ---------- */
      const fitX = (s, x, size, weight, pad) => { ctx.save(); ctx.font = A.font(size, weight || 700); const w = ctx.measureText(s).width + size * (pad === undefined ? 1.1 : pad); ctx.restore(); return VX1 - VX0 < w + 8 ? (VX0 + VX1) / 2 : clamp(x, VX0 + w / 2 + 4, VX1 - w / 2 - 4); };
      const LB = (s, x, y, tx, ty, o) => A.label(ctx, s, fitX(s, x, LS), y, Object.assign({ size: LS, bg: A.LABEL_BG, tx: tx, ty: ty }, o || {}));
      const T = (s, x, y, o) => { const size = (o && o.size) || LS * 0.95; A.text(ctx, s, fitX(s, x, size, 700, 0.3), y, Object.assign({ size: size }, o || {})); };
      function brain(t, on, txt, p) {
        p = p || { x: BR[0], y: BR[1], r: 52, bx: BR[0] - 70, by: BR[1] - 70 };
        if (!(p.noLabel && A.obImg && A.obImg('nas') && A.obImg('c_creier'))) window.MiniBrain(ctx, p.x, p.y, p.r, on ? 0.45 + 0.15 * Math.sin(t * 3) : 0, t);
        if (!p.noLabel) LB('creierul', p.x, p.y + p.r * 0.85 + LS * 1.1, undefined, undefined, { color: '#ffd0dc' });
        if (txt && on) { const s = LS * 1.1; window.ThinkBubble(ctx, fitX(txt, p.bx, s, 800, 1.4), Math.max(p.by, s * 1.1), s, txt); }
      }
      const flowLine = (pts, col, w, t, a) => {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = A.rgba(col, a); ctx.lineWidth = w; ctx.stroke();
        ctx.setLineDash([5, 34]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = w + 1.5; ctx.stroke(); ctx.restore();
      };

      /* ============ VĂZUL ============ */
      function drawEye(t) {
        const ex = 560, ey = 320, R = 165, pr = lerp(34, 16, light);
        const ox = 120, oyB = 420, oyT = 210;
        /* obiectul: un copac */
        A.groundShadow(ctx, ox, oyB + 2, 75, 9, 0.35);
        window.CreatureH('tree', ctx, ox, oyB, oyB - oyT, t, { fruit: '#e2333f' });
        const irisX = ex - R + 52, lx = irisX + 26, rx = ex + R - 20, cxn = ex - R + 62, rc = 82;
        const e3 = A.obImg && A.obImg('ochi');
        if (e3) ctx.drawImage(e3, 370, 140, 445, 365); else {
        /* mușchii ochiului și nervul optic (în spatele globului) */
        for (const s of [-1, 1]) { sp(ctx, [[ex - 90, ey + s * (R - 30)], [ex - 30, ey + s * (R + 9)], [ex + 60, ey + s * (R + 5)], [ex + R - 20, ey + s * (R * 0.66)], [ex + R + 74, ey + s * (R * 0.34)], [ex + R + 74, ey + s * (R * 0.34 - 14)], [ex + R - 40, ey + s * (R * 0.5)], [ex, ey + s * (R - 20)]], true); V(ctx, '#b8606a', 0, ey + s * (R + 10), 0, ey + s * (R - 40), 2, 0.2, 0.25); }
        A.tube(ctx, [[ex + R - 16, ey + 24], [ex + R + 40, ey + 19], [ex + R + 76, ey + 10]], 30, '#e8c878');
        /* corneea (bombată în față) */
        ctx.beginPath(); ctx.arc(cxn, ey, rc, 0, TAU); ctx.fillStyle = '#a8d4ee'; ctx.fill();
        /* sclera + interiorul */
        ctx.beginPath(); ctx.arc(ex, ey, R, 0, TAU); const sg = ctx.createRadialGradient(ex - 50, ey - 60, 20, ex, ey, R); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.8, '#f1e7e2'); sg.addColorStop(1, '#d8beb6'); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = A.ink('#d8beb6'); ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(ex, ey, R - 10, 0, TAU); const vg = ctx.createRadialGradient(ex - 30, ey - 40, 10, ex, ey, R); vg.addColorStop(0, '#5d3a78'); vg.addColorStop(1, '#3b2456'); ctx.fillStyle = vg; ctx.fill();
        ctx.lineCap = 'butt'; ctx.strokeStyle = '#a8483c'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(ex, ey, R - 12.5, -2.25, 2.25); ctx.stroke();
        ctx.strokeStyle = '#f2a878'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(ex, ey, R - 18, -2.15, 2.15); ctx.stroke();
        /* camera din față, cu lichid limpede */
        ctx.save(); ctx.beginPath(); ctx.arc(cxn, ey, rc - 1, 0, TAU); ctx.clip(); ctx.fillStyle = '#a8d4ee'; ctx.fillRect(cxn - rc, ey - rc, irisX + 3 - (cxn - rc), rc * 2); ctx.restore();
        ctx.strokeStyle = A.ink('#a8d4ee'); ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cxn, ey, rc - 3.5, 1.82, 4.46); ctx.stroke();
        ctx.strokeStyle = '#e4f5ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cxn, ey, rc - 3.5, 1.82, 4.46); ctx.stroke();
        }
        /* razele de lumină: de la vârf și de la bază, se încrucișează în cristalin */
        const ra = 0.35 + 0.6 * light;
        [[oyT, '#ffe36a'], [oyB, '#7ad0ff']].forEach(([oy, c]) => { const iy = ey + (ey - oy) * 0.42; flowLine([[ox + 12, oy + (oy < ey ? 10 : -4)], [lx, ey + (oy - ey) * 0.05], [rx, iy]], c, 3, t, ra); });
        /* imaginea răsturnată pe retină */
        ctx.save(); ctx.translate(rx - 36, ey); ctx.scale(-1, -1); window.CreatureH('tree', ctx, 0, 42, 88, t, { fruit: '#e2333f' }); ctx.restore();
        /* corpul ciliar, irisul, cristalinul */
        for (const s of [-1, 1]) {
          if (!e3) {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(lx - 4 + i * 4, ey + s * 48); ctx.lineTo(irisX + 10 + i * 5, ey + s * 88); ctx.stroke(); }
          ctx.beginPath(); ctx.ellipse(irisX + 14, ey + s * 98, 13, 17, s * 0.5, 0, TAU); V(ctx, '#c9806a', irisX, ey + s * 98 - 17, irisX + 20, ey + s * 98 + 17, 1.6);
          }
          sp(ctx, [[irisX - 5, ey + s * 82], [irisX + 8, ey + s * 82], [irisX + 6, ey + s * (pr + 14)], [irisX + 5, ey + s * pr], [irisX, ey + s * pr], [irisX - 2, ey + s * (pr + 14)]], true); V(ctx, e3 ? '#3f6688' : '#4a7ac0', irisX - 6, 0, irisX + 9, 0, e3 ? 0.9 : 1.6, 0.35, 0.3); if (e3) { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(190,215,235,0.5)'; ctx.lineWidth = 0.9; ctx.beginPath(); for (let y = pr; y < 84; y += 4) { ctx.moveTo(irisX - 5, ey + s * y); ctx.lineTo(irisX + 9, ey + s * (y + 2)); } ctx.stroke(); ctx.restore(); }
        }
        if (!e3) {
        ctx.beginPath(); ctx.ellipse(lx, ey, 19, 52, 0, 0, TAU); const lg = ctx.createLinearGradient(lx - 19, 0, lx + 19, 0); lg.addColorStop(0, 'rgba(255,252,232,0.92)'); lg.addColorStop(1, 'rgba(236,208,150,0.88)'); ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = '#b89858'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(lx - 5, ey - 8, 8, 32, 0, 3.5, 4.6); ctx.stroke();
        }
        /* semnalul pleacă pe nervul optic */
        const nerve = [[ex + R - 4, ey + 22], [ex + R + 60, ey + 12], [BR[0] - 60, 260], [BR[0] - 10, BR[1] + 40]];
        window.NervePulse(ctx, nerve, t, { n: 3, active: true });
        brain(t, true, 'Un copac!');
        /* etichete */
        LB('Corneea', ex - R - 10, ey - 150, cxn - rc + 6, ey - 20); LB('Irisul (colorat)', ex - 215, ey + 150, irisX + 2, ey + 62); LB('Cristalinul (lupa)', ex - 30, ey - 205, lx, ey - 44); LB('Retina', ex + 110, ey + 205, ex + R * 0.62, ey + R * 0.66); LB('Nervul optic', ex + R + 110, ey + 95, ex + R + 44, ey + 20);
        T('imaginea e răsturnată!', rx - 80, ey - 70, { color: '#ffe36a' });
        /* ochiul din față: pupila */
        const fx = 140, fy = 530;
        const ir = A.obImg && A.obImg('iris');
        if (ir) {
          /* ochiul văzut de aproape: irisul se strânge și se lărgește în jurul pupilei */
          const ew = 212, eh = ew * ir.height / ir.width, pc = pr * 0.74, R1 = 31.5, sp1 = A.obImg('iris_i'), K = 7; ctx.save(); ctx.translate(fx, fy);
          A.roundRectPath(ctx, -ew / 2, -eh / 2, ew, eh, 18); ctx.clip(); ctx.drawImage(ir, -ew / 2, -eh / 2, ew, eh);
          if (sp1) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 60, 31, 0, 0, TAU); ctx.clip(); for (let i = K; i >= 0; i--) { const q0 = i / K, rr = pc + (R1 - pc) * q0, sr = 12 + 20 * q0; ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rr + 0.5, 0, TAU); ctx.clip(); const z = rr / sr; ctx.scale(z, z); ctx.drawImage(sp1, -32, -32, 64, 64); ctx.restore(); } ctx.fillStyle = '#050406'; ctx.beginPath(); ctx.arc(0, 0, pc, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-9, -11, 5, 6, 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(10, 12, 6, 3, -0.6, 0, TAU); ctx.fill(); ctx.restore(); }
          ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2; A.roundRectPath(ctx, fx - ew / 2, fy - eh / 2, ew, eh, 18); ctx.stroke();
        } else {
        ctx.save(); ctx.translate(fx, fy); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        /* chipul copilului: pupilele se strâng și se lărgesc odată cu lumina */
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 74, 6, 15, 0, TAU); ctx.fillStyle = '#eba67e'; ctx.fill(); ctx.strokeStyle = '#8a4a36'; ctx.lineWidth = 2; ctx.stroke(); }
        A.cut(ctx, [[0, -66], [52, -52], [76, -8], [66, 40], [34, 66], [0, 72], [-34, 66], [-66, 40], [-76, -8], [-52, -52]], SKIN, { line: '#8a4a36', lw: 2.2, dark: 0.2 });
        A.cut(ctx, [[-78, -2], [-84, -44], [-52, -80], [0, -90], [54, -80], [84, -44], [78, -4], [66, -32], [36, -44], [8, -34], [-26, -48], [-58, -34]], '#4a2530', { dark: 0.3 });
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.ellipse(s * 30, 4, 21, 23, 0, 0, TAU); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.strokeStyle = '#4a2530'; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.arc(s * 30, 5, 15.5, 0, TAU); ctx.fillStyle = '#4a86c8'; ctx.fill(); ctx.beginPath(); ctx.arc(s * 30, 5, pr * 0.4, 0, TAU); ctx.fillStyle = '#1c1226'; ctx.fill(); ctx.beginPath(); ctx.arc(s * 30 - 5, -1, 3.4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
          ctx.strokeStyle = '#4a2530'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s * 30, 2, 31, -Math.PI * 0.68, -Math.PI * 0.32); ctx.stroke();
          ctx.fillStyle = 'rgba(236,112,96,0.5)'; ctx.beginPath(); ctx.ellipse(s * 50, 36, 12, 8, 0, 0, TAU); ctx.fill();
        }
        ctx.strokeStyle = '#c77c58'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 24, 6, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.strokeStyle = '#8a2b38'; ctx.beginPath(); ctx.arc(0, 36, 17, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.restore();
        }
        const ps = 'pupila ' + (light > 0.65 ? 'mică (multă lumină)' : light < 0.35 ? 'mare (puțină lumină)' : 'potrivită');
        A.label(ctx, ps, Math.min(fx + 108, VX1 - 8 - LS * ps.length * 0.6), fy, { size: LS, bg: A.LABEL_BG, align: 'left', tx: fx + 30 + pr * 0.25, ty: fy + 4 });
      }

      /* ============ AUZUL ============ */
      const SPI = { cx: 690, cy: 335, A2: TAU * 2.3 };
      const spiAt = (a) => { const rr = 70 - a * 4.6; return [SPI.cx + Math.cos(a + Math.PI) * rr, SPI.cy + Math.sin(a + Math.PI) * rr * 0.9]; };
      const spiPath = (c, a0, a1) => { c.beginPath(); for (let a = a0; a <= a1 + 0.001; a += 0.1) { const p = spiAt(a); c.lineTo(p[0], p[1]); } };
      function drawEar(t) {
        const amp = loud, wl = lerp(70, 22, pitch), sx = 70, sy = 300, px = 330, edx = px + 160;
        /* toba */
        drum(ctx, sx, sy, t, amp, pitch);
        /* capul în secțiune: osul, pielea, pavilionul (static) */
        layer(ctx, 'ear', 220, 20, 680, 580, (c) => {
          /* capul copilului, tăiat prin dreptul urechii: păr, tâmplă, obraz, gât */
          A.cut(c, [[352, 180], [366, 120], [430, 80], [560, 62], [700, 66], [820, 90], [878, 150], [880, 330], [850, 480], [740, 560], [600, 580], [470, 540], [392, 470], [352, 440]], SKIN, { line: '#b06a4a', lw: 2.5, dark: 0.22, box: [360, 90, 860, 560] });
          A.cut(c, [[338, 196], [346, 110], [420, 52], [560, 30], [720, 34], [860, 80], [892, 170], [850, 150], [760, 132], [640, 118], [520, 128], [430, 138], [396, 160], [380, 204], [356, 214]], '#4a2530', { dark: 0.3, light: 0.3, box: [400, 40, 640, 200] });
          sp(c, [[400, 172], [560, 140], [760, 160], [806, 300], [772, 452], [600, 484], [420, 462], [388, 320]], true); V(c, '#e6d6b6', 400, 140, 700, 480, 2, 0.15, 0.2);
          c.fillStyle = 'rgba(150,118,76,0.22)'; for (let i = 0; i < 110; i++) { const x = 400 + (i * 131) % 400, y = 150 + (i * 79) % 325; if (((x - 600) / 200) ** 2 + ((y - 312) / 165) ** 2 > 0.8) continue; c.beginPath(); c.ellipse(x, y, 4 + i % 4, 2.5 + i % 3, i, 0, TAU); c.fill(); }
          sp(c, [[358, 160], [386, 148], [414, 170], [418, 300], [414, 456], [386, 480], [358, 462], [350, 300]], true); V(c, '#dba585', 350, 0, 418, 0, 2, 0.1, 0.2);
          /* pavilionul */
          sp(c, [[346, 174], [300, 164], [262, 194], [245, 250], [250, 310], [268, 360], [285, 400], [298, 434], [325, 446], [346, 428], [354, 395], [360, 340], [364, 260], [362, 200]], true); V(c, SKIN, 250, 170, 360, 440, 2, 0.22, 0.22);
          c.lineCap = 'round'; c.strokeStyle = 'rgba(150,90,62,0.55)'; c.lineWidth = 6; sp(c, [[344, 196], [302, 188], [274, 214], [263, 260], [268, 315], [284, 358]], false); c.stroke();
          c.strokeStyle = 'rgba(255,236,220,0.6)'; c.lineWidth = 3; sp(c, [[340, 189], [300, 181], [268, 210], [256, 258]], false); c.stroke();
          sp(c, [[340, 232], [306, 236], [292, 278], [304, 326], [330, 356], [346, 340], [326, 310], [318, 278], [328, 250]], true); V(c, '#d79a78', 292, 232, 346, 356, 0, 0.05, 0.3);
          c.strokeStyle = 'rgba(255,236,220,0.55)'; c.lineWidth = 3; sp(c, [[336, 232], [304, 238], [291, 278], [302, 322]], false); c.stroke();
          c.beginPath(); c.ellipse(340, 302, 20, 30, 0.15, 0, TAU); const g = c.createRadialGradient(346, 302, 3, 340, 302, 30); g.addColorStop(0, '#4a2428'); g.addColorStop(1, '#b87458'); c.fillStyle = g; c.fill();
          sp(c, [[352, 280], [364, 290], [366, 310], [354, 322]], false); c.strokeStyle = A.ink(SKIN); c.lineWidth = 2; c.stroke();
        });
        /* canalul urechii */
        const canal = [[340, 302], [385, 293], [440, 305], [edx, sy]], u3 = A.obImg && A.obImg('ureche');
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (!u3) { sp(ctx, canal, false); ctx.strokeStyle = A.ink('#d79a78'); ctx.lineWidth = 52; ctx.lineCap = 'butt'; ctx.stroke(); ctx.strokeStyle = '#d99c7c'; ctx.lineWidth = 47; ctx.stroke();
        ctx.strokeStyle = '#4a2630'; ctx.lineWidth = 34; ctx.stroke(); ctx.lineCap = 'round';
        /* urechea mijlocie (cu aer) și trompa */
        sp(ctx, [[560, 340], [582, 400], [598, 470]], false); ctx.strokeStyle = A.ink('#e6d6b6'); ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = '#4a2630'; ctx.lineWidth = 14; ctx.stroke();
        sp(ctx, [[edx + 1, 262], [540, 238], [590, 256], [602, 300], [590, 342], [545, 354], [edx + 1, 338]], true); ctx.fillStyle = '#4a2630'; ctx.fill(); ctx.strokeStyle = A.ink('#e6d6b6'); ctx.lineWidth = 2; ctx.stroke(); }
        /* undele de sunet (se văd, nu se aud) */
        const spd = 120;
        for (let i = 0; i < 12; i++) { const d = ((t * spd) % wl) + i * wl; if (d > 235) continue; const a = (1 - d / 260) * amp; ctx.strokeStyle = 'rgba(125,200,255,' + a + ')'; ctx.lineWidth = 2 + amp * 4; ctx.beginPath(); ctx.arc(sx + 30, sy, d + 26, -0.42, 0.32); ctx.stroke(); }
        const S = A.pathSampler(canal, false, 12);
        for (let d = (t * spd) % wl; d < S.len - 6; d += wl) { const p = S.at(d / S.len); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.strokeStyle = 'rgba(125,200,255,' + (0.35 + 0.55 * amp) + ')'; ctx.lineWidth = 2 + amp * 3; ctx.beginPath(); ctx.arc(-22, 0, 26, -0.52, 0.52); ctx.stroke(); ctx.restore(); }
        /* timpanul vibrează */
        const dx = Math.sin(t * lerp(10, 40, pitch)) * 5 * amp;
        ctx.strokeStyle = A.ink('#f2b8a0'); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(edx, sy - 30); ctx.quadraticCurveTo(edx + 12 + dx * 2, sy, edx, sy + 30); ctx.stroke();
        ctx.strokeStyle = '#ffd6c2'; ctx.lineWidth = 5; ctx.stroke();
        /* oscioarele: ciocanul, nicovala, scărița */
        const ob = dx * 0.6, bone = '#f4ead8';
        line2(ctx, [[edx + 7 + dx, sy + 2], [edx + 20 + ob, sy - 16], [edx + 28 + ob, sy - 30]], 5.5, bone, 3);
        ctx.beginPath(); ctx.ellipse(edx + 30 + ob, sy - 34, 10, 12, 0.3, 0, TAU); V(ctx, bone, edx + 20, sy - 46, edx + 40, sy - 22, 1.6);
        line2(ctx, [[edx + 52 + ob, sy - 28], [edx + 62 + ob, sy - 12], [edx + 66 + ob, sy - 1]], 5, bone, 3);
        ctx.beginPath(); ctx.ellipse(edx + 50 + ob, sy - 32, 12, 9, -0.3, 0, TAU); V(ctx, bone, edx + 38, sy - 41, edx + 62, sy - 23, 1.6);
        const stp = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(edx + 68 + ob, sy); ctx.quadraticCurveTo(edx + 80 + ob, sy - 13, edx + 95 + ob * 0.6, sy - 9); ctx.moveTo(edx + 68 + ob, sy); ctx.quadraticCurveTo(edx + 80 + ob, sy + 13, edx + 95 + ob * 0.6, sy + 9); ctx.moveTo(edx + 96 + ob * 0.6, sy - 12); ctx.lineTo(edx + 96 + ob * 0.6, sy + 12); ctx.stroke(); };
        stp(7, A.ink(bone)); stp(4, bone); A.sphere(ctx, edx + 68 + ob, sy, 4.5, bone, { rim: false });
        /* urechea internă: canalele semicirculare, vestibulul, melcul */
        const IN = '#c3a6e6', ring = (x, y, rx, ry, r) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, TAU); ctx.strokeStyle = A.ink(IN); ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = IN; ctx.lineWidth = 9.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x - 1.5, y - 1.5, rx, ry, r, 3.3, 5); ctx.stroke(); };
        if (!u3) { ring(604, 244, 26, 36, -0.25); ring(642, 254, 24, 30, 0.5); ring(620, 274, 36, 11, 0.1);
        ctx.lineCap = 'round'; spiPath(ctx, 0, SPI.A2); ctx.strokeStyle = A.ink(IN); ctx.lineWidth = 25; ctx.stroke(); ctx.strokeStyle = IN; ctx.lineWidth = 21.5; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(611, 312, 20, 30, 0.1, 0, TAU); V(ctx, IN, 595, 284, 630, 342, 1.8, 0.2, 0.2);
        spiPath(ctx, 0, SPI.A2); ctx.strokeStyle = IN; ctx.lineWidth = 19; ctx.stroke();
        ctx.save(); ctx.translate(-3.5, -3.5); spiPath(ctx, 0.3, SPI.A2); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
        /* locul din melc care „aude” sunetul: gros = spre vârf, subțire = la intrare */
        const hot = (1 - pitch) * 0.86 + 0.07; spiPath(ctx, (hot - 0.07) * SPI.A2, (hot + 0.07) * SPI.A2); ctx.strokeStyle = A.rgba('#ffe36a', 0.35 + 0.6 * amp); ctx.lineWidth = 11; ctx.stroke();
        /* nervul auzului */
        if (!u3) A.tube(ctx, [[704, 334], [748, 322], [792, 300]], 15, '#e8c878');
        window.NervePulse(ctx, [[700, 334], [792, 300], [BR[0] - 70, BR[1] + 90], [BR[0] - 20, BR[1] + 34]], t, { n: 2 + Math.round(amp * 3), speed: 0.8 });
        brain(t, true, pitch < 0.35 ? 'Bum-bum!' : pitch > 0.7 ? 'Fiuuu!' : 'Ding!');
        LB('Pavilionul urechii', px - 70, sy + 190, px - 40, sy + 100); LB('Canalul urechii', px + 80, sy - 205, px + 80, sy - 6); LB('Timpanul', px + 150, sy + 225, edx + 4, sy + 26); LB('3 oscioare', px + 250, sy - 250, edx + 42, sy - 40); LB('Melcul', SPI.cx + 60, sy + 190, SPI.cx + 20, SPI.cy + 58); LB('Unde de sunet', sx + 110, sy - 130, sx + 150, sy - 34);
      }

      /* ============ MIROSUL ============ */
      const NOBJ = [oFlowers, oPizza, oCheese, oLemon];
      function drawNose(t) {
        const s = SM[smell], ry = 214;
        layer(ctx, 'nose', 350, 0, 510, 610, (c) => {
          /* profilul capului, în secțiune */
          const P = [[842, 12], [740, 14], [640, 28], [540, 44], [470, 90], [443, 150], [436, 195], [428, 215], [400, 262], [374, 292], [380, 310], [402, 320], [425, 322], [430, 340], [418, 360], [432, 376], [422, 394], [434, 412], [430, 440], [448, 474], [500, 492], [550, 500], [578, 540], [585, 610]];
          const head = () => { c.beginPath(); A.smoothPath(c, P, false); c.lineTo(842, 610); c.quadraticCurveTo(828, 450, 842, 300); c.quadraticCurveTo(828, 150, 842, 12); c.closePath(); };
          head(); const hg = c.createLinearGradient(370, 0, 840, 0); hg.addColorStop(0, '#f4c8a8'); hg.addColorStop(1, '#d99c7a'); c.fillStyle = hg; c.fill();
          c.save(); head(); c.clip();
          /* cutia craniană */
          line2(c, [[856, 28], [740, 30], [640, 44], [545, 68], [492, 104], [468, 150], [458, 198]], 20, BONE, 4);
          line2(c, [[452, 206], [432, 238], [414, 262]], 8, BONE, 3);
          c.beginPath(); A.smoothPath(c, [[856, 40], [740, 42], [640, 56], [556, 79], [505, 112], [481, 155], [474, 198]], false); A.smoothPath(c, [[474, 198], [520, 199], [600, 201], [660, 218], [730, 250], [850, 268]], false); c.closePath(); c.fillStyle = '#4a2a3a'; c.fill();
          line2(c, [[462, 204], [520, 205], [600, 207], [660, 224], [730, 256], [850, 274]], 9, BONE, 3);
          c.beginPath(); c.ellipse(468, 180, 7, 13, 0.2, 0, TAU); c.fillStyle = '#5a3a40'; c.fill();
          /* faringele, cavitatea nazală, cornetele */
          const MU = '#8f3e44';
          line2(c, [[655, 280], [692, 330], [702, 420], [692, 520], [684, 620]], 30, MU, 4);
          line2(c, [[388, 313], [412, 306]], 11, MU, 3);
          sp(c, [[398, 306], [424, 270], [462, 234], [520, 216], [600, 218], [648, 240], [665, 285], [650, 318], [560, 324], [470, 324], [420, 320]], true); V(c, MU, 400, 216, 660, 324, 2, 0.05, 0.3);
          line2(c, [[655, 262], [684, 310]], 28, MU, 0);
          for (const q of [[[520, 238], [572, 230], [626, 240], [633, 251], [575, 254], [524, 251]], [[490, 264], [560, 258], [640, 269], [646, 284], [565, 287], [492, 281]], [[468, 295], [550, 291], [640, 300], [644, 313], [550, 317], [470, 313]]]) { sp(c, q, true); V(c, '#f09a92', 0, q[1][1] - 4, 0, q[4][1] + 6, 1.6, 0.28, 0.25); }
          /* cerul gurii, gura, limba, dinții */
          line2(c, [[448, 335], [540, 337], [640, 337]], 7, BONE, 3);
          line2(c, [[640, 338], [668, 350], [680, 376]], 11, '#e58f86', 3);
          sp(c, [[436, 378], [470, 362], [560, 353], [650, 354], [672, 386], [660, 430], [600, 452], [500, 452], [450, 430]], true); c.fillStyle = '#5a1a26'; c.fill(); c.strokeStyle = A.ink('#8f3e44'); c.lineWidth = 2; c.stroke();
          sp(c, [[454, 404], [492, 378], [570, 368], [640, 378], [664, 420], [652, 472], [560, 484], [480, 462]], true); V(c, '#e8788a', 0, 368, 0, 484, 2, 0.22, 0.25);
          line2(c, [[430, 377], [442, 378]], 3, '#5a1a26', 0);
          A.roundRectPath(c, 435, 347, 10, 25, 4); V(c, '#fbf8f0', 435, 0, 445, 0, 1.4, 0.05, 0.12); A.roundRectPath(c, 439, 386, 9, 23, 4); V(c, '#fbf8f0', 439, 0, 448, 0, 1.4, 0.05, 0.12);
          /* zona mirosului: celulele, firișoarele prin os, bulbul olfactiv */
          c.strokeStyle = NERVE; c.lineWidth = 1.8; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(524 + i * 10.5, 214); c.lineTo(530 + i * 8, 190); c.stroke(); }
          sp(c, [[518, 217], [560, 214], [612, 218]], false); c.strokeStyle = A.ink('#ffd36a'); c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ffd36a'; c.lineWidth = 6; c.stroke();
          c.lineWidth = 2; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(521 + i * 10, 219); c.lineTo(524 + i * 10, 231); c.stroke(); }
          line2(c, [[598, 188], [650, 180], [690, 164]], 6, NERVE, 3);
          c.beginPath(); c.ellipse(562, 188, 44, 8.5, 0, 0, TAU); V(c, NERVE, 0, 179, 0, 197, 1.6);
          c.restore();
          head(); c.strokeStyle = A.ink('#e0a888'); c.lineWidth = 2.2; c.stroke();
          A.cut(c, [[848, 6], [740, 4], [630, 14], [536, 30], [470, 66], [428, 112], [420, 150], [438, 152], [462, 120], [520, 84], [560, 72], [640, 50], [740, 36], [848, 36]], '#4a2530', { dark: 0.3, light: 0.3, box: [440, 20, 800, 120] });
          c.strokeStyle = '#4a2530'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(440, 180); c.quadraticCurveTo(450, 168, 470, 172); c.stroke();
          c.fillStyle = 'rgba(236,112,96,0.45)'; c.beginPath(); c.ellipse(560, 520, 50, 20, 0, 0, TAU); c.fill();
          /* buzele */
          sp(c, [[428, 344], [417, 360], [432, 376], [440, 366], [436, 348]], true); c.fillStyle = 'rgba(200,90,100,0.75)'; c.fill();
          sp(c, [[432, 377], [421, 394], [434, 412], [442, 398], [440, 382]], true); c.fill();
        });
        /* sursa mirosului */
        A.groundShadow(ctx, 125, 415, 70, 9, 0.3);
        ctx.save(); ctx.translate(125, 335); ctx.scale(1.75, 1.75); NOBJ[smell](ctx, t); ctx.restore();
        /* bucățelele de miros: prin aer → pe nară → sus, la celulele mirosului */
        for (let i = 0; i < 26; i++) {
          const u = ((t * 0.18 + i / 26) % 1), p0 = [175, 322 + Math.sin(i) * 34], p1 = [392, 313], pm = [455, 262 + (i % 3) * 14], p2 = [522 + (i % 8) * 11.5, ry + 12];
          let x, y; if (u < 0.6) { const v = u / 0.6; x = lerp(p0[0], p1[0], v); y = lerp(p0[1], p1[1], v) + Math.sin(v * 9 + i) * 18 * (1 - v); } else { const v = (u - 0.6) / 0.4, w = 1 - v; x = w * w * p1[0] + 2 * w * v * pm[0] + v * v * p2[0]; y = w * w * p1[1] + 2 * w * v * pm[1] + v * v * p2[1]; }
          const a = u < 0.08 ? u / 0.08 : u > 0.94 ? (1 - u) / 0.06 : 1;
          ctx.fillStyle = A.rgba(s[2], 0.9 * a); ctx.beginPath(); ctx.arc(x, y, 4 + (i % 3), 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,30,' + 0.35 * a + ')'; ctx.lineWidth = 1; ctx.stroke();
        }
        window.NervePulse(ctx, [[562, 206], [566, 188], [620, 184], [668, 168]], t, { n: 2, r: 8, nerve: 'rgba(255,220,120,0)' });
        brain(t, true, 'Miroase a ' + s[1] + '!', { x: 704, y: 128, r: 70, bx: 880, by: 52, noLabel: true });
        LB('creierul', 800, 290, 740, 170, { color: '#ffd0dc' });
        LB('bucățele de miros (invizibile)', 215, 205, 290, 305); LB('celulele mirosului', 330, 120, 532, 216); LB('nasul', 310, 440, 392, 300);
      }

      /* ============ GUSTUL ============ */
      const TOBJ = [oLolli, oPretzel, oLemon, (c, t) => oCup(c, t, false), oTomato];
      function drawTongue(t) {
        const s = TS[taste], k = clamp(st / 1.5, 0, 1), tc = s[2] === '#ffffff' ? '#f0f0f0' : s[2];
        layer(ctx, 'mouth', -20, 20, 800, 610, (c) => {
          A.cut(c, [[380, 30], [600, 60], [740, 190], [764, 350], [700, 510], [560, 606], [380, 622], [200, 606], [60, 510], [-4, 350], [20, 190], [160, 60]], SKIN, { line: '#b06a4a', lw: 3, dark: 0.14, light: 0.14 });
          for (const s of [-1, 1]) { c.fillStyle = 'rgba(236,112,96,0.45)'; c.beginPath(); c.ellipse(380 + s * 286, 210, 56, 42, s * 0.3, 0, TAU); c.fill(); c.fillStyle = '#cf8a62'; for (const [x, y] of [[190, 118], [222, 140], [166, 146]]) { c.beginPath(); c.arc(380 + s * x, y, 4.5, 0, TAU); c.fill(); } }
          c.strokeStyle = '#c77c58'; c.lineWidth = 6; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.arc(380 + s * 26, 108, 17, s > 0 ? -0.9 : Math.PI + 0.9 - Math.PI * 0.8, s > 0 ? 1.7 : Math.PI + 0.9); c.stroke(); }
          /* buzele */
          sp(c, [[80, 352], [130, 240], [258, 168], [338, 156], [380, 170], [422, 156], [502, 168], [630, 240], [680, 352], [630, 470], [520, 548], [380, 568], [240, 548], [130, 470]], true); V(c, '#c85a66', 0, 150, 0, 570, 2.5, 0.25, 0.3);
          c.strokeStyle = 'rgba(255,220,220,0.3)'; c.lineWidth = 6; sp(c, [[150, 262], [262, 190], [340, 178]], false); c.stroke(); sp(c, [[420, 178], [498, 190], [600, 255]], false); c.stroke();
          /* cavitatea gurii, gâtul, omușorul */
          c.beginPath(); c.ellipse(380, 354, 262, 170, 0, 0, TAU); c.fillStyle = '#7a2036'; c.fill(); c.strokeStyle = '#4a1526'; c.lineWidth = 5; c.stroke();
          c.save(); c.beginPath(); c.ellipse(380, 354, 261, 169, 0, 0, TAU); c.clip();
          for (const sg of [-1, 1]) { sp(c, [[380 + sg * 60, 196], [380 + sg * 118, 240], [380 + sg * 128, 300], [380 + sg * 96, 320], [380 + sg * 84, 262]], true); V(c, '#b04a5a', 0, 196, 0, 320, 1.5, 0.2, 0.25); }
          c.beginPath(); c.ellipse(380, 268, 62, 44, 0, 0, TAU); c.fillStyle = '#3a1020'; c.fill();
          sp(c, [[368, 205], [392, 205], [390, 238], [380, 254], [370, 238]], true); V(c, '#e07a86', 368, 205, 392, 254, 1.5);
          /* gingiile și dinții */
          const teeth = (a0, a1, n, up) => {
            c.beginPath(); c.ellipse(380, 354, 250, 158, 0, a0 - 0.08, a1 + 0.08); c.strokeStyle = '#e07a86'; c.lineWidth = 22; c.lineCap = 'butt'; c.stroke();
            for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + 0.5) / n), mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 0.7, w = 46 * mid + 6, h = up ? 44 : 38; c.save(); c.translate(380 + Math.cos(a) * 232, 354 + Math.sin(a) * 142); c.rotate(a + Math.PI / 2); A.roundRectPath(c, -w / 2, up ? -6 : -h + 6, w, h, 9); V(c, '#fdfaf2', 0, up ? -6 : -h + 6, 0, up ? h - 6 : 6, 1.6, 0.05, up ? 0.12 : 0.18); c.restore(); }
          };
          teeth(Math.PI + 0.42, TAU - 0.42, 8, true); teeth(0.42, Math.PI - 0.42, 8, false);
          c.restore();
          /* limba */
          const tongue = () => { c.beginPath(); c.moveTo(190, 334); c.bezierCurveTo(200, 240, 560, 240, 570, 334); c.bezierCurveTo(590, 432, 500, 532, 380, 532); c.bezierCurveTo(260, 532, 170, 432, 190, 334); };
          tongue(); c.fillStyle = '#f48a9a'; c.fill(); A.grainFill(c, 260, 240, 460, 560, { dark: 0.3, light: 0.3 }); c.strokeStyle = '#4a1526'; c.lineWidth = 5; c.stroke();
          c.save(); tongue(); c.clip();
          /* papilele: mici ciuperci roz, în rânduri; în spate, cele mari ca niște nasturi */
          for (let j = 0; j < 7; j++) for (let i = -5; i <= 5; i++) { const x = 380 + (i + (j % 2) * 0.5) * 34 + Math.sin(i * 3 + j) * 4, y = 312 + j * 31 + Math.abs(i) * -2.4; if (Math.abs(x - 380) < 13) continue; c.beginPath(); c.arc(x, y + 2, 7.4, 0, TAU); c.fillStyle = 'rgba(150,40,70,0.4)'; c.fill(); c.beginPath(); c.arc(x, y, 6.6, 0, TAU); c.fillStyle = (i + j) % 3 ? '#ffb0bc' : '#e8607a'; c.fill(); c.beginPath(); c.arc(x - 1.8, y - 2, 1.9, 0, TAU); c.fillStyle = '#fff0ee'; c.fill(); }
          for (let i = -3; i <= 3; i++) { const x = 380 + i * 42, y = 272 + Math.abs(i) * 7; A.cut(c, (q) => q.arc(x, y, 13, 0, TAU), '#e8607a', { box: [x - 12, y - 12, x + 10, y + 12], line: '#4a1526', lw: 2.6 }); c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fillStyle = '#ffd0d6'; c.fill(); }
          c.strokeStyle = '#b83a5a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(380, 304); c.quadraticCurveTo(386, 400, 380, 496); c.stroke();
          c.restore();
        });
        /* bucățelele de gust se împrăștie pe limbă */
        for (let i = 0; i < 18; i++) { const u = ((t * 0.5 + i / 18) % 1), x = 380 + Math.sin(i * 2.3) * 150 * u, y = lerp(190, 390 + Math.cos(i) * 60, u); ctx.save(); ctx.translate(x, y); ctx.rotate(i + t); ctx.beginPath(); for (let q = 0; q < 8; q++) ctx.lineTo(Math.cos(q * TAU / 8) * (q % 2 ? 4.4 : 8), Math.sin(q * TAU / 8) * (q % 2 ? 4.4 : 8)); ctx.closePath(); ctx.fillStyle = tc; ctx.fill(); ctx.strokeStyle = '#4a1526'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
        /* mâncarea */
        ctx.save(); ctx.translate(380, lerp(70, 150, A.ease.out(k))); ctx.scale(1.45, 1.45); TOBJ[taste](ctx, t); ctx.restore();
        /* papila mărită */
        const zx = 770, zy = 400, zr = 112;
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(470, 372); ctx.lineTo(zx - zr * 0.94, zy - zr * 0.34); ctx.moveTo(470, 372); ctx.lineTo(zx - zr * 0.8, zy + zr * 0.6); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(470, 372, 9, 0, TAU); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(zx, zy, zr, 0, TAU); ctx.clip();
        const p3 = A.obImg && A.obImg('papila'); if (p3) ctx.drawImage(p3, zx - zr, zy - zr, zr * 2, zr * 2); else {
        ctx.fillStyle = '#2a1420'; ctx.fillRect(zx - zr, zy - zr, zr * 2, zr * 2);
        /* țesutul limbii, cu un por în mijloc */
        ctx.beginPath(); ctx.moveTo(zx - zr - 5, zy + zr + 5); ctx.lineTo(zx - zr - 5, zy - 36); ctx.quadraticCurveTo(zx - 60, zy - 52, zx - 20, zy - 38); ctx.quadraticCurveTo(zx - 9, zy - 34, zx - 8, zy - 22); ctx.lineTo(zx + 8, zy - 22); ctx.quadraticCurveTo(zx + 9, zy - 34, zx + 20, zy - 38); ctx.quadraticCurveTo(zx + 60, zy - 52, zx + zr + 5, zy - 36); ctx.lineTo(zx + zr + 5, zy + zr + 5); ctx.closePath();
        V(ctx, '#e8788a', 0, zy - 50, 0, zy + zr, 2, 0.2, 0.3);
        ctx.strokeStyle = 'rgba(150,50,70,0.3)'; ctx.lineWidth = 1.2; for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const x = zx - zr + 8 + i * 27 + (j % 2) * 13, y = zy - 20 + j * 34; if (Math.abs(x - zx) < 52 && y < zy + 80) continue; ctx.beginPath(); ctx.ellipse(x, y, 11, 7, 0, 0, TAU); ctx.stroke(); }
        /* mugurele gustativ: celule ca feliile unei cepe, cu firișoare la por */
        ctx.beginPath(); ctx.ellipse(zx, zy + 30, 44, 56, 0, 0, TAU); V(ctx, '#ffd6dc', zx - 44, zy - 26, zx + 44, zy + 86, 2, 0.15, 0.15);
        }
        const act = k > 0.3 ? 0.75 + 0.25 * Math.sin(t * 5) : 0;
        for (let i = 0; i < 5; i++) {
          const on = i === taste && act > 0; if (p3) { if (on) { const o = i * 15 - 30; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 * act; sp(ctx, [[zx + (i - 2) * 2.5, zy - 22], [zx + o * 1.15 - 7, zy + 20], [zx + o * 0.5, zy + 80], [zx + o * 1.15 + 7, zy + 20]], true); ctx.fillStyle = tc; ctx.fill(); ctx.restore(); } continue; } ctx.save(); ctx.translate(zx, zy + 30); ctx.beginPath(); const o = (i - 2) * 15; ctx.moveTo((i - 2) * 2.5, -52); ctx.quadraticCurveTo(o * 1.5 - 7, 0, o * 0.5, 50); ctx.quadraticCurveTo(o * 1.5 + 7, 0, (i - 2) * 2.5, -52);
          ctx.fillStyle = on ? tc : '#f6a8b8'; ctx.fill(); ctx.strokeStyle = on ? '#fff' : 'rgba(170,70,95,0.75)'; ctx.lineWidth = on ? 2.2 : 1.3; ctx.stroke();
          ctx.fillStyle = 'rgba(120,40,70,0.55)'; ctx.beginPath(); ctx.ellipse(o * 0.95, 6 + (i % 2) * 10, 3.5, 5.5, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#ffe9ee'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo((i - 2) * 2.5, -52); ctx.lineTo((i - 2) * 3.4, -63); ctx.stroke(); ctx.restore();
        }
        for (let i = 0; i < 9; i++) { const u = ((t * 0.6 + i / 9) % 1), x = zx + Math.sin(i * 2.1) * lerp(70, 5, u), y = zy - zr + 6 + u * (zr - 34); ctx.fillStyle = tc; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,20,30,0.4)'; ctx.lineWidth = 1; ctx.stroke(); }
        if (!p3) { ctx.strokeStyle = NERVE; ctx.lineWidth = 3; ctx.lineCap = 'round'; } for (let i = -1; i <= 1 && !p3; i++) { ctx.beginPath(); ctx.moveTo(zx + i * 14, zy + 78); ctx.quadraticCurveTo(zx + i * 5, zy + 96, zx, zy + zr); ctx.stroke(); }
        ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(zx, zy, zr, 0, TAU); ctx.stroke();
        window.NervePulse(ctx, [[zx + 10, zy + zr - 8], [zx + 150, zy + 40], [BR[0] + 60, BR[1] + 160], [BR[0] + 10, BR[1] + 46]], t, { n: 3, active: k > 0.3 });
        brain(t, k > 0.3, s[1] + '!');
        LB('o papilă gustativă, mărită', zx, zy - zr - LS * 1.15);
        LB('papile', 110, 545, 262, 420); LB('limba', 560, 560, 470, 480);
      }

      /* ============ PIPĂITUL ============ */
      const BT = [0.996, 0.85];                                  // vârful degetului în imaginea brațului (fracții)
      const KOBJ = [oFeather, oIce, (c, t) => oCup(c, t, true), oCactus];
      function drawSkin(t) {
        const o = TO[touch], k = clamp(st / 1.6, 0, 1), hot = touch >= 2;
        const pull = hot && st > 1.6 ? A.ease.out(clamp((st - 1.6) / 0.3, 0, 1)) * 60 : 0;
        /* brațul și mâna (arătătorul întins) */
        ctx.save(); ctx.translate(-pull, 0); ctx.lineJoin = 'round';
        const brat = A.obImg && A.obImg('brat'); if (brat) { const bl = 1150; ctx.drawImage(brat, 424 - bl * BT[0], 278 - bl * brat.height / brat.width * BT[1], bl, bl * brat.height / brat.width); } else {
        ctx.beginPath(); ctx.moveTo(-700, 228); ctx.lineTo(60, 236); ctx.quadraticCurveTo(180, 246, 240, 258); ctx.lineTo(240, 334); ctx.quadraticCurveTo(180, 346, 60, 358); ctx.lineTo(-700, 366); ctx.closePath(); V(ctx, SKIN, 0, 228, 0, 366, 2, 0.2, 0.25);
        sp(ctx, [[232, 254], [285, 240], [330, 250], [350, 275], [346, 315], [330, 346], [290, 357], [245, 342], [228, 296]], true); V(ctx, SKIN, 0, 240, 0, 357, 2, 0.2, 0.25);
        for (const [x, y, rx, ry] of [[326, 344, 21, 12], [334, 324, 23, 13], [338, 302, 24, 13]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.1, 0, TAU); V(ctx, SKIN, 0, y - ry, 0, y + ry, 1.8, 0.15, 0.2); }
        A.roundRectPath(ctx, 316, 265, 102, 25, 12.5); V(ctx, SKIN, 0, 265, 0, 290, 2, 0.22, 0.2);
        ctx.strokeStyle = 'rgba(165,105,78,0.55)'; ctx.lineWidth = 1.6; for (const x of [352, 384]) { ctx.beginPath(); ctx.moveTo(x, 268); ctx.quadraticCurveTo(x + 3, 273, x, 278); ctx.stroke(); }
        A.roundRectPath(ctx, 397, 265.5, 19, 9, 4.5); ctx.fillStyle = '#f9ded2'; ctx.fill(); ctx.strokeStyle = 'rgba(165,105,78,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
        sp(ctx, [[258, 264], [284, 245], [320, 246], [348, 257], [353, 268], [340, 277], [310, 272], [284, 282]], true); V(ctx, SKIN, 0, 244, 0, 282, 2, 0.25, 0.18);
        A.roundRectPath(ctx, 334, 257, 16, 8, 4); ctx.fillStyle = '#f9ded2'; ctx.fill(); ctx.strokeStyle = 'rgba(165,105,78,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
        /* mâneca */
        ctx.beginPath(); ctx.moveTo(-700, 214); ctx.lineTo(30, 224); ctx.lineTo(30, 370); ctx.lineTo(-700, 382); ctx.closePath(); V(ctx, '#e8553c', 0, 214, 0, 382, 2, 0.22, 0.3); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff3d6'; for (let x = -680; x < 20; x += 52) ctx.fillRect(x, 200, 20, 200); ctx.restore();
        A.roundRectPath(ctx, 22, 220, 26, 154, 8); V(ctx, '#2f8f98', 0, 220, 0, 374, 2, 0.25, 0.3); }
        ctx.restore();
        /* obiectul se apropie de deget */
        const ox = lerp(700, 440, A.ease.inOut(k)), oy = 290 - 14;
        ctx.save(); ctx.translate(ox + 34, oy + (touch === 2 ? -8 : 0)); ctx.scale(1.3, 1.3); KOBJ[touch](ctx, t); ctx.restore();
        /* nervul spre creier, prin braț și măduva spinării */
        const nerve = [[410 - pull, 280], [250 - pull, 270], [80, 250], [140, 130], [BR[0] - 160, 70], [BR[0] - 50, BR[1]]];
        window.NervePulse(ctx, nerve, t, { n: 3, active: k > 0.9, color: o[3] });
        brain(t, k > 0.95, o[2].charAt(0).toUpperCase() + o[2].slice(1));
        if (hot && st > 1.6) LB('Reflex: mâna se retrage singură!', 300, 440, undefined, undefined, { color: '#ffe36a' });
        /* pielea mărită, în secțiune */
        const bx = 560, by = 335, bw = 380, bh = 225, top = (x) => by + 12 + Math.sin(x * 0.045) * 2.5, mid = (x) => by + 52 + Math.sin((x - bx) * 0.165) * 8;
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(405 - pull, 286); ctx.lineTo(bx + 4, by + 6); ctx.moveTo(405 - pull, 286); ctx.lineTo(bx + 4, by + bh - 6); ctx.stroke(); ctx.setLineDash([]);
        layer(ctx, 'skin', bx - 4, by - 4, bw + 8, bh + 8, (c) => {
          c.save(); A.roundRectPath(c, bx, by, bw, bh, 16); c.clip();
          c.fillStyle = '#1b1828'; c.fillRect(bx, by, bw, bh);
          /* grăsimea de sub piele */
          c.fillStyle = '#f2d078'; c.fillRect(bx, by + 150, bw, bh - 150);
          for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x = bx + 10 + i * 46 + j * 23, y = by + 178 + j * 34; c.beginPath(); c.ellipse(x, y, 23, 18, 0, 0, TAU); const g = c.createRadialGradient(x - 7, y - 6, 2, x, y, 24); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#eec468'); c.fillStyle = g; c.fill(); c.strokeStyle = '#c99a48'; c.lineWidth = 1.3; c.stroke(); }
          /* derma */
          c.beginPath(); c.moveTo(bx, by + 160); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, mid(x)); c.lineTo(bx + bw, by + 160); for (let x = bx + bw; x >= bx; x -= 12) c.lineTo(x, by + 158 + Math.sin(x * 0.07) * 4); c.closePath(); V(c, '#ea9a88', 0, by + 44, 0, by + 162, 0, 0.18, 0.18);
          c.strokeStyle = 'rgba(255,225,210,0.22)'; c.lineWidth = 2; for (let j = 0; j < 5; j++) { c.beginPath(); for (let x = bx; x <= bx + bw; x += 10) c.lineTo(x, by + 78 + j * 16 + Math.sin(x * 0.05 + j * 2) * 5); c.stroke(); }
          /* vase de sânge */
          for (const [col, dy] of [['#d83a4a', 0], ['#4a6ad8', 7]]) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let x = bx; x <= bx + bw; x += 8) c.lineTo(x, by + 138 + dy + Math.sin(x * 0.03 + dy) * 4); c.stroke(); c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const x = bx + 44 + i * 76 + dy; c.beginPath(); c.moveTo(x, by + 138 + dy); c.quadraticCurveTo(x + 6, by + 100, x - 2 + dy, by + 70); c.stroke(); } }
          /* epiderma: stratul de bază (ondulat) și stratul de la suprafață */
          c.beginPath(); c.moveTo(bx, top(bx)); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, top(x)); for (let x = bx + bw; x >= bx; x -= 6) c.lineTo(x, mid(x)); c.closePath(); V(c, '#f4c9ac', 0, by + 10, 0, by + 62, 0, 0.2, 0.12);
          c.strokeStyle = '#c98a6a'; c.lineWidth = 3.5; c.beginPath(); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, mid(x)); c.stroke();
          c.strokeStyle = 'rgba(190,130,100,0.35)'; c.lineWidth = 1; for (let j = 1; j <= 2; j++) { c.beginPath(); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, lerp(top(x), mid(x), j / 3)); c.stroke(); }
          c.strokeStyle = '#fbe6d6'; c.lineWidth = 5; c.beginPath(); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, top(x) + 2); c.stroke();
          c.strokeStyle = A.ink('#f4c9ac'); c.lineWidth = 1.5; c.beginPath(); for (let x = bx; x <= bx + bw; x += 6) c.lineTo(x, top(x) - 0.5); c.stroke();
          /* glanda de transpirație */
          const gx = bx + 362; c.strokeStyle = A.ink('#b8d4f0'); c.lineWidth = 6.5; c.lineCap = 'round'; const sw = () => { c.beginPath(); c.moveTo(gx, top(gx)); for (let y = by + 20; y < by + 108; y += 6) c.lineTo(gx + Math.sin(y * 0.22) * 3.5, y); for (let a = 0; a < TAU * 2.4; a += 0.3) c.lineTo(gx + Math.cos(a) * (4 + a * 1.2), by + 120 + Math.sin(a) * (3 + a * 0.9)); c.stroke(); }; sw(); c.strokeStyle = '#b8d4f0'; c.lineWidth = 3.8; sw();
          /* firul de păr cu rădăcina lui */
          line2(c, [[bx + 30, by + 132], [bx + 26, by + 80], [bx + 20, by + 12]], 10, '#c98a6a', 2.5);
          c.beginPath(); c.ellipse(bx + 30, by + 134, 9, 11, 0, 0, TAU); V(c, '#c98a6a', 0, by + 123, 0, by + 145, 1.5);
          c.beginPath(); c.ellipse(bx + 42, by + 84, 9, 12, 0.4, 0, TAU); V(c, '#f2d078', 0, by + 72, 0, by + 96, 1.3);
          line2(c, [[bx + 30, by + 132], [bx + 26, by + 80], [bx + 19, by + 2]], 3.6, '#5a3a22', 1.5);
          /* trunchiul nervos */
          c.strokeStyle = A.ink(NERVE); c.lineWidth = 7; c.beginPath(); c.moveTo(bx + 50, by + 150); c.lineTo(bx + bw + 4, by + 150); c.stroke(); c.strokeStyle = NERVE; c.lineWidth = 4.5; c.stroke();
          c.restore();
        });
        line2(ctx, [[bx + 19, by + 4], [bx + 14, by - 22], [bx + 4, by - 44]], 3.6, '#5a3a22', 1.5);
        /* receptorii */
        const R = [['atingere', bx + 82, by + 64, 0], ['rece', bx + 168, by + 82, 1], ['cald', bx + 246, by + 104, 2], ['durere', bx + 316, by + 36, 3]], ts = clamp(LS * 0.9, 13, 28);
        R.forEach(([n, x, y, i]) => {
          const on = i === touch && k > 0.9, col = on ? '#ffffff' : NERVE;
          if (on) A.glow(ctx, x, y, 38, o[3], 0.75);
          ctx.lineCap = 'round'; ctx.strokeStyle = A.ink(NERVE); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, by + 150); ctx.lineTo(x, y + (i === 3 ? 40 : 12)); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
          if (i === 0) { ctx.beginPath(); ctx.ellipse(x, y, 11, 17, 0, 0, TAU); V(ctx, '#fbe3d0', x - 11, y - 17, x + 11, y + 17, 1.6); ctx.strokeStyle = on ? o[3] : '#c9a070'; ctx.lineWidth = 1.6; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(x - 8, y + j * 6 + 2); ctx.quadraticCurveTo(x, y + j * 6 - 3, x + 8, y + j * 6 + 2); ctx.stroke(); } }
          else if (i === 1) { ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); V(ctx, '#d6ecff', x - 13, y - 13, x + 13, y + 13, 1.6); ctx.strokeStyle = on ? o[3] : '#6a9ad0'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let a = 0; a < TAU * 2; a += 0.3) ctx.lineTo(x + Math.cos(a) * a * 0.75, y + Math.sin(a) * a * 0.75); ctx.stroke(); }
          else if (i === 2) { ctx.beginPath(); ctx.ellipse(x, y, 10, 22, 0.25, 0, TAU); V(ctx, '#ffd9b8', x - 10, y - 22, x + 10, y + 22, 1.6); ctx.strokeStyle = on ? o[3] : '#d08a50'; ctx.lineWidth = 1.6; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.quadraticCurveTo(x + j * 8, y, x + j * 4 - 3, y - 15); ctx.stroke(); } }
          else { for (let j = -1; j <= 1; j++) { ctx.strokeStyle = A.ink(NERVE); ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x, y + 42); ctx.quadraticCurveTo(x + j * 4, y + 20, x + j * 16, y - 10 + Math.abs(j) * 6); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); } }
          A.text(ctx, n, x, by + bh - ts * (ts > 20 && i % 2 ? 1.95 : 0.85), { size: ts });
        });
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; A.roundRectPath(ctx, bx, by, bw, bh, 16); ctx.stroke();
        LB('pielea, văzută la microscop', bx + bw / 2 + 30, by - LS * 1.15);
      }

      set('eye');
      return {
        frame: function (dt, t) {
          st += dt;
          A.scene(ctx, api.W, api.H, 'body');
          const v = window.Fit(api, 1000, 600);
          LS = clamp(13 / v.k, 15, 30); VX0 = -v.ox / v.k; VX1 = (api.freeW - v.ox) / v.k;
          ctx.save(); v.apply(ctx);
          ({ eye: drawEye, ear: drawEar, nose: drawNose, tongue: drawTongue, skin: drawSkin })[sense](t);
          ctx.restore();
        }
      };
    }
  });
})();
