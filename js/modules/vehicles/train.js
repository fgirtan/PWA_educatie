/* Modul: Trenul — locomotivă electrică detaliată, catenară, roți conice */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const TAU = Math.PI * 2, Fig = window.Fig;

  /* roată de tren (vedere laterală): bandaj cu buză, disc cu găuri, butuc */
  function railWheel(ctx, x, y, r, ang) {
    ctx.beginPath(); ctx.arc(x, y, r * 1.12, 0, TAU); ctx.fillStyle = Fig.INK; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.96, 0, TAU); ctx.fillStyle = '#aeb9c6'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r * 0.76, 0, TAU); ctx.fillStyle = '#e8553c'; ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.13, 0, TAU); ctx.fillStyle = '#23272e'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, TAU); ctx.fillStyle = '#8a929e'; ctx.fill();
    ctx.fillStyle = '#d0d5dd'; ctx.fillRect(-r * 0.05, -r * 0.24, r * 0.1, r * 0.2);
    ctx.restore();
  }
  function bogie(ctx, x, ang, r, col) {
    const w = 46;
    railWheel(ctx, x - w / 2, -r, r, ang); railWheel(ctx, x + w / 2, -r, r, ang);
    ctx.beginPath(); Art.roundRectPath(ctx, x - w / 2 - r * 0.9, -r * 1.55, w + r * 1.8, r * 0.75, 4); ctx.fillStyle = '#4a4058'; ctx.fill(); Fig.line(ctx, 1.4);
    ctx.fillStyle = '#5a616c'; [x - w / 2, x + w / 2].forEach((ax) => { ctx.beginPath(); ctx.arc(ax, -r, r * 0.3, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 2.5; for (const sx of [x - 7, x + 7]) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const yy = -r * 1.55 - k * 0.9; ctx.lineTo(sx + (k % 2 ? 3 : -3), yy); } ctx.stroke(); }
  }
  function wagon(ctx, x0, len, wheelAng) {
    const top = -96, bot = -34, t = performance.now() / 1000;
    /* vagonul: acoperiș crem, caroserie turcoaz, călători la geamuri */
    Fig.box(ctx, x0 + 6, top - 5, len - 12, 14, 7, '#fff3d6', 1.6);
    Fig.box(ctx, x0, top + 4, len, bot - top - 4, 9, '#2f8f98', 1.8);
    ctx.fillStyle = '#ffc23d'; ctx.fillRect(x0 + 1.5, -50, len - 3, 5); ctx.fillStyle = '#1f6a76'; ctx.fillRect(x0 + 1.5, -44, len - 3, 9);
    const P = [[0, 'child', '#4a2530', '#ffc23d'], [1, 'adult', '#a8562a', '#e8553c'], [2, 'old', null, '#5a86c9'], [3, 'child', '#c98a3a', '#e07a9a']], off = Math.round(Math.abs(x0)) % 3;
    for (let i = 0; i < 4; i++) { const wx = x0 + 26 + i * 25.5, p = P[(i + off) % 4]; Fig.pane(ctx, (q) => Art.roundRectPath(q, wx, -84, 21, 25, 6), t, { x: wx + 10.5, y: -69.5, r: 8.2, shirt: p[3], o: { age: p[1], hair: p[2] || undefined, seed: i + off * 4, look: [0.3, 0] } }, { lw: 1.6 }); }
    for (const dx of [x0 + 5, x0 + len - 19]) { Fig.box(ctx, dx, -86, 14, 50, 4, '#47aab0', 1.4); ctx.fillStyle = '#bfe6f2'; Art.roundRectPath(ctx, dx + 3.5, -81, 7, 14, 2.5); ctx.fill(); }
    ctx.fillStyle = Fig.INK; ctx.fillRect(x0 + 4, bot, len - 8, 5);
    bogie(ctx, x0 + 32, wheelAng, 11); bogie(ctx, x0 + len - 32, wheelAng, 11);
  }

  /* ============================================================
     3) TRENUL
     ============================================================ */
  defineModule({
    id: 'train', title: 'Trenul', sub: 'Locomotiva electrică și roțile pe șină',
    start: function (api) {
      const ctx = api.ctx;
      let mode = 'loc', thr = 0.35, brake = false, v = 0, dist = 0, wheelAng = 0, flow = 0, energy = 0;
      let off = 0, offV = 0, curve = false, dragging = false, wt = 0, panto = 1, pantoT = 1;
      const bs = {};
      const rm = api.row('');
      [['loc', '🚆 Locomotiva'], ['wheel', '🛞 Roțile pe șină']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const rl = api.row(''), rw = api.row('');
      api.slider(rl, { label: 'Accelerație', min: 0, max: 1, step: 0.01, value: thr, fmt: (x) => Math.round(x * 100) + '%', onInput: (x) => { thr = x; } });
      const bB = api.button(rl, '🛑 Frână', () => { brake = !brake; bB.classList.toggle('on', brake); bB.innerHTML = brake ? '🛑 Frână: ACTIVĂ' : '🛑 Frână'; if (brake) api.say('<b>Frâna electrică (recuperare):</b> motoarele devin generatoare și trimit curent înapoi în rețea! Trenul încetinește și produce energie.', 9000); });
      const bP = api.button(rl, '⬇️ Coboară pantograful', () => { pantoT = pantoT ? 0 : 1; bP.classList.toggle('on', !pantoT); bP.innerHTML = pantoT ? '⬇️ Coboară pantograful' : '⬆️ Ridică pantograful'; api.say(pantoT ? 'Pantograful se ridică și atinge din nou <b>firul de contact</b>: curentul ajunge la motoare și trenul poate accelera.' : 'Pantograful s-a <b>coborât</b> și nu mai atinge firul: <b>nu mai vine curent</b>! Motoarele se opresc, iar trenul merge doar din inerție și încetinește. Mecanicul coboară pantograful când trenul stă la depou sau când trece pe o porțiune fără fir.', 12000); });
      const info = document.createElement('div'); info.className = 'mod-readout'; rl.appendChild(info);
      const bCu = api.button(rw, '↪️ Intră în curbă', () => { curve = !curve; bCu.classList.toggle('on', curve); bCu.innerHTML = curve ? '↪️ În curbă (apasă ca să ieși)' : '↪️ Intră în curbă'; if (curve) api.say('În curbă, roata din exterior trebuie să parcurgă un drum mai lung. Roțile sunt <b>conice</b>: cea din exterior se sprijină pe un diametru mai mare și merge mai repede — trenul se ia singur după curbă!', 12000); });
      const MSG = {
        loc: 'Locomotiva electrică ia curent din <b>firul de contact</b> (catenară), prin <b>pantograf</b>. Un transformator coboară tensiunea (25.000 V → câteva sute), apoi <b>motoarele de tracțiune</b> învârt roțile. Trage de glisor ca să accelerezi!',
        wheel: 'O osie are două roți conice legate rigid. <b>Trage cu degetul</b> osia lateral: roata unde ajunge pe un diametru mai mare avansează mai mult și o readuce la centru. Așa nu au nevoie trenurile de volan!'
      };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rl.style.display = m === 'loc' ? '' : 'none'; rw.style.display = m === 'wheel' ? '' : 'none'; api.say(MSG[m], 14000); api.layout(); }
      api.pointer({
        down: (x, y) => { if (mode === 'wheel') { dragging = true; off = clamp((x - api.cx) / (api.unit * 0.9), -1, 1); offV = 0; } },
        move: (x, y) => { if (mode === 'wheel' && dragging) off = clamp((x - api.cx) / (api.unit * 0.9), -1, 1); },
        up: () => { dragging = false; }
      });
      setMode('loc');
      const VL = [-0.62, 0.10, 36, 1.5, 3.0, 0], VO = [0, 0.14, 7.4, 0, 0.75, 0];
      const WIRE = -178;                      // înălțimea firului de contact (unități locale)

      function drawLoco(x, y, sc, powered, t) {
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
        /* vagoane */
        wagon(ctx, -332, 150, wheelAng); wagon(ctx, -174, 150, wheelAng);
        ctx.fillStyle = '#2a2d33'; ctx.fillRect(-184, -46, 12, 6); ctx.fillRect(-26, -46, 10, 6);
        /* echipament pe acoperiș */
        ctx.beginPath(); Art.roundRectPath(ctx, 60, -104, 70, 10, 3); Art.volumeFill(ctx, 0, -104, 0, -94, '#8d96a3');
        for (const ix of [18, 70, 112]) { ctx.fillStyle = '#c47a3a'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(ix, -97 - k * 3, 4, 1.6, 0, 0, TAU); ctx.fill(); } }
        /* pantograful (un singur braț articulat), atinge firul */
        const baseX = 30, baseY = -100, topY = lerp(baseY - 9, WIRE + 3, panto), h = baseY - topY, Lk = (baseY - WIRE - 3) * 0.56;
        const kneeY = baseY - h / 2, kneeX = baseX + Math.sqrt(Math.max(0, Lk * Lk - (h / 2) * (h / 2)));
        ctx.lineCap = 'round'; ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(baseX, baseY); ctx.lineTo(kneeX, kneeY); ctx.lineTo(baseX + 6, topY + 4); ctx.stroke();
        ctx.strokeStyle = '#6d747f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(baseX + 8, baseY); ctx.lineTo(kneeX - 4, kneeY + 6); ctx.stroke();
        ctx.fillStyle = '#3a3f47'; ctx.beginPath(); ctx.arc(kneeX, kneeY, 3.5, 0, TAU); ctx.fill();
        ctx.beginPath(); Art.roundRectPath(ctx, baseX - 14, topY, 40, 5, 2.5); ctx.fillStyle = '#2a2d33'; ctx.fill(); ctx.fillStyle = '#c9a24a'; ctx.fillRect(baseX - 10, topY, 32, 2);
        ctx.fillStyle = '#4b525d'; ctx.fillRect(baseX - 8, baseY - 2, 18, 6);
        if (powered) { ctx.strokeStyle = 'rgba(190,225,255,0.95)'; ctx.lineWidth = 1.5; const sp = (t * 7) % 1; if (sp < 0.45) { for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k - 1) * 0.9 + Math.sin(t * 23 + k) * 0.3; ctx.beginPath(); ctx.moveTo(baseX + 6, topY); ctx.lineTo(baseX + 6 + Math.cos(a) * 7, topY + Math.sin(a) * 7 - 1); ctx.stroke(); } } }
        /* locomotiva: bot rotunjit, mustață crem, mecanic în cabină */
        const loc = () => { ctx.beginPath(); ctx.moveTo(-18, -32); ctx.lineTo(-18, -84); ctx.quadraticCurveTo(-18, -96, -6, -96); ctx.lineTo(134, -96); ctx.bezierCurveTo(166, -96, 190, -72, 194, -40); ctx.quadraticCurveTo(194, -32, 186, -32); ctx.closePath(); };
        loc(); ctx.fillStyle = '#e8553c'; ctx.fill(); ctx.save(); ctx.clip();
        ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(-20, -56); ctx.lineTo(120, -56); ctx.quadraticCurveTo(160, -56, 200, -38); ctx.lineTo(200, -28); ctx.quadraticCurveTo(150, -46, 118, -46); ctx.lineTo(-20, -46); ctx.fill();
        ctx.fillStyle = '#b53a2c'; ctx.fillRect(-20, -40, 220, 10); loc(); Art.grainFill(ctx, 20, -96, 110, -10, { dark: 0.32, light: 0.3 }); ctx.restore();
        loc(); Fig.line(ctx, 2.2);
        Fig.pane(ctx, (q) => { q.moveTo(128, -88); q.quadraticCurveTo(156, -88, 172, -62); q.lineTo(128, -62); q.closePath(); }, t, { x: 142, y: -71, r: 10.5, shirt: '#26406e', o: { age: 'adult', hair: '#4a2530', look: [0.8, 0], seed: 7 } }, { glint: [158, -90, 5, 30] });
        ctx.fillStyle = '#26406e'; ctx.beginPath(); ctx.ellipse(142, -82, 11, 4.5, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(140, -83, 16, 2.6);
        Fig.box(ctx, 106, -87, 15, 48, 4, '#f0745c', 1.5); ctx.fillStyle = '#bfe6f2'; Art.roundRectPath(ctx, 109.5, -82, 8, 14, 2.5); ctx.fill();
        for (const gx of [-8, 28, 64]) { Fig.box(ctx, gx, -87, 29, 24, 5, '#b53a2c', 1.4); ctx.strokeStyle = '#ff9a7c'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(gx + 5, -81.5 + k * 4.6); ctx.lineTo(gx + 24, -81.5 + k * 4.6); } ctx.stroke(); }
        ctx.beginPath(); ctx.arc(183, -52, 6, 0, TAU); ctx.fillStyle = '#ffdc6a'; ctx.fill(); Fig.line(ctx, 2);
        Fig.box(ctx, 190, -40, 9, 8, 2, '#4a4058', 1.2); Fig.box(ctx, -27, -40, 10, 8, 2, '#4a4058', 1.2); ctx.fillStyle = Fig.INK; ctx.fillRect(-14, -34, 198, 6);
        /* boghiuri cu roți (pozițiile vechi ale roților) */
        bogie(ctx, 31, wheelAng, 14, '#33373e'); bogie(ctx, 133, wheelAng, 14, '#33373e');
        ctx.restore();
      }

      const G = api.scena('tren');
      function sfat(steer, cx, cy, U, F) {
          Art.text(ctx, Math.abs(off) < 0.03 ? 'osia e centrată: roți egale ✓' : (steer > 0 ? 'roata dreaptă e mai rapidă → osia virează la stânga' : 'roata stângă e mai rapidă → osia virează la dreapta'), cx, cy - U * 0.85, { size: api.W < 500 ? Math.max(13, F * 0.9) : F * 1.05, color: '#ffd166' });
          Art.text(ctx, curve ? 'în curbă: osia se ia singură după șine' : 'trage osia lateral cu degetul', cx, cy - U * 0.85 + F * 1.6, { size: Math.max(12, F * 0.9), color: 'rgba(255,255,255,0.75)' });
      }
      function frame(dt, t) {
        const U = api.unit, F = Art.labelSize(U), LB = Art.LABEL_BG;
        if (mode === 'loc') {
          /* fizică simplă (neschimbată) */
          panto = Art.damp(panto, pantoT, 3, dt); const live = panto > 0.97, thrE = live ? thr : 0;
          const acc = brake ? -9 : thrE * 5.5;
          v = clamp(v + (acc - v * 0.012 * (1 + v * 0.01)) * dt * 6, 0, 180);
          if (brake && v < 0.3) v = 0;
          dist += v * dt * 2.2; wheelAng += v * dt * 0.09;
          const pw = brake ? (live ? -v * 12 : 0) : thrE * 5200 * (1 - v / 220);
          energy = clamp(energy + pw * dt / 3600, -1e9, 1e9);
          const W = api.W, H = api.H, gy = api.cy + U * 0.55;
          const FW = api.freeW, sc = clamp(Math.min(FW / 600, U / 215), 0.5, 1.7), tx = FW * 0.62;
          const powered = live && thr > 0.05 && !brake && v > 1;
          if (!G.desen(dt, (c) => { c.stare({ v: v / 3.6, thr: thr, fr: brake ? 1 : 0, pu: panto, off: null, cb: 0 }); return { pas: 5, v: VL }; })) {
          /* cer + dealuri îndepărtate (parallax lent) */
          Art.skyFill(ctx, 'train', W, gy, H);
          Art.land(ctx, 0, W, gy + 2, U / 300, dist * 1.0, { pal: 'amurg', shift: 500 }); Art.field(ctx, 0, W, gy, H, U / 300, dist * 1.1, { top: '#6b8f68', bot: '#35584f' });
          /* terasament, traverse, șine */
          ctx.fillStyle = '#9a9387'; ctx.beginPath(); ctx.moveTo(0, gy - 2 * sc); ctx.lineTo(W, gy - 2 * sc); ctx.lineTo(W, gy + 16 * sc); ctx.lineTo(0, gy + 16 * sc); ctx.closePath(); ctx.fill();
          const sp = 22 * sc; for (let x = -((dist * 1.0) % sp); x < W; x += sp) { ctx.fillStyle = '#6a5640'; ctx.fillRect(x, gy + 2 * sc, 13 * sc, 5 * sc); }
          ctx.fillStyle = '#5b616b'; ctx.fillRect(0, gy - 1 * sc, W, 4 * sc); ctx.fillStyle = '#d5dae1'; ctx.fillRect(0, gy - 1 * sc, W, 1.2 * sc);
          /* catenara: stâlpi, fir purtător, pendule, fir de contact */
          const wy = gy + WIRE * sc, my = wy - 22 * sc, per = 320 * sc, x0 = -((dist * 1.0) % per) - per;
          for (let x = x0; x < W + per; x += per) {
            ctx.fillStyle = '#7d858f'; ctx.fillRect(x - 3 * sc, my - 14 * sc, 6 * sc, gy - my + 14 * sc);
            ctx.fillStyle = '#5e656e'; ctx.fillRect(x - 3 * sc, my - 12 * sc, 34 * sc, 3 * sc);
            ctx.strokeStyle = '#4a5058'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 30 * sc, my - 10 * sc); ctx.lineTo(x + 30 * sc, wy); ctx.stroke();
            ctx.strokeStyle = '#3a3f46'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 30 * sc, my - 10 * sc); ctx.quadraticCurveTo(x + 30 * sc + per / 2, my + 14 * sc, x + 30 * sc + per, my - 10 * sc); ctx.stroke();
            for (let k = 1; k < 6; k++) { const u = k / 6, dx = x + 30 * sc + per * u, dyy = my - 10 * sc + 4 * u * (1 - u) * 24 * sc * 0.5 * 2; ctx.beginPath(); ctx.moveTo(dx, dyy); ctx.lineTo(dx, wy); ctx.stroke(); }
          }
          ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(W, wy); ctx.stroke();
          /* tren */
          Art.groundShadow(ctx, tx - 70 * sc, gy + 2 * sc, 270 * sc, 6 * sc, 0.3);
          drawLoco(tx, gy - 1 * sc, sc, powered, t);
          }
          /* diagrama fluxului de energie (sus-stânga) */
          const dx0 = 12, dy0 = api.cy - U + 6, bw = Math.min(api.freeW - 24, Math.max(320, U * 1.6)), bh = F * (bw < 470 ? 4.4 : 3.9);
          Art.panel(ctx, dx0, dy0, bw, bh, { r: 12 });
          const small = bw < 470;
          const names = ['Fir de contact', 'Pantograf', 'Transformator', 'Motoare', 'Roți'], nodes = names.map((n, i) => dx0 + F * 3.4 + (bw - F * 6.8) * i / 4);
          flow += dt * (brake ? -1 : 1) * Math.min(1, (thrE * (brake ? 0 : 1) + (brake ? Math.min(1, v / 60) : 0)) * 1.2) * 1.2;
          const ly = dy0 + bh * 0.36;
          ctx.strokeStyle = '#4a5a88'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(nodes[0], ly); ctx.lineTo(nodes[4], ly); ctx.stroke();
          const active = live && (brake ? v > 1 : thr > 0.02);
          if (active) for (let i = 0; i < 14; i++) { const u = (((i / 14 + flow * 0.35) % 1) + 1) % 1; ctx.fillStyle = brake ? '#7dffb0' : '#ffd166'; ctx.beginPath(); ctx.arc(lerp(nodes[0], nodes[4], u), ly, 3.4, 0, TAU); ctx.fill(); }
          names.forEach((n, i) => { ctx.fillStyle = '#c9d6ff'; ctx.beginPath(); ctx.arc(nodes[i], ly, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#2a3460'; ctx.beginPath(); ctx.arc(nodes[i], ly, 3, 0, TAU); ctx.fill(); Art.text(ctx, n, nodes[i], ly + F * (small && i % 2 ? 2.05 : 1.15), { size: Math.max(12, F * 0.8), halo: false }); });
          Art.text(ctx, Math.round(v) + ' km/h', dx0 + 4, dy0 + bh + F * 1.7, { size: F * 2, weight: 800, align: 'left' });
          info.innerHTML = !live ? '<b>⚠️ Pantograful e coborât:</b> nu vine curent · ' + (brake ? 'frânează cu saboții (fără recuperare)' : 'trenul merge din inerție') + ' · <b>Distanță:</b> ' + fmt(dist / 1000 * 3, 1) + ' km' : '<b>Putere:</b> ' + (brake ? 'recuperează ' + fmt(Math.max(0, v * 12), 0) + ' kW (înapoi în rețea)' : fmt(Math.max(0, pw), 0) + ' kW (din rețea)') + ' · <b>Distanță:</b> ' + fmt(dist / 1000 * 3, 1) + ' km';
        } else {
          const cx = api.cx, cy = api.cy, R0 = U * 0.28, lam = 0.45;
          if (!dragging) { const target = curve ? 0.55 : 0; offV += (-(off - target) * 14 - offV * 3.2) * dt; off += offV * dt; }
          wt += dt;
          if (G.desen(dt, (c) => { c.stare({ v: 12, thr: 0.4, fr: 0, pu: 1, off: off, cb: curve }); return { pas: 4, v: VO }; })) {
            if (!G.ok) return;
            const o3 = off * 0.075, dL = 100 * (1 - lam * off * 0.35 * 0.9), dR = 100 * (1 + lam * off * 0.35 * 0.9);
            G.eticheta('osie', [o3, 0.9, 0], 0, 0.2); G.eticheta('roată', [o3 - 0.84, 0.3, 0.6], -0.42, -0.02); G.eticheta('roată', [o3 + 0.84, 0.3, 0.6], 0.42, -0.02); G.eticheta('șină', [0.79, 0.02, 1.9], 0.34, -0.06);
            const a = G.pj(-0.8 + o3, 1.68, 0), b = G.pj(0.8 + o3, 1.68, 0);
            Art.text(ctx, 'diametru: ' + fmt(dL, 0) + '%', a[0] - U * 0.1, a[1] - U * 0.05, { size: F }); Art.text(ctx, 'diametru: ' + fmt(dR, 0) + '%', b[0] + U * 0.1, b[1] - U * 0.05, { size: F });
            Art.arrow(ctx, a[0] - U * 0.1, a[1] - U * 0.11, a[0] - U * 0.1, a[1] - U * (0.11 + 0.11 * dL / 100), { color: '#7dffb0', width: Math.max(4, U * 0.018) });
            Art.arrow(ctx, b[0] + U * 0.1, b[1] - U * 0.11, b[0] + U * 0.1, b[1] - U * (0.11 + 0.11 * dR / 100), { color: '#7dffb0', width: Math.max(4, U * 0.018) });
            sfat(dR - dL, cx, cy, U, F); return;
          }
          Art.scene(ctx, api.W, api.H, 'lab');
          const gauge = U * 1.0;                                         // distanța dintre șine
          const ox = off * U * 0.35;
          const railY = cy + R0 * 1.05;
          /* traversă + piatră */
          ctx.fillStyle = '#5a5248'; ctx.beginPath(); ctx.moveTo(cx - gauge / 2 - U * 0.45, railY + U * 0.2); ctx.lineTo(cx + gauge / 2 + U * 0.45, railY + U * 0.2); ctx.lineTo(cx + gauge / 2 + U * 0.6, railY + U * 0.42); ctx.lineTo(cx - gauge / 2 - U * 0.6, railY + U * 0.42); ctx.closePath(); ctx.fill();
          ctx.beginPath(); Art.roundRectPath(ctx, cx - gauge / 2 - U * 0.32, railY + U * 0.085, gauge + U * 0.64, U * 0.09, U * 0.015); Art.volumeFill(ctx, 0, railY + U * 0.085, 0, railY + U * 0.175, '#a49e94', { hi: 0.2 });
          /* șinele în secțiune (ciupercă, inimă, talpă) */
          const rail = (x) => { const hw = U * 0.04; ctx.beginPath(); ctx.moveTo(x - hw, railY + U * 0.005); ctx.quadraticCurveTo(x - hw, railY - U * 0.005, x - hw * 0.7, railY - U * 0.005); ctx.lineTo(x + hw * 0.7, railY - U * 0.005); ctx.quadraticCurveTo(x + hw, railY - U * 0.005, x + hw, railY + U * 0.005); ctx.lineTo(x + hw, railY + U * 0.03); ctx.lineTo(x + hw * 0.3, railY + U * 0.04); ctx.lineTo(x + hw * 0.3, railY + U * 0.07); ctx.lineTo(x + hw * 1.6, railY + U * 0.078); ctx.lineTo(x + hw * 1.6, railY + U * 0.088); ctx.lineTo(x - hw * 1.6, railY + U * 0.088); ctx.lineTo(x - hw * 1.6, railY + U * 0.078); ctx.lineTo(x - hw * 0.3, railY + U * 0.07); ctx.lineTo(x - hw * 0.3, railY + U * 0.04); ctx.lineTo(x - hw, railY + U * 0.03); ctx.closePath(); Art.volumeFill(ctx, x - hw, railY, x + hw, railY + U * 0.09, '#9aa1ab', { hi: 0.4 }); ctx.strokeStyle = Art.ink('#9aa1ab'); ctx.lineWidth = Art.lineW(U); ctx.stroke(); ctx.fillStyle = '#e2e6ec'; ctx.fillRect(x - hw * 0.7, railY - U * 0.005, hw * 1.4, 2); };
          rail(cx - gauge / 2); rail(cx + gauge / 2);
          /* osie + roți conice: raza crește spre buză (spre interior) */
          const rL = R0 * (1 + lam * (-ox / U) * 0.9), rR = R0 * (1 + lam * (ox / U) * 0.9);
          const wl = cx - gauge / 2 + ox, wr = cx + gauge / 2 + ox, wW = U * 0.13;
          const wheel = (x, r, dir) => {       // dir = 1: buza spre dreapta (roata stângă)
            const ay = railY - r, xi = x + dir * wW * 0.55, xo = x - dir * wW * 0.45;
            const rOut = r * 0.86;               // marginea exterioară are rază mai mică (con)
            ctx.beginPath(); ctx.moveTo(xo, ay - rOut); ctx.lineTo(xi, ay - r); ctx.lineTo(xi, ay - r - U * 0.0); ctx.lineTo(xi + dir * U * 0.025, ay - r * 1.0); ctx.lineTo(xi + dir * U * 0.025, railY + U * 0.03); ctx.quadraticCurveTo(xi, railY + U * 0.035, xi, railY); ctx.lineTo(xo, ay + rOut); ctx.closePath();
            const g = ctx.createLinearGradient(0, ay - r, 0, ay + r); g.addColorStop(0, '#6f7782'); g.addColorStop(0.3, '#d4d9e0'); g.addColorStop(0.55, '#a3abb6'); g.addColorStop(1, '#4a515b'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = Art.ink('#a3abb6'); ctx.lineWidth = Art.lineW(U) * 1.2; ctx.stroke();
            ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(30,34,40,0.3)'; ctx.lineWidth = 1; for (let k = 0; k < 8; k++) { const ph = (k / 8 + wt * 0.4) % 1, yy = ay - Math.cos(ph * Math.PI) * r; ctx.beginPath(); ctx.moveTo(xo, yy); ctx.lineTo(xi + dir * U * 0.03, yy); ctx.stroke(); } ctx.restore();
            ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(lerp(xo, xi, 0.5), railY, U * 0.008, 0, TAU); ctx.fill();
            return { x: (xo + xi) / 2, ay: ay, top: ay - r };
          };
          /* osia (se înclină puțin dacă razele diferă) */
          const aL = railY - rL, aR = railY - rR;
          ctx.save(); ctx.lineCap = 'round';
          ctx.strokeStyle = '#3c424c'; ctx.lineWidth = U * 0.075; ctx.beginPath(); ctx.moveTo(wl - wW * 0.6, aL); ctx.lineTo(wr + wW * 0.6, aR); ctx.stroke();
          const ag = ctx.createLinearGradient(0, Math.min(aL, aR) - U * 0.03, 0, Math.max(aL, aR) + U * 0.03); ag.addColorStop(0, '#e6ebf1'); ag.addColorStop(0.5, '#9aa3af'); ag.addColorStop(1, '#4d545f'); ctx.strokeStyle = ag; ctx.lineWidth = U * 0.06; ctx.beginPath(); ctx.moveTo(wl - wW * 0.6, aL); ctx.lineTo(wr + wW * 0.6, aR); ctx.stroke();
          ctx.restore();
          const WL = wheel(wl, rL, 1), WR = wheel(wr, rR, -1);
          Art.label(ctx, 'osie', cx + ox, (aL + aR) / 2 - U * 0.09, { size: F, bg: LB });
          Art.label(ctx, 'roată', WL.x - wW, WL.ay, { size: F, bg: LB, align: 'right' }); Art.label(ctx, 'roată', WR.x + wW, WR.ay, { size: F, bg: LB, align: 'left' });
          /* diametre */
          const topMin = Math.min(WL.top, WR.top);
          Art.text(ctx, 'diametru: ' + fmt(rL / R0 * 100, 0) + '%', WL.x, topMin - U * 0.06, { size: F });
          Art.text(ctx, 'diametru: ' + fmt(rR / R0 * 100, 0) + '%', WR.x, topMin - U * 0.06, { size: F });
          /* săgeți: care roată avansează mai mult */
          const ab = topMin - U * 0.12;
          Art.arrow(ctx, WL.x, ab, WL.x, ab - U * 0.11 * rL / R0, { color: '#7dffb0', width: Math.max(4, U * 0.018) });
          Art.arrow(ctx, WR.x, ab, WR.x, ab - U * 0.11 * rR / R0, { color: '#7dffb0', width: Math.max(4, U * 0.018) });
          const steer = rR - rL;
          sfat(steer, cx, cy, U, F);
        }
      }
      return { frame: frame };
    }
  });
})();
