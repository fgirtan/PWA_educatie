/* ============================================================
   PLANES — cele 14 aparate de zbor din „Evoluția avioanelor”,
   tăiate din hârtie, cu piloți și pasageri care se văd (global Planes).
   Planes.NUME(c, t): originea și unitățile sunt cele ale scenei din planeevo.js, botul spre dreapta.
   ============================================================ */
(function () {
  const A = window.Art, TAU = Math.PI * 2, INK = '#2f2140', sin = Math.sin, cos = Math.cos;
  const W = '#fff6e3', CREAM = '#f7e3b4', RED = '#e8553c', TEAL = '#3f9a94', YEL = '#ffc23d', BLUE = '#2f6fd6', SILV = '#cfd6e2', WOOD = '#a9683a', GLASS = '#9fdcf0';
  const LT = { [W]: 1, [SILV]: 1, '#e6ebf3': 1, [CREAM]: 1 };
  let L = 1.3;
  const P = (c, pts, col, o) => A.cut(c, pts, col, Object.assign({ line: INK, lw: L, t: 0.35, dark: LT[col] ? 0.2 : 0.42 }, o || {}));
  const E = (c, x, y, rx, ry, col, no, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = col; c.fill(); if (!no) { c.strokeStyle = INK; c.lineWidth = L; c.stroke(); } };
  const rod = (c, x0, y0, x1, y1, w, col) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = INK; c.lineWidth = w + L * 1.5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const wire = (c, l, w) => { c.beginPath(); for (const [a, b, d, e] of l) { c.moveTo(a, b); c.lineTo(d, e); } c.strokeStyle = INK; c.lineWidth = w || 0.6; c.stroke(); };
  const clip = (c, pts, fn, tn) => { c.save(); c.beginPath(); A.smoothPath(c, pts, true, tn === undefined ? 0.35 : tn); c.clip(); fn(); c.restore(); c.beginPath(); A.smoothPath(c, pts, true, tn === undefined ? 0.35 : tn); c.strokeStyle = INK; c.lineWidth = L; c.stroke(); };
  const box = (c, x, y, w, h, r, col) => { const f = (q) => A.roundRectPath(q, x, y, w, h, r); A.cut(c, f, col, { line: INK, lw: L, box: [x, y, x + w, y + h] }); };
  function wheel(c, x, y, r, a, hub, sp) { E(c, x, y, r, r, '#3b3146'); E(c, x, y, r * 0.66, r * 0.66, hub || CREAM); c.strokeStyle = INK; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < (sp || 6); i++) { const b = a + i * TAU / (sp || 6); c.moveTo(x, y); c.lineTo(x + cos(b) * r * 0.66, y + sin(b) * r * 0.66); } c.stroke(); E(c, x, y, r * 0.18, r * 0.18, RED); }
  /* elice văzută din profil: discul de mișcare și palele */
  function prop(c, x, y, r, t, col) { E(c, x, y, r * 0.16, r, 'rgba(255,255,255,0.35)', true); const k = sin(t * 26); c.save(); c.translate(x, y); c.scale(1, Math.abs(k) < 0.25 ? 0.25 * (k < 0 ? -1 : 1) : k); P(c, [[-1, 0], [-3, -r * 0.6], [-1, -r], [2, -r * 0.6], [1, 0], [3, r * 0.6], [1, r], [-2, r * 0.6]], col || WOOD, { lw: L * 0.8 }); c.restore(); E(c, x + 1, y, 2.6, 2.6, YEL); }
  /* pilot: cască de piele, ochelari, fular care flutură */
  function pilot(c, x, y, r, t, o) {
    o = o || {}; const s = o.scarf || RED, f = sin(t * 9) * 2; if (o.scarf !== 0) P(c, [[x - r * 0.4, y + r * 0.9], [x - r * 1.8, y + r * 0.6 + f], [x - r * 3, y + r * 1.2 - f], [x - r * 1.6, y + r * 1.5 + f * 0.5]], s, { lw: L * 0.8 }); box(c, x - r * 0.95, y + r * 0.7, r * 1.9, r * 1.5, r * 0.6, o.coat || '#6a4a78');
    E(c, x, y, r, r, '#f4bd92'); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = o.cap || '#8f5a34'; if (o.hat) c.fillRect(x - r, y - r, r * 2, r * 0.7); else { c.fillRect(x - r, y - r, r * 2, r * 0.75); c.fillRect(x - r, y - r, r * 0.75, r * 2); } c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = INK; c.lineWidth = L; c.stroke(); if (o.hat) box(c, x - r * 1.1, y - r * 1.5, r * 2.4, r * 0.95, r * 0.35, o.cap || '#3b3146');
    if (o.hat) { E(c, x + r * 0.12, y + r * 0.02, r * 0.12, r * 0.16, INK, true); E(c, x + r * 0.62, y + r * 0.02, r * 0.12, r * 0.16, INK, true); } else for (const q of [0.08, 0.62]) { E(c, x + r * q, y - r * 0.12, r * 0.28, r * 0.3, GLASS); E(c, x + r * (q + 0.06), y - r * 0.1, r * 0.1, r * 0.13, INK, true); }
    c.beginPath(); c.arc(x + r * 0.35, y + r * 0.34, r * 0.28, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = L * 0.7; c.stroke(); if (o.stache) { c.beginPath(); c.moveTo(x - r * 0.1, y + r * 0.34); c.quadraticCurveTo(x + r * 0.35, y + r * 0.1, x + r * 0.85, y + r * 0.34); c.lineWidth = r * 0.24; c.strokeStyle = '#5a3428'; c.stroke(); }
  }
  /* hublou cu un pasager */
  const SK = ['#f4bd92', '#8f5a3c', '#ffd6b0', '#c98a5a'], HR = ['#5a3428', '#2f2140', '#e0a048', '#b4462c'];
  function win(c, x, y, r, i, who) { E(c, x, y, r, r * 1.15, GLASS); if (!who) { E(c, x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.2, '#ffffff', true); return; } c.save(); c.beginPath(); c.ellipse(x, y, r, r * 1.15, 0, 0, TAU); c.clip(); E(c, x, y - r * 0.1, r * 0.78, r * 0.78, HR[i % 4], true); E(c, x + r * 0.06, y + r * 0.22, r * 0.66, r * 0.66, SK[(i * 3) % 4], true); E(c, x - r * 0.14, y + r * 0.16, r * 0.1, r * 0.13, INK, true); E(c, x + r * 0.32, y + r * 0.16, r * 0.1, r * 0.13, INK, true); c.restore(); c.beginPath(); c.ellipse(x, y, r, r * 1.15, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = L * 0.8; c.stroke(); }
  /* motor cu reacție: gura în față, aer cald în spate */
  function jet(c, x, y, l, h, col, t) { for (let i = 0; i < 3; i++) { const p = (t * 2 + i / 3) % 1; c.globalAlpha = 0.4 * (1 - p); E(c, x - 4 - p * 16, y, 3 + p * 3, h * 0.3 * (1 - p * 0.3), '#ffffff', true); } c.globalAlpha = 1; P(c, [[x - 3, y - h * 0.26], [x + l * 0.2, y - h * 0.46], [x + l * 0.8, y - h * 0.5], [x + l, y - h * 0.4], [x + l, y + h * 0.4], [x + l * 0.8, y + h * 0.5], [x + l * 0.2, y + h * 0.46], [x - 3, y + h * 0.26]], col); E(c, x + l, y, h * 0.17, h * 0.44, '#3b3146'); E(c, x + l + 0.5, y, h * 0.06, h * 0.12, YEL, true); }
  const fire = (c, x, y, l, h, t, cs) => { const f = 1 + sin(t * 31) * 0.1; for (const [k, q] of [[1, cs[0]], [0.66, cs[1]], [0.34, cs[2]]]) P(c, [[x + 1, y - h * k], [x - l * 0.55 * k * f, y - h * 0.7 * k], [x - l * k * f, y], [x - l * 0.55 * k * f, y + h * 0.7 * k], [x + 1, y + h * k]], q, { line: k === 1 ? INK : null }); };
  const stripe = (c, y0, y1, col) => { c.fillStyle = col; c.fillRect(-200, y0, 400, y1 - y0); };
  const ribs = (c, x0, x1, y0, y1, n, sl) => { c.save(); c.globalAlpha *= 0.55; c.beginPath(); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; c.moveTo(x, y0); c.lineTo(x + (sl || 0), y1); } c.strokeStyle = '#a9683a'; c.lineWidth = 0.8; c.stroke(); c.restore(); };

  const F = {
    /* 1783: albastru regal, sori aurii, oaia, rața și cocoșul la bord */
    balloon(c, t) {
      wire(c, [[-16, -4, -14, 8], [-6, -4, -5, 8], [6, -4, 5, 8], [16, -4, 14, 8]], 1);
      const B = [[-15, -3], [-34, -24], [-48, -56], [-40, -88], [-16, -106], [16, -106], [40, -88], [48, -56], [34, -24], [15, -3]]; P(c, B, BLUE); clip(c, B, () => {
        c.fillStyle = RED; c.fillRect(-60, -30, 120, 12); c.fillStyle = YEL; c.fillRect(-60, -33, 120, 3); c.fillRect(-60, -18, 120, 3); c.fillRect(-60, -92, 120, 4); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 12 - 6, -88); c.quadraticCurveTo(i * 12, -78, i * 12 + 6, -88); } c.fill();
        for (const x of [-32, 32]) { E(c, x, -58, 7, 7, YEL, true); E(c, x, -58, 3, 3, RED, true); } for (let i = -3; i <= 3; i++) E(c, i * 9, -11, 2, 2, YEL, true); });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.1; P(c, [[cos(a - 0.16) * 11, -58 + sin(a - 0.16) * 11], [cos(a) * 19, -58 + sin(a) * 19], [cos(a + 0.16) * 11, -58 + sin(a + 0.16) * 11]], YEL, { t: 0, lw: L * 0.7 }); } E(c, 0, -58, 12, 12, '#ffd970'); for (const x of [-4, 4]) E(c, x, -60, 1.3, 1.7, INK, true); c.beginPath(); c.arc(0, -56, 4.5, 0.3, Math.PI - 0.3); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
      fire(c, 0, 0, 0.1, 0.1, t, [RED, YEL, W]); c.save(); c.translate(0, 6); c.rotate(Math.PI / 2); fire(c, 0, 0, 13, 5, t, ['#f28a34', YEL, W]); c.restore();
      /* oaia */ for (const [x, y] of [[-13, 3], [-9, 1], [-8, 5], [-14, 6]]) E(c, x, y, 3.6, 3.4, W); E(c, -12, 2, 3, 3.4, '#5a4a68'); E(c, -13, 1.6, 0.8, 0.9, W, true); E(c, -11, 1.6, 0.8, 0.9, W, true);
      /* rața */ E(c, 9, 2, 3.4, 3.4, '#5fae62'); P(c, [[11, 1], [16, 2], [11, 4]], YEL, { t: 0 }); E(c, 9.8, 1, 0.7, 0.8, INK, true); /* cocoșul */ E(c, 16, 0, 3, 3.4, W); P(c, [[14, -3], [15, -7], [16.5, -4], [18, -7], [18, -3]], RED, { t: 0 }); E(c, 17, -0.6, 0.7, 0.8, INK, true); P(c, [[18.5, -1], [22, 0.5], [18.5, 2]], YEL, { t: 0 });
      box(c, -20, 7, 40, 10, 3, '#d9924a'); ribs(c, -20, 20, 8, 16, 8); c.strokeStyle = INK; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-20, 12); c.lineTo(20, 12); c.stroke();
    },
    lilienthal(c) {
      P(c, [[-8, -5], [-52, -8], [-52, -4], [-8, -1]], WOOD, { t: 0 }); P(c, [[-46, -6], [-64, -24], [-74, -18], [-66, -5]], '#ffd27a'); P(c, [[-50, -4], [-64, -10], [-80, -5], [-64, 0]], CREAM);
      for (const s of [-1, 1]) { const B = [[0, -8], [s * 26, -24], [s * 58, -25], [s * 84, -12]]; const S = B.concat([[s * 70, -5], [s * 64, 3], [s * 52, -1], [s * 44, 6], [s * 33, 1], [s * 24, 6], [s * 14, 1], [0, 2]]); P(c, S, s < 0 ? CREAM : '#fff0cb', { t: 0.2 }); c.strokeStyle = WOOD; c.lineWidth = 1.4; c.beginPath(); for (const q of [[64, 3], [44, 6], [24, 6], [78, -11]]) { c.moveTo(s * 2, -6); c.quadraticCurveTo(s * q[0] * 0.55, -20, s * q[0], q[1]); } c.stroke(); c.beginPath(); A.smoothPath(c, S, true, 0.2); c.strokeStyle = INK; c.lineWidth = L; c.stroke(); }
      rod(c, -11, 3, 11, 3, 2, WOOD);
    },
    wright(c, t) {
      const wing = (y, q) => { const S = [[-80, y], [68, y - 1], [80, y + 9], [-68, y + 10]]; P(c, S, q, { t: 0 }); clip(c, S, () => ribs(c, -84, 84, y, y + 10, 18, 9), 0); };
      rod(c, 8, 6, 100, -1, 1.8, WOOD); rod(c, 8, -24, 100, -6, 1.8, WOOD); rod(c, -8, -2, -98, -10, 1.8, WOOD); wing(-32, W);
      for (const x of [-62, -40, -18, 18, 40, 62]) rod(c, x, -23, x - 2, 3, 1.8, WOOD); wire(c, [[-62, -22, -42, 2], [-40, -22, -64, 2], [40, -22, 60, 2], [62, -22, 38, 2]]);
      box(c, -14, -8, 12, 10, 2, '#8f97ab'); prop(c, -30, -10, 15, t, YEL); prop(c, 30, -10, 15, t + 0.13, YEL); wing(3, CREAM); P(c, [[92, -12], [116, -14], [122, -6], [98, -3]], W, { t: 0 }); P(c, [[92, -2], [116, -3], [121, 4], [98, 7]], CREAM, { t: 0 }); P(c, [[-96, -28], [-106, -27], [-107, 5], [-97, 4]], '#ffd27a', { t: 0.1 });
      P(c, [[-16, 0], [-2, -4], [12, -5], [14, 3], [-14, 5]], '#3d4f78'); E(c, -18, 3, 3.4, 2.6, '#5a3428'); pilot(c, 16, -4, 5.4, t, { hat: 1, coat: '#3d4f78', scarf: 0, stache: 1 }); rod(c, -50, 16, 50, 16, 1.6, WOOD); rod(c, -26, 12, -26, 16, 1.4, WOOD); rod(c, 26, 12, 26, 16, 1.4, WOOD);
    },
    vuia(c, t) {
      const r = t * 5; P(c, [[-74, -40], [-94, -46], [-98, -15], [-74, -18]], '#ffd27a', { t: 0.15 }); rod(c, -48, -18, -76, -28, 2.4, TEAL);
      const S = [[-66, -58], [-34, -76], [6, -80], [46, -66], [34, -56], [18, -61], [6, -53], [-10, -59], [-24, -51], [-40, -57], [-54, -49]]; P(c, S, W, { t: 0.2 }); c.strokeStyle = WOOD; c.lineWidth = 1.5; c.beginPath(); for (const q of [[-54, -49], [-24, -51], [6, -53], [34, -57], [-64, -58]]) { c.moveTo(2, -79); c.quadraticCurveTo((q[0] + 2) / 2, -72, q[0], q[1]); } c.stroke();
      for (const q of [[-44, -16, -28, -53], [38, -16, 20, -60], [-10, -16, -8, -58], [-52, -16, 48, -16]]) rod(c, q[0], q[1], q[2], q[3], 2.6, TEAL); wire(c, [[-44, -16, 20, -60], [38, -16, -28, -53]], 0.8);
      P(c, [[-16, -20], [-14, -38], [-8, -38], [-6, -22], [10, -22], [10, -16], [-16, -16]], RED, { t: 0.1 }); P(c, [[-6, -24], [8, -26], [22, -18], [20, -14], [4, -19]], '#3b3146'); pilot(c, 1, -44, 7.5, t, { stache: 1, hat: 1, coat: '#5a4a78' }); rod(c, 6, -32, 18, -30, 2.4, '#5a4a78'); rod(c, 20, -36, 20, -18, 1.6, INK); E(c, 20, -36, 2, 5, 'rgba(0,0,0,0)');
      box(c, 34, -30, 20, 16, 4, '#8f97ab'); for (const q of [38, 43, 48]) rod(c, q, -28, q, -17, 1, '#5a607a'); E(c, 44, -33, 5, 4, YEL); prop(c, 59, -22, 25, t, WOOD); wheel(c, -36, -10, 11, r, W, 10); wheel(c, 32, -10, 11, r, W, 10);
    },
    vlaicu(c, t) {
      P(c, [[-100, -9], [46, -6], [46, 1], [-100, -3]], SILV, { t: 0 }); P(c, [[-82, -9], [-98, -32], [-108, -30], [-104, -8]], W, { t: 0.2 }); c.fillStyle = BLUE; c.fillRect(-103, -27, 3, 15); c.fillStyle = YEL; c.fillRect(-100, -27, 3, 15); c.fillStyle = RED; c.fillRect(-97, -25, 3, 13); P(c, [[-78, -7], [-94, -12], [-114, -7], [-94, -1]], CREAM);
      for (const x of [-26, -9, 9, 26]) wire(c, [[x, -36, x * 0.35 + 4, -5]], 1); const S = [[-44, -32], [-16, -48], [20, -48], [46, -34], [18, -39], [-14, -39]]; P(c, S, W); clip(c, S, () => ribs(c, -44, 46, -50, -30, 11, -2)); P(c, [[-10, -4], [-6, 8], [14, 8], [18, -4]], TEAL); pilot(c, 3, -18, 7, t, { coat: '#7a4a34', scarf: YEL });
      rod(c, 10, 6, 5, 18, 2, WOOD); rod(c, 22, 0, 5, 18, 2, WOOD); wheel(c, 5, 20, 8, t * 3, W, 8); E(c, 42, -4, 9, 9, '#8f97ab'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 8; E(c, 42 + cos(a) * 7, -4 + sin(a) * 7, 2.4, 2.4, '#5a607a'); } E(c, 42, -4, 3.6, 3.6, YEL); prop(c, 54, -4, 24, t, WOOD); prop(c, -10, -4, 0.1, t, WOOD);
    },
    coanda(c, t) {
      for (const x of [-24, 20]) rod(c, x, -64, x + 4, -28, 2.4, YEL); P(c, [[-42, -68], [42, -68], [44, -61], [-44, -61]], W, { t: 0.1 });
      P(c, [[-78, -40], [-96, -64], [-106, -61], [-100, -36]], YEL, { t: 0.15 }); P(c, [[-78, -32], [-98, -12], [-108, -15], [-100, -36]], YEL, { t: 0.15 });
      const B = [[56, -46], [60, -30], [54, -15], [20, -17], [-40, -25], [-100, -32], [-100, -39], [-40, -46], [20, -49]]; P(c, B, '#c2482e'); clip(c, B, () => { stripe(c, -34, -31, YEL); c.globalAlpha = 0.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(60, -44 + i * 7); c.lineTo(-100, -37 + i); c.strokeStyle = INK; c.lineWidth = 0.6; c.stroke(); } c.globalAlpha = 1; });
      P(c, [[-34, -46], [-28, -52], [-8, -52], [-4, -47]], '#8f5a34'); pilot(c, -18, -58, 7, t, { hat: 1, stache: 1, coat: '#3d4f78', scarf: 0 }); P(c, [[-34, -28], [34, -26], [36, -19], [-38, -21]], W, { t: 0.1 });
      for (let i = 0; i < 3; i++) { const p = (t * 1.1 + i / 3) % 1; c.globalAlpha = 0.7 * (1 - p); wire(c, [[16 - p * 30, -40, 2 - p * 30, -40], [16 - p * 30, -12, 2 - p * 30, -11]], 1.6); c.globalAlpha = 1; }
      E(c, 57, -30, 9, 17, '#8f97ab'); E(c, 59, -30, 6.6, 13.6, '#3b3146'); c.save(); c.translate(59, -30); c.scale(0.48, 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 7; P(c, [[0, 0], [cos(a) * 12.5, sin(a) * 12.5], [cos(a + 0.36) * 12.5, sin(a + 0.36) * 12.5]], i % 3 ? SILV : YEL, { t: 0, lw: 0.6 }); } c.restore(); E(c, 59.5, -30, 2, 3, RED);
      rod(c, 22, -18, 28, -8, 2.2, WOOD); rod(c, 36, -18, 28, -8, 2.2, WOOD); wheel(c, 28, -7, 9, 0, W, 8); rod(c, -78, -28, -78, -2, 1.8, WOOD);
      rod(c, 82, -14, 82, 0, 2.4, WOOD); box(c, 68, -26, 29, 14, 2, W); c.fillStyle = INK; c.font = '800 6px ' + (A.FONT || 'sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COANDĂ', 82.5, -21.6, 25); c.fillText('1910', 82.5, -15.6, 25);
    },
    lindbergh(c, t) {
      P(c, [[-66, -16], [-82, -38], [-93, -36], [-88, -13]], SILV, { t: 0.2 }); const B = [[42, -24], [52, -12], [44, 2], [14, 3], [-30, -4], [-86, -11], [-86, -18], [-30, -24], [10, -27]]; P(c, B, SILV); clip(c, B, () => { c.fillStyle = '#9aa6bd'; c.fillRect(30, -40, 40, 60); for (const x of [-60, -40, -12, 30]) wire(c, [[x, -30, x, 6]], 0.7); }); P(c, [[-64, -14], [-82, -20], [-100, -14], [-82, -9]], '#e6ebf3');
      box(c, -16, -23, 22, 14, 4, GLASS); c.save(); c.beginPath(); A.roundRectPath(c, -16, -23, 22, 14, 4); c.clip(); pilot(c, -6, -14, 5.6, t, { scarf: 0 }); c.restore(); c.beginPath(); A.roundRectPath(c, -16, -23, 22, 14, 4); c.strokeStyle = INK; c.lineWidth = L; c.stroke();
      rod(c, -18, -30, 0, -3, 1.8, '#e6ebf3'); rod(c, 26, -30, 14, -3, 1.8, '#e6ebf3'); P(c, [[-34, -35], [40, -36], [46, -30], [40, -27], [-32, -28]], '#e6ebf3', { t: 0.2 }); for (const y of [-20, -12, -4]) E(c, 46, y, 4, 3, '#5a607a'); E(c, 49, -12, 5, 8, '#8f97ab'); prop(c, 56, -12, 22, t, '#e6ebf3'); rod(c, 6, 0, 12, 13, 2, SILV); rod(c, 24, 0, 12, 13, 2, SILV); wheel(c, 12, 14, 7, 0, SILV, 4); rod(c, -74, -10, -78, -1, 1.6, SILV);
      c.fillStyle = INK; c.font = 'italic 800 5px ' + (A.FONT || 'sans-serif'); c.textAlign = 'center'; c.fillText('Spirit of St. Louis', 29, -5, 24);
    },
    dc3(c, t) {
      P(c, [[30, -4], [10, -24], [2, -24], [8, -4]], '#b4bfd2', { t: 0.15 }); box(c, 8, -16, 26, 10, 5, '#b4bfd2'); prop(c, 37, -11, 14, t + 0.2, '#5a607a'); P(c, [[-74, -12], [-94, -42], [-107, -40], [-101, -8]], RED, { t: 0.2 });
      const B = [[78, -4], [72, 8], [40, 12], [-34, 10], [-80, 3], [-106, -7], [-102, -14], [-60, -19], [20, -20], [54, -19], [70, -12]]; P(c, B, '#e6ebf3'); clip(c, B, () => { stripe(c, 1, 5, RED); c.fillStyle = '#b4bfd2'; c.fillRect(-200, 8, 400, 20); }); P(c, [[50, -17], [62, -16], [70, -9], [52, -8]], GLASS, { t: 0.15 }); pilot(c, 57, -10, 3.6, t, { hat: 1, cap: '#3d4f78', scarf: 0, coat: '#3d4f78' });
      for (let i = 0; i < 7; i++) win(c, -52 + i * 14, -8, 4.8, i, true); P(c, [[-80, -6], [-98, -12], [-118, -6], [-98, 0]], '#e6ebf3'); P(c, [[32, 5], [-20, 20], [-36, 20], [-16, 5]], SILV, { t: 0.15 }); box(c, 8, 6, 36, 14, 7, '#b4bfd2'); c.fillStyle = RED; c.fillRect(33, 7.4, 5, 11.4); prop(c, 48, 13, 20, t, '#5a607a');
    },
    heinkel(c, t) {
      fire(c, -62, -3, 30, 5, t, ['#f28a34', YEL, W]); P(c, [[-42, -10], [-56, -32], [-67, -30], [-62, -6]], TEAL, { t: 0.2 }); const B = [[52, -12], [56, -4], [52, 5], [30, 10], [-20, 8], [-66, 2], [-66, -8], [-20, -14], [26, -17]]; P(c, B, '#8fc4bd'); clip(c, B, () => { stripe(c, 3, 20, '#e4f0e6'); wire(c, [[36, -20, 36, 14], [-34, -20, -34, 14]], 0.8); }); P(c, [[-2, -14], [6, -25], [20, -24], [27, -16]], GLASS); c.save(); c.beginPath(); A.smoothPath(c, [[-2, -14], [6, -25], [20, -24], [27, -16]], true, 0.5); c.clip(); pilot(c, 12, -17, 5, t, { scarf: 0 }); c.restore();
      E(c, 53, -3.5, 4.6, 9, '#3b3146'); for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; c.globalAlpha = p; wire(c, [[82 - p * 26, -10 + i * 6, 74 - p * 24, -9 + i * 5]], 1.6); c.globalAlpha = 1; } P(c, [[20, 0], [-16, 12], [-32, 12], [-14, -1]], TEAL, { t: 0.15 }); P(c, [[-44, -4], [-60, -8], [-74, -4], [-60, 0]], TEAL); rod(c, 22, 9, 20, 16, 2, SILV); wheel(c, 20, 17, 5, t * 4, SILV, 4);
    },
    x1(c, t) {
      for (const y of [-9, -1]) fire(c, -50, y, 34, 4, t + y, [BLUE, '#8fd0f4', W]); P(c, [[-32, -12], [-48, -38], [-60, -36], [-54, -8]], '#ff8f33', { t: 0.15 }); const B = [[64, -4], [34, -15], [0, -18], [-36, -15], [-52, -11], [-52, 3], [-36, 7], [0, 10], [34, 7]]; P(c, B, '#ff8f33', { t: 0.3 }); clip(c, B, () => { c.fillStyle = W; c.fillRect(40, -30, 40, 50); c.fillRect(-46, -30, 7, 50); }, 0.3); P(c, [[6, -17], [18, -18], [32, -12], [12, -8]], GLASS, { t: 0.2 }); pilot(c, 18, -12, 3.6, t, { scarf: 0, cap: W }); E(c, -18, -6, 6.5, 6.5, BLUE); A.cut(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.2 : 5.4; return [-18 + cos(a) * r, -6 + sin(a) * r]; }), W, { t: 0 }); P(c, [[12, 0], [-18, 13], [-28, 13], [-10, -1]], '#ffb04a', { t: 0.1 }); P(c, [[-36, -14], [-52, -20], [-62, -19], [-50, -13]], '#ffb04a', { t: 0.1 });
    },
    jumbo(c, t) {
      jet(c, 14, -2, 24, 11, SILV, t); P(c, [[-84, -14], [-108, -56], [-126, -54], [-116, -8]], BLUE, { t: 0.15 }); E(c, -112, -40, 6, 6, YEL); const B = [[108, -6], [104, 6], [80, 14], [-56, 14], [-96, 6], [-122, -6], [-114, -14], [-60, -20], [30, -20], [44, -31], [74, -32], [94, -19]]; P(c, B, W); clip(c, B, () => { stripe(c, 2, 6, BLUE); stripe(c, 6, 9, RED); c.fillStyle = SILV; c.fillRect(-200, 9, 400, 20); });
      for (let i = 0; i < 12; i++) win(c, -80 + i * 12.6, -8, 4, i, i % 3 !== 1); for (let i = 0; i < 3; i++) win(c, 51 + i * 9, -23.5, 3, i + 2, true); P(c, [[80, -26], [90, -20], [97, -13], [82, -14]], GLASS, { t: 0.15 }); P(c, [[-90, -6], [-110, -13], [-134, -7], [-110, 1]], BLUE); P(c, [[28, 4], [-46, 24], [-66, 24], [-26, 4]], SILV, { t: 0.1 }); jet(c, 6, 21, 30, 15, RED, t); jet(c, -32, 25, 30, 15, RED, t + 0.4);
    },
    concorde(c, t) {
      fire(c, -58, 9, 18, 3.4, t, ['#f28a34', YEL, W]); P(c, [[-52, -8], [-80, -44], [-97, -44], [-92, -6]], W, { t: 0.08 }); c.save(); c.beginPath(); A.smoothPath(c, [[-52, -8], [-80, -44], [-97, -44], [-92, -6]], true, 0.08); c.clip(); c.fillStyle = BLUE; c.fillRect(-100, -44, 60, 11); c.fillStyle = RED; c.fillRect(-100, -27, 60, 8); c.restore(); P(c, [[-52, -8], [-80, -44], [-97, -44], [-92, -6]], 'rgba(255,255,255,0)', { t: 0.08, dark: 0, light: 0 });
      const B = [[130, 3], [104, -7], [80, -12], [-88, -12], [-106, -6], [-90, 4], [70, 5], [104, 4]]; P(c, B, W, { t: 0.18 }); clip(c, B, () => stripe(c, 0.5, 3, BLUE), 0.18); for (let i = 0; i < 17; i++) win(c, -72 + i * 8.6, -5.4, 2.7, i, i % 2 === 0); P(c, [[80, -11], [92, -9], [102, -5], [82, -5]], GLASS, { t: 0.1 }); P(c, [[56, 2], [-26, 14], [-82, 15], [-76, 3]], '#e6ebf3', { t: 0.06 }); for (const x of [-62, -34]) { box(c, x, 11, 26, 9, 2, SILV); c.fillStyle = INK; c.fillRect(x + 22, 12.5, 3.4, 6); }
    },
    a380(c, t) {
      for (const x of [96, -18, -44]) { rod(c, x, -14, x, -4, 3, SILV); wheel(c, x - 4, -2, 5.5, 0, SILV, 4); wheel(c, x + 5, -2, 5.5, 0, SILV, 4); } jet(c, 26, -30, 30, 14, SILV, t); P(c, [[-102, -54], [-134, -112], [-156, -109], [-146, -40]], TEAL, { t: 0.15 }); P(c, [[-126, -78], [-138, -98], [-150, -96], [-146, -76]], YEL, { t: 0.2 });
      const B = [[128, -36], [122, -16], [92, -10], [-74, -10], [-124, -20], [-152, -38], [-142, -48], [-82, -72], [70, -73], [108, -62]]; P(c, B, W); clip(c, B, () => { stripe(c, -26, -20, TEAL); stripe(c, -20, -17, YEL); c.fillStyle = SILV; c.fillRect(-200, -17, 400, 20); }); for (let i = 0; i < 15; i++) { win(c, -92 + i * 12.8, -58, 4.3, i, i % 4 !== 1); win(c, -92 + i * 12.8, -39, 4.3, i + 5, i % 3 !== 2); } P(c, [[102, -60], [116, -51], [122, -43], [105, -45]], GLASS, { t: 0.15 });
      P(c, [[-116, -36], [-138, -44], [-166, -37], [-138, -28]], TEAL); P(c, [[32, -24], [-44, 2], [-70, 2], [-30, -24]], '#e6ebf3', { t: 0.1 }); jet(c, 8, -3, 38, 19, TEAL, t); jet(c, -40, 1, 36, 18, TEAL, t + 0.3);
    },
    solar(c, t) {
      P(c, [[-8, 2], [-92, 0], [-92, 5], [-8, 9]], W, { t: 0 }); P(c, [[-78, 2], [-90, -22], [-101, -20], [-97, 4]], YEL, { t: 0.2 }); const S = [[-156, -13], [146, -13], [158, 1], [-146, 1]]; P(c, S, '#2c4f9e', { t: 0.03 }); clip(c, S, () => { c.strokeStyle = '#8fb6f0'; c.lineWidth = 0.8; c.beginPath(); for (let x = -160; x < 160; x += 9) { c.moveTo(x, -14); c.lineTo(x + 11, 2); } c.moveTo(-160, -6); c.lineTo(160, -6); c.stroke(); const q = ((t * 0.25) % 1) * 380 - 190; c.fillStyle = 'rgba(255,220,130,0.55)'; c.beginPath(); c.moveTo(q, -14); c.lineTo(q + 26, -14); c.lineTo(q + 38, 2); c.lineTo(q + 12, 2); c.fill(); }, 0.03);
      for (const x of [-96, -46, 50, 100]) { box(c, x - 11, 1, 22, 8, 4, W); prop(c, x + 14, 5, 11, t + x, YEL); } P(c, [[28, 1], [32, 12], [18, 21], [-8, 20], [-16, 8], [-12, 0]], W); P(c, [[6, 3], [26, 3], [29, 11], [20, 16], [6, 15]], GLASS, { t: 0.2 }); pilot(c, 15, 8.6, 4.2, t, { scarf: 0, cap: RED });
    }
  };
  window.Planes = {}; for (const k in F) window.Planes[k] = (c, t) => { c.save(); c.lineJoin = c.lineCap = 'round'; F[k](c, t || 0); c.restore(); };
})();
