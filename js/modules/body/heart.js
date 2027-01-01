/* Modul: Inima și circulația — ilustrație anatomică (stil atlas pentru copii) */
(function () {
  const A = window.Art, C = A.C, TAU = A.TAU;
  const clamp = A.clamp, lerp = A.lerp;
  const fmt = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 1 : d });

  /* globulă roșie (disc biconcav) pre-randată: o singură dată per culoare */
  function rbcSprite(key, col) {
    return A.cached('heart-rbc-' + key, 48, 48, (c, w) => {
      /* globulă: covrig de hârtie cu ochi; cea cu oxigen zâmbește, cea fără e somnoroasă */
      const r = w * 0.42, x = w / 2, y = w / 2, INK = '#4a1526';
      c.fillStyle = A.shade(col, -0.05); c.strokeStyle = INK; c.lineWidth = w * 0.08; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = A.shade(col, 0.3); c.beginPath(); c.arc(x, y, r * 0.72, 0, TAU); c.fill();
      c.fillStyle = c.strokeStyle = INK; c.lineWidth = w * 0.05; c.lineCap = 'round';
      for (const q of [-1, 1]) { c.beginPath(); if (key === 'r') { c.ellipse(x + q * r * 0.34, y - r * 0.1, r * 0.12, r * 0.17, 0, 0, TAU); c.fill(); } else { c.arc(x + q * r * 0.34, y - r * 0.12, r * 0.15, 0.2, Math.PI - 0.2); c.stroke(); } }
      c.beginPath(); c.arc(x, y + r * 0.12, r * 0.26, 0.2, Math.PI - 0.2); c.stroke();
    });
  }
  /* inimioară mică (pentru panoul EKG) — desenată, nu emoji */
  function miniHeart(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0.35); ctx.bezierCurveTo(-0.95, -0.25, -0.55, -1.05, 0, -0.5); ctx.bezierCurveTo(0.55, -1.05, 0.95, -0.25, 0, 0.35); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#5a1a30'; ctx.lineWidth = 0.16; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-0.38, -0.5, 0.14, 0.09, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  defineModule({
    id: 'heart', title: 'Inima și circulația', sub: 'Cum ajunge sângele peste tot în corp',
    start: function (api) {
      let ctx = api.ctx; const G = api.scena('inima-app');
      let bpm = 70, phase = 0, flowU = 0, ecg = [], beatS = { x: 0, v: 0 };
      const r1 = api.row('');
      const sl = api.slider(r1, { label: 'Pulsul', min: 40, max: 200, step: 1, value: bpm, fmt: (v) => v + ' bătăi/min', onInput: (v) => { bpm = v; } });
      const r2 = api.row('Ce faci?');
      [['😴 Somn', 55, 'În somn inima bate mai rar: ~55 de bătăi pe minut. Corpul are nevoie de mai puțin oxigen.'], ['🧍 Repaus', 70, 'În repaus, inima unui adult bate de ~70 de ori pe minut. Copiii au pulsul mai rapid: 80–100.'], ['🚶 Mers', 100, 'La mers, mușchii cer mai mult oxigen, așa că inima pompează mai repede.'], ['🏃 Alergare', 160, 'La alergare, inima poate ajunge la 160–180 de bătăi pe minut și pompează de 4–5 ori mai mult sânge decât în repaus!']]
        .forEach(([t, v, f]) => api.button(r2, t, () => { bpm = v; sl.set(v); api.say('<b>' + t.slice(3) + '.</b> ' + f, 9000); }));
      const info = document.createElement('div'); info.className = 'mod-readout'; r2.appendChild(info);
      api.say('Inima e o pompă cu <b>4 camere</b>. Partea dreaptă trimite sângele <b style="color:#7aa0ff">sărac în oxigen</b> la plămâni; partea stângă trimite sângele <b style="color:#ff6a77">bogat în oxigen</b> în tot corpul. Atinge o cameră ca să afli mai multe!', 14000);

      /* camerele inimii (coordonate în unități, față de centru) — folosite și la desen, și la atingere */
      const CH = [
        { n: 'Atriul drept', x: -0.2, y: -0.02, r: 0.12, c: 'b', t: 'Aici intră sângele sărac în oxigen, venit din corp prin venele mari (cave).' },
        { n: 'Ventriculul drept', x: -0.16, y: 0.3, r: 0.15, c: 'b', t: 'Pompează sângele spre plămâni, ca să ia oxigen proaspăt.' },
        { n: 'Atriul stâng', x: 0.22, y: -0.02, r: 0.12, c: 'r', t: 'Primește sângele bogat în oxigen de la plămâni.' },
        { n: 'Ventriculul stâng', x: 0.18, y: 0.3, r: 0.17, c: 'r', t: 'Cea mai puternică cameră: împinge sângele prin aortă în tot corpul, până în degetul mic de la picior. Are pereții cei mai groși.' }
      ];
      api.pointer({ down: (x, y) => { const U = api.unit; for (const c of CH) if (Math.hypot(x - (api.cx + c.x * U), y - (api.cy + c.y * U)) < c.r * U * 1.3) { api.say('<b>' + c.n + '.</b> ' + c.t, 9000); return; } const lung = Math.hypot(x - api.cx, y - (api.cy - 0.78 * U)) < 0.4 * U; if (lung) api.say('<b>Plămânii.</b> Aici sângele lasă dioxidul de carbon și ia oxigen: devine din albastru, roșu.', 9000); if (y > api.cy + 0.7 * U) api.say('<b>Corpul.</b> În capilare, sângele lasă oxigenul mușchilor, creierului și organelor și devine din nou albastru. Un ciclu complet durează ~1 minut.', 9000); } });

      /* circuitul complet, pe segmente: c = 'b' (albastru), 'r' (roșu), 'br'/'rb' = capilare (se schimbă culoarea);
         inside = segmentul trece prin camerele inimii (globulele se desenează peste inimă) */
      const SEG = [
        { c: 'rb', w: 0, pts: [[0.6, 0.78], [0.32, 0.86], [0, 0.83], [-0.32, 0.86], [-0.6, 0.78]] },                         // capilarele corpului
        { c: 'b', w: 0.075, pts: [[-0.6, 0.78], [-0.79, 0.5], [-0.82, 0.12], [-0.66, -0.16], [-0.4, -0.13], [-0.24, -0.05]] },    // venele cave
        { c: 'b', w: 0, inside: true, pts: [[-0.24, -0.05], [-0.2, -0.02], [-0.18, 0.14], [-0.16, 0.3]] },                      // AD → VD
        { c: 'b', w: 0, inside: true, pts: [[-0.16, 0.3], [-0.08, 0.14], [-0.05, -0.1]] },                                      // VD → artera pulmonară
        { c: 'b', w: 0.065, pts: [[-0.05, -0.1], [-0.07, -0.38], [-0.2, -0.58], [-0.36, -0.72]] },                               // artera pulmonară
        { c: 'br', w: 0, pts: [[-0.36, -0.72], [-0.2, -0.84], [0, -0.8], [0.2, -0.84], [0.36, -0.72]] },                        // capilarele plămânilor
        { c: 'r', w: 0.06, pts: [[0.36, -0.72], [0.44, -0.52], [0.4, -0.28], [0.28, -0.12]] },                                  // venele pulmonare
        { c: 'r', w: 0, inside: true, pts: [[0.28, -0.12], [0.22, -0.02], [0.2, 0.14], [0.18, 0.3]] },                          // AS → VS
        { c: 'r', w: 0, inside: true, pts: [[0.18, 0.3], [0.09, 0.12], [0.05, -0.12]] },                                        // VS → aortă
        { c: 'r', w: 0.085, pts: [[0.05, -0.12], [0.05, -0.4], [0.18, -0.58], [0.42, -0.54], [0.64, -0.3], [0.8, 0.1], [0.77, 0.5], [0.6, 0.78]] } // aorta
      ];
      let total = 0;
      for (const s of SEG) { s.smp = A.pathSampler(s.pts, false, 16); s.u0 = total; total += s.smp.len; }
      for (const s of SEG) { s.u0 /= total; s.u1 = s.u0 + s.smp.len / total; }
      function sampleLoop(u) {
        u = ((u % 1) + 1) % 1;
        for (const s of SEG) if (u <= s.u1) { const k = (u - s.u0) / (s.u1 - s.u0); const p = s.smp.at(k); const red = s.c === 'r' ? 1 : s.c === 'b' ? 0 : s.c === 'br' ? A.ease.inOut(k) : 1 - A.ease.inOut(k); return { x: p.x, y: p.y, red: red, inside: !!s.inside }; }
        const p = SEG[0].smp.at(0); return { x: p.x, y: p.y, red: 1, inside: false };
      }
      const BLUE = '#3d63e0', RED = '#e8394f';
      const N = 52, GL = []; for (let i = 0; i < N; i++) GL.push({ o: i / N + (Math.sin(i * 12.9) * 0.004), s: i * 1.7 });

      /* puls cu easing: contracție rapidă, relaxare lentă */
      function envelope(p) {
        const atr = p < 0.13 ? Math.sin(Math.PI * p / 0.13) : 0;
        let ven = 0;
        if (p >= 0.14 && p < 0.23) ven = A.ease.out((p - 0.14) / 0.09);
        else if (p >= 0.23 && p < 0.62) ven = 1 - A.ease.inOut((p - 0.23) / 0.39);
        return { a: atr, v: ven };
      }
      const bump = (p, a, b) => p >= a && p < b ? Math.sin(Math.PI * (p - a) / (b - a)) : 0;

      function capillaryBed(X, Y, U, seg, t, flip) {
        /* rețea fină de capilare care trece din albastru în roșu (sau invers) */
        const pts = seg.pts, a = pts[0], b = pts[pts.length - 1];
        const g = ctx.createLinearGradient(X(a[0]), 0, X(b[0]), 0);
        const c0 = seg.c === 'br' ? BLUE : RED, c1 = seg.c === 'br' ? RED : BLUE;
        g.addColorStop(0.1, c0); g.addColorStop(0.9, c1);
        ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = g;
        for (let k = -2; k <= 2; k++) {
          ctx.globalAlpha = k === 0 ? 0.95 : 0.55; ctx.lineWidth = k === 0 ? Math.max(3, U * 0.026) : Math.max(1.5, U * 0.011);
          ctx.beginPath(); const q = pts.map((p, i) => [X(p[0]), Y(p[1]) + (i > 0 && i < pts.length - 1 ? k * U * 0.035 * flip + Math.sin(i * 2.3 + k) * U * 0.01 : 0)]);
          A.smoothPath(ctx, q, false); ctx.stroke();
        }
        /* ochiuri de legătură */
        ctx.globalAlpha = 0.4; ctx.lineWidth = Math.max(1, U * 0.007);
        for (let i = 1; i < 9; i++) { const u = i / 9, p = seg.smp.at(u); ctx.beginPath(); ctx.moveTo(X(p.x), Y(p.y) - U * 0.07); ctx.quadraticCurveTo(X(p.x) + U * 0.03, Y(p.y), X(p.x), Y(p.y) + U * 0.07); ctx.stroke(); }
        ctx.restore();
      }

      /* vas de sânge: furtun de hârtie cu contur, dungă de lumină și inele care se umflă la fiecare bătaie */
      function vessel(pts, w, col, smp, X, Y, t) {
        const ln = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); A.smoothPath(ctx, pts, false); ctx.stroke(); }, o = Math.max(3, api.unit * 0.014);
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ln('#5a1a30', w + o * 2); ln(A.shade(col, -0.2), w); ctx.translate(-w * 0.1, -w * 0.1); ln(col, w * 0.74); ctx.restore();
        ctx.save(); ctx.strokeStyle = A.shade(col, 0.28); ctx.lineWidth = w * 0.16; ctx.lineCap = 'round'; const n = Math.max(3, Math.round(smp.len / 0.11));
        for (let i = 1; i < n; i++) { const p = smp.at(i / n), a = p.angle + Math.PI / 2, h = w * 0.3; ctx.beginPath(); ctx.moveTo(X(p.x) - Math.cos(a) * h, Y(p.y) - Math.sin(a) * h); ctx.lineTo(X(p.x) + Math.cos(a) * h, Y(p.y) + Math.sin(a) * h); ctx.stroke(); } ctx.restore();
      }
      /* plămânii: trei lobi la dreapta, doi la stânga, cu bronhii ca niște crengi */
      function drawLungs(X, Y, U, t) {
        const br = 1 + 0.03 * Math.sin(t * 1.6);
        A.cut(ctx, (c) => A.roundRectPath(c, X(-0.04), Y(-1.1), U * 0.08, U * 0.26, U * 0.03), '#fff0d8', { box: [X(-0.04), Y(-1), X(0.05), Y(-1)], line: '#5a1a30', lw: Math.max(2, U * 0.01) }); ctx.strokeStyle = '#e0b48a'; ctx.lineWidth = U * 0.01; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(X(-0.026), Y(-1.05 + i * 0.045)); ctx.lineTo(X(0.026), Y(-1.05 + i * 0.045)); ctx.stroke(); }
        for (const sg of [-1, 1]) {
          ctx.save(); ctx.translate(X(sg * 0.31), Y(-0.8)); ctx.scale(br * sg * U, br * U);
          const lobes = sg < 0 ? [[[-0.1, -0.2], [-0.24, -0.17], [-0.31, -0.02], [-0.2, 0.0], [-0.02, -0.06], [0.05, -0.14]], [[-0.31, 0.0], [-0.35, 0.1], [-0.18, 0.13], [0.06, 0.06], [0.08, -0.04], [-0.02, -0.04], [-0.18, 0.02]], [[-0.35, 0.12], [-0.34, 0.22], [-0.16, 0.2], [0.06, 0.16], [0.1, 0.08], [-0.16, 0.155]]]
            : [[[-0.1, -0.2], [-0.25, -0.16], [-0.33, 0.02], [-0.3, 0.07], [-0.1, 0.03], [0.07, -0.04], [0.05, -0.14]], [[-0.33, 0.09], [-0.35, 0.21], [-0.16, 0.2], [0.05, 0.16], [0.02, 0.08], [0.08, -0.01], [-0.1, 0.055]]];
          lobes.forEach((p, i) => A.cut(ctx, p, ['#f09aa6', '#e9838f', '#dd6f80'][i], { dark: 0.36, line: '#7a2540', lw: 0.011 }));
          ctx.strokeStyle = '#fff0e0'; ctx.lineCap = 'round'; ctx.globalAlpha *= 0.85;
          for (const [w, p] of [[0.022, [0.1, -0.1, 0.0, -0.06, -0.08, -0.02]], [0.013, [-0.04, -0.04, -0.1, -0.1, -0.15, -0.11]], [0.013, [-0.08, -0.02, -0.16, 0.03, -0.24, 0.03]], [0.013, [-0.06, -0.03, -0.08, 0.08, -0.16, 0.13]], [0.008, [-0.15, 0.03, -0.22, 0.09, -0.27, 0.12]], [0.008, [-0.1, -0.1, -0.12, -0.14, -0.1, -0.16]]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); ctx.stroke(); }
          ctx.restore();
        }
        A.label(ctx, 'Plămâni', X(0.84), Y(-0.9), { size: A.labelSize(U), bg: A.LABEL_BG, color: '#ffd3de' });
      }
      /* celulele corpului care primesc oxigenul */
      const CELLS = Array.from({ length: 13 }, (_, i) => [-0.54 + i * 0.09 + Math.sin(i * 5.1) * 0.012, 0.83 + Math.sin(i * 2.7) * 0.045, 0.05 + (i % 3) * 0.006, i * 1.3]);
      function drawCells(X, Y, U, t) {
        for (const [x, y, r, s] of CELLS) {
          A.blob(ctx, X(x), Y(y), r * U, t * 0.5, { seed: s, amp: 0.16, points: 7 }); ctx.fillStyle = s % 2 > 1 ? '#f4b58c' : '#f7c9a0'; ctx.fill(); A.grainFill(ctx, X(x - r), Y(y - r), X(x + r), Y(y + r), { dark: 0.3, light: 0.3 });
          ctx.strokeStyle = '#8a4636'; ctx.lineWidth = Math.max(1.4, U * 0.007); ctx.stroke(); ctx.fillStyle = '#5a1a30'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(X(x) + q * U * 0.014, Y(y) - U * 0.004, U * 0.0062, 0, TAU); ctx.fill(); } ctx.strokeStyle = '#5a1a30'; ctx.lineWidth = Math.max(1, U * 0.005); ctx.beginPath(); ctx.arc(X(x), Y(y) + U * 0.006, U * 0.01, 0.2, Math.PI - 0.2); ctx.stroke();
        }
      }

      function frame(dt, t) {
        phase = (phase + dt * bpm / 60) % 1;
        const env = envelope(phase), Va = env.v, Aa = env.a;
        const beatMul = 1 + 1.2 * bump(phase, 0.12, 0.42);
        flowU = (flowU + dt * (bpm / 70) * 0.11 * beatMul) % 1;
        const squeeze = A.spring(beatS, Va, dt, 260, 18);
        const U = api.unit, cx = api.cx, cy = api.cy;
        const X = (x) => cx + x * U, Y = (y) => cy + y * U;

        const d3 = G.desen(dt, (c) => { c.stare({ f: flowU, a: Aa, v: clamp(squeeze, 0, 1), br: Math.sin(t * 1.6) }); return { pas: 0, plan: { k: U, x0: cx, y0: cy, d: 7 } }; });
        if (d3 && !G.ok) return;
        if (d3) { ctx = api.gol; const q = G.ctl.cam; [q.AD, q.VD, q.AS, q.VS].forEach((f, i) => { const p = G.pj(f()); CH[i].x = (p[0] - cx) / U; CH[i].y = (p[1] - cy) / U; }); }
        /* fundal: cel comun al secțiunii Corpul omenesc */
        A.scene(ctx, api.W, api.H, 'body');

        /* rețeaua de capilare (corp + plămâni) */
        drawLungs(X, Y, U, t);
        drawCells(X, Y, U, t);
        capillaryBed(X, Y, U, SEG[5], t, 1);
        capillaryBed(X, Y, U, SEG[0], t, -1);
        if (d3) { ctx = api.ctx; A.label(ctx, 'Plămâni', X(0.84), Y(-0.9), { size: A.labelSize(U), bg: A.LABEL_BG, color: '#ffd3de' }); }
        A.label(ctx, 'Restul corpului', X(0), Y(0.96), { size: A.labelSize(U), bg: A.LABEL_BG });

        if (d3) ctx = api.gol;
        /* vasele mari: tuburi curbe cu luciu; artera pulmonară sub aortă */
        const vw = (w) => w * U * (1 + 0.06 * squeeze);
        vessel(SEG[1].pts.map((p) => [X(p[0]), Y(p[1])]), vw(SEG[1].w), BLUE, SEG[1].smp, X, Y, t);
        vessel(SEG[6].pts.map((p) => [X(p[0]), Y(p[1])]), vw(SEG[6].w), '#d8364c', SEG[6].smp, X, Y, t);
        vessel(SEG[4].pts.map((p) => [X(p[0]), Y(p[1])]), vw(SEG[4].w), '#4a6ae6', SEG[4].smp, X, Y, t);
        vessel(SEG[9].pts.map((p) => [X(p[0]), Y(p[1])]), vw(SEG[9].w), RED, SEG[9].smp, X, Y, t);
        /* globule pe vase (în spatele inimii) */
        const gr = Math.max(5, U * 0.03), spR = rbcSprite('r', '#ff5a6a'), spB = rbcSprite('b', '#6d8cff');
        const inside = [];
        for (let i = 0; i < N; i++) {
          const g = GL[i], p = sampleLoop(flowU + g.o);
          const px = X(p.x), py = Y(p.y);
          if (p.inside) { inside.push([px, py, p.red]); continue; }
          drawRBC(px, py, p.red);
        }
        function drawRBC(px, py, red) {
          const r = gr;
          if (red > 0.02 && red < 0.98) { ctx.globalAlpha = 1 - red; ctx.drawImage(spB, px - r, py - r, r * 2, r * 2); ctx.globalAlpha = red; ctx.drawImage(spR, px - r, py - r, r * 2, r * 2); ctx.globalAlpha = 1; }
          else ctx.drawImage(red >= 0.5 ? spR : spB, px - r, py - r, r * 2, r * 2);
        }

        /* ===== INIMA ===== */
        const hx = X(0), hy = Y(0.12), hsx = U * 0.5, hsy = U * 0.54;
        const sx = 1 - 0.045 * squeeze + 0.012 * Aa, sy = 1 - 0.06 * squeeze + 0.01 * Aa;
        /* conturul: bază lată sus, vârful jos spre dreapta ecranului */
        const HP = [[-0.2, -0.6], [-0.56, -0.7], [-0.88, -0.5], [-0.97, -0.12], [-0.86, 0.26], [-0.58, 0.58], [-0.14, 0.86], [0.3, 1.08], [0.52, 1.0], [0.78, 0.66], [0.97, 0.16], [0.96, -0.24], [0.8, -0.56], [0.48, -0.68], [0.18, -0.58]].map((p) => [p[0] * hsx, p[1] * hsy]);
        const heartPath = (c) => A.smoothPath(c || ctx, HP, true);
        A.groundShadow(ctx, hx + U * 0.1, hy + hsy * 1.04, hsx * 0.7, hsy * 0.1, 0.3);
        ctx.save(); ctx.translate(hx, hy); ctx.scale(sx, sy);
        const P = (a) => a.map((p) => [p[0] * U, (p[1] - 0.12) * U]), lw = Math.max(1.5, U * 0.008);
        /* urechiușele atriilor: două „buzunare” încrețite */
        for (const sg of [-1, 1]) A.cut(ctx, P(sg < 0 ? [[-0.3, -0.27], [-0.42, -0.25], [-0.49, -0.16], [-0.5, -0.06], [-0.42, -0.08], [-0.36, -0.1], [-0.28, -0.18]] : [[0.3, -0.26], [0.42, -0.24], [0.5, -0.14], [0.5, -0.03], [0.43, -0.06], [0.37, -0.1], [0.28, -0.17]]), sg < 0 ? '#9a4a78' : '#d0565a', { line: '#5a1a30', lw: lw });
        /* mușchiul, tăiat ca o felie: margine închisă și carne deschisă */
        A.cut(ctx, heartPath, '#a92f42', { box: [-hsx * 0.7, -hsy * 0.7, hsx * 0.7, hsy * 1.1], dark: 0.5, light: 0.2, line: '#5a1a30', lw: lw * 1.6 });
        ctx.save(); ctx.scale(0.915, 0.925); A.cut(ctx, heartPath, '#e2766c', { box: [-hsx * 0.7, -hsy * 0.7, hsx * 0.8, hsy * 1.1], dark: 0.3, light: 0.3 }); ctx.clip();
        /* fibrele se răsucesc spre vârf */
        ctx.strokeStyle = 'rgba(150,40,55,0.3)'; ctx.lineWidth = Math.max(1, U * 0.006); ctx.beginPath();
        for (let i = 0; i < 11; i++) { const k = i / 10; ctx.moveTo(lerp(-0.95, 1.05, k) * hsx, (-0.2 + Math.sin(k * 3.1) * 0.1) * hsy); ctx.quadraticCurveTo(lerp(-0.7, 1.05, k) * hsx, 0.6 * hsy, lerp(0.1, 0.62, k) * hsx, 1.05 * hsy); } ctx.stroke(); ctx.restore();
        /* camerele: forme adevărate — atriul ca o pungă, ventriculul drept ca o semilună, cel stâng lung, cu perete gros */
        const cav = (pts, c, shrink, mus) => {
          const q = P(pts), m = q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0]), base = c === 'r' ? '#d8303f' : '#3a5fd0', dk = c === 'r' ? '#7a1426' : '#1f2f7e';
          ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(shrink, shrink); ctx.translate(-m[0], -m[1]);
          A.cut(ctx, q, base, { dark: 0.5, light: 0.3, line: dk, lw: lw * 1.3 });
          /* stâlpii mici de mușchi care țin corzile valvelor */
          if (mus) for (const [x, y, a] of mus) { ctx.save(); ctx.translate(x * U, (y - 0.12) * U); ctx.rotate(a); A.cut(ctx, [[-0.022 * U, 0.03 * U], [-0.014 * U, -0.05 * U], [0, -0.075 * U], [0.014 * U, -0.05 * U], [0.022 * U, 0.03 * U]], c === 'r' ? '#a82334' : '#2c48a8', { dark: 0.3 }); ctx.restore(); }
          ctx.restore();
        };
        cav([[-0.2, -0.17], [-0.32, -0.16], [-0.38, -0.05], [-0.33, 0.06], [-0.2, 0.09], [-0.08, 0.05], [-0.06, -0.06], [-0.1, -0.15]], 'b', 1 - 0.16 * Aa);
        cav([[-0.08, 0.1], [-0.2, 0.13], [-0.35, 0.13], [-0.35, 0.25], [-0.24, 0.39], [-0.08, 0.5], [0.02, 0.53], [-0.03, 0.4], [-0.05, 0.24]], 'b', 1 - 0.2 * squeeze, [[-0.24, 0.34, -0.5], [-0.1, 0.42, -0.2]]);
        cav([[0.1, -0.15], [0.22, -0.18], [0.35, -0.13], [0.38, -0.02], [0.3, 0.06], [0.16, 0.07], [0.08, 0.0]], 'r', 1 - 0.16 * Aa);
        cav([[0.1, 0.11], [0.2, 0.13], [0.33, 0.12], [0.35, 0.26], [0.3, 0.42], [0.22, 0.54], [0.15, 0.46], [0.09, 0.3]], 'r', 1 - 0.28 * squeeze, [[0.28, 0.42, 0.25], [0.15, 0.4, -0.1]]);
        /* valvele: foițe crem care se deschid lin când ventriculul se relaxează */
        const openK = 1 - clamp(squeeze * 1.6, 0, 1);
        for (const vx of [-0.21, 0.215]) for (const sd of [-1, 1]) {
          const bx = (vx + sd * 0.1) * U, y0 = -0.02 * U, L = 0.105 * U;
          ctx.save(); ctx.translate(bx, y0); ctx.scale(-sd, 1); ctx.rotate(lerp(0.05, 1.05, openK));
          A.cut(ctx, [[-0.01 * U, -0.014 * U], [L * 0.5, -0.02 * U], [L, 0], [L * 0.5, 0.016 * U], [-0.01 * U, 0.014 * U]], '#ffe9cf', { dark: 0.25, line: '#7a2a3a', lw: lw * 0.8 }); ctx.restore();
        }
        /* grăsimea galbenă și arterele coronare din șanțuri */
        ctx.save(); ctx.beginPath(); heartPath(); ctx.clip();
        for (const q of [[[-0.52, -0.1], [-0.46, 0.14], [-0.34, 0.33], [-0.14, 0.53]], [[0.5, 0.0], [0.47, 0.24], [0.38, 0.46], [0.27, 0.62]]]) {
          const z = P(q); ctx.lineCap = 'round'; ctx.strokeStyle = '#f2bd62'; ctx.lineWidth = U * 0.034; ctx.beginPath(); A.smoothPath(ctx, z, false); ctx.stroke(); ctx.strokeStyle = '#d8303f'; ctx.lineWidth = U * 0.014; ctx.stroke();
          ctx.lineWidth = U * 0.008; ctx.beginPath(); z.slice(1, 3).forEach((p, i) => { const d = p[0] < 0 ? 1 : -1; ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + d * 0.02 * U, p[1] + 0.05 * U, p[0] + d * 0.055 * U, p[1] + 0.07 * U); }); ctx.stroke();
        }
        ctx.restore(); ctx.restore();

        /* globule în interiorul camerelor */
        for (const g of inside) drawRBC(g[0], g[1], g[2]);

        ctx = api.ctx;
        /* etichete */
        const fsz = A.fs(U, 0.062, 14);
        for (const [c, t2] of [[CH[0], 'AD'], [CH[1], 'VD'], [CH[2], 'AS'], [CH[3], 'VS']]) A.text(ctx, t2, X(c.x), Y(c.y), { size: fsz, weight: 800 });
        const fsm = A.fs(U, 0.04, 12);
        const ps = d3 ? G.pj(G.ctl.cam.sept()) : [X(0.02), Y(0.56)], pv = d3 ? G.pj(G.ctl.cam.valve()) : [X(0.02), Y(0.14)];
        A.text(ctx, 'sept', ps[0], ps[1], { size: fsm, color: '#ffd6dc' });
        A.text(ctx, 'valve', pv[0], pv[1], { size: fsm, color: '#fff0e0' });
        A.label(ctx, 'din corp', X(-0.82), Y(-0.3), { size: A.labelSize(U), bg: A.LABEL_BG, color: '#c8d6ff' });
        A.label(ctx, 'spre corp', X(0.82), Y(-0.08), { size: A.labelSize(U), bg: A.LABEL_BG, color: '#ffd0d6' });

        /* EKG într-un panou curat */
        const ev = bump(phase, 0.03, 0.10) * 0.2 + (phase > 0.14 && phase < 0.2 ? Math.sin(Math.PI * (phase - 0.14) / 0.06) * 1.0 : 0) - (phase > 0.2 && phase < 0.24 ? 0.25 : 0) + bump(phase, 0.32, 0.46) * 0.3;
        ecg.push(ev); if (ecg.length > 240) ecg.shift();
        const pw = Math.round(clamp(api.freeW * 0.3, 150, 270)), ph = Math.round(clamp(U * 0.3, 70, 96));
        const px0 = 12, py0 = Math.max(70, cy - U + 4);
        ctx.save(); ctx.translate(px0 + pw / 2, py0 + ph / 2); ctx.rotate(-0.012); ctx.translate(-px0 - pw / 2, -py0 - ph / 2); A.cut(ctx, (c) => A.roundRectPath(c, px0, py0, pw, ph, 3), '#fff8ea', { box: [px0, py0, px0 + pw * 0.3, py0 + ph], dark: 0.12, light: 0.1, line: '#5a1a30', lw: 2 }); ctx.restore();
        const gx0 = px0 + 10, gy0 = py0 + 8, gw = pw - 20, gh = ph - 30;
        ctx.save(); ctx.strokeStyle = 'rgba(232,110,110,0.34)'; ctx.lineWidth = 1;
        for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(gx0 + i * gw / 8, gy0); ctx.lineTo(gx0 + i * gw / 8, gy0 + gh); ctx.stroke(); }
        for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(gx0, gy0 + i * gh / 3); ctx.lineTo(gx0 + gw, gy0 + i * gh / 3); ctx.stroke(); }
        const base = gy0 + gh * 0.68, amp = gh * 0.62;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        const trace = () => { ctx.beginPath(); ecg.forEach((v, i) => { const qx = gx0 + i / 240 * gw, qy = base - v * amp; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }); };
        ctx.strokeStyle = '#2f2140'; ctx.lineWidth = 2.6; trace(); ctx.stroke();
        if (ecg.length) { const lx = gx0 + (ecg.length - 1) / 240 * gw, ly = base - ecg[ecg.length - 1] * amp; /* creionul care desenează */ A.cut(ctx, [[lx, ly], [lx + 4, ly - 9], [lx + 19, ly - 27], [lx + 25, ly - 22], [lx + 10, ly - 4]], '#e8553c', { t: 0, line: '#2f2140', lw: 1.6 }); A.cut(ctx, [[lx, ly], [lx + 4, ly - 9], [lx + 10, ly - 4]], '#ffd9a0', { t: 0, line: '#2f2140', lw: 1.4 }); }
        ctx.restore();
        A.text(ctx, 'EKG · ' + bpm + ' bătăi/min', px0 + 10, py0 + ph - 11, { size: A.fs(U, 0.036, 12), align: 'left', color: '#5a1a30', halo: false, raw: true });
        /* inimioara care bate (desenată) */
        const hs = 9 * (1 + 0.35 * squeeze);
        miniHeart(ctx, px0 + pw - 16, py0 + ph - 12, hs, '#ff5a6e');

        info.innerHTML = 'Pompează ~<b>' + fmt(bpm * 0.07, 1) + ' litri/minut</b> · ~<b>' + fmt(bpm * 1440 / 1000, 0) + ' mii de bătăi pe zi</b>';
      }
      return { frame: frame };
    }
  });
})();
