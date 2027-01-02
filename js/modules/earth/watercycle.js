/* Modul: Circuitul apei în natură — scenă pictată: mare, munte cu zăpadă, râu, nori, ploaie / ninsoare */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* nor cu volum: aceleași „pufuri” ca Art.cloud, dar cu umbră dedesubt și culoare care se poate închide (nor de ploaie) */
  const LOBES = [[-1.05, 0.12, 0.42], [-0.55, -0.22, 0.6], [0.1, -0.4, 0.72], [0.7, -0.12, 0.56], [1.1, 0.14, 0.4], [0.1, 0.16, 0.6], [-0.5, 0.2, 0.5], [0.6, 0.2, 0.5]];
  function cloudV(ctx, x, y, s, dark, a) {
    if (a <= 0.01) return; if (A.nor && A.nor(ctx, x, y, s, a, dark)) return; ctx.save(); ctx.globalAlpha *= a;
    const path = () => { ctx.beginPath(); for (const l of LOBES) { ctx.moveTo(x + l[0] * s + l[2] * s, y + l[1] * s); ctx.arc(x + l[0] * s, y + l[1] * s, l[2] * s, 0, TAU); } };
    /* trei foițe suprapuse: umbra, norul, luminile; iar norul are chip */
    path(); ctx.fillStyle = A.mix('#a9c3da', '#454e60', dark); ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.fillStyle = A.mix('#eef5fa', '#77829a', dark); ctx.beginPath(); for (const l of LOBES) { const r = l[2] * s; ctx.moveTo(x + l[0] * s + r, y + l[1] * s - s * 0.2); ctx.arc(x + l[0] * s, y + l[1] * s - s * 0.2, r, 0, TAU); } ctx.fill();
    ctx.fillStyle = A.mix('#ffffff', '#98a2b6', dark); ctx.beginPath(); for (const l of LOBES.slice(0, 5)) { const r = l[2] * s * 0.72; ctx.moveTo(x + l[0] * s + r - s * 0.1, y + l[1] * s - s * 0.26); ctx.arc(x + l[0] * s - s * 0.1, y + l[1] * s - s * 0.26, r, 0, TAU); } ctx.fill();
    path(); A.grainFill(ctx, x - s, y - s, x + s, y + s * 0.8, { dark: 0.24, light: 0.3 }); ctx.restore();
    if (s > 30) { const ey = y - s * 0.06, ink = A.mix('#5b6f8a', '#232a3a', dark); ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); if (dark > 0.5) ctx.arc(x + d * s * 0.28, ey - s * 0.05, s * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); else { ctx.ellipse(x + d * s * 0.28, ey, s * 0.055, s * 0.08, 0, 0, TAU); ctx.fill(); ctx.beginPath(); } ctx.stroke(); }
      ctx.beginPath(); ctx.arc(x, ey + s * 0.08, s * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }
  /* panglică ce se lățește de-a lungul unui drum (râul) */
  function ribbon(pts, w0, w1) { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, Math.pow(i / (n - 1), 1.3)) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); } return L.concat(R.reverse()); }

  const GR = [[430, 456], [462, 446], [520, 435], [580, 421], [640, 399], [720, 385], [820, 379], [920, 385], [1000, 377], [1500, 371]];
  const INK = '#2f2140';
  const ground = (x) => { if (x <= GR[0][0]) return GR[0][1]; for (let i = 1; i < GR.length; i++) if (x <= GR[i][0]) { const a = GR[i - 1], b = GR[i], u = (x - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], u * u * (3 - 2 * u)) + Math.sin(x * 0.045) * 1.5; } return GR[GR.length - 1][1]; };
  const MT = [[540, 428], [600, 392], [650, 340], [690, 306], [722, 262], [756, 222], [788, 176], [820, 146], [844, 172], [872, 204], [898, 240], [930, 262], [958, 244], [990, 268], [1032, 300], [1100, 328], [1210, 346], [1500, 352]];
  const mount = (x) => { if (x <= MT[0][0]) return 999; for (let i = 1; i < MT.length; i++) if (x <= MT[i][0]) { const a = MT[i - 1], b = MT[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 352; };
  /* cursul râului din peisajul randat (proiectat din model) */
  const RAU = [[800, 355.9], [796, 367.3], [782, 383.3], [764, 397.1], [745, 408.6], [727, 420.5], [715, 432.4], [703, 444.4], [689, 454.8], [673, 464.4], [653, 473.8], [633, 482.1], [611, 489.7], [591, 495.3], [570, 500.5], [549, 505.7], [528, 511.2], [508, 516.5], [488, 520.6], [467, 524.5], [443, 530.3], [414, 537.7]], RS3 = A.pathSampler(RAU, false, 8);
  const RIVER = [[802, 238], [788, 262], [800, 288], [778, 316], [748, 340], [708, 356], [676, 380], [640, 404], [600, 424], [552, 438], [500, 446], [452, 452]];

  defineModule({
    id: 'watercycle', title: 'Circuitul apei', sub: 'Drumul unei picături: mare, nor, ploaie, râu',
    start: function (api) {
      const ctx = api.ctx; let heat = 0.6, cold = false, step = -1, stepT = 0;
      const r = api.row('');
      api.slider(r, { label: 'Căldura Soarelui', min: 0.1, max: 1, step: 0.01, value: heat, fmt: (v) => v < 0.35 ? 'slabă' : v > 0.75 ? 'puternică ☀️' : 'potrivită', onInput: (v) => { heat = v; } });
      const bc = api.button(r, '❄️ E iarnă', () => { cold = !cold; bc.classList.toggle('on', cold); api.say(cold ? 'Iarna, sus în nori e foarte frig: picăturile îngheață și cad ca <b>fulgi de zăpadă</b>. Zăpada se adună pe munți și se topește primăvara, umplând râurile.' : TXT); });
      const ST = [['☀️ Evaporarea', 'Soarele încălzește apa din mări și lacuri. O parte din ea se face <b>vapori</b> (invizibili) și urcă în aer. La fel se usucă rufele la soare!'], ['☁️ Condensarea', 'Sus e frig. Vaporii se răcesc și se strâng în <b>picături mititele</b>. Miliarde de picături laolaltă formează un <b>nor</b>.'], ['🌧️ Precipitațiile', 'Picăturile din nor se unesc, se fac tot mai mari și mai grele, și cad: <b>ploaie</b>, sau <b>zăpadă</b> când e frig.'], ['🏞️ Râurile', 'Apa de ploaie curge la vale în <b>pârâuri și râuri</b>, sau intră în pământ. Până la urmă, ajunge înapoi în <b>mare</b>. Și o luăm de la capăt!']];
      ST.forEach(([n, tx], i) => api.button(r, n, () => { step = i; stepT = 0; api.say('<b>' + n + '.</b> ' + tx); }));
      const TXT = 'Apa de pe Pământ nu se termină niciodată: ea face mereu <b>același drum</b>, în cerc. Din mare urcă în nori, din nori cade ca ploaie, iar râurile o duc înapoi în mare. Poate că apa pe care o bei a fost cândva băută de un dinozaur! 🦕';
      api.say(TXT);
      const vap = []; for (let i = 0; i < 30; i++) vap.push({ x: 40 + Math.random() * 380, y: 440 - Math.random() * 300, s: Math.random() });
      const drops = []; let cloud = 0.5, coldK = 0, heatS = heat, acc = 0;
      const RS = A.pathSampler(RIVER, false, 12), RB = ribbon(RIVER, 6, 30), RI = ribbon(RIVER, 2, 15);

      return {
        frame: function (dt, t) {
          stepT += dt; coldK = A.damp(coldK, cold ? 1 : 0, 2.5, dt); heatS = A.damp(heatS, heat, 4, dt);
          A.scene(ctx, api.W, api.H, 'day');
          const v = window.Fit(api, 1000, 600), k = v.k, px = (n) => n / k, LS = A.labelSize(api.unit), LWu = Math.max(1, px(A.lineW(api.unit)));
          ctx.save(); v.apply(ctx);
          const xa = -v.ox / k - 4, xb = (api.W - v.ox) / k + 4, ya = -v.oy / k - 4, yb = (api.H - v.oy) / k + 4;
          const hl = (i) => step === i ? 0.5 + 0.5 * Math.sin(stepT * 4) : 0;
          const cm = (a, b) => A.mix(a, b, coldK);
          /* cerul de iarnă e mai palid */
          if (coldK > 0.01) { const g = ctx.createLinearGradient(0, ya, 0, 460); g.addColorStop(0, 'rgba(150,168,196,' + 0.75 * coldK + ')'); g.addColorStop(1, 'rgba(232,238,246,' + 0.85 * coldK + ')'); ctx.fillStyle = g; ctx.fillRect(xa, ya, xb - xa, 470 - ya); }
          /* Soarele */
          const sx = 92, sY = 72, sr = 38, hr = 80 + heatS * 70;
          const hg = ctx.createRadialGradient(sx, sY, sr * 0.6, sx, sY, hr); hg.addColorStop(0, 'rgba(255,240,170,' + (0.3 + heatS * 0.4) * (1 - coldK * 0.4) + ')'); hg.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(sx, sY, hr, 0, TAU); ctx.fill();
A.star(ctx, sx, sY, sr, t, [cm('#ffdc5e', '#ffeeb0'), '#ffc23d', cm('#ffab3d', '#f6d79a'), cm('#ee6f34', '#e6bd8a')], { face: true, len: 0.55 + heatS * 0.55 });
          /* nori albi, departe */
          A.cloud(ctx, ((300 + t * 3 - xa) % (xb - xa + 200)) + xa - 100, 190, 30, 0.6); A.cloud(ctx, ((980 + t * 2 - xa) % (xb - xa + 200)) + xa - 100, 90, 26, 0.5);
          const P3 = A.obImg && A.obImg('apa_vara'); if (P3) A.obImg('apa_iarna');
          if (P3) {
            /* peisajul randat: 2000 × 860, de la x = -450; în lateral se prelungește în oglindă */
            const pune = (im, a) => { if (!im || a < 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -450, 100, 2000, 860); if (xa < -450) { ctx.save(); ctx.translate(-900, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, im.width * 0.3, im.height, -450, 100, 600, 860); ctx.restore(); } ctx.restore(); };
            pune(P3, 1); pune(A.obImg('apa_iarna'), coldK);
            /* sclipiri pe valuri */
            ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 46; i++) { const u = (i * 0.618) % 1, y = 440 + Math.pow(u, 1.5) * 380, lim = 470 - Math.max(0, y - 520) * 0.3, x = xa + ((i * 131.7 + t * (4 + u * 10)) % Math.max(60, lim - 40 - xa)), a = Math.pow(Math.max(0, Math.sin(t * 1.3 + i * 2.1)), 3) * 0.55 * (1 - coldK * 0.4); if (a < 0.03) continue; ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 1 + u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 7 + u * 13, y); ctx.stroke(); } ctx.restore();
            /* râul: lumina care alunecă la vale, mai tare când vorbim despre râuri */
            const rk = hl(3), m = 24; ctx.save(); ctx.lineCap = 'round'; const panza = (lat, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let sd = 0; sd < 2; sd++) for (let i = 0; i <= 40; i++) { const u = sd ? 1 - i / 40 : i / 40, p = RS3.at(u), q = RS3.at(Math.min(1, u + 0.02)), o = RS3.at(Math.max(0, u - 0.02)), an = Math.atan2(q.y - o.y, q.x - o.x), w = (lerp(3, 12, u) + lat) * (sd ? -1 : 1) * (1 + 0.1 * Math.sin(i * 1.9 + sd)); ctx.lineTo(p.x - Math.sin(an) * w, p.y + Math.cos(an) * w * 0.8); } ctx.closePath(); ctx.fill(); };
            panza(4, 'rgba(70,82,48,0.55)'); panza(1.6, coldK > 0.5 ? '#e6edf2' : '#b9ad8e'); { const g = ctx.createLinearGradient(800, 355, 414, 538); g.addColorStop(0, '#8fc3d6'); g.addColorStop(0.5, '#4f97b8'); g.addColorStop(1, '#3f8fb4'); panza(0, g); } if (rk > 0) { ctx.strokeStyle = 'rgba(255,224,138,' + rk * 0.55 + ')'; ctx.lineWidth = px(16); ctx.beginPath(); RAU.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.stroke(); ctx.strokeStyle = 'rgba(70,160,220,0.9)'; ctx.lineWidth = px(7); ctx.stroke(); }
            for (let i = 0; i < m; i++) { const u = (t * 0.07 + i / m) % 1, p = RS3.at(u), q = RS3.at(Math.min(1, u + 0.02)); ctx.strokeStyle = 'rgba(255,255,255,' + 0.8 * Math.sin(u * Math.PI) + ')'; ctx.lineWidth = lerp(1.4, 3.4, u); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } ctx.restore();
            { const bx = 150 + Math.sin(t * 0.12) * 60, by = 512 + Math.sin(t * 1.1) * 1.5; A.ob(ctx, 'velier', bx, by, 0, 74, { rot: Math.sin(t * 1.1) * 0.02 }); ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(bx, by - 2); ctx.scale(1, -0.35); A.ob(ctx, 'velier', 0, 0, 0, 74); ctx.restore(); }
          } else {
          /* munți îndepărtați, șterși */
          const far = (pts, col) => { ctx.beginPath(); ctx.moveTo(pts[0][0], 460); for (const p of pts) ctx.lineTo(p[0], p[1]); ctx.lineTo(pts[pts.length - 1][0], 460); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
          far([[470, 440], [520, 404], [560, 372], [596, 388], [640, 344], [690, 372], [760, 330], [900, 300], [1010, 250], [1060, 282], [1120, 240], [1180, 286], [1260, 262], [1340, 300], [Math.max(xb, 1400), 310]], cm('#a9c1dc', '#c6d2e2'));
          far([[xa, 436], [xa + 80, 428], [60, 430], [150, 424], [260, 432], [330, 428]], cm('#b9cfe4', '#ccd7e4'));
          /* muntele mare */
          const mpath = () => { ctx.beginPath(); ctx.moveTo(MT[0][0], 470); for (const p of MT) ctx.lineTo(p[0], p[1]); ctx.lineTo(Math.max(xb, 1500), 352); ctx.lineTo(Math.max(xb, 1500), 470); ctx.closePath(); };
          mpath(); const rg = ctx.createLinearGradient(700, 150, 1000, 420); rg.addColorStop(0, cm('#a79bb4', '#b9bccb')); rg.addColorStop(1, cm('#6d6688', '#8a8fa6')); ctx.fillStyle = rg; ctx.fill();
          ctx.save(); ctx.clip();
          /* fețele umbrite (lumina vine din stânga-sus) */
          ctx.fillStyle = 'rgba(52,38,84,0.42)';
          for (const f of [[[820, 146], [844, 172], [872, 204], [898, 240], [930, 262], [946, 340], [900, 420], [850, 420], [836, 300], [826, 220]], [[958, 244], [990, 268], [1032, 300], [1100, 328], [1100, 420], [990, 420], [970, 320]], [[690, 306], [722, 262], [730, 330], [716, 420], [690, 420]], [[1210, 346], [1500, 352], [1500, 430], [1230, 430]]]) { ctx.beginPath(); f.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
          /* crăpături și muchii de stâncă */
          ctx.strokeStyle = 'rgba(50,56,70,0.3)'; ctx.lineWidth = LWu; ctx.lineCap = 'round';
          for (const c of [[790, 178, 770, 250, 778, 300], [756, 224, 736, 290, 744, 340], [860, 196, 880, 270, 868, 330], [700, 306, 676, 350, 684, 392], [930, 264, 950, 320, 940, 370], [1000, 276, 1020, 330, 1012, 372], [650, 342, 640, 372, 646, 396]]) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.quadraticCurveTo(c[2], c[3], c[4], c[5]); ctx.stroke(); }
          /* zăpada de pe vârfuri (iarna coboară până jos) */
          const sl = lerp(232, 410, coldK);
          ctx.beginPath(); ctx.moveTo(500, 100); ctx.lineTo(1500, 100); ctx.lineTo(1500, sl + 40); for (let x = 1500; x >= 500; x -= 14) ctx.lineTo(x, sl + Math.sin(x * 0.11) * 12 + Math.sin(x * 0.037 + 1) * 16 + (x > 900 ? 34 * (1 - coldK) : 0)); ctx.closePath();
          const sn = ctx.createLinearGradient(0, 140, 0, sl + 30); sn.addColorStop(0, '#ffffff'); sn.addColorStop(1, '#e3ecf6'); ctx.fillStyle = sn; ctx.fill();
          ctx.fillStyle = 'rgba(120,150,190,0.3)'; for (const f of [[[820, 146], [844, 172], [872, 204], [898, 240], [880, 262], [850, 240], [832, 200]], [[958, 244], [990, 268], [1010, 290], [984, 292], [966, 270]]]) { ctx.beginPath(); f.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); }
          /* pădurea de la poale */
          ctx.fillStyle = cm('#3f6f48', '#9fb4b0'); ctx.beginPath(); ctx.moveTo(540, 470); for (let x = 540; x <= 1500; x += 9) ctx.lineTo(x, 372 + Math.sin(x * 0.02) * 10 - (Math.floor(x / 9) % 2 ? 9 : 0) - Math.sin(x * 0.31) * 3); ctx.lineTo(1500, 470); ctx.closePath(); ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
          ctx.restore();
          mpath(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();

          /* uscatul din față: pajiște (iarna, zăpadă) */
          const yB = Math.max(yb, 800), SH = [[468, 445], [452, 462], [432, 492], [408, 540], [380, 600], [346, 680], [300, yB + 20]];
          const land = () => { ctx.beginPath(); ctx.moveTo(SH[6][0], SH[6][1]); for (let i = 5; i >= 0; i--) ctx.lineTo(SH[i][0], SH[i][1]); for (let x = 470; x <= xb + 10; x += 10) ctx.lineTo(x, ground(x)); ctx.lineTo(xb + 10, yB + 20); ctx.closePath(); };
          land(); const lg = ctx.createLinearGradient(0, 376, 0, Math.max(620, yb)); lg.addColorStop(0, cm('#7fb65c', '#f4f8fc')); lg.addColorStop(0.4, cm('#5c9a48', '#dfe8f2')); lg.addColorStop(1, cm('#3f7438', '#b9c8da')); ctx.fillStyle = lg; ctx.fill();
          ctx.save(); ctx.clip();
          /* plaja */
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [lw, a] of [[120, 0.35], [84, 0.6], [52, 1]]) { ctx.strokeStyle = cm('#e8d6a4', '#f0f2f2'); ctx.globalAlpha = a; ctx.lineWidth = lw; ctx.beginPath(); A.smoothPath(ctx, SH, false); ctx.stroke(); } ctx.globalAlpha = 1;
          /* fire de iarbă / pete de teren */
          ctx.strokeStyle = cm('#34682e', '#b0c0d4'); ctx.globalAlpha = 0.5; ctx.lineWidth = LWu; ctx.beginPath();
          for (let i = 0; i < 90; i++) { const x = 545 + ((i * 97.3) % (Math.max(xb, 1000) - 545)), y = ground(x) + 8 + ((i * 53.7) % 190); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - 6, x + 5, y - 1); } ctx.stroke(); ctx.globalAlpha = 1;
          ctx.restore();
          land(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();

          /* râul: coboară din zăpada muntelui până la mare */
          const rk = hl(3);
          ctx.beginPath(); A.smoothPath(ctx, RB, true, 0.4); if (rk > 0) { ctx.strokeStyle = 'rgba(255,224,138,' + rk * 0.9 + ')'; ctx.lineWidth = px(5); ctx.stroke(); }
          ctx.fillStyle = cm('#2f6fd6', '#7fa8c8'); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
          ctx.beginPath(); A.smoothPath(ctx, RI, true, 0.4); ctx.fillStyle = cm('#6fc3ee', '#c8e2f0'); ctx.fill();
          /* pietre pe mal */
          for (const [x, y, r] of [[688, 392, 8], [662, 411, 6], [618, 438, 8], [586, 416, 6], [536, 458, 7], [735, 364, 5]]) A.cut(ctx, [[x - r, y + r * 0.5], [x - r * 0.7, y - r * 0.5], [x + r * 0.2, y - r * 0.8], [x + r, y - r * 0.1], [x + r * 0.9, y + r * 0.6]], cm('#b9a9c4', '#d4d6e2'), { line: INK, lw: 1.8 });
          /* curgerea: dungi deschise care alunecă la vale */
          ctx.save(); ctx.lineCap = 'round';
          for (let i = 0; i < 16; i++) { const u = ((t * 0.07 + i / 16) % 1), p = RS.at(u), q = RS.at(Math.min(1, u + 0.022)), w = lerp(1.2, 3.2, u), off = Math.sin(i * 2.4) * lerp(0.5, 5.5, u); ctx.strokeStyle = 'rgba(255,255,255,' + 0.75 * Math.sin(u * Math.PI) + ')'; ctx.lineWidth = w; const nx = -Math.sin(p.angle) * off, ny = Math.cos(p.angle) * off; ctx.beginPath(); ctx.moveTo(p.x + nx, p.y + ny); ctx.lineTo(q.x + nx, q.y + ny); ctx.stroke(); }
          ctx.restore();

          /* marea */
          const wave = (x) => 440 + Math.sin(x * 0.05 + t * 1.8) * 2.6 + Math.sin(x * 0.021 - t * 1.1) * 2;
          ctx.beginPath(); ctx.moveTo(xa, wave(xa)); for (let x = xa; x <= 466; x += 8) ctx.lineTo(x, wave(x)); for (const q of SH) ctx.lineTo(q[0], q[1]); ctx.lineTo(xa, yB + 20); ctx.closePath();
          ctx.fillStyle = cm('#3f9fd8', '#7aa6c4'); ctx.fill();
          ctx.save(); ctx.clip();
          /* marea e făcută din fâșii de hârtie suprapuse, fiecare legănându-se în ritmul ei */
          const SEA = [['#2f83cc', '#6392b6'], ['#2569b8', '#4d7ba2'], ['#1d4f9a', '#3c668c'], ['#173a78', '#2e5274']];
          SEA.forEach((c, j) => { const y0 = 470 + j * 34, w = 46 + j * 8, off = Math.sin(t * (0.9 - j * 0.13) + j * 1.6) * 12; ctx.beginPath(); ctx.moveTo(xa - 80, yB + 30); ctx.lineTo(xa - 80, y0); for (let x = Math.floor((xa - 80) / w) * w; x < 560; x += w) ctx.quadraticCurveTo(x + off + w / 2, y0 - 15, x + off + w, y0); ctx.lineTo(560, yB + 30); ctx.closePath(); ctx.fillStyle = cm(c[0], c[1]); ctx.fill(); A.grainFill(ctx, 0, y0 - 10, 0, y0 + 70, { dark: 0.24, light: 0.2 }); ctx.strokeStyle = j ? 'rgba(200,232,250,0.35)' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke(); });
          /* pești */
          for (const [x0, y, s, sp, c] of [[60, 520, 12, 9, '#f08a2e'], [240, 560, 9, -12, '#ffc23d'], [150, 592, 10, 7, '#f48aa8']]) { const span = 470 - xa, d = sp > 0 ? 1 : -1; let x = ((x0 + t * sp - xa) % span + span) % span + xa; const e = Math.min(1, (x - xa) / 40, (330 - x) / 40); if (e <= 0) continue; ctx.save(); ctx.globalAlpha = e; ctx.translate(x, y + Math.sin(t * 1.3 + x0) * 4); ctx.scale(d, 1); A.cut(ctx, [[-s * 0.8, 0], [-s * 1.8, -s * 0.8], [-s * 1.5, 0], [-s * 1.8, s * 0.8]], c, { t: 0, line: INK, lw: 1.8 }); A.cut(ctx, (q) => q.ellipse(0, 0, s * 1.15, s * 0.72, 0, 0, TAU), c, { box: [0, -s, 0, s], line: INK, lw: 1.8 }); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.12, s * 0.16, 0, TAU); ctx.fill(); ctx.restore(); }
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); for (let x = xa; x <= 468; x += 8) { const y = wave(x); x === xa ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
          /* barcă de hârtie */
          { const bx = 120 + Math.sin(t * 0.12) * 60, by = wave(bx) + 3; ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(t * 1.1) * 0.05); A.cut(ctx, [[0, -40], [19, -10], [-19, -10]], '#fff3d6', { t: 0, line: INK, lw: 2.2 }); A.cut(ctx, [[0, -40], [0, -10], [-19, -10]], '#e4d3b0', { t: 0, line: INK, lw: 1.6 }); A.cut(ctx, [[-36, -14], [36, -14], [21, 7], [-21, 7]], '#e8553c', { t: 0, line: INK, lw: 2.4 }); ctx.restore(); }
          /* spuma de la țărm */
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = px(2.2); ctx.lineCap = 'round'; const fo = Math.sin(t * 1.3) * 3; for (const [dx, a] of [[fo + 1, 0.85], [fo - 9, 0.35]]) { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.beginPath(); A.smoothPath(ctx, SH.map((q, i) => [q[0] + dx * (0.4 + i * 0.25), q[1]]), false); ctx.stroke(); }

          /* copaci */
          for (const [tx, th, sd] of [[556, 44, 0], [596, 52, 1], [700, 60, 2], [742, 50, 3], [884, 64, 4], [948, 54, 5]]) window.CreatureH(cold ? 'conifer' : (sd % 2 ? 'conifer' : 'tree'), ctx, tx, ground(tx) + 3, th, t, { seed: sd });

          }
          /* vaporii care urcă din mare (discret; mai mulți când Soarele e puternic) */
          ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = px(1.8);
          for (const p of vap) {
            p.y -= dt * (16 + heatS * 46) * (0.5 + p.s); p.x += Math.sin(t * 0.9 + p.s * 9) * dt * 5 + dt * 7;
            if (p.y < 150) { p.y = 436; p.x = 40 + Math.random() * 380; cloud = Math.min(1, cloud + 0.012); }
            const a = clamp((436 - p.y) / 90, 0, 1) * clamp((p.y - 150) / 70, 0, 1) * (0.16 + heatS * 0.34 + hl(0) * 0.4); if (a < 0.02) continue;
            ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; const w = Math.sin(t * 1.4 + p.s * 20) * 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.bezierCurveTo(p.x + 5 + w, p.y - 6, p.x - 5 + w, p.y - 13, p.x + w * 0.5, p.y - 20); ctx.stroke();
          }
          ctx.restore();

          /* norul: se adună deasupra mării, pleacă spre munte, se închide la culoare și plouă */
          const ph = (t * 18) % 520, cx = 370 + ph, cy = 118, cs = 46 + cloud * 30 + hl(1) * 6, ca = clamp(ph / 50, 0, 1) * clamp((520 - ph) / 60, 0, 1);
          cloud = Math.max(0.2, cloud - dt * 0.02);
          const dark = clamp((cx - 500) / 230, 0, 1) * 0.75;
          cloudV(ctx, 262, 158, 50, 0.02, 0.95); cloudV(ctx, cx + cs * 1.3, cy + 14, cs * 0.6, dark * 0.8, ca * 0.95); cloudV(ctx, cx, cy, cs, dark, ca);
          if (cx > 560 && ca > 0.5) { acc += dt * (cold ? 26 : 70); while (acc > 1) { acc -= 1; drops.push({ x: cx + (Math.random() - 0.5) * cs * 2.2, y: cy + cs * 0.45 + Math.random() * 6, vy: cold ? 42 + Math.random() * 20 : 300 + Math.random() * 60, snow: cold, s: Math.random() }); } }
          ctx.save(); ctx.lineCap = 'round';
          for (let i = drops.length - 1; i >= 0; i--) {
            const d = drops[i]; d.y += d.vy * dt; if (d.snow) d.x += Math.sin(t * 2.2 + d.s * 30) * dt * 14; else d.x -= dt * 16;
            if (d.y > Math.min(ground(d.x), mount(d.x)) + 4) { drops.splice(i, 1); continue; }
            if (d.snow) { ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(d.x, d.y, 1.6 + d.s * 1.6, 0, TAU); ctx.fill(); }
            else { const r = 2.1 + d.s * 1.1; ctx.fillStyle = d.s > 0.5 ? '#2f6fd6' : '#6fc3ee'; ctx.beginPath(); ctx.moveTo(d.x + 0.8, d.y - r * 4.4); ctx.quadraticCurveTo(d.x + r * 1.5, d.y - r * 0.6, d.x, d.y); ctx.quadraticCurveTo(d.x - r * 1.5, d.y - r * 0.6, d.x + 0.8, d.y - r * 4.4); ctx.fill(); }
          }
          ctx.restore();
          if (drops.length > 420) drops.splice(0, drops.length - 420);

          /* săgețile circuitului */
          const arrow2 = (x0, y0, x1, y1, col, w) => { const mx = (x0 + x1) / 2 - (y1 - y0) * 0.15, my = (y0 + y1) / 2 + (x1 - x0) * 0.15, a = Math.atan2(y1 - my, x1 - mx), h = w * 3.2, bx = x1 - Math.cos(a) * h * 0.8, by = y1 - Math.sin(a) * h * 0.8; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [c, e] of [['rgba(20,44,84,0.75)', 3], [col, 0]]) { ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = w + e; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); ctx.lineWidth = e; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * h * 0.4, y1 + Math.sin(a) * h * 0.4); ctx.lineTo(x1 - Math.cos(a - 0.5) * h, y1 - Math.sin(a - 0.5) * h); ctx.lineTo(x1 - Math.cos(a + 0.5) * h, y1 - Math.sin(a + 0.5) * h); ctx.closePath(); ctx.fill(); if (e) ctx.stroke(); } ctx.restore(); };
          const ar = (x0, y0, x1, y1, i, lab, lx, ly) => {
            const on = step === i || step < 0, hot = step === i, col = hot ? '#ffe08a' : '#ffffff';
            ctx.save(); ctx.globalAlpha = on ? 1 : 0.4;
            arrow2(x0, y0, x1, y1, col, hot ? 6.5 : 5.5);
            A.label(ctx, lab, lx, ly, { size: px(hot ? LS * 1.1 : LS), bg: A.LABEL_BG, color: hot ? '#ffe08a' : '#fff' }); ctx.restore();
          };
          ar(250, 402, 250, 214, 0, 'Evaporare', 150, 306); ar(322, 112, 512, 86, 1, 'Condensare', 424, 38); ar(700, 176, 700, 300, 2, cold ? 'Ninsoare' : 'Ploaie', 792, 326); ar(628, 468, 500, 506, 3, 'Râul duce apa în mare', 590, 548);
          ctx.restore();
        }
      };
    }
  });
})();
