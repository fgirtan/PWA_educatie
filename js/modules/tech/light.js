/* Modul: Lumina și culorile — prisma, curcubeul, cerul albastru, amestecul de culori */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const RB = ['#ff2a2a', '#ff8a1a', '#ffe81a', '#3ad84a', '#2a9aff', '#3a3ad8', '#9a3ad8'];
  const RN = ['roșu', 'portocaliu', 'galben', 'verde', 'albastru', 'indigo', 'violet'];

  /* spectru continuu: u = 0 (roșu) … 1 (violet) */
  const RGBS = RB.map(A.hex), SPEC = [];
  for (let i = 0; i < 64; i++) { const u = i / 63 * 6, k = Math.min(5, Math.floor(u)), f = u - k, a = RGBS[k], b = RGBS[k + 1]; SPEC.push([0, 1, 2].map((d) => Math.round(lerp(a[d], b[d], f)))); }
  const spec = (u, al) => { const c = SPEC[Math.round(clamp(u, 0, 1) * 63)]; return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')'; };
  /* evantai de lumină dispersată: fâșii subțiri între p0(u) și p1(u), culoarea trece lin prin spectru */
  function fan(ctx, p0, p1, n, a0, a1) {
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = Math.min(1, (i + 1.3) / n), um = (i + 0.5) / n;
      const a = p0(u0), b = p0(u1), c = p1(u1), d = p1(u0);
      ctx.fillStyle = spec(um, a0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill();
    }
  }
  /* creastă de dealuri netedă */
  function ridge(ctx, base, amp, f1, f2, ph, c1, c2, bottom) {
    const pts = []; for (let x = -900; x <= 1900; x += 70) pts.push([x, base - amp * (0.6 * Math.sin(x * f1 + ph) + 0.4 * Math.sin(x * f2 + ph * 2.3))]);
    ctx.beginPath(); ctx.moveTo(-900, bottom); ctx.lineTo(pts[0][0], pts[0][1]); A.smoothPath(ctx, pts, false); ctx.lineTo(1900, bottom); ctx.closePath();
    const g = ctx.createLinearGradient(0, base - amp, 0, base + 90); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fill();
  }
  /* smocuri de iarbă (un singur drum) */
  function tufts(ctx, col, seed, n, y0, y1, s) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = -800 + ((i * 151.3 + seed * 77) % 2600), y = y0 + ((i * 67.7 + seed * 31) % (y1 - y0)), h = (6 + (i * 13 % 7)) * s; for (const d of [-1, -0.45, 0, 0.5, 1]) { const hh = h * (1 - Math.abs(d) * 0.45); ctx.moveTo(x + d * 4 * s, y); ctx.quadraticCurveTo(x + d * 4.5 * s, y - hh * 0.6, x + d * 8 * s + ((i % 3) - 1) * s, y - hh); } }
    ctx.stroke(); ctx.restore();
  }
  /* copil văzut din profil (privește spre dreapta), îmbrăcat; (x, y) = tălpile, h = înălțimea */
  function kid(ctx, x, y, h, t, o) {
    o = o || {}; const s = h / 100, jc = o.jacket || '#f2c230', pc = o.pants || '#3d4c70', skin = '#f0c09c', hair = '#5a3a1e';
    const br = Math.sin(t * 1.6) * 0.45, lw = Math.max(0.6, 1 / s);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    A.groundShadow(ctx, 2, 0, 17, 3, 0.25);
    /* picioare + cizme */
    for (const [hx, fx, col] of [[-2, -4, A.shade(pc, -0.28)], [2.5, 5, pc]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(hx, -41); ctx.quadraticCurveTo(hx + 1.5, -24, fx, -8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx - 4.8, -12); ctx.lineTo(fx + 4.4, -12); ctx.lineTo(fx + 4.6, -6); ctx.quadraticCurveTo(fx + 11.5, -4.5, fx + 11, 0); ctx.lineTo(fx - 4.8, 0); ctx.closePath();
      A.volumeFill(ctx, 0, -12, 0, 0, o.boots || '#c8483a', { hi: 0.2, lo: 0.35 }); ctx.strokeStyle = A.ink(o.boots || '#c8483a'); ctx.lineWidth = lw; ctx.stroke();
    }
    /* trunchi (geacă) */
    ctx.beginPath(); A.smoothPath(ctx, [[-8, -71 + br], [-10.5, -56], [-10.5, -36], [10.5, -36], [11, -56], [8, -70 + br], [0, -74.5 + br]], true, 0.35);
    A.volumeFill(ctx, -10, -74, 10, -36, jc, { hi: 0.22, lo: 0.3 }); ctx.strokeStyle = A.ink(jc); ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = A.shade(jc, -0.3); ctx.beginPath(); ctx.moveTo(-10, -41); ctx.lineTo(10.5, -41); ctx.stroke();
    /* cap */
    ctx.save(); ctx.translate(0, br);
    ctx.fillStyle = A.shade(skin, -0.14); ctx.fillRect(-2.5, -79, 6.5, 7);
    ctx.beginPath(); A.smoothPath(ctx, [[-10, -88], [-8, -96], [0, -99.5], [8, -96.5], [11, -91], [11.4, -88.5], [13.6, -85.6], [11.4, -84], [11.6, -81.4], [9.2, -77.2], [3, -76], [-5, -78], [-9, -82]], true, 0.5);
    const hg = ctx.createLinearGradient(-8, -99, 8, -76); hg.addColorStop(0, A.shade(skin, 0.18)); hg.addColorStop(1, A.shade(skin, -0.12)); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = A.ink(skin); ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.beginPath(); A.smoothPath(ctx, [[-10.6, -85], [-10.6, -94], [-4, -100.6], [5, -100.4], [10.6, -95], [7, -94.6], [3.2, -92.6], [1.4, -88], [-2.5, -86.5], [-5.5, -80.5], [-10, -80.5]], true, 0.5);
    A.volumeFill(ctx, -8, -101, 4, -80, hair, { hi: 0.25, lo: 0.3 });
    ctx.fillStyle = A.shade(skin, -0.1); ctx.beginPath(); ctx.ellipse(-0.6, -86.4, 1.7, 2.5, 0.2, 0, TAU); ctx.fill();
    const blink = ((t + 1.3) % 3.9) < 0.13;
    ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(7.9, -88.8, 1.05, blink ? 0.25 : 1.45, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = A.shade(hair, -0.1); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6.2, -91.6); ctx.quadraticCurveTo(8, -92.4, 9.8, -91.4); ctx.stroke();
    ctx.strokeStyle = '#a8584a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(8.2, -80.6); ctx.quadraticCurveTo(10, -79.8, 11, -81.2); ctx.stroke();
    ctx.restore();
    /* braț */
    const hand = o.arm === 'point' ? [20, -77 + Math.sin(t * 1.1) * 0.8] : [4.5, -46], el = o.arm === 'point' ? [10, -63] : [4.5, -57];
    ctx.strokeStyle = A.shade(jc, -0.14); ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(1, -68 + br); ctx.quadraticCurveTo(el[0], el[1], hand[0], hand[1]); ctx.stroke();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hand[0] + (o.arm === 'point' ? 2 : 0), hand[1] - (o.arm === 'point' ? 1.6 : -2), 3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /* soare: disc cu margine moale */
  function sunDisc(ctx, x, y, r, col, halo, a) {
    const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 4); g.addColorStop(0, A.rgba(halo, a)); g.addColorStop(1, A.rgba(halo, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  /* rând de „formule” cu buline colorate (în loc de emoji) */
  function formulas(ctx, groups, cx, y, size) {
    ctx.save(); ctx.font = A.font(size, 700); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const gap = size * 0.32, pad = size * 0.7, pw = (p) => typeof p === 'string' ? ctx.measureText(p).width : size * 0.95;
    const ws = groups.map((g) => g.reduce((s, p) => s + pw(p) + gap, -gap) + pad * 2), tot = ws.reduce((a, b) => a + b, 0) + (groups.length - 1) * size * 0.5;
    let x = cx - tot / 2;
    groups.forEach((g, gi) => {
      A.roundRectPath(ctx, x, y - size * 0.9, ws[gi], size * 1.8, size * 0.9); ctx.fillStyle = A.LABEL_BG; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
      let px = x + pad;
      for (const p of g) {
        if (typeof p === 'string') { ctx.fillStyle = A.C.text; ctx.fillText(p, px, y + 0.5); }
        else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(px + size * 0.475, y, size * 0.42, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke(); }
        px += pw(p) + gap;
      }
      x += ws[gi] + size * 0.5;
    });
    ctx.restore();
  }

  defineModule({
    id: 'light', title: 'Lumina și culorile', sub: 'Curcubeul, prisma și de ce e cerul albastru',
    start: function (api) {
      const ctx = api.ctx; let mode = 'prism', pa = 0, sun = 0.7, rgb = [[380, 300], [620, 300], [500, 480]], drag = -1;
      const rm = api.row(''), bs = {};
      [['prism', '🔺 Prisma'], ['rainbow', '🌈 Curcubeul'], ['sky', '🌅 Cerul'], ['mix', '🎨 Amestecă lumina']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rp = api.row(''), rs = api.row('');
      api.slider(rp, { label: 'Rotește prisma', min: -0.4, max: 0.4, step: 0.01, value: 0, fmt: (v) => Math.round(v * 57) + '°', onInput: (v) => { pa = v; } });
      api.slider(rs, { label: 'Ora zilei', min: 0, max: 1, step: 0.01, value: sun, fmt: (v) => v > 0.6 ? 'prânz ☀️' : v > 0.25 ? 'după-amiază' : v > 0.08 ? 'apus 🌇' : 'seara', onInput: (v) => { sun = v; } });
      const MSG = { prism: 'Lumina albă a Soarelui e de fapt un <b>amestec de toate culorile</b>! Când trece printr-o <b>prismă</b> de sticlă, fiecare culoare se frânge puțin altfel și se despart: roșu, portocaliu, galben, verde, albastru, indigo, violet.', rainbow: 'Un <b>curcubeu</b> apare când plouă și soarele e <b>în spatele tău</b>. Fiecare picătură de ploaie e ca o prismă mititică: desparte lumina în culori și o trimite înapoi spre tine.', sky: 'De ce e cerul <b>albastru</b>? Lumina Soarelui lovește bucățelele de aer, iar <b>albastrul</b> e împrăștiat în toate părțile, așa că îl vedem peste tot pe cer. Seara, lumina trece prin mult mai mult aer: albastrul se pierde pe drum și rămân <b>portocaliul și roșul</b> apusului.', mix: 'Pe un ecran (telefon, televizor), toate culorile se fac din doar <b>3 lumini: roșu, verde și albastru</b>. Trage cercurile ca să le amesteci: roșu + verde = galben, toate trei = <b>alb</b>!' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rp.style.display = m === 'prism' ? '' : 'none'; rs.style.display = m === 'sky' ? '' : 'none'; api.say(MSG[m]); api.layout(); }
      let V = null;
      api.pointer({ down: (x, y) => { if (mode !== 'mix' || !V) return; const p = V.inv(x, y); drag = rgb.findIndex((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 150); }, move: (x, y) => { if (drag < 0 || !V) return; const p = V.inv(x, y); rgb[drag] = [clamp(p[0], 100, 900), clamp(p[1], 100, 520)]; }, up: () => { drag = -1; } });
      setMode('prism');

      const darkBg = () => A.scene(ctx, api.W, api.H, 'lab');
      const LB = (s, x, y, LS, o) => A.label(ctx, s, x, y, Object.assign({ size: LS, bg: A.LABEL_BG }, o || {}));

      /* ---------- prisma ---------- */
      function drawPrism(t, LS) {
        const cx = 480, cy = 320, s = 140, ca = Math.cos(pa), sa = Math.sin(pa);
        const Q = [[0, -s], [s * 0.87, s * 0.5], [-s * 0.87, s * 0.5]].map((p) => [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca]);
        const inP = [lerp(Q[2][0], Q[0][0], 0.5), lerp(Q[2][1], Q[0][1], 0.5)], src = [78, inP[1] - 60 + pa * 80];
        const bl = Math.hypot(inP[0] - src[0], inP[1] - src[1]), bd = [(inP[0] - src[0]) / bl, (inP[1] - src[1]) / bl], ba = Math.atan2(bd[1], bd[0]);
        /* lampa */
        ctx.save(); ctx.translate(src[0], src[1]); ctx.rotate(ba);
        A.groundShadow(ctx, -40, 30, 60, 8, 0.3);
        const K = { t: 0, line: '#1c1228', lw: 3 }; A.cut(ctx, (c) => A.roundRectPath(c, -104, -21, 84, 42, 9), '#e8553c', Object.assign({ box: [-104, -21, -20, 30] }, K)); A.cut(ctx, [[-24, -21], [-4, -33], [-4, 33], [-24, 21]], '#ffc23d', K); A.cut(ctx, (c) => A.roundRectPath(c, -6, -34, 9, 68, 4), '#fff3d6', Object.assign({ box: [-6, -34, 3, 34] }, K)); A.cut(ctx, (c) => A.roundRectPath(c, -70, -29, 24, 11, 5), '#3f9a94', Object.assign({ box: [-70, -29, -46, -18] }, K));
        ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 9, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#1c1228'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; for (const gx of [-94, -86, -78]) { ctx.beginPath(); ctx.moveTo(gx, -11); ctx.lineTo(gx, 11); ctx.stroke(); }
        ctx.restore();
        /* raza albă */
        ctx.save(); ctx.lineCap = 'butt';
        for (const [w, a] of [[26, 0.07], [14, 0.22], [8, 1]]) { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(src[0], src[1]); ctx.lineTo(inP[0], inP[1]); ctx.stroke(); }
        /* reflexie slabă pe fața prismei */
        { const e = [Q[0][0] - Q[2][0], Q[0][1] - Q[2][1]], el = Math.hypot(e[0], e[1]), n = [-e[1] / el, e[0] / el], dn = bd[0] * n[0] + bd[1] * n[1], r = [bd[0] - 2 * dn * n[0], bd[1] - 2 * dn * n[1]];
          const g = ctx.createLinearGradient(inP[0], inP[1], inP[0] + r[0] * 170, inP[1] + r[1] * 170); g.addColorStop(0, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(inP[0], inP[1]); ctx.lineTo(inP[0] + r[0] * 170, inP[1] + r[1] * 170); ctx.stroke(); }
        ctx.restore();
        /* dispersia: în sticlă, apoi evantaiul până la ecran */
        const ex = (u) => { const k = 0.47 + u * 0.14; return [lerp(Q[0][0], Q[1][0], k), lerp(Q[0][1], Q[1][1], k)]; };
        const ang = (u) => 0.2 + u * 0.42 + pa * 0.6, am = ang(0.5), n = [Math.cos(am), Math.sin(am)], e5 = ex(0.5), C = [e5[0] + n[0] * 350, e5[1] + n[1] * 350];
        const end = (u) => { const p = ex(u), a = ang(u), d = [Math.cos(a), Math.sin(a)], k = ((C[0] - p[0]) * n[0] + (C[1] - p[1]) * n[1]) / (d[0] * n[0] + d[1] * n[1]); return [p[0] + d[0] * k, p[1] + d[1] * k]; };
        fan(ctx, () => inP, ex, 28, 1, 1);
        { const g = ctx.createLinearGradient(inP[0], inP[1], e5[0], e5[1]); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.8, 'rgba(255,255,255,0)'); ctx.fillStyle = g; const a = ex(0), b = ex(1); ctx.beginPath(); ctx.moveTo(inP[0] - bd[1] * 4, inP[1] + bd[0] * 4); ctx.lineTo(inP[0] + bd[1] * 4, inP[1] - bd[0] * 4); ctx.lineTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.closePath(); ctx.fill(); }
        fan(ctx, ex, end, 56, 1, 1);
        /* ecranul (văzut pe muchie) cu banda de culori */
        ctx.save(); ctx.translate(C[0], C[1]); ctx.rotate(am);
        A.groundShadow(ctx, 16, 0, 16, 150, 0.22);
        A.roundRectPath(ctx, 0, -140, 13, 280, 3); const sg = ctx.createLinearGradient(0, 0, 13, 0); sg.addColorStop(0, '#f6f7fa'); sg.addColorStop(1, '#aab2c2'); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = A.ink('#c8cedb'); ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.lineWidth = 7; ctx.lineCap = 'butt'; for (let i = 0; i < 40; i++) { const a = end(i / 40), b = end(Math.min(1, (i + 1.2) / 40)); ctx.strokeStyle = spec((i + 0.5) / 40, 1); ctx.beginPath(); ctx.moveTo(a[0] + n[0] * 2.5, a[1] + n[1] * 2.5); ctx.lineTo(b[0] + n[0] * 2.5, b[1] + n[1] * 2.5); ctx.stroke(); } ctx.restore();
        /* prisma de sticlă: fețe, grosime, reflexe */
        ctx.save(); ctx.lineJoin = 'round';
        const off = [15, -12], Qb = Q.map((p) => [p[0] + off[0], p[1] + off[1]]);
        A.groundShadow(ctx, cx + 10, cy + s * 0.5 + 16, s * 1.0, 12, 0.28);
        for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; ctx.beginPath(); ctx.moveTo(Q[i][0], Q[i][1]); ctx.lineTo(Q[j][0], Q[j][1]); ctx.lineTo(Qb[j][0], Qb[j][1]); ctx.lineTo(Qb[i][0], Qb[i][1]); ctx.closePath(); ctx.fillStyle = 'rgba(95,180,215,0.28)'; ctx.fill(); ctx.strokeStyle = '#d8f2fb'; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.beginPath(); Q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        const pg = ctx.createLinearGradient(Q[2][0], Q[0][1], Q[1][0], Q[1][1]); pg.addColorStop(0, 'rgba(190,235,255,0.5)'); pg.addColorStop(0.5, 'rgba(150,215,240,0.24)'); pg.addColorStop(1, 'rgba(90,170,215,0.42)'); ctx.fillStyle = pg; ctx.fill();
        ctx.strokeStyle = '#f2fbff'; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); Q.forEach((p, i) => { const x = cx + (p[0] - cx) * 0.84, y = cy + (p[1] - cy) * 0.84; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.4; ctx.stroke();
        { const a = [lerp(Q[2][0], Q[0][0], 0.62), lerp(Q[2][1], Q[0][1], 0.62)], b = [lerp(Q[2][0], Q[0][0], 0.9), lerp(Q[2][1], Q[0][1], 0.9)], ix = (cx - inP[0]) * 0.1, iy = (cy - inP[1]) * 0.1; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0] + ix, a[1] + iy); ctx.lineTo(b[0] + ix, b[1] + iy); ctx.stroke();
          const c = [lerp(Q[2][0], Q[1][0], 0.12), lerp(Q[2][1], Q[1][1], 0.12)], d = [lerp(Q[2][0], Q[1][0], 0.4), lerp(Q[2][1], Q[1][1], 0.4)], jx = (cx - c[0]) * 0.06, jy = (cy - Q[1][1]) * 0.12; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c[0] + jx, c[1] + jy); ctx.lineTo(d[0] + jx, d[1] + jy); ctx.stroke(); }
        ctx.restore();
        /* etichete */
        LB('lumină albă', Math.max(src[0] + 20, 150), src[1] - 44 - LS, LS, { color: '#fff7d6' });
        LB('prisma de sticlă', cx - 30, cy + s * 0.5 + 34 + LS * 0.9, LS, { color: '#cfe6ff' });
        const step = LS > 20 ? 2 : 1;
        ctx.save(); ctx.font = A.font(LS, 700); const tw = RN.map((q) => ctx.measureText(q).width); ctx.restore();
        for (let i = 0; i < 7; i += step) { const p = end(i / 6); A.text(ctx, RN[i], Math.min(p[0] + n[0] * (22 + LS * 0.3), 996 - tw[i]), p[1] + n[1] * 22, { size: LS, color: RB[i], align: 'left' }); }
      }

      /* ---------- curcubeul ---------- */
      function drawRainbow(t, LS) {
        /* nori de ploaie (mai deși și mai grei spre dreapta), apoi cerul înnorat peste tot */
        for (let i = -5; i <= 10; i++) { const j = i + 10, x = 150 + i * 178 + Math.sin(t * 0.05 + i) * 12; A.cloud(ctx, x + 60, 22 + (j % 3) * 14, 96 + (j % 4) * 16, 0.8); if (i > 0) A.cloud(ctx, x, 74 + (j % 2) * 30, 70 + (j * 7 % 5) * 12, 0.95); }
        { const g = ctx.createLinearGradient(0, -100, 0, 560); g.addColorStop(0, 'rgba(70,82,108,0.5)'); g.addColorStop(1, 'rgba(96,108,130,0.22)'); ctx.fillStyle = g; ctx.fillRect(-900, -900, 2800, 1500); }
        /* soarele, jos, în spatele copilului */
        sunDisc(ctx, 20, 190, 40, '#fff0b0', '#ffe39a', 0.55);
        /* curcubeul: un singur arc, culorile trec lin una în alta */
        { const rx = 560, ry = 548, r0 = 316, r1 = 388, g = ctx.createRadialGradient(rx, ry, r0, rx, ry, r1);
          g.addColorStop(0, A.rgba(RB[6], 0)); [6, 5, 4, 3, 2, 1, 0].forEach((c, i) => g.addColorStop(0.1 + i * 0.8 / 6, RB[c])); g.addColorStop(1, A.rgba(RB[0], 0));
          ctx.save(); ctx.globalAlpha = 0.72; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(rx, ry, r1, Math.PI, TAU); ctx.arc(rx, ry, r0, TAU, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.restore(); }
        /* peisaj: dealuri îndepărtate, pajiște */
        A.land(ctx, -900, 1900, 556, 0.62, 0, { kind: 'sat', shift: 500, pal: 'lavanda' }); A.field(ctx, -900, 1900, 552, 1700, 0.9, 0);
        /* ploaia (în față, unde e curcubeul) */
        ctx.save(); ctx.strokeStyle = 'rgba(214,230,250,0.6)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < 230; i++) { const x = 250 + ((i * 83.7) % 1650), y = ((i * 147 + t * 560) % 1150) - 560; ctx.moveTo(x, y); ctx.lineTo(x - 4.5, y + 17); }
        ctx.stroke(); ctx.restore();
        /* copilul, cu spatele la soare, arată spre curcubeu */
        const kx = 120, ky = 560, kh = 150;
        kid(ctx, kx, ky, kh, t, { arm: 'point' });
        const eye = [kx + 12, ky - kh * 0.885], drop = [520, 418];
        A.arrow(ctx, 66, 206, drop[0] - 8, drop[1] - 4, { color: 'rgba(255,244,190,0.9)', width: 4, dash: [10, 8] });
        A.arrow(ctx, drop[0] - 6, drop[1] + 4, eye[0] + 16, eye[1] + 2, { color: 'rgba(255,140,130,0.95)', width: 4, dash: [10, 8] });
        /* picătura mărită */
        const dx = 820, dy = 380, pc = [dx, dy + 5], pr = 62;
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(drop[0], drop[1], 8, 0, TAU); ctx.stroke(); ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(drop[0] + 8, drop[1]); ctx.lineTo(dx - 130, dy - 30); ctx.stroke(); ctx.restore();
        A.panel(ctx, dx - 130, dy - 110, 260, 225, { r: 16, bg: 'rgba(12,18,40,0.86)' });
        ctx.save(); A.roundRectPath(ctx, dx - 130, dy - 110, 260, 225, 16); ctx.clip();
        const on = (a) => [pc[0] + Math.cos(a) * pr, pc[1] + Math.sin(a) * pr];
        const E = [dx - 52.5, dy - 28], Bk = (u) => on(0.22 + u * 0.26), X = (u) => on(2.2 + u * 0.22), O = (u) => { const p = X(u), a = 2.42 + u * 0.3; return [p[0] + Math.cos(a) * 84, p[1] + Math.sin(a) * 84]; };
        { const g = ctx.createRadialGradient(pc[0] - 20, pc[1] - 22, 6, pc[0], pc[1], pr); g.addColorStop(0, 'rgba(200,230,255,0.50)'); g.addColorStop(0.7, 'rgba(120,175,235,0.40)'); g.addColorStop(1, 'rgba(70,125,205,0.55)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pc[0], pc[1], pr, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(dx - 130, dy - 28); ctx.lineTo(E[0], E[1]); ctx.stroke();
        fan(ctx, () => E, Bk, 16, 1, 1);
        { const b = Bk(0.5), g = ctx.createLinearGradient(E[0], E[1], b[0], b[1]); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        fan(ctx, Bk, X, 16, 1, 1); fan(ctx, X, O, 20, 1, 1);
        ctx.strokeStyle = 'rgba(214,236,255,0.95)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(pc[0], pc[1], pr, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(pc[0], pc[1], pr - 9, 3.5, 4.3); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(pc[0] - 22, pc[1] - 36, 7, 4, -0.6, 0, TAU); ctx.fill();
        ctx.restore();
        LB('o picătură, mărită', Math.min(dx, 994 - LS * 5.4), dy - 110 - LS * 0.2, LS);
        LB('soarele trebuie să fie în spatele tău!', Math.max(330, LS * 10.5), 600 + LS * 0.4, LS, { color: '#fff3c0' });
      }

      /* ---------- cerul ---------- */
      function drawSky(t, LS) {
        const sy = lerp(520, 90, sun), sx = lerp(900, 600, sun), k = clamp(sun * 1.6, 0, 1), day = sun > 0.3;
        if (sun < 0.12) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - sun / 0.12) * 0.75 + ')'; for (let i = 0; i < 46; i++) { ctx.beginPath(); ctx.arc(-700 + ((i * 331.7) % 2400), -500 + ((i * 197.3) % 880), 1.2 + (i % 3) * 0.6, 0, TAU); ctx.fill(); } }
        sunDisc(ctx, sx, sy, 40, sun > 0.25 ? '#fff8d0' : A.mix('#ff4a1a', '#ffd04a', sun * 4), sun > 0.25 ? '#fff4c0' : '#ff8a3a', 0.5);
        /* atmosfera: „pătura” de aer din jurul Pământului */
        const ac = [150, 900], ar = 750;
        ctx.save(); ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.arc(ac[0], ac[1], ar, -Math.PI / 2 - 0.5, -0.12); ctx.stroke(); ctx.restore();
        /* peisaj */
        { const lay = (pal, al) => { ctx.save(); ctx.globalAlpha = al; A.land(ctx, -900, 1900, 562, 0.62, 0, { kind: 'sat', shift: 500, pal }); ctx.restore(); }; lay('furtuna', 1); lay('lavanda', k); A.field(ctx, -900, 1900, 558, 1700, 0.9, 0, { top: A.mix('#2b3a44', '#7cab57', k), bot: A.mix('#16222c', '#3f6f45', k) }); }
        /* raza de la Soare la copil: albă în spațiu, apoi trece prin aer */
        const ox = 150, oy = 566, eye = [ox + 9, oy - 97];
        const L = Math.hypot(sx - eye[0], sy - eye[1]), d = [(sx - eye[0]) / L, (sy - eye[1]) / L], b = (eye[0] - ac[0]) * d[0] + (eye[1] - ac[1]) * d[1], c = Math.pow(eye[0] - ac[0], 2) + Math.pow(eye[1] - ac[1], 2) - ar * ar;
        const sIn = Math.min(L, -b + Math.sqrt(Math.max(0, b * b - c))), P = [eye[0] + d[0] * sIn, eye[1] + d[1] * sIn], endCol = day ? '#fff8d0' : '#ff8a3a';
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx - d[0] * 44, sy - d[1] * 44); ctx.lineTo(P[0], P[1]); ctx.stroke();
        { const g = ctx.createLinearGradient(P[0], P[1], eye[0], eye[1]); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, A.rgba(endCol, 0.95)); ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(eye[0] + d[0] * 16, eye[1] + d[1] * 16); ctx.stroke(); }
        ctx.restore();
        for (let i = 0; i < 9; i++) { const u = (t * 0.25 + i / 9) % 1, s = (1 - u) * (L - 44), x = eye[0] + d[0] * s, y = eye[1] + d[1] * s, f = s > sIn ? 0 : 1 - s / sIn; ctx.fillStyle = A.mix('#ffffff', endCol, f); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
        /* bucățelele de aer împrăștie albastrul în toate părțile */
        for (let i = 0; i < 7; i++) {
          const s = sIn * (0.16 + i * 0.125), x = eye[0] + d[0] * s, y = eye[1] + d[1] * s, bl = (t * 0.55 + i * 0.37) % 1, al = (1 - bl) * (day ? 0.9 : 0.3);
          ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(64,140,255,' + al + ')'; for (let j = 0; j < 4; j++) { const a = i * 1.7 + j * TAU / 4 + 0.5; ctx.beginPath(); ctx.arc(x + Math.cos(a) * (8 + bl * 62), y + Math.sin(a) * (8 + bl * 62), 4, 0, TAU); ctx.fill(); }
        }
        ctx.save(); if (k < 1) { try { ctx.filter = 'brightness(' + (0.5 + 0.5 * k).toFixed(2) + ')'; } catch (e) { } }
        kid(ctx, ox, oy, 110, t, { jacket: '#e8584a', boots: '#4a5878' }); ctx.restore();
        /* etichete */
        const mid = [eye[0] + d[0] * sIn * 0.55, eye[1] + d[1] * sIn * 0.55];
        LB(day ? 'drum scurt prin aer' : 'drum lung prin aer', clamp(mid[0] + 40 + LS * 4, LS * 6, 1000 - LS * 6), mid[1] + 26 + LS, LS, { tx: mid[0], ty: mid[1] + 4, color: day ? '#d6ecff' : '#ffd0a8' });
        LB('aerul (atmosfera)', 400, 168 - LS * 0.3, LS, { color: '#d6ecff' });
        LB(day ? 'Ziua: albastrul se împrăștiază peste tot pe cer' : 'Seara: lumina trece prin mult aer, rămâne roșul', 500, 40 - LS * 0.6, LS * 1.08, { color: day ? '#cfe6ff' : '#ffd0a8' });
        const r = LB('    puncte albastre = lumina albastră împrăștiată', 500, 40 + LS * 1.5, LS);
        ctx.fillStyle = '#4a9bff'; ctx.beginPath(); ctx.arc(r.x + LS * 0.85, r.y + r.h / 2, LS * 0.32, 0, TAU); ctx.fill();
      }

      /* ---------- amestecul de lumini ---------- */
      function drawMix(t, LS) {
        /* trei reflectoare de scenă trimit petele colorate pe cortină */
        const INK = '#2f2140', SP = [[150, 100, '#e8553c'], [850, 100, '#3f9a94'], [150, 560, '#2f6fd6']];
        SP.forEach(([sx, sy, col], i) => {
          const q = rgb[i], a = Math.atan2(q[1] - sy, q[0] - sx), d = Math.hypot(q[0] - sx, q[1] - sy);
          ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16; ctx.fillStyle = ['#ff3020', '#20ff40', '#3050ff'][i]; if (d > 160) { ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(d, -148); ctx.lineTo(d, 148); ctx.lineTo(30, 18); ctx.fill(); } ctx.restore();
        });
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ['#ff0000', '#00ff00', '#0000ff'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU, r = 150; ctx.lineTo(rgb[i][0] + Math.cos(a) * r, rgb[i][1] + Math.sin(a) * r); } ctx.fill(); });
        ctx.restore();
        SP.forEach(([sx, sy, col], i) => {
          const q = rgb[i], a = Math.atan2(q[1] - sy, q[0] - sx);
          ctx.save(); ctx.translate(sx, sy); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-46, i === 2 ? 34 : -34); ctx.stroke(); ctx.rotate(a);
          A.cut(ctx, [[-34, -17], [14, -22], [14, 22], [-34, 17]], col, { t: 0, line: INK, lw: 3.4 }); A.cut(ctx, [[14, -27], [32, -30], [32, 30], [14, 27]], '#ffc23d', { t: 0, line: INK, lw: 3.4 });
          ctx.rotate(-a); for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-6 + e * 7, -2, 4.4, 5.4, 0, 0, TAU); ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.arc(-6 + e * 7 + Math.cos(a) * 1.8, -2 + Math.sin(a) * 1.8, 2.2, 0, TAU); ctx.fillStyle = INK; ctx.fill(); } ctx.restore();
        });
        ['roșu', 'verde', 'albastru'].forEach((n, i) => LB(n, rgb[i][0], i === 2 ? rgb[i][1] + 150 - LS * 1.5 : rgb[i][1] - 150 + LS * 1.5, LS, { color: ['#ffb0b0', '#b6ffbe', '#b6c8ff'][i] }));
        const R = { c: '#ff2020' }, G = { c: '#20e040' }, B = { c: '#2a50ff' };
        const F = [[R, '+', G, '=', { c: '#ffee22' }, 'galben'], [G, '+', B, '=', { c: '#22e8e8' }, 'cyan'], [R, '+', B, '=', { c: '#f03af0' }, 'mov'], ['toate', '=', { c: '#ffffff' }, 'alb']];
        const fs = LS * 1.05;
        if (LS > 20) { formulas(ctx, F.slice(0, 2), 500, 40 - fs * 2.2, fs); formulas(ctx, F.slice(2), 500, 40, fs); } else formulas(ctx, F, 500, 40, fs);
        LB('Trage cercurile de lumină', 500, 40 + fs * 2.3, LS, { color: 'rgba(255,255,255,0.85)' });
      }

      return {
        frame: function (dt, t) {
          if (mode === 'sky') { const g = ctx.createLinearGradient(0, 0, 0, api.H), k = clamp(sun * 1.6, 0, 1); g.addColorStop(0, A.mix('#141642', A.SCENE.day[0], k)); { const lo = A.hex('#2a1a3a'), hi = A.hex('#ff7a3a'), dd = A.hex(A.SCENE.day[1]), f = clamp(sun / 0.1, 0, 1); g.addColorStop(1, 'rgb(' + [0, 1, 2].map((q) => Math.round(lerp(lerp(lo[q], hi[q], f), dd[q], k))).join(',') + ')'); } ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, api.H); }
          else if (mode === 'rainbow') A.scene(ctx, api.W, api.H, 'day'); else darkBg();
          V = window.Fit(api, 1000, 600); ctx.save(); V.apply(ctx);
          const LS = Math.max(15, 13 / V.k);
          if (mode === 'prism') drawPrism(t, LS); else if (mode === 'rainbow') drawRainbow(t, LS); else if (mode === 'sky') drawSky(t, LS); else drawMix(t, LS);
          ctx.restore();
        }
      };
    }
  });
})();
