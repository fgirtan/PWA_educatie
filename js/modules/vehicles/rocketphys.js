/* Modul: Racheta — acțiune și reacțiune */
(function () {
  const A = window.Art, TAU = Math.PI * 2, PI = Math.PI, clamp = A.clamp, lerp = A.lerp;

  /* balon: centrul în (0,0) după translate, gura în jos (+y); air = 0…1 */
  function balloon(ctx, x, y, rot, air, col) {
    const R = 60 * (0.4 + Math.max(0, air) * 0.6), limp = 1 - clamp(air * 1.6, 0, 1), sx = 1 - 0.22 * limp, lw = 3, INK = '#2f2140';
    if (A.obImg && A.obImg('balon')) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, 1); A.ob(ctx, 'balon', 0, R * 1.08 + 13, 0, R * 2.1 + 13); if (limp > 0.05) { ctx.strokeStyle = 'rgba(90,8,14,' + 0.4 * limp + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * R * 0.08, R * 0.95); ctx.quadraticCurveTo(i * R * 0.26, R * 0.4, i * R * 0.24, -R * 0.15); } ctx.stroke(); } ctx.restore(); return R; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(0, R * 1.12);
    ctx.bezierCurveTo(-R * 0.3 * sx, R * 0.95, -R * 1.02 * sx, R * 0.55, -R * sx, -R * 0.08);
    ctx.bezierCurveTo(-R * 0.98 * sx, -R * 0.68, -R * 0.52 * sx, -R * 1.02, 0, -R * 1.02);
    ctx.bezierCurveTo(R * 0.52 * sx, -R * 1.02, R * 0.98 * sx, -R * 0.68, R * sx, -R * 0.08);
    ctx.bezierCurveTo(R * 1.02 * sx, R * 0.55, R * 0.3 * sx, R * 0.95, 0, R * 1.12); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); A.grainFill(ctx, -R * 0.5, -R * 0.9, R * 0.6, R, { dark: 0.45, light: 0.4 }); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
    /* cutele cauciucului, când e aproape gol */
    if (limp > 0.1) { ctx.strokeStyle = A.rgba('#5a0f1e', 0.35 * limp); ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(i * R * 0.12, R * 0.95); ctx.quadraticCurveTo(i * R * 0.4, R * 0.4, i * R * 0.34, -R * 0.2); } ctx.stroke(); }
    /* luciul */
    ctx.fillStyle = 'rgba(255,255,255,' + (0.55 - 0.3 * limp) + ')'; ctx.beginPath(); ctx.ellipse(-R * 0.4 * sx, -R * 0.45, R * 0.13, R * 0.28, 0.55, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-R * 0.6 * sx, -R * 0.02, R * 0.05, R * 0.1, 0.2, 0, TAU); ctx.fill();
    /* fața: obrajii umflați când e plin, uimită când se golește */
    { const fy = -R * 0.06, e = R * (0.11 + 0.04 * limp); ctx.fillStyle = A.shade(col, -0.16); for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * R * 0.5 * sx, fy + R * 0.24, R * 0.16, R * 0.11, 0, 0, TAU); ctx.fill(); }
      for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * R * 0.28 * sx, fy, e, e * 1.25, 0, 0, TAU); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, R * 0.035); ctx.stroke(); ctx.beginPath(); ctx.arc(q * R * 0.28 * sx + e * 0.2, fy + e * 0.15, e * 0.55, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(0, fy + R * 0.34, R * (0.07 + 0.07 * limp), R * (0.08 + 0.08 * limp), 0, 0, TAU); ctx.fillStyle = INK; ctx.fill(); }
    /* gura balonului */
    ctx.beginPath(); ctx.moveTo(-R * 0.07, R * 1.08); ctx.lineTo(R * 0.07, R * 1.08); ctx.lineTo(R * 0.13 + 3, R * 1.08 + 13); ctx.lineTo(-R * 0.13 - 3, R * 1.08 + 13); ctx.closePath(); ctx.fillStyle = A.shade(col, -0.2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, R * 1.08 + 13, R * 0.13 + 4, 2.6, 0, 0, TAU); ctx.fillStyle = A.shade(col, -0.35); ctx.fill(); ctx.stroke();
    ctx.restore();
    return R;
  }
  /* racheta (ca în „Drumul spre Lună”): trei trepte, capsulă, turn de salvare; (x, y) = mijlocul, h = înălțimea */
  function rocket(ctx, x, y, h, flame, t) { window.Fig.rocket(ctx, x, y + h * 0.045, h * 0.98, flame, t); }
  function ball(ctx, x, y, r, rot) {
    const INK = '#2f2140'; A.cut(ctx, (c) => c.arc(x, y, r, 0, TAU), '#f08a2e', { box: [x - r, y - r, x + r * 0.8, y + r], line: INK, lw: Math.max(1.6, r * 0.14) });
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r);
    ctx.moveTo(-r * 0.72, -r * 0.7); ctx.quadraticCurveTo(-r * 0.3, 0, -r * 0.72, r * 0.7); ctx.moveTo(r * 0.72, -r * 0.7); ctx.quadraticCurveTo(r * 0.3, 0, r * 0.72, r * 0.7); ctx.stroke(); ctx.restore();
  }
  function skateboard(ctx, x, y, spin) {
    /* (x, y) = mijlocul plăcii, sus; roți mari, galbene, cu o stea care arată rotația */
    const INK = '#2f2140';
    for (const s of [-1, 1]) {
      const wx = x + s * 46, wy = y + 22;
      A.cut(ctx, [[wx - 11, y + 8], [wx + 11, y + 8], [wx + 6, y + 19], [wx - 6, y + 19]], '#fff3d6', { t: 0, line: INK, lw: 2 });
      A.cut(ctx, (c) => c.arc(wx, wy, 11.5, 0, TAU), '#ffc23d', { box: [wx - 11, wy - 11, wx + 9, wy + 11], line: INK, lw: 2.4 });
      ctx.save(); ctx.translate(wx, wy); ctx.rotate(spin); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? 2.8 : 7; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = '#e8553c'; ctx.fill(); ctx.restore();
    }
    const deck = (c) => { c.moveTo(x - 86, y - 10); c.quadraticCurveTo(x - 70, y - 1, x - 56, y - 1); c.lineTo(x + 56, y - 1); c.quadraticCurveTo(x + 70, y - 1, x + 86, y - 10); c.quadraticCurveTo(x + 92, y - 4, x + 86, y); c.quadraticCurveTo(x + 72, y + 11, x + 56, y + 11); c.lineTo(x - 56, y + 11); c.quadraticCurveTo(x - 72, y + 11, x - 86, y); c.quadraticCurveTo(x - 92, y - 4, x - 86, y - 10); c.closePath(); };
    A.cut(ctx, deck, '#3f9a94', { box: [x, y - 8, x + 4, y + 12], line: INK, lw: 2.6 });
    ctx.save(); ctx.beginPath(); deck(ctx); ctx.clip(); ctx.fillStyle = '#e8553c'; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 20 - 5, y + 11); ctx.lineTo(x + i * 20 + 1, y + 1); ctx.lineTo(x + i * 20 + 7, y + 11); ctx.fill(); } ctx.restore();
  }
  /* etichetă cu textul în culoarea săgeții */
  const tag = (ctx, s, x, y, col, size, o) => A.label(ctx, s, x, y, Object.assign({ size: size, bg: A.LABEL_BG, color: col }, o || {}));

  defineModule({
    id: 'rocketphys', title: 'Racheta: acțiune și reacțiune', sub: 'De ce zboară un balon, o rachetă și un copil pe skateboard',
    start: function (api) {
      const ctx = api.ctx; let mode = 'balloon', st = 0, bal = null, thrust = 0.6, fuel = 1, ry = 0, rv = 0, launched = false, sk = { x: 0, v: 0, balls: [] };
      let balRot = 0, thrT = 9, recoil = 0;
      const rm = api.row(''), bs = {};
      [['balloon', '🎈 Balonul'], ['rocket', '🚀 Racheta'], ['skate', '🛹 Skateboardul']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rb = api.row(''), rr = api.row(''), rs = api.row('');
      api.button(rb, '🎈 Umflă și dă drumul', () => { bal = { x: 500, y: 330, vx: 0, vy: 0, a: -Math.PI / 2, air: 1 }; balRot = 0; });
      api.slider(rr, { label: 'Puterea motorului', min: 0, max: 1, step: 0.01, value: thrust, fmt: (v) => Math.round(v * 100) + '%', onInput: (v) => { thrust = v; } });
      api.button(rr, '🔥 Lansează', () => { launched = true; ry = 0; rv = 0; fuel = 1; });
      api.button(rr, '⟲ Pe rampă', () => { launched = false; ry = 0; rv = 0; fuel = 1; });
      api.button(rs, '🏀 Aruncă o minge înapoi', () => { sk.balls.push({ rx: -50, y: -110, vx: -220, vy: -120 }); sk.v += 45; thrT = 0; });
      api.button(rs, '⟲ De la capăt', () => { sk = { x: 0, v: 0, balls: [] }; thrT = 9; });
      const MSG = { balloon: 'Umflă un balon și dă-i drumul: aerul iese în spate, iar balonul zboară în față! Asta e <b>legea acțiunii și reacțiunii</b>: dacă împingi ceva într-o parte, ești împins în partea cealaltă.', rocket: 'Racheta funcționează la fel ca balonul: arde combustibil și aruncă gaze fierbinți <b>în jos</b>, foarte repede, iar gazele împing racheta <b>în sus</b>. Dacă motorul împinge <b>mai tare decât greutatea</b> rachetei, ea decolează. Încearcă cu putere mică și cu putere mare!', skate: 'Stai pe un skateboard și arunci o minge grea <b>înapoi</b>. Ce se întâmplă? Tu mergi <b>înainte</b>! Cu cât arunci mai multe mingi, cu atât mergi mai repede. Așa merge și o rachetă în spațiu, unde nu are de ce să se sprijine.' };
      function setMode(m) { mode = m; st = 0; for (const k in bs) bs[k].classList.toggle('on', k === m); rb.style.display = m === 'balloon' ? '' : 'none'; rr.style.display = m === 'rocket' ? '' : 'none'; rs.style.display = m === 'skate' ? '' : 'none'; api.say(MSG[m]); api.layout(); }
      const ps = A.particles(500);
      const P = window.People;
      setMode('balloon');

      return {
        frame: function (dt, t) {
          st += dt;
          const kSky = mode === 'rocket' && launched ? clamp(ry / 900, 0, 1) : 0;
          A.scene(ctx, api.W, api.H, mode === 'balloon' ? 'lab' : 'day');
          if (kSky > 0) { ctx.fillStyle = 'rgba(5,8,25,' + kSky + ')'; ctx.fillRect(0, 0, api.W, api.H); if (kSky > 0.55) A.stars(ctx, api.W, api.H, t, { alpha: (kSky - 0.55) * 2 }); }
          const DW = api.freeW < 620 ? 660 : 1000, DX = (1000 - DW) / 2, v = window.Fit(api, DW, 600); ctx.save(); v.apply(ctx); ctx.translate(-DX, 0);
          /* marginile ecranului în coordonatele desenului: scena se întinde pe toată lățimea */
          const XL = -v.ox / v.k + DX - 4, XR = (api.W - v.ox) / v.k + DX + 4, YB = (api.H - v.oy) / v.k + 4, FS = Math.max(15, 13 / v.k), LW = Math.max(1.2, 1.2 / v.k);
          const hills = (base, amp, f, off, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(XL, base + 4); for (let x = XL; x <= XR + 30; x += 30) { const X = x + off; ctx.lineTo(x, base - amp * (0.5 + 0.3 * Math.sin(X * f) + 0.2 * Math.sin(X * f * 2.3 + 1.7))); } ctx.lineTo(XR + 30, base + 4); ctx.closePath(); ctx.fill(); };

          if (mode === 'balloon') {
            /* camera: perete, plintă, podea de lemn */
            const FY = 520; ctx.fillStyle = 'rgba(255,255,255,0.035)'; ctx.fillRect(XL, FY - 250, XR - XL, 250);
            ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = LW; ctx.beginPath(); ctx.moveTo(XL, FY - 250); ctx.lineTo(XR, FY - 250); ctx.stroke();
            const fg = ctx.createLinearGradient(0, FY, 0, YB); fg.addColorStop(0, '#8a6a4c'); fg.addColorStop(1, '#5e4532'); ctx.fillStyle = fg; ctx.fillRect(XL, FY, XR - XL, YB - FY);
            ctx.strokeStyle = 'rgba(50,32,18,0.45)'; ctx.lineWidth = LW; ctx.beginPath(); for (let i = 1; i < 4; i++) { const yy = FY + i * i * 9; ctx.moveTo(XL, yy); ctx.lineTo(XR, yy); } for (let x = Math.floor(XL / 170) * 170; x < XR; x += 170) { ctx.moveTo(x, FY); ctx.lineTo(x - 14, FY + 9); ctx.moveTo(x + 85, FY + 9); ctx.lineTo(x + 60, FY + 36); } ctx.stroke();
            ctx.fillStyle = '#c9c2b4'; ctx.fillRect(XL, FY - 14, XR - XL, 14); ctx.fillStyle = 'rgba(40,30,20,0.4)'; ctx.fillRect(XL, FY - 1.5, XR - XL, 3);
            const CX = 418, held = !bal;
            let bx = 500, by = 330, air = 1;
            if (bal) {
              if (bal.air > 0) { bal.air -= dt * 0.35; const f = 600 * bal.air; bal.a += Math.sin(t * 9) * dt * 3; bal.vx += Math.cos(bal.a) * f * dt; bal.vy += Math.sin(bal.a) * f * dt; for (let i = 0; i < 2; i++) ps.emit({ x: bal.x - Math.cos(bal.a) * 62 * (0.4 + bal.air * 0.6), y: bal.y - Math.sin(bal.a) * 62 * (0.4 + bal.air * 0.6), vx: -Math.cos(bal.a + (Math.random() - 0.5) * 0.5) * 300 + bal.vx * 0.3, vy: -Math.sin(bal.a + (Math.random() - 0.5) * 0.5) * 300 + bal.vy * 0.3, size: 3, grow: 12, life: 0.45, color: '#cfe6ff', drag: 3 }); }
              else bal.vy += 300 * dt;
              bal.vx *= Math.exp(-1.2 * dt); bal.vy *= Math.exp(-1.2 * dt); bal.x += bal.vx * dt; bal.y += bal.vy * dt;
              const bl = Math.max(60, XL + 50), br = Math.min(940, XR - 50); if (bal.x < bl || bal.x > br) { bal.vx *= -0.6; bal.x = clamp(bal.x, bl, br); bal.a = Math.PI - bal.a; } if (bal.y < 60) { bal.vy *= -0.6; bal.y = 60; bal.a = -bal.a; } if (bal.y > 500) { bal.y = 500; bal.vy = 0; bal.vx *= 0.8; }
              bx = bal.x; by = bal.y; air = bal.air;
              /* cât are aer, balonul stă cu gura spre spate; gol, cade moale pe o parte */
              const target = bal.air > 0 ? bal.a + PI / 2 : (bal.y >= 500 ? PI / 2 : balRot + Math.sin(t * 5) * 0.2);
              balRot = bal.air > 0 ? target : A.damp(balRot, target, 5, dt);
            } else balRot = 0;
            ps.update(dt); ps.draw(ctx);
            /* copilul: ține balonul de gură, apoi îl urmărește cu privirea */
            A.groundShadow(ctx, CX, FY + 3, 56, 8, 0.3);
            const O = { age: 'child', seed: 6, shirt: '#3f9a8a', pants: '#39435c', shoes: '#e9e6e0', hairStyle: 'bob', hair: '#8a5a2c', mouth: held ? 'smile' : (air > 0 ? 'open' : 'smile'), look: held ? [0.6, -0.4] : [clamp((bx - CX) / 260, -1, 1), clamp((by - 300) / 260, -1, 1)] };
            if (held) { O.reachR = [bx - 2, by + 78]; O.gripR = true; } else if (st < 99 && air > 0.55) { O.armR = 1.9; O.elbowR = 0.5; O.openR = true; }
            P.draw(ctx, CX, FY, 250, t, O);
            A.groundShadow(ctx, bx, FY + 4, 40 * (0.4 + Math.max(0, air) * 0.6) + 14, 6, 0.28 * clamp(1 - (500 - by) / 420, 0.15, 1));
            const BR = balloon(ctx, bx, by + (bal && bal.air <= 0 && bal.y >= 500 ? 2 : 0), balRot, air, '#e8405c');
            if (held) { tag(ctx, 'Apasă „Umflă și dă drumul”', 500, 560, A.C.text, FS); }
            else {
              if (bal.air > 0) { const ca = Math.cos(bal.a), sa = Math.sin(bal.a), d0 = BR * 1.25 + 14; A.arrow(ctx, bx - ca * d0, by - sa * d0, bx - ca * (d0 + 80), by - sa * (d0 + 80), { color: '#9fd8ff', width: 5 }); A.arrow(ctx, bx + ca * (BR + 12), by + sa * (BR + 12), bx + ca * (BR + 92), by + sa * (BR + 92), { color: '#7dffb0', width: 5 }); }
              const two = XR - XL > FS * 34;
              tag(ctx, 'aerul iese în spate', two ? 500 - FS * 5.6 : 500, two ? 60 : 44, '#9fd8ff', FS); tag(ctx, 'balonul merge în față', two ? 500 + FS * 6 : 500, two ? 60 : 44 + FS * 2, '#7dffb0', FS);
            }
          } else if (mode === 'rocket') {
            const W0 = 0.5, F = launched && fuel > 0 ? thrust : 0, a = (F - W0) * 420 + (ry > 0 ? 0 : 0);
            if (launched) { if (fuel > 0) fuel -= dt * 0.08; if (ry > 0 || F > W0) { rv += a * dt; ry = Math.max(0, ry + rv * dt); if (ry <= 0) { rv = 0; } } }
            const gy = 520 + Math.min(ry, 2000) * 1;
            /* norii rămân în urmă pe măsură ce racheta urcă */
            for (let i = 0; i < 5; i++) { const cyy = 150 - i * 260 + Math.min(ry, 2000); if (cyy > -80 && cyy < YB + 60) A.cloud(ctx, lerp(XL, XR, (i * 0.37 + 0.12) % 1), cyy, 44 + (i % 3) * 14, 0.85 * (1 - kSky)); }
            if (gy < YB + 260) {
              A.land(ctx, XL, XR, gy + 4, 1.1, 0);
              const gg = ctx.createLinearGradient(0, gy, 0, gy + 140); gg.addColorStop(0, '#86a874'); gg.addColorStop(1, '#5f8a52'); ctx.fillStyle = gg; ctx.fillRect(XL, gy, XR - XL, Math.max(300, YB - gy + 10));
              /* rampa de beton și turnul de lansare */
              ctx.fillStyle = '#9da3ad'; ctx.beginPath(); ctx.moveTo(360, gy + 2); ctx.lineTo(390, gy - 12); ctx.lineTo(640, gy - 12); ctx.lineTo(670, gy + 2); ctx.lineTo(690, gy + 26); ctx.lineTo(340, gy + 26); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#5f6672'; ctx.lineWidth = LW; ctx.stroke();
              ctx.fillStyle = '#3a3f48'; ctx.fillRect(455, gy - 12, 90, 5);
              const tx = 556, tw = 30, sh = 30; ctx.strokeStyle = '#b8402e'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < 9; i++) { const y1 = gy - 12 - i * sh; ctx.rect(tx, y1 - sh, tw, sh); ctx.moveTo(tx, y1); ctx.lineTo(tx + tw, y1 - sh); } ctx.stroke();
              ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx + 1, gy - 12); ctx.lineTo(tx + 1, gy - 12 - 9 * sh); ctx.stroke();
              if (!launched) { ctx.strokeStyle = '#8a8f98'; ctx.lineWidth = 4; ctx.beginPath(); for (const hh of [90, 190]) { ctx.moveTo(tx, gy - 12 - hh); ctx.lineTo(522, gy - 12 - hh); } ctx.stroke(); }
            }
            const cy = clamp(420 - ry, 160, 420);
            if (F > 0) for (let i = 0; i < 4; i++) ps.emit({ x: 500 + (Math.random() - 0.5) * 20, y: cy + 104, vx: (Math.random() - 0.5) * 120, vy: 300 + Math.random() * 200 - rv * 0.3, size: 8 + Math.random() * 8, grow: 25, life: 1.2, color: Math.random() < 0.3 ? '#ffc070' : '#e8e8ee', drag: 1.5 });
            ps.update(dt); ps.draw(ctx);
            rocket(ctx, 500 + (F > 0 && ry < 30 ? Math.sin(t * 50) * 0.8 : 0), cy - 26, 230, F, t);
            /* acțiunea (gazele în jos) și reacțiunea (împingerea în sus), plus greutatea */
            if (F > 0.02) A.arrow(ctx, 640, cy, 640, cy - F * 220, { color: '#7dffb0', width: 7 }); tag(ctx, 'împingerea: ' + Math.round(F * 100) + '%', Math.min(710, XR - FS * 5.5), cy - F * 220 - FS * 1.4, '#b0ffcc', FS);
            A.arrow(ctx, 360, cy, 360, cy + W0 * 220, { color: '#ff5a6a', width: 7 }); tag(ctx, 'greutatea: 50%', Math.max(300, XL + FS * 5), cy + W0 * 220 + FS * 1.5, '#ffb0b8', FS);
            if (F > 0) { A.arrow(ctx, 590, cy + 125, 590, cy + 125 + 40 + F * 60, { color: '#9fd8ff', width: 6 }); tag(ctx, 'gazele: în jos', Math.min(606, XR - FS * 8.2), cy + 150 + F * 30, '#9fd8ff', FS, { align: 'left' }); }
            const hx = Math.max(XL + 14, 60);
            tag(ctx, 'Înălțime: ' + Math.round(ry * 0.5) + ' m', hx, 70, A.C.text, FS, { align: 'left' });
            A.panel(ctx, hx, 70 + FS * 1.3, FS * 10.5, FS * 2.9, { r: 10 }); A.text(ctx, 'combustibil', hx + FS * 0.7, 70 + FS * 2.15, { size: FS * 0.9, align: 'left', halo: false }); A.meter(ctx, hx + FS * 0.7, 70 + FS * 2.95, FS * 9.1, FS * 0.75, fuel, '#ffb43d');
            if (launched && F <= W0 && ry <= 0) tag(ctx, 'Prea slab: împingerea e mai mică decât greutatea', 500, 594, '#ffe08a', XR - XL < FS * 26 ? FS * 0.82 : FS);
          } else {
            sk.v *= Math.exp(-0.25 * dt); sk.x += sk.v * dt; thrT += dt; recoil = A.damp(recoil, 0, 4, dt); if (thrT < dt * 1.5) recoil = 1;
            const gy = 470, off = sk.x, GY = gy + 33;                                  // GY = aleea pe care rulează roțile
            /* parcul: dealuri, copaci, alee */
            A.land(ctx, XL, XR, GY - 44, 1.1, off * 0.5);
            const fg = ctx.createLinearGradient(0, GY - 62, 0, GY); fg.addColorStop(0, '#93b77c'); fg.addColorStop(1, '#7fa968'); ctx.fillStyle = fg; ctx.fillRect(XL, GY - 62, XR - XL, 64);
            const TP = 380, s5 = off * 0.5, i0 = Math.floor((s5 + XL) / TP), i1 = Math.ceil((s5 + XR) / TP);
            for (let i = i0; i <= i1; i++) { const sd = ((i % 7) + 7) % 7; window.Creatures.draw('tree', ctx, i * TP - s5 + 170 + (sd * 47) % 110, GY - 40 + (sd % 3) * 7, 190 + (sd * 31) % 60, t, { seed: sd, flip: sd % 2 === 0 }); }
            const pg = ctx.createLinearGradient(0, GY - 14, 0, GY + 70); pg.addColorStop(0, '#b9b3a6'); pg.addColorStop(1, '#989284'); ctx.fillStyle = pg; ctx.fillRect(XL, GY - 14, XR - XL, 84);
            ctx.fillStyle = 'rgba(60,54,44,0.35)'; ctx.fillRect(XL, GY - 15, XR - XL, 2.5); ctx.fillRect(XL, GY + 68, XR - XL, 3);
            ctx.strokeStyle = 'rgba(70,64,54,0.4)'; ctx.lineWidth = LW; ctx.beginPath(); const JP = 150; for (let x = XL - (((off + XL) % JP) + JP) % JP; x < XR + JP; x += JP) { ctx.moveTo(x + 10, GY - 13); ctx.lineTo(x - 18, GY + 68); } ctx.stroke();
            const ng = ctx.createLinearGradient(0, GY + 70, 0, GY + 200); ng.addColorStop(0, '#6f9c57'); ng.addColorStop(1, '#4f7d40'); ctx.fillStyle = ng; ctx.fillRect(XL, GY + 70, XR - XL, Math.max(60, YB - GY - 60));
            const kx = 380, DY = gy + 6, H = 235, spin = off / 10.5;
            A.groundShadow(ctx, kx, GY + 2, 100, 9, 0.3);
            /* mingile aruncate */
            for (const b of sk.balls) { b.vy += 500 * dt; b.rx += (b.vx - sk.v) * dt; b.y += b.vy * dt; if (b.y > 20) { b.y = 20; b.vy *= -0.4; b.vx *= 0.6; } b.rot = (b.rot || 0) + (b.vx - sk.v) * dt / 18; }
            sk.balls = sk.balls.filter((b) => b.rx > -kx - 400 + XL);
            skateboard(ctx, kx, DY, spin);
            /* copilul: aruncă mingea înapoi cu brațul din spate și se lasă puțin pe spate la fiecare aruncare */
            const k = clamp(thrT / 0.28, 0, 1), back = thrT < 0.9 ? Math.sin(k * PI / 2) * (1 - clamp((thrT - 0.45) / 0.45, 0, 1)) : 0;
            const hold = [kx + 22, DY - H * 0.5], hand = [lerp(hold[0] - 6, kx - 78, back), lerp(hold[1], DY - H * 0.62, back)], ready = thrT > 0.9;
            const O = { age: 'child', anchor: 'hip', turn: 0.8, seed: 3, shirt: '#f0a030', pants: '#39435c', shoes: '#f1efe9', hair: '#3a2a1c', lean: 0.06 - recoil * 0.1, stepL: [kx - 34, DY - H * 0.036], stepR: [kx + 36, DY - H * 0.036],
              reachL: hand, reachR: ready ? [hold[0] + 8, hold[1] + 2] : [kx + 40 + recoil * 20, DY - H * 0.5], openL: !ready, look: back > 0.2 ? [-0.6, 0] : [0.6, 0.05], mouth: back > 0.2 ? 'effort' : 'smile' };
            if (ready) ball(ctx, hold[0], hold[1] - 4, 18, 0);
            const B = P.draw(ctx, kx - recoil * 4, DY - H * 0.375, H, t, O);
            if (window.BikeHelmet) window.BikeHelmet(ctx, B.head, B.top, B.chin, '#3f8fd0');
            for (const b of sk.balls) { const byy = gy + b.y - 10 + 5; if (b.y >= 19) A.groundShadow(ctx, kx + b.rx, GY + 2, 20, 4, 0.25); ball(ctx, kx + b.rx, byy, 18, b.rot || 0); }
            const lastB = sk.balls[sk.balls.length - 1];
            if (lastB && thrT < 1.2 && lastB.rx > -330) A.arrow(ctx, kx + lastB.rx - 26, gy + lastB.y - 5, kx + lastB.rx - 26 - 70, gy + lastB.y - 5, { color: '#9fd8ff', width: 5 });
            if (sk.v > 5) A.arrow(ctx, kx + 90, gy - 100, kx + 90 + Math.min(200, sk.v * 1.5), gy - 100, { color: '#7dffb0', width: 6 });
            tag(ctx, 'Viteza: ' + Math.round(sk.v / 10) + ' km/h', Math.min(800, XR - FS * 5.5), 100, A.C.text, FS * 1.05);
            const two = XR - XL > FS * 36;
            tag(ctx, 'mingea merge înapoi', two ? 500 - FS * 6 : 500, two ? 566 : 548, '#9fd8ff', FS); tag(ctx, 'copilul merge înainte', two ? 500 + FS * 6 : 500, two ? 566 : 548 + FS * 2, '#7dffb0', FS);
          }
          ctx.restore();
        }
      };
    }
  });
})();
