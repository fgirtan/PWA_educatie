/* Modul: Harta lumii — continente, oceane, România (harta pictată vine din worlddata.js) */
(function () {
  const A = window.Art, TAU = Math.PI * 2, clamp = A.clamp, lerp = A.lerp, WM = window.WorldMap, WORLD = window.WORLD;
  const sh = A.shade, rgba = A.rgba;

  /* ============================================================
     Animale desenate local (cele care nu există în Creatures).
     Toate: privesc spre dreapta, tălpile pe y = 0, unități proprii (vezi H/Wd din tabel).
     ============================================================ */
  let LW = 1;
  function bb(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } return [x0, y0, x1, y1]; }
  /* formă netedă cu volum (lumină de sus), burtă deschisă opțional, contur */
  function shp(ctx, pts, col, o) {
    o = o || {}; const b = bb(pts); ctx.beginPath(); A.smoothPath(ctx, pts, true, o.tension === undefined ? 0.5 : o.tension);
    const g = ctx.createLinearGradient(0, b[1], 0, b[3]); g.addColorStop(0, sh(col, o.hi === undefined ? 0.22 : o.hi)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -(o.lo === undefined ? 0.3 : o.lo))); ctx.fillStyle = g; ctx.fill();
    if (o.belly) { ctx.save(); ctx.clip(); const h = b[3] - b[1], bg = ctx.createLinearGradient(0, b[3] - h * 0.45, 0, b[3]); bg.addColorStop(0, rgba(o.belly, 0)); bg.addColorStop(1, rgba(o.belly, 0.85)); ctx.fillStyle = bg; ctx.fillRect(b[0] - 5, b[1], b[2] - b[0] + 10, h + 5); ctx.restore(); }
    if (o.line !== false) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke(); }
  }
  function taper(pts, w0, w1) { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); } return L.concat(R.reverse()); }
  const limb = (ctx, pts, w0, w1, col, o) => shp(ctx, taper(pts, w0, w1), col, Object.assign({ hi: 0.1, lo: 0.25 }, o || {}));
  function ell(ctx, x, y, rx, ry, col, rot, line) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (line) { ctx.strokeStyle = sh(col, -0.5); ctx.lineWidth = LW; ctx.stroke(); } }
  function eyeL(ctx, x, y, r, t, seed) { const bl = ((t + (seed || 0) * 1.7) % 5.3) < 0.12 ? 0.15 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(1, bl); ell(ctx, 0, 0, r, r, '#1a120c'); ell(ctx, -r * 0.3, -r * 0.3, r * 0.3, r * 0.3, 'rgba(255,255,255,0.8)'); ctx.restore(); }
  function furTop(ctx, pts, col, len, open) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = LW * 0.7; ctx.beginPath(); const n = pts.length; for (let i = 0; i < n - (open ? 1 : 0); i++) { const a = pts[i], b = pts[(i + 1) % n]; const k = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6)); for (let j = 0; j < k; j++) { const u = j / k, px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), l = len * (0.6 + ((i * 7 + j * 3) % 5) * 0.1); ctx.moveTo(px, py); ctx.lineTo(px - l * 0.7, py + l * 0.5); } } ctx.stroke(); ctx.restore(); }
  function clipIn(ctx, pts, fn) { ctx.save(); ctx.beginPath(); A.smoothPath(ctx, pts, true, 0.5); ctx.clip(); fn(); ctx.restore(); }
  const paw = (ctx, x, col, w) => ell(ctx, x + w * 0.15, -w * 0.28, w * 0.7, w * 0.36, sh(col, -0.1), 0, true);

  /* animalele fiecărui continent: [nume, sursă, mărime relativă, opțiuni] */
  const AN = {
    namerica: [['Vultur', 'eagle', 0.5, { fly: 1 }], ['Urs grizzly', 'bear', 0.78, { color: '#8a5230' }], ['Bizon', 'bison', 0.86]],
    samerica: [['Papagal', 'parrot', 0.9], ['Jaguar', 'bigcat', 0.6, { v: 'jaguar' }], ['Lamă', 'llama', 0.92]],
    europe: [['Cerb', 'deer', 0.96], ['Urs brun', 'bear', 0.74], ['Bufniță', 'owl', 0.6]],
    asia: [['Urs panda', 'bear', 0.7, { v: 'panda' }], ['Tigru', 'bigcat', 0.66, { v: 'tiger' }], ['Elefant', 'elephant', 1], ['Cămilă', 'camel', 0.96]],
    africa: [['Leu', 'bigcat', 0.74, { v: 'lion' }], ['Girafă', 'giraffe', 1.12], ['Elefant', 'elephant', 0.94], ['Zebră', 'zebra', 0.86]],
    australia: [['Cangur', 'kangaroo', 0.92], ['Koala', 'koala', 0.84], ['Șopârlă', 'lizard', 0.24], ['Crocodil', 'croc', 0.22]],
    greenland: [['Urs polar', 'bear', 0.8, { v: 'polar' }]],
    antarctica: [['Pinguin imperial', 'penguin', 0.74], ['Pui de pinguin', 'penguin', 0.4, { flip: 1, v: 'chick' }], ['Focă', 'seal', 0.36]]
  };
  const animalW = (a, h) => window.CreatureW(a[1], h, a[3] || {});
  function drawAnimal(ctx, a, x, y, h, t, k, i) {
    const o = a[3] || {};
    window.CreatureH(a[1], ctx, x, o.fly ? y - h * 0.5 + Math.sin(t * 1.3 + i) * h * 0.06 : y, h, t + i * 1.7, Object.assign({ moving: false, speed: 0, face: o.flip ? -1 : 1 }, o));
  }

  const OCEANS = [['Oceanul Pacific', -150, 20], ['Oceanul Atlantic', -35, 24], ['Oceanul Indian', 78, -22], ['Oceanul Arctic', 0, 81.5], ['Oceanul Pacific', 168, 12], ['Oceanul Antarctic', -110, -62]];
  const NAMEPOS = { namerica: [-102, 46], samerica: [-58, -12], europe: [1, 65.5], asia: [96, 50], africa: [20, 9], australia: [134, -25], antarctica: [40, -79] };
  const MAIN = ['europe', 'asia', 'africa', 'namerica', 'samerica', 'australia', 'antarctica'];

  defineModule({
    id: 'worldmap', title: 'Harta lumii', sub: 'Continentele, oceanele și unde e România',
    start: function (api) {
      const ctx = api.ctx; let sel = null, selT = 0, selK = 0, roK = 0;
      const r = api.row(''), bs = {};
      MAIN.forEach((k) => { bs[k] = api.button(r, WORLD[k].n, () => pick(k)); });
      const br = api.button(r, '📍 România', () => { pick('europe'); selT = 0; ro = 1; api.say('<b>📍 România</b> e în sud-estul Europei. Are munți (Carpații), dealuri, câmpii, Delta Dunării și ieșire la <b>Marea Neagră</b>. Capitala e <b>București</b>.'); });
      let ro = 0;
      function pick(k) { sel = k; selT = 0; ro = 0; for (const q in bs) bs[q].classList.toggle('on', q === k); const w = WORLD[k]; api.say('<b>' + w.n + '.</b> ' + w.f); }
      api.say('Pe Pământ sunt <b>7 continente</b> (bucăți mari de uscat) și <b>5 oceane</b>. Atinge un continent ca să vezi ce animale trăiesc acolo!');
      let V = null, mapY = 0, stripH = 180;
      const MH = WM.H, GAP = 14;
      function layout() {
        const L = api.W >= 700 ? 80 : 6, ph = api.panel ? api.panel.offsetHeight : 0, fh = Math.max(120, 2 * (api.H - ph - api.cy) - 8), fw = Math.max(120, api.freeW - L - 8);
        stripH = clamp(fh / (fw / 1000) - MH - GAP, 170, 440); V = window.Fit(api, 1000, MH + (GAP + stripH) * selK);
      }
      api.pointer({ down: (x, y) => { if (!V) return; const p = V.inv(x, y), yy = p[1] - mapY; if (yy < 0 || yy > MH) return; const ll = WM.inv(p[0], yy), k = WM.hit(ll[0], ll[1]); if (k === 'greenland') pick('greenland'); else if (k) pick(k); } });

      /* lupa cu România: aceleași contururi, mărite */
      const RB = [16.5, 35.5, 42.2, 49.8], RAS = (RB[1] - RB[0]) * Math.cos(46 * Math.PI / 180) / (RB[3] - RB[2]);
      function roInset(w, h, s) {
        return A.cached('wm-ro' + Math.round(s * 10), w * s, h * s, (c) => {
          c.scale(s, s); const tf = (lo, la) => [(lo - RB[0]) / (RB[1] - RB[0]) * w, (RB[3] - la) / (RB[3] - RB[2]) * h], u = w / 330;
          const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a86c6'); g.addColorStop(1, '#2a6fb0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.lineJoin = 'round'; c.lineCap = 'round';
          for (const [lw, a] of [[16 * u, 0.12], [7 * u, 0.2]]) { c.strokeStyle = 'rgba(140,210,240,' + a + ')'; c.lineWidth = lw; WM.pathKeys(c, ['europe', 'asia'], tf); c.stroke(); }
          WM.pathKeys(c, ['europe', 'asia'], tf); c.fillStyle = '#b9c79c'; c.fill(); c.save(); c.clip();
          /* relieful din jur, discret */
          c.beginPath(); WM.trace(c, WM.ROMANIA, tf); const rg = c.createLinearGradient(0, tf(0, 48.3)[1], 0, tf(0, 43.6)[1]); rg.addColorStop(0, '#f6d77a'); rg.addColorStop(1, '#efc45a'); c.fillStyle = rg; c.fill();
          c.save(); c.clip();
          /* câmpii verzi în sud și est, podiș în mijloc */
          c.fillStyle = 'rgba(150,190,96,0.55)'; for (const [lo, la, rx, ry] of [[25.5, 44.3, 3.4, 0.7], [27.6, 46.6, 0.8, 1.4], [21.6, 46, 0.9, 1.3], [28.6, 44.6, 0.7, 0.7]]) { const p = tf(lo, la); c.beginPath(); c.ellipse(p[0], p[1], rx * w / (RB[1] - RB[0]), ry * h / (RB[3] - RB[2]), 0, 0, TAU); c.fill(); }
          c.restore();
          c.strokeStyle = '#8a6a2c'; c.lineWidth = 1.6 * u; c.beginPath(); WM.trace(c, WM.ROMANIA, tf); c.stroke();
          /* Dunărea */
          c.strokeStyle = '#3f8fd0'; c.lineWidth = 2.6 * u; c.beginPath(); A.smoothPath(c, [[13, 48.4], [16.4, 48.2], [18.9, 47.75], [19, 46.2], [19.4, 45.3], [20.6, 44.85], [21.6, 44.7], [22.6, 44.55], [22.8, 43.95], [24.2, 43.7], [25.4, 43.65], [26.1, 43.97], [27.2, 44.1], [27.9, 44.3], [28, 45.2], [28.4, 45.35], [29.6, 45.2]].map((q) => tf(q[0], q[1])), false); c.stroke();
          c.lineWidth = 1.5 * u; c.beginPath(); for (const e of [[29.65, 45.4], [29.7, 44.85]]) { const a = tf(28.75, 45.22), b = tf(e[0], e[1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
          /* Carpații: creste cu o față luminată */
          const S = A.pathSampler([[22.9, 48], [24.3, 47.7], [25.3, 47.2], [25.9, 46.5], [26.3, 45.75], [25.6, 45.45], [24.5, 45.5], [23.4, 45.35], [22.5, 45.2], [22, 44.75]].map((q) => tf(q[0], q[1])), false, 12);
          const pk = (x, y, hh) => { c.beginPath(); c.moveTo(x - hh * 0.85, y); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.1, y); c.closePath(); c.fillStyle = '#d8c9a8'; c.fill(); c.beginPath(); c.moveTo(x + hh * 0.1, y); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.9, y); c.closePath(); c.fillStyle = '#8c7658'; c.fill(); c.beginPath(); c.moveTo(x - hh * 0.3, y - hh * 0.64); c.lineTo(x - hh * 0.05, y - hh); c.lineTo(x + hh * 0.28, y - hh * 0.64); c.lineTo(x, y - hh * 0.74); c.closePath(); c.fillStyle = '#fff'; c.fill(); };
          for (let i = 0; i <= 17; i++) { const p = S.at(i / 17), j = Math.sin(i * 7.7) * 0.5 + 0.5; pk(p.x + (j - 0.5) * 8 * u, p.y + 5 * u + (j - 0.5) * 6 * u, (10 + j * 6) * u); }
          for (const q of [[22.7, 46.6], [23.1, 46.3], [22.6, 46.1]]) { const p = tf(q[0], q[1]); pk(p[0], p[1], 9 * u); }
          c.restore();
          WM.pathKeys(c, ['europe', 'asia'], tf); c.strokeStyle = 'rgba(52,72,58,0.85)'; c.lineWidth = 1.2 * u; c.stroke();
          const b = tf(26.1, 44.43); c.fillStyle = '#d83a3a'; c.strokeStyle = '#fff'; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(b[0], b[1], 4.2 * u, 0, TAU); c.fill(); c.stroke();
        });
      }
      function pin(x, y, s, t) {
        const bob = -Math.abs(Math.sin(t * 2.2)) * s * 0.12;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.22, s * 0.08, 0, 0, TAU); ctx.fill();
        ctx.translate(x, y + bob); const r0 = s * 0.3, cy = -s * 0.7;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-r0 * 0.5, cy * 0.45, -r0 * 1.05, cy * 0.75, -r0, cy); ctx.arc(0, cy, r0, Math.PI, 0); ctx.bezierCurveTo(r0 * 1.05, cy * 0.75, r0 * 0.5, cy * 0.45, 0, 0); ctx.closePath();
        const g = ctx.createLinearGradient(-r0, cy - r0, r0, 0); g.addColorStop(0, '#ff7a70'); g.addColorStop(0.5, '#e5484d'); g.addColorStop(1, '#b4282e'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#7c1a20'; ctx.lineWidth = Math.max(1 / V.k, s * 0.04); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, cy, r0 * 0.42, 0, TAU); ctx.fill(); ctx.restore();
      }

      return {
        frame: function (dt, t) {
          selT += dt; selK = A.damp(selK, sel ? 1 : 0, 7, dt); roK = A.damp(roK, ro ? 1 : 0, 7, dt);
          layout();
          A.scene(ctx, api.W, api.H, 'lab');
          const k = V.k, px = (n) => n / k, LS = A.labelSize(api.unit), narrow = api.W < 700;
          const s = Math.min(2.4, k * api.DPR * 1.3), oc = WM.ocean(s), ld = WM.land(s);
          mapY = 0;
          ctx.save(); V.apply(ctx);
          const xa = 0, xb = 1000, o0 = 0;
          ctx.save(); ctx.translate(0, mapY);
          A.roundRectPath(ctx, -px(2), -px(2), 1000 + px(4), MH + px(4), px(14)); ctx.fillStyle = 'rgba(160,190,230,0.35)'; ctx.fill(); A.roundRectPath(ctx, 0, 0, 1000, MH, px(12)); ctx.clip();
          for (let o = o0; o < xb; o += 1000) ctx.drawImage(oc, o, 0, 1000, MH);
          /* Ecuatorul */
          const eq = WM.P(0, 0)[1]; ctx.strokeStyle = 'rgba(255,224,130,0.55)'; ctx.lineWidth = px(1.3); ctx.setLineDash([px(7), px(6)]); ctx.beginPath(); ctx.moveTo(xa, eq); ctx.lineTo(xb, eq); ctx.stroke(); ctx.setLineDash([]);
          for (let o = o0; o < xb; o += 1000) ctx.drawImage(ld, o, 0, 1000, MH);
          /* numele oceanelor */
          OCEANS.forEach((oc2, i) => { if (narrow && (i === 4 || i === 3)) return; const p = WM.P(oc2[1], oc2[2]); A.text(ctx, oc2[0], p[0], p[1], { size: px(Math.max(12, LS * 0.92)), color: 'rgba(222,240,255,0.92)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' }); });
          A.text(ctx, 'Ecuatorul', WM.P(-112, 0)[0], eq - px(9), { size: px(12), color: 'rgba(255,228,150,0.95)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' });
          /* continentul ales iese în evidență, restul hărții se estompează */
          if (sel && selK > 0.01) {
            ctx.fillStyle = 'rgba(8,18,42,' + (0.5 * selK).toFixed(3) + ')'; ctx.fillRect(xa, 0, xb - xa, MH);
            for (let o = o0; o < xb; o += 1000) {
              ctx.save(); ctx.translate(o, 0); ctx.beginPath(); ctx.rect(0, 0, 1000, MH); ctx.clip();
              WM.pathKeys(ctx, WM.GROUPS[sel]); ctx.save(); ctx.clip(); ctx.globalAlpha = selK; ctx.drawImage(ld, 0, 0, 1000, MH); ctx.restore();
              ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,244,205,' + selK.toFixed(3) + ')'; ctx.lineWidth = px(2.2); ctx.stroke(); ctx.restore();
            }
          }
          /* numele continentelor */
          for (const key of MAIN) {
            const on = key === sel, a = on ? 1 : (narrow ? 0 : 1 - selK); if (a < 0.03) continue;
            const p = WM.P(NAMEPOS[key][0], NAMEPOS[key][1]); ctx.save(); ctx.globalAlpha = a;
            A.label(ctx, WORLD[key].n, p[0], p[1], { size: px(on ? LS * 1.12 : LS), bg: A.LABEL_BG, color: on ? '#ffe08a' : '#fff' }); ctx.restore();
          }
          if (sel === 'greenland') { const p = WM.P(-41, 73); A.label(ctx, WORLD.greenland.n, p[0], p[1], { size: px(LS * 1.12), bg: A.LABEL_BG, color: '#ffe08a' }); }
          /* România */
          ctx.beginPath(); WM.trace(ctx, WM.ROMANIA, WM.P); ctx.fillStyle = '#ffd54a'; ctx.fill(); ctx.strokeStyle = '#b3541e'; ctx.lineWidth = px(1); ctx.stroke();
          const rp = WM.P(25, 45.9); pin(rp[0], rp[1], px(narrow ? 22 : 26), t);
          A.label(ctx, 'Aici suntem noi!', rp[0] + px(16), rp[1] - px(14), { size: px(ro ? LS * 1.1 : Math.max(12, LS * 0.9)), bg: A.LABEL_BG, color: '#ffd9de', align: 'left' });
          ctx.restore();

          /* sub hartă: animalele continentului ales sau lupa cu România */
          const sy = MH + GAP;
          if (sel && selK > 0.02) {
            ctx.save(); ctx.globalAlpha = clamp(selK * 1.3 - 0.3, 0, 1);
            const list = AN[sel] || [];
            if (roK < 0.98 && list.length) {
              ctx.save(); ctx.globalAlpha *= 1 - roK;
              A.panel(ctx, 0, sy, 1000, stripH, { r: px(14), bg: A.SCENE.day[0] });
              ctx.save(); A.roundRectPath(ctx, 0, sy, 1000, stripH, px(14)); ctx.clip(); const skg = ctx.createLinearGradient(0, sy, 0, sy + stripH); skg.addColorStop(0, A.SCENE.day[0]); skg.addColorStop(0.8, A.SCENE.day[1]); ctx.fillStyle = skg; ctx.fillRect(0, sy, 1000, stripH); ctx.restore();
              /* o fâșie de sol sub animale */
              const nameH = px(LS * 1.75) + px(12), gy = sy + stripH - nameH - px(8);
              ctx.save(); A.roundRectPath(ctx, 0, sy, 1000, stripH, px(14)); ctx.clip();
              const gg = ctx.createLinearGradient(0, gy - px(10), 0, sy + stripH); const gc = sel === 'antarctica' || sel === 'greenland' ? ['#eef4f9', '#b9cbdc'] : sel === 'africa' || sel === 'australia' ? ['#d9bd7c', '#a98a54'] : ['#8fb466', '#5d8446']; gg.addColorStop(0, gc[0]); gg.addColorStop(1, gc[1]); ctx.fillStyle = gg;
              ctx.beginPath(); ctx.moveTo(0, gy - px(4)); for (let x = 0; x <= 1000; x += 50) ctx.lineTo(x, gy - px(6) + Math.sin(x * 0.013 + 1) * px(3)); ctx.lineTo(1000, sy + stripH); ctx.lineTo(0, sy + stripH); ctx.fill(); ctx.restore();
              A.label(ctx, 'Animale din ' + WORLD[sel].n, px(12), sy + px(LS * 0.9 + 10), { size: px(LS), bg: A.LABEL_BG, align: 'left', color: '#ffe08a' });
              const n = list.length, slot = 1000 / n, hMax = Math.max(40, stripH - nameH - px(26));
              list.forEach((a, i) => {
                const ap = A.ease.out(clamp(selT * 2.2 - i * 0.25, 0, 1)); if (ap <= 0) return;
                let h = hMax * (0.3 + 0.7 * Math.min(1, a[2] / 1.12)); const w = animalW(a, h); if (w > slot * 0.86) h *= slot * 0.86 / w;
                const x = slot * (i + 0.5);
                A.groundShadow(ctx, x, gy, Math.min(slot * 0.4, h * 0.6), px(5), 0.22);
                ctx.save(); ctx.translate(x, gy); ctx.scale(ap, ap); drawAnimal(ctx, a, 0, 0, h, t, k * api.DPR, i); ctx.restore();
                A.label(ctx, a[0], x, sy + stripH - nameH / 2 - px(2), { size: px(LS), bg: A.LABEL_BG });
              });
              ctx.restore();
            }
            if (roK > 0.02) {
              ctx.save(); ctx.globalAlpha *= roK;
              let h = stripH + GAP + MH * 0.36, w = h * RAS; if (w > 1000) { w = 1000; h = w / RAS; } const x0 = (1000 - w) / 2, iy = sy + stripH - h, tf = (lo, la) => [x0 + (lo - RB[0]) / (RB[1] - RB[0]) * w, iy + (RB[3] - la) / (RB[3] - RB[2]) * h];
              /* de la ac la lupă */
              ctx.strokeStyle = 'rgba(255,220,225,0.7)'; ctx.lineWidth = px(1.5); ctx.setLineDash([px(5), px(5)]); const rq = WM.P(25, 45.9); ctx.beginPath(); ctx.moveTo(rq[0], rq[1] + mapY); ctx.lineTo(tf(25, 46)[0], iy); ctx.stroke(); ctx.setLineDash([]);
              ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = px(18); A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.fillStyle = '#2a6fb0'; ctx.fill(); ctx.restore();
              ctx.save(); A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.clip(); ctx.drawImage(roInset(w, h, Math.min(2.4, k * api.DPR)), x0, iy, w, h); ctx.restore();
              A.roundRectPath(ctx, x0, iy, w, h, px(14)); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = px(1.5); ctx.stroke();
              const lb = (txt, lo, la, tlo, tla, o) => { const p = tf(lo, la), q = tlo === undefined ? null : tf(tlo, tla); A.label(ctx, txt, p[0], p[1], Object.assign({ size: px(LS), bg: A.LABEL_BG }, q ? { tx: q[0], ty: q[1] } : {}, o || {})); };
              lb('România', 24.3, 46.3, undefined, undefined, { size: px(LS * 1.2), color: '#ffe08a' });
              lb('Munții Carpați', 30.3, 48.8, 26.0, 46.7); lb('București', 27.4, 43.05, 26.1, 44.43); lb('Dunărea', 20.3, 43.2, 23.5, 43.82); lb('Delta Dunării', 32.2, 46.4, 29.4, 45.15);
              A.text(ctx, 'Marea Neagră', tf(32, 43.7)[0], tf(32, 43.7)[1], { size: px(Math.max(12, LS)), color: 'rgba(222,240,255,0.95)', weight: 600, haloColor: 'rgba(12,44,88,0.6)' });
              ctx.restore();
            }
            ctx.restore();
          }
          ctx.restore();
        }
      };
    }
  });
})();
