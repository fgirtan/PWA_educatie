/* Modul: Mecanisme — roți dințate de muzeu și pârghia din lemn */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });
  const TAU = Math.PI * 2;

  /* conturul unei roți dințate (dinți trapezoidali cu vârf rotunjit) */
  function gearPath(c, n, rad, m) {
    const p = TAU / n, rOut = rad + m * 0.95, rRoot = rad - m * 1.1;
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const a = k * p;
      const a0 = a - p * 0.31, a1 = a - p * 0.15, a2 = a + p * 0.15, a3 = a + p * 0.31;
      if (k === 0) c.moveTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
      c.quadraticCurveTo(Math.cos(a - p * 0.25) * rad, Math.sin(a - p * 0.25) * rad, Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      c.arc(0, 0, rOut, a1, a2);
      c.quadraticCurveTo(Math.cos(a + p * 0.25) * rad, Math.sin(a + p * 0.25) * rad, Math.cos(a3) * rRoot, Math.sin(a3) * rRoot);
      c.arc(0, 0, rRoot, a3, a + p - p * 0.31);
    }
    c.closePath();
  }
  /* cache local mic (LRU) — sliderele schimbă des dimensiunile, nu păstrăm zeci de texturi */
  const _tc = new Map();
  function texCache(key, w, h, draw) {
    if (_tc.has(key)) { const c = _tc.get(key); _tc.delete(key); _tc.set(key, c); return c; }
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); draw(c.getContext('2d'), c.width, c.height);
    _tc.set(key, c); if (_tc.size > 24) _tc.delete(_tc.keys().next().value); return c;
  }
  /* textura roții (pre-randată o dată pentru n, rază, culoare) */
  function gearTexture(n, rad, m, col, dpr) {
    const rOut = rad + m * 0.95, S = Math.ceil((rOut + 4) * 2);
    return { S: S, img: texCache('gear|' + n + '|' + rad.toFixed(1) + '|' + m.toFixed(2) + '|' + col + '|' + dpr, S * dpr, S * dpr, (c, w) => {
      c.scale(dpr, dpr); c.translate(S / 2, S / 2);
      const rRoot = rad - m * 1.1, rWeb = rRoot - m * 1.3, rHub = Math.max(rad * 0.26, m * 2.2);
      gearPath(c, n, rad, m);
      const g = c.createRadialGradient(0, 0, rHub, 0, 0, rOut); g.addColorStop(0, Art.shade(col, 0.18)); g.addColorStop(0.75, col); g.addColorStop(1, Art.shade(col, -0.3));
      c.fillStyle = g; c.fill();
      Art.grainFill(c, -rOut, -rOut, rOut, rOut, { dark: 0.3, light: 0.3 });
      c.strokeStyle = Art.shade(col, -0.55); c.lineWidth = 1.4; c.stroke();
      /* treaptă: obada (rim) iese în relief față de disc */
      if (rWeb > rHub + m) {
        c.beginPath(); c.arc(0, 0, rWeb, 0, TAU);
        const wg = c.createRadialGradient(0, 0, rHub, 0, 0, rWeb); wg.addColorStop(0, Art.shade(col, -0.12)); wg.addColorStop(1, Art.shade(col, -0.38)); c.fillStyle = wg; c.fill();
        c.strokeStyle = Art.shade(col, 0.35); c.lineWidth = 1.5; c.stroke();
        /* spițe: ferestre rotunjite decupate între brațe */
        const sp = n >= 18 ? 6 : n >= 11 ? 5 : 4, r0 = rHub * 1.16, r1 = rWeb * 0.9, half = TAU / sp / 2;
        if (r1 - r0 > 5) {
          const win = (k) => { const a = k * TAU / sp + 0.3, g1 = half - m * 0.7 / r1, g0 = Math.max(0.1, half - m * 0.7 / r0); c.beginPath(); c.arc(0, 0, r1, a - g1, a + g1); c.lineTo(Math.cos(a + g0) * r0, Math.sin(a + g0) * r0); c.arc(0, 0, r0, a + g0, a - g0, true); c.closePath(); };
          c.lineJoin = 'round'; c.save(); c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < sp; k++) { win(k); c.fill(); } c.restore();
          c.strokeStyle = Art.shade(col, -0.55); c.lineWidth = 2; for (let k = 0; k < sp; k++) { win(k); c.stroke(); }
        }
      }
      /* punct alb pe obadă: se vede ușor câte ture face roata */
      c.fillStyle = '#fff8e6'; c.beginPath(); c.arc((rWeb + rRoot) / 2 + m * 0.1, 0, Math.max(2, m * 0.42), 0, TAU); c.fill();
      /* butuc + ax */
      c.beginPath(); c.arc(0, 0, rHub, 0, TAU);
      const hg = c.createRadialGradient(-rHub * 0.3, -rHub * 0.3, 1, 0, 0, rHub); hg.addColorStop(0, Art.shade(col, 0.4)); hg.addColorStop(1, Art.shade(col, -0.3)); c.fillStyle = hg; c.fill();
      c.strokeStyle = Art.shade(col, -0.55); c.lineWidth = 1.2; c.stroke();
      const ra = rHub * 0.5;
      c.beginPath(); c.arc(0, 0, ra, 0, TAU); const ag = c.createLinearGradient(-ra, -ra, ra, ra); ag.addColorStop(0, '#f1f4f8'); ag.addColorStop(1, '#5d6676'); c.fillStyle = ag; c.fill();
      c.fillStyle = '#2b313d'; c.fillRect(-ra * 0.18, -ra - 1, ra * 0.36, ra * 0.45);           // canal de pană
      c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.lineTo(Math.cos(a) * ra * 0.55, Math.sin(a) * ra * 0.55); } c.closePath(); c.fillStyle = '#9aa3b2'; c.fill(); c.strokeStyle = '#4a5260'; c.lineWidth = 1; c.stroke();
    }) };
  }
  function wrap(ctx, s, maxW) { const words = s.split(' '), out = []; let line = ''; for (const w of words) { const tl = line ? line + ' ' + w : w; if (ctx.measureText(tl).width > maxW && line) { out.push(line); line = w; } else line = tl; } if (line) out.push(line); return out; }

  /* ============================================================
     4) MECANISME: roți dințate și pârghii
     ============================================================ */
  defineModule({
    id: 'mechanics', title: 'Mecanisme', sub: 'Roți dințate și pârghii',
    start: function (api) {
      const ctx = api.ctx;
      let mode = 'gears', nA = 12, nB = 24, nC = 8, rpm = 0.6, thA = 0, mL = 4, mR = 2, fulc = 0.5, tilt = 0, vT = 0, dash = 0, bal = 0;
      const bs = {};
      const rm = api.row('');
      [['gears', '⚙️ Roți dințate'], ['real', '🔧 Exemple reale'], ['lever', '⚖️ Pârghie']].forEach(([k, t]) => { bs[k] = api.button(rm, t, () => setMode(k)); });
      const rg = api.row(''), rl = api.row(''), rr = api.row(''), rr2 = api.row('');
      let ex = 'mixer', crank = 0.6, exA = 0, clockSp = 60, clockT = 0, winchSwap = false, load = 0;
      const exB = {};
      const EXM = {
        mixer: '<b>🥚 Telul de bătut ouă.</b> Învârți manivela legată de o <b>roată mare</b> (48 de dinți). Ea învârte o <b>roată mică</b> (12 dinți), legată de tel. 48 ÷ 12 = 4: <b>la o tură de manivelă, telul face 4 ture!</b> Mâna se mișcă încet, telul bate repede.',
        clock: '<b>⏰ Ceasul.</b> Secundarul face o tură pe minut, minutarul una pe oră, iar orarul una la 12 ore. Cine le încetinește? <b>Roțile dințate!</b> O roată mică (8 dinți) învârte una de 48 (de 6 ori mai încet), apoi încă o pereche de 8 cu 80 (de 10 ori mai încet): 6 × 10 = <b>60</b>. Așa face secundarul 60 de ture cât minutarul una.',
        winch: '<b>🏗️ Troliul macaralei.</b> Motorul e rapid, dar slab. Roata lui <b>mică</b> (8 dinți) învârte o <b>roată mare</b> (40 de dinți) legată de tamburul cu cablu. Tamburul se învârte de 5 ori mai încet, dar cu o forță de <b>5 ori mai mare</b>: macaraua ridică încet o greutate mare. Apasă <b>Inversează roțile</b> și vezi ce se întâmplă!'
      };
      [['mixer', '🥚 Telul de bătut ouă'], ['clock', '⏰ Ceasul'], ['winch', '🏗️ Troliul macaralei']].forEach(([k, s2]) => { exB[k] = api.button(rr, s2, () => setEx(k)); });
      const slC = api.slider(rr2, { label: 'Cât de repede învârți manivela', min: 0, max: 1.5, step: 0.05, value: crank, fmt: (v) => fmt(v, 2) + ' ture/s', onInput: (v) => { crank = v; } });
      const slK = api.slider(rr2, { label: 'Viteza timpului', min: 1, max: 3600, step: 1, value: clockSp, fmt: (v) => '×' + v, onInput: (v) => { clockSp = v; } });
      const bSw = api.button(rr2, '🔄 Inversează roțile', () => { winchSwap = !winchSwap; bSw.classList.toggle('on', winchSwap); api.say(winchSwap ? 'Acum motorul are roata <b>mare</b>, iar tamburul pe cea <b>mică</b>. Tamburul ar merge de 5 ori mai repede, dar forța e de 5 ori mai <b>mică</b>: motorul nu mai poate ridica greutatea! 😓 De aceea macaralele folosesc o roată mică la motor și una mare la tambur.' : EXM.winch); });
      function setEx(k) { ex = k; for (const q in exB) exB[q].classList.toggle('on', q === k); slC.input.parentNode.style.display = k === 'clock' ? 'none' : ''; slK.input.parentNode.style.display = k === 'clock' ? '' : 'none'; bSw.style.display = k === 'winch' ? '' : 'none'; if (k === 'winch') { load = 0; } api.say(EXM[k]); api.layout(); }
      api.slider(rg, { label: 'Viteza roții din stânga', min: -2, max: 2, step: 0.05, value: rpm, fmt: (v) => fmt(v) + ' ture/s', onInput: (v) => { rpm = v; } });
      api.slider(rg, { label: 'Dinți roata 2', min: 6, max: 36, step: 1, value: nB, fmt: (v) => v + ' dinți', onInput: (v) => { nB = v; } });
      api.slider(rg, { label: 'Dinți roata 3', min: 6, max: 36, step: 1, value: nC, fmt: (v) => v + ' dinți', onInput: (v) => { nC = v; } });
      api.slider(rl, { label: 'Greutatea din stânga', min: 1, max: 10, step: 1, value: mL, fmt: (v) => v + ' kg', onInput: (v) => { mL = v; } });
      api.slider(rl, { label: 'Greutatea din dreapta', min: 1, max: 10, step: 1, value: mR, fmt: (v) => v + ' kg', onInput: (v) => { mR = v; } });
      api.slider(rl, { label: 'Poziția reazemului', min: 0.15, max: 0.85, step: 0.01, value: fulc, fmt: (v) => v < 0.45 ? 'spre stânga' : v > 0.55 ? 'spre dreapta' : 'la mijloc', onInput: (v) => { fulc = v; } });
      const info = document.createElement('div'); info.className = 'mod-readout'; rl.appendChild(info);
      const MSG = { gears: 'Roțile dințate își transmit mișcarea. <b>Două roți care se ating se rotesc în sensuri opuse.</b> O roată mică învârte una mare încet, dar cu mai multă forță (ca la bicicletă, la viteze). Schimbă numărul de dinți!', lever: 'Pârghia echilibrează greutăți: contează <b>greutatea × distanța</b> până la reazem. O greutate mică, departe de reazem, poate ridica una mare, aproape de reazem. Încearcă să o echilibrezi!' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rg.style.display = m === 'gears' ? '' : 'none'; rl.style.display = m === 'lever' ? '' : 'none'; rr.style.display = rr2.style.display = m === 'real' ? '' : 'none'; if (m === 'real') { setEx(ex); return; } api.say(MSG[m], 14000); api.layout(); }

      const COLS = ['#d9a441', '#5f95cf', '#6fb878'];
      function gearShadow(x, y, rOut, U) { const ox = U * 0.025, oy = U * 0.045; const g = ctx.createRadialGradient(x + ox, y + oy, rOut * 0.6, x + ox, y + oy, rOut * 1.12); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + ox, y + oy, rOut * 1.12, 0, TAU); ctx.fill(); }
      function gear(x, y, n, rad, m, th, col) {
        const dpr = Math.min(2, api.DPR || window.devicePixelRatio || 1);
        const tx = gearTexture(n, rad, m, col, dpr), rOut = rad + m * 0.95, rRoot = rad - m * 1.1;
        ctx.save(); ctx.translate(x, y); ctx.rotate(th); ctx.drawImage(tx.img, -tx.S / 2, -tx.S / 2, tx.S, tx.S); ctx.restore();
        /* lumină fixă (nu se rotește odată cu roata) */
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, rRoot, 0, TAU); ctx.clip();
        const hl = ctx.createRadialGradient(x - rOut * 0.45, y - rOut * 0.5, 0, x - rOut * 0.3, y - rOut * 0.3, rOut * 1.1); hl.addColorStop(0, 'rgba(255,255,255,0.28)'); hl.addColorStop(0.5, 'rgba(255,255,255,0.04)'); hl.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = hl; ctx.fillRect(x - rOut, y - rOut, rOut * 2, rOut * 2); ctx.restore();
      }
      function turnArrow(x, y, r, w, col, U) {
        if (Math.abs(w) < 0.01) return;
        const dir = w > 0 ? 1 : -1, span = 0.9, a0 = -Math.PI / 2 - span / 2 * dir, a1 = -Math.PI / 2 + span / 2 * dir;
        ctx.save(); ctx.strokeStyle = Art.rgba(col, 0.9); ctx.fillStyle = Art.rgba(col, 0.95); ctx.lineWidth = Math.max(3, U * 0.018); ctx.lineCap = 'round';
        ctx.setLineDash([U * 0.04, U * 0.03]); ctx.lineDashOffset = -dash * dir * U * 0.07;
        ctx.beginPath(); ctx.arc(x, y, r, a0, a1, dir < 0); ctx.stroke(); ctx.setLineDash([]);
        const hx = x + Math.cos(a1) * r, hy = y + Math.sin(a1) * r, ta = a1 + dir * Math.PI / 2, h = Math.max(9, U * 0.05);
        ctx.beginPath(); ctx.moveTo(hx + Math.cos(ta) * h, hy + Math.sin(ta) * h); ctx.lineTo(hx + Math.cos(ta + 2.4) * h * 0.7, hy + Math.sin(ta + 2.4) * h * 0.7); ctx.lineTo(hx + Math.cos(ta - 2.4) * h * 0.7, hy + Math.sin(ta - 2.4) * h * 0.7); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      function rivet(x, y, r) { Art.sphere(ctx, x, y, r, '#9aa3b4', { rim: false }); }

      function drawGears(dt, t) {
        const W = api.freeW, cx = api.cx, cy = api.cy, U = api.unit;
        thA += rpm * TAU * dt; dash += dt;
        const nMax = Math.max(nA, nB, nC);
        const m = Math.max(1, Math.min(U * 0.12, (W - 30) / ((nA + nB + nC) * 0.5 + 8) * 0.5, U * 0.6 / (nMax / 2 + 1)));   // „modulul”: raza = m·n/2
        const rA = m * nA / 2, rB = m * nB / 2, rC = m * nC / 2;
        const total = rA * 2 + rB * 2 + rC * 2, x0 = cx - total / 2 + rA, xB = x0 + rA + rB, xC = xB + rB + rC, gy = cy + U * 0.14;
        const thB = Math.PI + Math.PI / nB - thA * nA / nB, thC = Math.PI + Math.PI / nC - thB * nB / nC;
        /* placa din spate (exponat), cu nituri și axe */
        const rMax = (nMax / 2 + 1) * m, px = Math.max(8, cx - total / 2 - m * 3), pw = Math.min(W - 16, total + m * 6), ptop = gy - rMax - m * 2.5, ph = rMax * 2 + m * 5;
        Art.metalPlate(ctx, px, ptop, pw, ph, 18, '#c98f56');
        ctx.save(); Art.roundRectPath(ctx, px, ptop, pw, ph, 18); ctx.clip();
        ctx.strokeStyle = 'rgba(110,62,28,0.3)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = ptop + ph * (i + 0.5) / 9, w = Math.sin(i * 2.3) * 8; ctx.beginPath(); ctx.moveTo(px, y); ctx.bezierCurveTo(px + pw * 0.3, y + w, px + pw * 0.6, y - w, px + pw, y + w * 0.5); ctx.stroke(); }
        ctx.restore();
        const rv = Math.max(3, U * 0.018); [[px + 14, ptop + 14], [px + pw - 14, ptop + 14], [px + 14, ptop + ph - 14], [px + pw - 14, ptop + ph - 14]].forEach(([x, y]) => rivet(x, y, rv));
        [[x0, rA], [xB, rB], [xC, rC]].forEach(([x]) => { Art.groundShadow(ctx, x + U * 0.02, gy + U * 0.03, U * 0.06, U * 0.06, 0.6); });
        gearShadow(x0, gy, rA + m, U); gearShadow(xB, gy, rB + m, U); gearShadow(xC, gy, rC + m, U);
        gear(x0, gy, nA, rA, m, thA, COLS[0]);
        gear(xB, gy, nB, rB, m, thB, COLS[1]);
        gear(xC, gy, nC, rC, m, thC, COLS[2]);
        /* punctele de contact: mică strălucire */
        const w2 = -rpm * nA / nB, w3 = -w2 * nB / nC;
        const F = Art.labelSize(U), LB = Art.LABEL_BG;
        [[x0, rA, rpm, 0], [xB, rB, w2, 1], [xC, rC, w3, 2]].forEach(([x, r, w, i]) => turnArrow(x, gy, r + m * 2.4, w, Art.shade(COLS[i], 0.35), U));
        [[x0, rA, nA, 'Roata 1', 0], [xB, rB, nB, 'Roata 2', 1], [xC, rC, nC, 'Roata 3', 2]].forEach(([x, r, n, lab, i]) => Art.label(ctx, lab + ' · ' + n + ' dinți', x, gy + r + m * 1.2 + F * 1.3, { size: F, bg: LB, color: Art.shade(COLS[i], 0.55) }));
        /* panou cu vitezele */
        ctx.save(); ctx.font = Art.font(F, 700);
        const pnW = Math.min(W - 24, Math.max(260, U * 1.5)), lh = F * 1.45;
        const note = nB > nA ? 'Roata 2 are mai mulți dinți → merge mai încet, dar mai cu forță.' : nB < nA ? 'Roata 2 are mai puțini dinți → merge mai repede, dar cu mai puțină forță.' : 'Același număr de dinți → aceeași viteză.';
        ctx.font = Art.font(Math.max(12, F * 0.92), 600); const nl = wrap(ctx, note, pnW - 24);
        ctx.restore();
        const pnH = lh * (3 + nl.length) + 18, pnX = 12, pnY = api.cy - U + 6;
        Art.panel(ctx, pnX, pnY, pnW, pnH, { r: 12 });
        const lines = [['↻ roata 1: ' + fmt(rpm, 2) + ' ture/s', COLS[0]], ['roata 2: ' + fmt(w2, 2) + ' ture/s (' + (w2 * rpm < 0 ? 'sens opus' : 'același sens') + ')', COLS[1]], ['roata 3: ' + fmt(-w3 * -1, 2) + ' ture/s', COLS[2]]];
        lines.forEach(([s, c], i) => { const yy = pnY + 9 + lh * (i + 0.5); ctx.fillStyle = Art.shade(c, 0.2); ctx.beginPath(); ctx.arc(pnX + 16, yy, F * 0.3, 0, TAU); ctx.fill(); Art.text(ctx, s, pnX + 28, yy, { size: F, align: 'left', halo: false }); });
        nl.forEach((s, i) => Art.text(ctx, s, pnX + 12, pnY + 9 + lh * (3.5 + i), { size: Math.max(12, F * 0.92), weight: 600, align: 'left', color: 'rgba(226,234,255,0.82)', halo: false }));
      }


      /* ---------- exemple reale ---------- */
      const mesh = (thA, nA, nB, phi) => phi + Math.PI + Math.PI / nB - (thA - phi) * nA / nB;     // unghiul roții B angrenate cu A, la direcția phi
      const T = (s2, x, y, o) => Art.text(ctx, s2, x, y, Object.assign({ size: 17 }, o || {}));
      const LBL = (s2, x, y, o) => Art.label(ctx, s2, x, y, Object.assign({ size: 16, bg: Art.LABEL_BG }, o || {}));
      function drawReal(dt, t) {
        const v = window.Fit(api, 1000, 600); ctx.save(); v.apply(ctx);
        if (ex === 'mixer') {
          exA += crank * TAU * dt;
          const m = 5, nA = 48, nB = 12, ax = 300, ay = 250, phi = 0, bx = ax + (nA + nB) * m / 2, by = ay;
          const thB = mesh(exA, nA, nB, phi);
          /* mânerul vertical și castronul */
          const INK = '#2f2140', B = window.Fig.box;
          /* blatul de bucătărie și copilul care învârte manivela */
          ctx.fillStyle = '#d9a05e'; ctx.fillRect(-3000, 556, 7000, 900); ctx.fillStyle = '#b97a3e'; ctx.fillRect(-3000, 590, 7000, 900); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3000, 556); ctx.lineTo(4000, 556); ctx.moveTo(-3000, 590); ctx.lineTo(4000, 590); ctx.stroke();
          const KX = 78, KY = 250, hax = ax + Math.cos(exA) * 95, hay = ay + Math.sin(exA) * 95;
          Art.cut(ctx, [[KX - 70, 556], [KX - 62, 400], [KX - 38, 352], [KX + 38, 352], [KX + 62, 400], [KX + 70, 556]], '#e8553c', { t: 0.1, line: INK, lw: 2.4 });
          Art.cut(ctx, [[KX - 44, 556], [KX - 40, 412], [KX + 40, 412], [KX + 44, 556]], '#fff3d6', { t: 0, line: INK, lw: 2 });
          window.People.head(ctx, KX, KY + 24, 74, t, { age: 6, hair: '#4a2c18', mouth: 'smile', look: [0.8, 0.1], seed: 3 });
          B(ctx, bx - 15, 24, 30, 120, 13, '#e8553c', 2.4, { line: INK });
          B(ctx, ax - 10, 112, bx - ax + 26, 20, 8, '#b9c6d2', 2.2, { line: INK }); B(ctx, ax - 9, 112, 18, 140, 8, '#b9c6d2', 2.2, { line: INK });
          gear(ax, ay, nA, nA * m / 2, m, exA, COLS[0]);
          gear(bx, by, nB, nB * m / 2, m, thB, COLS[1]);
          /* manivela */
          const cr = 95, hx = ax + Math.cos(exA) * cr, hy = ay + Math.sin(exA) * cr;
          ctx.strokeStyle = '#5b6577'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(hx, hy); ctx.stroke(); ctx.fillStyle = '#e8b04a'; ctx.beginPath(); ctx.arc(hx, hy, 16, 0, TAU); ctx.fill();
          { const sx = KX + 46, sy = 388, mx0 = (sx + hax) / 2 - 6, my0 = (sy + hay) / 2 + 44; ctx.lineJoin = 'round'; for (const [w, c] of [[30, INK], [25, '#f0b184']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx0, my0, hax, hay); ctx.stroke(); } ctx.fillStyle = '#f0b184'; ctx.beginPath(); ctx.arc(hax, hay, 19, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke(); ctx.beginPath(); for (const q of [-6, 1, 8]) { ctx.moveTo(hax + q, hay - 15); ctx.lineTo(hax + q, hay - 3); } ctx.stroke(); }
          /* axul telului și telul */
          ctx.strokeStyle = '#aab4c4'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, 420); ctx.stroke();
          const wa = thB;
          for (let k = 0; k < 4; k++) { const a = wa + k * Math.PI / 4, sx = Math.cos(a) * 46; ctx.strokeStyle = Math.sin(a) > 0 ? 'rgba(220,226,236,0.95)' : 'rgba(160,168,182,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, 400); ctx.bezierCurveTo(bx + sx * 1.1, 420, bx + sx, 520, bx, 530); ctx.bezierCurveTo(bx - sx * 0.05, 520, bx, 420, bx, 400); ctx.stroke(); }
          /* castronul cu ouă */
          ctx.fillStyle = 'rgba(214,238,246,0.55)'; ctx.beginPath(); ctx.moveTo(bx - 170, 450); ctx.quadraticCurveTo(bx - 130, 560, bx - 50, 562); ctx.lineTo(bx + 50, 562); ctx.quadraticCurveTo(bx + 130, 560, bx + 170, 450); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.moveTo(bx - 156, 480); ctx.quadraticCurveTo(bx - 122, 556, bx - 50, 558); ctx.lineTo(bx + 50, 558); ctx.quadraticCurveTo(bx + 122, 556, bx + 156, 480); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#ffd34a'; ctx.fillRect(bx - 170, 480, 340, 120); ctx.strokeStyle = 'rgba(255,250,220,0.8)'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(bx, 520, 30 + k * 28, 10 + k * 6, 0, wa * 0.5 + k, wa * 0.5 + k + 2); ctx.stroke(); } ctx.restore();
          turnArrow(ax, ay, nA * m / 2 + 22, crank, Art.shade(COLS[0], 0.35), 220); turnArrow(bx, by, nB * m / 2 + 18, -crank * 4, Art.shade(COLS[1], 0.35), 220);
          LBL('roata mare · 48 de dinți', ax + 20, 96); LBL('roata mică · 12 dinți', bx + 118, by + 92, { tx: bx + 22, ty: by + 20 });
          Art.panel(ctx, 640, 120, 330, 170, { r: 14 });
          T('✋ manivela: ' + fmt(crank, 2) + ' ture/s', 805, 155, { color: '#ffe08a' }); T('🥚 telul: ' + fmt(crank * 4, 2) + ' ture/s', 805, 190, { color: '#9fd0ff' });
          T('48 ÷ 12 = 4', 805, 232, { size: 24, color: '#b0ffcc' }); T('telul merge de 4 ori mai repede', 805, 264, { size: 15 });
        } else if (ex === 'clock') {
          clockT += dt * clockSp;
          const m = 2.6, s0 = { n: 8, x: 150, y: 380 }, thS = clockT / 60 * TAU;              // roata secundelor: o tură pe minut
          const nM1 = 48, nP1 = 8, nM2 = 80, phi1 = -0.35, phi2 = -1.25;
          const m1 = { x: s0.x + Math.cos(phi1) * (s0.n + nM1) * m / 2, y: s0.y + Math.sin(phi1) * (s0.n + nM1) * m / 2 };
          const th1 = mesh(thS, s0.n, nM1, phi1);
          const m2 = { x: m1.x + Math.cos(phi2) * (nP1 + nM2) * m / 2, y: m1.y + Math.sin(phi2) * (nP1 + nM2) * m / 2 };
          const th2 = mesh(th1, nP1, nM2, phi2);
          gear(m2.x, m2.y, nM2, nM2 * m / 2, m, th2, COLS[2]);
          gear(m1.x, m1.y, nM1, nM1 * m / 2, m, th1, COLS[1]);
          gear(m1.x, m1.y, nP1, nP1 * m / 2, m, th1, '#c9a050');
          gear(s0.x, s0.y, s0.n, s0.n * m / 2, m, thS, COLS[0]);
          LBL('8 dinți · secundele', s0.x - 40, s0.y + 46); LBL('48 dinți (de 6× mai încet)', m1.x + 50, m1.y + 104); LBL('80 dinți · minutele (de 60× mai încet)', m2.x, m2.y - 128);
          /* cadranul */
          const cx = 760, cy = 320, R = 190;
          const INK = '#2f2140';
          /* ceas deșteptător: clopoței, ciocănel, picioare, cadran cu obraji */
          ctx.lineJoin = ctx.lineCap = 'round';
          for (const s of [-1, 1]) { ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(cx + s * 120, cy + 150); ctx.lineTo(cx + s * 158, cy + 212); ctx.stroke(); ctx.strokeStyle = '#ffc23d'; ctx.lineWidth = 20; ctx.stroke(); ctx.save(); ctx.translate(cx + s * 112, cy - 186); ctx.rotate(s * 0.55); Art.cut(ctx, (q) => { q.moveTo(-58, 20); q.bezierCurveTo(-58, -52, 58, -52, 58, 20); q.closePath(); }, '#ffc23d', { t: 0.1, line: INK, lw: 3, box: [-50, -30, 60, 20] }); ctx.restore(); }
          ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy - R - 38); ctx.stroke(); ctx.fillStyle = '#3f9a94'; ctx.beginPath(); ctx.arc(cx, cy - R - 42, 15, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R + 16, 0, TAU); ctx.fillStyle = '#e8553c'; ctx.fill(); Art.grainFill(ctx, cx - R, cy - R, cx + R, cy + R, { dark: 0.4, light: 0.3 }); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, TAU); ctx.fillStyle = '#fff3d6'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(232,85,60,0.32)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 78, cy + 52, 24, 15, 0, 0, TAU); ctx.fill(); }
          for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = big ? 4 : 1.5; ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * (R - 10), cy - Math.cos(a) * (R - 10)); ctx.lineTo(cx + Math.sin(a) * (R - (big ? 28 : 18)), cy - Math.cos(a) * (R - (big ? 28 : 18))); ctx.stroke(); }
          for (let h = 1; h <= 12; h++) { const a = h / 12 * TAU; T(String(h), cx + Math.sin(a) * (R - 50), cy - Math.cos(a) * (R - 50), { size: 24, color: '#2a2a30', halo: false }); }
          const hand = (a, L, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - Math.sin(a) * L * 0.15, cy + Math.cos(a) * L * 0.15); ctx.lineTo(cx + Math.sin(a) * L, cy - Math.cos(a) * L); ctx.stroke(); };
          const sec = clockT % 60, mn = clockT / 60, hr = clockT / 3600;
          hand((hr + 10) / 12 * TAU, R * 0.5, 12, '#2a2a30'); hand(mn / 60 * TAU + (10 / 12) * 0, R * 0.75, 8, '#2a2a30'); hand(sec / 60 * TAU, R * 0.85, 3, '#e8394f');
          ctx.fillStyle = '#2a2a30'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, TAU); ctx.fill();
          const totS = Math.floor(clockT); T('timp trecut: ' + Math.floor(totS / 3600) + ' h ' + Math.floor(totS / 60) % 60 + ' min ' + totS % 60 + ' s', cx, cy + R + 36, { size: 17 });
          T('🔴 secundarul · ⚫ minutarul · ⚫ orarul (alte 2 perechi de roți: ×12)', 500, 584, { size: 14, color: 'rgba(255,255,255,0.8)' });
        } else {
          /* troliul: motorul are roata mică (8), tamburul roata mare (40) */
          const m = 4.5, nM = winchSwap ? 40 : 8, nD = winchSwap ? 8 : 40, need = 1, force = nD / nM / 5;   // forță relativă: 1 = suficient
          const can = force >= need * 0.99, motorRps = 1.2;
          if (can) load = Math.min(1, load + dt * motorRps * nM / nD * 0.6); else load = Math.max(0, load - dt * 0.02);
          exA += (can ? motorRps : motorRps * 0.15 * Math.sin(t * 9)) * TAU * dt * (can ? 1 : 0.2);
          const mx = 240, my = 470, dx = mx + (nM + nD) * m / 2, dy = my, thD = mesh(exA, nM, nD, 0);
          /* macaraua: turn cu zăbrele, braț, cabină cu macaragiu; în spate, casa care se construiește */
          const INK = '#2f2140', B = window.Fig.box, TX = dx, hookY = lerp(478, 236, load);
          for (const [y, c] of [[-2000, '#8fd0e0'], [180, '#a9dce2'], [360, '#c9e8dc']]) { ctx.fillStyle = c; ctx.fillRect(-3000, y, 7000, 2600); } Art.cloud(ctx, 560, 190, 40, 0.9); Art.cloud(ctx, -130, 90, 34, 0.9); Art.cloud(ctx, 1060, 250, 46, 0.9);
          ctx.fillStyle = '#7fb08a'; ctx.beginPath(); ctx.moveTo(-3000, 560); for (let q = -3000; q <= 4000; q += 50) ctx.lineTo(q, 500 - 34 * Math.sin(q * 0.006) - 12 * Math.sin(q * 0.017)); ctx.lineTo(4000, 560); ctx.fill();
          ctx.fillStyle = '#c98f56'; ctx.fillRect(-3000, 554, 7000, 1500); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3000, 554); ctx.lineTo(4000, 554); ctx.stroke();
          B(ctx, 670, 322, 300, 234, 2, '#e07a4a', 2.4, { line: INK }); ctx.strokeStyle = 'rgba(90,30,30,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let r = 1; r < 9; r++) { ctx.moveTo(672, 322 + r * 26); ctx.lineTo(968, 322 + r * 26); } ctx.stroke();
          for (const wx of [700, 890]) { B(ctx, wx, 440, 54, 64, 3, '#4a3560', 2, { line: INK }); } B(ctx, 655, 306, 330, 18, 3, '#f2e2bd', 2.2, { line: INK });
          const lat = (x0, y0, x1, y1, w, n, col) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineJoin = ctx.lineCap = 'round'; for (const [lw, c] of [[9, INK], [5, col]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(0, -w); ctx.lineTo(L, -w); ctx.moveTo(0, w); ctx.lineTo(L, w); for (let k = 0; k < n; k++) { ctx.moveTo(L * k / n, k % 2 ? -w : w); ctx.lineTo(L * (k + 1) / n, k % 2 ? w : -w); } ctx.stroke(); } ctx.restore(); };
          lat(TX, 540, TX, 130, 17, 12, '#ffc23d'); lat(TX - 130, 104, 930, 104, 13, 24, '#ffc23d');
          ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX - 120, 92); ctx.lineTo(TX, 30); ctx.lineTo(760, 92); ctx.moveTo(TX, 30); ctx.lineTo(TX, 92); ctx.stroke();
          B(ctx, TX - 150, 112, 62, 52, 4, '#8b93a6', 2.2, { line: INK });
          B(ctx, TX + 20, 116, 78, 84, 8, '#e8553c', 2.4, { line: INK }); window.Fig.pane(ctx, (q) => Art.roundRectPath(q, TX + 32, 126, 56, 48, 6), t, { x: TX + 58, y: 154, r: 17, age: 'adult', shirt: '#3f9a94', seed: 5 }, { lw: 2, line: INK });
          ctx.fillStyle = '#ffc23d'; ctx.beginPath(); ctx.ellipse(TX + 58, 140, 17, 11, 0, Math.PI, TAU); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX, dy - nD * m / 2 * 0.3); ctx.lineTo(TX, 104); ctx.lineTo(820, 104); ctx.lineTo(820, hookY - 34); ctx.moveTo(820, hookY - 34); ctx.lineTo(770, hookY); ctx.moveTo(820, hookY - 34); ctx.lineTo(870, hookY); ctx.stroke();
          B(ctx, 798, 92, 44, 24, 6, '#8b93a6', 2, { line: INK });
          B(ctx, 764, hookY, 112, 78, 4, '#e7b06a', 2.4, { line: INK }); ctx.strokeStyle = '#8a5428'; ctx.lineWidth = 3; ctx.beginPath(); for (const q of [26, 52]) { ctx.moveTo(766, hookY + q); ctx.lineTo(874, hookY + q); } ctx.stroke(); LBL('1 tonă', 820, hookY + 40, { size: 17 });
          /* motorul */
          B(ctx, mx - 96, my - 40, 86, 84, 12, '#2f6fd6', 2.4, { line: INK }); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); for (let q = 0; q < 4; q++) { ctx.moveTo(mx - 82, my - 22 + q * 15); ctx.lineTo(mx - 34, my - 22 + q * 15); } ctx.stroke(); LBL('motor', mx - 54, my + 62, { size: 14 });
          gear(dx, dy, nD, nD * m / 2, m, thD, COLS[1]);
          ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(dx, dy, nD * m / 2 * 0.3, 0, TAU); ctx.fill();
          gear(mx, my, nM, nM * m / 2, m, exA, can ? COLS[0] : '#e05a4a');
          LBL('motor: roata ' + (nM === 8 ? 'mică' : 'mare') + ' · ' + nM + ' dinți', mx - 40, my - nM * m / 2 - 34);
          LBL('tambur: roata ' + (nD === 40 ? 'mare' : 'mică') + ' · ' + nD + ' dinți', dx + 150, dy + nD * m / 2 + 16);
          Art.panel(ctx, -70, 172, 290, 142, { r: 14 });
          T('raport: ' + nD + ' ÷ ' + nM + ' = ' + fmt(nD / nM, 1), 75, 196, { color: '#ffe08a' });
          T('tamburul: de ' + (nD > nM ? (nD / nM) + ' ori mai încet' : (nM / nD) + ' ori mai repede'), 75, 224, { size: 14 });
          T('forța la cablu: ×' + fmt(nD / nM, 1), 75, 252, { color: can ? '#b0ffcc' : '#ffb0b8' });
          Art.meter(ctx, -40, 282, 230, 14, Math.min(1, force), can ? '#4ade80' : '#ff5a6a');
          T(can ? (load >= 1 ? '✅ Am ridicat lada!' : '💪 Ridică încet, dar sigur') : '😓 Prea slab: lada nu se mișcă!', 620, 24, { size: 20 });
        }
        ctx.restore();
      }

      function weight(x, baseY, mass, col, U) {
        const s = U * (0.13 + mass * 0.024), w = s * 0.95, h = s;
        const top = baseY - h;
        /* mâner */
        ctx.save(); ctx.lineWidth = Math.max(3, s * 0.12); ctx.strokeStyle = '#2b2f38'; ctx.beginPath(); ctx.arc(x, top + s * 0.02, w * 0.26, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = Math.max(1, s * 0.03); ctx.beginPath(); ctx.arc(x, top + s * 0.02, w * 0.26, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke(); ctx.restore();
        /* corp turnat (trapez rotunjit) */
        ctx.beginPath(); ctx.moveTo(x - w * 0.36, top); ctx.lineTo(x + w * 0.36, top); ctx.quadraticCurveTo(x + w * 0.44, top, x + w * 0.47, top + h * 0.12); ctx.lineTo(x + w * 0.52, baseY - h * 0.08); ctx.quadraticCurveTo(x + w * 0.53, baseY, x + w * 0.44, baseY); ctx.lineTo(x - w * 0.44, baseY); ctx.quadraticCurveTo(x - w * 0.53, baseY, x - w * 0.52, baseY - h * 0.08); ctx.lineTo(x - w * 0.47, top + h * 0.12); ctx.quadraticCurveTo(x - w * 0.44, top, x - w * 0.36, top); ctx.closePath();
        Art.volumeFill(ctx, x - w / 2, top, x + w / 2, baseY, col, { hi: 0.35, lo: 0.5 });
        ctx.strokeStyle = Art.ink(col); ctx.lineWidth = Art.lineW(U) * 1.2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - w * 0.4, top + h * 0.1, w * 0.08, h * 0.75);
        Art.text(ctx, mass + ' kg', x, top + h * 0.58, { size: Math.max(12, s * 0.3), weight: 800, haloColor: Art.rgba(Art.shade(col, -0.6), 0.9) });
      }

      function drawLever(dt, t) {
        const W = api.freeW, cx = api.cx, cy = api.cy, U = api.unit;
        const bw = Math.min(W - 40, U * 3), x0 = cx - bw / 2, py = cy + U * 0.3;
        const fx = x0 + bw * fulc;
        const tL = mL * (fx - x0) / bw, tR = mR * (x0 + bw - fx) / bw;      // momente (kg × fracție din bară)
        const target = clamp((tR - tL) * 0.55, -0.35, 0.35);
        const bt = Math.max(12, U * 0.075), ph = Math.max(44, U * 0.36), floorY = py + ph;
        vT += (target - tilt) * 40 * dt; vT *= Math.exp(-dt * 6); tilt += vT * dt;
        /* capătul scândurii se oprește pe podea (nu trece prin ea) */
        const limL = Math.asin(clamp((ph - bt * 0.5) / Math.max(1, fx - x0), 0, 1)), limR = Math.asin(clamp((ph - bt * 0.5) / Math.max(1, x0 + bw - fx), 0, 1));
        if (tilt < -limL) { tilt = -limL; vT = Math.max(0, vT) * 0.2; } if (tilt > limR) { tilt = limR; vT = Math.min(0, vT) * 0.2; }
        /* podea de muzeu (scândură lustruită) */
        const fg = ctx.createLinearGradient(0, floorY, 0, api.H); fg.addColorStop(0, '#5a3d27'); fg.addColorStop(1, '#22160d'); ctx.fillStyle = fg; ctx.fillRect(0, floorY, api.W, api.H - floorY);
        ctx.fillStyle = 'rgba(255,220,170,0.25)'; ctx.fillRect(0, floorY, api.W, 2);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = floorY + i * i * 6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(api.W, y); ctx.stroke(); }
        Art.groundShadow(ctx, fx, floorY + 2, ph * 0.8, ph * 0.12, 0.6);
        Art.groundShadow(ctx, cx, floorY + 4, bw * 0.55, U * 0.04, 0.35);
        /* reazemul */
        ctx.beginPath(); ctx.moveTo(fx - ph * 0.55, floorY); ctx.quadraticCurveTo(fx - ph * 0.1, py + ph * 0.25, fx - ph * 0.1, py + bt * 0.4); ctx.quadraticCurveTo(fx, py - bt * 0.05, fx + ph * 0.1, py + bt * 0.4); ctx.quadraticCurveTo(fx + ph * 0.1, py + ph * 0.25, fx + ph * 0.55, floorY); ctx.closePath();
        Art.volumeFill(ctx, fx - ph * 0.5, py, fx + ph * 0.5, floorY, '#8a8f99', { hi: 0.4, lo: 0.5 });
        ctx.strokeStyle = Art.ink('#8a8f99'); ctx.lineWidth = Art.lineW(U) * 1.2; ctx.stroke();
        /* bara (scândură de lemn) */
        ctx.save(); ctx.translate(fx, py); ctx.rotate(tilt);
        const L = x0 - fx;
        Art.softShadow(ctx, () => { Art.roundRectPath(ctx, L, -bt / 2, bw, bt, bt * 0.3); const wg = ctx.createLinearGradient(0, -bt / 2, 0, bt / 2); wg.addColorStop(0, '#e6bd7f'); wg.addColorStop(0.45, '#c99a5b'); wg.addColorStop(1, '#7d5a30'); ctx.fillStyle = wg; ctx.fill(); }, { blur: 6, dy: 3, color: 'rgba(0,0,0,0.3)' });
        ctx.save(); Art.roundRectPath(ctx, L, -bt / 2, bw, bt, bt * 0.3); ctx.clip();
        ctx.strokeStyle = 'rgba(110,70,30,0.35)'; ctx.lineWidth = 1;
        for (let k = 0; k < 5; k++) { const yy = -bt * 0.35 + k * bt * 0.17; ctx.beginPath(); ctx.moveTo(L, yy); for (let x = 0; x <= bw; x += bw / 24) ctx.lineTo(L + x, yy + Math.sin(x * 0.03 + k * 2.1) * bt * 0.06 + Art.noise1(x * 0.02 + k * 5) * bt * 0.05); ctx.stroke(); }
        ctx.fillStyle = 'rgba(90,55,20,0.35)'; ctx.beginPath(); ctx.ellipse(L + bw * 0.31, bt * 0.05, bt * 0.25, bt * 0.12, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(60,35,10,0.65)'; for (let k = 1; k < 10; k++) ctx.fillRect(L + bw * k / 10 - 1, -bt / 2, 2, bt * 0.4);
        ctx.strokeStyle = Art.ink('#c99a5b'); ctx.lineWidth = Art.lineW(U); Art.roundRectPath(ctx, L, -bt / 2, bw, bt, bt * 0.3); ctx.stroke();
        weight(L + bw * 0.12, -bt / 2, mL, '#c8553a', U); weight(L + bw * 0.88, -bt / 2, mR, '#3a7fc8', U);
        ctx.restore();
        Art.sphere(ctx, fx, py, Math.max(4, bt * 0.32), '#d0d5de', { rim: false });
        const F = Art.labelSize(U), LB = Art.LABEL_BG;
        Art.label(ctx, 'reazem', fx, floorY + F * 1.6, { size: F, bg: LB, color: '#e9edf5' });
        const dL = (fx - (x0 + bw * 0.12)) / bw * 10, dR = ((x0 + bw * 0.88) - fx) / bw * 10;
        const balanced = Math.abs(mL * dL - mR * dR) < 0.5;
        bal = Art.damp(bal, balanced ? 1 : 0, 6, dt);
        if (bal > 0.02) { ctx.save(); ctx.globalAlpha = bal; Art.label(ctx, 'echilibru!', fx, py - U * 0.45, { size: F * 1.1, bg: LB, color: '#7dffb0' }); ctx.restore(); }
        info.innerHTML = 'Stânga: <b>' + mL + ' kg × ' + fmt(dL, 1) + '</b> = ' + fmt(mL * dL, 1) + ' · Dreapta: <b>' + mR + ' kg × ' + fmt(dR, 1) + '</b> = ' + fmt(mR * dR, 1) + (balanced ? ' · ✅ <b>echilibru!</b>' : mL * dL > mR * dR ? ' · se lasă spre stânga' : ' · se lasă spre dreapta');
      }

      function frame(dt, t) {
        const cx = api.cx, cy = api.cy, U = api.unit;
        Art.scene(ctx, api.W, api.H, 'lab');
        if (mode === 'gears') drawGears(dt, t); else if (mode === 'real') drawReal(dt, t); else drawLever(dt, t);
      }
      setMode('gears');
      return { frame: frame };
    }
  });
})();
