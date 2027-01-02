/* Modul: Elicopterul */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, sh = A.shade;
  const RED = '#f08a2c', mod = (a, n) => ((a % n) + n) % n;
  const vgrad = (ctx, y0, y1, col, hi, lo) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, sh(col, hi === undefined ? 0.3 : hi)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, lo === undefined ? -0.38 : lo)); return g; };
  const outline = (ctx, col, w) => { ctx.strokeStyle = A.ink(col); ctx.lineWidth = w || 1.8; ctx.lineJoin = 'round'; ctx.stroke(); };
  const BODY = [[-118, 2], [-110, -34], [-84, -60], [-44, -70], [10, -68], [52, -56], [76, -34], [78, -8], [58, 22], [10, 38], [-52, 39], [-100, 26]], Fig = window.Fig;
  const glassPath = (ctx) => { ctx.beginPath(); ctx.moveTo(-112, 6); ctx.bezierCurveTo(-112, -46, -70, -66, -24, -63); ctx.lineTo(-24, 4); ctx.quadraticCurveTo(-70, 14, -112, 6); ctx.closePath(); };

  /* corpul elicopterului, din lateral (botul în stânga); se desenează în jurul butucului (0,-92) */
  const H3 = () => A.obImg && A.obImg('heli_c') && A.obImg('heli_s');
  function fuselage(ctx, t, ph, tail, pow) {
    if (H3()) {
      const q = H3() && A.obImg('heli_c'), K = 42, k = K / 100.38, X = (px) => (px / 3 - 236) * k, Y = (py) => (py / 3 - 325.99) * k + 42, tx = 318, ty = Y(150);
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q, X(0), Y(0), 1050 * k, 329 * k);
      /* oamenii se văd prin geamurile ușilor */
      const win = (x0, y0, x1, y1, fn) => { ctx.save(); A.roundRectPath(ctx, X(x0), Y(y0), X(x1) - X(x0), Y(y1) - Y(y0), 5); ctx.clip(); ctx.fillStyle = '#5b6a74'; ctx.fillRect(X(x0), Y(y0), 60, 60); fn((X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2); const g = ctx.createLinearGradient(X(x0), Y(y0), X(x1), Y(y1)); g.addColorStop(0, 'rgba(200,228,240,0.34)'); g.addColorStop(0.45, 'rgba(20,40,52,0.16)'); g.addColorStop(1, 'rgba(10,24,34,0.4)'); ctx.fillStyle = g; ctx.fillRect(X(x0), Y(y0), 60, 60); ctx.restore(); };
      win(521, 356, 766, 595, (x, y) => { ctx.fillStyle = '#26415c'; ctx.beginPath(); ctx.ellipse(x + 2, y + 21, 15, 14, 0, 0, TAU); ctx.fill(); window.People.head(ctx, x - 1, y - 1, 9.2, t, { age: 'adult', turn: 0.9, flip: true, hairStyle: 'short', hair: '#3a2a20', mouth: 'smile', seed: 4 }); ctx.strokeStyle = '#22262e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 1, y - 2, 9.6, Math.PI * 1.05, Math.PI * 1.8); ctx.stroke(); ctx.fillStyle = '#22262e'; ctx.beginPath(); ctx.ellipse(x + 4, y, 3, 4, 0, 0, TAU); ctx.fill(); });
      win(803, 376, 1032, 595, (x, y) => { ctx.fillStyle = '#b8506e'; ctx.beginPath(); ctx.ellipse(x, y + 22, 13, 13, 0, 0, TAU); ctx.fill(); window.People.head(ctx, x - 1, y + 2, 8.2, t, { age: 'child', hair: '#a8562a', look: [-0.5, 0.4], seed: 9, mouth: 'smile', turn: 0.3, flip: true }); });
      const sp = tail ? clamp(pow * 2, 0, 1) : 0; if (sp > 0) { const g = ctx.createRadialGradient(tx, ty, 4, tx, ty, 34); g.addColorStop(0, 'rgba(50,55,66,0.06)'); g.addColorStop(0.9, 'rgba(50,55,66,' + 0.26 * sp + ')'); g.addColorStop(1, 'rgba(50,55,66,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tx, ty, 34, 0, TAU); ctx.fill(); }
      for (let g = tail ? 3 : 0; g >= 0; g--) for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(tx, ty); ctx.rotate(tail ? ph * 1.6 + i * Math.PI - g * 0.22 * sp : 0.5 + i * Math.PI); ctx.globalAlpha *= g ? 0.14 * sp : lerp(0.97, 0.5, sp); const b = ctx.createLinearGradient(0, -3.6, 0, 3.6); b.addColorStop(0, '#5a606b'); b.addColorStop(0.5, '#2f343f'); b.addColorStop(1, '#1b1e25'); ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(2, -2.2); ctx.lineTo(32, -3.6); ctx.lineTo(33, 3.2); ctx.lineTo(2, 2.2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c9a13a'; ctx.fillRect(28, -3.3, 2.4, 6.4); ctx.restore(); }
      A.sphere(ctx, tx, ty, 4.4, '#8a93a2', { rim: false }); return;
    }
    /* coada: grindă conică dungată, derivă rotunjită, stabilizator */
    const boom = () => { ctx.beginPath(); ctx.moveTo(46, -36); ctx.lineTo(236, -19); ctx.quadraticCurveTo(244, -12, 238, -4); ctx.lineTo(56, 14); ctx.closePath(); };
    boom(); ctx.fillStyle = RED; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff3d6'; for (const x of [120, 158]) { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x + 18, -40); ctx.lineTo(x + 10, 20); ctx.lineTo(x - 8, 20); ctx.fill(); } boom(); A.grainFill(ctx, 120, -30, 126, 12, { dark: 0.36, light: 0.3 }); ctx.restore(); boom(); Fig.line(ctx, 2);
    A.cut(ctx, (c) => { c.moveTo(208, -18); c.quadraticCurveTo(222, -44, 230, -64); c.quadraticCurveTo(240, -76, 254, -66); c.quadraticCurveTo(254, -30, 242, -3); c.closePath(); }, '#2f8f98', { box: [210, -70, 250, 0], line: Fig.INK, lw: 2 });
    Fig.box(ctx, 178, -15, 42, 8, 4, '#2f8f98', 1.6);
    /* elicea din coadă: pale + estompare când se învârte */
    const tx = 242, ty = -32;
    if (tail) {
      const sp = clamp(pow * 2, 0, 1);
      ctx.fillStyle = 'rgba(50,55,66,' + 0.16 * sp + ')'; ctx.beginPath(); ctx.arc(tx, ty, 28, 0, TAU); ctx.fill();
      for (let g = 3; g >= 0; g--) for (let i = 0; i < 2; i++) { const a = ph * 1.6 + i * Math.PI - g * 0.22 * sp; ctx.save(); ctx.translate(tx, ty); ctx.rotate(a); ctx.globalAlpha *= g ? 0.14 * sp : lerp(0.95, 0.5, sp); ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(27, -3.4); ctx.quadraticCurveTo(29.5, 0, 27, 3.4); ctx.lineTo(2, 2); ctx.closePath(); ctx.fillStyle = '#2f343f'; ctx.fill(); ctx.restore(); }
    } else { for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.5 + i * Math.PI); ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(27, -3.4); ctx.quadraticCurveTo(29.5, 0, 27, 3.4); ctx.lineTo(2, 2); ctx.closePath(); ctx.fillStyle = '#2f343f'; ctx.fill(); ctx.restore(); } }
    A.sphere(ctx, tx, ty, 5, '#8a93a2', { rim: false });
    /* patinele */
    ctx.strokeStyle = '#3d4350'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 26); ctx.lineTo(-82, 51); ctx.moveTo(26, 24); ctx.lineTo(38, 51); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-71.5, 27); ctx.lineTo(-83.5, 50); ctx.moveTo(24.5, 25); ctx.lineTo(36.5, 50); ctx.stroke();
    A.tube(ctx, [[-132, 41], [-122, 50], [-96, 53], [80, 53]], 5.5, '#565e6c');
    /* motorul (capota de sus) și catargul rotorului */
    A.roundRectPath(ctx, -34, -82, 84, 22, 9); ctx.fillStyle = vgrad(ctx, -82, -60, '#9aa3b0', 0.35, -0.35); ctx.fill(); outline(ctx, '#9aa3b0', 1.5);
    ctx.fillStyle = '#2a2e38'; ctx.beginPath(); ctx.ellipse(46, -72, 4, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(40,46,58,0.6)'; ctx.lineWidth = 1.2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(14 + i * 6, -77); ctx.lineTo(14 + i * 6, -66); ctx.stroke(); }
    /* fuzelajul: balon portocaliu cu burtă crem */
    const bd = () => { ctx.beginPath(); A.smoothPath(ctx, BODY, true); };
    bd(); ctx.fillStyle = RED; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(-130, 10); ctx.quadraticCurveTo(-20, 26, 90, -8); ctx.lineTo(90, 50); ctx.lineTo(-130, 50); ctx.fill(); ctx.strokeStyle = '#2f8f98'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-130, 9); ctx.quadraticCurveTo(-20, 25, 90, -9); ctx.stroke();
    bd(); A.grainFill(ctx, -40, -66, 20, 44, { dark: 0.36, light: 0.32 }); ctx.restore(); bd(); Fig.line(ctx, 2.4);
    /* ușa și pasagerul */
    A.roundRectPath(ctx, -17, -58, 54, 82, 11); Fig.line(ctx, 1.6, A.shade(RED, -0.4));
    Fig.pane(ctx, (q) => A.roundRectPath(q, -10, -52, 40, 36, 10), t, { x: 10, y: -32, r: 13, shirt: '#e07a9a', o: { age: 'child', hair: '#a8562a', look: [-0.5, 0.4], seed: 9 } }, { glint: [20, -54, 5, 38] });
    Fig.box(ctx, -11, -9, 11, 4.5, 2, '#fff3d6', 1.2);
    /* cabina de sticlă, cu pilotul */
    ctx.save(); glassPath(ctx); ctx.clip();
    ctx.fillStyle = '#4a5666'; ctx.fillRect(-110, -66, 90, 74);
    ctx.fillStyle = '#39424f'; A.roundRectPath(ctx, -50, -40, 16, 44, 5); ctx.fill();                       // spătarul scaunului
    ctx.fillStyle = '#2c3440'; ctx.beginPath(); ctx.moveTo(-108, -8); ctx.quadraticCurveTo(-92, -22, -80, -8); ctx.lineTo(-80, 6); ctx.lineTo(-108, 6); ctx.fill();   // bordul
    ctx.fillStyle = '#2f5d8a'; ctx.beginPath(); ctx.ellipse(-58, -6, 13, 17, 0, 0, TAU); ctx.fill();          // umerii pilotului
    ctx.strokeStyle = '#2f5d8a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-62, -12); ctx.lineTo(-74, -2); ctx.lineTo(-82, -6); ctx.stroke();
    ctx.restore();
    ctx.save(); glassPath(ctx); ctx.clip();
    window.People.head(ctx, -60, -34, 12, t, { age: 'adult', turn: 0.9, flip: true, hairStyle: 'short', hair: '#3a2a20', mouth: 'smile', seed: 4 });
    ctx.strokeStyle = '#22262e'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-60, -35, 12.5, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke(); ctx.fillStyle = '#22262e'; ctx.beginPath(); ctx.ellipse(-53, -32, 4, 5.4, 0, 0, TAU); ctx.fill();   // căștile
    ctx.strokeStyle = '#22262e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-55, -28); ctx.quadraticCurveTo(-62, -22, -68, -26); ctx.stroke();
    const gg = ctx.createLinearGradient(-107, -62, -26, 0); gg.addColorStop(0, 'rgba(214,240,252,0.62)'); gg.addColorStop(0.5, 'rgba(160,210,236,0.3)'); gg.addColorStop(1, 'rgba(110,170,206,0.42)'); ctx.fillStyle = gg; ctx.fillRect(-110, -66, 90, 74);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(-98, -30); ctx.quadraticCurveTo(-86, -52, -62, -57); ctx.quadraticCurveTo(-84, -46, -92, -28); ctx.closePath(); ctx.fill();
    ctx.restore();
    glassPath(ctx); ctx.strokeStyle = '#4a5562'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = '#4a5562'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-78, -57); ctx.quadraticCurveTo(-86, -30, -84, 2); ctx.stroke();
  }
  /* rotorul mare, din lateral: butuc, pale, estompare care crește cu turația */
  function mainRotor(ctx, ph, pow) {
    const R = 220, y0 = -96, sp = clamp(pow * 1.6, 0, 1);
    A.cylinder(ctx, -5, -98, 10, 20, '#6a7382', true);
    const dg = ctx.createLinearGradient(-R, 0, R, 0); dg.addColorStop(0, 'rgba(60,66,80,0)'); dg.addColorStop(0.12, 'rgba(60,66,80,' + 0.2 * sp + ')'); dg.addColorStop(0.5, 'rgba(60,66,80,' + 0.1 * sp + ')'); dg.addColorStop(0.88, 'rgba(60,66,80,' + 0.2 * sp + ')'); dg.addColorStop(1, 'rgba(60,66,80,0)');
    ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(0, y0, R, 13, 0, 0, TAU); ctx.fill();
    const blade = (a, al) => {
      const c = Math.cos(a), s = Math.sin(a), x = c * R, y = y0 + s * 11, w = 2.2 + 2.6 * Math.abs(s) + 1.2;
      ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(c * 10, y0 + s * 0.5 - w * 0.5); ctx.lineTo(x, y - w * 0.4); ctx.lineTo(x, y + w * 0.4); ctx.lineTo(c * 10, y0 + s * 0.5 + w * 0.5); ctx.closePath();
      ctx.fillStyle = s > 0 ? '#2b303a' : '#474e5c'; ctx.fill();
      if (al > 0.5) { ctx.strokeStyle = '#f2c84a'; ctx.lineWidth = w * 0.8; ctx.beginPath(); ctx.moveTo(x - c * 12, y - s * 0.6); ctx.lineTo(x, y); ctx.stroke(); }
    };
    ctx.save();
    for (let i = 0; i < 4; i++) { const a = ph + i * TAU / 4; for (let g = 3; g >= 1; g--) blade(a - g * 0.16 * sp, 0.13 * sp); blade(a, lerp(0.96, 0.34, sp)); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, y0, 15, 6, 0, 0, TAU); ctx.fillStyle = vgrad(ctx, y0 - 6, y0 + 6, '#8a93a2', 0.4, -0.4); ctx.fill(); outline(ctx, '#8a93a2', 1.4);
    ctx.beginPath(); ctx.ellipse(0, y0 - 5, 7, 4, 0, Math.PI, 0); ctx.fillStyle = '#aab4c4'; ctx.fill();
  }
  /* elicopterul văzut de sus (botul în stânga), pentru caseta mică */
  function topView(ctx, tail) {
    if (H3()) { const k = 13 / 53.537; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(A.obImg('heli_s'), -126 * k, -78.18 * k, 560 * k, 156 * k); if (tail) A.arrow(ctx, 95, -10, 95, -36, { color: '#4ade80', width: 3 }); return; }
    ctx.strokeStyle = '#565e6c'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-36, -22); ctx.lineTo(18, -22); ctx.moveTo(-36, 22); ctx.lineTo(18, 22); ctx.moveTo(-22, -22); ctx.lineTo(-22, 22); ctx.moveTo(8, -22); ctx.lineTo(8, 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(78, -2.6); ctx.lineTo(78, 2.6); ctx.lineTo(10, 6); ctx.closePath(); const bg = ctx.createLinearGradient(0, -6, 0, 6); bg.addColorStop(0, sh(RED, 0.25)); bg.addColorStop(1, sh(RED, -0.35)); ctx.fillStyle = bg; ctx.fill(); outline(ctx, RED, 1.2);
    A.roundRectPath(ctx, 58, -13, 9, 26, 3); ctx.fillStyle = sh(RED, -0.1); ctx.fill(); outline(ctx, RED, 1.2);
    ctx.strokeStyle = '#2f343f'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(68, -7); ctx.lineTo(86, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, 0); ctx.bezierCurveTo(-44, -20, -22, -21, -4, -19); ctx.bezierCurveTo(14, -17, 24, -9, 24, 0); ctx.bezierCurveTo(24, 9, 14, 17, -4, 19); ctx.bezierCurveTo(-22, 21, -44, 20, -44, 0); ctx.closePath();
    const fg = ctx.createLinearGradient(0, -20, 0, 20); fg.addColorStop(0, sh(RED, 0.32)); fg.addColorStop(0.5, RED); fg.addColorStop(1, sh(RED, -0.4)); ctx.fillStyle = fg; ctx.fill(); outline(ctx, RED, 1.4);
    ctx.beginPath(); ctx.moveTo(-41, 0); ctx.bezierCurveTo(-41, -16, -26, -17, -15, -16); ctx.lineTo(-15, 16); ctx.bezierCurveTo(-26, 17, -41, 16, -41, 0); ctx.closePath(); const gl = ctx.createLinearGradient(-41, -16, -15, 16); gl.addColorStop(0, '#d6eefb'); gl.addColorStop(1, '#6fa2c6'); ctx.fillStyle = gl; ctx.fill(); ctx.strokeStyle = '#4a5562'; ctx.lineWidth = 1.4; ctx.stroke();
    if (tail) A.arrow(ctx, 77, -10, 77, -36, { color: '#4ade80', width: 3 });
  }

  defineModule({
    id: 'helicopter', title: 'Elicopterul', sub: 'Cum stă pe loc în aer și de ce are o elice mică în coadă',
    start: function (api) {
      const ctx = api.ctx; let pow = 0.5, alt = 0.35, vy = 0, tilt = 0, tiltT = 0, tail = true, yaw = 0, yawV = 0, scroll = 0, ph = 0, vx = 0;
      const r = api.row('');
      const ps = api.slider(r, { label: 'Puterea rotorului', min: 0, max: 1, step: 0.01, value: pow, fmt: (v) => v < 0.05 ? 'oprit' : v < 0.47 ? 'coboară ⬇️' : v > 0.53 ? 'urcă ⬆️' : 'stă pe loc ⏸️', onInput: (v) => { pow = v; } });
      const r2 = api.row('');
      const bf = api.button(r2, '⬅️ Zboară înainte', () => { tiltT = tiltT ? 0 : 1; bf.classList.toggle('on', !!tiltT); api.say(tiltT ? 'Ca să meargă înainte, elicopterul <b>își apleacă rotorul</b> în față. Aerul e împins în jos și puțin în spate, așa că elicopterul merge înainte.' : MSG); });
      const bt = api.button(r2, '🔧 Oprește elicea din coadă', () => { tail = !tail; bt.classList.toggle('on', !tail); bt.innerHTML = tail ? '🔧 Oprește elicea din coadă' : '🔧 Pornește elicea din coadă'; api.say(tail ? 'Elicea din coadă împinge coada în lateral și <b>oprește corpul să se învârtă</b>. Uite, acum stă drept.' : '<b>Vai!</b> Rotorul mare se învârte într-o parte, iar corpul elicopterului începe să se învârtă <b>în partea cealaltă</b> (acțiune și reacțiune). De aceea e nevoie de elicea mică din coadă!'); });
      api.button(r2, '⏸️ Stai pe loc', () => { pow = 0.5; ps.set(0.5); tiltT = 0; bf.classList.remove('on'); });
      const MSG = 'Elicea mare de deasupra (<b>rotorul</b>) are pale care sunt ca niște <b>aripi care se învârt</b>. Ele împing aerul în jos, iar aerul împinge elicopterul în sus. Dacă împingerea e cât greutatea, elicopterul <b>stă pe loc în aer</b>, lucru pe care un avion nu-l poate face!';
      api.say(MSG);
      const gy = 540;
      /* peisajul: dealuri pe trei planuri, pădure îndepărtată, pajiște cu textură — toate alunecă cu viteze diferite */
      function landscape(t, x0, x1) {
        A.land(ctx, x0, x1, gy - 8, 1.25, scroll, { kind: 'wild' });
        for (let i = 0; i < 4; i++) A.cloud(ctx, mod(i * 430 - scroll * 0.1 + t * 4, x1 - x0 + 400) + x0 - 200, 60 + (i % 2) * 64 + (i % 3) * 18, 34 + (i % 3) * 8, 0.9);
        A.field(ctx, x0, x1, gy - 14, gy + 1200, 1.1, scroll);
      }
      function helipad(hx) {
        ctx.save(); ctx.translate(hx, gy + 4); ctx.scale(1, 0.16);
        ctx.beginPath(); ctx.arc(0, 0, 96, 0, TAU); const g = ctx.createLinearGradient(-96, 0, 96, 0); g.addColorStop(0, '#b9bec6'); g.addColorStop(1, '#8e949e'); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = '#f4d24a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-38, -58, 15, 116); ctx.fillRect(23, -58, 15, 116); ctx.fillRect(-24, -20, 48, 40);
        ctx.restore();
        ctx.fillStyle = '#7a8088'; ctx.beginPath(); ctx.ellipse(hx, gy + 6, 96, 15.4, 0, 0, Math.PI); ctx.ellipse(hx, gy + 4, 96, 15.4, 0, Math.PI, 0, true); ctx.fill();
      }
      /* aerul împins în jos: fire subțiri care coboară și se răsfiră spre sol */
      function downwash(t, cx, cy) {
        if (pow <= 0.05) return;
        ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const u = ((t * (0.5 + pow * 0.7) + i * 0.618) % 1), side = (i / 11 - 0.5) * 2, x = cx + side * 170 + tilt * 140 * u, y = cy - 60 + u * Math.min(250, gy - cy + 40), spread = side * 30 * u * u, len = 18 + 16 * pow;
          ctx.strokeStyle = 'rgba(255,255,255,' + 0.42 * Math.sin(u * Math.PI) * clamp(pow * 1.4, 0, 1) + ')';
          ctx.beginPath(); ctx.moveTo(x + spread, y); ctx.quadraticCurveTo(x + spread + tilt * 14 + side * 3, y + len * 0.5, x + spread + tilt * 30 + side * 8 * u, y + len); ctx.stroke();
        }
        ctx.restore();
      }
      return {
        frame: function (dt, t) {
          const lift = pow * 2, acc = (lift - 1) * 6; vy += acc * dt; vy *= Math.exp(-1.6 * dt); alt = clamp(alt + vy * dt, 0, 1); if (alt <= 0 && vy < 0) vy = 0; if (alt >= 1 && vy > 0) vy = 0;
          tilt = A.damp(tilt, tiltT * 0.22, 3, dt); vx = A.damp(vx, alt > 0.05 ? tilt * 3 : 0, 2, dt); scroll -= vx * dt * 300;   // botul e în stânga: înainte = peisajul fuge spre dreapta
          if (!tail && pow > 0.1) yawV += dt * pow * 1.6; yawV *= Math.exp(-(tail ? 3 : 0.3) * dt); yaw += yawV * dt; if (tail) yaw = A.damp(yaw, Math.round(yaw / TAU) * TAU, 2, dt);
          ph += dt * pow * 40;
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600), fsz = (px) => Math.max(px, 12 / v.k), F = fsz(15), LB = A.LABEL_BG; ctx.save(); v.apply(ctx);
          const x0 = -v.ox / v.k - 20, x1 = (api.W - v.ox) / v.k + 20;
          landscape(t, x0, x1);
          const hx = ((500 - scroll) % 3000 + 3000) % 3000 - 1000; helipad(hx);
          /* copacii din față */
          const span = Math.ceil((x1 - x0 + 400) / 170) * 170;
          for (let i = 0; i < span / 170; i++) { const x = mod(i * 170 - scroll, span) + x0 - 200; if (Math.abs(x - hx) < 150) continue; window.Creatures.draw(i % 4 === 2 ? 'conifer' : 'tree', ctx, x, gy + 2, 70 + (i % 3) * 20, t, { seed: i }); }
          const narrow = v.k < 0.6, cx = narrow ? 370 : 480, cy = lerp(gy - 62, 170, alt);
          downwash(t, cx, cy);
          /* praful ridicat aproape de sol */
          if (alt < 0.15 && pow > 0.3) for (let i = 0; i < 10; i++) { const u = ((t * 0.9 + i / 10) % 1), px = cx + (i % 2 ? 1 : -1) * (70 + u * 210), py = gy - 2 - Math.sin(u * 3) * 12, pr = 10 + u * 16; const g = ctx.createRadialGradient(px, py, 0, px, py, pr); g.addColorStop(0, 'rgba(214,202,166,' + 0.4 * (1 - u) * (1 - alt / 0.15) + ')'); g.addColorStop(1, 'rgba(214,202,166,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, TAU); ctx.fill(); }
          A.groundShadow(ctx, cx, gy + 5, 140 * (1 - alt * 0.5), 13, 0.34 * (1 - alt * 0.6));
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(-tilt);
          const sx = Math.cos(yaw);                                   // corpul se rotește (văzut din lateral: se îngustează)
          ctx.save(); ctx.scale(Math.abs(sx) < 0.15 ? 0.15 * Math.sign(sx || 1) : sx, 1);
          fuselage(ctx, t, ph, tail, pow);
          ctx.restore();
          mainRotor(ctx, ph, pow);
          ctx.restore();
          /* săgețile de forțe */
          const lf = pow * 120, w0 = 60;
          A.arrow(ctx, cx - 150, cy - 40, cx - 150 - tilt * 80, cy - 40 - lf, { color: '#2fbf71', width: 6 }); A.label(ctx, 'împingerea rotorului', cx - 150, cy - 46 - lf - F * 1.5, { size: F, bg: LB, color: '#9dffc8' });
          A.arrow(ctx, cx + 150, cy + 20, cx + 150, cy + 20 + w0, { color: '#ff5a6a', width: 6 }); A.label(ctx, 'greutatea', cx + 150, cy + 30 + w0 + F * 1.3, { size: F, bg: LB, color: '#ffc2c8' });
          /* vedere de sus: rotația rotorului și a corpului */
          const pw = Math.max(220, F * 10.2), phh = pw * 0.98, s = Math.min(1.25, pw / 220), ir = 80;
          const ix = narrow ? 990 - pw / 2 : 860, iy = narrow ? gy - 26 - phh / 2 : 470 - (phh - 225) / 2;
          A.panel(ctx, ix - pw / 2, iy - phh / 2, pw, phh, { r: 14, bg: 'rgba(10,15,35,0.82)' });
          A.text(ctx, 'văzut de sus', ix, iy - phh / 2 + F * 1.05, { size: F * 0.95, halo: false });
          ctx.save(); ctx.translate(ix, iy + 4); ctx.scale(s, s);
          ctx.save(); ctx.rotate(-yaw * (tail ? 0 : 1)); topView(ctx, tail); ctx.restore();
          const dsp = clamp(pow * 1.6, 0, 1);
          ctx.fillStyle = 'rgba(190,200,220,' + 0.1 * dsp + ')'; ctx.beginPath(); ctx.arc(0, 0, ir, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(210,220,240,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(0, 0, ir, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 4; i++) { const a = ph * 0.3 + i * TAU / 4; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(5, -2.6); ctx.lineTo(ir, -3.6); ctx.lineTo(ir, 3.6); ctx.lineTo(5, 2.6); ctx.closePath(); ctx.fillStyle = 'rgba(205,212,226,0.82)'; ctx.fill(); ctx.strokeStyle = 'rgba(40,46,58,0.7)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
          A.sphere(ctx, 0, 0, 6, '#8a93a2', { rim: false });
          A.arrow(ctx, ir * 0.72, -ir * 0.86, ir * 1.02, -ir * 0.42, { color: '#ffe36a', width: 3, bend: -0.22 });
          if (!tail && pow > 0.1) A.arrow(ctx, -ir * 0.72, ir * 0.86, -ir * 1.02, ir * 0.36, { color: '#ff8a94', width: 3, bend: -0.22, dash: [5, 5] });
          ctx.restore();
          A.text(ctx, tail ? 'corpul stă drept' : 'corpul se învârte!', ix, iy + phh / 2 - F * 0.95, { size: F * 0.95, color: tail ? '#7dffb0' : '#ffb0b8', halo: false });
          A.label(ctx, 'Înălțime: ' + Math.round(alt * 500) + ' m', narrow ? 10 : 140, narrow ? gy + 34 + F : 90, { size: fsz(16), bg: LB, align: narrow ? 'left' : 'center' });
          ctx.restore();
        }
      };
    }
  });
})();
