/* Modul: Sângele — drumul sângelui și ce e în el (ilustrație de atlas pentru copii) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const RED = '#e8394f', BLUE = '#4f6fe6', SKIN = '#f3c3a0', SHORT = '#8fb9c4';

  /* încadrarea desenului: pe ecran lat 1000×600; pe ecran îngust o fereastră mai înaltă, centrată pe subiect */
  function mkView(api, wide, narrow) {
    const N = api.W < 700 && api.W < api.H * 1.35, r = N ? narrow : wide, f = window.Fit(api, r[2], r[3]);
    return {
      N: N, k: f.k, ls: clamp(13.5 / f.k, 16, 28),
      apply: function (ctx) { ctx.translate(f.ox, f.oy); ctx.scale(f.k, f.k); ctx.translate(-r[0], -r[1]); },
      inv: function (x, y) { const p = f.inv(x, y); return [p[0] + r[0], p[1] + r[1]]; }
    };
  }
  /* panglică cu grosime variabilă de-a lungul unui drum eșantionat (vase care se subțiază) */
  function ribbon(S, u0, u1, w0, w1) {
    const n = Math.max(6, Math.round(S.len * (u1 - u0) / 7)), L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = i / n, p = S.at(lerp(u0, u1, k)), w = lerp(w0, w1, Math.pow(k, 0.8)) / 2, nx = -Math.sin(p.angle), ny = Math.cos(p.angle); L.push([p.x + nx * w, p.y + ny * w]); R.push([p.x - nx * w, p.y - ny * w]); }
    return L.concat(R.reverse());
  }
  function poly(ctx, P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }
  function mirror(P) { return P.concat(P.slice().reverse().filter((p) => p[0] !== 0).map((p) => [-p[0], p[1]])); }

  /* ---------- sprite-uri ---------- */
  function dotSprite(col) {
    return A.cached('blood-dot-' + col, 40, 40, (c, w) => {
      const r = w * 0.36, g = c.createRadialGradient(w * 0.4, w * 0.4, 0, w / 2, w / 2, r);
      g.addColorStop(0, A.shade(col, 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, A.shade(col, -0.3));
      c.fillStyle = g; c.beginPath(); c.arc(w / 2, w / 2, r, 0, TAU); c.fill(); c.strokeStyle = A.ink(col); c.lineWidth = 2.5; c.stroke();
    });
  }
  /* globulă roșie văzută din față: disc cu margine groasă și adâncitură la mijloc */
  function rbcSprite(col) {
    return A.cached('blood-rbc-' + col, 128, 128, (c, w) => {
      const m = w / 2, r = w * 0.46;
      const g = c.createRadialGradient(m, m, 0, m, m, r);
      g.addColorStop(0, A.shade(col, -0.34)); g.addColorStop(0.3, A.shade(col, -0.16)); g.addColorStop(0.58, A.shade(col, 0.14)); g.addColorStop(0.82, col); g.addColorStop(1, A.shade(col, -0.3));
      c.fillStyle = g; c.beginPath(); c.arc(m, m, r, 0, TAU); c.fill();
      /* lumină din stânga-sus, umbră în dreapta-jos */
      c.save(); c.beginPath(); c.arc(m, m, r, 0, TAU); c.clip();
      const l = c.createLinearGradient(m - r, m - r, m + r, m + r); l.addColorStop(0, 'rgba(255,235,225,0.3)'); l.addColorStop(0.45, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(40,0,10,0.3)');
      c.fillStyle = l; c.fillRect(0, 0, w, w);
      c.strokeStyle = 'rgba(255,225,215,0.5)'; c.lineWidth = w * 0.035; c.lineCap = 'round'; c.beginPath(); c.arc(m, m, r * 0.76, Math.PI * 1.02, Math.PI * 1.48); c.stroke();
      c.restore();
      c.strokeStyle = A.ink(col); c.lineWidth = w * 0.022; c.beginPath(); c.arc(m, m, r - w * 0.01, 0, TAU); c.stroke();
    });
  }
  function rbc(ctx, x, y, r, a, col, alpha) {
    if (A.micro && A.micro(ctx, 'rbc', x, y, r, 0, { rasucit: a * 1.3, rot: a, a: alpha })) return;
    const sq = 0.42 + 0.58 * Math.abs(Math.cos(a * 1.3)), sp = rbcSprite(col);
    ctx.save(); ctx.translate(x, y); if (alpha !== undefined) ctx.globalAlpha = alpha;
    /* grosimea discului, vizibilă când e întors pe o parte */
    const th = r * 0.34 * (1 - sq), sg = Math.cos(a) < 0 ? -1 : 1;
    ctx.save(); ctx.translate(-Math.sin(a) * th * sg, Math.cos(a) * th * sg); ctx.rotate(a); ctx.scale(1, sq); ctx.fillStyle = A.shade(col, -0.5); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.restore();
    ctx.rotate(a); ctx.scale(1, sq); ctx.rotate(-a); ctx.drawImage(sp, -r, -r, r * 2, r * 2);
    ctx.restore();
  }
  /* globulă albă: celulă mare, moale, cu nucleu din mai mulți lobi */
  function wbcCell(ctx, x, y, r, t, seed) { window.Fig.wbc(ctx, x, y, r * 0.9, t + (seed || 0)); }
  /* trombocit: bucățică mică, galbenă, neregulată */
  function platelet(ctx, x, y, r, t, seed) {
    if (A.micro && A.micro(ctx, 'tromb', x, y, r * 1.05, t, { seed: seed })) return;
    A.blob(ctx, x, y, r, t * 0.6 + seed, { amp: 0.28, points: 6, seed: seed, sx: 1.2, sy: 0.85 });
    ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.strokeStyle = '#a8761a'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.3, r * 0.16, -0.5, 0, TAU); ctx.fill();
  }
  /* microb: bacterie rotunjită, cu perișori care se unduiesc */
  function germ(ctx, x, y, r, t, alpha) {
    if (A.micro && A.micro(ctx, 'bacil', x, y, r, t, { a: alpha })) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    ctx.strokeStyle = '#3d8f46'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
    for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, w = Math.sin(t * 3 + k * 1.7) * 0.25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.75); ctx.quadraticCurveTo(Math.cos(a + w * 0.5) * r * 1.3, Math.sin(a + w * 0.5) * r * 1.1, Math.cos(a + w) * r * 1.6, Math.sin(a + w) * r * 1.35); ctx.stroke(); }
    A.blob(ctx, 0, 0, r, t + x * 0.01, { amp: 0.1, points: 8, sx: 1.15, sy: 0.9 });
    const g = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, '#b4ec9c'); g.addColorStop(0.55, '#5fbb5c'); g.addColorStop(1, '#2f7f3c');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2a6a34'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = 'rgba(30,90,40,0.35)'; for (const [dx, dy] of [[0.35, 0.25], [-0.45, 0.3], [0.5, -0.2]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, r * 0.1, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#17331c'; ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.1, r * 0.11, 0, TAU); ctx.arc(r * 0.22, -r * 0.1, r * 0.11, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(-r * 0.45, -r * 0.45, r * 0.25, r * 0.12, -0.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function heartIcon(ctx, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0.75); ctx.bezierCurveTo(-1.25, -0.05, -0.75, -1.05, 0, -0.42); ctx.bezierCurveTo(0.75, -1.05, 1.25, -0.05, 0, 0.75); ctx.closePath();
    const g = ctx.createLinearGradient(-1, -1, 1, 0.8); g.addColorStop(0, A.shade(col, 0.3)); g.addColorStop(1, A.shade(col, -0.3)); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }

  /* ---------- corpul copilului (din față, neutru, cu șort) ---------- */
  const TORSO = mirror([[15, 136], [26, 148], [60, 154], [80, 168], [78, 205], [70, 250], [63, 298], [70, 338], [75, 392], [62, 455], [63, 500], [49, 552], [58, 574], [50, 586], [30, 587], [22, 578], [26, 550], [25, 500], [22, 456], [13, 400], [0, 362]]);
  const HEAD = mirror([[0, 26], [24, 30], [40, 50], [44, 78], [39, 104], [26, 124], [10, 134], [0, 136]]);
  function arm(ctx, sg, fill, stroke) {
    const P = (x, y) => [500 + sg * x, y];
    /* braț + antebraț, puțin depărtate de corp */
    const out = [P(62, 156), P(84, 166), P(96, 200), P(106, 250), P(113, 285), P(122, 330), P(126, 358)], inn = [P(104, 360), P(96, 330), P(88, 290), P(82, 250), P(74, 212), P(64, 190)];
    ctx.beginPath(); A.smoothPath(ctx, out.concat(inn), true, 0.4); fill(); stroke();
    /* mâna: palmă, degete, degetul mare */
    ctx.beginPath(); A.smoothPath(ctx, [P(104, 354), P(126, 352), P(132, 372), P(133, 396), P(128, 410), P(119, 414), P(110, 408), P(106, 392), P(98, 384), P(96, 372), P(102, 366)], true, 0.45); fill(); stroke();
    ctx.save(); ctx.strokeStyle = 'rgba(40,22,24,0.3)'; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.beginPath(); for (const dx of [113, 119, 125]) { ctx.moveTo(500 + sg * dx, 392); ctx.lineTo(500 + sg * (dx + 1), 410); } ctx.stroke(); ctx.restore();
  }
  function body(ctx) {
    const lit = () => { ctx.fillStyle = SKIN; ctx.fill(); A.grainFill(ctx, 440, 120, 600, 420, { dark: 0.3, light: 0.3 }); };
    const line = () => { ctx.strokeStyle = '#b06a4a'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(); };
    const torso = () => { ctx.beginPath(); A.smoothPath(ctx, TORSO.map((p) => [500 + p[0], p[1]]), true, 0.4); };
    ctx.save();
    arm(ctx, -1, lit, line); arm(ctx, 1, lit, line);
    torso(); lit(); line();
    /* șortul */
    ctx.save(); torso(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(400, 322); ctx.quadraticCurveTo(500, 332, 600, 322); ctx.lineTo(600, 418); ctx.quadraticCurveTo(545, 426, 500, 414); ctx.quadraticCurveTo(455, 426, 400, 418); ctx.closePath();
    ctx.fillStyle = SHORT; ctx.fill(); A.grainFill(ctx, 440, 322, 580, 460, { dark: 0.3 });
    ctx.strokeStyle = 'rgba(190,210,245,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(400, 331); ctx.quadraticCurveTo(500, 341, 600, 331); ctx.stroke();
    ctx.strokeStyle = 'rgba(15,25,50,0.4)'; ctx.beginPath(); ctx.moveTo(500, 338); ctx.lineTo(500, 366); ctx.stroke();
    ctx.restore(); torso(); line();
    /* capul, cu urechi */
    /* umbra bărbiei pe gât, claviculele */
    ctx.strokeStyle = 'rgba(30,16,20,0.3)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(484, 140); ctx.quadraticCurveTo(500, 147, 516, 140); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,198,0.16)'; ctx.beginPath(); ctx.moveTo(458, 160); ctx.quadraticCurveTo(480, 166, 496, 160); ctx.moveTo(542, 160); ctx.quadraticCurveTo(520, 166, 504, 160); ctx.stroke();
    ctx.restore();
  }
  const LUNG = [[0.0, -0.4], [0.13, -0.31], [0.21, -0.08], [0.25, 0.2], [0.24, 0.35], [0.1, 0.33], [-0.05, 0.3], [-0.1, 0.19], [-0.12, -0.01], [-0.09, -0.22], [-0.05, -0.36]];
  const HEARTP = [[-0.3, -0.66], [-0.62, -0.6], [-0.86, -0.34], [-0.92, 0.02], [-0.8, 0.36], [-0.5, 0.64], [-0.1, 0.86], [0.28, 1.0], [0.6, 0.8], [0.84, 0.4], [0.93, -0.02], [0.84, -0.4], [0.58, -0.62], [0.26, -0.64], [0.0, -0.56]];

  defineModule({
    id: 'blood', title: 'Sângele', sub: 'Drumul sângelui prin corp și ce e în el',
    start: function (api) {
      const ctx = api.ctx; let mode = 'map', hr = 80, wound = 0, woundT = 0;
      const rm = api.row(''), bs = {};
      [['map', '🫀 Drumul sângelui'], ['vessel', '🔬 În vasul de sânge']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const r1 = api.row(''), r2 = api.row('');
      api.slider(r1, { label: 'Bătăile inimii', min: 50, max: 160, step: 1, value: hr, fmt: (v) => v + ' pe minut ' + (v > 120 ? '🏃 alergi' : v < 65 ? '😴 dormi' : '🙂 stai'), onInput: (v) => { hr = v; } });
      api.button(r2, '🩹 Fă o tăietură', () => { wound = 1; woundT = 0; api.say('<b>Te-ai tăiat!</b> Sângele începe să iasă, dar <b>trombocitele</b> (bucățelele mici, galbene) se adună imediat la rană și se lipesc ca un dop. Așa se face <b>coaja</b>. Iar <b>globulele albe</b> vin să mănânce microbii care au intrat.'); });
      api.button(r2, '🦠 Trimite un microb', () => { germs.push({ x: 0.05, y: 0.5 + (Math.random() - 0.5) * 0.4, vx: 0.05, vy: 0, dead: 0 }); api.say('Un <b>microb</b> a intrat în sânge! <b>Globulele albe</b> sunt soldații corpului: îl găsesc, îl înconjoară și îl „mănâncă”.'); });
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); r1.style.display = m === 'map' ? '' : 'none'; r2.style.display = m === 'vessel' ? '' : 'none'; api.say(m === 'map' ? 'Inima e o <b>pompă</b> care împinge sângele prin tot corpul, prin niște țevi numite <b>vase de sânge</b>. Sângele <b>roșu</b> duce oxigen de la plămâni la tot corpul. Sângele care se întoarce (desenat cu <b>albastru</b>) aduce înapoi „gunoiul” și merge la plămâni să ia oxigen nou. Un drum complet durează <b>cam un minut</b>!' : 'Hai să intrăm într-un vas de sânge! Sângele e plin de <b>globule roșii</b> (care cară oxigenul), câteva <b>globule albe</b> (soldații) și <b>trombocite</b> (care repară rănile).'); api.layout(); }

      /* drumurile sângelui (în coordonatele desenului 1000×600): a = artera de la inimă, v = vena înapoi spre inimă */
      const H = [508, 238];
      const loops0 = [
        { w: 9.5, a: [[510, 220], [514, 190], [512, 160], [514, 128], [520, 92], [516, 84], [510, 74]], v: [[490, 78], [486, 92], [490, 128], [492, 160], [494, 195], [498, 224]] },                       // capul
        { w: 9.5, a: [[510, 220], [516, 190], [540, 172], [572, 176], [592, 215], [603, 275], [615, 345], [621, 388]], v: [[612, 390], [607, 345], [592, 278], [580, 222], [560, 190], [530, 190], [502, 224]] }, // brațul din dreapta
        { w: 9.5, a: [[510, 220], [506, 188], [470, 172], [428, 176], [408, 215], [397, 275], [385, 345], [379, 388]], v: [[388, 390], [393, 345], [408, 278], [420, 222], [440, 192], [470, 192], [498, 224]] }, // brațul din stânga
        { w: 12, a: [[506, 252], [503, 300], [503, 340], [530, 372], [548, 420], [547, 470], [542, 530], [543, 566]], v: [[531, 568], [531, 530], [535, 470], [535, 420], [520, 374], [495, 342], [494, 300], [497, 254]] }, // piciorul din dreapta
        { w: 12, a: [[506, 252], [503, 300], [503, 340], [470, 372], [452, 420], [453, 470], [458, 530], [457, 566]], v: [[469, 568], [469, 530], [465, 470], [465, 420], [480, 374], [495, 342], [494, 300], [497, 254]] }, // piciorul din stânga
        { w: 7, lung: true, a: [[502, 222], [482, 206], [460, 200], [446, 222], [452, 248]], v: [[466, 242], [476, 224], [492, 228], [504, 234]] },                                                      // plămânul din stânga
        { w: 7, lung: true, a: [[512, 222], [532, 206], [554, 200], [566, 222], [558, 248]], v: [[546, 242], [538, 224], [526, 230], [514, 236]] }                                                       // plămânul din dreapta
      ];
      /* vasele adevărate (modelul anatomic 3D): aceleași drumuri, puse pe arterele și venele din imagine */
      const LV = [
        { a: [[.022, 1.303], [.013, 1.378], [.022, 1.48], [.035, 1.564], [.006, 1.648]], v: [[-.028, 1.64], [-.030, 1.564], [-.019, 1.48], [-.009, 1.387], [-.006, 1.312]] },
        { a: [[.022, 1.303], [.013, 1.378], [.078, 1.406], [.153, 1.378], [.194, 1.266], [.2275, 1.126], [.265, .958], [.278, .8275], [.283, .762]], v: [[.290, .80], [.2555, .939], [.1996, 1.126], [.168, 1.275], [.1287, 1.378], [.069, 1.412], [.004, 1.40], [-.006, 1.312]] },
        { a: [[.022, 1.303], [.013, 1.378], [-.078, 1.406], [-.153, 1.378], [-.194, 1.266], [-.2275, 1.126], [-.265, .958], [-.278, .8275], [-.283, .762]], v: [[-.290, .80], [-.2555, .939], [-.1996, 1.126], [-.168, 1.275], [-.1287, 1.378], [-.069, 1.412], [-.012, 1.39], [-.006, 1.312]] },
        { a: [[.022, 1.303], [.011, 1.2], [.0085, 1.06], [.004, 1.023], [.041, .939], [.054, .8275], [.0466, .641], [.065, .529], [.093, .38], [.080, .175], [.106, .035]], v: [[.088, .119], [.065, .343], [.037, .548], [.030, .79], [.022, .958], [-.009, 1.023], [-.011, 1.2], [-.008, 1.29]] },
        { a: [[.022, 1.303], [.011, 1.2], [.0085, 1.06], [.0, 1.023], [-.041, .939], [-.054, .8275], [-.0466, .641], [-.065, .529], [-.093, .38], [-.080, .175], [-.106, .035]], v: [[-.088, .119], [-.065, .343], [-.037, .548], [-.030, .79], [-.022, .958], [-.012, 1.023], [-.011, 1.2], [-.008, 1.29]] },
        { a: [[.01, 1.31], [-.02, 1.345], [-.06, 1.365], [-.085, 1.33], [-.09, 1.28]], v: [[-.066, 1.27], [-.045, 1.305], [-.01, 1.315], [.02, 1.32]] },
        { a: [[.01, 1.31], [.04, 1.35], [.072, 1.37], [.095, 1.33], [.10, 1.28]], v: [[.078, 1.27], [.06, 1.31], [.03, 1.32], [.02, 1.32]] }];
      const KM = 330, mx = (p) => [500 + p[0] * KM, 594 - p[1] * KM], real = !!(A.REAL && A.obImg);
      if (real) { loops0.forEach((l, i) => { l.a = LV[i].a.map(mx); l.v = LV[i].v.map(mx); }); H[0] = 506.5; H[1] = 162; }
      const loops = loops0.map((l) => {
        const S = A.pathSampler(l.a.concat(l.v), false, 30), Sa = A.pathSampler(l.a, false, 30);
        const split = clamp((Sa.len + 5) / S.len, 0.2, 0.8), tip = l.lung ? 3 : 2.4;
        return { lung: l.lung, S: S, split: split, ra: ribbon(S, 0, split, l.w, tip), rv: ribbon(S, split, 1, tip, l.w * 0.95) };
      });
      const cells = []; for (let i = 0; i < 160; i++) cells.push({ l: i % loops.length, u: Math.random(), s: 0.8 + Math.random() * 0.4 });
      /* vasul de sânge */
      const vc = []; for (let i = 0; i < 110; i++) vc.push({ x: Math.random() * 1.1 - 0.05, y: 0.12 + Math.random() * 0.76, a: Math.random() * TAU, va: (Math.random() - 0.5) * 1.4, s: 0.8 + Math.random() * 0.4 });
      const plt = []; for (let i = 0; i < 18; i++) plt.push({ x: Math.random(), y: 0.15 + Math.random() * 0.7, stuck: 0 });
      const wbc = [{ x: 0.3, y: 0.4, vx: 0, vy: 0 }, { x: 0.75, y: 0.65, vx: 0, vy: 0 }];
      const germs = [];
      let beat = 0, pulseS = 0;

      function vesselPaint(P, col) { poly(ctx, P); ctx.strokeStyle = A.ink(col); ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); }
      function drawHeart(pulse) {
        const hs = 1 + pulse * 0.09, r = 27; ctx.save(); ctx.translate(H[0], H[1]); ctx.scale(hs, hs); ctx.rotate(-0.22);
        /* urechiușele (atriile), în spate */
        for (const [x, y, c] of [[-0.55, -0.62, '#8e2a40'], [0.5, -0.66, '#9a2e44']]) { ctx.beginPath(); ctx.ellipse(x * r, y * r, r * 0.42, r * 0.3, x < 0 ? -0.5 : 0.5, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = A.ink(c); ctx.lineWidth = 1.2; ctx.stroke(); }
        ctx.beginPath(); A.smoothPath(ctx, HEARTP.map((p) => [p[0] * r, p[1] * r]), true);
        A.volumeFill(ctx, -r, -r, r, r, '#c53a50', { hi: 0.3, lo: 0.4 }); ctx.strokeStyle = A.ink('#c53a50'); ctx.lineWidth = 1.5; ctx.stroke();
        /* șanțul dintre camere și un vas coronar */
        ctx.strokeStyle = 'rgba(90,14,30,0.5)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(r * 0.05, -r * 0.5); ctx.bezierCurveTo(r * 0.2, -r * 0.05, r * 0.12, r * 0.45, r * 0.3, r * 0.9); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,190,170,0.4)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.45); ctx.bezierCurveTo(-r * 0.4, -r * 0.1, -r * 0.4, r * 0.3, -r * 0.2, r * 0.6); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.48, -r * 0.2, r * 0.2, r * 0.34, 0.35, 0, TAU); ctx.fill();
        ctx.restore();
      }
      function drawMap(dt, t, v, pulse, bps) {
        const ls = v.ls, N = v.N, viu = real && A.obImg('c_vase') && A.obImg('c_inima');
        if (viu) { A.ob(ctx, 'c_vase', 500, 594 + 0.02 * KM, 0.72 * KM, 0); } else
        body(ctx);
        /* plămânii, doar sugerați */
        if (!viu) for (const sg of [-1, 1]) { const pts = LUNG.map((p) => [500 + sg * (22 + p[0] * 168), 226 + p[1] * 138]); ctx.beginPath(); A.smoothPath(ctx, pts, true); const g = ctx.createLinearGradient(430, 170, 570, 280); g.addColorStop(0, 'rgba(240,160,178,0.6)'); g.addColorStop(1, 'rgba(190,100,125,0.5)'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(255,196,208,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(); }
        /* venele (albastru) dedesubt, arterele (roșu) deasupra; în plămâni e invers */
        if (!viu) for (const l of loops) vesselPaint(l.lung ? l.ra : l.rv, BLUE);
        if (!viu) for (const l of loops) vesselPaint(l.lung ? l.rv : l.ra, RED);
        /* globulele care curg */
        const sr = dotSprite(RED), sb = dotSprite(BLUE), R = viu ? 2.7 : 4;
        for (const c of cells) {
          c.u += dt * bps * 0.12 * c.s * (1 + pulse * 0.7); if (c.u > 1) { c.u -= 1; c.l = Math.floor(Math.random() * loops.length); }
          const L2 = loops[c.l], p = L2.S.at(c.u), k = clamp((c.u - L2.split) / 0.06 + 0.5, 0, 1), a = clamp(Math.min(c.u, 1 - c.u) / 0.04, 0, 1);
          const first = L2.lung ? sb : sr, second = L2.lung ? sr : sb;
          ctx.globalAlpha = a; if (k < 1) ctx.drawImage(first, p.x - R, p.y - R, R * 2, R * 2); if (k > 0) { ctx.globalAlpha = a * k; ctx.drawImage(second, p.x - R, p.y - R, R * 2, R * 2); }
        }
        ctx.globalAlpha = 1;
        if (!viu) window.People.head(ctx, 500, 74, 60, t, { age: 'child', hair: '#4a2530', skin: SKIN, smile: 0.9 });
        if (viu) { const q = 0.18 * KM * (1 + pulse * 0.1); A.ob(ctx, 'c_inima', 500 + 0.02 * KM, 594 - 1.31 * KM, q, 0, { ay: 0.5 }); } else drawHeart(pulse);
        const lab = (s, x, y, o) => A.label(ctx, s, x, y, Object.assign({ size: ls, bg: A.LABEL_BG }, o || {}));
        const legend = (s, x, y, col, tc) => { const b = lab('      ' + s, x, y, { color: tc }); ctx.drawImage(dotSprite(col), b.x + ls * 0.35, y - ls * 0.6, ls * 1.2, ls * 1.2); };
        if (N) {
          lab('Plămânii: sângele ia oxigen', 500, -42); lab('Inima — pompa', 340, 96, { tx: H[0] - 12, ty: H[1] - 4 });
          legend('cu oxigen', 392, 628, RED, '#ffb0b8'); legend('fără oxigen', 608, 628, BLUE, '#b8c4ff');
          const s1 = Math.round(hr * 60 * 24).toLocaleString('ro-RO') + ' de bătăi pe zi'; ctx.font = A.font(ls); const w1 = ctx.measureText(s1).width;
          heartIcon(ctx, 500 - w1 / 2 - ls * 0.2, 672, ls * 0.5, RED); A.text(ctx, s1, 500 + ls * 0.6, 672, { size: ls, raw: true });
          A.text(ctx, 'ai ~5 litri de sânge (cât 2 sticle mari de apă)', 500, 672 + ls * 1.5, { size: ls * 0.86, raw: true, color: 'rgba(255,255,255,0.8)' });
        } else {
          lab('Inima — pompa', 230, 268, { tx: H[0] - 20, ty: H[1] + 4 }); lab('Plămânii: sângele ia oxigen', 210, 150, real ? { tx: 476, ty: 158 } : { tx: 452, ty: 196 });
          legend('cu oxigen', 830, 250, RED, '#ffb0b8'); legend('fără oxigen', 830, 250 + ls * 2.2, BLUE, '#b8c4ff');
          const s1 = Math.round(hr * 60 * 24).toLocaleString('ro-RO') + ' de bătăi pe zi'; ctx.font = A.font(ls); const w1 = ctx.measureText(s1).width;
          heartIcon(ctx, 830 - w1 / 2 - ls * 0.2, 384, ls * 0.5, RED); A.text(ctx, s1, 830 + ls * 0.6, 384, { size: ls, raw: true });
          A.text(ctx, 'ai ~5 litri de sânge', 830, 384 + ls * 1.7, { size: ls, raw: true }); A.text(ctx, '(cât 2 sticle mari de apă)', 830, 384 + ls * 3.1, { size: ls * 0.88, raw: true, color: 'rgba(255,255,255,0.72)' });
        }
      }
      function wall(xa, xb, y, dir) {            // dir = -1: peretele de sus, +1: peretele de jos; y = marginea dinspre sânge
        const T = 50, y2 = y + dir * T, w = xb - xa;
        /* țesutul din jur, care se pierde în fundal */
        let g = ctx.createLinearGradient(0, y2, 0, y2 + dir * 46); g.addColorStop(0, 'rgba(150,82,86,0.4)'); g.addColorStop(1, 'rgba(150,82,86,0)'); ctx.fillStyle = g; ctx.fillRect(xa, Math.min(y2, y2 + dir * 46), w, 46);
        g = ctx.createLinearGradient(0, y, 0, y2); g.addColorStop(0, '#f2a3ac'); g.addColorStop(0.2, '#e88794'); g.addColorStop(0.22, '#cf5a6c'); g.addColorStop(0.55, '#b9475b'); g.addColorStop(0.78, '#9a3a4c'); g.addColorStop(0.8, '#b58476'); g.addColorStop(1, '#8a5e56');
        ctx.fillStyle = g; ctx.fillRect(xa, Math.min(y, y2), w, T);
        /* celulele căptușelii și fibrele musculare ale peretelui */
        const i0 = Math.floor(xa / 46) - 1, i1 = Math.ceil(xb / 46) + 1;
        ctx.strokeStyle = 'rgba(150,50,70,0.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = i0; i <= i1; i++) { const x = i * 46 + (dir > 0 ? 20 : 0); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + dir * 10); } ctx.stroke();
        ctx.fillStyle = 'rgba(140,40,70,0.6)'; for (let i = i0; i <= i1; i++) { const x = i * 46 + 23 + (dir > 0 ? 20 : 0); ctx.beginPath(); ctx.ellipse(x, y + dir * 5.5, 8, 2.6, 0, 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(95,24,44,0.45)'; for (let i = i0 * 2; i <= i1 * 2; i++) { const x = i * 29 + ((i * 7) % 5) * 3, yy = y + dir * (17 + ((i * 5) % 3) * 8); ctx.beginPath(); ctx.ellipse(x, yy, 9, 2.2, 0, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = A.ink('#c8566a'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(xa, y2); ctx.lineTo(xb, y2); ctx.stroke();
        /* umbra peretelui peste sânge */
        g = ctx.createLinearGradient(0, y, 0, y - dir * 34); g.addColorStop(0, 'rgba(20,2,10,0.45)'); g.addColorStop(1, 'rgba(20,2,10,0)'); ctx.fillStyle = g; ctx.fillRect(xa, Math.min(y, y - dir * 34), w, 34);
      }
      function drawVessel(dt, t, v, pulse) {
        const ls = v.ls, N = v.N, x0 = 40, x1 = 960, y0 = 120, y1 = 520, Hh = y1 - y0;
        /* vasul traversează tot ecranul */
        const XL = Math.min(x0, v.inv(0, 0)[0] - 40), XR = Math.max(x1, v.inv(api.W, 0)[0] + 40), span = XR - XL, fx = (u) => lerp(XL, XR, u), sc = (x1 - x0) / span;
        const lg = ctx.createLinearGradient(0, y0, 0, y1); lg.addColorStop(0, '#3d101d'); lg.addColorStop(0.5, '#6b2233'); lg.addColorStop(1, '#3d101d');
        ctx.fillStyle = lg; ctx.fillRect(XL, y0, span, Hh);
        pulseS = A.damp(pulseS, pulse, 5, dt);
        const flow = 0.08 * (1 + pulseS * 0.9) * sc;
        /* dâre fine în plasmă: arată curgerea */
        ctx.strokeStyle = 'rgba(255,214,170,0.07)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i < 16; i++) { const u = ((i * 0.173 + t * 0.05 * (1 + (i % 3) * 0.3)) % 1.2) - 0.1, yy = y0 + 30 + ((i * 97) % (Hh - 60)); ctx.moveTo(fx(u), yy); ctx.lineTo(fx(u) + 70 + (i % 4) * 25, yy); } ctx.stroke();
        if (wound) woundT += dt; const wx = 520, wy = y1, uw = (wx - XL) / span;
        const closed = wound ? clamp((woundT - 3) / 4, 0, 1) : 0;
        wall(XL, XR, y0, -1); wall(XL, XR, y1, 1);
        /* rana: o deschizătură în peretele de jos, care se astupă */
        if (wound) {
          const g2 = 58 * (1 - closed * 0.55);
          ctx.beginPath(); ctx.moveTo(wx - g2, wy - 1); ctx.bezierCurveTo(wx - g2 * 0.7, wy + 14, wx - g2 * 0.75, wy + 34, wx - g2 * 0.55, wy + 52); ctx.lineTo(wx + g2 * 0.55, wy + 52); ctx.bezierCurveTo(wx + g2 * 0.75, wy + 34, wx + g2 * 0.7, wy + 14, wx + g2, wy - 1); ctx.closePath();
          const og = ctx.createLinearGradient(0, wy, 0, wy + 52); og.addColorStop(0, '#4a1524'); og.addColorStop(1, '#1c0d16'); ctx.fillStyle = og; ctx.fill(); ctx.strokeStyle = '#7a2a3c'; ctx.lineWidth = 1.6; ctx.stroke();
          if (closed < 1) for (let i = 0; i < 3; i++) { const u = ((t * 0.3 + i / 3) % 1); rbc(ctx, wx + (i - 1) * g2 * 0.3, wy + 4 + u * 60, 10, t * 0.6 + i * 2, RED, (1 - closed) * Math.sin(u * Math.PI)); }
          /* fire subțiri care leagă dopul, apoi coaja */
          const fk = clamp((woundT - 1.5) / 3, 0, 1);
          if (fk > 0) { ctx.save(); ctx.globalAlpha = fk * 0.8; ctx.strokeStyle = '#f3e6c4'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 7; i++) { const yy = wy - 8 + i * 5; ctx.moveTo(wx - g2 - 6 + (i % 2) * 8, yy); ctx.quadraticCurveTo(wx + ((i * 13) % 20) - 10, yy + ((i % 3) - 1) * 9, wx + g2 + 6 - (i % 3) * 6, yy + 2); } ctx.stroke(); ctx.restore(); }
          if (closed > 0) { ctx.save(); ctx.globalAlpha = closed; ctx.beginPath(); A.smoothPath(ctx, [[wx - g2 - 8, wy - 2], [wx - g2 * 0.4, wy - 13], [wx + g2 * 0.4, wy - 12], [wx + g2 + 8, wy - 2], [wx + g2 * 0.6, wy + 16], [wx, wy + 22], [wx - g2 * 0.6, wy + 16]], true); A.volumeFill(ctx, wx - g2, wy - 14, wx + g2, wy + 22, '#b06a3a', { hi: 0.25, lo: 0.35 }); ctx.strokeStyle = A.ink('#b06a3a'); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
        }
        for (const c of vc) { c.x += dt * flow * c.s; c.a += c.va * dt; if (c.x > 1.05) c.x -= 1.1; rbc(ctx, fx(c.x), y0 + c.y * Hh + Math.sin(t * 0.8 + c.s * 9) * 5, 17, c.a, RED); }
        for (let i = 0; i < plt.length; i++) { const p = plt[i]; if (wound && woundT < 9 && Math.random() < dt * 0.5) p.stuck = 1; if (p.stuck && wound) { p.x = lerp(p.x, uw + ((i % 6) - 2.5 + (i % 2) * 0.4) * 0.017 * sc, 1 - Math.exp(-dt * 2)); p.y = lerp(p.y, 0.985 - Math.floor(i / 6) * 0.036, 1 - Math.exp(-dt * 2)); } else { p.x += dt * flow * 1.1; if (p.x > 1.05) p.x -= 1.1; } platelet(ctx, fx(p.x), y0 + p.y * Hh, 7.5, t, i * 3.1); }
        /* microbii și globulele albe */
        for (const g of germs) { if (g.dead) { g.dead += dt; continue; } g.x += dt * flow; g.y += Math.sin(t * 3 + g.x * 20) * dt * 0.05; }
        for (let wi = 0; wi < wbc.length; wi++) { const w = wbc[wi]; let tg = germs.find((g) => !g.dead); if (!tg && wound) tg = { x: uw, y: 0.9 }; const tx = tg ? tg.x : 0.5 + Math.sin(t * 0.3 + w.y * 5) * 0.3, ty = tg ? tg.y : 0.5 + Math.cos(t * 0.4 + w.x * 5) * 0.25; w.vx = lerp(w.vx, (tx - w.x) * 0.6, dt * 2); w.vy = lerp(w.vy, (ty - w.y) * 0.6, dt * 2); w.x += w.vx * dt; w.y += w.vy * dt; for (const g of germs) if (!g.dead && Math.hypot(g.x - w.x, (g.y - w.y) * 0.5) < 0.03) g.dead = 0.01;
          wbcCell(ctx, fx(w.x), y0 + w.y * Hh, 31, t, wi * 4.7 + 1); }
        for (let i = germs.length - 1; i >= 0; i--) { const g = germs[i]; if (g.x > 1.05 || g.dead > 1) { germs.splice(i, 1); continue; } germ(ctx, fx(g.x), y0 + g.y * Hh, 13 * (g.dead ? 1 - g.dead * 0.5 : 1), t, g.dead ? 1 - g.dead : 1); }
        const lab = (s, x, y, o) => A.label(ctx, s, x, y, Object.assign({ size: ls, bg: A.LABEL_BG }, o || {}));
        if (wound && closed > 0.9) { const b = lab('      Coaja e gata!', N ? wx : wx - 60, N ? 604 : wy + 78, { color: '#b0ffcc' }); ctx.strokeStyle = '#4ade80'; ctx.lineWidth = ls * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); const cy2 = b.y + b.h / 2; ctx.moveTo(b.x + ls * 0.5, cy2); ctx.lineTo(b.x + ls * 0.85, cy2 + ls * 0.3); ctx.lineTo(b.x + ls * 1.4, cy2 - ls * 0.35); ctx.stroke(); }
        /* legenda, cu câte un exemplu desenat */
        const items = [['globulă roșie: cară oxigenul', '#ffb0b8', (x, y) => rbc(ctx, x, y, ls * 0.62, 0.5, RED)], ['globulă albă: soldatul', '#ffffff', (x, y) => wbcCell(ctx, x, y, ls * 0.62, 0, 2)], ['trombocit: repară rănile', '#ffe08a', (x, y) => platelet(ctx, x, y, ls * 0.42, 0, 1)]];
        const pos = N ? [[500, -52], [500, -52 + ls * 2.1], [500, -52 + ls * 4.2]] : [[185, 44], [505, 44], [805, 44]];
        items.forEach((it, i) => { const b = lab('        ' + it[0], pos[i][0], pos[i][1], { color: it[1] }); it[2](b.x + ls * 1.1, pos[i][1]); });
        if (N) { lab('peretele vasului', 640, y0 - 25); lab('plasmă: lichidul în care plutesc', 500, 660); }
        else { lab('peretele vasului', 800, y0 - 26, { tx: 700, ty: y0 - 22 }); lab('plasmă: lichidul în care plutesc globulele', 770, 582, { tx: 760, ty: y1 - 46 }); }
        A.arrow(ctx, N ? 290 : 60, N ? 712 : 582, N ? 400 : 190, N ? 712 : 582, { color: 'rgba(255,255,255,0.6)', width: 3 }); A.text(ctx, 'sângele curge așa', N ? 545 : 290, N ? 712 : 582, { size: ls * 0.94, raw: true, color: 'rgba(255,255,255,0.8)' });
      }
      setMode('map');
      return {
        frame: function (dt, t) {
          A.scene(ctx, api.W, api.H, 'body');
          const v = mode === 'map' ? mkView(api, real ? [110, 0, 780, 606] : [0, 0, 1000, 600], [215, -70, 570, 800]) : mkView(api, [0, 0, 1000, 600], [225, -78, 550, 815]);
          ctx.save(); v.apply(ctx);
          const bps = hr / 60; beat += dt * bps; const pulse = Math.pow(Math.max(0, Math.sin(beat * TAU)), 6);
          if (mode === 'map') drawMap(dt, t, v, pulse, bps); else drawVessel(dt, t, v, pulse);
          ctx.restore();
        }
      };
    }
  });
})();
