/* Modul: Magneții */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const LW = 1.5, RED = '#d8323f', BLUE = '#2f62c8', STEEL = '#aeb8c8';
  const rr = (c, x, y, w, h, r) => A.roundRectPath(c, x, y, w, h, r);
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  function vol(c, col, x0, y0, x1, y1, o) {
    o = o || {}; A.volumeFill(c, x0, y0, x1, y1, col, { hi: o.hi === undefined ? 0.3 : o.hi, lo: o.lo === undefined ? 0.28 : o.lo });
    if (o.line !== false) { c.strokeStyle = A.ink(col); c.lineWidth = o.lw || LW; c.stroke(); }
  }

  /* magnet-bară cu volum: jumătatea roșie = Nord, cea albastră = Sud; d = adâncimea feței de sus */
  function bar(ctx, x, y, a, flip, len, d) {
    len = len || 180; d = d === undefined ? 11 : d; const h = 54, L = len / 2, cl = flip ? BLUE : RED, cr = flip ? RED : BLUE;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineJoin = 'round';
    if (d) {
      poly(ctx, [[-L, -h / 2], [-L + d, -h / 2 - d], [d, -h / 2 - d], [0, -h / 2]]); ctx.fillStyle = A.shade(cl, 0.32); ctx.fill(); ctx.strokeStyle = A.ink(cl); ctx.lineWidth = LW; ctx.stroke();
      poly(ctx, [[0, -h / 2], [d, -h / 2 - d], [L + d, -h / 2 - d], [L, -h / 2]]); ctx.fillStyle = A.shade(cr, 0.32); ctx.fill(); ctx.strokeStyle = A.ink(cr); ctx.stroke();
      poly(ctx, [[L, -h / 2], [L + d, -h / 2 - d], [L + d, h / 2 - d], [L, h / 2]]); ctx.fillStyle = A.shade(cr, -0.32); ctx.fill(); ctx.strokeStyle = A.ink(cr); ctx.stroke();
    }
    for (const [x0, col] of [[-L, cl], [0, cr]]) {
      ctx.beginPath(); ctx.rect(x0, -h / 2, L, h); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, A.shade(col, 0.2)); g.addColorStop(0.22, A.shade(col, 0.08)); g.addColorStop(0.6, col); g.addColorStop(1, A.shade(col, -0.34)); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = A.ink(col); ctx.lineWidth = LW; ctx.stroke();
    }
    /* luciul vopselei */
    const sg = ctx.createLinearGradient(0, -h / 2 + 5, 0, -h / 2 + 15); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.3)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-L + 5, -h / 2 + 5, len - 10, 10);
    ctx.font = A.font(27, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [tx, s] of [[-len / 4, flip ? 'S' : 'N'], [len / 4, flip ? 'N' : 'S']]) { ctx.save(); ctx.translate(tx, 3); ctx.rotate(-a); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillText(s, 1.2, 1.6); ctx.fillStyle = '#ffffff'; ctx.fillText(s, 0, 0); ctx.restore(); }
    ctx.restore();
  }

  /* ---------- obiectele (centrul în (0,0), ~50 de unități) ---------- */
  const metal = (c, x0, x1, col) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, A.shade(col, -0.25)); g.addColorStop(0.3, A.shade(col, 0.5)); g.addColorStop(0.6, col); g.addColorStop(1, A.shade(col, -0.45)); return g; };
  const DRAW = {
    'agrafă': (c) => {
      c.rotate(0.5); c.lineCap = 'round'; c.lineJoin = 'round';
      const path = () => { c.beginPath(); c.moveTo(-13, -10); c.lineTo(-13, 14); c.arc(-2, 14, 11, Math.PI, 0, true); c.lineTo(9, -14); c.arc(1, -14, 8, 0, Math.PI, true); c.lineTo(-7, 10); c.arc(-2, 10, 5, Math.PI, 0, true); c.lineTo(3, -8); };
      path(); c.strokeStyle = A.ink(STEEL); c.lineWidth = 5; c.stroke(); path(); c.strokeStyle = STEEL; c.lineWidth = 3; c.stroke();
      c.save(); c.translate(-0.8, -0.8); path(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1; c.stroke(); c.restore();
    },
    'șurub': (c) => {
      c.rotate(0.55);
      poly(c, [[-5, -14], [5, -14], [5, 14], [0, 25], [-5, 14]]); c.fillStyle = metal(c, -5, 5, '#98a2b4'); c.fill(); c.strokeStyle = A.ink('#98a2b4'); c.lineWidth = LW; c.stroke();
      c.strokeStyle = 'rgba(40,48,64,0.75)'; c.lineWidth = 1.4; for (let y = -11; y < 20; y += 4.5) { c.beginPath(); c.moveTo(-5.5, y + 2.4); c.lineTo(5.5, y - 1); c.stroke(); }
      c.beginPath(); c.moveTo(-13, -14); c.lineTo(-13, -19); c.quadraticCurveTo(0, -29, 13, -19); c.lineTo(13, -14); c.closePath(); c.fillStyle = metal(c, -13, 13, '#a8b2c4'); c.fill(); c.strokeStyle = A.ink('#98a2b4'); c.lineWidth = LW; c.stroke();
      c.strokeStyle = 'rgba(40,48,64,0.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, -16); c.stroke();
    },
    'monedă': (c) => {
      const col = '#d9b24a';
      c.beginPath(); c.ellipse(0, 4, 21, 19, 0, 0, TAU); c.fillStyle = A.shade(col, -0.4); c.fill();
      c.beginPath(); c.ellipse(0, 0, 21, 19, 0, 0, TAU); const g = c.createRadialGradient(-8, -8, 2, 0, 0, 24); g.addColorStop(0, '#fbe9a4'); g.addColorStop(0.55, col); g.addColorStop(1, '#a37a22'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = LW; c.stroke();
      c.beginPath(); c.ellipse(0, 0, 16, 14.4, 0, 0, TAU); c.strokeStyle = 'rgba(120,84,16,0.6)'; c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = 'rgba(120,84,16,0.75)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, -5); c.lineTo(1, -8); c.lineTo(1, 8); c.moveTo(-4, 8); c.lineTo(6, 8); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 18.5, 16.6, 0, 3.5, 4.6); c.stroke();
    },
    'lingură de oțel': (c) => {
      c.rotate(-0.6);
      poly(c, [[-2.2, -2], [2.2, -2], [4.4, 26], [3, 30], [-3, 30], [-4.4, 26]]); c.fillStyle = metal(c, -4.4, 4.4, '#b4bece'); c.fill(); c.strokeStyle = A.ink('#b4bece'); c.lineWidth = LW; c.stroke();
      c.beginPath(); c.ellipse(0, -15, 11.5, 16, 0, 0, TAU); const g = c.createRadialGradient(-4, -21, 1, 0, -15, 18); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c2cbd8'); g.addColorStop(1, '#6f7a8c'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink('#b4bece'); c.stroke();
      c.beginPath(); c.ellipse(1, -14, 7.5, 11.5, 0, 0, TAU); c.fillStyle = 'rgba(70,84,104,0.22)'; c.fill();
    },
    'creion': (c) => {
      c.rotate(-0.55);
      rr(c, -22, -5, 40, 10, 1); const g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#fbe07a'); g.addColorStop(0.45, '#f0bf28'); g.addColorStop(1, '#b8860e'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink('#f0bf28'); c.lineWidth = LW; c.stroke();
      c.strokeStyle = 'rgba(150,104,8,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-22, -1.6); c.lineTo(18, -1.6); c.stroke();
      poly(c, [[18, -5], [30, 0], [18, 5]]); c.fillStyle = '#e9cba0'; c.fill(); c.strokeStyle = A.ink('#e9cba0'); c.lineWidth = LW; c.stroke();
      poly(c, [[26, -1.7], [30.5, 0], [26, 1.7]]); c.fillStyle = '#2a2c34'; c.fill();
      rr(c, -27, -5.3, 6, 10.6, 1); c.fillStyle = metal(c, -27, -21, '#aab4c4'); c.fill(); c.strokeStyle = A.ink('#aab4c4'); c.stroke();
      rr(c, -33, -5, 7, 10, 3); vol(c, '#ee8f9e', 0, -5, 0, 5);
    },
    'ursuleț': (c) => {
      const col = '#b17b48', pad = '#e7c79c', part = (x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, TAU); const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, 1, x, y, Math.max(rx, ry) * 1.15); g.addColorStop(0, A.shade(col, 0.28)); g.addColorStop(0.6, col); g.addColorStop(1, A.shade(col, -0.35)); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = LW; c.stroke(); };
      part(-12, -24, 6.5, 6.5); part(12, -24, 6.5, 6.5); c.fillStyle = pad; for (const x of [-12, 12]) { c.beginPath(); c.arc(x, -24, 3.2, 0, TAU); c.fill(); }
      part(-13, 18, 7.5, 9, 0.5); part(13, 18, 7.5, 9, -0.5); part(0, 8, 15, 16);
      part(-15, 3, 5.5, 9.5, 0.7); part(15, 3, 5.5, 9.5, -0.7);
      c.fillStyle = pad; c.beginPath(); c.ellipse(0, 10, 8.5, 9.5, 0, 0, TAU); c.fill(); for (const x of [-14.5, 14.5]) { c.beginPath(); c.ellipse(x, 21, 4, 5, 0, 0, TAU); c.fill(); }
      part(0, -13, 14.5, 13);
      c.fillStyle = pad; c.beginPath(); c.ellipse(0, -8.5, 6.8, 5.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#2a1c14'; c.beginPath(); c.ellipse(0, -10.6, 2.6, 1.9, 0, 0, TAU); c.fill(); for (const x of [-5.6, 5.6]) { c.beginPath(); c.arc(x, -16, 1.9, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.8)'; for (const x of [-6.2, 5]) { c.beginPath(); c.arc(x, -16.6, 0.6, 0, TAU); c.fill(); }
      c.strokeStyle = '#2a1c14'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -8.8); c.lineTo(0, -6.6); c.moveTo(-2.6, -5.6); c.quadraticCurveTo(0, -4.4, 2.6, -5.6); c.stroke();
    },
    'cheie': (c) => {
      c.rotate(0.6); const col = '#a2acbc';
      c.beginPath(); c.arc(0, -15, 11, 0, TAU); c.moveTo(4.5, -17); c.arc(0, -17, 4.5, 0, TAU, true);
      c.moveTo(-3, -5); c.lineTo(3, -5); c.lineTo(3, 26); c.lineTo(0, 29); c.lineTo(-3, 26); c.closePath();
      poly2(c, [[3, 8], [9, 8], [9, 12], [6, 12], [6, 15], [10, 15], [10, 21], [3, 21]]);
      c.fillStyle = metal(c, -11, 11, col); c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = LW; c.lineJoin = 'round'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -15, 8.6, 3.4, 4.6); c.stroke();
    },
    'șosetă': (c) => {
      const col = '#4f9ad8';
      const path = () => { c.beginPath(); c.moveTo(-10, -26); c.lineTo(8, -26); c.lineTo(9, 2); c.bezierCurveTo(16, 6, 27, 10, 27, 18); c.bezierCurveTo(27, 27, 14, 27, 4, 24); c.bezierCurveTo(-8, 21, -12, 14, -11, 2); c.closePath(); };
      path(); vol(c, col, -12, 0, 27, 0, { hi: 0.25, lo: 0.25 });
      c.save(); path(); c.clip(); c.fillStyle = '#f3f5f8'; c.fillRect(-14, -27, 28, 7); c.fillStyle = '#e8515c'; c.fillRect(-14, -17, 28, 4); c.fillRect(-14, -9, 28, 4);
      c.beginPath(); c.ellipse(-9, 12, 8, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(26, 20, 8, 9, 0, 0, TAU); c.fill(); c.restore();
      path(); c.strokeStyle = A.ink(col); c.lineWidth = LW; c.stroke();
    }
  };
  function poly2(c, pts) { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
  const ITEMS = [['📎', 'agrafă', true], ['🔩', 'șurub', true], ['🪙', 'monedă', false], ['🥄', 'lingură de oțel', true], ['✏️', 'creion', false], ['🧸', 'ursuleț', false], ['🔑', 'cheie', true], ['🧦', 'șosetă', false]];

  /* magnetul-potcoavă */
  function horseshoe(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(-67, 52); ctx.lineTo(-67, -10); ctx.arc(0, -10, 67, Math.PI, 0, false); ctx.lineTo(67, 52); ctx.lineTo(33, 52); ctx.lineTo(33, -10); ctx.arc(0, -10, 33, 0, Math.PI, true); ctx.lineTo(-33, 52); ctx.closePath(); };
    path(); const g = ctx.createLinearGradient(-67, -77, 67, 52); g.addColorStop(0, A.shade(RED, 0.3)); g.addColorStop(0.45, RED); g.addColorStop(1, A.shade(RED, -0.38)); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.fillStyle = metal(ctx, -67, -33, '#b9c2d0'); ctx.fillRect(-68, 30, 36, 24); ctx.fillStyle = metal(ctx, 33, 67, '#b9c2d0'); ctx.fillRect(32, 30, 36, 24);
    ctx.strokeStyle = 'rgba(60,20,26,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-68, 30); ctx.lineTo(-32, 30); ctx.moveTo(32, 30); ctx.lineTo(68, 30); ctx.stroke(); ctx.restore();
    path(); ctx.strokeStyle = A.ink(RED); ctx.lineWidth = LW * 1.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -10, 57, Math.PI * 1.12, Math.PI * 1.42); ctx.stroke();
    ctx.restore();
  }

  /* busola: carcasă de alamă, cadran, ac cu fațete */
  function compassBody(c, cr) {
    const R = cr + 16, brass = '#c9a24e';
    A.groundShadow(c, 6, R + 4, R * 0.95, 12, 0.35);
    c.beginPath(); c.arc(0, -R - 8, 13, 0, TAU); c.strokeStyle = A.ink(brass); c.lineWidth = 8; c.stroke(); c.strokeStyle = brass; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(0, 0, R, 0, TAU); const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#f6e3a0'); g.addColorStop(0.3, brass); g.addColorStop(0.62, '#8f6c26'); g.addColorStop(1, '#c9a24e'); c.fillStyle = g; c.fill(); c.strokeStyle = A.ink(brass); c.lineWidth = LW * 1.3; c.stroke();
    c.beginPath(); c.arc(0, 0, cr + 4, 0, TAU); c.fillStyle = '#6e531c'; c.fill();
    c.beginPath(); c.arc(0, 0, cr, 0, TAU); const d = c.createRadialGradient(-cr * 0.25, -cr * 0.3, cr * 0.1, 0, 0, cr); d.addColorStop(0, '#fffdf4'); d.addColorStop(0.75, '#f4eedc'); d.addColorStop(1, '#d9cfb4'); c.fillStyle = d; c.fill();
    c.strokeStyle = '#4a4436'; c.lineCap = 'butt';
    for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, big = i % 18 === 0, mid = i % 6 === 0, r0 = cr - (big ? 15 : mid ? 12 : 7); c.lineWidth = big ? 2.6 : mid ? 1.7 : 1; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * (cr - 3), Math.sin(a) * (cr - 3)); c.stroke(); }
    c.beginPath(); c.arc(0, 0, cr * 0.5, 0, TAU); c.strokeStyle = 'rgba(74,68,54,0.3)'; c.lineWidth = 1; c.stroke();
    [['N', -Math.PI / 2, '#d8323f'], ['E', 0, '#2f3340'], ['S', Math.PI / 2, '#2f3340'], ['V', Math.PI, '#2f3340']].forEach(([s, a, col]) => A.text(c, s, Math.cos(a) * (cr - 34), Math.sin(a) * (cr - 34) + 1, { size: 27, color: col, halo: false, weight: 900 }));
  }
  function needle(ctx, cr, ang) {
    ctx.save(); ctx.rotate(ang + Math.PI / 2); const L = cr * 0.56, w = 12;
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; poly(ctx, [[3, -L + 5], [w + 3, 5], [3, L + 5], [-w + 3, 5]]); ctx.fill();
    poly(ctx, [[0, -L], [0, 0], [-w, 0]]); ctx.fillStyle = '#ee5462'; ctx.fill(); poly(ctx, [[0, -L], [w, 0], [0, 0]]); ctx.fillStyle = '#a81f2c'; ctx.fill();
    poly(ctx, [[0, L], [-w, 0], [0, 0]]); ctx.fillStyle = '#f2f4f8'; ctx.fill(); poly(ctx, [[0, L], [0, 0], [w, 0]]); ctx.fillStyle = '#aab3c2'; ctx.fill();
    poly(ctx, [[0, -L], [w, 0], [0, L], [-w, 0]]); ctx.strokeStyle = '#4a2a30'; ctx.lineWidth = LW; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
    A.sphere(ctx, 0, 0, 8, '#c9a24e', { rim: false });
  }

  defineModule({
    id: 'magnets', title: 'Magneții', sub: 'Se atrag, se resping și arată Nordul',
    start: function (api) {
      const ctx = api.ctx; let mode = 'two', m2 = { x: 680, y: 300, vx: 0 }, flip = false, mag = { x: 500, y: 140 }, its = [], comp = 0, drag = null;
      const rm = api.row(''), bs = {};
      [['two', '🧲 Doi magneți'], ['pick', '📎 Ce atrage magnetul?'], ['earth', '🧭 Busola și Pământul']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const r2 = api.row('');
      api.button(r2, '🔄 Întoarce magnetul', () => { flip = !flip; });
      const MSG = { two: 'Fiecare magnet are doi poli: <b>Nord (N)</b> și <b>Sud (S)</b>. Polii <b>diferiți se atrag</b> (N cu S), iar polii <b>la fel se resping</b> (N cu N, S cu S). Trage magnetul din dreapta sau întoarce-l!', pick: 'Magnetul atrage doar lucrurile care conțin <b>fier</b> (sau oțel). Hârtia, lemnul, plasticul și majoritatea monedelor nu sunt atrase. Trage magnetul deasupra obiectelor!', earth: 'Și <b>Pământul e un magnet uriaș</b>! Acul busolei e un magnet mic care se întoarce mereu spre <b>Nord</b>. Așa se orientau marinarii pe mare, chiar și noaptea sau pe ceață.' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); r2.style.display = m === 'two' ? '' : 'none'; api.say(MSG[m]); if (m === 'pick') { its = ITEMS.map((q, i) => ({ q: q, x: 130 + i * 105, y: 500, hx: 130 + i * 105, stuck: false, sw: 0 })); mag = { x: 500, y: 140 }; } api.layout(); }
      let V = null;
      api.pointer({ down: (x, y) => { if (!V) return; const p = V.inv(x, y); drag = p; }, move: (x, y) => { if (!V || !drag) return; const p = V.inv(x, y); if (mode === 'two') { m2.x = clamp(p[0], 420, 920); m2.vx = 0; } else if (mode === 'pick') { mag.x = clamp(p[0], 80, 920); mag.y = clamp(p[1], 80, 480); } else comp = Math.atan2(p[1] - 300, p[0] - 500); }, up: () => { drag = null; } });
      setMode('two');

      let LS = 16;
      const lab = (s, x, y, o) => { ctx.save(); ctx.font = A.font(LS, 700); const w = ctx.measureText(s).width + LS * 1.1; ctx.restore(); A.label(ctx, s, clamp(x, 4 + w / 2, Math.max(4 + w / 2, 996 - w / 2)), y, Object.assign({ size: LS, bg: A.LABEL_BG }, o || {})); };
      const sheet = () => A.cached('magnets-sheet', 1040, 420, (c, w, h) => {
        rr(c, 6, 8, w - 12, h - 12, 8); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill();
        rr(c, 2, 2, w - 12, h - 12, 6); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#f6f4ec'); g.addColorStop(1, '#dedbd0'); c.fillStyle = g; c.fill(); c.strokeStyle = '#b9b5a6'; c.lineWidth = 1; c.stroke();
      });
      const wood = () => A.cached('magnets-table', 1200, 60, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, '#b98a58'); g.addColorStop(1, '#9a6e42'); c.fillStyle = g; c.fillRect(0, 0, w, 34);
        const f = c.createLinearGradient(0, 34, 0, h); f.addColorStop(0, '#6e4a2a'); f.addColorStop(1, '#4e3320'); c.fillStyle = f; c.fillRect(0, 34, w, h - 34);
        c.strokeStyle = 'rgba(90,56,26,0.4)'; c.lineWidth = 1; let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 26; i++) { const y = 3 + rnd() * 28, x = rnd() * w, l = 120 + rnd() * 260; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 2, x + l * 0.6, y + 2, x + l, y); c.stroke(); }
        c.fillStyle = 'rgba(255,236,200,0.35)'; c.fillRect(0, 0, w, 2);
      });

      /* ---------- doi magneți: pilitură de fier pe o foaie + liniile câmpului ---------- */
      function viewTwo(dt, t) {
        const m1x = 300, y = 300, d = m2.x - m1x - 180, attract = flip ? -1 : 1;     // m1: N stânga, S dreapta; m2 normal: N stânga → S-N se atrag
        if (!drag) { const f = attract * 9000 / Math.max(30, d) / Math.max(30, d) * 60; m2.vx += -f * dt * 10; m2.vx *= Math.exp(-3 * dt); m2.x = clamp(m2.x + m2.vx * dt, m1x + 180, 940); if (m2.x <= m1x + 180) m2.vx = 0; }
        ctx.drawImage(sheet(), 10, 92);
        /* polii: [x, y, sarcină] — Nord +1, Sud −1 */
        const s2 = flip ? -1 : 1, Q = [[m1x - 68, y, 1], [m1x + 68, y, -1], [m2.x - 68, y, s2], [m2.x + 68, y, -s2]];
        const field = (px, py) => { let fx = 0, fy = 0; for (const q of Q) { const dx = px - q[0], dy = py - q[1], r2 = dx * dx + dy * dy + 90, k = q[2] / (r2 * Math.sqrt(r2)); fx += dx * k; fy += dy * k; } return [fx, fy]; };
        const inBar = (px, py) => Math.abs(py - y) < 34 && (Math.abs(px - m1x) < 96 || Math.abs(px - m2.x) < 96);
        ctx.save(); ctx.beginPath(); ctx.rect(14, 96, 1024, 400); ctx.clip();
        /* liniile câmpului: pornesc din Nord și intră în Sud */
        ctx.strokeStyle = 'rgba(70,96,150,0.32)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
        for (const q of Q) {
          if (q[2] < 0) continue;
          for (let i = 0; i < 12; i++) {
            const a0 = (i + 0.5) / 12 * TAU; let px = q[0] + Math.cos(a0) * 16, py = q[1] + Math.sin(a0) * 16; ctx.beginPath(); ctx.moveTo(px, py);
            for (let n = 0; n < 150; n++) { const f = field(px, py), m = Math.hypot(f[0], f[1]) || 1; px += f[0] / m * 7; py += f[1] / m * 7; ctx.lineTo(px, py); if (px < 0 || px > 1050 || py < 80 || py > 510) break; let hit = false; for (const s of Q) if (s[2] < 0 && Math.hypot(px - s[0], py - s[1]) < 12) hit = true; if (hit) break; }
            ctx.stroke();
          }
        }
        /* pilitura de fier: fiecare firicel se așază de-a lungul câmpului */
        const B = [[], [], []];
        for (let gy = 0; gy < 17; gy++) for (let gx = 0; gx < 45; gx++) {
          const h = (gx * 73 + gy * 151) % 97, px = 28 + gx * 22.4 + (h % 13) - 6, py = 108 + gy * 22.6 + ((h * 7) % 13) - 6;
          if (inBar(px, py)) continue; const f = field(px, py), m = Math.hypot(f[0], f[1]); if (!m) continue;
          const st = clamp(m * 9000, 0, 1), l = 3.2 + st * 3; B[st > 0.55 ? 2 : st > 0.2 ? 1 : 0].push(px - f[0] / m * l, py - f[1] / m * l, px + f[0] / m * l, py + f[1] / m * l);
        }
        ctx.lineCap = 'round'; ['rgba(70,74,84,0.3)', 'rgba(60,64,74,0.6)', 'rgba(44,48,58,0.9)'].forEach((col, i) => { const b = B[i]; ctx.strokeStyle = col; ctx.lineWidth = 1.5 + i * 0.35; ctx.beginPath(); for (let k = 0; k < b.length; k += 4) { ctx.moveTo(b[k], b[k + 1]); ctx.lineTo(b[k + 2], b[k + 3]); } ctx.stroke(); });
        ctx.restore();
        for (const bx of [m1x, m2.x]) A.groundShadow(ctx, bx + 6, y + 30, 100, 9, 0.3);
        bar(ctx, m1x, y, 0, false); bar(ctx, m2.x, y, 0, flip);
        if (d < 200) { const s = attract > 0 ? 'Se atrag! (S lângă N)' : 'Se resping! (N lângă N)'; lab(s, (m1x + m2.x) / 2, y - 66 - LS, { color: attract > 0 ? '#b0ffcc' : '#ffb0b8' }); A.arrow(ctx, m2.x - 100, y + 62, m2.x - 100 - 50 * attract, y + 62, { color: attract > 0 ? '#1f9a58' : '#d8323f', width: 5 }); }
        lab('Trage magnetul din dreapta', 650, LS > 22 ? 520 + LS : 462, { color: 'rgba(255,255,255,0.85)', weight: 600 });
      }

      /* ---------- ce atrage magnetul ---------- */
      function viewPick(dt, t, k) {
        ctx.drawImage(wood(), -700, 528, 2400, 60);
        for (const it of its) {
          const dx = mag.x - it.x, dy = mag.y + 40 - it.y, d = Math.hypot(dx, dy);
          if (it.q[2] && (it.stuck || d < 170)) { it.stuck = true; it.x = lerp(it.x, mag.x + (it.hx - 500) * 0.06, dt * 8); it.y = lerp(it.y, mag.y + 55 + (its.indexOf(it) % 3) * 6, dt * 8); }
          else if (!it.q[2]) { it.y = lerp(it.y, 500, dt * 5); if (d < 170) it.x = it.hx + Math.sin(t * 9) * 1.2; }
          if (it.stuck && d > 300) it.stuck = false;
          it.sw = A.damp(it.sw, it.stuck ? 1 : 0, 6, dt);
          if (it.sw < 0.5) A.groundShadow(ctx, it.x, 530, 26, 4, 0.3 * (1 - it.sw * 2));
          ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.sw * Math.sin(t * 3 + it.hx) * 0.2); ctx.scale(1.55, 1.55); DRAW[it.q[1]](ctx); ctx.restore();
        }
        horseshoe(ctx, mag.x, mag.y);
        /* numele obiectelor, pe rânduri decalate ca să nu se suprapună */
        const ns = clamp(12 / k, 14, 31); ctx.save(); ctx.font = A.font(ns, 700); let mw = 0; for (const it of its) mw = Math.max(mw, ctx.measureText(it.q[1]).width); ctx.restore();
        const rows = Math.max(1, Math.ceil((mw + ns * 0.8) / 105));
        its.forEach((it, i) => { if (it.sw < 0.5) A.text(ctx, it.q[1], it.hx, 590 + ns * 0.4 + (i % rows) * ns * 1.25, { size: ns, color: it.q[2] ? '#dfe8ff' : '#dfe8ff' }); });
        const yes = its.filter((i) => i.stuck).map((i) => i.q[1]); lab(yes.length ? 'A prins: ' + yes.join(', ') : 'Trage magnetul peste obiecte', 500, LS > 22 ? -LS : 40);
      }

      /* marea noaptea: corabia se ține după steaua polară și după busolă */
      function nightSea(t) {
        const W = api.W, H = (document.getElementById('mod-panel').getBoundingClientRect().top || api.H), k = Math.min(1, W / 900) * 0.6 + 0.4, hz = H - Math.max(44, H * 0.1);
        const sx = ((t * 5 + W * 0.72) % (W + 320 * k)) - 160 * k, bob = Math.sin(t * 0.8) * 2.5;
        ctx.save(); ctx.fillStyle = '#12284c'; ctx.fillRect(0, hz, W, api.H - hz); ctx.beginPath(); ctx.rect(0, hz, W, H - hz); A.grainFill(ctx, 0, hz, 0, H, { dark: 0.5, light: 0.2 });
        ctx.save(); ctx.translate(sx, hz + 10 * k + bob); ctx.scale(k, k); ctx.rotate(Math.sin(t * 0.7) * 0.025);
        ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-26, -92); ctx.moveTo(16, 0); ctx.lineTo(16, -104); ctx.moveTo(54, -12); ctx.lineTo(84, -26); ctx.stroke();
        ctx.fillStyle = '#efe0ba'; for (const [x, y, w, h] of [[-26, -84, 40, 28], [-26, -50, 48, 32], [16, -96, 42, 32], [16, -58, 52, 38]]) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.quadraticCurveTo(x + w / 2 + 11, y + h * 0.5, x + w / 2, y + h); ctx.lineTo(x - w / 2, y + h); ctx.quadraticCurveTo(x - w / 2 + 11, y + h * 0.5, x - w / 2, y); ctx.fill(); }
        ctx.fillStyle = '#c8453a'; ctx.beginPath(); ctx.moveTo(16, -104); ctx.lineTo(-4 + Math.sin(t * 4) * 2, -99); ctx.lineTo(16, -94); ctx.fill();
        ctx.fillStyle = '#6e4430'; ctx.beginPath(); ctx.moveTo(-66, -20); ctx.lineTo(-44, -16); ctx.lineTo(-40, -7); ctx.lineTo(64, -12); ctx.quadraticCurveTo(54, 18, 32, 22); ctx.lineTo(-48, 22); ctx.quadraticCurveTo(-62, 6, -66, -20); ctx.fill();
        ctx.fillStyle = '#d9a04a'; ctx.fillRect(-52, 0, 106, 3); ctx.fillStyle = '#ffd98a'; for (const x of [-46, -22, 2, 26]) ctx.fillRect(x, 7, 6, 6);
        ctx.restore();
        ctx.fillStyle = '#1b3a66'; for (let r = 0; r < 2; r++) { const y0 = hz + (r ? 34 : 16) * k; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, y0 + Math.sin(x * 0.035 + t * (r ? 0.9 : -0.6) + r * 2) * 4); ctx.lineTo(W, H); ctx.fill(); ctx.fillStyle = '#16305a'; }
        ctx.restore();
      }
      /* ---------- Pământul și busola ---------- */
      function viewEarth(dt, t) {
        const ex = 330, ey = 300, R = 150;
        /* liniile câmpului Pământului (dipol): ies pe la un pol și intră pe la celălalt */
        ctx.save(); ctx.translate(ex, ey); ctx.strokeStyle = 'rgba(150,186,255,0.4)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        for (const Lr of [1.2, 1.48, 1.78]) for (const s of [-1, 1]) {
          ctx.beginPath(); for (let i = 0; i <= 60; i++) { const th = i / 60 * Math.PI, r = Lr * R * Math.sin(th) * Math.sin(th), px = s * r * Math.sin(th), py = -r * Math.cos(th); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
          for (const ph of [0, 0.5]) { const u = ((t * 0.1 + Lr * 1.7 + ph) % 1), th = (0.15 + u * 0.7) * Math.PI, r = Lr * R * Math.sin(th) * Math.sin(th), px = s * r * Math.sin(th), py = -r * Math.cos(th);
          if (r > R * 1.04) { const al = Math.sin(u * Math.PI); ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(Math.pow(Math.sin(th), 3) - 2 * Math.sin(th) * Math.cos(th) * Math.cos(th), s * 3 * Math.sin(th) * Math.sin(th) * Math.cos(th))); ctx.fillStyle = 'rgba(170,204,255,' + (0.85 * al).toFixed(3) + ')'; poly(ctx, [[8, 0], [-5, -6], [-5, 6]]); ctx.fill(); ctx.restore(); } }
        }
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, s * R * 0.9); ctx.lineTo(0, s * R * 1.42); ctx.stroke(); }
        ctx.restore();
        window.EarthGlobe(ctx, ex, ey, R, t * 15, [-0.6, -0.4], 0, { pole: true });
        ctx.save(); ctx.translate(ex, ey); ctx.globalAlpha = 0.88; bar(ctx, 0, 0, -Math.PI / 2, true, 150, 0); ctx.restore();
        lab('Nordul', ex, ey - R * 1.42 - LS * 1.1, { color: '#ffe08a' });
        lab('Sudul', ex, ey + R * 1.42 + LS * 1.1, { color: '#cfe0ff' });
        /* busola */
        const cx = 750, cy = 300, cr = 130;
        if (!drag) comp = A.damp(comp, -Math.PI / 2 + Math.sin(t * 2) * 0.03, 3, dt);
        const img = A.cached('magnets-compass', 720, 760, (c) => { c.scale(2, 2); c.translate(180, 200); compassBody(c, cr); });
        ctx.drawImage(img, cx - 180, cy - 200, 360, 380);
        ctx.save(); ctx.translate(cx, cy); needle(ctx, cr, comp);
        /* reflexia sticlei */
        ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.clip(); const gl = ctx.createLinearGradient(-cr, -cr, cr * 0.4, cr * 0.6); gl.addColorStop(0, 'rgba(255,255,255,0.3)'); gl.addColorStop(0.4, 'rgba(255,255,255,0.05)'); gl.addColorStop(0.42, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(-cr, -cr, cr * 2, cr * 2);
        ctx.restore();
        lab('Învârte acul: se întoarce singur spre Nord', cx, LS > 22 ? ey + R * 1.42 + LS * 3.2 : cy + cr + 34 + LS * 1.3, { color: 'rgba(255,255,255,0.9)', weight: 600 });
      }

      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, mode === 'earth' ? 'space' : 'lab');
          if (mode === 'earth') nightSea(t);
          V = window.Fit(api, 1000, 600); LS = clamp(12.5 / V.k, 15, 32);
          ctx.save(); V.apply(ctx);
          if (mode === 'two') viewTwo(dt, t); else if (mode === 'pick') viewPick(dt, t, V.k); else viewEarth(dt, t);
          ctx.restore();
        }
      };
    }
  });
})();
