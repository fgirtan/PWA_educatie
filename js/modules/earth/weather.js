/* Modul: Vremea — soare, nori, ploaie, furtună, ninsoare, grindină, tornadă (fără sunet)
   Scena e una singură; fiecare fel de vreme e un set de valori-țintă spre care scena alunecă lin. */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* amestec de culori care întoarce tot „#rrggbb” (se pot înlănțui: zăpadă peste întuneric peste culoarea de bază) */
  const M = (c1, c2, t) => { const a = A.hex(c1), b = A.hex(c2); t = clamp(t, 0, 1); return '#' + [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], t)).toString(16).padStart(2, '0')).join(''); };
  const SHD = (c, t) => t >= 0 ? M(c, '#ffffff', t) : M(c, '#000000', -t), INK = (c) => SHD(c, -0.45);
  const W = {
    sun: ['☀️ Senin', 'Când cerul e <b>senin</b>, Soarele încălzește pământul, iar aerul cald urcă. Vara poate fi foarte cald, peste 30°C!', 26],
    cloud: ['☁️ Înnorat', 'Norii sunt făcuți din <b>miliarde de picături mititele</b> de apă (sau cristale de gheață), atât de ușoare încât plutesc. Norii albi și pufoși se numesc <b>cumulus</b>.', 18],
    rain: ['🌧️ Ploaie', 'Când picăturile din nor se unesc și se fac prea grele, cad ca <b>ploaie</b>. Norii de ploaie sunt groși și gri, pentru că lumina Soarelui nu mai trece prin ei.', 14],
    storm: ['⛈️ Furtună', 'În norii uriași de furtună, gheața și picăturile se freacă și se încarcă cu <b>electricitate</b>. Când se descarcă, apare <b>fulgerul</b>, mai fierbinte decât suprafața Soarelui! Tunetul e zgomotul făcut de aerul încins de fulger. Fulgerul se vede înaintea tunetului, pentru că lumina e mult mai rapidă decât sunetul.', 20],
    snow: ['❄️ Ninsoare', 'Când e foarte frig sus în nori, apa îngheață în <b>cristale de gheață</b> cu 6 brațe: fulgii de zăpadă. Nu există doi fulgi la fel!', -3],
    hail: ['🧊 Grindină', 'În norii de furtună, vântul aruncă picăturile în sus și în jos de multe ori. De fiecare dată mai îngheață un strat, până se fac <b>bile de gheață</b> care cad: grindina.', 22],
    tornado: ['🌪️ Tornadă', 'O <b>tornadă</b> e o coloană de aer care se învârte foarte repede, coborând dintr-un nor de furtună până la pământ. E rară la noi, dar foarte puternică.', 24],
    fog: ['🌫️ Ceață', '<b>Ceața</b> e un nor care stă chiar pe pământ! Apare mai ales dimineața, când aerul de jos e rece și umed.', 8]
  };
  /* valorile-țintă: întuneric, cât cer e acoperit, cât de gri sunt norii, soare, vânt, ploaie, ninsoare, grindină, tornadă, ceață */
  const TG = {
    sun: { dark: 0, cover: 0.12, cd: 0, sun: 1, wind: 0.05 },
    cloud: { dark: 0.1, cover: 0.55, cd: 0.04, sun: 0.55, wind: 0.15 },
    rain: { dark: 0.42, cover: 1, cd: 0.5, wind: 0.3, rain: 0.75 },
    storm: { dark: 0.72, cover: 1, cd: 0.88, wind: 0.9, rain: 1 },
    snow: { dark: 0.22, cover: 1, cd: 0.2, wind: 0.1, snow: 1 },
    hail: { dark: 0.55, cover: 1, cd: 0.7, wind: 0.4, hail: 1 },
    tornado: { dark: 0.66, cover: 1, cd: 0.82, wind: 1, torn: 1 },
    fog: { dark: 0.16, cover: 0.3, cd: 0.1, sun: 0.25, wind: 0, fog: 1 }
  };
  const KEYS = ['dark', 'cover', 'cd', 'sun', 'wind', 'rain', 'snow', 'hail', 'torn', 'fog'];
  const LOBES = [[-1.05, 0.12, 0.42], [-0.55, -0.22, 0.6], [0.1, -0.4, 0.72], [0.7, -0.12, 0.56], [1.1, 0.14, 0.4], [0.1, 0.16, 0.6], [-0.5, 0.2, 0.5], [0.6, 0.2, 0.5]];
  /* nor cu volum: lumină sus-stânga, umbră dedesubt; „dark” îl face nor de ploaie */
  function cloudV(ctx, x, y, s, dark, a, lit, mood) {
    if (a <= 0.01) return; if (A.nor && A.nor(ctx, x, y, s, a, dark, lit)) return; ctx.save(); ctx.globalAlpha *= a; const ink = M('#4a5f86', '#1f2238', dark);
    /* conturul = aceeași formă, puțin mai mare, în tuș */
    const path = (e, dx, dy, k) => { ctx.beginPath(); for (const l of LOBES) { const r = l[2] * s * (k || 1) + e, X = x + l[0] * s + (dx || 0), Y = y + l[1] * s + (dy || 0); ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, TAU); } };
    path(Math.max(1.6, s * 0.035)); ctx.fillStyle = ink; ctx.fill();
    path(0); ctx.fillStyle = M('#a9c3da', '#454e66', dark); ctx.fill(); ctx.save(); ctx.clip();
    path(0, 0, -s * 0.2); ctx.fillStyle = M('#eaf3fa', '#68738e', dark); ctx.fill(); path(0, -s * 0.1, -s * 0.26, 0.72); ctx.fillStyle = M('#ffffff', '#8d98b0', dark); ctx.fill();
    path(0); A.grainFill(ctx, x - s, y - s, x + s, y + s * 0.8, { dark: 0.24, light: 0.26 });
    if (lit > 0.01) { ctx.fillStyle = 'rgba(255,246,200,' + lit * 0.6 + ')'; ctx.fillRect(x - s * 2, y - s * 1.3, s * 4, s * 2.4); }
    ctx.restore(); if (mood) A.face(ctx, x + s * 0.06, y - s * 0.1, s * 0.15, mood, ink, 'rgba(244,138,168,0.45)'); ctx.restore();
  }
  /* fulger: drum frânt natural (deplasarea mijlocului), cu ramuri */
  function jag(x0, y0, x1, y1, n, amp) { let p = [[x0, y0], [x1, y1]]; for (let k = 0; k < n; k++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, o = (Math.random() - 0.5) * amp; q.push([(a[0] + b[0]) / 2 - dy / d * o, (a[1] + b[1]) / 2 + dx / d * o], b); } p = q; amp *= 0.55; } return p; }
  function makeBolt(x0, y0, x1, y1) {
    const main = jag(x0, y0, x1, y1, 5, 90), br = [];
    for (const f of [0.28, 0.45, 0.62]) { if (Math.random() < 0.2) continue; const p = main[Math.floor(main.length * f)], sd = Math.random() < 0.5 ? -1 : 1, len = 50 + Math.random() * 90; const b = jag(p[0], p[1], p[0] + sd * len * (0.5 + Math.random() * 0.5), p[1] + len, 4, 40); br.push(b); if (Math.random() < 0.5) { const m = b[Math.floor(b.length * 0.5)]; br.push(jag(m[0], m[1], m[0] - sd * 30, m[1] + 40, 3, 18)); } }
    return { main: main, br: br };
  }

  defineModule({
    id: 'weather', title: 'Vremea', sub: 'De unde vin ploaia, zăpada, fulgerele și tornadele',
    start: function (api) {
      const ctx = api.ctx; let w = 'sun', st = 0, bolt = null, boltT = 0, nextBolt = 1.2;
      const r = api.row(''), bs = {};
      for (const k in W) bs[k] = api.button(r, W[k][0], () => set(k));
      function set(k) { w = k; st = 0; for (const q in bs) bs[q].classList.toggle('on', q === k); api.say('<b>' + W[k][0] + '.</b> ' + W[k][1]); }
      const rnd = (n) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() }));
      const RAIN = rnd(230), SNOW = rnd(170), HAIL = rnd(60), PEL = rnd(46), CL = [[60, 92, 78, 0], [330, 70, 92, 5], [610, 96, 84, 2], [880, 74, 90, 7], [1150, 98, 80, 3], [200, 128, 70, 6], [480, 132, 76, 1], [760, 134, 72, 8], [1030, 130, 74, 4], [1290, 78, 86, 9]];
      const S = { dark: 0, cover: 0.12, cd: 0, sun: 1, wind: 0.05, rain: 0, snow: 0, hail: 0, torn: 0, fog: 0 }; let snowG = 0, wet = 0, tempS = 26, drift = 0, swayP = 0;
      set('sun');
      const gy = (x) => 482 + Math.sin(x * 0.01) * 9;

      return {
        frame: function (dt, t) {
          st += dt; boltT -= dt;
          const T = TG[w]; for (const q of KEYS) S[q] = A.damp(S[q], T[q] || 0, q === 'torn' ? 1.3 : 2.2, dt);
          snowG = A.damp(snowG, w === 'snow' ? 1 : 0, w === 'snow' ? 0.7 : 1.6, dt); wet = A.damp(wet, w === 'rain' || w === 'storm' ? 1 : 0, 1.2, dt); tempS = A.damp(tempS, W[w][2], 2.5, dt);
          drift += dt * (6 + S.wind * 34); swayP += dt * (1.2 + S.wind * 2.4);
          const v = window.Fit(api, 1000, 600), k = v.k, px = (n) => n / k, LS = A.labelSize(api.unit), LWu = Math.max(1, px(A.lineW(api.unit)));
          const dark = S.dark, flash = boltT > 0 ? (boltT > 0.24 ? 1 : boltT > 0.17 ? 0.2 : boltT > 0.07 ? 0.85 : boltT / 0.07) : 0;
          const dk = (c, amt) => M(c, '#232a38', dark * (amt === undefined ? 0.6 : amt)), sn = (c) => M(c, '#f3f7fb', snowG);
          /* cerul */
          const g = ctx.createLinearGradient(0, 0, 0, api.H); g.addColorStop(0, M(M(A.DAY.weather[0], '#8fa6bd', S.snow), '#262c3a', dark)); g.addColorStop(1, M(M(A.DAY.weather[1], '#eef2f3', S.snow), '#5d6472', dark)); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, api.H);
          ctx.save(); v.apply(ctx);
          const xa = -v.ox / k - 4, xb = (api.W - v.ox) / k + 4, ya = -v.oy / k - 4, yb = (api.H - v.oy) / k + 4, XW = xb - xa;
          /* Soarele */
          if (S.sun > 0.02) {
            const sx = 800, sy = 112, a = S.sun; ctx.save(); ctx.globalAlpha = a;
            const hg = ctx.createRadialGradient(sx, sy, 30, sx, sy, 190); hg.addColorStop(0, 'rgba(255,244,190,0.6)'); hg.addColorStop(1, 'rgba(255,244,190,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(sx, sy, 190, 0, TAU); ctx.fill();
            A.star(ctx, sx, sy, 46, t, ['#ffd65a', '#ffb340', '#ffa63d', '#f07a30'], { len: 0.8, face: true }); ctx.restore();
          }
          /* dealuri îndepărtate */
          { const pal = (p, al) => { if (al > 0.02) { ctx.save(); ctx.globalAlpha = Math.min(1, al); A.land(ctx, xa, xb, 492, 0.86, 0, { kind: 'sat', pal: p, shift: 300 }); ctx.restore(); } }; pal('vara', 1); pal('furtuna', dark); pal('iarna', snowG); }
          /* norii */
          const lit = flash * 0.9;
          CL.forEach((c, i) => { const a = clamp(S.cover * 10.5 - c[3], 0, 1); if (a <= 0.01) return; const x = ((c[0] + drift * (0.7 + (i % 3) * 0.2) - xa + 200) % (XW + 400)) + xa - 200; cloudV(ctx, x, c[1] + Math.sin(t * 0.3 + i) * 3, c[2] * (0.72 + S.cover * 0.4), S.cd * (0.8 + (i % 4) * 0.07), a * 0.97, lit, i % 3 === 1 ? (w === 'storm' ? (flash > 0.2 ? 'wow' : 'strain') : w === 'fog' ? 'sleep' : 'smile') : 0); });

          /* câmpul */
          const field = () => { ctx.beginPath(); ctx.moveTo(xa, yb); for (let x = xa; x <= xb + 20; x += 20) ctx.lineTo(x, gy(x)); ctx.lineTo(xb + 20, yb); ctx.closePath(); };
          const carare = A.vg && A.vg('x_carare'), balta = A.vg && A.vg('x_balta'), ud = A.vg && A.vg('x_ud'), iarna3 = A.vg && A.vg('s_pajiste_sat_iarna');
          if (carare && balta && ud && iarna3) {
            /* pajiște randată; iarna și furtuna o schimbă treptat; firele se apleacă odată cu vântul */
            const leg = Math.sin(swayP * 1.7) * 1.6 * S.wind;
            field(); ctx.save(); ctx.clip(); A.field(ctx, xa, xb, 462, yb, 0.95, 300 - leg);
            ctx.drawImage(carare, 180, 476, 260, 424);
            if (snowG > 0.02) { ctx.save(); ctx.globalAlpha = Math.min(1, snowG * 1.1); const w = 1200, h = w * iarna3.height / iarna3.width; for (let k = 0, y = 462; y < yb && k < 5; y += h * 0.62, k++) for (let x = xa - (k * 311) % w; x < xb; x += w) ctx.drawImage(iarna3, x, y, w + 0.6, h); ctx.restore(); ctx.save(); ctx.globalAlpha = snowG * 0.16; ctx.drawImage(carare, 180, 476, 260, 424); ctx.restore(); }
            if (wet > 0.03) for (const [bx, by, bw] of [[452, 532, 52], [118, 552, 40], [700, 564, 62], [880, 526, 34], [590, 640, 84], [180, 690, 96]]) {
              if (by - 20 > yb) continue; const bh = bw * 0.27, a0 = Math.min(1, wet * 1.1) * (1 - snowG); ctx.save(); ctx.globalAlpha = a0; ctx.drawImage(ud, bx - bw * 1.3, by - bh * 1.3, bw * 2.6, bh * 2.6);
              /* oglinda apei: cerul de deasupra, cu o dungă de lumină */
              const q = A.cached('balta' + Math.round(dark * 8) + '_' + Math.round(flash * 3), 480, 130, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, M(M('#3f5348', '#1f2a2a', dark), '#dfe6ff', flash * 0.5)); g.addColorStop(0.42, M(M('#8fb0c8', '#4a5462', dark), '#ffffff', flash * 0.6)); g.addColorStop(1, M(M('#c4dbe8', '#77828f', dark), '#ffffff', flash * 0.6)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(balta, 0, 0, w, h); });
              ctx.drawImage(q, bx - bw * 1.3, by - bh * 1.3, bw * 2.6, bh * 2.6);
              if (S.rain > 0.3) { ctx.lineWidth = px(0.8); for (let j = 0; j < 3; j++) { const u = (t * 1.25 + j * 0.37 + bx * 0.13) % 1, sd = Math.floor(t * 1.25 + j * 0.37 + bx * 0.13) * 12.9898 + j * 7, rx = (Math.sin(sd) * 43758.5 % 1) * bw * 0.5, ry = (Math.sin(sd * 1.7) * 24634.6 % 1) * bh * 0.3, r = (2 + u * 11) * Math.sqrt(bw / 50); ctx.globalAlpha = a0 * (1 - u) * 0.75; ctx.strokeStyle = '#eef6ff'; ctx.beginPath(); ctx.ellipse(bx + rx, by + ry, r, r * 0.27, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(20,30,40,0.5)'; ctx.beginPath(); ctx.ellipse(bx + rx, by + ry + px(1), r * 0.92, r * 0.25, 0, 0, TAU); ctx.stroke(); } }
              ctx.restore();
            }
            /* umbra norilor și a furtunii pe câmp */
            if (dark > 0.02) { ctx.fillStyle = 'rgba(22,30,44,' + dark * 0.34 * (1 - flash * 0.8) + ')'; ctx.fillRect(xa, 440, XW, yb - 440); }
            ctx.restore();
          } else {
          field(); const fg = ctx.createLinearGradient(0, 472, 0, Math.max(yb, 640)); fg.addColorStop(0, sn(dk('#7ab85a'))); fg.addColorStop(0.5, sn(dk('#5c9d48'))); fg.addColorStop(1, M(dk('#427a38'), '#c3d0de', snowG)); ctx.fillStyle = fg; ctx.fill();
          ctx.save(); ctx.clip();
          /* cărarea spre casă */
          ctx.beginPath(); ctx.moveTo(236, 484); ctx.bezierCurveTo(250, 520, 330, 560, 300, yb + 10); ctx.lineTo(400, yb + 10); ctx.bezierCurveTo(400, 560, 290, 520, 262, 484); ctx.closePath(); ctx.fillStyle = sn(dk(M('#c9ad80', '#8c7654', wet * 0.6))); ctx.fill();
          /* fire de iarbă */
          ctx.strokeStyle = sn(dk('#34702e')); ctx.globalAlpha = 0.55 * (1 - snowG * 0.6); ctx.lineWidth = LWu; ctx.lineCap = 'round'; ctx.beginPath();
          const lean = Math.sin(swayP * 1.7) * 3 * S.wind + S.wind * 3;
          for (let i = 0; i < 110; i++) { const x = xa + ((i * 97.3) % XW), y = gy(x) + 10 + ((i * 53.7) % Math.max(60, yb - 500)); ctx.moveTo(x - 4, y); ctx.quadraticCurveTo(x, y - 7, x + 4 + lean, y - 9); } ctx.stroke(); ctx.globalAlpha = 1;
          /* bălți când plouă */
          if (wet > 0.03) for (const [bx, by, bw] of [[452, 528, 46], [118, 548, 34], [700, 560, 54], [880, 522, 30]]) { ctx.save(); ctx.globalAlpha = wet * 0.85; const pg = ctx.createLinearGradient(0, by - 8, 0, by + 8); pg.addColorStop(0, M('#9cc2e2', '#59616f', dark)); pg.addColorStop(1, M('#6f9cc4', '#3c4452', dark)); ctx.fillStyle = pg; ctx.beginPath(); ctx.ellipse(bx, by, bw, bw * 0.2, 0, 0, TAU); ctx.fill(); if (S.rain > 0.3) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = px(1); for (let j = 0; j < 2; j++) { const u = (t * 1.3 + j * 0.5 + bx) % 1; ctx.globalAlpha = wet * (1 - u) * 0.8; ctx.beginPath(); ctx.ellipse(bx + (j ? 12 : -14), by, 4 + u * 12, (4 + u * 12) * 0.22, 0, 0, TAU); ctx.stroke(); } } ctx.restore(); }
          ctx.restore();
          }

          /* ---------- casa (văzută ușor din lateral) ---------- */
          const litK = sstep(0.3, 0.5, dark), wallF = dk('#fff3d6', 0.45), wallS = dk('#e6cfa2', 0.45), roofC = dk('#e8553c', 0.45), HI = '#2f2140', HL = 2.6;
          A.groundShadow(ctx, 270, 486, 130, 12, 0.22 * (1 - dark * 0.5));
          if (A.ob(ctx, 'casa', 256, 490, 212)) { if (snowG > 0.02) A.ob(ctx, 'casa_i', 256, 490, 212, 0, { a: snowG }); if (litK > 0.02) A.ob(ctx, 'casa_n', 256, 490, 212, 0, { a: litK * (1 - snowG) }); }
          else {
          /* peretele lateral */
          ctx.beginPath(); ctx.moveTo(290, 484); ctx.lineTo(290, 400); ctx.lineTo(352, 386); ctx.lineTo(352, 470); ctx.closePath(); const wg2 = ctx.createLinearGradient(290, 0, 352, 0); wg2.addColorStop(0, wallS); wg2.addColorStop(1, SHD(wallS, -0.14)); ctx.fillStyle = wg2; ctx.fill(); ctx.strokeStyle = HI; ctx.lineWidth = HL; ctx.lineJoin = 'round'; ctx.stroke();
          /* fațada cu fronton */
          ctx.beginPath(); ctx.moveTo(160, 484); ctx.lineTo(160, 402); ctx.lineTo(225, 340); ctx.lineTo(290, 400); ctx.lineTo(290, 484); ctx.closePath(); const wg1 = ctx.createLinearGradient(160, 340, 290, 484); wg1.addColorStop(0, SHD(wallF, 0.12)); wg1.addColorStop(1, SHD(wallF, -0.08)); ctx.fillStyle = wg1; ctx.fill(); ctx.strokeStyle = HI; ctx.stroke();
          /* soclul de piatră */
          ctx.fillStyle = dk('#9a9488', 0.45); ctx.beginPath(); ctx.moveTo(160, 484); ctx.lineTo(160, 472); ctx.lineTo(290, 472); ctx.lineTo(352, 458); ctx.lineTo(352, 470); ctx.lineTo(290, 484); ctx.closePath(); ctx.fill(); ctx.strokeStyle = HI; ctx.stroke();
          /* hornul */
          ctx.fillStyle = dk('#9c5a44', 0.45); ctx.beginPath(); ctx.rect(296, 322, 20, 40); ctx.fill(); ctx.strokeStyle = HI; ctx.stroke(); ctx.fillStyle = dk('#7c4636', 0.45); ctx.fillRect(293, 318, 26, 7);
          /* acoperișul: panta din dreapta, cu țigle */
          const RP = [[225, 336], [287, 322], [362, 388], [296, 406]];
          ctx.beginPath(); RP.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); const rg = ctx.createLinearGradient(225, 330, 330, 400); rg.addColorStop(0, SHD(roofC, 0.14)); rg.addColorStop(1, SHD(roofC, -0.2)); ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = HI; ctx.lineWidth = HL; ctx.stroke();
          ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(70,24,14,0.35)'; ctx.lineWidth = LWu * 0.8; for (let i = 1; i < 7; i++) { const u = i / 7; ctx.beginPath(); ctx.moveTo(lerp(225, 296, u), lerp(336, 406, u)); ctx.lineTo(lerp(287, 362, u), lerp(322, 388, u)); ctx.stroke(); } for (let i = 1; i < 8; i++) { const u = i / 8; ctx.beginPath(); ctx.moveTo(lerp(225, 287, u), lerp(336, 322, u)); ctx.lineTo(lerp(296, 362, u), lerp(406, 388, u)); ctx.stroke(); }
          if (snowG > 0.02) { ctx.globalAlpha = snowG; ctx.fillStyle = '#f6f9fc'; ctx.beginPath(); ctx.moveTo(225, 336); ctx.lineTo(287, 322); ctx.lineTo(362, 388); ctx.lineTo(352, 390); ctx.quadraticCurveTo(320, 372, 300, 378); ctx.quadraticCurveTo(280, 384, 262, 372); ctx.closePath(); ctx.fill(); }
          ctx.restore();
          /* streașina din față */
          ctx.strokeStyle = HI; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(152, 410); ctx.lineTo(225, 338); ctx.lineTo(298, 408); ctx.stroke(); ctx.strokeStyle = SHD(roofC, 0.06); ctx.lineWidth = 7; ctx.stroke();
          if (snowG > 0.02) { ctx.save(); ctx.globalAlpha = snowG; ctx.strokeStyle = '#f6f9fc'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(152, 405); ctx.lineTo(225, 333); ctx.lineTo(298, 403); ctx.stroke(); ctx.fillStyle = '#f6f9fc'; ctx.fillRect(292, 313, 28, 7); ctx.restore(); }
          /* ferestre (se aprind când se întunecă) și ușa */
          const glass = (pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); const gg = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); gg.addColorStop(0, M(dk('#a9d4f2', 0.5), '#ffe9a0', litK)); gg.addColorStop(1, M(dk('#5f9fd0', 0.5), '#f6b84a', litK)); ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = dk('#f7f3ea', 0.3); ctx.lineWidth = 3.5; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = HI; ctx.stroke(); ctx.strokeStyle = dk('#fff8e6', 0.3); ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); ctx.lineTo((pts[2][0] + pts[3][0]) / 2, (pts[2][1] + pts[3][1]) / 2); ctx.moveTo((pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2); ctx.lineTo((pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2); ctx.stroke(); };
          glass([[174, 420], [204, 420], [204, 454], [174, 454]]); glass([[306, 414], [334, 408], [334, 440], [306, 446]]);
          ctx.beginPath(); ctx.arc(225, 378, 11, 0, TAU); ctx.fillStyle = M(dk('#8fc0e6', 0.5), '#ffd98a', litK); ctx.fill(); ctx.strokeStyle = dk('#f7f3ea', 0.3); ctx.lineWidth = 3; ctx.stroke();
          const dg = ctx.createLinearGradient(228, 0, 264, 0); dg.addColorStop(0, dk('#3f9a94', 0.45)); dg.addColorStop(1, dk('#33857f', 0.45)); ctx.fillStyle = dg; A.roundRectPath(ctx, 230, 426, 34, 58, 3); ctx.fill(); ctx.strokeStyle = HI; ctx.lineWidth = HL; ctx.stroke(); ctx.strokeStyle = 'rgba(50,30,16,0.35)'; ctx.strokeRect(235, 432, 24, 20); ctx.strokeRect(235, 456, 24, 22); ctx.fillStyle = '#e8c46a'; ctx.beginPath(); ctx.arc(258, 456, 2.2, 0, TAU); ctx.fill();
          ctx.fillStyle = dk('#aaa498', 0.45); ctx.fillRect(224, 484, 46, 5);
          if (litK > 0.05) { ctx.save(); ctx.globalAlpha = litK * 0.22; ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(189, 500, 34, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); }
          }

          /* ---------- copacii (se leagănă după vânt) ---------- */
          const sway = Math.sin(swayP * 2.1) * 0.07 * S.wind + S.wind * 0.03;
          const tree = (name, x, h, sd, sw) => { const y = gy(x) + 3; A.groundShadow(ctx, x + 8, y, h * 0.36, 7, 0.2 * (1 - dark * 0.5)); ctx.save(); ctx.translate(x, y); ctx.rotate(sw); window.CreatureH(name, ctx, 0, 0, h, t, { seed: sd }); if (iarna3 && snowG > 0.02) { ctx.globalAlpha = Math.min(1, snowG * 1.1); window.CreatureH(name, ctx, 0, 0, h * (name === 'conifer' ? 1.02 : 1), t, name === 'conifer' ? { snow: true, seed: sd } : { color: '#e8eef2', seed: sd }); } ctx.restore(); };
          tree('conifer', 706, 118, 2, sway * 0.6); tree('tree', 566, 172, 0, sway); tree('conifer', 912, 96, 5, sway * 0.6);
          if (!iarna3 && snowG > 0.02) { ctx.save(); ctx.globalAlpha = snowG * 0.92; ctx.fillStyle = '#f6f9fc'; for (const [ex, ey, rx, ry] of [[566, 322, 46, 13], [538, 350, 26, 9], [598, 348, 28, 9], [706, 372, 12, 5], [706, 398, 20, 6], [706, 428, 28, 7], [912, 392, 10, 4], [912, 414, 17, 5], [912, 438, 23, 6]]) { ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, Math.PI, TAU); ctx.fill(); } ctx.restore(); }
          /* întunericul furtunii se așază și peste casă și copaci */
          if (dark > 0.02) { const og = ctx.createLinearGradient(0, 240, 0, 350), oa = dark * 0.36 * (1 - flash * 0.8); og.addColorStop(0, 'rgba(24,30,44,0)'); og.addColorStop(1, 'rgba(24,30,44,' + oa + ')'); ctx.fillStyle = og; ctx.fillRect(xa, 240, XW, yb - 240); }
          /* aerul cald care urcă (doar când e senin) */
          if (w === 'sun' && S.sun > 0.6) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = px(1.8); for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1, x0 = 400 + i * 62, y0 = 470 - u * 120; ctx.strokeStyle = 'rgba(255,236,200,' + 0.38 * Math.sin(u * Math.PI) * (S.sun - 0.6) / 0.4 + ')'; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const yy = y0 - j * 6, xx = x0 + Math.sin(j * 0.9 + t * 3 + i) * 4; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }

          /* ---------- tornada ---------- */
          if (S.torn > 0.02) {
            const K = S.torn, tx = 790 + Math.sin(t * 0.4) * 70, y0 = 150, y1 = lerp(y0 + 30, gy(tx) + 2, sstep(0, 0.85, K)), N = 30;
            const cxAt = (u) => tx + Math.sin(u * 2.4 + t * 1.2) * 26 * u - u * u * 30, rAt = (u) => lerp(118, 15, Math.pow(u, 0.5)) * (0.5 + 0.5 * K);
            ctx.save(); ctx.globalAlpha = K;
            ctx.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N, y = lerp(y0, y1, u); i ? ctx.lineTo(cxAt(u) - rAt(u), y) : ctx.moveTo(cxAt(u) - rAt(u), y); } for (let i = N; i >= 0; i--) { const u = i / N; ctx.lineTo(cxAt(u) + rAt(u), lerp(y0, y1, u)); } ctx.closePath();
            /* pâlnia: benzi de hârtie răsucite, una peste alta, care alunecă în jurul axei */
            ctx.fillStyle = '#4b4f78'; ctx.fill(); const NB = 11;
            for (let i = NB - 1; i >= 0; i--) { const u = (i + 0.5) / NB, y = lerp(y0, y1, u), q = rAt(u) * (1.06 + 0.07 * Math.sin(t * 5 + i * 1.7)), hb = (y1 - y0) / NB, sx2 = Math.sin(t * 4 + i * 0.9) * q * 0.1, x = cxAt(u) + sx2, tilt = 0.1 * Math.sin(t * 3 + i);
              ctx.beginPath(); ctx.ellipse(x, y, q, Math.max(hb * 0.72, q * 0.24), tilt, 0, TAU); ctx.fillStyle = ['#8f97c4', '#6f76a8', '#b3b8d8'][i % 3]; ctx.fill(); A.grainFill(ctx, x - q, 0, x + q, 0, { dark: 0.5, light: 0.3 }); ctx.strokeStyle = '#33365c'; ctx.lineWidth = 1.6; ctx.stroke();
              ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = lerp(5, 2, u); ctx.lineCap = 'round'; const a0 = (t * 5 + i * 1.3) % Math.PI; ctx.beginPath(); ctx.ellipse(x, y, q * 0.78, Math.max(hb * 0.45, q * 0.15), tilt, a0, a0 + 0.8); ctx.stroke(); }
            cloudV(ctx, tx - 30, y0 - 26, 124, 0.9, 1, lit); cloudV(ctx, tx + 96, y0 - 14, 92, 0.85, 1, lit);
            /* praf și bucăți ridicate de la pământ */
            if (K > 0.75) { const a = (K - 0.75) / 0.25, bx = cxAt(1); for (let i = 0; i < 9; i++) { const an = t * 2.6 + i * 0.7, rr = 26 + (i % 4) * 13, x = bx + Math.cos(an) * rr, y = y1 - 6 - (i % 3) * 7 + Math.sin(an) * 5, sr = 13 + (i % 3) * 6; const dg2 = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, sr); dg2.addColorStop(0, 'rgba(170,150,124,' + 0.6 * a + ')'); dg2.addColorStop(1, 'rgba(120,104,86,0)'); ctx.fillStyle = dg2; ctx.beginPath(); ctx.arc(x, y, sr, 0, TAU); ctx.fill(); }
              for (let i = 0; i < 12; i++) { const u = 1 - ((t * 0.25 + i / 12) % 1) * 0.45, an = t * 4 + i * 1.3, rr = rAt(u) + 6 + (i % 3) * 5, x = cxAt(u) + Math.cos(an) * rr, y = lerp(y0, y1, u) + Math.sin(an) * rr * 0.2; if (Math.sin(an) < -0.2) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(an * 2); ctx.globalAlpha = K * a; ctx.fillStyle = i % 3 ? '#5c4a3a' : '#4a6a3a'; ctx.fillRect(-3.5, -1.5, 7, 3); ctx.restore(); } }
            ctx.restore();
          }

          /* ---------- precipitații ---------- */
          const slant = 0.05 + S.wind * 0.3, X0 = xa - 120, XS = XW + 240, Y0 = 130, YS = Math.max(yb, 620) - Y0;
          if (S.rain > 0.02) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 1.4; const n = Math.round(RAIN.length * (0.45 + 0.55 * clamp((S.rain - 0.6) / 0.4, 0, 1)));
            for (let i = 0; i < n; i++) { const p = RAIN[i]; p.y += dt * (0.85 + p.s * 0.45); p.x -= dt * slant * 0.5; if (p.y > 1) { p.y -= 1; p.x = Math.random(); } if (p.x < 0) p.x += 1; const x = X0 + p.x * XS, y = Y0 + p.y * YS, L = 13 + p.s * 8; ctx.strokeStyle = 'rgba(190,215,250,' + (0.35 + p.s * 0.4) * Math.min(1, S.rain * 1.4) + ')'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L * slant, y - L); ctx.stroke(); }
            ctx.restore(); }
          if (S.snow > 0.02) { ctx.save(); ctx.fillStyle = '#ffffff';
            for (const p of SNOW) { p.y += dt * (0.055 + p.s * 0.05); p.x += Math.sin(t * 0.9 + p.s * 20) * dt * 0.012; if (p.y > 1) { p.y -= 1; p.x = Math.random(); } const x = X0 + ((p.x % 1 + 1) % 1) * XS, y = Y0 - 40 + p.y * (YS + 40), rr = 1.6 + p.s * 2.4; ctx.globalAlpha = S.snow * (0.6 + p.s * 0.4); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); }
            ctx.restore(); }
          if (S.hail > 0.02) { ctx.save();
            /* boabele căzute rămân puțin pe iarbă */
            for (const p of PEL) { const x = xa + p.x * XW, y = gy(x) + 8 + p.y * 70; ctx.globalAlpha = S.hail * 0.9; ctx.fillStyle = '#eef5fb'; ctx.strokeStyle = 'rgba(110,140,170,0.6)'; ctx.lineWidth = px(0.8); ctx.beginPath(); ctx.arc(x, y, 2.4 + p.s * 2, 0, TAU); ctx.fill(); ctx.stroke(); }
            for (const p of HAIL) { p.y += dt * (0.95 + p.s * 0.5); if (p.y > 1) { p.y -= 1; p.x = Math.random(); } const x = X0 + p.x * XS, gyy = gy(x) + 10 + p.s * 50, yy = Y0 + p.y * (gyy - Y0 + 60); let y = yy; if (yy > gyy) { const b = (yy - gyy) / 60; y = gyy - Math.sin(b * Math.PI) * 22; } ctx.globalAlpha = Math.min(1, S.hail * 1.3); A.sphere(ctx, x, y, 3.6 + p.s * 3.4, '#dbe9f6', { rim: false }); }
            ctx.restore(); }

          /* ---------- fulgerul ---------- */
          if (S.rain > 0.9 && w === 'storm') { nextBolt -= dt; if (nextBolt <= 0) { nextBolt = 2.2 + Math.random() * 2.4; boltT = 0.42; const x0 = Math.random() < 0.4 ? 380 + Math.random() * 90 : 640 + Math.random() * 250, x1 = x0 + (Math.random() - 0.5) * 120; bolt = makeBolt(x0, 150, x1, gy(x1) + 4); } }
          if (flash > 0 && bolt) {
            ctx.fillStyle = 'rgba(225,232,255,' + flash * 0.22 + ')'; ctx.fillRect(xa, ya, XW, yb - ya);
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = flash;
            const stroke = (pts, w0) => { for (const [c, m] of [['rgba(150,175,255,0.3)', 3.6], ['rgba(200,215,255,0.55)', 1.9], ['#fffdf2', 1]]) { ctx.strokeStyle = c; ctx.lineWidth = w0 * m; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } };
            for (const b of bolt.br) stroke(b, 1.5); stroke(bolt.main, 3.2);
            const e = bolt.main[bolt.main.length - 1], ig = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 34); ig.addColorStop(0, 'rgba(255,253,235,0.9)'); ig.addColorStop(1, 'rgba(255,253,235,0)'); ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(e[0], e[1], 34, 12, 0, 0, TAU); ctx.fill();
            ctx.restore();
          }

          /* ---------- ceața: un nor așezat pe pământ ---------- */
          if (S.fog > 0.02) { ctx.save();
            const vg = ctx.createLinearGradient(0, 240, 0, 520); vg.addColorStop(0, 'rgba(226,232,238,' + 0.25 * S.fog + ')'); vg.addColorStop(1, 'rgba(226,232,238,' + 0.62 * S.fog + ')'); ctx.fillStyle = vg; ctx.fillRect(xa, ya, XW, yb - ya);
            for (let i = 0; i < 8; i++) { const x = ((i * 260 + t * (9 + (i % 3) * 4) - xa + 400) % (XW + 800)) + xa - 400, y = 398 + (i % 4) * 34, rx = 300 + (i % 3) * 60, ry = 46 + (i % 2) * 16; const bg = ctx.createRadialGradient(x, y, 0, x, y, rx); bg.addColorStop(0, 'rgba(240,244,248,' + 0.5 * S.fog + ')'); bg.addColorStop(1, 'rgba(240,244,248,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, rx, 0, TAU); ctx.fill(); ctx.restore(); }
            ctx.restore(); }

          /* ---------- termometrul ---------- */
          const sc = clamp(0.62 / k, 1, 1.7); ctx.save(); ctx.translate(6, 34); ctx.scale(sc, sc);
          const TY = (T2) => lerp(196, 34, (T2 + 10) / 50), col = M('#3f8fe0', '#e5484d', sstep(0, 12, tempS));
          ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3; A.roundRectPath(ctx, 0, 0, 74, 244, 12); const bgp = ctx.createLinearGradient(0, 0, 74, 0); bgp.addColorStop(0, '#fbf6ea'); bgp.addColorStop(1, '#e6dcc6'); ctx.fillStyle = bgp; ctx.fill(); ctx.restore();
          A.roundRectPath(ctx, 0, 0, 74, 244, 12); ctx.strokeStyle = '#a8946c'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#b7a57e'; ctx.beginPath(); ctx.arc(37, 10, 2.6, 0, TAU); ctx.fill();
          /* gradații */
          ctx.strokeStyle = '#5a5246'; ctx.fillStyle = '#3e382e'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = A.font(Math.max(11, 12 / (k * sc)), 700);
          for (let T2 = -10; T2 <= 40; T2 += 5) { const y = TY(T2), big = T2 % 10 === 0; ctx.lineWidth = big ? 1.5 : 0.9; ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(big ? 46 : 42, y); ctx.stroke(); if (big && (T2 % 20 === 0 || k * sc > 0.75)) ctx.fillText(T2, 48, y + 0.5); }
          /* tubul de sticlă și rezervorul */
          ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(120,130,140,0.85)'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(24, 28); ctx.lineTo(24, 206); ctx.stroke(); ctx.strokeStyle = '#f4f8fb'; ctx.lineWidth = 12; ctx.stroke();
          ctx.fillStyle = 'rgba(120,130,140,0.85)'; ctx.beginPath(); ctx.arc(24, 218, 15.5, 0, TAU); ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(24, 214); ctx.lineTo(24, TY(clamp(tempS, -10, 40))); ctx.stroke();
          A.sphere(ctx, 24, 218, 13.5, col, { rim: false });
          ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(20.5, 32); ctx.lineTo(20.5, 198); ctx.stroke();
          ctx.restore();
          const tv = Math.round(tempS); A.label(ctx, tv + '°C', 6 + 37 * sc, 34 + 244 * sc + px(LS * 1.3), { size: px(LS * 1.25), bg: A.LABEL_BG, color: tv > 20 ? '#ffb070' : tv < 2 ? '#a0d8ff' : '#fff' });
          ctx.restore();
        }
      };
    }
  });
})();
