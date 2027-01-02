/* Modul: Mașina — mașină ilustrată realist, drum cu peisaj, cadrane */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const TAU = Math.PI * 2;

  /* ---------- mașina în profil (botul spre dreapta, solul la y=0, lungime ≈ 440) ---------- */
  const wheel = window.Fig.wheel, drawCarBody = window.Fig.car;
  /* roată dințată mică (pentru cutia de viteze) */
  function smallGear(ctx, x, y, n, r, a, col) {
    const m = r * 2 / n, p = TAU / n, ro = r + m * 0.9, rt = r - m;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath();
    for (let k = 0; k < n; k++) { const c = k * p; ctx.lineTo(Math.cos(c - p * 0.3) * rt, Math.sin(c - p * 0.3) * rt); ctx.lineTo(Math.cos(c - p * 0.15) * ro, Math.sin(c - p * 0.15) * ro); ctx.lineTo(Math.cos(c + p * 0.15) * ro, Math.sin(c + p * 0.15) * ro); ctx.lineTo(Math.cos(c + p * 0.3) * rt, Math.sin(c + p * 0.3) * rt); }
    ctx.closePath(); const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, ro); g.addColorStop(0, Art.shade(col, 0.35)); g.addColorStop(1, Art.shade(col, -0.35)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = Art.shade(col, -0.6); ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fillStyle = '#d5dae2'; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, TAU); ctx.fillStyle = '#2a2f3a'; ctx.fill();
    ctx.restore();
  }
  /* cadran rotund de bord */
  function dial(ctx, x, y, r, val, max, label, red, unit, step, numDiv) {
    ctx.save();
    const IK = '#2f2140', DC = (q, c) => Art.cut(ctx, (k) => k.arc(x, y, q, 0, TAU), c, { box: [x - q, y - q, x + q * 0.7, y + q], line: IK, lw: Math.max(2, r * 0.05), dark: 0.2 }); DC(r * 1.13, red ? '#e8553c' : '#3f9a94'); DC(r, '#fff6e3');
    const A0 = 0.75 * Math.PI, A1 = 2.25 * Math.PI, ang = (v) => A0 + (A1 - A0) * clamp(v / max, 0, 1);
    if (red) { ctx.strokeStyle = '#d9382e'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(x, y, r * 0.84, ang(red), A1); ctx.stroke(); }
    for (let v = 0; v <= max + 1e-6; v += step) { const a = ang(v), major = Math.abs(v / (step * numDiv) - Math.round(v / (step * numDiv))) < 1e-6; ctx.strokeStyle = major ? IK : 'rgba(47,33,64,0.5)'; ctx.lineWidth = major ? 2 : 1; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); ctx.lineTo(x + Math.cos(a) * r * (major ? 0.74 : 0.8), y + Math.sin(a) * r * (major ? 0.74 : 0.8)); ctx.stroke(); if (major && r > 46) { ctx.fillStyle = IK; ctx.font = Art.font(Math.max(12, r * 0.16), 700); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(Math.round(v)), x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58); } }
    ctx.fillStyle = IK; ctx.font = Art.font(Math.max(12, r * 0.17), 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (r > 62) ctx.fillText(label, x, y - r * 0.3); else Art.text(ctx, label, x, y + r * 1.12 + 11, { size: 13 });
    const a = ang(val); ctx.strokeStyle = '#e8553c'; ctx.lineWidth = Math.max(2, r * 0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.12, y - Math.sin(a) * r * 0.12); ctx.lineTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.09, 0, TAU); ctx.fillStyle = IK; ctx.fill();
    ctx.fillStyle = IK; ctx.font = Art.font(Math.max(12, r * 0.2), 800); ctx.fillText(Math.round(val) + ' ' + unit, x, y + r * 0.55);
    ctx.restore();
  }
  /* peisaj simplu, desaturat, cu parallax lent */
  function landscape(ctx, api, gy, dist, U) {
    const W = api.W;
    Art.skyFill(ctx, 'car', W, gy, api.H);
    Art.land(ctx, 0, W, gy + 2, U / 300, dist * 16, { pal: 'toamna' });
    Art.field(ctx, 0, W, gy, api.H, U / 300, dist * 18, { top: '#b9974a', bot: '#7a6236' });
    if (!(Art.drum && Art.drum(ctx, 0, W, gy + U * 0.012, gy + U * 0.328, dist * 18, { per: U * 0.5 }))) {
    ctx.beginPath(); ctx.rect(0, gy + U * 0.05, W, U * 0.24); ctx.fillStyle = '#565a66'; ctx.fill(); Art.grainFill(ctx, 0, gy - U * 0.1, 0, gy + U * 0.34, { dark: 0.34, light: 0.1 });
    ctx.fillStyle = '#d9dcdf'; ctx.fillRect(0, gy + U * 0.05, W, 2); ctx.fillRect(0, gy + U * 0.29 - 2, W, 2);
    ctx.fillStyle = '#f2f2ee'; const per = U * 0.7; for (let x = -((dist * 18) % per); x < W; x += per) ctx.fillRect(x, gy + U * 0.17 - 1.5, per * 0.4, 3); }
    const pp = U * 1.4; for (let x = -((dist * 12) % pp); x < W + pp; x += pp) { ctx.fillStyle = '#e9ecef'; ctx.fillRect(x, gy - U * 0.07, U * 0.018, U * 0.1); ctx.fillStyle = '#e0533b'; ctx.fillRect(x, gy - U * 0.06, U * 0.018, U * 0.015); }
  }

  /* ============================================================
     3) MAȘINA
     ============================================================ */
  defineModule({
    id: 'car', title: 'Mașina', sub: 'Motor, cutie de viteze și frâne',
    start: function (api) {
      const ctx = api.ctx;
      let mode = 'drive', thr = 0.3, gear = 1, v = 0, dist = 0, rpm = 900, wheelA = 0, gearA = 0, rpmS = 900, vS = 0;
      let pedal = 0.6, bspeed = 100, heat = 0, dots = 0, braking = false, bv = 0, bdist = 0, pedS = 0;
      const bs = {};
      const rm = api.row('');
      [['drive', '🚗 Motor și viteze'], ['brake', '🛑 Frânele']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const rd = api.row(''), rb = api.row('');
      api.slider(rd, { label: 'Accelerația (pedala din dreapta)', min: 0, max: 1, step: 0.01, value: thr, fmt: (x) => Math.round(x * 100) + '%', onInput: (x) => { thr = x; } });
      const gb = {};
      ['N', 1, 2, 3, 4, 5].forEach((g) => { gb[g] = api.button(rd, 'Viteza ' + g, () => { gear = g === 'N' ? 0 : g; Object.keys(gb).forEach((k) => gb[k].classList.toggle('on', (k === 'N' ? 0 : +k) === gear)); if (gear > 0) api.say('<b>Viteza ' + gear + '.</b> ' + (gear === 1 ? 'Raport mare: multă forță, puțină viteză — bună la pornire.' : gear >= 4 ? 'Raport mic: viteză mare cu motorul în turații mici — economisești benzină.' : 'Un compromis între forță și viteză.'), 6000); else api.say('<b>Punctul mort.</b> Motorul nu e legat de roți: mașina nu e împinsă.', 4000); }); });
      gb[1].classList.add('on');
      const infoD = document.createElement('div'); infoD.className = 'mod-readout'; rd.appendChild(infoD);
      api.slider(rb, { label: 'Cât de tare apeși pedala de frână', min: 0, max: 1, step: 0.01, value: pedal, fmt: (x) => Math.round(x * 100) + '%', onInput: (x) => { pedal = x; } });
      [50, 100, 130].forEach((s) => api.button(rb, s + ' km/h', () => { bspeed = s; bv = s / 3.6; bdist = 0; braking = false; heat = 0; }));
      api.button(rb, '🛑 Frânează!', () => { if (!braking) { braking = true; bv = bspeed / 3.6; bdist = 0; } else { braking = false; } });
      const infoB = document.createElement('div'); infoB.className = 'mod-readout'; rb.appendChild(infoB);
      const MSG = { drive: 'Motorul învârte roțile prin <b>cutia de viteze</b>. Viteza 1 = forță mare, viteză mică; viteza 5 = viteză mare. Apasă accelerația și schimbă vitezele la timp: dacă turația ajunge în zona roșie, motorul „țipă”!', brake: 'Când apeși pedala, lichidul din conducte transmite presiunea până la <b>plăcuțele</b> care strâng discul. Forța se <b>multiplică</b> de zeci de ori. Apasă „Frânează!” ca să vezi distanța de oprire.' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rd.style.display = m === 'drive' ? '' : 'none'; rb.style.display = m === 'brake' ? '' : 'none'; api.say(MSG[m], 14000); api.layout(); }
      const RAT = [0, 3.6, 2.1, 1.4, 1.0, 0.8], FINAL = 3.7, RW = 0.3;

      function frame(dt, t) {
        const U = api.unit, W = api.freeW, F = Art.labelSize(U), LB = Art.LABEL_BG;
        if (mode === 'drive') {
          /* fizică simplificată (neschimbată) */
          const ratio = RAT[gear], rawRpm = ratio ? v / (2 * Math.PI * RW) * 60 * ratio * FINAL : 0;
          const targetRpm = gear === 0 ? 900 + thr * 5500 : Math.max(900, rawRpm + thr * 0);
          rpm += (Math.max(targetRpm, gear === 0 ? 900 + thr * 5500 : 900) - rpm) * Math.min(1, dt * 8);
          if (gear > 0) rpm = Math.max(900, rawRpm);
          const torque = gear === 0 ? 0 : 220 * clamp(1 - Math.pow((rpm - 4200) / 4600, 2), 0.1, 1) * thr * (rpm > 6500 ? 0 : 1) * (rawRpm < 900 ? 0.6 : 1);
          const Fz = gear === 0 ? 0 : torque * ratio * FINAL / RW * 0.9;
          const drag = 0.5 * 1.2 * 0.7 * 2.2 * v * v + 150, a = (Fz - (v > 0.1 ? drag : 0)) / 1300;
          v = Math.max(0, v + a * dt * 3); dist += v * dt * 3; wheelA += v / RW * dt * 3; gearA += rpm / 60 * Math.PI * 2 * dt * 0.05;
          rpmS = Art.damp(rpmS, rpm, 10, dt); vS = Art.damp(vS, v, 10, dt);
          /* scenă */
          const gy = api.cy + U * 0.3;
          landscape(ctx, api, gy, dist, U);
          const carLen = Math.min(W * 0.72, U * 2.1), s = carLen / 440, cx = W * 0.5, groundY = gy + U * 0.13;
          Art.groundShadow(ctx, cx, groundY, carLen * 0.5, U * 0.035, 0.45);
          ctx.save(); ctx.translate(cx, groundY + Math.sin(t * 13) * v * 0.004); ctx.scale(s, s);
          const lab = [];
          drawCarBody(ctx, '#e8553c', { rack: true,
            wheelA: wheelA * 0.5, lw: Art.lineW(U) / s,
            cut: (c) => {
              /* secțiune în caroserie: motor, cutie, arbore */
              c.fillStyle = 'rgba(38,42,52,0.88)'; Art.roundRectPath(c, -168, -68, 370, 44, 10); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.stroke(); c.setLineDash([]);
              c.fillStyle = '#7b8392'; Art.roundRectPath(c, 128, -62, 66, 38, 6); c.fill();
              c.fillStyle = '#9aa3b2'; Art.roundRectPath(c, 132, -66, 58, 10, 3); c.fill();
              for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(30,34,42,0.6)'; c.fillRect(138 + k * 13, -54, 8, 22); }
              c.save(); c.translate(198, -40); c.rotate(gearA * 4); c.fillStyle = '#c9ced6'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.fillStyle = '#3c424e'; c.fillRect(-1.5, -8, 3, 8); c.restore();
              c.beginPath(); c.moveTo(126, -58); c.lineTo(84, -52); c.lineTo(84, -30); c.lineTo(126, -26); c.closePath(); const gbg = c.createLinearGradient(0, -58, 0, -26); gbg.addColorStop(0, '#c4cad4'); gbg.addColorStop(1, '#5e6674'); c.fillStyle = gbg; c.fill();
              smallGear(c, 112, -42, 10, 9, gearA * 3, '#e0a23a'); smallGear(c, 96, -42, Math.max(6, Math.round(10 / (0.7 + RAT[Math.max(1, gear)] * 0.35))), 6, -gearA * 3, '#5f95cf');
              Art.cylinder(c, -132, -36, 216, 8, '#9aa3b2');
              c.strokeStyle = 'rgba(30,34,42,0.5)'; c.lineWidth = 2; for (let k = 0; k < 9; k++) { const xx = -128 + ((k * 24 + gearA * 40 * (gear ? 1 : 0)) % 216); c.beginPath(); c.moveTo(xx, -36); c.lineTo(xx + 4, -28); c.stroke(); }
              c.fillStyle = '#7b8392'; c.beginPath(); c.arc(-132, -34, 13, 0, TAU); c.fill(); c.fillStyle = '#4b525e'; c.beginPath(); c.arc(-132, -34, 6, 0, TAU); c.fill();
            }
          });
          ctx.restore();
          Art.label(ctx, 'motor', cx + 160 * s, groundY - 112 * s, { size: F, bg: LB, tx: cx + 160 * s, ty: groundY - 60 * s });
          Art.label(ctx, 'cutie', cx + 98 * s, groundY + U * 0.09, { size: F, bg: LB, tx: cx + 104 * s, ty: groundY - 34 * s });
          Art.label(ctx, 'arbore', cx - 40 * s, groundY + U * 0.09, { size: F, bg: LB, tx: cx - 40 * s, ty: groundY - 32 * s });
          if (rpm > 6200) Art.label(ctx, 'Turație prea mare! Schimbă viteza!', W / 2, api.cy - U * 0.62, { size: F * 1.1, color: '#ffffff', bg: 'rgba(190,40,30,0.92)', border: false });
          /* cutia de viteze: angrenaj mărit */
          const pr = clamp(U * 0.1, 22, 46), ptop = api.cy - U + 8;
          if (gear > 0) {
            ctx.font = Art.font(Math.max(12, F * 0.85), 700); const pw = Math.max(pr * 5.4, ctx.measureText('angrenaj viteza 5 (raport 0.8)').width + 24), ph = pr * 3.3; Art.panel(ctx, 12, ptop, pw, ph, { r: 12 });
            const ratio = 0.7 + RAT[gear] * 0.35, r1 = pr * 0.62, r2 = r1 * ratio, n1 = 12, n2 = Math.max(6, Math.round(12 * ratio)), gyy = ptop + ph * 0.45;
            const xg = 12 + pw / 2 - (r1 + r2) / 2;
            smallGear(ctx, xg, gyy, n1, r1, gearA, '#e0a23a'); smallGear(ctx, xg + r1 + r2 + r1 * 0.18, gyy, n2, r2, -gearA * n1 / n2 + Math.PI / n2, '#5f95cf');
            Art.text(ctx, 'angrenaj viteza ' + gear + ' (raport ' + RAT[gear] + ')', 12 + pw / 2, ptop + ph - F * 0.75, { size: Math.max(12, F * 0.85), halo: false });
          }
          const dr = clamp(U * 0.17, 34, 66);
          dial(ctx, W - dr * 3.6 - 16, ptop + dr * 1.2, dr, rpmS / 1000, 8, 'turație', 6.5, '×1000', 0.5, 2);
          dial(ctx, W - dr * 1.25 - 12, ptop + dr * 1.2, dr, vS * 3.6, 200, 'viteză', 0, 'km/h', 10, 4);
          infoD.innerHTML = '<b>Turația:</b> ' + fmt(rpm, 0) + ' rot/min · <b>Viteza:</b> ' + fmt(v * 3.6, 0) + ' km/h · <b>Treapta:</b> ' + (gear || 'N');
        } else {
          /* frâne hidraulice (fizică neschimbată) */
          const mu = 0.8, g = 9.81, bf = pedal;
          if (braking) { const a = mu * g * bf; bv = Math.max(0, bv - a * dt * 2.2); bdist += bv * dt * 2.2; heat = clamp(heat + dt * bf * bv * 0.01, 0, 1); if (bv <= 0) { braking = false; } } else heat = Math.max(0, heat - dt * 0.2);
          const v0 = bspeed / 3.6, stopD = bf > 0.02 ? v0 * v0 / (2 * mu * g * bf) : Infinity;
          pedS = Art.damp(pedS, bf, 10, dt);
          Art.scene(ctx, api.W, api.H, 'lab');
          const cy = api.cy - U * 0.05;
          const F3 = Art.obImg && ['pedala', 'pompa', 'disc_f', 'etrier', 'placuta'].every((n) => Art.obImg(n));
          /* pedala */
          const px0 = Math.max(U * 0.25, W * 0.1), py0 = cy + U * 0.22, arm = U * 0.42;
          ctx.save(); ctx.translate(px0, py0); ctx.rotate(-0.4 + pedS * 0.28);
const IK = { line: '#2f2140', lw: Math.max(2, U * 0.011), t: 0 }, cut = (f, c, b) => Art.cut(ctx, f, c, Object.assign({ box: b }, IK));
          if (F3) Art.ob(ctx, 'pedala', -U * 0.01, U * 0.045, 0, arm * 1.25, { ax: 0.44 }); else {
          cut([[-U * 0.035, 0], [-U * 0.045, -arm * 0.5], [-U * 0.03, -arm], [U * 0.03, -arm], [U * 0.015, -arm * 0.5], [U * 0.035, 0]], '#9fb0c8');
          cut((c) => Art.roundRectPath(c, -U * 0.12, -arm - U * 0.08, U * 0.24, U * 0.1, U * 0.035), '#e8553c', [-U * 0.1, -arm - U * 0.08, U * 0.1, -arm + U * 0.02]); ctx.fillStyle = '#ffc23d'; for (const q of [-0.06, 0, 0.06]) { ctx.beginPath(); ctx.arc(q * U, -arm - U * 0.03, U * 0.014, 0, TAU); ctx.fill(); } }
          ctx.restore();
          if (!F3) cut((c) => c.arc(px0, py0, U * 0.045, 0, TAU), '#ffc23d', [px0 - U * 0.045, py0 - U * 0.045, px0 + U * 0.045, py0 + U * 0.045]);
          Art.label(ctx, 'pedala', px0, py0 + U * 0.1, { size: F, bg: LB });
          /* pompa de frână */
          const mx = px0 + U * 0.28, my = cy, mw = U * 0.42, mh = U * 0.1;
          ctx.strokeStyle = '#9aa3b2'; ctx.lineWidth = U * 0.014; ctx.beginPath(); ctx.moveTo(px0 + Math.sin(-0.4 + pedS * 0.28) * arm * 0.55, py0 - Math.cos(-0.4 + pedS * 0.28) * arm * 0.55); ctx.lineTo(mx + U * 0.04 + pedS * mw * 0.25, my); ctx.stroke();
          if (F3) {
            const ia = mx + mw * 0.045, ib = mx + mw * 0.955, pxx = ia + mw * 0.05 + pedS * mw * 0.3, met = (x, y, w, h, a, b) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(0.3, '#f4f6f8'); g.addColorStop(0.55, b); g.addColorStop(1, '#3a3f47'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); };
            ctx.fillStyle = '#23272d'; ctx.fillRect(ia, my - mh * 0.72, ib - ia, mh * 1.44); { const g = ctx.createLinearGradient(0, my - mh * 0.7, 0, my + mh * 0.7); g.addColorStop(0, '#b5701a'); g.addColorStop(0.3, '#ffd27a'); g.addColorStop(0.6, '#e09a30'); g.addColorStop(1, '#8a5210'); ctx.fillStyle = g; ctx.fillRect(pxx, my - mh * 0.7, ib - pxx, mh * 1.4); }
            met(mx - U * 0.01, my - mh * 0.14, pxx - mx + U * 0.01, mh * 0.28, '#7c828b', '#9aa1ab'); met(pxx - mw * 0.03, my - mh * 0.7, mw * 0.07, mh * 1.4, '#8b919b', '#a7adb7'); ctx.fillStyle = '#17191d'; ctx.fillRect(pxx + mw * 0.03, my - mh * 0.7, mw * 0.018, mh * 1.4);
            const POMPA = [2.356, 0.4385, 0.7454], q = Art.obImg('pompa'), kw = mw / 2.02; /* 2.02 = lungimea corpului în unități */ ctx.imageSmoothingQuality = 'high'; const pw = kw * POMPA[0], phh = pw * q.height / q.width; ctx.drawImage(q, mx + mw / 2 - POMPA[1] * pw, my - POMPA[2] * phh, pw, phh);
          } else {
          cut((c) => Art.roundRectPath(c, mx, my - mh * 0.62, mw, mh * 1.24, mh * 0.25), '#3f9a94', [mx, my - mh, mx + mw * 0.6, my + mh]);
          ctx.fillStyle = '#fff3d6'; Art.roundRectPath(ctx, mx + mw * 0.08, my - mh * 0.34, mw * 0.84, mh * 0.68, mh * 0.15); ctx.fill(); ctx.strokeStyle = '#2f2140'; ctx.lineWidth = IK.lw * 0.8; ctx.stroke();
          ctx.fillStyle = '#ffb02e'; ctx.fillRect(mx + mw * 0.12 + pedS * mw * 0.25, my - mh * 0.27, mw * 0.78 - pedS * mw * 0.25, mh * 0.54);
          cut((c) => c.rect(mx + mw * 0.08 + pedS * mw * 0.25, my - mh * 0.34, mw * 0.06, mh * 0.68), '#e8553c', [mx, my - mh, mx + mw, my + mh]);
          cut((c) => Art.roundRectPath(c, mx + mw * 0.3, my - mh * 1.5, mw * 0.42, mh * 0.92, mh * 0.18), '#fff3d6', [mx, my - mh * 2, mx + mw, my]); ctx.fillStyle = '#ffb02e'; ctx.fillRect(mx + mw * 0.33, my - mh * 1.1, mw * 0.36, mh * 0.45); cut((c) => Art.roundRectPath(c, mx + mw * 0.34, my - mh * 1.72, mw * 0.34, mh * 0.28, mh * 0.1), '#e8553c', [mx, my - mh * 2, mx + mw, my]);
          }
          Art.label(ctx, 'pompa (cilindru mic)', mx + mw / 2, my + mh * 1.3, { size: F, bg: LB });
          /* conducta cu lichid */
          const dx = W * 0.64, dy = cy, dr = U * 0.42, lx0 = mx + mw, lx1 = dx + dr * 0.55;
          Art.tube(ctx, [[lx0, my], [dx - dr * 0.4, my], [dx - dr * 0.2, my - dr * 1.08], [lx1 + U * 0.06, dy - dr * 1.1], [lx1 + U * 0.06, dy - dr * 0.55]], U * 0.026, '#c98a3e');
          const pth = Art.pathSampler([[lx0, my], [dx - dr * 0.4, my], [dx - dr * 0.2, my - dr * 1.08], [lx1 + U * 0.06, dy - dr * 1.1], [lx1 + U * 0.06, dy - dr * 0.55]], false, 16);
          ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 10; i++) { const p = pth.at(((t * 0.6 * bf * 3 * 0.25 + i / 10) % 1)); ctx.beginPath(); ctx.arc(p.x, p.y, U * 0.008, 0, TAU); ctx.fill(); }
          if (W > 560) Art.label(ctx, 'lichid de frână (nu se comprimă!)', Math.max(lx0, (lx0 + dx - dr) / 2), my + U * 0.28, { size: F, bg: LB }); else Art.label(ctx, 'lichid de frână', mx + mw * 0.6, my - U * 0.3, { size: F, bg: LB, tx: lx0 + U * 0.04, ty: my });
          /* disc ventilat + butuc */
          const spin = braking ? bv / 8 : 7; dots += dt * spin * (1 - bf * 0.7);
          const hot = heat; if (F3) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(dots); Art.ob(ctx, 'disc_f', 0, 0, dr * 2, dr * 2, { ay: 0.5 }); ctx.restore(); if (hot > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(dx, dy, dr * 0.56, dx, dy, dr * 1.02); g.addColorStop(0, 'rgba(255,60,10,0)'); g.addColorStop(0.3, 'rgba(255,80,16,' + 0.75 * hot + ')'); g.addColorStop(0.8, 'rgba(255,110,30,' + 0.85 * hot + ')'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, dr * 1.02, 0, TAU); ctx.fill(); ctx.restore(); } }
          const dcol = Art.mix('#a9b0bb', '#ff6a2a', hot * 0.85);
          if (!F3) { cut((c) => c.arc(dx, dy, dr, 0, TAU), hot > 0.03 ? dcol : '#c3cbd8', [dx - dr, dy - dr, dx + dr * 0.5, dy + dr]);
          ctx.save(); ctx.translate(dx, dy); ctx.rotate(dots); ctx.strokeStyle = 'rgba(47,33,64,0.35)'; ctx.lineWidth = IK.lw * 0.7; for (const rr of [0.58, 0.93]) { ctx.beginPath(); ctx.arc(0, 0, dr * rr, 0, TAU); ctx.stroke(); }
          for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r0 = dr * (k % 2 ? 0.69 : 0.82); ctx.fillStyle = '#2f2140'; ctx.beginPath(); ctx.arc(Math.cos(a) * r0, Math.sin(a) * r0, dr * 0.034, 0, TAU); ctx.fill(); }
          cut((c) => c.arc(0, 0, dr * 0.43, 0, TAU), '#3f9a94', [-dr * 0.4, -dr * 0.4, dr * 0.4, dr * 0.4]); cut((c) => c.arc(0, 0, dr * 0.14, 0, TAU), '#ffc23d', [-dr * 0.14, -dr * 0.14, dr * 0.14, dr * 0.14]);
          for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; cut((c) => c.arc(Math.cos(a) * dr * 0.28, Math.sin(a) * dr * 0.28, dr * 0.055, 0, TAU), '#fff3d6', [-dr * 0.3, -dr * 0.3, dr * 0.3, dr * 0.3]); }
          ctx.restore(); }
          /* etrier + plăcuțe */
          const gap = (14 - bf * 12) * U / 260, ex = dx + dr * 0.55, ew = U * 0.2;
          const PB = [ex, dy - dr * 0.5, ex + ew, dy + dr * 0.5], y1 = dy - dr * 0.12 - gap, y2 = dy + dr * 0.12 + gap;
          if (F3) { const pw = ew * 1.15, ph = U * 0.1; Art.ob(ctx, 'placuta', ex + ew * 0.3, y1 + U * 0.005, pw, 0, { ay: 1 }); ctx.save(); ctx.translate(ex + ew * 0.3, y2 - U * 0.005); ctx.scale(1, -1); Art.ob(ctx, 'placuta', 0, 0, pw, 0, { ay: 1 }); ctx.restore(); Art.ob(ctx, 'etrier', ex + ew * 0.72, dy, 0, (y2 - y1) + U * 0.46, { ay: 0.5 }); } else {
          cut((c) => { c.moveTo(ex - U * 0.02, y1 - U * 0.15); c.lineTo(ex + ew * 1.1, y1 - U * 0.15); c.quadraticCurveTo(ex + ew * 1.35, dy, ex + ew * 1.1, y2 + U * 0.15); c.lineTo(ex - U * 0.02, y2 + U * 0.15); c.lineTo(ex - U * 0.02, y2 + U * 0.07); c.lineTo(ex + ew * 0.72, y2 + U * 0.07); c.lineTo(ex + ew * 0.72, y1 - U * 0.07); c.lineTo(ex - U * 0.02, y1 - U * 0.07); c.closePath(); }, '#e8553c', PB);
          for (const q of [y1 - U * 0.11, y2 + U * 0.11]) cut((c) => c.arc(ex + ew * 0.85, q, U * 0.02, 0, TAU), '#ffc23d', PB);
          cut((c) => Art.roundRectPath(c, ex, y1 - U * 0.07, ew * 0.62, U * 0.07, U * 0.015), '#5a4a6a', PB); cut((c) => Art.roundRectPath(c, ex, y2, ew * 0.62, U * 0.07, U * 0.015), '#5a4a6a', PB);
          }
          Art.label(ctx, 'plăcuțe', ex + ew * 0.3, dy - dr - U * 0.08, { size: F, bg: LB, tx: ex + ew * 0.3, ty: dy - dr * 0.12 - gap - U * 0.05 });
          Art.label(ctx, 'disc', dx - dr * 0.1, dy + dr + U * 0.08, { size: F, bg: LB });
          if (hot > 0.25) Art.label(ctx, 'disc încins: ' + Math.round(100 + hot * 500) + '°C', dx - dr * 0.4, dy - dr - U * 0.08, { size: F, bg: LB, color: '#ffb07a' });
          /* multiplicare de forță */
          const mult = 4 * 6;
          Art.label(ctx, 'Forța ta ×' + mult + ' (pârghie ×4, pistoane ×6)', W / 2, api.cy - U + F * 1.4, { size: F, bg: LB, color: '#ffd166' });
          /* distanța de oprire */
          const bw = Math.min(W - 40, U * 1.8), bx = (W - bw) / 2, by = api.cy + U * 0.68;
          const maxD = 140;
          Art.text(ctx, 'distanța de oprire de la ' + bspeed + ' km/h: ' + (isFinite(stopD) ? fmt(stopD, 0) + ' m' : '∞ (nu frânezi)'), bx, by - F * 0.9, { size: F, align: 'left' });
          Art.meter(ctx, bx, by, bw, Math.max(10, U * 0.04), clamp(stopD / maxD, 0, 1), '#e8453a');
          if (braking || bdist > 0) Art.meter(ctx, bx, by + Math.max(14, U * 0.055), bw, Math.max(7, U * 0.025), clamp(bdist / maxD, 0, 1), '#4ade80');
          infoB.innerHTML = '<b>Viteza:</b> ' + fmt(bv * 3.6, 0) + ' km/h · <b>Parcurs:</b> ' + fmt(bdist, 0) + ' m · la dublarea vitezei, distanța crește de <b>4 ori</b>!';
        }
      }
      setMode('drive');
      return { frame: frame };
    }
  });
})();
