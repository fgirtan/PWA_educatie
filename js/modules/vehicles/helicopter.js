/* Modul: Elicopterul */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, sh = A.shade;
  const RED = '#e2402f', mod = (a, n) => ((a % n) + n) % n;
  const vgrad = (ctx, y0, y1, col, hi, lo) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, sh(col, hi === undefined ? 0.3 : hi)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, lo === undefined ? -0.38 : lo)); return g; };
  const outline = (ctx, col, w) => { ctx.strokeStyle = A.ink(col); ctx.lineWidth = w || 1.8; ctx.lineJoin = 'round'; ctx.stroke(); };
  const BODY = [[-112, 4], [-106, -28], [-84, -54], [-44, -68], [8, -67], [48, -56], [70, -36], [74, -10], [56, 18], [10, 32], [-50, 33], [-96, 24]];
  const glassPath = (ctx) => { ctx.beginPath(); ctx.moveTo(-107, -1); ctx.bezierCurveTo(-104, -47, -66, -63, -26, -61); ctx.lineTo(-26, -3); ctx.quadraticCurveTo(-70, 5, -107, -1); ctx.closePath(); };

  /* corpul elicopterului, din lateral (botul în stânga); se desenează în jurul butucului (0,-92) */
  function fuselage(ctx, t, ph, tail, pow) {
    /* coada: grindă conică, derivă, stabilizator */
    ctx.beginPath(); ctx.moveTo(46, -32); ctx.lineTo(236, -19); ctx.quadraticCurveTo(242, -12, 238, -5); ctx.lineTo(56, 10); ctx.closePath(); ctx.fillStyle = vgrad(ctx, -32, 10, RED); ctx.fill(); outline(ctx, RED);
    ctx.beginPath(); ctx.moveTo(212, -17); ctx.quadraticCurveTo(228, -40, 236, -64); ctx.lineTo(252, -64); ctx.quadraticCurveTo(250, -30, 242, -4); ctx.closePath(); ctx.fillStyle = vgrad(ctx, -64, -4, RED, 0.22, -0.3); ctx.fill(); outline(ctx, RED);
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(233, -56); ctx.lineTo(251, -56); ctx.lineTo(250, -48); ctx.lineTo(230, -48); ctx.fill();
    A.roundRectPath(ctx, 182, -14, 38, 6, 3); ctx.fillStyle = vgrad(ctx, -14, -8, sh(RED, -0.15)); ctx.fill(); outline(ctx, RED, 1.2);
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
    /* fuzelajul */
    ctx.beginPath(); A.smoothPath(ctx, BODY, true); ctx.fillStyle = vgrad(ctx, -70, 36, RED, 0.34, -0.42); ctx.fill();
    ctx.save(); ctx.beginPath(); A.smoothPath(ctx, BODY, true); ctx.clip();
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(-120, 6); ctx.quadraticCurveTo(-20, 16, 80, -14); ctx.lineTo(80, -6); ctx.quadraticCurveTo(-20, 25, -120, 15); ctx.fill();
    const hl = ctx.createLinearGradient(0, -68, 0, -40); hl.addColorStop(0, 'rgba(255,255,255,0.42)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = hl; ctx.beginPath(); ctx.ellipse(0, -60, 70, 14, -0.05, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.beginPath(); A.smoothPath(ctx, BODY, true); outline(ctx, RED, 2);
    /* ușa din spate cu geam */
    ctx.strokeStyle = A.rgba(sh(RED, -0.55), 0.7); ctx.lineWidth = 1.5; A.roundRectPath(ctx, -20, -56, 52, 78, 8); ctx.stroke();
    A.roundRectPath(ctx, -14, -50, 40, 30, 7); const wg = ctx.createLinearGradient(-14, -50, 26, -20); wg.addColorStop(0, '#cfe9f8'); wg.addColorStop(1, '#6fa2c6'); ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = '#4a5562'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(-9, -46); ctx.lineTo(6, -46); ctx.lineTo(-9, -28); ctx.fill();
    ctx.fillStyle = '#e8e4da'; A.roundRectPath(ctx, -15, -12, 9, 3, 1.5); ctx.fill();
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
        const hill = (amp, f, off, par, c0, c1, base) => { const g = ctx.createLinearGradient(0, gy - base - amp, 0, gy); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, gy + 1); for (let x = x0; x <= x1 + 30; x += 30) { const u = (x + scroll * par) * f + off; ctx.lineTo(x, gy - base - amp * (0.5 + 0.4 * A.noise1(u) + 0.12 * A.noise1(u * 3.1 + 5))); } ctx.lineTo(x1 + 30, gy + 1); ctx.fill(); };
        hill(150, 0.0013, 3, 0.06, '#a9bcd6', '#c5d6e6', 40);
        hill(96, 0.0022, 9, 0.14, '#93b3a8', '#b4cdb6', 14);
        for (let i = 0; i < 4; i++) A.cloud(ctx, mod(i * 430 - scroll * 0.1 + t * 4, x1 - x0 + 400) + x0 - 200, 60 + (i % 2) * 64 + (i % 3) * 18, 34 + (i % 3) * 8, 0.9);
        hill(54, 0.0034, 17, 0.3, '#7fae7a', '#9cc48c', 0);
        /* pădure îndepărtată */
        ctx.save(); ctx.globalAlpha = 0.8; const spanF = Math.ceil((x1 - x0 + 300) / 130) * 130;
        for (let i = 0; i < spanF / 130; i++) { const x = mod(i * 130 - scroll * 0.5, spanF) + x0 - 150; window.Creatures.draw(i % 3 === 1 ? 'tree' : 'conifer', ctx, x, gy - 8 - (i % 2) * 5, 34 + (i * 7) % 16, t, { seed: i + 20, color: i % 3 === 1 ? '#6aa066' : '#4f8a64' }); }
        ctx.restore();
        /* pajiștea */
        const g = ctx.createLinearGradient(0, gy - 14, 0, gy + 160); g.addColorStop(0, '#9ccc74'); g.addColorStop(0.2, '#74ad56'); g.addColorStop(1, '#4b8440'); ctx.fillStyle = g; ctx.fillRect(x0, gy - 14, x1 - x0, 1200);
        ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x0, gy - 14, x1 - x0, 2);
        const span = Math.ceil((x1 - x0 + 200) / 46) * 46;
        ctx.strokeStyle = 'rgba(52,104,48,0.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < span / 46 * 3; i++) { const row = i % 3, x = mod(i * 46 / 3 * 2.37 - scroll * (1 + row * 0.25), span) + x0 - 100, y = gy + 8 + row * 26 + (i * 13) % 14, s = 1 + row * 0.4; ctx.moveTo(x - 4 * s, y); ctx.lineTo(x - 6 * s, y - 7 * s); ctx.moveTo(x, y); ctx.lineTo(x, y - 9 * s); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 6 * s, y - 7 * s); }
        ctx.stroke();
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
