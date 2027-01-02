/* Modul: Panourile solare */
(function () {
  const A = window.Art;
  const TAU = Math.PI * 2;
  const txt = (ctx, s, x, y, o) => A.text(ctx, s, x, y, Object.assign({ halo: false }, o));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const mix = (a, b, t) => 'rgb(' + [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(t, 0, 1)))).join(',') + ')';
  const rrect = (ctx, x, y, w, h, r) => A.roundRectPath(ctx, x, y, w, h, r);

  defineModule({
    id: 'solar', title: 'Panourile solare', sub: 'Cum face soarele curent electric',
    start: function (api) {
      const ctx = api.ctx;
      let hour = 7, play = true, tilt = 0, tracker = false, cloud = 0, cloudOn = false, bat = 0.4, energy = 0, speed = 1, photons = [], hist = new Array(241).fill(null), lastDay = 0;
      let batShown = 0.4;
      const PMAX = 400, CAP = 1000, LOAD = 60;               // W vârf, Wh baterie, W consum casă
      const r1 = api.row('');
      const slH = api.slider(r1, { label: 'Ora din zi', min: 0, max: 24, step: 0.05, value: hour, fmt: (v) => { const h = Math.floor(v), m = Math.floor((v - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }, onInput: (v) => { hour = v; play = false; bP.innerHTML = '▶ Pornește ziua'; } });
      const bP = api.button(r1, '⏸ Pauză', () => { play = !play; bP.innerHTML = play ? '⏸ Pauză' : '▶ Pornește ziua'; });
      const r2 = api.row('');
      const slT = api.slider(r2, { label: 'Înclinarea panoului', min: -60, max: 60, step: 1, value: tilt, fmt: (v) => (v < -5 ? '← spre est ' : v > 5 ? 'spre vest → ' : 'drept ') + Math.abs(v) + '°', onInput: (v) => { tilt = v; } });
      const bTr = api.button(r2, '🔄 Urmărește soarele: NU', () => { tracker = !tracker; bTr.classList.toggle('on', tracker); bTr.innerHTML = '🔄 Urmărește soarele: ' + (tracker ? 'DA' : 'NU'); api.say(tracker ? 'Panoul se întoarce după soare tot timpul zilei și produce mai mult!' : 'Acum panoul stă pe loc. Încearcă să-l înclini singur spre soare!', 7000); });
      const bC = api.button(r2, '☁️ Nor', () => { cloudOn = !cloudOn; bC.classList.toggle('on', cloudOn); api.say(cloudOn ? 'Norii opresc o parte din lumină, deci panoul produce <b>mult mai puțin</b>.' : 'Cer senin!', 6000); });
      const info = document.createElement('div'); info.className = 'mod-readout'; r2.appendChild(info);
      api.say('Un <b>panou solar</b> e făcut din celule de siliciu. Când lumina (fotonii) lovește celula, <b>smulge electroni</b> și îi pune în mișcare: iese curent electric! Cu cât soarele bate mai drept pe panou, cu atât iese mai mult. Curentul încarcă o <b>baterie</b>, iar noaptea casa folosește bateria.', 16000);

      function sunAt(h) { const b = Math.PI * (h - 6) / 14; return { b: b, up: h > 6 && h < 20 }; }
      let effTiltS = 0;

      /* peisajul (dealuri, copaci) — desenat o dată, colorat de zi; noaptea se întunecă cu un strat peste */
      function land(hy) {
        const U = api.unit;
        return A.cached('sol-land-' + Math.round(hy), api.W, api.H, (c, w, h) => {
          A.land(c, 0, w, hy + 2, U / 300, 0, { shift: 700 }); A.field(c, 0, w, hy, h, U / 300, 0);
          /* câțiva copaci în depărtare */
          for (const [fx, s] of []) {
            const x = w * fx, th = U * 0.2 * s;
            c.fillStyle = '#5a4030'; c.fillRect(x - th * 0.05, hy - th * 0.35, th * 0.1, th * 0.35);
            const tg = c.createRadialGradient(x - th * 0.12, hy - th * 0.7, th * 0.05, x, hy - th * 0.6, th * 0.42); tg.addColorStop(0, '#6c9e58'); tg.addColorStop(1, '#3e6a3a'); c.fillStyle = tg;
            c.beginPath(); c.ellipse(x, hy - th * 0.62, th * 0.3, th * 0.38, 0, 0, TAU); c.fill();
          }
        });
      }
      const starField = () => A.cached('sol-stars', api.W, api.H, (c, w, h) => { let s = 17; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const r = rnd() < 0.85 ? 0.8 : 1.4; c.fillStyle = 'rgba(255,255,255,' + (0.4 + rnd() * 0.5) + ')'; c.beginPath(); c.arc(rnd() * w, rnd() * h * 0.6, r, 0, TAU); c.fill(); } });

      /* casa familiei: tencuială caldă, țigle solzi, ușă turcoaz; oamenii ies la geam */
      function house(hxl, hy, hw, hh, U, roofH) {
        const hx = hxl + hw / 2, LN = '#5a2c2c', lw = Math.max(1.5, U * 0.006);
        if (A.ob(ctx, 'casa', hx, hy + hw * 0.02, hw * 1.17)) { A.groundShadow(ctx, hx + hw * 0.05, hy + hw * 0.02, hw * 0.62, hw * 0.05, 0.3); return; }
        A.groundShadow(ctx, hx + hw * 0.05, hy, hw * 0.62, hw * 0.06, 0.4); ctx.lineJoin = 'round';
        A.cut(ctx, [[hxl + hw * 0.73, hy - hh - roofH * 0.95], [hxl + hw * 0.84, hy - hh - roofH * 0.95], [hxl + hw * 0.84, hy - hh], [hxl + hw * 0.73, hy - hh]], '#c98a5a', { t: 0, line: LN, lw });
        A.cut(ctx, [[hxl, hy - hh], [hxl + hw, hy - hh], [hxl + hw, hy], [hxl, hy]], '#ffe3ae', { t: 0, line: LN, lw, dark: 0.3 });
        ctx.fillStyle = '#c98a5a'; ctx.fillRect(hxl, hy - hh * 0.1, hw, hh * 0.1);
        const roof = [[hxl - hw * 0.09, hy - hh], [hx - hw * 0.2, hy - hh - roofH], [hx + hw * 0.2, hy - hh - roofH], [hxl + hw * 1.09, hy - hh]];
        A.cut(ctx, roof, '#d9573a', { t: 0, line: LN, lw }); ctx.save(); ctx.beginPath(); roof.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.clip(); ctx.strokeStyle = 'rgba(110,30,24,0.55)'; ctx.lineWidth = lw * 0.8;
        const q = roofH / 5; for (let r = 0; r < 5; r++) { ctx.beginPath(); for (let x = hxl - hw * 0.1 - (r % 2) * q / 2; x < hxl + hw * 1.1; x += q) { ctx.moveTo(x + q, hy - hh - roofH + r * q); ctx.arc(x + q / 2, hy - hh - roofH + r * q, q / 2, 0, Math.PI); } ctx.stroke(); } ctx.restore();
        const dw = hw * 0.17, dh = hh * 0.66, dx = hx - dw / 2; ctx.beginPath(); ctx.moveTo(dx, hy); ctx.lineTo(dx, hy - dh + dw / 2); ctx.arc(hx, hy - dh + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dx + dw, hy); ctx.closePath(); ctx.fillStyle = '#2f8f98'; ctx.fill(); A.grainFill(ctx, dx, 0, dx + dw, 0, { dark: 0.35 }); ctx.strokeStyle = LN; ctx.lineWidth = lw; ctx.stroke();
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(hx, hy - dh * 0.72, dw * 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.arc(dx + dw * 0.8, hy - dh * 0.4, dw * 0.07, 0, TAU); ctx.fill();
      }
      function windows(hxl, hy, hw, hh, lit, k, t) {
        if (A.obImg('casa')) { if (k > 0.01) A.ob(ctx, 'casa_n', hxl + hw / 2, hy + hw * 0.02, hw * 1.17, 0, { a: lit ? k : 0 }); return; }
        window.Fig.win(ctx, hxl + hw * 0.09, hy - hh * 0.72, hw * 0.21, hh * 0.4, { lit: lit ? k : 0, t, who: { age: 'child', hair: '#8a4a22', seed: 1 }, shirt: '#4a9a58' });
        window.Fig.win(ctx, hxl + hw * 0.7, hy - hh * 0.72, hw * 0.21, hh * 0.4, { lit: lit ? k : 0, t, who: { age: 'old', seed: 3 }, shirt: '#7a4fb0' });
      }
      /* panou solar realist (cadru de aluminiu, celule albastre, sticlă) — centrat, rotit cu înclinarea */
      function panel(pw, ph, P) {
        ctx.fillStyle = '#5b6272'; ctx.fillRect(-pw / 2 + 2, ph / 2, pw - 4, 3);
        const fr = Math.max(2, ph * 0.12);
        rrect(ctx, -pw / 2, -ph / 2, pw, ph, 2); const fg = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2); fg.addColorStop(0, '#e6eaf0'); fg.addColorStop(1, '#9aa3b2'); ctx.fillStyle = fg; ctx.fill();
        const cx0 = -pw / 2 + fr, cy0 = -ph / 2 + fr, cw = pw - 2 * fr, chh = ph - 2 * fr;
        const cg = ctx.createLinearGradient(0, cy0, 0, cy0 + chh); cg.addColorStop(0, '#2b4a9a'); cg.addColorStop(1, '#14275e'); ctx.fillStyle = cg; ctx.fillRect(cx0, cy0, cw, chh);
        const nc = 10, nr = 2;
        ctx.strokeStyle = 'rgba(200,215,240,0.55)'; ctx.lineWidth = 1;
        for (let k = 1; k < nc; k++) { ctx.beginPath(); ctx.moveTo(cx0 + cw * k / nc, cy0); ctx.lineTo(cx0 + cw * k / nc, cy0 + chh); ctx.stroke(); }
        for (let k = 1; k < nr; k++) { ctx.beginPath(); ctx.moveTo(cx0, cy0 + chh * k / nr); ctx.lineTo(cx0 + cw, cy0 + chh * k / nr); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(160,180,220,0.25)'; ctx.lineWidth = 0.6; for (let k = 0; k < nc * 3; k++) { const x = cx0 + cw * (k + 0.5) / (nc * 3); ctx.beginPath(); ctx.moveTo(x, cy0); ctx.lineTo(x, cy0 + chh); ctx.stroke(); }
        /* reflexia cerului pe sticlă + strălucire când produce */
        ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.moveTo(cx0 + cw * 0.08, cy0); ctx.lineTo(cx0 + cw * 0.3, cy0); ctx.lineTo(cx0 + cw * 0.22, cy0 + chh); ctx.lineTo(cx0, cy0 + chh); ctx.closePath(); ctx.fill();
        if (P > 5) { ctx.fillStyle = 'rgba(255,250,200,' + clamp(P / PMAX, 0, 1) * 0.35 + ')'; ctx.fillRect(cx0, cy0, cw, chh); }
      }
      function battery(bx, by, bw, bh, lv) {
        if (A.ob(ctx, 'baterie_perete', bx, by + bh * 0.5, 0, bh * 1.35)) {
          /* nivelul: un ecran cu zece trepte pe fața bateriei */
          const q = bh * 1.35, w0 = bw * 0.5, x0 = bx - w0 * 0.34, y0 = by + bh * 0.5 - q * 0.16, h0 = q * 0.44, c0 = lv > 0.5 ? '#3cc46a' : lv > 0.2 ? '#e8c23a' : '#e2533e'; rrect(ctx, x0, y0 - h0, w0, h0, 4); ctx.fillStyle = '#10151c'; ctx.fill();
          for (let i = 0; i < 10; i++) { const on = clamp(lv * 10 - i, 0, 1); ctx.fillStyle = '#25303c'; ctx.fillRect(x0 + w0 * 0.12, y0 - h0 * (0.05 + (i + 1) * 0.09) + 1, w0 * 0.76, h0 * 0.07); if (on > 0) { ctx.globalAlpha = on; ctx.fillStyle = c0; ctx.fillRect(x0 + w0 * 0.12, y0 - h0 * (0.05 + (i + 1) * 0.09) + 1, w0 * 0.76, h0 * 0.07); ctx.globalAlpha = 1; } }
          return;
        }
        A.groundShadow(ctx, bx, by + bh / 2, bw * 0.7, bw * 0.08, 0.4);
        /* bornele */
        A.cylinder(ctx, bx - bw * 0.3, by - bh / 2 - bh * 0.1, bw * 0.16, bh * 0.12, '#c7ccd6', true);
        A.cylinder(ctx, bx + bw * 0.14, by - bh / 2 - bh * 0.1, bw * 0.16, bh * 0.12, '#c7ccd6', true);
        /* carcasa */
        rrect(ctx, bx - bw / 2, by - bh / 2, bw, bh, bw * 0.1);
        const g = ctx.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); g.addColorStop(0, '#2f8f98'); g.addColorStop(0.3, '#3fa6ae'); g.addColorStop(1, '#1f6a74'); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.stroke();
        /* fereastra cu nivelul (animat lin) */
        const wx = bx - bw * 0.36, wy = by - bh * 0.32, ww = bw * 0.72, wh = bh * 0.62;
        rrect(ctx, wx, wy, ww, wh, 4); ctx.fillStyle = '#0d1118'; ctx.fill();
        const col = lv > 0.5 ? '#3cc46a' : lv > 0.2 ? '#e8c23a' : '#e2533e';
        if (lv > 0.005) { ctx.save(); rrect(ctx, wx, wy, ww, wh, 4); ctx.clip(); const fy = wy + wh * (1 - lv); const lg = ctx.createLinearGradient(wx, 0, wx + ww, 0); lg.addColorStop(0, A.shade(col, -0.2)); lg.addColorStop(0.5, A.shade(col, 0.15)); lg.addColorStop(1, A.shade(col, -0.25)); ctx.fillStyle = lg; ctx.fillRect(wx, fy, ww, wh); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(wx, fy, ww, 2); ctx.restore(); }
        /* fulger desenat */
        ctx.save(); ctx.translate(bx, wy + wh * 0.5); const s = wh * 0.3; ctx.lineCap = 'round'; for (const q of [-1, 1]) { ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(q * s, -s * 0.2, s * 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#22162c'; ctx.beginPath(); if (lv < 0.12) ctx.rect(q * s - s * 0.3, -s * 0.24, s * 0.6, s * 0.12); else ctx.arc(q * s, -s * 0.15, s * 0.24, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = s * 0.17; ctx.beginPath(); if (lv < 0.2) ctx.arc(0, s * 1.15, s * 0.45, 1.2 * Math.PI, 1.8 * Math.PI); else ctx.arc(0, s * 0.35, s * 0.55, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore();
      }

      function frame(dt, t) {
        if (play) { hour += dt * 0.9 * speed; if (hour >= 24) { hour -= 24; hist.fill(null); energy = 0; } slH.set(hour); }
        const U = api.unit, W = api.freeW, cx = api.cx, H = api.H;
        const sn = sunAt(hour), b = sn.b;
        const effTilt = tracker ? clamp(Math.round((b - Math.PI / 2) * 180 / Math.PI), -60, 60) : tilt; if (tracker) slT.set(effTilt);
        effTiltS = A.damp(effTiltS, effTilt, 8, dt);
        cloud += ((cloudOn ? 1 : 0) - cloud) * Math.min(1, dt * 1.5);
        const light = sn.up ? Math.max(0, Math.sin(b)) : 0;                         // intensitatea lumii (dimineața/seara mai slabă)
        const inc = sn.up ? Math.max(0, Math.sin(b - effTilt * Math.PI / 180)) : 0;  // cât de drept bate soarele pe panou
        const P = PMAX * inc * Math.pow(light, 0.4) * (1 - 0.82 * cloud);
        const hrs = dt * 0.9 * speed * (play ? 1 : 0);
        bat = clamp(bat + (P - LOAD) * hrs / CAP, 0, 1); energy += P * hrs;
        batShown = A.damp(batShown, bat, 6, dt);
        hist[Math.round(hour * 10)] = P;
        /* cer: noapte → răsărit (cald) → zi — culorile comune ale scenelor în aer liber (Art.SCENE night/dusk/day) */
        const SN = A.SCENE.night.map(A.hex), SD = A.SCENE.dusk.map(A.hex), SY = A.SCENE.day.map(A.hex);
        const day = clamp(Math.sin(b) * 1.4 + 0.1, 0, 1), dusk = sn.up ? clamp(1 - Math.abs(Math.sin(b)) * 3.2, 0, 1) : 0;
        const ingust = W < 640, hy = api.cy + U * (ingust ? 0.24 : 0.42);
        const sky = ctx.createLinearGradient(0, 0, 0, hy);
        sky.addColorStop(0, mix(mix2(SN[0], SD[0], dusk), SY[0], day)); sky.addColorStop(1, mix(mix2(SN[1], SD[1], dusk), SY[1], day));
        ctx.fillStyle = sky; ctx.fillRect(0, 0, api.W, hy + 2);
        if (day < 0.6) { ctx.save(); ctx.globalAlpha = 1 - day / 0.6; ctx.drawImage(starField(), 0, 0, api.W, api.H); ctx.restore(); }
        if (!sn.up) { const mx = W * 0.8, my = api.cy - U * 0.55, mr = clamp(U * 0.06, 12, 24); ctx.fillStyle = '#ece8d8'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(160,155,140,0.35)'; for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.16], [-0.05, 0.4, 0.12]]) { ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, TAU); ctx.fill(); } }
        /* soarele pe arc */
        const sxp = lerp(W * 0.06, W * 0.94, (hour - 6) / 14), syp = hy - Math.sin(b) * U * (ingust ? 1.15 : 0.95), sr = clamp(U * 0.07, 14, 30);
        if (sn.up) {
          A.glow(ctx, sxp, syp, sr * 3, '#ffe9a0', 0.35 * (1 - cloud * 0.7));
          A.star(ctx, sxp, syp, sr * 1.15, t, dusk > 0.3 ? ['#ffb04a', '#f5862c', '#f5862c', '#e8553c'] : ['#ffd84a', '#ffb33c', '#ffb33c', '#f58a2c'], { len: 0.8, face: true });
        }
        /* nori */
        if (cloud > 0.02) for (let i = 0; i < 5; i++) { const cxp = ((t * 10 * (0.6 + i * 0.2) + i * W * 0.3) % (W * 1.3)) - W * 0.15, cyp = api.cy - U * 0.7 + (i % 3) * 22; A.cloud(ctx, cxp + 50, cyp, 34 + (i % 3) * 8, 0.92 * cloud); }
        /* peisaj + casă, întunecate noaptea */
        ctx.drawImage(land(hy), 0, 0, api.W, api.H);
        const hx = cx - U * 0.15, hw = U * 1.06, hh = U * 0.5, hxl = hx - hw / 2, roofH = U * 0.3;
        house(hxl, hy, hw, hh, U, roofH);
        const dark = (1 - day) * 0.55;
        if (dark > 0.01) { ctx.fillStyle = 'rgba(8,12,34,' + dark + ')'; ctx.fillRect(0, 0, api.W, H); }
        /* geamuri: se aprind când bateria dă lumină */
        const lit = (!sn.up || P < LOAD) && bat > 0.01 || P > LOAD * 0.5;
        windows(hxl, hy, hw, hh, lit, clamp(dark * 2, 0.35, 1), t);
        /* panoul pe acoperiș, pe un suport */
        const px = hx, py = hy - hh - roofH - U * 0.1, pw = U * 0.72, ph = clamp(U * 0.085, 16, 34);
        ctx.fillStyle = '#5b6272'; ctx.fillRect(px - 4, py + 4, 8, hy - hh - roofH - py);
        ctx.save(); ctx.translate(px, py); ctx.rotate(effTiltS * Math.PI / 180); panel(pw, ph, P); ctx.restore();
        A.sphere(ctx, px, py, 4, '#9aa3b2', { rim: false });
        /* fotoni de la soare la panou (lumina explică fenomenul) */
        if (sn.up && light > 0.05 && Math.random() < dt * (30 * light * (1 - 0.8 * cloud))) photons.push({ k: 0 });
        photons = sn.up ? photons.filter((p) => { p.k += dt * 0.9; return p.k < 1; }) : [];
        ctx.save(); ctx.lineCap = 'round';
        for (const p of photons) { const x = lerp(sxp, px, p.k), y = lerp(syp, py, p.k), x2 = lerp(sxp, px, Math.max(0, p.k - 0.04)), y2 = lerp(syp, py, Math.max(0, p.k - 0.04)); ctx.strokeStyle = 'rgba(255,214,90,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); }
        ctx.restore();
        /* cabluri: panou → baterie → casă, cu electroni */
        const bw = clamp(U * 0.27, 44, 110), bh = bw * 0.9, bx = hx + hw * 0.76, by = hy + bh * 0.55;
        const cab = [[px, py + 8], [px, hy - hh - 4], [hxl + hw + 4, hy - hh - 4], [hxl + hw + 4, hy + 10], [bx - bw * 0.22, by - bh / 2 - bh * 0.08]];
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(cab[0][0], cab[0][1]); for (let i = 1; i < cab.length; i++) ctx.lineTo(cab[i][0], cab[i][1]);
        ctx.strokeStyle = '#151820'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#3a3f4c'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        if (P > 5) { ctx.fillStyle = '#7ec8ff'; ctx.strokeStyle = '#1f4f80'; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { const u = (((i / 6 + t * 0.5 * (0.3 + P / PMAX)) % 1)); const y = u < 0.5 ? lerp(py + 8, hy - hh - 4, u * 2) : lerp(hy - hh - 4, hy + 10, (u - 0.5) * 2); ctx.beginPath(); ctx.arc(u < 0.5 ? px : hxl + hw + 4, y, 3, 0, TAU); ctx.fill(); ctx.stroke(); } }
        /* baterie */
        battery(bx, by, bw, bh, clamp(batShown, 0, 1));
        const lab = A.labelSize(U);
        A.label(ctx, 'baterie ' + Math.round(bat * 100) + '%', bx, by + bh / 2 + lab * 1.3, { size: lab, bg: A.LABEL_BG, color: '#fff', weight: 700 });
        A.label(ctx, 'panou solar', px, py - ph - lab, { size: lab, bg: A.LABEL_BG });
        /* grafic: puterea produsă în timpul zilei */
        const gw = Math.min(W - 30, 360, ingust ? 1e9 : Math.max(190, px - lab * 4 - 30)), gx = 14, gh = ingust ? 34 : 52, gy = ingust ? Math.min(H, api.cy + U + 8) - gh - 30 : api.cy - U + 8;   /* pe telefon graficul stă jos, sub casă */
        A.panel(ctx, gx, gy, gw, gh + 24, { r: 10, bg: 'rgba(10,16,36,0.82)' });
        const ix = gx + 8, iw = gw - 16, iy = gy + 6, ih = gh - 6;
        ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ix, iy + ih); ctx.lineTo(ix + iw, iy + ih); ctx.stroke();
        const ag = ctx.createLinearGradient(0, iy, 0, iy + ih); ag.addColorStop(0, 'rgba(255,209,102,0.7)'); ag.addColorStop(1, 'rgba(255,209,102,0.15)'); ctx.fillStyle = ag;
        ctx.beginPath(); ctx.moveTo(ix, iy + ih); for (let i = 0; i <= 240; i++) { const v = hist[i]; if (v !== null) ctx.lineTo(ix + iw * i / 240, iy + ih - ih * clamp(v / PMAX, 0, 1)); } ctx.lineTo(ix + iw * Math.round(hour * 10) / 240, iy + ih); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ix + iw * hour / 24, iy); ctx.lineTo(ix + iw * hour / 24, iy + ih); ctx.stroke();
        txt(ctx, 'puterea produsă azi (0–24 h)', ix, gy + gh + 13, { size: Math.max(12, A.fs(U, 0.038, 12)), align: 'left', color: 'rgba(235,240,255,0.85)', weight: 600 });
        info.innerHTML = '<b>Putere:</b> ' + fmt(P, 0) + ' W · <b>Produs azi:</b> ' + fmt(energy, 0) + ' Wh · <b>Baterie:</b> ' + Math.round(bat * 100) + '% · casa consumă ' + LOAD + ' W' + (P < 5 && !sn.up ? ' · <i>noaptea casa folosește bateria</i>' : '');
      }
      /* amestec RGB care întoarce tot tablou (pentru amestecuri în lanț) */
      function mix2(a, b, t) { return [0, 1, 2].map((i) => lerp(a[i], b[i], clamp(t, 0, 1))); }
      return { frame: frame };
    }
  });
})();
