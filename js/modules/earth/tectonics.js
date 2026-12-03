/* Modul: Plăcile tectonice — Pangeea și cum se nasc munții (contururile vin din worlddata.js) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, WM = window.WorldMap, WORLD = window.WORLD;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* Pangeea (acum 250 de milioane de ani), aproximativ: fiecare continent e rotit cu r (radiani) în jurul centrului lui
     și mutat astfel încât punctul a (de azi) să ajungă în punctul to. „like” = se mișcă împreună cu alt continent. */
  const PANG = {
    africa: { r: 0, a: [0, 0], to: [2, -6] },
    samerica: { r: 0.6, a: [-35, -7], to: [7.5, -5] },
    namerica: { r: 0.36, a: [-81, 27], to: [-21, 8] },
    greenland: { r: 0.4, a: [-52, 64], from: 'namerica', at: [-61, 62] },
    europe: { r: -0.1, a: [-6, 36], to: [-4, 30.5] },
    asia: { like: 'europe' },
    australia: { r: -0.95, a: [124, -33], to: [79, -42] }
  };
  /* transformarea se face în coordonatele hărții (pixeli de desen), ca rotația să nu deformeze continentul */
  const TF = {}, PP = (q) => WM.P(q[0], q[1]);
  function tfOf(key) {
    if (TF[key]) return TF[key]; const d = PANG[key]; if (d.like) return (TF[key] = tfOf(d.like));
    const c = PP(WM.CEN[key]), a = PP(d.a), th = -d.r, cs = Math.cos(th), sn = Math.sin(th), dx = a[0] - c[0], dy = a[1] - c[1];
    const to = d.from ? move(tfOf(d.from), PP(d.at), 1) : PP(d.to);
    return (TF[key] = { c: c, th: th, d: [to[0] - (c[0] + dx * cs - dy * sn), to[1] - (c[1] + dx * sn + dy * cs)] });
  }
  function move(T, p, f) { const th = T.th * f, cs = Math.cos(th), sn = Math.sin(th), dx = p[0] - T.c[0], dy = p[1] - T.c[1]; return [T.c[0] + T.d[0] * f + dx * cs - dy * sn, T.c[1] + T.d[1] * f + dx * sn + dy * cs]; }
  /* Antarctica: azi e o fâșie pe marginea de jos a hărții; în Pangeea era un bloc compact (aceleași puncte, strânse spre pol) */
  const ANT_C = [44, -60];
  function antPt(q, f) {
    const lon = clamp(q[0], -180, 180), rho = Math.max(0, 90 + Math.max(q[1], -78)) * 0.8, a = (lon + 150) * Math.PI / 180;
    return WM.P(lerp(q[0], ANT_C[0] + Math.sin(a) * rho * 1.55, f), lerp(q[1], ANT_C[1] + Math.cos(a) * rho, f));
  }

  /* ---------- texturi pentru secțiune ---------- */
  function rockTex() {
    return A.cached('tc-rock', 128, 128, (c, w, h) => { const d = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4, n = A.noise2(i * 0.18, j * 0.18) * 0.5 + A.noise2(i * 0.6 + 7, j * 0.6) * 0.35 + (((i * 73856093) ^ (j * 19349663)) & 255) / 255 * 0.3 - 0.15; const v = n > 0 ? 255 : 0; d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = Math.round(Math.min(1, Math.abs(n)) * 60); } c.putImageData(d, 0, 0); });
  }
  function mantleTex() {
    return A.cached('tc-mantle', 256, 128, (c, w, h) => { const d = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = (j * w + i) * 4, u = i / w * TAU, v = j / h * TAU, n = A.noise2(Math.cos(u) * 1.6 + 5, Math.sin(u) * 1.6 + Math.cos(v) * 1.2) * 0.6 + A.noise2(Math.cos(u) * 4 + Math.sin(v) * 2, Math.sin(u) * 4 + 3) * 0.4; d.data[o] = 255; d.data[o + 1] = n > 0 ? 210 : 60; d.data[o + 2] = n > 0 ? 120 : 20; d.data[o + 3] = Math.round(Math.min(1, Math.abs(n) * 1.6) * 46); } c.putImageData(d, 0, 0); });
  }
  const CONT = ['#c9a878', '#8e8274', '#d8cdb2', '#a8664a', '#b4a088', '#6e6660'], CONT2 = ['#bfa57e', '#97877a', '#cfc6b0', '#9c6a52', '#ad9c8a', '#6a625e'], OCE = ['#5d6170', '#4b4e5c', '#3e404c'];

  defineModule({
    id: 'tectonics', title: 'Plăcile tectonice', sub: 'Continentele se mișcă! Pangeea și cum se nasc munții',
    start: function (api) {
      const ctx = api.ctx; let mode = 'pangea', age = 250, play = true, push = 0, pushT = 0, kind = 'collide';
      const rm = api.row(''), bs = {};
      [['pangea', '🌍 Pangeea'], ['plates', '⛰️ Cum se nasc munții']].forEach(([k, s]) => { bs[k] = api.button(rm, s, () => setMode(k)); });
      const rp = api.row(''), rl = api.row('');
      const as = api.slider(rp, { label: 'Acum câți ani', min: 0, max: 250, step: 1, value: age, fmt: (v) => v < 1 ? 'azi' : v + ' milioane de ani', onInput: (v) => { age = v; play = false; pb.classList.remove('on'); } });
      const pb = api.button(rp, '▶ Mișcă continentele', () => { play = !play; pb.classList.toggle('on', play); if (play && age < 1) age = 250; }); pb.classList.add('on');
      const kb = {};
      [['collide', '🏔️ Plăcile se ciocnesc'], ['subduct', '🌋 Una intră sub alta'], ['apart', '↔️ Plăcile se despart']].forEach(([k, s]) => { kb[k] = api.button(rl, s, () => { kind = k; push = 0; for (const q in kb) kb[q].classList.toggle('on', q === k); api.say(KT[k]); }); });
      kb.collide.classList.add('on');
      const KT = { collide: 'Când două plăci cu continente <b>se ciocnesc</b>, niciuna nu vrea să cedeze: marginile se încrețesc și se ridică, ca o față de masă împinsă. Așa s-au format <b>Himalaya</b> (cu Everestul), Alpii și <b>Carpații</b>!', subduct: 'Când o placă de sub ocean (mai grea) se ciocnește cu una de continent, intră <b>pe dedesubt</b>. Acolo se topește și face <b>vulcani</b>, iar mișcarea ei bruscă produce <b>cutremure</b>.', apart: 'Unde plăcile <b>se depărtează</b>, lava urcă din adânc și umple crăpătura. Așa se naște fundul oceanelor. Oceanul Atlantic se lărgește cu câțiva centimetri pe an, cât cresc unghiile tale!' };
      function setMode(m) { mode = m; for (const k in bs) bs[k].classList.toggle('on', k === m); rp.style.display = m === 'pangea' ? '' : 'none'; rl.style.display = m === 'plates' ? '' : 'none'; api.say(m === 'pangea' ? 'Știai că <b>continentele se mișcă</b>? Foarte încet, cam 2–5 cm pe an. Acum 250 de milioane de ani, pe vremea primilor dinozauri, toate erau lipite într-un singur continent uriaș: <b>Pangeea</b>. Uită-te cum se potrivesc America de Sud și Africa, ca un puzzle!' : 'Scoarța Pământului e spartă în bucăți mari, numite <b>plăci tectonice</b>, care plutesc pe roca fierbinte de dedesubt. Unde se întâlnesc, se întâmplă lucruri mari!'); api.layout(); }
      setMode('pangea');
      let fS = 1;                                 // poziția afișată (urmărește lin sliderul)
      const smoke = [];

      /* ============ Pangeea ============ */
      function drawPangea(dt, t) {
        if (play) { age = Math.max(0, age - dt * 25); as.set(Math.round(age)); if (age <= 0) { play = false; pb.classList.remove('on'); } }
        A.scene(ctx, api.W, api.H, 'lab');
        const v = window.Fit(api, 1000, WM.H), k = v.k, px = (n) => n / k, LS = A.labelSize(api.unit), MH = WM.H;
        ctx.save(); v.apply(ctx);
        const s = Math.min(2.4, k * api.DPR * 1.3), oc = WM.ocean(s, true);
        A.roundRectPath(ctx, -px(2), -px(2), 1000 + px(4), MH + px(4), px(14)); ctx.fillStyle = 'rgba(160,190,230,0.35)'; ctx.fill();
        ctx.save(); A.roundRectPath(ctx, 0, 0, 1000, MH, px(12)); ctx.clip(); ctx.drawImage(oc, 0, 0, 1000, MH);
        fS = A.damp(fS, age / 250, 10, dt); const f = A.ease.inOut(clamp(fS, 0, 1));
        const keys = Object.keys(PANG);
        /* apa mică de lângă țărmuri */
        ctx.lineJoin = 'round';
        for (const [lw, a] of [[15, 0.1], [6, 0.16]]) {
          ctx.strokeStyle = 'rgba(120,200,235,' + a + ')'; ctx.lineWidth = lw; ctx.beginPath();
          for (const key of keys) { const T = tfOf(key); for (const q of WM.GROUPS[key]) { WM.trace(ctx, WORLD[q].p, (lo, la) => move(T, WM.P(q === 'chukotka' ? lo + 360 : lo, la), f)); } }
          WM.trace(ctx, WORLD.antarctica.p, (lo, la) => antPt([lo, la], f)); ctx.stroke();
        }
        /* Antarctica */
        ctx.beginPath(); WM.trace(ctx, WORLD.antarctica.p, (lo, la) => antPt([lo, la], f));
        ctx.fillStyle = A.mix('#f2f6fa', '#b3ab7e', f * 0.85); ctx.fill(); ctx.strokeStyle = 'rgba(52,72,58,0.85)'; ctx.lineWidth = 0.75; ctx.stroke();
        /* continentele: același desen ca pe hartă, mutat și rotit */
        for (const key of keys) {
          const T = tfOf(key);
          ctx.save(); ctx.translate(T.c[0] + T.d[0] * f, T.c[1] + T.d[1] * f); ctx.rotate(T.th * f); ctx.translate(-T.c[0], -T.c[1]);
          const sp = WM.sprite(key, s, false); ctx.drawImage(sp.img, sp.x, sp.y, sp.w, sp.h);
          if (key === 'asia' && f < 0.3) { ctx.globalAlpha = 1 - f / 0.3; ctx.drawImage(sp.img, sp.x - 1000, sp.y, sp.w, sp.h); ctx.globalAlpha = 1; }   // capătul Asiei de dincolo de marginea hărții
          if (f > 0.01) { const so = WM.sprite(key, s, true); ctx.globalAlpha = f; ctx.drawImage(so.img, so.x, so.y, so.w, so.h); }
          ctx.restore();
        }
        ctx.restore();
        const big = px(LS * 1.25);
        A.label(ctx, age < 1 ? 'Azi' : age > 200 ? 'Pangeea, acum ' + Math.round(age) + ' milioane de ani' : 'acum ' + Math.round(age) + ' milioane de ani', 500, px(LS * 1.25 + 8), { size: big, bg: A.LABEL_BG, color: '#ffe08a' });
        if (age > 150) { const a = clamp((age - 150) / 15, 0, 1); ctx.save(); ctx.globalAlpha = a; A.label(ctx, 'un singur continent uriaș, înconjurat de un singur ocean', 500, MH - px(LS * 1.2 + 6), { size: px(LS), bg: A.LABEL_BG }); ctx.restore(); }
        ctx.restore();
      }

      /* ============ secțiune: cum se nasc munții ============ */
      function drawPlates(dt, t) {
        pushT += dt; push = Math.min(1, push + dt * 0.12);
        A.scene(ctx, api.W, api.H, 'day');
        const v = window.Fit(api, 1000, 600), k = v.k, px = (n) => n / k, LS = A.labelSize(api.unit), LWu = Math.max(1.2, px(A.lineW(api.unit)));
        ctx.save(); v.apply(ctx);
        const xa = -v.ox / k - 4, xb = (api.W - v.ox) / k + 4, yb = (api.H - v.oy) / k + 4, sy = 300, pe = A.ease.inOut(push);
        for (const [cx, cy, cs, sp] of [[180, 90, 46, 5], [640, 60, 34, 3], [930, 120, 40, 4]]) A.cloud(ctx, ((cx + t * sp - xa) % (xb - xa + 200)) + xa - 100, cy, cs, 0.85);
        /* dealuri îndepărtate, șterse */
        ctx.fillStyle = 'rgba(140,170,190,0.5)'; ctx.beginPath(); ctx.moveTo(xa, sy); for (let x = xa; x <= xb + 20; x += 20) ctx.lineTo(x, sy - 26 - Math.sin(x * 0.007 + 1) * 12 - Math.sin(x * 0.021) * 6); ctx.lineTo(xb, sy + 40); ctx.lineTo(xa, sy + 40); ctx.fill();

        /* mantaua */
        const mg = ctx.createLinearGradient(0, sy + 30, 0, Math.max(yb, sy + 320)); mg.addColorStop(0, '#e9853a'); mg.addColorStop(0.35, '#d2571f'); mg.addColorStop(1, '#8a2410'); ctx.fillStyle = mg; ctx.fillRect(xa, sy + 20, xb - xa, yb - sy);
        ctx.save(); ctx.translate((t * 3) % 256, 0); ctx.fillStyle = ctx.createPattern(mantleTex(), 'repeat'); ctx.scale(1.6, 1.6); ctx.fillRect((xa - 260) / 1.6, (sy + 20) / 1.6, (xb - xa + 520) / 1.6, (yb - sy) / 1.6); ctx.restore();
        /* curenții din manta: se rotesc încet și împing plăcile */
        const cell = (cx, cy, rx, ry, dir) => {
          ctx.save(); ctx.strokeStyle = 'rgba(255,226,170,0.55)'; ctx.fillStyle = 'rgba(255,226,170,0.8)'; ctx.lineWidth = px(3); ctx.lineCap = 'round'; ctx.setLineDash([px(14), px(12)]); ctx.lineDashOffset = -dir * t * px(14);
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          for (const a of [-Math.PI / 2, Math.PI / 2]) { const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, d = (a < 0 ? 1 : -1) * dir, h = px(9); ctx.beginPath(); ctx.moveTo(x + d * h * 1.2, y); ctx.lineTo(x - d * h * 0.5, y - h * 0.8); ctx.lineTo(x - d * h * 0.5, y + h * 0.8); ctx.closePath(); ctx.fill(); }
          ctx.restore();
        };
        const my = Math.min(sy + 186, (sy + 100 + yb) / 2 - px(LS)), mry = Math.max(26, Math.min(52, (yb - sy - 150) / 2));
        const rock = ctx.createPattern(rockTex(), 'repeat');
        /* bloc de scoarță în straturi, între curbele top(x) și bot(x) */
        const strata = (x0, x1, top, bot, cols) => {
          const n = cols.length, st = 8, wav = (x, i) => i === 0 || i === n ? 0 : Math.sin(x * 0.017 + i * 2.1) * 3.5;
          for (let i = 0; i < n; i++) {
            ctx.beginPath(); let first = true;
            for (let x = x0; ; x += st) { const xx = Math.min(x, x1), y = lerp(top(xx), bot(xx), i / n) + wav(xx, i); if (first) { ctx.moveTo(xx, y); first = false; } else ctx.lineTo(xx, y); if (xx >= x1) break; }
            for (let x = x1; ; x -= st) { const xx = Math.max(x, x0), y = lerp(top(xx), bot(xx), (i + 1) / n) + wav(xx, i + 1); ctx.lineTo(xx, y); if (xx <= x0) break; }
            ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); ctx.fillStyle = rock; ctx.fill();
          }
          ctx.strokeStyle = 'rgba(60,45,35,0.35)'; ctx.lineWidth = LWu * 0.7;
          for (let i = 1; i < n; i++) { ctx.beginPath(); for (let x = x0; ; x += st) { const xx = Math.min(x, x1), y = lerp(top(xx), bot(xx), i / n) + wav(xx, i); x === x0 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); if (xx >= x1) break; } ctx.stroke(); }
        };
        const edge = (x0, x1, fn, col, w) => { ctx.beginPath(); for (let x = x0; ; x += 6) { const xx = Math.min(x, x1); x === x0 ? ctx.moveTo(xx, fn(xx)) : ctx.lineTo(xx, fn(xx)); if (xx >= x1) break; } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };
        /* iarbă / rocă / zăpadă pe suprafață, după înălțime */
        const cover = (x0, x1, top, base) => {
          for (let x = x0; x < x1; x += 6) { const xe = Math.min(x1, x + 6.5), a = base - top(x + 3), c = a > 118 ? '#f6f8fb' : A.mix('#6ea651', '#8c8474', sstep(40, 95, a)), th = a > 118 ? 9 + (a - 118) * 0.22 + Math.sin(x * 0.4) * 3 : 7; ctx.beginPath(); ctx.moveTo(x, top(x)); ctx.lineTo(xe, top(xe)); ctx.lineTo(xe, top(xe) + th); ctx.lineTo(x, top(x) + th); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
          edge(x0, x1, top, 'rgba(50,70,40,0.7)', LWu);
        };
        const water = (x0, x1, lvl, floor) => {
          const g = ctx.createLinearGradient(0, lvl, 0, lvl + 70); g.addColorStop(0, 'rgba(70,160,225,0.92)'); g.addColorStop(1, 'rgba(20,80,150,0.95)'); ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(x0, lvl); for (let x = x0; ; x += 10) { const xx = Math.min(x, x1); ctx.lineTo(xx, lvl + Math.sin(xx * 0.05 + t * 1.6) * 1.6); if (xx >= x1) break; } for (let x = x1; ; x -= 10) { const xx = Math.max(x, x0); ctx.lineTo(xx, floor(xx)); if (xx <= x0) break; } ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = LWu; ctx.beginPath(); for (let x = x0; ; x += 10) { const xx = Math.min(x, x1), y = lvl + Math.sin(xx * 0.05 + t * 1.6) * 1.6; x === x0 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); if (xx >= x1) break; } ctx.stroke();
        };
        const bigArrow = (x0, y, x1) => { A.arrow(ctx, x0, y, x1, y, { color: 'rgba(60,40,20,0.55)', width: 10 }); A.arrow(ctx, x0, y, x1, y, { color: '#ffe08a', width: 6 }); };
        const lab = (s2, x, y, o) => A.label(ctx, s2, x, y, Object.assign({ size: px(LS), bg: A.LABEL_BG }, o || {}));
        let title = '';

        if (kind === 'collide') {
          cell(250, my, 150, mry, 1); cell(750, my, 150, mry, -1);
          const gap = lerp(90, 0, clamp(push / 0.3, 0, 1)), hgt = A.ease.inOut(clamp((push - 0.25) / 0.75, 0, 1)) * 185;
          const PK = [[500, 1, 78], [408, 0.56, 58], [590, 0.62, 54], [330, 0.26, 60], [668, 0.3, 60], [455, 0.5, 30], [548, 0.55, 28]];
          const M = (x) => { let m = 0; for (const p of PK) { const d = (x - p[0]) / p[2]; m += p[1] * Math.exp(-d * d); } return Math.min(1.04, m) * (0.94 + 0.06 * Math.sin(x * 0.19)); };
          const top = (x) => sy - 8 - hgt * M(x) - Math.sin(x * 0.012) * 3, bot = (x) => sy + 88 + hgt * 0.5 * Math.exp(-Math.pow((x - 500) / 210, 2));
          /* o fâșie de mare între plăci, până se întâlnesc */
          if (gap > 2) { ctx.fillStyle = '#4b4e5c'; ctx.fillRect(500 - gap / 2 - 30, sy + 36, gap + 60, 30); water(500 - gap / 2 - 26, 500 + gap / 2 + 26, sy, () => sy + 38); }
          for (const sd of [-1, 1]) {
            const x0 = 500 + sd * gap / 2, a = sd < 0 ? xa : x0, b = sd < 0 ? x0 : xb, tp = (x) => top(x) + clamp(26 - Math.abs(x - x0), 0, 26) * (gap / 90) * 1.4;
            strata(a, b, tp, bot, sd < 0 ? CONT : CONT2); cover(a, b, tp, sy - 8); edge(a, b, bot, 'rgba(60,35,25,0.6)', LWu * 1.3);
            bigArrow(x0 + sd * 330, sy + 46 + hgt * 0.02, x0 + sd * 240);
          }
          if (gap <= 2) { ctx.strokeStyle = 'rgba(50,35,28,0.6)'; ctx.lineWidth = LWu * 1.6; ctx.beginPath(); ctx.moveTo(500, top(500) + 10); for (let i = 1; i <= 8; i++) ctx.lineTo(500 + Math.sin(i * 2.3) * 5, lerp(top(500) + 10, bot(500), i / 8)); ctx.stroke(); }
          if (hgt > 150) lab('munți', 500, top(500) - px(LS * 1.4), { tx: 500, ty: top(500) + 4 });
          lab('placă', 150, sy + 46); lab('placă', 850, sy + 46);
          title = hgt > 100 ? 'S-au ridicat munți!' : 'Plăcile se împing';
        } else if (kind === 'subduct') {
          cell(240, my + 10, 170, mry, 1);
          const L = sy, C = sy - 26, vh = A.ease.inOut(clamp((push - 0.3) / 0.7, 0, 1)) * 150, vx = 770;
          /* placa oceanului: se îndoaie și coboară sub continent */
          const SP = [[xa - 20, sy + 62], [300, sy + 62], [440, sy + 64], [520, sy + 78], [590, sy + 118], [650, sy + 180], [700, sy + 255], [735, sy + 330], [775, sy + 430]];
          const S = A.pathSampler(SP, false, 14);
          ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
          const sg = ctx.createLinearGradient(560, sy + 100, 740, sy + 330); sg.addColorStop(0, OCE[1]); sg.addColorStop(0.55, '#6a4a44'); sg.addColorStop(0.95, 'rgba(200,90,40,0)'); sg.addColorStop(1, 'rgba(200,90,40,0)');
          ctx.beginPath(); A.smoothPath(ctx, SP, false); const sg0 = ctx.createLinearGradient(560, sy + 100, 740, sy + 330); sg0.addColorStop(0, 'rgba(40,30,30,0.5)'); sg0.addColorStop(0.9, 'rgba(40,30,30,0)'); sg0.addColorStop(1, 'rgba(40,30,30,0)'); ctx.strokeStyle = sg0; ctx.lineWidth = 50; ctx.stroke(); ctx.strokeStyle = sg; ctx.lineWidth = 47; ctx.stroke();
          ctx.save(); ctx.translate(0, -15); ctx.beginPath(); A.smoothPath(ctx, SP, false); const sg2 = ctx.createLinearGradient(560, sy + 100, 740, sy + 330); sg2.addColorStop(0, OCE[0]); sg2.addColorStop(0.55, '#7a5a50'); sg2.addColorStop(0.95, 'rgba(200,90,40,0)'); sg2.addColorStop(1, 'rgba(200,90,40,0)'); ctx.strokeStyle = sg2; ctx.lineWidth = 15; ctx.stroke(); ctx.restore();
          /* semne care arată cum alunecă placa */
          ctx.strokeStyle = 'rgba(230,230,240,0.5)'; ctx.lineWidth = px(2.4); ctx.lineCap = 'round';
          for (let i = 0; i < 14; i++) { const u = ((i / 14 + t * 0.018 + push * 0.12) % 1), p = S.at(u), a = clamp(u * 8, 0, 1) * clamp((0.86 - u) * 6, 0, 1); ctx.globalAlpha = a; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(3, 0); ctx.lineTo(-6, 7); ctx.stroke(); ctx.restore(); }
          ctx.restore();
          /* placa continentului */
          const ctop = (x) => C - Math.sin(x * 0.011 + 2) * 3 + clamp(596 - x, 0, 60) * 0.95, slabTop = (x) => sy + 40 + clamp(x - 520, 0, 200) * 0.0 + (x < 600 ? (x - 548) * 0.9 : 47 + (x - 600) * 1.25);
          const cbot = (x) => Math.min(sy + 112, slabTop(x));
          ctx.save(); ctx.beginPath(); ctx.moveTo(548, sy + 40); ctx.lineTo(548, C - 80); ctx.lineTo(xb, C - 80); ctx.lineTo(xb, yb); ctx.lineTo(548, yb); ctx.clip();
          strata(548, xb, ctop, cbot, CONT); ctx.restore();
          edge(548, xb, cbot, 'rgba(60,35,25,0.6)', LWu * 1.3);
          /* magma urcă din placa topită spre vulcan */
          const MP = [[690, sy + 232], [712, sy + 170], [748, sy + 110], [vx, sy + 56]];
          if (push > 0.2) { const a = clamp((push - 0.2) / 0.2, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.beginPath(); A.smoothPath(ctx, MP, false); ctx.strokeStyle = '#a8321a'; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }
          if (push > 0.2) { const a = clamp((push - 0.2) / 0.25, 0, 1); ctx.save(); ctx.globalAlpha = a; const cg = ctx.createRadialGradient(vx, sy + 52, 2, vx, sy + 52, 40); cg.addColorStop(0, '#ffd86a'); cg.addColorStop(0.6, '#ff8a2e'); cg.addColorStop(1, '#b8381a'); ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(vx, sy + 52, 40, 20, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#7a2412'; ctx.lineWidth = LWu; ctx.stroke(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(vx, sy + 40); ctx.lineTo(vx, C - vh * 0.9); ctx.strokeStyle = '#a8321a'; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#ff9a3a'; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
          water(xa, 600, L, (x) => x < 470 ? sy + 40 : x < 548 ? sy + 40 + (x - 470) * 0.12 : ctop(x) + 2);
          cover(590, xb, ctop, C);
          /* conul vulcanului */
          if (vh > 3) {
          const cw = 70 + vh * 0.55, cone = (x) => { const d = Math.abs(x - vx) / cw; return d >= 1 ? 0 : Math.pow(1 - d, 1.35) * vh; }, crater = (x) => ctop(x) - Math.min(cone(x), vh * 0.93 - Math.max(0, 9 - Math.abs(x - vx)) * 0.9);
          ctx.beginPath(); ctx.moveTo(vx - cw, ctop(vx - cw) + 4); for (let x = vx - cw; x <= vx + cw; x += 4) ctx.lineTo(x, crater(x)); ctx.lineTo(vx + cw, ctop(vx + cw) + 4); ctx.closePath();
          const vg = ctx.createLinearGradient(vx - cw, 0, vx + cw, 0); vg.addColorStop(0, '#8d7c6c'); vg.addColorStop(0.45, '#77665a'); vg.addColorStop(1, '#4e423c'); ctx.fillStyle = vg; ctx.fill(); ctx.fillStyle = rock; ctx.fill(); ctx.strokeStyle = 'rgba(50,38,30,0.75)'; ctx.lineWidth = LWu; ctx.stroke();
          ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,30,26,0.25)'; ctx.lineWidth = LWu; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 4, C - vh); ctx.quadraticCurveTo(vx + i * cw * 0.2, C - vh * 0.4, vx + i * cw * 0.3, C + 6); ctx.stroke(); }
          if (push > 0.5) { const a = clamp((push - 0.5) / 0.15, 0, 1); ctx.fillStyle = 'rgba(255,120,40,' + a + ')'; ctx.beginPath(); ctx.ellipse(vx, C - vh * 0.93 + 3, 10, 5, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,110,30,' + a * 0.9 + ')'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(vx - 5, C - vh * 0.9); ctx.quadraticCurveTo(vx - 16, C - vh * 0.6, vx - 30, C - vh * 0.38); ctx.stroke(); }
          ctx.restore();
          }
          /* fum și cenușă */
          if (push > 0.5) { if (Math.random() < dt * 5) smoke.push({ x: vx + (Math.random() - 0.5) * 8, y: C - vh * 0.95, r: 8, a: 0, vx: 6 + Math.random() * 8 }); }
          for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.a += dt; p.y -= dt * (34 - p.a * 4); p.x += dt * p.vx; p.r += dt * 9; if (p.a > 5 || kind !== 'subduct') { smoke.splice(i, 1); continue; } const al = clamp(p.a * 2, 0, 1) * clamp((5 - p.a) / 2.5, 0, 1) * 0.55; const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 1, p.x, p.y, p.r); g.addColorStop(0, 'rgba(190,186,182,' + al + ')'); g.addColorStop(1, 'rgba(110,104,102,' + al * 0.6 + ')'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
          if (push <= 0.5) smoke.length = 0;
          /* cutremur: unde din locul în care plăcile se freacă */
          const qp = (t % 3.4) / 1.3;
          if (qp < 1) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - qp)) + ')'; ctx.lineWidth = px(2.2); for (let i = 0; i < 3; i++) { const rr = 10 + qp * 46 + i * 15; ctx.beginPath(); ctx.arc(586, sy + 104, rr, 0, TAU); ctx.stroke(); } ctx.restore(); lab('cutremur!', 455, sy + 180, { color: '#ffe08a', tx: 580, ty: sy + 110 }); }
          bigArrow(120, sy + 62, 250);
          lab('placa oceanului', 250, sy + 118, { tx: 250, ty: sy + 76 }); lab('placa continentului', api.W < 700 ? 790 : 900, sy + 92);
          if (push > 0.3) lab('magmă', 668, sy + 150, { tx: 716, ty: sy + 158, color: '#ffd9a0' });
          title = push > 0.5 ? 'Vulcan!' : 'Placa grea intră pe dedesubt';
        } else {
          cell(250, my, 150, mry, -1); cell(750, my, 150, mry, 1);
          const gap = pe * 280, L = sy - 2, top = (x) => sy - 18 - Math.sin(x * 0.012 + 1) * 3, bot = () => sy + 78;
          /* magma care urcă pe sub crăpătură */
          const pg = ctx.createLinearGradient(0, sy + 20, 0, yb); pg.addColorStop(0, 'rgba(255,214,110,0.95)'); pg.addColorStop(0.5, 'rgba(255,150,50,0.7)'); pg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = pg;
          ctx.beginPath(); ctx.moveTo(500 - 14, sy + 20); ctx.bezierCurveTo(500 - 26, sy + 120, 500 - 80, sy + 200, 500 - 110, yb); ctx.lineTo(500 + 110, yb); ctx.bezierCurveTo(500 + 80, sy + 200, 500 + 26, sy + 120, 500 + 14, sy + 20); ctx.closePath(); ctx.fill();
          for (let i = 0; i < 7; i++) { const u = ((t * 0.16 + i / 7) % 1), y = lerp(yb - 20, sy + 44, u), w = lerp(60, 8, u); ctx.fillStyle = 'rgba(255,236,160,' + (0.7 * Math.sin(u * Math.PI)) + ')'; ctx.beginPath(); ctx.ellipse(500 + Math.sin(i * 2.7 + t * 0.6) * w * 0.5, y, 7 - u * 2, 10 - u * 3, 0, 0, TAU); ctx.fill(); }
          /* scoarța nouă, de ocean: caldă la mijloc, mai rece spre margini */
          if (gap > 4) {
            const ot = (x) => sy + 34 - 16 * Math.exp(-Math.pow((x - 500) / 46, 2)) + Math.max(0, 5 - Math.abs(x - 500)) * 1.6, ob = () => sy + 70, g = ctx.createLinearGradient(500 - gap / 2, 0, 500 + gap / 2, 0), hw = Math.min(0.45, 40 / gap);
            g.addColorStop(0, OCE[1]); g.addColorStop(0.5 - hw, '#6a4a48'); g.addColorStop(0.5, '#e0602a'); g.addColorStop(0.5 + hw, '#6a4a48'); g.addColorStop(1, OCE[1]);
            ctx.beginPath(); ctx.moveTo(500 - gap / 2 - 26, ob()); for (let x = 500 - gap / 2 - 26; x <= 500 + gap / 2 + 26; x += 5) ctx.lineTo(x, ot(x)); ctx.lineTo(500 + gap / 2 + 26, ob()); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = rock; ctx.fill();
            ctx.strokeStyle = 'rgba(30,26,34,0.35)'; ctx.lineWidth = LWu; for (let d = 22; d < gap / 2; d += 22) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(500 + sd * d, ot(500 + sd * d)); ctx.lineTo(500 + sd * d, ob()); ctx.stroke(); }
            edge(500 - gap / 2 - 26, 500 + gap / 2 + 26, ot, 'rgba(30,26,34,0.7)', LWu);
            if (gap > 36) { ctx.save(); ctx.globalAlpha = clamp((gap - 36) / 50, 0, 1); water(500 - gap / 2 - 22, 500 + gap / 2 + 22, L, ot); ctx.restore(); }
          }
          for (const sd of [-1, 1]) {
            const x0 = 500 + sd * gap / 2, a = sd < 0 ? xa : x0 - 30, b = sd < 0 ? x0 + 30 : xb;
            ctx.save(); ctx.beginPath(); if (sd < 0) { ctx.moveTo(xa, sy - 60); ctx.lineTo(x0, sy - 60); ctx.lineTo(x0 - 8, sy + 10); ctx.lineTo(x0 - 30, sy + 90); ctx.lineTo(xa, sy + 90); } else { ctx.moveTo(xb, sy - 60); ctx.lineTo(x0, sy - 60); ctx.lineTo(x0 + 8, sy + 10); ctx.lineTo(x0 + 30, sy + 90); ctx.lineTo(xb, sy + 90); } ctx.closePath(); ctx.clip();
            strata(a, b, top, bot, sd < 0 ? CONT : CONT2); cover(a, b, top, sy - 18); ctx.restore();
            edge(sd < 0 ? xa : x0 + 30, sd < 0 ? x0 - 30 : xb, bot, 'rgba(60,35,25,0.6)', LWu * 1.3);
            ctx.strokeStyle = 'rgba(60,45,35,0.7)'; ctx.lineWidth = LWu; ctx.beginPath(); ctx.moveTo(x0, top(x0)); ctx.lineTo(x0 + sd * 8, sy + 10); ctx.lineTo(x0 + sd * 30, sy + 78); ctx.stroke();
            bigArrow(x0 + sd * 150, sy + 34, x0 + sd * 250);
          }
          if (gap > 150) lab('scoarță nouă', 500, sy + 118, { tx: 500 + 40, ty: sy + 56 });
          lab('lavă', 500, Math.min(yb - px(LS * 3.4), sy + 190), { color: '#ffd9a0' });
          title = gap > 120 ? 'S-a născut un ocean nou!' : 'Plăcile se depărtează, lava urcă';
        }
        A.label(ctx, title, 500, 44, { size: px(LS * 1.25), bg: A.LABEL_BG, color: '#ffe08a' });
        lab('mantaua: rocă fierbinte care curge foarte încet', 500, Math.min(yb - px(LS * 1.3), 586));
        ctx.restore();
      }

      return { frame: function (dt, t) { if (mode === 'pangea') drawPangea(dt, t); else drawPlates(dt, t); } };
    }
  });
})();
