/* Modul: Straturile Pământului — secțiune ilustrată prin planetă (rocă, magmă care curge, nucleu incandescent) */
(function () {
  const A = window.Art;
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmtN = (v, d) => v.toLocaleString('ro-RO', { maximumFractionDigits: d === undefined ? 0 : d });
  const mixc = (c1, c2, t) => { t = clamp(t, 0, 1); return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; };
  const N2 = A.noise2;
  const fbm = (x, y) => N2(x, y) * 0.6 + N2(x * 2.1 + 5, y * 2.1) * 0.3 + N2(x * 4.3 + 9, y * 4.3) * 0.15;

  /* ---------- texturi pre-randate (o dată pe mărime) ---------- */
  /* exteriorul globului: ocean, continente organice, nori, lumină din stânga-sus */
  function globeTex(R) {
    const S = Math.ceil(R * 2 + 4);
    return A.cached('ly-globe4', S, S, (c, w) => {
      const d = c.createImageData(w, w), h = w / 2;
      let lx = -0.55, ly = 0.5, lz = 0.67; const ln = Math.hypot(lx, ly, lz); lx /= ln; ly /= ln; lz /= ln;
      const EM = A.earthMap(), tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const nx = (i + 0.5 - h) / R, ny = (j + 0.5 - h) / R, r2 = nx * nx + ny * ny, o = (j * w + i) * 4;
        const r = Math.sqrt(r2), al = clamp((1 - r) * R + 0.5, 0, 1); if (al <= 0) continue;
        const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r2))), y = -ny;
        const y1 = y * ct - z * st, z1 = y * st + z * ct;
        const lat = Math.asin(clamp(y1, -1, 1)) * 57.3, lon = Math.atan2(nx, z1) * 57.3, alat = Math.abs(lat);
        /* coordonate 3D pentru zgomot fără cusătură */
        const X = nx * 1.6, Y = y1 * 1.6, Z = z1 * 1.6;
        /* continentele adevărate, cu Europa și Africa în față */
        const u = ((lon + 8 + 540) % 360) / 360, q = EM.d[clamp(Math.floor((90 - lat) / 180 * EM.h), 0, EM.h - 1) * EM.w + Math.floor(u * EM.w) % EM.w];
        let col = [q & 255, (q >> 8) & 255, (q >> 16) & 255];
        const cl = A.band((fbm(X * 2.2 + 11, Y * 4.5 + Z * 1.5) - 0.2) * 2.4, 1) * 0.92;
        col = mixc(col, [250, 252, 255], cl);
        const lam = nx * lx + y * ly + z * lz, day = A.band((lam + 0.15) / 0.55, 3), sh = 0.12 + 0.9 * day * day * (3 - 2 * day);
        const f = Math.pow(1 - z, 2.5) * 0.7 * (0.3 + day);
        d.data[o] = clamp(col[0] * sh + 110 * f, 0, 255); d.data[o + 1] = clamp(col[1] * sh + 180 * f, 0, 255); d.data[o + 2] = clamp(col[2] * sh + 255 * f, 0, 255); d.data[o + 3] = al * 255;
      }
      c.putImageData(d, 0, 0);
    });
  }
  const INK = '#2f2140';
  /* interiorul: mantaua (rocă fierbinte cu pene de căldură) + nucleul extern (metal topit) — la jumătate de rezoluție */
  function innerTex(R, which) {
    const S = Math.max(64, Math.ceil(R));
    return A.cached('ly2-' + which, S * 2, S * 2, (c, w) => {
      const h = w / 2; c.translate(h, h);
      /* inel cu margine vălurită, tăiat din hârtie */
      const ring = (r, col, n, am, ph) => { c.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 180 * TAU, q = r * h + Math.sin(a * n + ph) * am * h; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); A.grainFill(c, -r * h * 0.7, -r * h * 0.7, r * h * 0.8, r * h * 0.8, { dark: 0.2, light: 0.26 }); };
      const curl = (x, y, r, sd) => { c.beginPath(); for (let a = 0; a < 10; a += 0.35) c.lineTo(x + Math.cos(a * sd) * r * (1 - a / 12), y + Math.sin(a * sd) * r * (1 - a / 12)); c.stroke(); };
      c.lineCap = 'round';
      if (which === 'mantle') {
        [[1.02, '#a8321f', 1, 0, 0], [0.95, '#c9431f', 26, 0.012, 0], [0.84, '#e8553c', 20, 0.016, 1], [0.72, '#f0752e', 16, 0.018, 2], [0.61, '#f59a34', 14, 0.016, 3]].forEach((q) => ring.apply(null, q));
        c.strokeStyle = 'rgba(255,236,180,0.6)'; c.lineWidth = h * 0.011;
        for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + 0.1, q = (i % 2 ? 0.88 : 0.69) * h; curl(Math.cos(a) * q, Math.sin(a) * q, h * (i % 2 ? 0.045 : 0.036), i % 4 < 2 ? 1 : -1); }
      } else {
        [[1.02, '#f08a2e', 1, 0, 0], [0.88, '#f8a83a', 12, 0.03, 0], [0.7, '#ffc23d', 9, 0.03, 1], [0.52, '#ffd86a', 7, 0.025, 2]].forEach((q) => ring.apply(null, q));
        c.strokeStyle = 'rgba(200,84,24,0.55)'; c.lineWidth = h * 0.022; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; curl(Math.cos(a) * h * 0.78, Math.sin(a) * h * 0.78, h * 0.085, 1); }
      }
    });
  }

  /* ============================================================
     4) STRATURILE PĂMÂNTULUI
     ============================================================ */
  defineModule({
    id: 'layers', title: 'Straturile Pământului', sub: 'Coboară până în centrul planetei',
    start: function (api) {
      let ctx = api.ctx; const G = api.scena('straturi');
      let depth = 0, drilling = false, quake = null, selLayer = -1, selGlow = 0, lastDepth = 0, bitSpin = 0;
      const LAY = [
        { n: 'Scoarța', a: 0, b: 35, c: '#8b6d4a', t: 'Stratul subțire pe care trăim: 5–70 km grosime. Pe scara unui măr, e cât coaja lui.' },
        { n: 'Mantaua', a: 35, b: 2900, c: '#d2531c', t: 'Rocă fierbinte, care curge foarte, foarte încet (cm pe an). Reprezintă ~84% din volumul Pământului. Curenții ei mișcă plăcile tectonice.' },
        { n: 'Nucleul extern', a: 2900, b: 5150, c: '#f5a623', t: 'Fier și nichel topite, lichide! Mișcarea lor creează câmpul magnetic al Pământului, care ne apără de vântul solar.' },
        { n: 'Nucleul intern', a: 5150, b: 6371, c: '#fff1b5', t: 'O bilă solidă de fier, cât 70% din Lună. E atât de fierbinte ca suprafața Soarelui (~5.400°C), dar presiunea uriașă o ține solidă.' }
      ];
      const TAB = [[0, 15, 0], [35, 600, 1], [100, 1300, 3.5], [410, 1600, 14], [2900, 3700, 135], [5150, 5000, 329], [6371, 5400, 364]];
      const lookup = (d, k) => { for (let i = 1; i < TAB.length; i++) if (d <= TAB[i][0]) return lerp(TAB[i - 1][k], TAB[i][k], (d - TAB[i - 1][0]) / (TAB[i][0] - TAB[i - 1][0])); return TAB[TAB.length - 1][k]; };
      const layerOf = (d) => LAY.findIndex((l) => d >= l.a && d < l.b) < 0 ? 3 : LAY.findIndex((l) => d >= l.a && d < l.b);
      const r1 = api.row('');
      const sl = api.slider(r1, { label: 'Adâncimea', min: 0, max: 1, step: 0.001, value: 0, fmt: () => fmtN(depth) + ' km', onInput: (v) => { depth = Math.pow(v, 2.2) * 6371; drilling = false; } });
      api.button(r1, '⛏️ Sapă singur', () => { drilling = true; if (depth >= 6370) { depth = 0; } });
      api.button(r1, '💥 Cutremur', () => { quake = { t: 0 }; api.say('<b>Unde seismice.</b> Undele P (verzi) trec prin tot Pământul. Undele S (roșii) NU trec prin nucleul extern — așa au aflat oamenii de știință că e lichid!', 10000); });
      const info = api.row('');
      const readout = document.createElement('div'); readout.className = 'mod-readout'; info.appendChild(readout);
      api.say('Trage de glisor ca să sapi spre centrul Pământului. Atinge un strat ca să afli despre el. Cea mai adâncă gaură făcută de oameni (Kola, Rusia) are doar 12 km!', 9000);
      api.pointer({ down: (x, y) => { const dx = x - api.cx, dy = y - api.cy, r = Math.hypot(dx, dy) / (api.unit * 0.86) * 6371; if (r < 6371) { const li = layerOf(6371 - r); selLayer = li; selGlow = 1; api.say('<b>' + LAY[li].n + '</b> (' + fmtN(LAY[li].a) + '–' + fmtN(LAY[li].b) + ' km). ' + LAY[li].t, 12000); } } });
      let lastL = -1;

      /* tremur natural: unde netede cu frecvențe diferite (nu zgomot aleator la fiecare cadru) */
      const nz = (t, k, ph) => 0.5 * Math.sin(t * 6.7 * k + ph) + 0.3 * Math.sin(t * 11.9 * k + ph * 2.3 + 1.7) + 0.2 * Math.sin(t * 19.3 * k + ph * 0.6 + 0.4);
      function frame(dt, t) {
        if (drilling) { depth = Math.min(6371, depth + dt * 330 + depth * dt * 0.12); sl.set(Math.pow(depth / 6371, 1 / 2.2)); if (depth >= 6371) drilling = false; }
        if (quake) { quake.t += dt; if (quake.t > 9) quake = null; }
        const cx = api.cx, cy = api.cy, R = api.unit * 0.86, U = api.unit, W = api.W, H = api.H;
        const px = (km) => km / 6371 * R;
        const rOC = px(6371 - 2900), rIC = px(6371 - 5150);
        selGlow = Math.max(0, selGlow - dt * 0.15);

        let qx = 0, qy = 0;
        if (quake) { const q = quake.t, amp = Math.exp(-Math.pow((q - 0.35) / 0.18, 2)) * 5 + (q < 0.7 ? 0 : Math.min(1, (q - 0.7) / 0.9)) * Math.exp(-Math.max(0, q - 2.4) / 1.7) * 11; qx = nz(q, 1, 0.3) * amp; qy = nz(q, 1.25, 2.1) * amp * 0.42; }
        const d3 = G.desen(dt, (c) => { c.stare({ ad: depth / 6371, sp: bitSpin, hi: selLayer >= 0 && selGlow > 0 ? selLayer : -1 }); return { pas: 0, plan: { k: R, x0: cx + qx, y0: cy + qy, d: 6.5, lat: 2.5, sus: 0.7 } }; });
        if (d3 && !G.ok) return;
        /* fundal */
        if (!d3) ctx.drawImage(A.cached('ly-bg', W, H, (c, w, h) => { A.scene(c, w, h, 'space'); A.stars(c, w, h, 0, { alpha: 0.35, n: Math.round(Math.min(100, w * h / 10000)) }); }), 0, 0, W, H);

        /* cutremur: tot desenul tremură, tot mai slab pe măsură ce undele se sting */
        ctx.save();
        if (quake) {
          const q = quake.t, jolt = Math.exp(-Math.pow((q - 0.35) / 0.18, 2)) * 5;                       // prima zdruncinătură (unda P)
          const main = (q < 0.7 ? 0 : Math.min(1, (q - 0.7) / 0.9)) * Math.exp(-Math.max(0, q - 2.4) / 1.7) * 11;   // scuturarea principală (unda S), apoi se stinge lent
          const amp = jolt + main;
          ctx.translate(nz(q, 1, 0.3) * amp, nz(q, 1.25, 2.1) * amp * 0.42);
          ctx.rotate(nz(q, 0.8, 4.2) * amp * 0.0011);
        }

        if (d3) ctx = api.gol;
        /* câmpul magnetic: linii de dipol, cu „curgere” lentă */
        ctx.save(); ctx.lineCap = 'round';
        for (const L of [1.45, 1.8, 2.25]) for (const side of [-1, 1]) {
          ctx.beginPath();
          for (let i = 0; i <= 60; i++) { const th = 0.12 + (Math.PI - 0.24) * i / 60, r = R * L * Math.pow(Math.sin(th), 2); const x = cx + side * r * Math.sin(th), y = cy - r * Math.cos(th); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.strokeStyle = A.rgba('#9fd0ff', 0.28); ctx.lineWidth = 1.5; ctx.stroke();
        }
        ctx.restore();


        /* felia scoasă: exteriorul globului (fără felie) */
        const wa0 = -Math.PI / 2 - 0.12, wa1 = 0.12;
        const gt = globeTex(R);
        ctx.save();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * 1.3, wa1, wa0 + Math.PI * 2); ctx.closePath(); ctx.clip();
        ctx.drawImage(gt, Math.round(cx - gt.width / 2), Math.round(cy - gt.height / 2));
        ctx.restore();

        /* felia (interior) */
        ctx.save();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, wa0, wa1); ctx.closePath(); ctx.clip();
        /* mantaua curge încet */
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.02); ctx.drawImage(innerTex(R, 'mantle'), -R, -R, R * 2, R * 2); ctx.restore();
        /* curenți de convecție în manta */
        ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, R * 0.012);
        for (const [ac, dir] of [[-Math.PI / 2 + 0.3, 1], [-Math.PI / 4, -1], [-0.3, 1]]) {
          const r0 = rOC + (R - rOC) * 0.2, r1c = R - (R - rOC) * 0.16, da = 0.24;
          ctx.beginPath(); ctx.arc(cx, cy, r1c, ac - da, ac + da); ctx.arc(cx, cy, r0, ac + da, ac - da, true); ctx.closePath();
                    ctx.setLineDash([R * 0.025, R * 0.045]); ctx.lineDashOffset = t * R * 0.03 * dir; ctx.strokeStyle = A.rgba('#ffe2b0', 0.4); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.restore();
        /* nucleul extern: metal lichid care se rotește */
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rOC, 0, TAU); ctx.clip();
        ctx.translate(cx, cy); ctx.rotate(-t * 0.08); ctx.drawImage(innerTex(R, 'core'), -rOC, -rOC, rOC * 2, rOC * 2); ctx.restore();
        /* nucleul intern: o minge fierbinte de fier, care zâmbește */
        ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(cx, cy, rIC, 0, TAU); ctx.fill(); A.grainFill(ctx, cx - rIC, cy - rIC, cx + rIC, cy + rIC, { dark: 0.14, light: 0.3 });
        /* granițele dintre straturi */
        ctx.lineWidth = Math.max(2, R * 0.011); ctx.strokeStyle = INK;
        for (const r of [rOC, rIC]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); }
        A.face(ctx, cx + rIC * 0.42, cy - rIC * 0.46, rIC * 0.17, quake ? 'wow' : 'smile', INK, 'rgba(244,138,168,0.8)');
        /* scoarța: pământ, rocă și iarbă (exagerată puțin ca să se vadă) */
        const cw = Math.max(5, px(35) * 2.2);
        ctx.lineWidth = cw + 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, R - cw / 2, 0, TAU); ctx.stroke();
        ctx.lineWidth = cw; ctx.strokeStyle = '#7a4a60'; ctx.stroke(); ctx.lineWidth = cw * 0.5; ctx.strokeStyle = '#eab86e'; ctx.setLineDash([R * 0.05, R * 0.02]); ctx.beginPath(); ctx.arc(cx, cy, R - cw * 0.55, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#5fa64a'; ctx.lineWidth = Math.max(2, cw * 0.34); ctx.beginPath(); ctx.arc(cx, cy, R - cw * 0.1, 0, TAU); ctx.stroke();
        /* stratul selectat */
        if (selLayer >= 0 && selGlow > 0) {
          const ro = R - px(LAY[selLayer].a), ri = R - px(LAY[selLayer].b);
          ctx.save(); ctx.fillStyle = A.rgba('#ffe7a0', 0.22 * Math.min(1, selGlow * 2)); ctx.beginPath(); ctx.arc(cx, cy, Math.max(ro, ri + 3), 0, TAU); ctx.arc(cx, cy, Math.max(0, ri), 0, TAU, true); ctx.fill(); ctx.restore();
        }
        /* umbră pe pereții tăieturii, pentru adâncime */
        for (const [a, col] of [[wa0, 'rgba(255,255,255,0.12)'], [wa1, 'rgba(0,0,0,0.35)']]) {
          const nx = Math.cos(a + (a === wa0 ? 1 : -1) * Math.PI / 2), ny = Math.sin(a + (a === wa0 ? 1 : -1) * Math.PI / 2);
          const g = ctx.createLinearGradient(cx, cy, cx + nx * R * 0.12, cy + ny * R * 0.12); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        }
        ctx.restore();
        ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2.4, R * 0.013); ctx.beginPath(); ctx.moveTo(cx + Math.cos(wa0) * R, cy + Math.sin(wa0) * R); ctx.lineTo(cx, cy); ctx.lineTo(cx + Math.cos(wa1) * R, cy + Math.sin(wa1) * R); ctx.stroke();

        /* atmosfera, în afara tăieturii */
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = A.rgba('#6fb8ff', 0.18); ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.arc(cx, cy, R * 1.03, wa1 + 0.04, wa0 + Math.PI * 2 - 0.04); ctx.stroke();
        ctx.strokeStyle = A.rgba('#bfe3ff', 0.35); ctx.lineWidth = Math.max(1.5, R * 0.008); ctx.beginPath(); ctx.arc(cx, cy, R * 1.002, wa1 + 0.02, wa0 + Math.PI * 2 - 0.02); ctx.stroke();
        ctx.restore();

        /* burghiul: turlă la suprafață + tijă metalică + vârf care se rotește */
        const top = cy - R, by = top + px(depth), sw = Math.max(4, U * 0.022), th = U * 0.16;
        if (depth > 0.5) { ctx.strokeStyle = 'rgba(20,8,4,0.7)'; ctx.lineWidth = sw * 1.6; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, by); ctx.stroke(); }
        ctx.save(); ctx.lineCap = 'round';
        for (const [c, w] of [[INK, sw * 0.5 + 4], ['#e8553c', sw * 0.5 + 1]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(cx - th * 0.38, top + 1); ctx.lineTo(cx, top - th); ctx.lineTo(cx + th * 0.38, top + 1);
          for (let k = 1; k <= 3; k++) { const yy = top - th * k / 4, hw = th * 0.38 * (1 - k / 4), h2 = th * 0.38 * (1 - (k - 1) / 4), y2 = top - th * (k - 1) / 4; ctx.moveTo(cx - hw, yy); ctx.lineTo(cx + hw, yy); if (k < 3) { ctx.moveTo(cx - h2, y2); ctx.lineTo(cx + hw, yy); ctx.moveTo(cx + h2, y2); ctx.lineTo(cx - hw, yy); } } ctx.stroke(); }
        ctx.restore();
        { const ph = Math.max(1, by - (top - th * 0.9) - sw * 1.2); ctx.fillStyle = '#fff3d6'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(cx - sw / 2, top - th * 0.9, sw, ph); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = '#3f9a94'; ctx.lineWidth = sw * 0.45; const so = (bitSpin * 3) % 1 * sw * 2; for (let y = top - th - sw * 2 + so; y < by; y += sw * 2) { ctx.beginPath(); ctx.moveTo(cx - sw, y + sw); ctx.lineTo(cx + sw, y); ctx.stroke(); } ctx.restore(); }
        const moving = Math.abs(depth - lastDepth) > 0.01; lastDepth = depth;
        if (moving) bitSpin += dt * 18;
        ctx.save(); ctx.translate(cx, by);
        ctx.beginPath(); ctx.moveTo(-sw * 1.05, -sw * 1.4); ctx.lineTo(sw * 1.05, -sw * 1.4); ctx.lineTo(0, sw * 1.2); ctx.closePath();
        A.volumeFill(ctx, -sw, -sw, sw, sw, '#ffc94a');
        ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineWidth = 2; ctx.stroke();
        for (let k = 0; k < 3; k++) { const ph = ((bitSpin + k / 3) % 1); const yy = -sw * 1.4 + ph * sw * 2.4, hw = sw * 1.05 * (1 - ph); ctx.beginPath(); ctx.moveTo(-hw, yy); ctx.lineTo(hw, yy + sw * 0.25); ctx.stroke(); }
        ctx.restore();
        ctx = api.ctx;
        const li = layerOf(depth);
        if (depth > 0 && depth < 13) A.label(ctx, 'Kola: 12 km', cx + sw * 2.5 + 8, top + px(12) + A.labelSize(U), { size: A.labelSize(U), bg: A.LABEL_BG, align: 'left', tx: cx + sw * 0.6, ty: top + px(12) });

        /* unde seismice: fronturi de undă (cercuri) + raze; S se opresc la nucleul extern */
        if (quake) {
          const ex = cx, ey = cy - R, pr = quake.t * 0.6 * R, sr = quake.t * 0.34 * R;
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
          ctx.lineWidth = Math.max(2, R * 0.012);
          if (pr < 2.2 * R) { ctx.strokeStyle = A.rgba('#50ff96', 0.55 * (1 - pr / (2.2 * R))); ctx.beginPath(); ctx.arc(ex, ey, pr, 0, TAU); ctx.stroke(); }
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.arc(cx, cy, rOC, 0, TAU, true); ctx.clip('evenodd');
          if (sr < 2.2 * R) { ctx.strokeStyle = A.rgba('#ff5a5a', 0.55 * (1 - sr / (2.2 * R))); ctx.beginPath(); ctx.arc(ex, ey, sr, 0, TAU); ctx.stroke(); }
          ctx.restore();
          ctx.restore();
          ctx.save(); ctx.lineCap = 'round';
          for (let i = -4; i <= 4; i++) {
            const ang = Math.PI / 2 + i * 0.3, ca = Math.cos(ang), sa = Math.sin(ang), chord = 2 * R * sa;
            const disc = R * R * sa * sa - (R * R - rOC * rOC), sStop = disc >= 0 ? R * sa - Math.sqrt(disc) : chord;
            const lp = Math.min(pr, chord), ls = Math.min(sr, sStop * 0.99);
            const ray = (len, col) => { const x1 = ex + ca * len, y1 = ey + sa * len; const g = ctx.createLinearGradient(ex, ey, x1, y1); g.addColorStop(0, A.rgba(col, 0.05)); g.addColorStop(1, A.rgba(col, 0.9)); ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x1, y1); ctx.stroke(); return [x1, y1]; };
            const hp = ray(lp, '#50ff96'); if (lp < chord) { ctx.fillStyle = '#50ff96'; ctx.beginPath(); ctx.arc(hp[0], hp[1], 3.5, 0, TAU); ctx.fill(); }
            const hs = ray(ls, '#ff5a5a'); if (ls < sStop * 0.99 || disc >= 0) { ctx.fillStyle = 'rgba(255,90,90,0.9)'; ctx.beginPath(); ctx.arc(hs[0], hs[1], 3.5, 0, TAU); ctx.fill(); }
          }
          ctx.restore();
          /* valuri la suprafață, în jurul epicentrului */
          for (let k = 0; k < 3; k++) { const ph = (quake.t * 0.8 - k * 0.35); if (ph > 0 && ph < 1.4) { ctx.strokeStyle = 'rgba(255,220,120,' + (0.7 * (1 - ph / 1.4)).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, 10 + ph * R * 0.35, Math.PI, TAU); ctx.stroke(); } }
          if (quake.t < 4) { const k = clamp(Math.min(quake.t * 2, (4 - quake.t)), 0, 1); ctx.globalAlpha = k; A.label(ctx, 'unde P', cx - R * 0.55, cy + R * 0.2, { size: A.labelSize(U), bg: A.LABEL_BG, color: '#7dffb0' }); A.label(ctx, 'unde S', cx - R * 0.55, cy + R * 0.2 + A.labelSize(U) * 2, { size: A.labelSize(U), bg: A.LABEL_BG, color: '#ff8a8a' }); ctx.globalAlpha = 1; }
        }

        /* panou */
        if (li !== lastL) { lastL = li; if (!quake) api.say('<b>' + LAY[li].n + '.</b> ' + LAY[li].t, 9000); }
        const T = lookup(depth, 1), P = lookup(depth, 2);
        readout.innerHTML = '<b>' + LAY[li].n + '</b> · adâncime <b>' + fmtN(depth) + ' km</b> · temperatură ~<b>' + fmtN(T) + '°C</b> · presiune ~<b>' + (P < 0.01 ? '1' : fmtN(P * 9869)) + '</b> atmosfere' + (depth > 12 ? ' · oamenii au săpat doar 12 km' : '');

        /* etichete curate, cu linie spre strat */
        const fsz = A.labelSize(U);
        ctx.font = A.font(fsz, 700);
        LAY.forEach((l, i) => {
          const mid = i === 0 ? 0 : (l.a + l.b) / 2, rm = R - px(mid) - (i === 0 ? cw * 0.5 : 0), pa = -Math.PI / 4 + (i - 1.5) * 0.12;
          const pxx = cx + Math.cos(pa) * rm, pyy = cy + Math.sin(pa) * rm;
          const tw = ctx.measureText(l.n).width + fsz * 1.1;
          const lx = Math.min(cx + R * 1.08, api.freeW - tw - 8), ly = cy - R * 0.92 + i * fsz * 2.6;
          const on = i === li || i === selLayer;
          A.label(ctx, l.n, lx, ly, { size: fsz, align: 'left', tx: pxx, ty: pyy, bg: on ? A.rgba(A.shade(l.c, -0.35), 0.92) : A.LABEL_BG, border: on ? A.rgba(l.c, 0.9) : undefined, lineColor: 'rgba(255,255,255,0.75)' });
        });
        ctx.restore();
      }
      return { frame: frame };
    }
  });
})();
